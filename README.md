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
