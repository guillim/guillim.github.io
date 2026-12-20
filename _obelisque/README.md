# Projet Obélisque — the copy hosted on this site

Projet Obélisque is a small 3D open-world browser game for phones (landscape, touch controls): walk or drive around the Place de la Concorde in Paris. It is developed in its own repository, [guillim/projet-obelisque](https://github.com/guillim/projet-obelisque). This site hosts a **copy of its solo mode**, at <https://guillim.github.io/products/obelisque/>, reached from a card on <https://guillim.github.io/about>.

The copy is self-sufficient: it keeps working if the source repository is archived, made private or deleted.

## Where the files are

| Path | What it is | Published? |
|---|---|---|
| `products/obelisque/index.html` | The game: the single self-contained file built by the source (`client/dist/index.html`), copied byte for byte. No front matter, so Jekyll serves it as is (same model as `products/baby-photobook/`). | Yes, at `/products/obelisque/` |
| `assets/img/obelisque-logo.svg` | The card icon (an obelisk, drawn for this site). | Yes |
| `_data/projects.yml` | The "Projet Obélisque" entry, right after Fyrestore. It produces the card on `/about`. | Through `/about` |
| `_obelisque/source.tar.gz` | The source code at the version in place, made with `git archive`: everything needed to rebuild the game, plus its documentation. | No (folders starting with `_` are not published) |
| `_obelisque/README.md` | This file. | No |
| `_obelisque/check.mjs` | The manual check script used below (network and game, with Playwright). | No |

Do not edit `products/obelisque/index.html` by hand: change the game in its source, then refresh the copy.

## Rules (do not change them without Guillim's agreement)

1. **Persistence.** Everything the game needs is copied into this repository. No git submodule, no iframe, no redirect, and no resource loaded from the source repository, its pages or any other host.
2. **No slowdown.** The game file is heavy (about 2.4 MB, 1.4 MB gzipped). It is downloaded only when someone opens the card's link. No other page may load it, not even in advance: no `prefetch`, `preload`, `prerender`, speculation rules, iframe, script or service worker. The card stays a plain link (`target="_blank"`).
3. **Manual updates only.** No CI, no GitHub Actions workflow, no cron, no hook, no bot. Every refresh is done by a person (or an agent they asked), following the procedure below, through a pull request that Guillim merges himself. `check.mjs` is run by hand too.

## Version in place

| | |
|---|---|
| Source | <https://github.com/guillim/projet-obelisque>, branch `main` |
| Commit | `06cdfcd84ce36683592e23075130b9a039b433bd` (2026-12-20 11:51:14 +0000, "Fusion du lot 20 déc. : T41, T53, T45, T47, T49 archivées, B105 fusionné") |
| Copied on | 2026-12-20 |
| Built with | Node v22.23.5, npm 10.9.9 (`npm ci`, then `npx vitest run`: 180 tests passed, then `npm run build`) |
| `products/obelisque/index.html` | 2,477,229 bytes, sha256 `864bf1e19d796b6dc30d2d0f444c8f2451426ad973d42fe8bd59adce722ef02c` |
| `_obelisque/source.tar.gz` | 2,215,037 bytes, sha256 `139bae1b716e13bfe0a7a90b4fd1ccf80268624cd6bb248093f5be5d88699d1b`, 162 files |

To see which version is live: `curl -s https://guillim.github.io/products/obelisque/ | sha256sum` and compare with the line above.

What to expect when playing: there is no game server on this site, so the game is played solo: the JOUER button starts at once without any connection (SE CONNECTER would try `wss://guillim.github.io/ws`, fail and fall back to solo with a message). Since T53 there is no "solo" indicator at the top right; the network state ("solo") is in the settings panel. No WebSocket attempt is made with JOUER, and there is no console error and no request to another domain.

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

```bash
cd "$WORK/src/client"
node --version && npm --version
npm ci
npx vitest run
npm run build
wc -c dist/index.html && sha256sum dist/index.html
```

**3. Build `master` as it is (baseline for the network check), then start a branch.**

```bash
cd "$SITE" && git checkout master && git pull
bundle install
bundle exec jekyll build -d "$WORK/site-master"
git checkout -b obelisque-refresh-$(date +%Y%m%d)
```

**4. Copy the game, byte for byte.**

```bash
cp "$WORK/src/client/dist/index.html" products/obelisque/index.html
cmp products/obelisque/index.html "$WORK/src/client/dist/index.html" && echo identical
```

**5. Make the source archive at the same commit**, without `qa/` (test captures, about 100 MB) and `client/dist-cdn/` (another build). If it is over 20 MB, ask Guillim before committing it.

```bash
git -C "$WORK/src" archive --format=tar --prefix=projet-obelisque/ "$SHA" -- . ':(exclude)qa' ':(exclude)client/dist-cdn' | gzip -n -9 > _obelisque/source.tar.gz
ls -l _obelisque/source.tar.gz && sha256sum _obelisque/source.tar.gz
gzip -dc _obelisque/source.tar.gz | git get-tar-commit-id
tar -tzf _obelisque/source.tar.gz | grep -cE '^projet-obelisque/(qa|client/dist-cdn)/'
```

`git get-tar-commit-id` must print `$SHA`; the last command must print `0`.

**6. Prove the archive is enough on its own:** rebuild from it in an empty folder; the result must be identical to the copied file.

```bash
mkdir "$WORK/rebuild" && tar -xzf _obelisque/source.tar.gz -C "$WORK/rebuild"
cd "$WORK/rebuild/projet-obelisque/client" && npm ci && npx vitest run && npm run build
cmp dist/index.html "$SITE/products/obelisque/index.html" && echo identical
```

**7. Build the site.** The build must succeed (the two Liquid warnings from `about.md` are old and harmless), the published game must be identical, and `_obelisque` must not be published.

```bash
cd "$SITE" && bundle exec jekyll build
cmp _site/products/obelisque/index.html products/obelisque/index.html && echo identical
test ! -e _site/_obelisque && echo "_obelisque not published"
```

**8. Run the network and game checks** (Playwright, Chromium with software WebGL, emulated iPhone 15 in landscape). Run them from the rebuilt `client/` folder, where Playwright is installed.

```bash
cd "$WORK/rebuild/projet-obelisque/client" && npx playwright install chromium
node "$SITE/_obelisque/check.mjs" --site "$SITE/_site" --baseline "$WORK/site-master" --shots "$WORK/shots"
```

It must end with `all checks passed`. It checks that `/`, `/about` and the first article linked from the home page request nothing under `/products/obelisque/` (in the browser and on the server side), that `/about` differs from `master` by the card icon at most, and that a tap on the card opens the game, which starts, is solo, lets the player get into a car, drive, get out and walk, with no request to another domain and no WebSocket attempt and no console error. Look at the three screenshots in `$WORK/shots`.

**9. Record the version and open the pull request.** Update "Version in place" above, add one line to "History" below, then:

```bash
cd "$SITE"
git add products/obelisque/index.html _obelisque/source.tar.gz _obelisque/README.md
git commit -m "Refresh Projet Obélisque to ${SHA:0:7}"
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
npm ci && npx vitest run && npm run build                       # -> dist/index.html
```

Then follow steps 4 and 7 to 10 above (skip step 5, or replace the archive with one made from the new source if the game was changed). To keep developing the game, start a new repository from the extracted folder (`git init`). Building needs Node (version 22 was used) and the npm registry: `package-lock.json` pins the exact versions (Three.js 0.187.0, Vite 6, vite-plugin-singlefile 2, TypeScript 5, Vitest 2).

## History

One line per refresh, newest last.

| Date | Source commit | `index.html` sha256 | Size | Archive sha256 | Note |
|---|---|---|---|---|---|
| 2026-12-18 | `48054dcd7c0f5c9393f14bcb57cfe414dce67f35` | `1edfbd9637245745f47e8ba8bfea670eb5b9786558febc89019bd43895e1cd7a` | 3,594,833 B | `6eeea1954bec81bcbe6587e4b6d599fd97bb3006608672800a2c7027f7aa938f` | First copy, solo mode. |
| 2026-12-18 | `140356c8493d7f1c70aa928ac4a22ad95c03b0d6` | `7c7cd0039ad1dbc51dfe74f210b0065e3b21d7c46ab24b6cbaea036ac205a3a5` | 2,369,764 B | `caee4d49b377fb2a77f523cfc9d3839f6678f160af9f45381365e6e3c1ab5ca9` | Night session 17–18 Dec: real-size square, new characters and actions, concert, crêpe truck, balloons; lighter page. |
| 2026-12-18 | `95359a31a23d82b35a87f34a3526adf7a73bb238` | `772a20bb37cfe6aad4905e69dec91c5a2bf9edbe30833af6c91fb88b6898ad6f` | 2,392,171 B | `9ac003b27fb0acaf7f744a99950c24f637ea798afbc5a9fe357a61ffcf0504fe` | Streets closed by visible obstacles, hug at real distance, lighter far people, minimap. |
| 2026-12-20 | `06cdfcd84ce36683592e23075130b9a039b433bd` | `864bf1e19d796b6dc30d2d0f444c8f2451426ad973d42fe8bd59adce722ef02c` | 2,477,229 B | `139bae1b716e13bfe0a7a90b4fd1ccf80268624cd6bb248093f5be5d88699d1b` | Batch of 20 Dec (T36–T41, T53 and others): summer light, far city, density, settings panel; `check.mjs` updated (JOUER opens no WebSocket). |

## Credits and licences (from the source README)

The code of the game and its textures, clothes, hair, cars and scenery, all generated by code, are Guillim's (Projet Obélisque). No brand, shop sign or advertising. The game is an original creation "in the spirit of" a genre, with no name, logo or asset from an existing game.

- **Characters**: base mesh, morph targets, skeleton and weights from MakeHuman / MPFB2 (makehumancommunity), CC0. Textures, clothes and hair are generated by the code of the source repository.
- **Animations**: clips from Quaternius' "Universal Animation Library" 1 and 2, CC0, retargeted offline to the game's 22-bone skeleton. The original files are neither versioned nor bundled.
- **Map of the square**: © OpenStreetMap contributors, data under the ODbL licence (<https://www.openstreetmap.org/copyright>): dimensions and positions of the central island, fountains, pavilions, balustrades, rostral columns, lamp posts, traffic lights, trees, façades, quay and bridge. Extracted by `tools/map/extract.py`; the derived files `shared/map-data.ts` and `tools/map/concorde.json` (inside the archive) remain under the ODbL. The game's start screen shows the credit too.
- **Roads and street furniture** (built into the game): pedestrian crossings, traffic islands and the positions of lighting, traffic signals and bollards from Paris open data (Ville de Paris, opendata.paris.fr, Licence Ouverte v2); dropped kerbs, litter bins, bike racks, metro entrances and cameras from OpenStreetMap (ODbL, same credit). Extracted by `tools/map/marks.py` and `tools/map/furniture.py` into `shared/marks-data.ts` and `shared/furniture-data.ts`; `tools/map/data-details/` (inside the archive) holds the derived positions. The game's start screen credits Ville de Paris (Licence Ouverte) too.
