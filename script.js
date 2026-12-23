/* Acelerads Real Estate — interacciones (vanilla JS) */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Barra fija: aparece al dejar la portada ---------- */
  var bar = document.getElementById('bar');
  var opening = document.querySelector('.opening');
  function onScroll() {
    var limit = opening ? opening.offsetHeight * 0.7 : 200;
    bar.classList.toggle('is-on', window.scrollY > limit);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Aparición al scroll (se marca aquí para no ensuciar el HTML) ---------- */
  document.querySelectorAll('.ts-flow > .piece > *:not(.brand-iso), .cards > .card, .reasons > li, .sessions > .session, .eco__grid > figure, .pillars > div, .urgent__list > div')
    .forEach(function (el) { el.classList.add('reveal'); });
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) {
      var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Conteo de cifras ---------- */
  var nums = document.querySelectorAll('[data-count]');
  if (!reduce && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = +el.dataset.count, t0 = null;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1100, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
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
