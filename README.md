# pahinabuilderpage

Sales funnel site for **Pahina Builder Suite** (https://pahinabuilder.com), multi-page.

## Edit
- Pages: `src/pages/*.html` (first line = JSON meta: title, desc, page, path).
- Shared header, footer, Pahina AI chat, free-gift popup, exit popup, legal modal: `src/partials/layout.html`.
- Pro samples list (live demos): `src/partials/demos.json`.
- Start a Project onboarding (free sample request): `src/partials/start-project.html`.
- Styles and behaviour: `assets/site.css`, `assets/site.js`. Legal texts: `assets/legal.js`. Screenshots: `img/`.

Then run `python3 tools/build.py`. It writes index.html, showcase.html, features.html, suite.html, pricing.html, free-course.html, faq.html, thank-you.html and sitemap.xml.

## Template numbers
- `TPL_TOTAL` and `TPL_PRO` at the top of `tools/build.py` fill `{{tpl}}` and `{{pro}}` on every page. After adding templates to the app, change them there only, then build.

## Dark by default, and the home hero (Dec 24, 2026, asked for by Levi)
- `<html data-theme="dark">` in layout.html; the sun/moon button (`.theme-tog`) switches to light and remembers it (`localStorage pb_site_theme`). Dark colors are one block near the end of `assets/site.css` (`html[data-theme=dark]`). In new CSS use the variables (`--card`, `--soft`, `--pri`, `--onpri`), not #fff or #1B1F27.
- Home hero `#lh` (always dark): `hero-center.mp4` (hello, once), `hero-idle.mp4` (loop), `hero-follow.mp4` (39 single frames, every frame a keyframe: 0 looks left, 20 at you, 38 looks right; the cursor picks the frame), `hero-present.mp4` (mouse on the buy button). Phones: slide a finger on the picture. Reduced motion or data saver: only the picture. Clips are Levi's, from her Cloudinary.
- Worlds (`#worlds`): taken off Home on Dec 25, 2026 (Levi: it looked too AI, and the cloud shoe has bubbles). The files, style and script stay for a later use. How it worked: the picture under the cursor opens and plays. New videos in `img/` must match a path in `run_worker_first` (wrangler.jsonc), or Safari cannot play them.

## Look (Dec 24, 2026): Ink and Marigold
- Light version: ink text on paper (#F5F5F3), marigold (#F5A70A) only as the highlighter (`.gt`) and on buy buttons (`data-checkout`). No purple, gradients, glows, glass, or sparkle and wand icons.
- App screenshots in `img/` were taken from the app with the same look. The beach resort page inside them is a sample made for the pictures. Pahina Book and PAHINA CARD pictures still show their old look; replace them when those apps change.
- After changing `assets/site.css`, raise `?v=` in layout.html.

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

## Family Table Pro sample (Dec 25, 2026)
- Live demo `/demo/table` (one file, made by the real app from the Family Table Pro template with sample dishes; preview mode, so no order or booking is sent; Owner View opens with any 4 digits). It is the first tab in `demos.json` and has its own row `#family-table` on Home and Features, with `img/family-table.mp4`.
- When the template changes in the Suite, make the demo again so both look the same.
- `/demo/portfolio` (Studio Portfolio Pro) and `/demo/boutique` (Boutique Pro) are made the same way: the app's own template preview with sample texts filled in, nothing is sent.
