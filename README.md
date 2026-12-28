# Smriti product site (`smriti.mevalabs.in`)

Static site, no build step, made for GitHub Pages.

```text
smriti_site/
├── index.html      Home page
├── privacy.html    Privacy policy (this URL goes into Play Console)
├── test.html       Join the early-access test
├── hi/             GENERATED Hindi pages (run build_hi.py, never edit by hand)
├── build_hi.py     Generates hi/ from the English pages and js/lang.js
├── 404.html, robots.txt, sitemap.xml, favicon.ico
├── styles.css      All styling (light by default, dark follows the system)
├── js/
│   ├── lang.js     ALL copy, English and Hindi. Edit text here.
│   └── site.js     Language switch, mobile menu, gallery arrows, reveal
├── images/
│   ├── shot-*.webp App screens captured from the real app (393x851, 3x)
│   ├── smriti-icon.svg
│   └── og.png      Link-preview image
├── CNAME           smriti.mevalabs.in
└── README.md
```

## Editing text
Every visible string is in `js/lang.js` under `en` and `hi`. The HTML keeps the English text as a fallback.
Change the key in both languages and reload.

## Updating the screenshots
From `smriti_app`:

```text
flutter build web --release --dart-define=DEV_PRESETS=true --output=<web dir>
python tool/capture_shots.py <web dir> <out dir>
```
Then convert the PNGs to 600px-wide `.webp` and replace the files in `images/`.

## When the app is live on Google Play
Replace both `href="#" aria-disabled="true"` buttons in `index.html` with the Play Store URL, remove `aria-disabled`, and change the button text in `js/lang.js` (`hero.cta`, `cta.btn`) from "Coming soon on Google Play" to "Get it on Google Play".

## Deploy to GitHub Pages
1. Push this folder to a GitHub repository (root of `main`).
2. Settings, Pages: Deploy from a branch, `main`, `/ (root)`.
3. Custom domain: `smriti.mevalabs.in`, then tick Enforce HTTPS once DNS verifies.

## DNS
At the DNS provider for `mevalabs.in`, add a CNAME record:

| Type  | Name   | Value                      |
|-------|--------|----------------------------|
| CNAME | smriti | `<github-username>.github.io` |

## Before publishing
- Read `privacy.html` once more. It states: progress stays on the phone, no analytics or ads, and what downloads, optional Google sign-in and question reports send. If any of that changes, update it.
- The site loads fonts from Google Fonts, and the privacy page says so. If you self-host the fonts later, update section 4.

## Search (SEO)
- After editing `index.html`, `test.html` or any Hindi text in `js/lang.js`, run `python -X utf8 build_hi.py` and commit `hi/`. The Hindi pages exist so search engines can read Hindi text (JavaScript-only translation is invisible to them).
- Keep `sitemap.xml` in step when adding a page. Submit it in Google Search Console.
