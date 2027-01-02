# Smriti product site (`smriti.mevalabs.in`)

Static site made for GitHub Pages. No build step except `build_hi.py`, which generates the Hindi pages.

```text
smriti_site/
├── index.html      Home page
├── privacy.html    Privacy policy (this URL goes into Play Console)
├── terms.html      Terms of use and refunds (linked from the app)
├── test.html       Join the early-access test
├── hi/             GENERATED: index.html and test.html in Hindi (never edit by hand)
├── build_hi.py     Generates hi/ from the English pages and js/lang.js (needs Python and Node)
├── 404.html, robots.txt, sitemap.xml, favicon.ico
├── styles.css      All styling (light theme only)
├── js/
│   ├── lang.js     ALL copy, English and Hindi. Edit text here.
│   └── site.js     Language switch, mobile menu, gallery arrows, reveal
├── images/
│   ├── shot-*.webp       App screens captured from the real app
│   ├── smriti-icon.svg
│   ├── favicon-48.png, favicon-96.png, favicon-192.png, apple-touch-icon.png
│   └── og.png            Link-preview image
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

## Google Play links
The buttons on `index.html` go to `test.html`, which walks a tester through the closed test: join the Google
Group, become a tester, install from Google Play.

When the app is public on Google Play, point those buttons at
`https://play.google.com/store/apps/details?id=in.mevalabs.smriti`, change their text in `js/lang.js` (both
languages), decide what happens to `test.html` and its `sitemap.xml` entry, and run `build_hi.py`.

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
