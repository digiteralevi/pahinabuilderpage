# pahinabuilderpage

Sales funnel site for **Pahina Builder Suite** (https://pahinabuilderpage.vercel.app), multi-page.

## Edit
- Pages: `src/pages/*.html` (first line = JSON meta: title, desc, page, path).
- Shared header, footer, Pahina AI chat, free-gift popup, exit popup, legal modal: `src/partials/layout.html`.
- Pro samples list (live demos): `src/partials/demos.json`.
- Start a Project onboarding (free sample request): `src/partials/start-project.html`.
- Styles and behaviour: `assets/site.css`, `assets/site.js`. Legal texts: `assets/legal.js`. Screenshots: `img/`.

Then run `python3 tools/build.py`. It writes index.html, showcase.html, features.html, suite.html, pricing.html, book.html, faq.html, thank-you.html and sitemap.xml.

## Keep
- Google Search Console tag, Bing tag, canonical, GA4 (G-VXQTTVM3T1) with cta_click: in layout.html.
- Checkout: https://digitera-storefront.vercel.app/#pahina-builder-suite (every `data-checkout` button).
- Booking walkthrough and gift opt-in use the same Google Apps Script URLs as before.
- Old one-page links (#thankyou, #booking, #pricing...) redirect to the new pages.
