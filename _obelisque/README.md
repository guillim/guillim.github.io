# Projet Obélisque — the copy hosted on this site

Projet Obélisque is a small 3D open-world browser game for phones (landscape, touch controls): walk or drive around the Place de la Concorde in Paris. It is developed in its own repository, [guillim/projet-obelisque](https://github.com/guillim/projet-obelisque). This site hosts a **copy of its solo mode**, at <https://guillim.github.io/products/obelisque/>, which used to be reached from a card on <https://guillim.github.io/about>.

**The copy was removed on 1 January 2027: `/products/obelisque/` no longer exists. Do not refresh or recreate it.** It was outdated and duplicated <https://guillim.github.io/projet-obelisque/>, the page that the source repository publishes by itself at each push to its `main`, and that the card on `/about` opens. Everything below describes the copy as it was and is kept for the record, with the source archive.

The copy is self-sufficient: it keeps working if the source repository is archived, made private or deleted.

## Where the files are

| Path | What it is | Published? |
|---|---|---|
| `products/obelisque/index.html` | The game: the single self-contained file built by the source (`client/dist/index.html`), copied byte for byte. No front matter, so Jekyll serves it as is (same model as `products/baby-photobook/`). | Yes, at `/products/obelisque/` |
| `products/obelisque/tex/` | The optional packs and their notice, built by the source (`client/dist/tex/`) and copied byte for byte, exactly the files listed by the source's `node deploy/publication.mjs`: the HD texture pack (`v3-*.ktx2.txt`, 3 files of base64 text, 466,625 bytes each, and the sky photo `v1-ciel.jpg.txt`, 138,140 bytes), the people pack (`p1-manifeste.txt` and 4 files per model, `p1-<model>-{geo.txt,c.ktx2.txt,n.ktx2.txt,r.ktx2.txt}`, 5 models, about 6 MB) and `LICENCE-Rocketbox-MIT.txt`, the MIT notice of the Microsoft Rocketbox people the pack is made from (it must ship with the pack). The game fetches the packs from `tex/` next to its `index.html`, only after play starts. No front matter, so Jekyll copies them as plain files (`.txt`, served as `text/plain`). | Yes, at `/products/obelisque/tex/` |
| `assets/img/obelisque-logo.svg` | The card icon (an obelisk, drawn for this site). | Yes |
| `_data/projects.yml` | The "Projet Obélisque" entry, right after Fyrestore. It produces the card on `/about`. | Through `/about` |
| `_obelisque/source.tar.gz` | The source code at the version in place, made with `git archive`: everything needed to rebuild the game, plus its documentation. | No (folders starting with `_` are not published) |
| `_obelisque/README.md` | This file. | No |
| `_obelisque/check.mjs` | The manual check script used below (network and game, with Playwright). | No |

Do not edit `products/obelisque/index.html` or `tex/` by hand: change the game in its source, then refresh the copy.

## Rules (do not change them without Guillim's agreement)

1. **Persistence.** Everything the game needs is copied into this repository. No git submodule, no iframe, no redirect, and no resource loaded from the source repository, its pages or any other host. The HD texture pack and the people pack are part of it: same origin, `tex/` beside `index.html`, nothing from another host.
2. **No slowdown.** The game file is heavy (about 2.8 MB, 1.5 MB gzipped). It is downloaded only when someone opens the card's link. No other page may load it, not even in advance: no `prefetch`, `preload`, `prerender`, speculation rules, iframe, script or service worker. The optional packs (`tex/`: HD textures and sky photo about 1.5 MB, people about 6 MB) are fetched by the game itself, only after play has started and never by any other page; they are not a prefetch of the game. The card stays a plain link (`target="_blank"`).
3. **Manual updates only.** No CI, no GitHub Actions workflow, no cron, no hook, no bot. Every refresh is done by a person (or an agent they asked), following the procedure below, through a pull request that Guillim merges himself. `check.mjs` is run by hand too.

## Version in place

| | |
|---|---|
| Source | <https://github.com/guillim/projet-obelisque>, branch `main` |
| Commit | `ee9c2855c6a04d2bd337b1d64da152e944c9ba8b` (2026-12-23 16:30:31 +0100, "Fusion de main dans t90-looping-moto") |
| Copied on | 2026-12-23 |
| Built with | Node v22.24.0, npm 10.9.9 (`npm ci` in `server/` and `client/`, then `npx vitest run`: 356 tests passed, then `npm run build`) |
| `products/obelisque/index.html` | 2,791,564 bytes, sha256 `698cc565b6fc67ee71ff51544672bcd078c899ffb0b9565f070db9910f949991` (build tag `ee9c285`) |
| `products/obelisque/tex/` | 26 files, 7,569,293 bytes (table below) |
| `products/obelisque/` in all | 27 files, 10,360,857 bytes |
| `_obelisque/source.tar.gz` | 7,634,271 bytes, sha256 `39645e4a5f4352516a0a67c760542b7baed331a5dc2c6c3207df635220ef5479`, 390 files |

| `products/obelisque/tex/` | Bytes | sha256 |
|---|---|---|
| `v3-pierre-c.ktx2.txt` | 466,625 | `82131771342e5337b630b95efa462c98e5b84801db68b7c3226ea2537f08b5fa` |
| `v3-pierre-n.ktx2.txt` | 466,625 | `da4af2b155f9c7113502cb2eacf7c35b33a6d957e4fd351999f0d5127f5166c2` |
| `v3-calcaire-c.ktx2.txt` | 466,625 | `f741663897ec89269f4388baecd757e27d16580ca695c8cceec79ababa2e5ff6` |
| `v1-ciel.jpg.txt` | 138,140 | `e229e6cfac282768886958592f57f86027ae099290c6e45c7222e2ca7db96a13` |
| `p1-manifeste.txt` | 2,040 | `219ca1e3b9738eedffc03ab7b31c6362a2639f2af7114d95d515741291f1648d` |
| `p1-h1-geo.txt` | 132,416 | `39979ed5c5d8d6d40e76ba662dbe6699b16e4ce095c18d56c2a2b07005e65dbf` |
| `p1-h1-c.ktx2.txt` | 699,544 | `2b8fd57b44046a2c5dd53c3c33e2ae49ed56a1a6e9018799ce80f0433f3ecb51` |
| `p1-h1-n.ktx2.txt` | 175,212 | `72e081df93b2270dd2426f439c3fb4a38ba210db6c3036d7c90ff870b0855cb4` |
| `p1-h1-r.ktx2.txt` | 175,212 | `e5545313d56805086d4396d59114d753defc21b9800bf980785e922e601d0743` |
| `p1-f1-geo.txt` | 165,744 | `1ada4eb7f65b29ca18abbe9cf8c62f4a433f730f7b464b6d057f58b931d2b60b` |
| `p1-f1-c.ktx2.txt` | 699,544 | `cf32ff605d97c4fc2c56ef0fd2071890cd08b02d4b4e0dfb94a84bfd51dd3d24` |
| `p1-f1-n.ktx2.txt` | 175,212 | `23438fcd40d98b7955e0b09a1694e94a9cd9059566749e3e357035096b5661ed` |
| `p1-f1-r.ktx2.txt` | 175,212 | `a98b2ac97d730977fd6e8e184293fb710ba96b86ddc71ea9565f27247d57993c` |
| `p1-h2-geo.txt` | 132,664 | `e241be8e93bb036860b6dabdd52a0223999f6fc883b9b4a91276d64c8114fe85` |
| `p1-h2-c.ktx2.txt` | 699,544 | `9e055c2eff2946f5b6c9fbe36199b662a5676ed55773579d993bf98a264f704c` |
| `p1-h2-n.ktx2.txt` | 175,212 | `cd826126d7ebc5601886b7d080e0ce19cffcba071dbcdbec46c1b44701f41b35` |
| `p1-h2-r.ktx2.txt` | 175,212 | `6815345ed02ade4e3a58ae4d05926ef79f455ad4e74210fecd3bce0cdf58144a` |
| `p1-h3-geo.txt` | 172,712 | `f54454ef344cdd9f03af48f84d1af1415e3bb7a4eaf36cf8804d3b8bd7cd2283` |
| `p1-h3-c.ktx2.txt` | 699,544 | `415ee7390f805707bcca8eef7d44213b7ca6e129bcc195ef4e786997ab195ccd` |
| `p1-h3-n.ktx2.txt` | 175,212 | `12b235eaf0f4fd5c5fdf695c2c625532838bf570455243013a937b5e7e38c488` |
| `p1-h3-r.ktx2.txt` | 175,212 | `83f3463caa7db1cc798ca88a0a0ff81402ea81b7ad3c59008515c1e9b5f7a725` |
| `p1-f2-geo.txt` | 174,796 | `a7903cfb00d954e5713e9186f91caf660aa9605543cb0789be39cc616911927e` |
| `p1-f2-c.ktx2.txt` | 699,544 | `9045387dbf894acb96224285e8fef9730f3b3a7ad31e61046b9d364102e3a659` |
| `p1-f2-n.ktx2.txt` | 175,212 | `d78f47b048c1001220851c66ca1433a03c68d6550e625dd3f88c553e23fa5e44` |
| `p1-f2-r.ktx2.txt` | 175,212 | `ced93e1d9fff8751b28c584c99780712b5778281ff57d3964b44d9c5a2eac20f` |
| `LICENCE-Rocketbox-MIT.txt` | 1,066 | `17474e386e0b9e1a700cc3d06b2b0882a2c376d9c6b49c7f8274409b8f8d2352` |

To see which version is live: `curl -s https://guillim.github.io/products/obelisque/ | sha256sum` and compare with the line above.

What to expect when playing: there is no game server on this site, so the game is played solo: the JOUER button starts at once without any connection (SE CONNECTER would try `wss://guillim.github.io/ws`, fail and fall back to solo with a message). Since T54 there is no settings panel and no "solo" indicator for players (the readouts show with `?debug` in the URL). No WebSocket attempt is made with JOUER, and there is no console error and no request to another domain. The HD photo textures (buildings first, and a photo sky) arrive a few seconds after play starts, from `tex/` on this site, and fade in over a second; the game plays on its built-in textures if they are missing, slow or unsupported (no ASTC). The ground has no photo since T55. The people pack (T74: five near people made from Microsoft Rocketbox models, about 6 MB) follows the same way: fetched from `tex/` after play starts, model by model, and put on the people out of sight; without it the game keeps its built-in people. On a slow phone the game may lower its sharpness and then wait before fetching the packs. The game's report copied from the phone names its build (`version ee9c285`).

## Manual refresh, command by command

Do it on a branch from `master`, and open a pull request. Merging the pull request puts the new version online: only Guillim merges.

Set two paths first:

```bash
SITE=/path/to/guillim.github.io
WORK=$(mktemp -d)
```

**1. Get the source and note its commit.** The repository is about 1.5 GB with its history: clone without blobs.

```bash
git clone --filter=blob:none https://github.com/guillim/projet-obelisque.git "$WORK/src"
cd "$WORK/src" && git checkout main
SHA=$(git rev-parse HEAD); echo "$SHA"; git log -1 --format='%ci %s'
```

**2. Build and test the game.** All tests must pass and the build must end with `dist/index.html`.

The client tests start the relay server, so `server/` is installed and built first.

```bash
cd "$WORK/src/server" && npm ci && npm run build
cd "$WORK/src/client"
node --version && npm --version
npm ci
npx vitest run
npm run build
wc -c dist/index.html && sha256sum dist/index.html
node ../deploy/publication.mjs dist > "$WORK/publication.txt"     # the files to publish (27 on 2026-12-23)
```

**3. Build `master` as it is (baseline for the network check), then start a branch.**

```bash
cd "$SITE" && git checkout master && git pull
bundle install
bundle exec jekyll build -d "$WORK/site-master"
git checkout -b obelisque-refresh-$(date +%Y%m%d)
```

**4. Copy the game and its packs, byte for byte**: exactly the files listed by `publication.mjs` (step 2), nothing else from `dist/`. The old `tex/` is emptied first.

```bash
rm -rf products/obelisque/tex && mkdir -p products/obelisque/tex
while read f; do cp "$WORK/src/client/dist/$f" "products/obelisque/$f"; done < "$WORK/publication.txt"
while read f; do cmp "$WORK/src/client/dist/$f" "products/obelisque/$f" || echo "DIFF $f"; done < "$WORK/publication.txt"
find products/obelisque -type f | wc -l       # must equal the number of lines of publication.txt
(cd products/obelisque && while read f; do echo "$f $(stat -c %s "$f") $(sha256sum "$f" | cut -c1-64)"; done < "$WORK/publication.txt")
```

**5. Make the source archive at the same commit**, without `qa/` (test captures, about 100 MB) and `client/dist-cdn/` (another build). If it is over 20 MB, ask Guillim before committing it.

```bash
git -C "$WORK/src" archive --format=tar --prefix=projet-obelisque/ "$SHA" -- . ':(exclude)qa' ':(exclude)client/dist-cdn' | gzip -n -9 > _obelisque/source.tar.gz
ls -l _obelisque/source.tar.gz && sha256sum _obelisque/source.tar.gz
gzip -dc _obelisque/source.tar.gz | git get-tar-commit-id
tar -tzf _obelisque/source.tar.gz | grep -cE '^projet-obelisque/(qa|client/dist-cdn)/'
```

`git get-tar-commit-id` must print `$SHA`; the last command must print `0`.

**6. Prove the archive is enough on its own:** rebuild from it in an empty folder; the result must be identical to the copied files.

The build writes the short commit id into the game (`version …` in the report copied from the phone), read with `git rev-parse`. The archive has no git history, so without help the rebuild says `version ?` and differs by those bytes only; a tiny `git` stand-in that prints the short id gives a byte-identical rebuild.

```bash
mkdir "$WORK/rebuild" && tar -xzf _obelisque/source.tar.gz -C "$WORK/rebuild"
cd "$WORK/rebuild/projet-obelisque/server" && npm ci && npm run build
cd ../client && npm ci && npx vitest run
mkdir -p "$WORK/bin" && printf '#!/bin/sh\necho %s\n' "${SHA:0:7}" > "$WORK/bin/git" && chmod +x "$WORK/bin/git"
PATH="$WORK/bin:$PATH" npm run build
node ../deploy/publication.mjs dist | cmp - "$WORK/publication.txt" && echo "same list"
while read f; do cmp "dist/$f" "$SITE/products/obelisque/$f" || echo "DIFF $f"; done < "$WORK/publication.txt"
```

**7. Build the site.** The build must succeed (the two Liquid warnings from `about.md` are old and harmless), the published game must be identical, and `_obelisque` must not be published.

```bash
cd "$SITE" && bundle exec jekyll build
cmp _site/products/obelisque/index.html products/obelisque/index.html && echo identical
for f in products/obelisque/tex/*; do cmp "_site/$f" "$f"; done && echo "tex identical"
test ! -e _site/_obelisque && echo "_obelisque not published"
```

**8. Run the network and game checks** (Playwright, Chromium with software WebGL, emulated iPhone 15 in landscape). Run them from the rebuilt `client/` folder, where Playwright is installed. If Playwright's own Chromium cannot be installed, give another one with `--chrome <path>` (or `CHROME=<path>`).

```bash
cd "$WORK/rebuild/projet-obelisque/client" && npx playwright install chromium
node "$SITE/_obelisque/check.mjs" --site "$SITE/_site" --baseline "$WORK/site-master" --shots "$WORK/shots"
```

It must end with `all checks passed`. It checks that `/`, `/about` and the first article linked from the home page request nothing under `/products/obelisque/` (in the browser and on the server side), that `/about` differs from `master` by the card icon at most, and that a tap on the card opens the game, which starts, is solo, lets the player get into a car, drive, get out and walk, with no request to another domain and no WebSocket attempt and no console error; the game's requests under `tex/` are listed (info line; none is required, a browser without ASTC fetches none) and `/about` requests nothing there. A last run opens the game with the source's test hooks (`#boucle`: real loop and start; the fluidity guard off and a fixed sharpness, because at the emulator's lowest sharpness the packs wait) and checks that every file of the people pack's manifest and of the HD pack is fetched from the same origin and answers 200, with no 404, no request to another domain, no WebSocket and no console error. Look at the four screenshots in `$WORK/shots` (the fourth is the packs run, with the people of the pack).

**9. Record the version and open the pull request.** Update "Version in place" above, add one line to "History" below, then:

```bash
cd "$SITE"
git add -A products/obelisque/index.html products/obelisque/tex _obelisque/source.tar.gz _obelisque/README.md _obelisque/check.mjs
git commit -m "Mise à jour de Projet Obélisque vers ${SHA:0:7}"
git push -u origin HEAD
```

Open a pull request to `master`. Do not merge it: Guillim does.

**10. After the merge**, once GitHub Pages has published (a minute or two), check the public site, then play it on a real phone.

```bash
cd "$WORK/rebuild/projet-obelisque/client"
node "$SITE/_obelisque/check.mjs" --url https://guillim.github.io --shots "$WORK/shots-live"
curl -s https://guillim.github.io/products/obelisque/ | sha256sum
```

## If the source repository no longer exists

`_obelisque/source.tar.gz` holds the whole source tree at the version in place (client, shared simulation, server, tools, docs, `CLAUDE.md`, `PLAN.md`, `PROGRESS.md`), without the git history, the test captures (`qa/`) and the raw third-party downloads, which were never in the repository.

```bash
mkdir obelisque && tar -xzf _obelisque/source.tar.gz -C obelisque
gzip -dc _obelisque/source.tar.gz | git get-tar-commit-id     # the commit it came from
cd obelisque/projet-obelisque/client
(cd ../server && npm ci && npm run build)                        # the client tests start the relay
npm ci && npx vitest run && npm run build                       # -> dist/index.html and dist/tex/
```

Then list the files with `node ../deploy/publication.mjs dist > "$WORK/publication.txt"` and follow steps 4 (index.html and tex/) and 7 to 10 above (skip step 5, or replace the archive with one made from the new source if the game was changed). To keep developing the game, start a new repository from the extracted folder (`git init`). Building needs Node (version 22 was used) and the npm registry: `package-lock.json` pins the exact versions (Three.js 0.187.0, Vite 6, vite-plugin-singlefile 2, TypeScript 5, Vitest 2).

## History

One line per refresh, newest last.

| Date | Source commit | `index.html` sha256 | Size | Archive sha256 | Note |
|---|---|---|---|---|---|
| 2026-12-18 | `48054dcd7c0f5c9393f14bcb57cfe414dce67f35` | `1edfbd9637245745f47e8ba8bfea670eb5b9786558febc89019bd43895e1cd7a` | 3,594,833 B | `6eeea1954bec81bcbe6587e4b6d599fd97bb3006608672800a2c7027f7aa938f` | First copy, solo mode. |
| 2026-12-18 | `140356c8493d7f1c70aa928ac4a22ad95c03b0d6` | `7c7cd0039ad1dbc51dfe74f210b0065e3b21d7c46ab24b6cbaea036ac205a3a5` | 2,369,764 B | `caee4d49b377fb2a77f523cfc9d3839f6678f160af9f45381365e6e3c1ab5ca9` | Night session 17–18 Dec: real-size square, new characters and actions, concert, crêpe truck, balloons; lighter page. |
| 2026-12-18 | `95359a31a23d82b35a87f34a3526adf7a73bb238` | `772a20bb37cfe6aad4905e69dec91c5a2bf9edbe30833af6c91fb88b6898ad6f` | 2,392,171 B | `9ac003b27fb0acaf7f744a99950c24f637ea798afbc5a9fe357a61ffcf0504fe` | Streets closed by visible obstacles, hug at real distance, lighter far people, minimap. |
| 2026-12-20 | `06cdfcd84ce36683592e23075130b9a039b433bd` | `864bf1e19d796b6dc30d2d0f444c8f2451426ad973d42fe8bd59adce722ef02c` | 2,477,229 B | `139bae1b716e13bfe0a7a90b4fd1ccf80268624cd6bb248093f5be5d88699d1b` | Batch of 20 Dec (T36–T41, T53 and others): summer light, far city, density, settings panel; `check.mjs` updated (JOUER opens no WebSocket). |
| 2026-12-21 | `a51797842e6961163f70b8641b9311a02b7d0efc` | `1144428370ce4bd3ca346c52c7dfe5f3a538cd784d2dca22b8e63e1221312986` | 2,542,674 B | `1792169ed0d2f2eca68b5264e143bfddb3ca748ffae24c7875570a26af7e0d74` | HD texture pack (T52) copied to `tex/` (3 files, v3), no settings panel (T54), no ground photo (T55); `check.mjs` accepts the same-origin `tex/` requests and no longer reads a settings-panel indicator. |
| 2026-12-23 | `e1035175e9bbe4dbcc44cd5e05f74c511e153329` | `b7c310034ec8c8153a23d63beea9f1a0a4b65a07e81d9e45f3b8dae65faa93d4` | 2,696,355 B | `5878f79c44eeed8e42ce668c2a1d63a59948ed409b8bf63e5a6c4f5c392dfa78` | Work of 21–23 Dec (new people with the Rocketbox people pack, crashes and their effects, night festival, ground-hold camera and others): 26 files from `publication.mjs`, `tex/` now HD pack v3 + people pack p1 + MIT notice; `check.mjs` gets `--chrome`, a 404 check and a packs run (`#boucle`) that requires every people-pack file. |
| 2026-12-23 | `ee9c2855c6a04d2bd337b1d64da152e944c9ba8b` | `698cc565b6fc67ee71ff51544672bcd078c899ffb0b9565f070db9910f949991` | 2,791,564 B | `39645e4a5f4352516a0a67c760542b7baed331a5dc2c6c3207df635220ef5479` | Work of 23 Dec: new trees near and far and by night (T80, T88), photo sky (`tex/v1-ciel.jpg.txt`, new file in the HD pack), ground and façades reworked (T81, T84), 24 full people near the camera, concert included (T83, T89), two-person hug (T76), race motorbike, double loop, handbrake drifts and barrel roll (T90): 27 files from `publication.mjs`; `check.mjs` unchanged. |

## Credits and licences (from the source README)

The code of the game and its textures, clothes, hair, cars and scenery, all generated by code, are Guillim's (Projet Obélisque). No brand, shop sign or advertising. The game is an original creation "in the spirit of" a genre, with no name, logo or asset from an existing game.

- **Characters**: base mesh, morph targets, skeleton and weights from MakeHuman / MPFB2 (makehumancommunity), CC0. Textures, clothes and hair are generated by the code of the source repository.
- **Near people** (people pack, `tex/p1-*`): five adults of the Microsoft Rocketbox library, MIT licence, © Microsoft (Copyright (c) 2020 Microsoft). The notice ships beside the pack as `products/obelisque/tex/LICENCE-Rocketbox-MIT.txt` and is in the archive (`tools/humans/proches/LICENCE-Rocketbox-MIT.md`). The raw library files are neither versioned nor bundled.
- **Animations**: clips from Quaternius' "Universal Animation Library" 1 and 2, CC0, retargeted offline to the game's 22-bone skeleton. The original files are neither versioned nor bundled.
- **Map of the square**: © OpenStreetMap contributors, data under the ODbL licence (<https://www.openstreetmap.org/copyright>): dimensions and positions of the central island, fountains, pavilions, balustrades, rostral columns, lamp posts, traffic lights, trees, façades, quay and bridge. Extracted by `tools/map/extract.py`; the derived files `shared/map-data.ts` and `tools/map/concorde.json` (inside the archive) remain under the ODbL. The game's start screen shows the credit too.
- **Roads and street furniture** (built into the game): pedestrian crossings, traffic islands and the positions of lighting, traffic signals and bollards from Paris open data (Ville de Paris, opendata.paris.fr, Licence Ouverte v2); dropped kerbs, litter bins, bike racks, metro entrances and cameras from OpenStreetMap (ODbL, same credit). Extracted by `tools/map/marks.py` and `tools/map/furniture.py` into `shared/marks-data.ts` and `shared/furniture-data.ts`; `tools/map/data-details/` (inside the archive) holds the derived positions. The game's start screen credits Ville de Paris (Licence Ouverte) too.
