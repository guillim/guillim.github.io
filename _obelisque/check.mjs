// Manual check for the Projet Obélisque copy. Run by hand only: never from CI, a hook or a schedule.
//
//   node _obelisque/check.mjs --site _site [--baseline <site built from master>] [--shots <dir>]
//   node _obelisque/check.mjs --url https://guillim.github.io [--shots <dir>]
//   add --chrome <path> (or CHROME=<path>) to use another Chromium than Playwright's own.
//
// It needs Playwright and a Chromium. Run it from a folder where `playwright` resolves
// (for example the client/ folder of the rebuilt source, after `npm ci && npx playwright install chromium`).
//
// 1. Network: /, /about and the first article linked from / must not request anything under /products/obelisque/
//    (no prefetch, preload, prerender, iframe or script). With --baseline (a build of master), /about may
//    differ from the baseline by the card icon only.
// 2. Game: on an emulated iPhone in landscape, a tap on the card opens the game; the game starts, is solo
//    (no WebSocket), the player walks, gets into a car and drives. Only same-origin
//    requests (the optional HD texture pack under tex/ next to the game included, fetched only after play
//    starts), no WebSocket attempt (JOUER does not connect), no answer in error (404) and no console error.
// 3. Packs: the game played with its real loop (#boucle), the fluidity guard off and a fixed sharpness (at the emulator's
//    lowest sharpness the packs wait), so the optional packs under tex/ load: every file of the people pack's manifest
//    and of the HD pack is fetched from the same origin and answers 200; no 404, no other domain, no WebSocket, no console error.
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const req = (() => { try { return createRequire(path.join(process.cwd(), 'x.js')); } catch { return createRequire(import.meta.url); } })();
const { chromium, devices } = req('playwright');

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const GAME = '/products/obelisque/';
const ICON = '/assets/img/obelisque-logo.svg';
const shots = arg('--shots', null);
const failures = [];
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) failures.push(msg); };

