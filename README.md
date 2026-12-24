# pahinabuilderpage

Sales funnel site for **Pahina Builder Suite** (https://pahinabuilder.com), multi-page.

## Edit
- Pages: `src/pages/*.html` (first line = JSON meta: title, desc, page, path).
- Shared header, footer, Pahina AI chat, free-gift popup, exit popup, legal modal: `src/partials/layout.html`.
- Pro samples list (live demos): `src/partials/demos.json`.
- Start a Project onboarding (free sample request): `src/partials/start-project.html`.
- Styles and behaviour: `assets/site.css`, `assets/site.js`. Legal texts: `assets/legal.js`. Screenshots: `img/`.

Then run `python3 tools/build.py`. It writes index.html, showcase.html, features.html, suite.html, pricing.html, free-course.html, faq.html, thank-you.html and sitemap.xml.

## Keep
- Google Search Console tag, Bing tag, canonical, GA4 (G-VXQTTVM3T1) with cta_click: in layout.html.
- Checkout: https://shop.pahinabuilder.com/#pahina-builder-suite (every `data-checkout` button).
- No live walkthrough or calls (removed Dec 24, 2026: Levi prefers no calls). People who want to try first go to /free-course (Pahina Academy). Old /book links redirect there (`_redirects` on Cloudflare, vercel.json on Vercel).
- Gift opt-in uses the same Google Apps Script URL as before.
- Old one-page links (#thankyou, #booking, #pricing...) redirect to the new pages.

## Cloudflare (since Dec 22, 2026)
- Runs as a static Cloudflare Worker: `wrangler.jsonc`, `.assetsignore` (keeps src/, tools/, README and config files out of the upload), `_headers` (the cache rules from vercel.json). `worker.js` only runs for /img/card-demo.mp4 so Safari can play it (206 range answers); add a new video path to `run_worker_first` in wrangler.jsonc.
- `html_handling: drop-trailing-slash` works like Vercel cleanUrls: /pricing serves pricing.html.
- After editing, run `python3 tools/build.py` and commit the built pages; Cloudflare deploys from Git by itself.
