# lowertier.github.io

The website for [lowertier](https://github.com/lowertier/lowerTier), served at https://lowertier.github.io.

- `src/index.html`: the home page body. `src/assets/`: styles, script, icon.
- `content/`: the user guides and design notes, copied from lowerTier's `docs/`.
- `build.mjs`: renders both into `_site/`.

```bash
npm ci
scripts/sync-docs.sh ../lowertier   # copy docs from a lowerTier checkout
node build.mjs
python3 -m http.server -d _site 8000
```

Pushing to `main` builds and deploys through GitHub Actions.

The site uses system fonts and requires no font downloads.
The Auto, Light, and Night themes use the control page colors.
Auto follows the system setting.
The browser saves an explicit theme choice for all pages.

## Python index

`node build.mjs` builds `/simple/` offline from `wheels.json`. Each link points to
a GitHub Release wheel and includes its SHA-256 digest. Push, daily and manual Pages
runs also discover stable releases before building. These runs have read-only
repository access. To persist new entries for offline builds,
run `python3 scripts/sync-wheels.py` and commit the updated manifest.
Existing entries are retained and changed digests stop the sync.
