# lowertier.github.io

The website for [lowertier](https://github.com/lowertier/lowerTier), served at https://lowertier.github.io.

- `src/index.html`: the home page body. `src/assets/`: styles, script, icon.
- `content/`: the user guides and design notes, copied from lowerTier's `docs/`.
- `build.mjs`: renders both into `_site/`.

```bash
npm ci
scripts/sync-docs.sh ../lowertier   # copy docs from a lowerTier checkout
scripts/fetch-font.sh               # download Panchang into fonts/ (not committed)
node build.mjs
python3 -m http.server -d _site 8000
```

Pushing to `main` builds and deploys through GitHub Actions.

The display face is [Panchang](https://www.fontshare.com/fonts/panchang) by the Indian Type Foundry, under the ITF Free Font License.
The license allows self-hosting it for this site but not redistributing the file, so the build downloads it and the repository does not hold it.
