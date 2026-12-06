# Write the Word

Type out the whole Bible, verse by verse, and memorize scripture. Plain HTML/CSS/JavaScript with no build step.
The same `www/` folder becomes the web version, the iPhone app and the Android app.

## Files

| File | What it does |
|---|---|
| `www/index.html` | Page layout: header (☰ menu, title), the four tabs, drawers |
| `www/styles.css` | All looks: themes, glass buttons, typing colours, memorized-blue gradient |
| `www/app.js` | All behaviour: typing engine, progress, memorize levels, My Bible, notes, settings, version downloads, API.Bible |
| `www/config.js` | Optional built-in API.Bible key (NKJV for everyone) |
| `www/data/kjv.json` | Built-in King James text (public domain) |
| `www/sw.js` | Service worker: caches the web version so it works offline |
| `www/manifest.webmanifest` | Name, icon and colours for "Add to Home Screen" |
| `www/privacy.html` | Privacy policy (the stores require one) |
| `capacitor.config.json`, `package.json`, `codemagic.yaml` | Turn `www/` into iPhone and Android apps, built in the cloud |
| `.github/workflows/pages.yml` | Publishes the web version on GitHub Pages |
| `assets/` | Source logo and opening-screen images for the store apps |
| `store/screenshots/` | App Store and Google Play screenshots |
| `serve.ps1` | Tiny local server for testing on this PC |

## Run it on this PC

```powershell
powershell -ExecutionPolicy Bypass -File serve.ps1
```
Then open http://localhost:8787 in a browser.

## App Store, Google Play and the web

See **STORE.md** for the full step-by-step.

## NKJV

NKJV is copyrighted (Thomas Nelson), so it isn't built in. To use it legally:
1. Create a free account at https://api.bible and copy your API key.
2. In the app: ☰ → NKJV & licensed versions → paste the key → **Find versions** → Add NKJV.
3. If NKJV isn't listed, request access to it in your API.Bible dashboard (some versions need approval).
4. For the store apps you can put your key in `www/config.js` so everyone gets NKJV, if your API.Bible plan allows it.

Free versions (ASV, YLT, BBE, Darby) download from inside the app (☰ → Get).

## Editing the code: quick recipes

After any change, bump `CACHE` in `www/sw.js` (for example `'bibletyper-v3'`) so installed web copies pick it up.

**Change how many words memorize mode hides per level** (`www/app.js`):
```js
const LEVELS = [0, .15, .30, .45, .60, .75, .90, 1];   // try [0, .25, .5, .75, 1] for faster
```

**Change the hold times** for highlight/notes (`www/app.js`, in `attachHold`): `500` and `1500` are milliseconds.

**Add a highlight colour:** add a name to `const HL = [...]` in `www/app.js`, and a matching class in `www/styles.css`:
```css
.hl-orange { background: rgb(255 149 0 / .3); }
```

**Add a font:** add a line to `FONTS` in `www/app.js`:
```js
rounded: ['Rounded', "ui-rounded, 'SF Pro Rounded', system-ui, sans-serif"],
```

**Change a theme's colours:** edit the `html[data-theme="offwhite"] { ... }` block in `www/styles.css`
(`--bg` background, `--ink` text, `--bad` mistakes).

**Add a suggested memory verse:** add `'PSA 19:14'` (book code, chapter:verse or range) to `POPULAR` in `www/app.js`.
Earlier in the list means it's suggested sooner.

**Make mistakes block progress** instead of letting you keep going: in `Typer.onInput`, ignore input
past the first wrong character.
