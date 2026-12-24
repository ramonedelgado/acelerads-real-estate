/* Acelerads Real Estate — interacciones y animaciones de scroll (vanilla JS) */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Reloj de la franja superior (hora de CDMX) ---------- */
  var clock = $('#clock');
  if (clock) {
    var fmt;
    try { fmt = new Intl.DateTimeFormat('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: 'America/Mexico_City' }); }
    catch (e) { fmt = null; }
    var tick = function () { clock.textContent = fmt ? fmt.format(new Date()) : new Date().toLocaleTimeString(); };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Barra: se fija, se oculta al bajar y vuelve al subir ---------- */
  var bar = $('#bar');
  var hero = $('.hero');
  var lastY = window.scrollY;
  function onBar() {
    var y = window.scrollY;
    bar.classList.toggle('is-stuck', y > 34);
    var pastHero = hero ? y > hero.offsetHeight * 0.6 : y > 400;
    if (!document.body.classList.contains('menu-open')) {
      if (pastHero && y > lastY + 2) bar.classList.add('is-hidden');
      else if (y < lastY - 2 || !pastHero) bar.classList.remove('is-hidden');
    }
    lastY = y;
  }

  /* ---------- Menú ---------- */
  var menuBtn = $('#menu-btn');
  var menu = $('#menu');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('span').textContent = open ? 'Cerrar' : 'Menú';
    document.body.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      bar.classList.remove('is-hidden');
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
      var first = menu.querySelector('a'); if (first) first.focus({ preventScroll: true });
    } else {
      menu.classList.remove('is-open');
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, reduce ? 0 : 400);
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- Titulares: dividir en palabras con máscara ---------- */
  function splitWords(el, wrapClass) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) { if (n.nodeValue.trim()) nodes.push(n); }
    var count = 0;
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span');
        w.className = wrapClass;
        if (wrapClass === 'w') {
          var inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--d', (count * 55) + 'ms');
          w.appendChild(inner);
        } else {
          w.textContent = part;
        }
        frag.appendChild(w);
        count++;
      });
      node.parentNode.replaceChild(frag, node);
    });
    return count;
  }

  var lineEls = $$('[data-lines]');
  var fillEls = $$('[data-fill]');
  if (!reduce) {
    lineEls.forEach(function (el) { splitWords(el, 'w'); });
    fillEls.forEach(function (el) { splitWords(el, 'fw'); });
  }

  /* ---------- Aparición al entrar en pantalla ---------- */
  var reveals = $$('.reveal').concat(lineEls);
  if (reduce || !hasIO) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    reveals.forEach(function (el) {
      if (el.classList.contains('reveal')) {
        var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', Math.min(sib, 5) * 90 + 'ms');
      }
      io.observe(el);
    });
    // El titular del hero entra al cargar
    var heroTitle = $('.hero__title');
    if (heroTitle) setTimeout(function () { heroTitle.classList.add('is-in'); }, 150);
  }

  /* ---------- Parallax, texto que se ilumina y marquesina (un solo bucle) ---------- */
  var para = $$('[data-parallax]').map(function (img) {
    var clip = getComputedStyle(img.parentElement).overflow === 'hidden';
    return { el: img, f: parseFloat(img.dataset.parallax) || 0, box: img.parentElement, clip: clip };
  });
  var floats = $$('[data-float]').map(function (el) { return { el: el, f: parseFloat(el.dataset.float) || 0 }; });
  var fills = fillEls.map(function (el) { return { el: el, words: $$('.fw', el) }; });
  var rows = $$('[data-drift]').map(function (el) { return { el: el, dir: parseFloat(el.dataset.drift) || 1, box: el.parentElement }; });

  var vh = window.innerHeight;
  var ticking = false;

  function frame() {
    ticking = false;
    onBar();
    if (reduce) return;

    para.forEach(function (p) {
      var r = p.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      // t: -1 (entra por abajo) … 0 (centrado) … 1 (sale por arriba)
      var t = ((vh / 2) - (r.top + r.height / 2)) / ((vh + r.height) / 2);
      t = Math.max(-1, Math.min(1, t));
      var s = p.clip ? 1 + Math.abs(p.f) * 1.15 : 1;
      p.el.style.transform = 'translate3d(0,' + (t * p.f * 50).toFixed(2) + '%,0) scale(' + s.toFixed(3) + ')';
    });

    floats.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var t = ((vh / 2) - (r.top + r.height / 2)) / vh;
      p.el.style.transform = 'translate3d(0,' + (t * p.f * 400).toFixed(1) + 'px,0)';
    });

    fills.forEach(function (f) {
      var r = f.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var start = vh * 0.88, end = vh * 0.35;
      var prog = (start - r.top) / ((start - end) + r.height * 0.6);
      prog = Math.max(0, Math.min(1, prog));
      var lit = Math.round(prog * f.words.length);
      f.words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    });

    rows.forEach(function (row) {
      var r = row.box.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var t = (vh - r.top) / (vh + r.height); // 0 … 1
      var w = row.el.scrollWidth / 2;
      var x = row.dir < 0 ? -t * w * 0.5 : (t - 1) * w * 0.5;
      row.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
    });
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; requestFrame(); });
  frame();

  /* ---------- Pasos de urgencia: se activa el que está al centro ---------- */
  var steps = $$('.step');
  var visual = $('.steps__visual');
  if (steps.length && hasIO && !reduce) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        steps.forEach(function (s) { s.classList.toggle('is-on', s === e.target); });
        if (visual) visual.style.setProperty('--s', steps.indexOf(e.target));
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    steps.forEach(function (s) { sio.observe(s); });
  } else {
    steps.forEach(function (s) { s.classList.add('is-on'); });
  }

  /* ---------- Carrusel de perfiles ---------- */
  $$('[data-rail]').forEach(function (rail) {
    var track = $('.rail__track', rail);
    var barFill = $('.rail__bar i', rail);
    var count = $('.rail__count b', rail);
    var prev = $('[data-dir="-1"]', rail);
    var next = $('[data-dir="1"]', rail);
    var cards = $$('.card', track);
    function step() { return cards[0] ? cards[0].getBoundingClientRect().width + 16 : 300; }
    function update() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 1;
      var vis = track.clientWidth / track.scrollWidth;
      barFill.style.width = Math.min(100, (vis + (1 - vis) * p) * 100) + '%';
      var idx = Math.min(cards.length, Math.round(track.scrollLeft / step()) + 1);
      if (p > 0.98) idx = cards.length;
      count.textContent = (idx < 10 ? '0' : '') + idx;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
    }
    [prev, next].forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' }); });
    });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Conteo de cifras ---------- */
  var nums = $$('[data-count]');
  if (!reduce && hasIO) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = +el.dataset.count, t0 = null;
        function run(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1400, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(run);
        }
        requestAnimationFrame(run);
        cio.unobserve(el);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { n.textContent = '0'; cio.observe(n); });
  }

  /* ---------- Formulario ---------- */
  var form = document.getElementById('lead-form');
  if (!form) return;

  /**
   * Conecta aquí el envío real (GoHighLevel, HubSpot, Make, Zapier o endpoint propio).
   * Debe devolver una Promise: si se resuelve se muestra la confirmación.
   *
   * return fetch('https://TU-WEBHOOK', {
   *   method: 'POST',
   *   headers: { 'Content-Type': 'application/json' },
   *   body: JSON.stringify(data)
   * }).then(function (r) { if (!r.ok) throw new Error(r.status); });
   */
  function sendLead(data) {
    return new Promise(function (resolve) { setTimeout(resolve, 700); });
  }

  var rules = {
    nombre: function (v) { return v.trim().length >= 3 ? '' : 'Escribe tu nombre y apellido.'; },
    whatsapp: function (v) { return /^\+?[\d\s().-]{8,20}$/.test(v.trim()) ? '' : 'Escribe un WhatsApp válido, con lada.'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Escribe un email válido.'; },
    rol: function (v) { return v ? '' : 'Selecciona tu rol.'; }
  };

  function check(name) {
    var input = form.elements[name];
    var msg = rules[name](input.value);
    var err = document.getElementById('e-' + name);
    err.textContent = msg;
    if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-errormessage', 'e-' + name); }
    else { input.removeAttribute('aria-invalid'); }
    return !msg;
  }

  Object.keys(rules).forEach(function (name) {
    var input = form.elements[name];
    input.addEventListener('blur', function () { if (input.value) check(name); });
    input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) check(name); });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      if (!check(name) && !firstBad) firstBad = form.elements[name];
    });
    if (firstBad) { firstBad.focus(); return; }

    var btn = form.querySelector('button[type="submit"]');
    var status = document.getElementById('form-status');
    btn.disabled = true;
    status.hidden = true;

    var data = {
      nombre: form.elements.nombre.value.trim(),
      whatsapp: form.elements.whatsapp.value.trim(),
      email: form.elements.email.value.trim(),
      rol: form.elements.rol.value,
      duda: form.elements.duda.value.trim(),
      origen: 'landing-acelerads',
      fecha: new Date().toISOString()
    };

    sendLead(data).then(function () {
      form.querySelector('.form__body').hidden = true;
      var ok = document.getElementById('form-ok');
      ok.hidden = false;
      ok.focus();
    }).catch(function () {
      status.textContent = 'No pudimos enviar tu solicitud. Intenta de nuevo o escríbenos a hola@agenciat23.com.';
      status.hidden = false;
      btn.disabled = false;
    });
  });
})();
