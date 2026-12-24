/* Pahina Builder Suite — shared site behaviour (all pages) */
(function () {
  'use strict';
  var d = document, W = window;
  var CHECKOUT = 'https://shop.pahinabuilder.com/#pahina-builder-suite';
  var HOOK = 'https://script.google.com/macros/s/AKfycbwqDQmp7UJt5HOTbcLa-sOvhrW7FPxgkm2NyD6tJXynMFSe0KvEKrs4VY5KxPzh0als2g/exec';
  var page = d.body.getAttribute('data-page') || '';
  /* old one-page funnel links (#thankyou, #booking, #pricing...) now have their own pages */
  if (page === 'index' && location.hash) {
    var OLD = { thankyou: '/thank-you', 'thank-you': '/thank-you', upsell: '/pricing', downsell: '/pricing', pricing: '/pricing', checkout: '/pricing', booking: '/free-course', contact: '/free-course', about: '/free-course', services: '/features', faq: '/faq', 'start-project': '/free-course#start-project' };
    var go = OLD[location.hash.slice(1).toLowerCase()]; if (go) { location.replace(go); return; }
  }
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k) || localStorage.getItem(k); sessionStorage.setItem(k, v); if (v === 'got') localStorage.setItem(k, v); } catch (e) { return null; } }
  function track(ev, p) { try { if (W.gtag) gtag('event', ev, p || {}); if (W.fbq) fbq('track', ev === 'begin_checkout' ? 'InitiateCheckout' : ev); } catch (e) {} }
  W.fcTrackEvent = function (n) { track(n === 'InitiateCheckout' ? 'begin_checkout' : n === 'Lead' ? 'generate_lead' : n); };

  /* nav */
  var nav = $('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', scrollY > 10); var m = $('.mcta'); if (m) m.classList.toggle('show', scrollY > 700); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var tog = $('.nav-tog'), links = $('.nav-links');
  if (tog && links) {
    tog.addEventListener('click', function () { var o = links.classList.toggle('open'); tog.setAttribute('aria-expanded', o); });
    $$('a', links).forEach(function (a) { a.addEventListener('click', function () { links.classList.remove('open'); }); });
  }

  /* checkout buttons: every [data-checkout] goes to the Suite checkout (automatic delivery) */
  $$('[data-checkout]').forEach(function (a) {
    a.setAttribute('href', CHECKOUT); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener');
    a.addEventListener('click', function () { track('begin_checkout', { value: 3495, currency: 'PHP', items: [{ item_name: 'Pahina Builder Suite' }] }); });
  });

  /* reveal on scroll */
  if ('IntersectionObserver' in W) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  /* 3D tilt (desktop pointer only) */
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $$('[data-tilt]').forEach(function (el) {
      var host = el.parentElement;
      host.addEventListener('mousemove', function (e) { var r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = 'rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 6) + 'deg)'; });
      host.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* counters */
  $$('[data-count]').forEach(function (el) {
    var end = +el.getAttribute('data-count'), suf = el.getAttribute('data-suf') || '', done = false;
    var ob = new IntersectionObserver(function (es) { if (!es[0].isIntersecting || done) return; done = true; var t0 = performance.now(); (function f(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(f); })(t0); });
    ob.observe(el);
  });

  /* YouTube lite embed */
  $$('.vid[data-yt]').forEach(function (v) {
    function play() { v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Pahina Builder demo"></iframe>'; track('video_play'); }
    v.addEventListener('click', play); v.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
  });

  /* Live Pro website showcase */
  $$('[data-showcase]').forEach(function (root) {
    var demos; try { demos = JSON.parse($('script[type="application/json"]', root).textContent); } catch (e) { return; }
    var tabs = $('.sc-tabs', root), dev = $('.device', root), info = $('.sc-info', root), cur = 0, mode = 'desk', started = false, frame;
    demos.forEach(function (dm, i) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'sc-tab'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === 0);
      b.innerHTML = '<i>' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</i>' + dm.short; b.onclick = function () { show(i); track('showcase_tab', { demo: dm.short }); };
      tabs.appendChild(b);
    });
    function fit() {
      if (!frame) return; var vw = mode === 'desk' ? 1280 : 390, w = dev.clientWidth, s = w / vw;
      frame.style.width = vw + 'px'; frame.style.height = (dev.clientHeight / s) + 'px'; frame.style.transform = 'scale(' + s + ')';
    }
    function load() {
      var dm = demos[cur]; dev.innerHTML = '<div class="ld">Loading the live website...</div>';
      frame = d.createElement('iframe'); frame.loading = 'lazy'; frame.title = dm.name + ' live preview'; frame.src = dm.url;
      frame.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      frame.onload = function () { var l = $('.ld', dev); l && l.remove(); fit(); };
      dev.appendChild(frame); fit();
    }
    function paintInfo() {
      var dm = demos[cur];
      info.innerHTML = '<span class="tag">' + dm.type + '</span><h3>' + dm.name + '</h3>' + (dm.pro ? '<span class="pro">' + dm.pro + '</span>' : '') + '<p>' + dm.blurb + '</p><ul class="checks">' +
        dm.points.map(function (p) { return '<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg><span>' + p + '</span></li>'; }).join('') +
        '</ul><a class="btn btn-ghost" href="' + dm.url + '" target="_blank" rel="noopener" data-demo-open>' + (dm.cta || 'Buksan ang buong website') + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></a>';
    }
    function show(i) { cur = i; $$('.sc-tab', tabs).forEach(function (t, k) { t.setAttribute('aria-selected', k === i); }); paintInfo(); if (started) load(); }
    $$('.seg button', root).forEach(function (b) {
      b.onclick = function () { mode = b.getAttribute('data-mode'); $$('.seg button', root).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); dev.className = 'device ' + mode; setTimeout(fit, 30); setTimeout(fit, 560); };
    });
    if (root.getAttribute('data-default') === 'mob' || matchMedia('(max-width:640px)').matches) { var mb = $('.seg button[data-mode=mob]', root); if (mb) { mode = 'mob'; dev.className = 'device mob'; $$('.seg button', root).forEach(function (x) { x.setAttribute('aria-pressed', x === mb); }); } }
    paintInfo();
    var ob = new IntersectionObserver(function (es) { if (es[0].isIntersecting && !started) { started = true; load(); ob.disconnect(); } }, { rootMargin: '300px' });
    ob.observe(root);
    addEventListener('resize', fit);
    if ('ResizeObserver' in W) new ResizeObserver(fit).observe(dev);
  });

  /* Pahina AI chat (Levi's own live bot) — loads only when opened */
  var chat = $('.pa-chat');
  if (chat) {
    var box = $('.pa-box', chat), btn = $('.pa-btn', chat), tip = $('.pa-tip', chat), loaded = false;
    function openChat(msg) {
      if (!loaded) { var f = d.createElement('iframe'); f.src = chat.getAttribute('data-bot'); f.title = 'Pahina AI'; f.allow = 'microphone; camera'; box.appendChild(f); loaded = true; }
      box.classList.add('open'); tip && tip.classList.remove('show'); track('chat_open');
    }
    btn.addEventListener('click', function () { box.classList.contains('open') ? box.classList.remove('open') : openChat(); });
    $('.pa-head button', chat).addEventListener('click', function () { box.classList.remove('open'); });
    $$('[data-chat]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openChat(); }); });
    W.fcOpenChat = openChat;
    if (tip && !store('pa_tip')) setTimeout(function () { if (!box.classList.contains('open')) { tip.classList.add('show'); store('pa_tip', '1'); setTimeout(function () { tip.classList.remove('show'); }, 9000); } }, 14000);
  }

  /* modals */
  function openM(id) { var m = d.getElementById(id); if (m) { m.classList.add('open'); } }
  function closeM(m) { m.classList.remove('open'); }
  $$('.modal').forEach(function (m) {
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) { closeM(m); if (m.id === 'gift') store(GK, store(GK) || 'no'); } });
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') $$('.modal.open').forEach(closeM); });

  /* legal pages (same texts as before) */
  W.fcShowLegal = function (t) { if (!W.FC_LEGAL) return; $('#legal .legal-c').innerHTML = W.FC_LEGAL[t] || ''; openM('legal'); };
  $$('[data-legal]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); W.fcShowLegal(a.getAttribute('data-legal')); }); });

  /* Free gift: Pahina Studio (lead magnet). Shows once, after real interest (45% scroll or 35s), never on booking/thank-you pages */
  var GK = 'fc_gift_Pahina_Builder_Suite';
  var gift = d.getElementById('gift');
  if (gift && !store(GK) && !/free-course|thanks/.test(page)) {
    var gShown = false;
    function gOpen() { if (gShown || store(GK) || $('.modal.open') || (box && box.classList.contains('open'))) return; gShown = true; openM('gift'); }
    setTimeout(gOpen, 35000);
    addEventListener('scroll', function () { var h = d.documentElement; if ((scrollY + innerHeight) / h.scrollHeight > .45) gOpen(); }, { passive: true });
  }
  var gf = $('#gift-form');
  if (gf) gf.addEventListener('submit', function (e) {
    e.preventDefault(); var em = $('#gift-email').value.trim(), b = $('button', gf); b.disabled = true; b.textContent = 'Sandali lang...';
    function done() { gf.style.display = 'none'; $('#gift .linkish').style.display = 'none'; $('#gift h3').textContent = 'Pasok ka na!'; $('#gift p').textContent = 'I-check ang email mo in a few minutes para sa Pahina Studio.'; store(GK, 'got'); W.fcTrackEvent('Lead'); setTimeout(function () { closeM(gift); }, 2600); }
    fetch(HOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'optin', email: em, source: 'Pahina Builder Suite' }) }).then(done).catch(done);
  });
  $$('[data-gift]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); openM('gift'); }); });

  /* Exit intent (desktop): Pahina Content Team downsell, once */
  if (matchMedia('(pointer:fine)').matches && !/thanks/.test(page)) {
    var armed = false, ex = false; setTimeout(function () { armed = true; }, 8000);
    d.addEventListener('mouseout', function (e) { if (!armed || ex || store('fc_exit') || $('.modal.open')) return; if (e.clientY <= 0 && !e.relatedTarget) { ex = true; store('fc_exit', '1'); openM('exit'); } });
  }

  /* year */
  $$('[data-year]').forEach(function (s) { s.textContent = new Date().getFullYear(); });
})();