// Small static server with GitHub Pages' rules (/about -> about.html, folder -> index.html). It logs every
// request it receives, so a prerender the browser hides from Playwright would still show up here.
function serve(root) {
  const log = [];
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.ico': 'image/x-icon', '.xml': 'application/xml', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8' };
  const server = http.createServer((q, r) => {
    const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); log.push(p);
    const base = path.join(root, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
    const file = [base, base + '.html', path.join(base, 'index.html')].find(f => fs.existsSync(f) && fs.statSync(f).isFile());
    if (p.endsWith('/') === false && fs.existsSync(path.join(base, 'index.html'))) { r.writeHead(301, { location: p + '/' }); return r.end(); }
    if (!file) { r.writeHead(404); return r.end('not found'); }
    r.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(r);
  });
  server.on('upgrade', (_q, socket) => socket.destroy());   // like GitHub Pages: no WebSocket server
  return new Promise(res => server.listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${server.address().port}`, log, server })));
}

const chrome = arg('--chrome', process.env.CHROME || undefined);
const browser = await chromium.launch({ executablePath: chrome, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// Every request a page makes; same-origin ones as paths, others as full URLs (and blocked, to stay offline).
async function record(base, p) {
  const ctx = await browser.newContext(); const page = await ctx.newPage(); const seen = [];
  const origin = new URL(base).origin;
  ctx.on('request', q => { const u = new URL(q.url()); seen.push(u.origin === origin ? u.pathname : q.url()); });
  await ctx.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  const resp = await page.goto(base + p, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const card = page.locator(`a[href$="${GAME}"]`);
  if (await card.count()) await card.first().hover();   // a hover must not start a download either
  await page.waitForTimeout(2500);
  const html = await page.content();
  await ctx.close();
  return { status: resp?.status(), seen: [...new Set(seen)], html };
}

async function networkChecks(base, log, baseline) {
  const home = await record(base, '/');
  const post = (home.html.match(/href="(\/[^"]*\/\d{4}\/\d{2}\/\d{2}\/[^"]+)"/) ?? [])[1];
  check(!!post, `found an article on the home page: ${post}`);
  for (const p of ['/', '/about', post].filter(Boolean)) {
    const before = log ? log.length : 0;
    const r = p === '/' ? home : await record(base, p);
    check(r.status === 200, `${p} answers 200 (${r.status}), ${r.seen.length} requests`);
    check(!r.seen.some(u => u.includes(GAME)), `${p} requests nothing under ${GAME}`);
    if (log) check(!log.slice(before).some(u => u.includes(GAME)), `${p}: the server saw nothing under ${GAME}`);
    if (p === '/about') {
      check(r.html.includes(`href="${GAME}"`) && r.seen.includes(ICON), '/about shows the card and loads its icon');
      if (baseline) {
        const b = await record(baseline, p);
        const extra = r.seen.filter(u => !b.seen.includes(u)), missing = b.seen.filter(u => !r.seen.includes(u));
        // First install: the icon is the only extra request. Later refreshes (baseline = master, which has the card): none.
        check(extra.every(u => u === ICON) && missing.length === 0,
          `/about vs baseline: extra ${JSON.stringify(extra)}, missing ${JSON.stringify(missing)}`);
      }
    }
  }
}

// Real touches through the DevTools protocol, as a thumb on the joystick would do.
async function drag(cdp, x, y, dx, dy, ms) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 8, y: y + dy * i / 8, id: 1 }] }); await new Promise(r => setTimeout(r, 30)); }
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx, y: y + dy + ((Date.now() / 200) & 1), id: 1 }] }); await new Promise(r => setTimeout(r, 150)); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}
const waitFor = async (page, fn, ms, x = null) => { try { await page.waitForFunction(fn, x, { timeout: ms, polling: 200 }); return true; } catch { return false; } };

async function gameChecks(base) {
  const ctx = await browser.newContext({ ...devices['iPhone 15 landscape'] });
  const about = await ctx.newPage();
  const origin = new URL(base).origin, all = [], errors = [], sockets = [];
  ctx.on('request', q => { let pg = null; try { pg = q.frame().page(); } catch { /* service worker */ } all.push({ pg, u: q.url() }); });
  // The other cards' pictures come from other domains: blocked here, and not counted against the game.
  await about.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  await about.goto(base + '/about', { waitUntil: 'load' });
  const [game] = await Promise.all([ctx.waitForEvent('page'), about.locator(`a[href$="${GAME}"]`).first().tap()]);
  game.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  game.on('pageerror', e => errors.push('pageerror: ' + e.message));
  game.on('websocket', ws => sockets.push(ws.url()));
  const bad = []; ctx.on('response', r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await game.waitForLoadState('load');
  check(new URL(game.url()).pathname === GAME, `the card opens ${GAME} in a new tab`);
  await game.waitForSelector('#go', { state: 'visible', timeout: 60000 });
  await game.tap('#go');
  check(await waitFor(game, () => getComputedStyle(document.getElementById('start')).display === 'none', 15000), 'the game starts after a tap on the start button');
  await game.waitForTimeout(6000);   // JOUER starts solo: no connection attempt
  check(sockets.length === 0,
    `no WebSocket attempt: ${JSON.stringify(sockets)}`);
  if (shots) await game.screenshot({ path: path.join(shots, 'obelisque-1-foot.png') });

  const vp = game.viewportSize(), cdp = await ctx.newCDPSession(game);
  const jx = vp.width * 0.2, jy = vp.height * 0.6;
  // At the start the player stands next to a free car: get in, drive, stop, get out.
  check(await waitFor(game, () => document.body.classList.contains('near'), 15000), 'a car is within reach at the start');
  await game.tap('#enter');
  check(await waitFor(game, () => document.body.classList.contains('car'), 15000), 'the player gets into the car');
  let top = 0;
  for (let i = 0; i < 6 && top < 10; i++) { await drag(cdp, jx, jy, 0, -60, 2500); top = Math.max(top, Number(await game.textContent('#kmh'))); }
  check(top >= 10, `the car drives (up to ${top} km/h)`);
  if (shots) await game.screenshot({ path: path.join(shots, 'obelisque-2-car.png') });
  check(await waitFor(game, () => document.getElementById('exit').classList.contains('ok'), 30000), 'the car slows down enough to get out');
  await game.tap('#exit');
  check(await waitFor(game, () => document.body.classList.contains('foot') && document.body.classList.contains('near'), 15000), 'the player is back on foot next to the car');
  // Walking away takes the car out of reach (3.8 m): proof that the player moved.
  let away = false;
  for (const [dx, dy] of [[0, 60], [-60, 0], [60, 0], [0, -60]]) {
    for (let i = 0; i < 3 && !away; i++) { await drag(cdp, jx, jy, dx, dy, 2000); away = !(await game.evaluate(() => document.body.classList.contains('near'))); }
    if (away) break;
  }
  check(away, 'the player walks away from the car');
  if (shots) await game.screenshot({ path: path.join(shots, 'obelisque-3-walk.png') });
  // HD pack (source T52): same-origin files under tex/ beside the game; Chromium in software WebGL may lack ASTC, so none is required.
  const tex = all.filter(r => r.pg === game && r.u.startsWith(base + GAME + 'tex/')).map(r => r.u.slice(base.length));
  console.log(`  info: ${tex.length} request(s) under ${GAME}tex/ ${JSON.stringify(tex)}`);
  check(all.every(r => r.pg !== about || !r.u.includes(GAME + 'tex/')), 'the /about page requests nothing under tex/');
  const foreign = all.filter(r => r.pg !== about && /^(https?|wss?):/.test(r.u) && new URL(r.u.replace(/^ws/, 'http')).host !== new URL(base).host).map(r => r.u);
  check(foreign.length === 0, `no request to another domain ${foreign.length ? JSON.stringify(foreign.slice(0, 5)) : ''}`);
  check(bad.filter(u => u.includes(GAME)).length === 0, `no answer in error from the game's files ${JSON.stringify(bad.filter(u => u.includes(GAME)))}`);
  check(errors.length === 0, `console errors: ${JSON.stringify(errors)}`);
  await ctx.close();
}

