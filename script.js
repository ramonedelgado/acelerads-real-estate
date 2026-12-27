/* Acelerads Real Estate — propuesta UnoSuite: nav, apariciones, panel y formulario (vanilla JS) */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav: fondo al hacer scroll ---------- */
  var nav = document.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 24); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Hero: parallax del fondo (y leve en la persona) ---------- */
  var hero = document.querySelector('.hero');
  var heroBg = document.querySelector('.hero-bg');
  var heroFig = document.querySelector('.hero-figure');
  if (hero && heroBg && !reduce) {
    var ticking = false;
    var paint = function () {
      ticking = false;
      var y = window.scrollY;
      var h = hero.offsetHeight;
      if (y > h) return;
      heroBg.style.translate = '0 ' + (y * 0.4).toFixed(1) + 'px';
      if (heroFig) heroFig.style.translate = '0 ' + (y * 0.12).toFixed(1) + 'px';
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(paint); }
    }, { passive: true });
    paint();
  }

  /* ---------- Parallax de fondos de sección ("Lo que vas a lograr" e instructor) ---------- */
  var layers = [['.method-hero', '.method-bg'], ['.instructor', '.instructor-bg']].map(function (p) {
    return { box: document.querySelector(p[0]), bg: document.querySelector(p[1]) };
  }).filter(function (l) { return l.box && l.bg; });
  if (layers.length && !reduce) {
    var pTick = false;
    var pPaint = function () {
      pTick = false;
      layers.forEach(function (l) {
        var r = l.box.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var d = (r.top + r.height / 2) - window.innerHeight / 2;
        l.bg.style.translate = '0 ' + (d * -0.14).toFixed(1) + 'px';
      });
    };
    window.addEventListener('scroll', function () {
      if (!pTick) { pTick = true; window.requestAnimationFrame(pPaint); }
    }, { passive: true });
    window.addEventListener('resize', pPaint);
    pPaint();
  }

  /* ---------- Apariciones ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.rv'));
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('on'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Panel: los pasos se encienden en secuencia ---------- */
  var flow = document.getElementById('flow');
  if (flow) {
    var steps = flow.querySelectorAll('.flow-step');
    var lightUp = function () {
      Array.prototype.forEach.call(steps, function (st, i) {
        setTimeout(function () { st.classList.add('on'); }, reduce ? 0 : 400 + i * 380);
      });
    };
    if (reduce || !('IntersectionObserver' in window)) lightUp();
    else {
      var fo = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { lightUp(); fo.disconnect(); }
      }, { threshold: 0.4 });
      fo.observe(flow);
    }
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
