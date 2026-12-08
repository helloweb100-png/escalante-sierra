/* =====================================================================
   ESCALANTE SIERRA · «Las puertas de la certeza»
   JS propio, sin librerías. Todo tiene respaldo: si algo falla, la página
   se ve completa y estática.
   ===================================================================== */
(function () {
  'use strict';

  /* Único lugar del número de WhatsApp (lada 52 + 10 dígitos). Vacío = se oculta el envío. */
  var WHATSAPP = '525612946866';

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var mov = !reduce;
  var vh = window.innerHeight;
  var vw = window.innerWidth;

  root.classList.add('js');
  if (mov) root.classList.add('mov');

  /* ---------------------------------------------------------------
     WhatsApp
     --------------------------------------------------------------- */
  function waUrl(msg) {
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }
  function initWA() {
    if (!WHATSAPP) {
      $$('.wa-only').forEach(function (el) { el.hidden = true; });
      return;
    }
    $$('[data-wa]').forEach(function (a) {
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
  }

  /* ---------------------------------------------------------------
     Cargador (≤ 2.3 s)
     --------------------------------------------------------------- */
  function initCargador() {
    var cg = $('#cargador');
    var pct = $('#cgPct');
    var barra = $('#cgBarra');
    var fin = function () {
      root.classList.remove('cargando');
      if (cg) { cg.classList.add('fin'); }
    };
    if (!cg) { fin(); return; }
    var dur = reduce ? 300 : 1800;
    var t0 = performance.now();
    var cerrado = false;
    function paso(t) {
      var k = clamp((t - t0) / dur, 0, 1);
      var e = 1 - Math.pow(1 - k, 2.2);
      if (pct) pct.textContent = Math.round(e * 100);
      if (barra) barra.style.transform = 'scaleX(' + e.toFixed(3) + ')';
      if (k < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
    setTimeout(function () { cg.classList.add('abre'); if (!cerrado) root.classList.remove('cargando'); }, reduce ? 300 : 1900);
    setTimeout(function () { cerrado = true; fin(); }, reduce ? 450 : 2300);
  }

  /* ---------------------------------------------------------------
     Header, menú, progreso
     --------------------------------------------------------------- */
  function initHeader() {
    var hdr = $('#hdr');
    var hamb = $('#hamb');
    var menu = $('#menu');
    function setMenu(open) {
      root.classList.toggle('menu-abierto', open);
      if (menu) { menu.classList.toggle('abierto', open); menu.setAttribute('aria-hidden', open ? 'false' : 'true'); }
      if (hamb) { hamb.setAttribute('aria-expanded', open ? 'true' : 'false'); hamb.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); }
    }
    if (hamb) hamb.addEventListener('click', function () { setMenu(!root.classList.contains('menu-abierto')); });
    $$('#menu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1024) setMenu(false); });
    return function onScroll(y) { if (hdr) hdr.classList.toggle('compacto', y > 80); };
  }

  /* ---------------------------------------------------------------
     Palabra rotatoria del H1
     --------------------------------------------------------------- */
  function initRota() {
    var ws = $$('.rw');
    if (!ws.length || reduce) return;
    var i = ws.findIndex(function (w) { return w.classList.contains('on'); });
    if (i < 0) i = 0;
    setInterval(function () {
      if (document.hidden) return;
      var prev = ws[i];
      i = (i + 1) % ws.length;
      var next = ws[i];
      prev.classList.remove('on'); prev.classList.add('sal');
      next.classList.remove('sal'); next.classList.add('on');
      setTimeout(function () { prev.classList.remove('sal'); }, 900);
    }, 2400);
  }

  /* ---------------------------------------------------------------
     Revelado con respaldo por geometría
     --------------------------------------------------------------- */
  var pendientes = [];
  function show(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    setTimeout(function () { el.classList.add('done'); el.style.setProperty('--d', 0); }, 1700);
  }
  function geoReveal() {
    if (!pendientes.length) return;
    var h = window.innerHeight, w = window.innerWidth;
    pendientes = pendientes.filter(function (el) {
      if (el.classList.contains('in')) return false;
      var r = el.getBoundingClientRect();
      if (r.top < h * 0.94 && r.bottom > 0 && r.left < w * 0.98 && r.right > 0) { show(el); return false; }
      return true;
    });
  }
  function initReveal() {
    $$('[data-stagger]').forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) {
        c.classList.add('rv');
        if (!c.style.getPropertyValue('--d')) c.style.setProperty('--d', i * 90);
      });
    });
    var els = $$('.rv');
    if (!mov) { els.forEach(function (e) { e.classList.add('in', 'done'); }); return; }
    pendientes = els.slice();
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      els.forEach(function (el) { io.observe(el); });
    }
    geoReveal();
    setTimeout(geoReveal, 2000);
    setTimeout(geoReveal, 4000);
  }

  /* ---------------------------------------------------------------
     Manifiesto: palabras
     --------------------------------------------------------------- */
  function initManifiesto() {
    var t = $('#manifT');
    if (!t || !mov) return;
    var n = 0;
    function envolver(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var partes = c.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          partes.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var s = document.createElement('span');
            s.className = 'w'; s.style.setProperty('--i', n++); s.textContent = p;
            frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1) envolver(c);
      });
    }
    envolver(t);
    t.style.setProperty('--n', n);
  }

  /* ---------------------------------------------------------------
     Scrub (--p por sección) · un solo rAF
     --------------------------------------------------------------- */
  var S = {};
  function setP(el, p) { if (el) el.style.setProperty('--p', p.toFixed(4)); }
  function pinProgress(sec) {
    var r = sec.getBoundingClientRect();
    var pinIn = $('.pin-in', sec);
    var pinned = pinIn && getComputedStyle(pinIn).position === 'sticky';
    if (pinned) return clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    return clamp((vh * 0.85 - r.top) / (r.height * 0.5 + vh * 0.45), 0, 1);
  }
  function cacheScrub() {
    S.hero = $('#inicio'); S.manif = $('#manifiesto'); S.tray = $('#trayectoria'); S.prof = $('#profesional');
    S.cjg = $('#cjg'); S.cjgPin = $('#cjgPin'); S.track = $('#cjgTrack'); S.cards = $$('.cjg-card');
    S.met = $('#metPasos'); S.pasos = $$('.paso'); S.pie = $('#pie'); S.num = $('#num30');
    S.tray3d = $('.tray-num'); S.tj = $('#tjEscena'); S.mlFill = $('.ml-fill');
    S.cintaIn = $('#cintaIn'); S.filas = $$('.fila');
    S.cjgProg = $('.cjg-prog');
  }
  var cjgOn = false;
  function cjgModo() {
    if (!S.cjg) return;
    var on = mov && window.innerWidth >= 1024;
    if (on === cjgOn) return;
    cjgOn = on;
    S.cjg.classList.toggle('cjg-h', on);
    if (!on) {
      if (S.track) S.track.style.transform = '';
      S.cards.forEach(function (c) { c.style.removeProperty('--ry'); c.style.removeProperty('--lp'); });
    } else {
      S.cards.forEach(function (c) { c.classList.add('in', 'done'); });
    }
  }

  var ticking = false;
  var lastY = window.scrollY;
  var vel = 0;
  var onScrollHdr = function () {};

  function tick() {
    ticking = false;
    var y = window.scrollY;
    vh = window.innerHeight; vw = window.innerWidth;
    onScrollHdr(y);

    var doc = document.documentElement;
    var total = Math.max(1, doc.scrollHeight - vh);
    root.style.setProperty('--page-p', clamp(y / total, 0, 1).toFixed(4));

    if (mov) {
      /* Hero */
      if (S.hero) setP(S.hero, clamp(y / (vh * 0.9), 0, 1));

      /* Manifiesto */
      if (S.manif) setP(S.manif, pinProgress(S.manif));

      /* Trayectoria + contador */
      if (S.tray) {
        var pt = pinProgress(S.tray);
        setP(S.tray, pt);
        S.tray.style.setProperty('--cnt', Math.round(clamp(pt * 1.15, 0, 1) * 30));
        if (S.tray3d) S.tray3d.style.setProperty('--p', clamp(pt * 1.15, 0, 1).toFixed(4));
      }

      /* Profesional: tarjeta */
      if (S.prof) {
        var pp = pinProgress(S.prof);
        setP(S.prof, pp);
        if (S.tj) S.tj.style.setProperty('--pc', clamp(pp * 2, 0, 1).toFixed(4));
      }

      /* CJG horizontal */
      if (cjgOn && S.cjgPin && S.track) {
        var r = S.cjgPin.getBoundingClientRect();
        var pc = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
        var dx = Math.max(0, S.track.scrollWidth - window.innerWidth);
        S.track.style.transform = 'translate3d(' + (-pc * dx).toFixed(1) + 'px,0,0)';
        if (S.cjgProg) S.cjgProg.style.setProperty('--p', pc.toFixed(4));
        S.cards.forEach(function (c) {
          var cr = c.getBoundingClientRect();
          var rel = clamp(((cr.left + cr.width / 2) - window.innerWidth / 2) / (window.innerWidth / 2), -1.2, 1.2);
          c.style.setProperty('--ry', (-rel * 12).toFixed(2));
          c.style.setProperty('--lp', rel.toFixed(3));
        });
      }

      /* Método: línea que se dibuja */
      if (S.met) {
        var mr = S.met.getBoundingClientRect();
        var pm = clamp((vh * 0.62 - mr.top) / Math.max(1, mr.height), 0, 1);
        setP(S.met, pm);
        if (S.mlFill) S.mlFill.style.strokeDashoffset = (1 - pm).toFixed(4);
        var orbY = mr.top + pm * mr.height;
        S.pasos.forEach(function (p) {
          var pr = p.getBoundingClientRect();
          p.classList.toggle('on', orbY >= pr.top + pr.height * 0.15);
        });
        if (pm <= 0) S.pasos[0] && S.pasos[0].classList.add('on');
      }

      /* Pie */
      if (S.pie) {
        var pr2 = S.pie.getBoundingClientRect();
        setP(S.pie, clamp((vh - pr2.top) / (pr2.height * 0.9), 0, 1));
      }
    }
    geoReveal();
  }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }

  /* Cinta: velocidad y skew según el scroll */
  function initCinta() {
    if (!mov) return;
    var inner = $('#cintaIn');
    if (!inner) return;
    var anims = [];
    var skew = 0, rate = 1;
    function loop() {
      var y = window.scrollY;
      var v = y - lastY; lastY = y;
      vel += (v - vel) * 0.12;
      var targetSkew = clamp(vel * 0.35, -6, 6);
      skew += (targetSkew - skew) * 0.12;
      var targetRate = 1 + clamp(Math.abs(vel) * 0.18, 0, 5);
      rate += (targetRate - rate) * 0.1;
      inner.style.setProperty('--skv', skew.toFixed(2));
      if (!anims.length && $('.fila').getAnimations) {
        $$('.fila').forEach(function (f) { anims = anims.concat(f.getAnimations()); });
      }
      anims.forEach(function (a) { a.playbackRate = rate; });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------
     Polvo dorado (canvas)
     --------------------------------------------------------------- */
  function polvo(cv, cantidad, opts) {
    if (!cv || !mov) return null;
    var ctx = cv.getContext('2d');
    if (!ctx) return null;
    var w = 0, h = 0, dpr = 1, parts = [], visible = false, run = false;
    var mouse = { x: -999, y: -999 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function nueva(ini) {
      return {
        x: Math.random() * w, y: ini ? Math.random() * h : h + 10,
        r: 0.6 + Math.random() * 1.6, a: 0.15 + Math.random() * 0.65,
        vx: (Math.random() - 0.5) * 0.15, vy: -(0.08 + Math.random() * 0.35),
        ph: Math.random() * 6.28, f: 0.4 + Math.random() * 0.8
      };
    }
    function init() {
      size();
      var n = window.innerWidth >= 1024 ? cantidad[1] : cantidad[0];
      parts = []; for (var i = 0; i < n; i++) parts.push(nueva(true));
    }
    function frame(t) {
      if (!run) return;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.ph += 0.01 * p.f;
        p.x += p.vx + Math.sin(p.ph) * 0.18;
        p.y += p.vy;
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 9000) { var d = Math.sqrt(d2) || 1; var f = (1 - d / 95) * 1.6; p.x += (dx / d) * f; p.y += (dy / d) * f; }
        if (p.y < -10 || p.x < -10 || p.x > w + 10) { parts[i] = nueva(false); continue; }
        var al = p.a * (0.6 + 0.4 * Math.sin(p.ph * 2));
        ctx.beginPath();
        ctx.fillStyle = 'rgba(232,204,133,' + al.toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r, 0, 6.2832);
        ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    function start() { if (run || !visible || document.hidden) return; run = true; requestAnimationFrame(frame); }
    function stop() { run = false; }
    init();
    window.addEventListener('resize', function () { init(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
    var host = cv.parentElement;
    if (fine && host) {
      host.addEventListener('pointermove', function (e) {
        var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      });
      host.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    }
    return true;
  }

  /* ---------------------------------------------------------------
     Parallaje del hero (puntero en escritorio, órbita en móvil)
     --------------------------------------------------------------- */
  function initHeroParallax() {
    var hero = $('#inicio');
    if (!hero || !mov) return;
    var tx = 0, ty = 0, cx = 0, cy = 0, visible = true;
    if (fine) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        tx = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
        ty = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      });
      hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
    }
    function loop(t) {
      if (visible && !document.hidden) {
        if (!fine) { tx = Math.sin(t / 2600); ty = Math.cos(t / 3800) * 0.4; }
        cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
        hero.style.setProperty('--mx', cx.toFixed(3));
        hero.style.setProperty('--my', cy.toFixed(3));
        hero.style.setProperty('--ry', (cx * (fine ? 6 : 5)).toFixed(2));
        hero.style.setProperty('--rx', (-cy * (fine ? 6 : 3)).toFixed(2));
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------------
     Tilt, foco de luz, magnético, cursor
     --------------------------------------------------------------- */
  function initPointerFx() {
    $$('[data-spot], .spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    if (!fine || !mov) return;
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ty', (px * 6).toFixed(2));
        el.style.setProperty('--tx', (-py * 6).toFixed(2));
      });
      el.addEventListener('pointerleave', function () { el.style.setProperty('--tx', 0); el.style.setProperty('--ty', 0); });
    });
    $$('.magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1) * 8;
        var dy = clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1) * 8;
        el.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = '0 0'; });
    });

    /* Cursor con inercia */
    var cur = document.createElement('div');
    cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<span>Ver</span>';
    document.body.appendChild(cur);
    root.classList.add('cur');
    var px = -100, py = -100, cx = -100, cy = -100;
    window.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; });
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest ? e.target.closest('a, button, summary, [data-cursor], input, select, textarea, .tarjeta') : null;
      cur.classList.toggle('grande', !!t);
      cur.classList.toggle('ver', !!(t && t.hasAttribute('data-cursor')) || !!(t && t.classList.contains('tarjeta')));
    });
    (function loop() {
      cx += (px - cx) * 0.18; cy += (py - cy) * 0.18;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------------------------------------------------------
     Tarjeta 3D
     --------------------------------------------------------------- */
  function initTarjeta() {
    var esc = $('#tjEscena'), tilt = $('#tjTilt'), card = $('#tarjeta'), btn = $('#tjGirar');
    if (!card) return;
    function girar() {
      var g = card.classList.toggle('girada');
      if (btn) { var s = $('span', btn); if (s) s.textContent = g ? 'Ver frente' : 'Girar tarjeta'; }
    }
    card.addEventListener('click', girar);
    if (btn) btn.addEventListener('click', girar);
    if (fine && mov && esc && tilt) {
      esc.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var px = clamp((e.clientX - r.left) / r.width, -0.3, 1.3), py = clamp((e.clientY - r.top) / r.height, -0.3, 1.3);
        tilt.style.setProperty('--ty', ((px - 0.5) * 20).toFixed(2));
        tilt.style.setProperty('--tx', (-(py - 0.5) * 20).toFixed(2));
        $$('.cara', card).forEach(function (c) { c.style.setProperty('--sx', (px * 100) + '%'); c.style.setProperty('--sy', (py * 100) + '%'); });
      });
      esc.addEventListener('pointerleave', function () { tilt.style.setProperty('--tx', 0); tilt.style.setProperty('--ty', 0); });
    }
  }

  /* ---------------------------------------------------------------
     FAQ
     --------------------------------------------------------------- */
  function initFaq() {
    var qs = $$('.qa');
    qs.forEach(function (q) {
      q.setAttribute('open', '');
      var s = $('summary', q);
      s.setAttribute('aria-expanded', q.classList.contains('abierto') ? 'true' : 'false');
      s.addEventListener('click', function (e) {
        e.preventDefault();
        var ab = q.classList.toggle('abierto');
        s.setAttribute('aria-expanded', ab ? 'true' : 'false');
      });
    });
  }

  /* ---------------------------------------------------------------
     Horario (Abierto ahora / Cerrado ahora)
     --------------------------------------------------------------- */
  function initEstado() {
    var el = $('#estado');
    if (!el) return;
    try {
      var f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
      var o = {};
      f.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      var min = parseInt(o.hour, 10) * 60 + parseInt(o.minute, 10);
      var lab = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(o.weekday) >= 0;
      var abierto = lab && min >= 540 && min < 1020;
      el.classList.add(abierto ? 'abierto' : 'cerrado');
      $('span', el).textContent = abierto ? 'Abierto ahora' : 'Cerrado ahora · déjanos tu mensaje';
    } catch (e) { /* queda «Horario de atención» */ }
  }

  /* ---------------------------------------------------------------
     Formulario → WhatsApp
     --------------------------------------------------------------- */
  function initForm() {
    var form = $('#form');
    if (!form) return;
    var st = $('#formEstado');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = form.nombre.value.trim();
      var err = $('#e-nombre');
      if (!nombre) {
        err.textContent = 'Escribe tu nombre para poder atenderte.';
        form.nombre.setAttribute('aria-invalid', 'true');
        form.nombre.focus();
        st.textContent = '';
        return;
      }
      err.textContent = ''; form.nombre.removeAttribute('aria-invalid');
      if (!WHATSAPP) { st.textContent = 'El envío por WhatsApp no está disponible por ahora. Llámanos al 56 3720 2020.'; return; }
      var tel = form.tel.value.trim();
      var msg = 'Hola, Lic. Escalante. Soy ' + nombre + '. Me interesa: ' + form.asunto.value + '.';
      var m = form.mensaje.value.trim();
      if (m) msg += ' ' + m;
      if (tel) msg += ' Mi teléfono: ' + tel;
      st.textContent = 'Abriendo WhatsApp…';
      var w = window.open(waUrl(msg), '_blank', 'noopener');
      if (!w) window.location.href = waUrl(msg);
      setTimeout(function () { st.textContent = 'Listo. Si no se abrió, toca de nuevo el botón.'; }, 3500);
    });
    form.nombre.addEventListener('input', function () {
      if (form.nombre.value.trim()) { $('#e-nombre').textContent = ''; form.nombre.removeAttribute('aria-invalid'); }
    });
  }

  /* ---------------------------------------------------------------
     WhatsApp flotante: burbuja
     --------------------------------------------------------------- */
  function initBurbuja() {
    var b = $('#waBurbuja');
    if (!b || !WHATSAPP) return;
    setTimeout(function () {
      b.classList.add('mostrar');
      setTimeout(function () { b.classList.remove('mostrar'); }, 4000);
    }, 6000);
  }

  /* ---------------------------------------------------------------
     Arranque
     --------------------------------------------------------------- */
  function boot() {
    initWA();
    initCargador();
    cacheScrub();
    onScrollHdr = initHeader();
    initManifiesto();
    initReveal();
    initRota();
    cjgModo();
    initPointerFx();
    initTarjeta();
    initFaq();
    initEstado();
    initForm();
    initBurbuja();
    polvo($('#polvo'), [70, 140]);
    polvo($('#polvo2'), [30, 55]);
    initHeroParallax();
    initCinta();
    tick();

    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', function () { cjgModo(); requestTick(); });
    window.addEventListener('load', function () { cjgModo(); requestTick(); setTimeout(function () { requestTick(); geoReveal(); }, 2000); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(requestTick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
