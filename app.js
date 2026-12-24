/* ============================================================
   صفحة رأس السنة — سكربت
   الكود هنا للعرض بس (حماية شكلية في المتصفح).
   ============================================================ */
(function () {
  'use strict';

  /* ---------- الإعدادات: عدّل من هنا ---------- */
  var PASSWORD = 'newyear2027';                  // ← الكود
  var TARGET = new Date(2027, 0, 1, 0, 0, 0);    // ← ١ يناير ٢٠٢٧ (بتوقيت الزائر)

  var gate = document.getElementById('gate');
  var site = document.getElementById('site');
  var form = document.getElementById('gate-form');
  var pw = document.getElementById('pw');
  var err = document.getElementById('gate-error');
  var audio = document.getElementById('audio');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- أرقام عربية ---------- */
  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  function ar(n, min) {
    var s = String(n);
    while (min && s.length < min) s = '0' + s;
    return s.replace(/[0-9]/g, function (d) { return AR[+d]; });
  }

  /* ============================================================
     نجوم الشاشة الأولى
     ============================================================ */
  function starfield(canvas, opts) {
    if (!canvas) return null;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, stars = [], raf = null, running = true, t0 = performance.now();

    function resize() {
      var r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function build() {
      var count = Math.round((w * h) / (opts.density || 9000));
      count = Math.max(40, Math.min(count, opts.max || 220));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.5 + Math.random() * 1.5,
          p: Math.random() * Math.PI * 2,
          sp: 0.4 + Math.random() * 1.3,
          a: 0.25 + Math.random() * 0.6
        });
      }
    }
    function draw(now) {
      if (!running) return;
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = 0.55 + 0.45 * Math.sin(t * s.sp + s.p);
        var a = s.a * tw;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,244,220,' + a.toFixed(3) + ')';
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.4 && tw > 0.85) {
          ctx.fillStyle = 'rgba(232,184,119,' + (a * 0.22).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    }
    function start() {
      if (raf || reduce) return;
      running = true; t0 = performance.now(); raf = requestAnimationFrame(draw);
    }
    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }
    resize();
    if (reduce) { running = false; draw(performance.now()); running = false; if (raf) cancelAnimationFrame(raf); raf = null; }
    else start();
    window.addEventListener('resize', function () { stop(); resize(); start(); });
    return { start: start, stop: stop };
  }

  var gateSky = starfield(document.getElementById('gate-sky'), { density: 8000, max: 160 });

  /* ============================================================
     نجوم + ألعاب نارية هادية في الهيرو
     ============================================================ */
  (function heroSky() {
    var canvas = document.getElementById('hero-sky');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = 0, h = 0, stars = [], sparks = [], raf = null, last = 0, nextBurst = 1.2, t0 = 0;
    var visible = true;

    function resize() {
      var r = canvas.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;      // مش ظاهر لسه
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = [];
      var count = Math.max(45, Math.min(Math.round(w * h / 11000), 150));
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w, y: Math.random() * h * 0.78,
          r: 0.4 + Math.random() * 1.4, p: Math.random() * 6.28, sp: 0.4 + Math.random()
        });
      }
    }

    function burst() {
      var cx = w * (0.16 + Math.random() * 0.68);
      var cy = h * (0.1 + Math.random() * 0.34);
      var hue = Math.random() < 0.7 ? '232,184,119' : '244,217,173';
      var n = 26 + Math.round(Math.random() * 14);
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + Math.random() * 0.2;
        var sp = 34 + Math.random() * 78;
        sparks.push({
          x: cx, y: cy,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          life: 1, decay: 0.5 + Math.random() * 0.5,
          col: hue, r: 0.9 + Math.random() * 1.3
        });
      }
    }

    function frame(now) {
      if (!raf) return;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      var t = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var a = (0.2 + 0.5 * (0.5 + 0.5 * Math.sin(t * s.sp + s.p))) * 0.75;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,246,228,' + a.toFixed(3) + ')';
        ctx.arc(s.x, s.y, s.r, 0, 6.2832);
        ctx.fill();
      }

      if (!reduce) {
        nextBurst -= dt;
        if (nextBurst <= 0 && sparks.length < 220) {
          burst();
          nextBurst = 3.4 + Math.random() * 3.6;
        }
      }

      for (var j = sparks.length - 1; j >= 0; j--) {
        var p = sparks[j];
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.vy += 16 * dt; p.vx *= 0.985; p.vy *= 0.985;
        p.life -= p.decay * dt;
        if (p.life <= 0) { sparks.splice(j, 1); continue; }
        var al = Math.max(0, p.life) * 0.85;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + p.col + ',' + al.toFixed(3) + ')';
        ctx.arc(p.x, p.y, p.r * (0.4 + p.life * 0.8), 0, 6.2832);
        ctx.fill();
      }

      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (canvas.width < 4 || canvas.height < 4) resize();
      if (raf || reduce || !visible) return;
      last = performance.now(); t0 = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    }

    resize();
    if (reduce) { frame(performance.now()); stop(); }
    window.addEventListener('resize', function () { stop(); resize(); start(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start(); else stop();
      }, { threshold: 0 }).observe(canvas);
    }
    canvas.__start = start;
    canvas.__resize = function () { visible = true; stop(); resize(); start(); };
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { canvas.__resize(); }).observe(canvas);
    }
  })();

  /* ============================================================
     الفتح
     ============================================================ */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if ((pw.value || '').trim() === PASSWORD) unlock();
    else {
      err.textContent = 'الكود مش مظبوط، جرّب تاني';
      pw.classList.add('shake');
      setTimeout(function () { pw.classList.remove('shake'); }, 420);
      pw.select && pw.select();
    }
  });

  function unlock() {
    err.textContent = '';
    document.body.classList.remove('is-locked');
    if (gateSky) gateSky.stop();
    gate.style.transition = 'opacity .55s ease, transform .55s ease';
    gate.style.opacity = '0';
    gate.style.transform = 'scale(1.03)';
    site.hidden = false;
    window.scrollTo(0, 0);
    setTimeout(function () { gate.remove(); }, 560);
    startCountdown();
    observeReveals();
    if (!reduce) confetti();
    var c = document.getElementById('hero-sky');
    if (c && c.__resize) c.__resize();
    if (c && c.__start) c.__start();
    tryPlay();
  }

  function tryPlay() {
    if (!audio) return;
    var p = audio.play();
    if (p && p.catch) p.catch(function () {});
  }

  /* ============================================================
     العدّاد
     ============================================================ */
  var els = {
    d: document.getElementById('c-d'),
    h: document.getElementById('c-h'),
    m: document.getElementById('c-m'),
    s: document.getElementById('c-s'),
    lbl: document.getElementById('count-lbl'),
    row: document.getElementById('count-row'),
    box: document.getElementById('count')
  };

  function startCountdown() {
    var timer = null;
    function tick() {
      var diff = TARGET.getTime() - Date.now();
      if (diff <= 0) {
        els.box.classList.add('is-done');
        els.lbl.textContent = 'كل سنة وانت طيب — ٢٠٢٧ وصلت';
        els.row.style.display = 'none';
        if (timer) clearInterval(timer);
        return;
      }
      var sec = Math.floor(diff / 1000);
      els.d.textContent = ar(Math.floor(sec / 86400));
      els.h.textContent = ar(Math.floor(sec / 3600) % 24, 2);
      els.m.textContent = ar(Math.floor(sec / 60) % 60, 2);
      els.s.textContent = ar(sec % 60, 2);
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  /* ============================================================
     الظهور بالتمرير
     ============================================================ */
  function observeReveals() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduce) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < items.length; j++) io.observe(items[j]);
  }

  /* ============================================================
     كونفيتي دافي
     ============================================================ */
  function confetti() {
    var canvas = document.getElementById('confetti');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvas.classList.add('is-on');

    var colors = ['#e8b877', '#f4d9ad', '#fff3d8', '#b8863f', '#ffe9c4'];
    var parts = [];
    for (var i = 0; i < 70; i++) {
      parts.push({
        x: w / 2 + (Math.random() - 0.5) * w * 0.55,
        y: h * 0.32 + (Math.random() - 0.5) * 90,
        vx: (Math.random() - 0.5) * 190,
        vy: -90 - Math.random() * 190,
        w: 3 + Math.random() * 5,
        h: 5 + Math.random() * 7,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 9,
        col: colors[(Math.random() * colors.length) | 0],
        life: 1
      });
    }
    var t0 = performance.now(), last = t0;
    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      var age = (now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.vy += 210 * dt; p.vx *= 0.99;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.life = Math.max(0, 1 - age / 2.8);
        if (p.life <= 0 || p.y > h + 40) continue;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (age < 2.9) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, w, h); canvas.classList.remove('is-on'); }
    }
    requestAnimationFrame(frame);
  }

  /* ============================================================
     المشغل
     ============================================================ */
  (function player() {
    if (!audio) return;
    var wrap = document.querySelector('.player');
    var btn = document.getElementById('play');
    var bar = document.getElementById('bar');
    var fill = document.getElementById('bar-fill');
    var cur = document.getElementById('t-cur');
    var dur = document.getElementById('t-dur');

    function fmt(s) {
      if (!isFinite(s) || s < 0) s = 0;
      var m = Math.floor(s / 60), r = Math.floor(s % 60);
      return ar(m) + ':' + ar(r, 2);
    }
    function paint() {
      var d = audio.duration || 0;
      var c = audio.currentTime || 0;
      var pct = d ? (c / d) * 100 : 0;
      fill.style.width = pct.toFixed(2) + '%';
      bar.setAttribute('aria-valuenow', Math.round(pct));
      cur.textContent = fmt(c);
      dur.textContent = fmt(d);
    }
    audio.addEventListener('loadedmetadata', paint);
    audio.addEventListener('timeupdate', paint);
    audio.addEventListener('play', function () { wrap.classList.add('is-playing'); btn.setAttribute('aria-label', 'إيقاف مؤقت'); });
    audio.addEventListener('pause', function () { wrap.classList.remove('is-playing'); btn.setAttribute('aria-label', 'تشغيل الأغنية'); });
    audio.addEventListener('ended', function () { paint(); });

    btn.addEventListener('click', function () {
      if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
      else audio.pause();
    });

    function seek(e) {
      var r = bar.getBoundingClientRect();
      var x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
      var ratio = Math.min(1, Math.max(0, x / r.width));
      if (audio.duration) audio.currentTime = ratio * audio.duration;
      paint();
    }
    bar.addEventListener('click', seek);
    bar.addEventListener('keydown', function (e) {
      if (!audio.duration) return;
      if (e.key === 'ArrowLeft') { audio.currentTime = Math.max(0, audio.currentTime - 5); e.preventDefault(); }
      if (e.key === 'ArrowRight') { audio.currentTime = Math.min(audio.duration, audio.currentTime + 5); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { btn.click(); e.preventDefault(); }
    });
    paint();
  })();
})();
