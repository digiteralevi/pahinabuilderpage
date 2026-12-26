#!/usr/bin/env python3
"""Builds the Pahina Builder Suite sales funnel site.

Edit the pages in src/pages/*.html and the shared parts in src/partials/,
then run:  python3 tools/build.py
It writes the finished pages to the repo root (index.html, features.html, ...).

Page file format: a first line of JSON (title, desc, page, path), then the HTML body.
Shortcodes: {{i:name}} = SVG icon, {{cta}} / {{cta:Text}} = checkout button.
"""
import json, os, re, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
SITE = 'https://pahinabuilder.com'

# Template numbers shown on every page. Change them here only, then run the build.
# Counted in the app (Templates tab) on Dec 26, 2026: 92 in all, 23 of them Pro.
TPL_TOTAL = '90'   # shown as 90+
TPL_PRO = '23'

def rd(p):
    with open(os.path.join(SRC, p), encoding='utf-8') as f:
        return f.read()

P = lambda d: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'
ICONS = {
 'check': '<path d="M20 6 9 17l-5-5"/>',
 'x': '<path d="M18 6 6 18M6 6l12 12"/>',
 'arrow': '<path d="M5 12h14M13 6l6 6-6 6"/>',
 'zap': '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
 'layout': '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/>',
 'wand': '<path d="m15 4 5 5M4 20 14.5 9.5"/><path d="M18 2v2M22 6h-2M18 10v-2M14 6h2"/>',
 'edit': '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
 'msg': '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.7A8.5 8.5 0 1 1 21 11.5z"/>',
 'cal': '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 'cart': '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>',
 'chart': '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
 'card': '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
 'users': '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
 'store': '<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9v11h18V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
 'link': '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
 'clock': '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
 'phone': '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
 'monitor': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
 'spark': '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 'mega': '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
 'mail': '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/>',
 'globe': '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
 'lock': '<rect x="3" y="11" width="18" height="11" rx="3"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 'gift': '<path d="M20 12v10H4V12M2 7h20v5H2zM12 22V7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
 'play': '<path d="M6 4v16l14-8z" fill="currentColor"/>',
 'layers': '<path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
 'target': '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
 'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
 'bot': '<rect x="3" y="8" width="18" height="12" rx="4"/><path d="M12 8V4M8 4h8"/><circle cx="9" cy="14" r="1.2" fill="currentColor"/><circle cx="15" cy="14" r="1.2" fill="currentColor"/>',
 'box': '<path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/>',
 'qr': '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
 'pen': '<path d="M3 21v-4L16.5 3.5a2.1 2.1 0 0 1 3 3L6 20H3z"/>',
 'copy': '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 'undo': '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
 'menu': '<path d="M3 6h18M3 12h18M3 18h18"/>',
 'ext': '<path d="M7 17 17 7M8 7h9v9"/>',
 'heart': '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
 'cap': '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
 'fb': '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
 'ig': '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
 'tt': '<path d="M9 12a4 4 0 1 0 4 4V2a5 5 0 0 0 5 5"/>',
 'webhook': '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="12" cy="6" r="3"/><path d="m10.5 8.6-3 6.8M13.5 8.6l3 6.8M9 18h6"/>',
 'film': '<rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
 'moon': '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z"/>',
 'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>',
}
def icon(n):
    return P(ICONS.get(n, ICONS['spark']))

def cta(text=None, cls='btn btn-lg'):
    t = text or 'Kunin ang Pahina Builder Suite'
    return '<a class="%s" href="https://shop.pahinabuilder.com/#pahina-builder-suite" data-checkout data-fc-cta>%s%s</a>' % (cls, html.escape(t), icon('arrow'))

def showcase(n):
    mob = ''
    if n == 'invites':
        demos = json.loads(rd('partials/invites.json')); mob = ' data-default="mob"'
    else:
        demos = json.loads(rd('partials/demos.json'))
        if n != 'all':
            demos = demos[:int(n)]
    data = json.dumps(demos, ensure_ascii=False).replace('</', '<\\/')
    return ('<div class="sc" data-showcase' + mob + '><div class="sc-tabs" role="tablist" aria-label="Pro website samples"></div>'
            '<div class="sc-stage"><div class="sc-view glass"><div class="sc-ctrl"><span class="small">This is a live website. Scroll and click around.</span>'
            '<div class="seg"><button type="button" data-mode="desk" aria-pressed="true">{{i:monitor}}Desktop</button><button type="button" data-mode="mob" aria-pressed="false">{{i:phone}}Mobile</button></div></div>'
            '<div class="device desk"><div class="ld">Loading the live website...</div></div></div>'
            '<div class="sc-info glass"></div></div><script type="application/json">' + data + '</script></div>')

def shortcodes(s):
    s = re.sub(r'\{\{SHOWCASE:(\w+)\}\}', lambda m: showcase(m.group(1)), s)
    s = s.replace('{{tpl}}', TPL_TOTAL).replace('{{pro}}', TPL_PRO)
    s = re.sub(r'\{\{i:([a-z]+)\}\}', lambda m: icon(m.group(1)), s)
    s = re.sub(r'\{\{cta(?::([^}]*))?\}\}', lambda m: cta(m.group(1)), s)
    return s

NAV = [('index', '/', 'Home'), ('showcase', '/showcase', 'Pro Samples'), ('features', '/features', 'Features'),
       ('suite', '/suite', 'Business Tools'), ('pricing', '/pricing', 'Pricing'), ('free-course', '/free-course', 'Free Course'), ('faq', '/faq', 'FAQ')]

def build():
    layout = rd('partials/layout.html')
    pages = sorted(f for f in os.listdir(os.path.join(SRC, 'pages')) if f.endswith('.html'))
    urls = []
    for f in pages:
        raw = rd('pages/' + f)
        meta_line, body = raw.split('\n', 1)
        meta = json.loads(meta_line)
        pid = meta['page']
        navh = ''.join('<a href="%s"%s>%s</a>' % (u, ' aria-current="page"' if k == pid else '', t) for k, u, t in NAV)
        path = meta.get('path', '/')
        out = layout
        rep = {
            '{{TITLE}}': html.escape(meta['title']), '{{DESC}}': html.escape(meta['desc']),
            '{{CANON}}': SITE + ('/' if path == '/' else path), '{{PAGE}}': pid, '{{NAV}}': navh,
            '{{HEAD_EXTRA}}': meta.get('head', '') + (rd('partials/' + meta['headfile']) if meta.get('headfile') else ''),
            '{{ROBOTS}}': meta.get('robots', 'index, follow, max-image-preview:large'),
            '{{BODY}}': body, '{{TAIL_EXTRA}}': rd('partials/' + meta['tail']) if meta.get('tail') else '',
        }
        for k, v in rep.items():
            out = out.replace(k, v)
        out = shortcodes(out)
        name = 'index.html' if pid == 'index' else f
        with open(os.path.join(ROOT, name), 'w', encoding='utf-8') as fh:
            fh.write(out)
        if 'noindex' not in meta.get('robots', ''):
            urls.append(SITE + ('/' if path == '/' else path))
        print('built', name, len(out))
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         ''.join('  <url><loc>%s</loc><changefreq>weekly</changefreq><priority>%s</priority></url>\n' % (u, '1.0' if u.endswith('app/') else '0.8') for u in urls) + '</urlset>\n'
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w') as fh:
        fh.write(sm)

if __name__ == '__main__':
    build()