// Same game page with the source's test hooks (#boucle: real loop and start), so the optional packs load as on a phone.
async function packChecks(base) {
  const ctx = await browser.newContext({ ...devices['iPhone 15 landscape'] });
  const game = await ctx.newPage(), origin = new URL(base).origin, all = [], answers = new Map(), bad = [], errors = [], sockets = [];
  ctx.on('request', q => all.push(q.url()));
  ctx.on('response', r => { answers.set(r.url(), r.status()); if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); });
  await ctx.route('**/*', r => new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  game.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  game.on('pageerror', e => errors.push('pageerror: ' + e.message));
  game.on('websocket', ws => sockets.push(ws.url()));
  await game.goto(base + GAME + '#boucle', { waitUntil: 'load' });
  await game.waitForFunction(() => window.__game, null, { timeout: 60000 });
  await game.evaluate(() => { window.__game.garde(false); window.__game.finesse(2); });
  await game.waitForSelector('#go', { state: 'visible', timeout: 60000 });
  await game.tap('#go');
  check(await waitFor(game, () => window.__game.started(), 30000), 'packs run: the game starts (#boucle)');
  await game.evaluate(() => { window.__game.garde(false); window.__game.finesse(2); });
  await waitFor(game, () => performance.getEntriesByType('resource').some(e => /\/tex\/[a-z0-9]+-manifeste\.txt$/.test(e.name)), 60000);
  const manUrl = await game.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).find(u => /\/tex\/[a-z0-9]+-manifeste\.txt$/.test(u)) ?? '');
  const nModels = manUrl ? (await (await ctx.request.get(manUrl)).json()).modeles.length : 1;
  const ready = await waitFor(game, n => { const e = window.__game.proches.etat(); return e.etat === 'actif' && e.raison === '' && e.modeles.length >= n; }, 240000, nModels);
  await game.waitForTimeout(8000);   // the HD pack follows
  const people = await game.evaluate(() => window.__game.proches.etat()), hd = await game.evaluate(() => window.__game.hd.etat());
  check(ready, `the people pack is in use (${people.etat}, ${people.modeles.length}/${nModels} models${people.raison ? ', ' + people.raison : ''})`);
  console.log(`  info: HD pack ${JSON.stringify(hd).slice(0, 160)}`);
  const tex = all.filter(u => u.startsWith(base + GAME + 'tex/'));
  const man = tex.find(u => /\/tex\/[a-z0-9]+-manifeste\.txt$/.test(u));
  let expected = [];
  if (man) {
    const m = await (await ctx.request.get(man)).json(), v = man.match(/tex\/([a-z0-9]+)-manifeste/)[1];
    expected = m.modeles.flatMap(x => Object.keys(x.fichiers).map(k => `${base}${GAME}tex/${v}-${x.nom}-${k}${k === 'geo' ? '.txt' : '.ktx2.txt'}`));
  }
  const missing = expected.filter(u => answers.get(u) !== 200);
  check(!!man && expected.length > 0 && missing.length === 0, `people pack: manifest and ${expected.length} model files fetched, all 200 ${missing.length ? JSON.stringify(missing) : ''}`);
  const hdFiles = tex.filter(u => /\/tex\/v\d+-/.test(u));
  check(hdFiles.every(u => answers.get(u) === 200), `HD pack: ${hdFiles.length} file(s) fetched, all 200`);
  console.log(`  info: ${tex.length} request(s) under ${GAME}tex/`);
  if (shots) await game.screenshot({ path: path.join(shots, 'obelisque-4-packs.png') });
  const foreign = all.filter(u => /^(https?|wss?):/.test(u) && new URL(u.replace(/^ws/, 'http')).host !== new URL(base).host);
  check(foreign.length === 0, `packs run: no request to another domain ${foreign.length ? JSON.stringify(foreign.slice(0, 5)) : ''}`);
  check(sockets.length === 0, `packs run: no WebSocket attempt ${JSON.stringify(sockets)}`);
  check(bad.length === 0, `packs run: no answer in error ${JSON.stringify(bad)}`);
  check(errors.length === 0, `packs run: console errors: ${JSON.stringify(errors)}`);
  await ctx.close();
}

let local = [];
try {
  let base = arg('--url', null), log = null, baseline = null;
  if (!base) { const s = await serve(arg('--site', '_site')); local.push(s); base = s.url; log = s.log; }
  if (arg('--baseline', null)) { const s = await serve(arg('--baseline')); local.push(s); baseline = s.url; }
  if (shots) fs.mkdirSync(shots, { recursive: true });
  await networkChecks(base, log, baseline);
  await gameChecks(base);
  await packChecks(base);
} catch (e) { check(false, 'unexpected error: ' + (e?.stack ?? e)); }
await browser.close(); local.forEach(s => s.server.close());
console.log(failures.length ? `\n${failures.length} check(s) failed` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
