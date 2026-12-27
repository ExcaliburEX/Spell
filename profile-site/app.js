/* ============================================================
   柯摩 · 十二年 — interactions & hand-built charts (no libs)
   ============================================================ */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgEl(tag, attrs) {
    var e = document.createElementNS(SVG_NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------------- data (from README, deduplicated by date) ---------------- */
  var DATA = {
    years: [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    entries: [1, 0, 0, 0, 2, 85, 73, 170, 1, 1, 133, 284, 103],
    words: [8903, 0, 0, 0, 2101, 18594, 40577, 49150, 535, 35, 18737, 29561, 12674],
    heat: [
      [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 5, 26, 30, 24],
      [6, 1, 9, 4, 1, 17, 16, 7, 9, 2, 0, 1],
      [10, 21, 17, 20, 25, 30, 31, 16, 0, 0, 0, 0],
      [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
      [2, 1, 8, 3, 4, 6, 9, 17, 27, 23, 17, 16],
      [23, 24, 27, 27, 26, 25, 29, 22, 23, 24, 22, 12],
      [22, 16, 7, 5, 18, 15, 2, 2, 1, 0, 8, 7]
    ],
    peopleYears: [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
    people: [
      { key: 'simei', name: '四妹', color: 'var(--rose)', values: [0, 0, 0, 0, 0, 48, 98, 42] },
      { key: 'muqin', name: '母亲', color: 'var(--gold)', values: [2, 4, 4, 0, 0, 16, 46, 23] },
      { key: 'xingjian', name: '行健', color: 'var(--blue)', values: [1, 7, 8, 0, 0, 11, 15, 12] },
      { key: 'zhongtai', name: '忠太', color: 'var(--teal)', values: [0, 16, 5, 0, 0, 17, 17, 1] }
    ],
    freq: [
      ['四妹', 188], ['言', 105], ['母亲', 101], ['梦', 100], ['意义', 94],
      ['忠太', 56], ['行健', 54], ['大太阳天', 48], ['父亲', 43], ['奶奶', 38],
      ['啪啪哲', 29], ['股', 26], ['昆仑', 23], ['家珠', 21], ['AI', 14]
    ]
  };

  /* ---------------- shared tooltip ---------------- */
  var tooltip = $('#tooltip');
  function showTip(html, x, y) {
    if (!tooltip) return;
    tooltip.innerHTML = html;
    tooltip.style.left = x + 'px';
    tooltip.style.top = y + 'px';
    tooltip.classList.add('show');
  }
  function hideTip() { if (tooltip) tooltip.classList.remove('show'); }

  /* ============================================================
     Starfield
     ============================================================ */
  var canvas = $('#stars');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var stars = [];
  var shooting = null;
  var lastShoot = 0;

  function makeStars() {
    stars = [];
    var w = window.innerWidth, h = window.innerHeight;
    var n = Math.round(Math.min(190, Math.max(70, (w * h) / 12000)));
    for (var i = 0; i < n; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.25 + 0.25,
        a: Math.random() * 0.55 + 0.15,
        ph: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random() * 1.2
      });
    }
  }
  function resizeCanvas() {
    if (!canvas || !ctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth, h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    makeStars();
  }
  function isDay() { return document.documentElement.getAttribute('data-theme') === 'day'; }

  function drawStars(t) {
    if (!canvas || !ctx) return;
    var w = window.innerWidth, h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    var day = isDay();
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = 0.62 + 0.38 * Math.sin(t * 0.001 * s.sp + s.ph);
      var alpha = s.a * tw * (day ? 0.28 : 1);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * (day ? 0.9 : 1), 0, Math.PI * 2);
      ctx.fillStyle = day
        ? 'rgba(126, 96, 46, ' + alpha.toFixed(3) + ')'
        : 'rgba(238, 229, 208, ' + alpha.toFixed(3) + ')';
      ctx.fill();
    }
    // occasional shooting star (night only)
    if (!day && !reduced) {
      if (!shooting && t - lastShoot > 9000) {
        lastShoot = t;
        shooting = {
          x: w * (0.15 + Math.random() * 0.6),
          y: h * (0.05 + Math.random() * 0.25),
          vx: 4.6 + Math.random() * 2,
          vy: 2.2 + Math.random() * 1.2,
          life: 0,
          max: 46
        };
      }
      if (shooting) {
        shooting.life++;
        shooting.x += shooting.vx;
        shooting.y += shooting.vy;
        var p = shooting.life / shooting.max;
        var a2 = Math.sin(Math.PI * Math.min(p, 1)) * 0.85;
        var grad = ctx.createLinearGradient(
          shooting.x, shooting.y,
          shooting.x - shooting.vx * 14, shooting.y - shooting.vy * 14
        );
        grad.addColorStop(0, 'rgba(255, 232, 180, ' + a2.toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 232, 180, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shooting.x, shooting.y);
        ctx.lineTo(shooting.x - shooting.vx * 14, shooting.y - shooting.vy * 14);
        ctx.stroke();
        if (shooting.life >= shooting.max) shooting = null;
      }
    }
    requestAnimationFrame(drawStars);
  }

  /* ============================================================
     Theme toggle
     ============================================================ */
  var themeBtn = $('#themeToggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('kemo-theme', theme); } catch (e) {}
    if (themeBtn) {
      var label = themeBtn.querySelector('.theme-label');
      if (label) label.textContent = theme === 'day' ? '回到深夜' : '大太阳天';
      themeBtn.setAttribute('aria-pressed', theme === 'day' ? 'true' : 'false');
    }
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(isDay() ? 'night' : 'day');
    });
  }
  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('kemo-theme'); } catch (e) {}
    applyTheme(saved === 'day' ? 'day' : 'night');
  })();

  /* ============================================================
     Topbar / scrollspy / reveal
     ============================================================ */
  var topbar = $('.topbar');
  window.addEventListener('scroll', function () {
    if (topbar) topbar.classList.toggle('scrolled', window.scrollY > 18);
  }, { passive: true });

  var navLinks = $$('.nav a');
  var sections = navLinks.map(function (a) {
    var id = a.getAttribute('href');
    return id && id.length > 1 ? document.querySelector(id) : null;
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* reveal */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          ro.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ============================================================
     Hero typewriter
     ============================================================ */
  var typed = $('#typed');
  var quotes = [
    '我还是我吗？',
    '大太阳天！',
    '执笔记录一切便是意义。',
    "I've put a spell over you."
  ];
  if (typed) {
    var qi = 0, ci = 0, deleting = false;
    (function tick() {
      var q = quotes[qi];
      if (!deleting) {
        ci++;
        typed.textContent = q.slice(0, ci);
        if (ci >= q.length) {
          deleting = true;
          setTimeout(tick, q.length > 14 ? 3000 : 2300);
          return;
        }
        setTimeout(tick, 95 + Math.random() * 55);
      } else {
        ci -= 1;
        typed.textContent = q.slice(0, Math.max(ci, 0));
        if (ci <= 0) {
          deleting = false;
          qi = (qi + 1) % quotes.length;
          setTimeout(tick, 380);
          return;
        }
        setTimeout(tick, 42);
      }
    })();
  }

  /* ============================================================
     Hero counters
     ============================================================ */
  var counters = $$('[data-count]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var comma = el.getAttribute('data-comma') === '1';
    var dur = 1500, start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 4);
      var v = Math.round(target * eased);
      el.textContent = comma ? fmt(v) : String(v);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduced) {
    setTimeout(function () { counters.forEach(animateCounter); }, 260);
  }

  /* ============================================================
     Chart 1 : writing curve (year -> entries / words)
     ============================================================ */
  var curveSvg = $('#curveSvg');
  var curveMetric = 'entries';
  var CURVE = {
    entries: {
      values: DATA.entries, max: 300, unit: '篇',
      ticks: [0, 75, 150, 225, 300],
      fmt: function (v) { return String(v); },
      fmtTick: function (v) { return String(v); }
    },
    words: {
      values: DATA.words, max: 50000, unit: '字',
      ticks: [0, 12500, 25000, 37500, 50000],
      fmt: function (v) { return fmt(v); },
      fmtTick: function (v) { return v === 0 ? '0' : (v / 10000) + '万'; }
    }
  };

  function smoothPath(points) {
    if (!points.length) return '';
    if (points.length === 1) return 'M' + points[0][0] + ',' + points[0][1];
    var d = 'M' + points[0][0] + ',' + points[0][1];
    for (var i = 0; i < points.length - 1; i++) {
      var p0 = points[i - 1] || points[i];
      var p1 = points[i];
      var p2 = points[i + 1];
      var p3 = points[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(2) + ',' + c1y.toFixed(2) + ' ' +
        c2x.toFixed(2) + ',' + c2y.toFixed(2) + ' ' +
        p2[0].toFixed(2) + ',' + p2[1].toFixed(2);
    }
    return d;
  }

  function renderCurve(metric, animate) {
    if (!curveSvg) return;
    curveMetric = metric;
    var cfg = CURVE[metric];
    var W = 900, H = 380, L = 56, R = 30, T = 34, B = 46;
    var n = DATA.years.length;
    var x = function (i) { return L + i * (W - L - R) / (n - 1); };
    var y = function (v) { return T + (1 - v / cfg.max) * (H - T - B); };
    var base = H - B;

    while (curveSvg.firstChild) curveSvg.removeChild(curveSvg.firstChild);
    // defs
    var defs = svgEl('defs');
    var grad = svgEl('linearGradient', { id: 'areaGrad', x1: '0', y1: '0', x2: '0', y2: '1' });
    var s1 = svgEl('stop', { offset: '0%' }); s1.style.stopColor = 'var(--gold)'; s1.style.stopOpacity = '0.30';
    var s2 = svgEl('stop', { offset: '100%' }); s2.style.stopColor = 'var(--gold)'; s2.style.stopOpacity = '0';
    grad.appendChild(s1); grad.appendChild(s2); defs.appendChild(grad);
    curveSvg.appendChild(defs);

    // grid + y ticks
    cfg.ticks.forEach(function (tv) {
      var gy = y(tv);
      curveSvg.appendChild(svgEl('line', { x1: L, y1: gy, x2: W - R, y2: gy, class: 'grid-line' }));
      var t = svgEl('text', { x: L - 10, y: gy + 4, 'text-anchor': 'end', class: 'axis-text' });
      t.textContent = cfg.fmtTick(tv);
      curveSvg.appendChild(t);
    });
    // x labels
    DATA.years.forEach(function (yr, i) {
      var t = svgEl('text', {
        x: x(i), y: H - 16, 'text-anchor': 'middle',
        class: 'axis-year' + (DATA.entries[i] === 0 && DATA.words[i] === 0 ? ' axis-text' : '')
      });
      t.textContent = yr;
      curveSvg.appendChild(t);
    });

    var pts = cfg.values.map(function (v, i) { return [x(i), y(v)]; });
    var lineD = smoothPath(pts);
    var areaD = lineD + ' L' + pts[pts.length - 1][0] + ',' + base + ' L' + pts[0][0] + ',' + base + ' Z';

    var area = svgEl('path', { d: areaD, fill: 'url(#areaGrad)', class: 'series-area' });
    curveSvg.appendChild(area);

    var path = svgEl('path', { d: lineD, class: 'series-line', stroke: 'var(--gold)' });
    curveSvg.appendChild(path);
    if (animate && !reduced) {
      var len = 0;
      try { len = path.getTotalLength(); } catch (e) { len = 1400; }
      path.style.strokeDasharray = len;
      path.style.strokeDashoffset = len;
      area.style.opacity = '0';
      requestAnimationFrame(function () {
        path.style.transition = 'stroke-dashoffset 1.7s cubic-bezier(.3,.8,.3,1)';
        path.style.strokeDashoffset = '0';
        area.style.transition = 'opacity 1.2s ease 0.35s';
        area.style.opacity = '0.85';
      });
    }

    // annotations
    if (metric === 'entries') {
      addAnnot(curveSvg, x(6) - 10, y(170) - 16, '2021 · 170 篇', 'start');
      addAnnot(curveSvg, x(11) + 6, y(284) - 18, '2025 · 284 篇', 'middle', '', true);
    } else {
      addAnnot(curveSvg, x(7) - 6, y(49150) - 16, '2021 · 4.9 万字', 'middle', '', true);
      addAnnot(curveSvg, x(11) + 4, y(29561) - 16, '2025 · 3.0 万字', 'middle');
    }

    // dots + hit areas
    pts.forEach(function (p, i) {
      var v = cfg.values[i];
      var dot = svgEl('circle', {
        cx: p[0], cy: p[1], r: v === 0 ? 2.2 : 4.2,
        class: 'dot-main'
      });
      if (v === 0) dot.style.opacity = '0.28';
      curveSvg.appendChild(dot);
      var hit = svgEl('circle', { cx: p[0], cy: p[1], r: 15, fill: 'transparent' });
      hit.style.cursor = 'pointer';
      hit.addEventListener('mouseenter', function (ev) {
        dot.setAttribute('r', '6.5');
        showTip(
          '<b>' + DATA.years[i] + '</b><br>' + fmt(DATA.entries[i]) + ' 篇 · ' + fmt(DATA.words[i]) + ' 字',
          ev.clientX, ev.clientY
        );
      });
      hit.addEventListener('mousemove', function (ev) { showTip(
        '<b>' + DATA.years[i] + '</b><br>' + fmt(DATA.entries[i]) + ' 篇 · ' + fmt(DATA.words[i]) + ' 字',
        ev.clientX, ev.clientY
      ); });
      hit.addEventListener('mouseleave', function () {
        dot.setAttribute('r', v === 0 ? '2.2' : '4.2');
        hideTip();
      });
      curveSvg.appendChild(hit);
    });

    // y unit label
    var u = svgEl('text', { x: W - R, y: T - 14, 'text-anchor': 'end', class: 'axis-text' });
    u.textContent = '单位：' + cfg.unit;
    curveSvg.appendChild(u);

    // metric buttons state
    $$('.seg button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-metric') === metric);
    });
    var note = $('#curveNote');
    if (note) {
      note.innerHTML = metric === 'entries'
        ? '按日期标题去重统计：2025 年以 <b>284 条</b>登顶，2021 年 170 篇紧随其后；2022 与 2023 各只剩 1 篇，那是他极少开口的两年。'
        : '字数曲线在 2021 年达到最高（<b>49,150 字</b>）——《再回首》里那些又长又痛的记录；2025 年 2.96 万字，靠的是日更。';
    }
  }

  function addAnnot(parent, x, y, text, anchor, cls, peak) {
    var t = svgEl('text', {
      x: x, y: y, 'text-anchor': anchor || 'start',
      class: 'annot' + (cls ? ' ' + cls : '') + (peak ? ' peak-label' : '')
    });
    t.textContent = text;
    parent.appendChild(t);
  }

  $$('.seg button').forEach(function (b) {
    b.addEventListener('click', function () {
      renderCurve(b.getAttribute('data-metric'), true);
    });
  });
  renderCurve('entries', false);

  /* ============================================================
     Heatmap (year x month)
     ============================================================ */
  var heatGrid = $('#heatGrid');
  function cellColor(v, max) {
    if (!v) return '';
    var a = 0.22 + 0.78 * Math.sqrt(v / max);
    return 'color-mix(in srgb, var(--gold) ' + Math.round(a * 100) + '%, transparent)';
  }
  function renderHeat() {
    if (!heatGrid) return;
    var months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    var frag = document.createDocumentFragment();
    var corner = document.createElement('div'); corner.className = 'heat-corner'; frag.appendChild(corner);
    months.forEach(function (m) {
      var el = document.createElement('div'); el.className = 'heat-month'; el.textContent = m; frag.appendChild(el);
    });
    DATA.heat.forEach(function (row, yi) {
      var total = row.reduce(function (a, b) { return a + b; }, 0);
      var lab = document.createElement('div');
      lab.className = 'heat-year' + (total <= 2 ? ' dim' : '');
      lab.textContent = DATA.years[yi];
      frag.appendChild(lab);
      row.forEach(function (v, mi) {
        var c = document.createElement('div');
        c.className = 'heat-cell' + (v ? ' has' : '');
        if (v) c.style.background = cellColor(v, 31);
        c.setAttribute('data-y', DATA.years[yi]);
        c.setAttribute('data-m', mi + 1);
        c.setAttribute('data-v', v);
        c.addEventListener('mouseenter', function (ev) {
          var txt = v
            ? '<b>' + DATA.years[yi] + ' 年 ' + (mi + 1) + ' 月</b> · ' + v + ' 篇'
            : DATA.years[yi] + ' 年 ' + (mi + 1) + ' 月 · 空白';
          showTip(txt, ev.clientX, ev.clientY);
        });
        c.addEventListener('mousemove', function (ev) {
          var txt = v
            ? '<b>' + DATA.years[yi] + ' 年 ' + (mi + 1) + ' 月</b> · ' + v + ' 篇'
            : DATA.years[yi] + ' 年 ' + (mi + 1) + ' 月 · 空白';
          showTip(txt, ev.clientX, ev.clientY);
        });
        c.addEventListener('mouseleave', hideTip);
        frag.appendChild(c);
      });
    });
    heatGrid.appendChild(frag);
    // legend swatches
    var sw = $('#heatSwatches');
    if (sw) {
      [0, 0.22, 0.42, 0.62, 0.82, 1].forEach(function (a) {
        var i = document.createElement('i');
        i.style.background = a === 0
          ? 'var(--cell-zero)'
          : 'color-mix(in srgb, var(--gold) ' + Math.round(a * 100) + '%, transparent)';
        sw.appendChild(i);
      });
    }
  }
  renderHeat();

  /* ============================================================
     Chart 2 : who lives in his sentences (multi-line)
     ============================================================ */
  var peopleSvg = $('#peopleSvg');
  var peopleHidden = {};
  function renderPeople() {
    if (!peopleSvg) return;
    var W = 900, H = 340, L = 48, R = 128, T = 26, B = 44;
    var years = DATA.peopleYears, n = years.length, max = 100;
    var x = function (i) { return L + i * (W - L - R) / (n - 1); };
    var y = function (v) { return T + (1 - v / max) * (H - T - B); };
    while (peopleSvg.firstChild) peopleSvg.removeChild(peopleSvg.firstChild);

    [0, 25, 50, 75, 100].forEach(function (tv) {
      var gy = y(tv);
      peopleSvg.appendChild(svgEl('line', { x1: L, y1: gy, x2: W - R, y2: gy, class: 'grid-line' }));
      var t = svgEl('text', { x: L - 10, y: gy + 4, 'text-anchor': 'end', class: 'axis-text' });
      t.textContent = tv;
      peopleSvg.appendChild(t);
    });
    years.forEach(function (yr, i) {
      var t = svgEl('text', { x: x(i), y: H - 16, 'text-anchor': 'middle', class: 'axis-year' });
      t.textContent = yr;
      peopleSvg.appendChild(t);
    });

    // vertical guide (hidden until hover)
    var guide = svgEl('line', { x1: 0, y1: T, x2: 0, y2: H - B, stroke: 'var(--gold)', 'stroke-width': 1, 'stroke-dasharray': '3 4', opacity: 0 });
    peopleSvg.appendChild(guide);

    DATA.people.forEach(function (s) {
      if (peopleHidden[s.key]) return;
      var pts = s.values.map(function (v, i) { return [x(i), y(v)]; });
      var p = svgEl('path', { d: smoothPath(pts), class: 'series-line', stroke: s.color });
      peopleSvg.appendChild(p);
      pts.forEach(function (pt, i) {
        var c = svgEl('circle', { cx: pt[0], cy: pt[1], r: 3, fill: 'var(--bg)', stroke: s.color, 'stroke-width': 1.8 });
        peopleSvg.appendChild(c);
      });
      // direct label at last point
      var last = pts[pts.length - 1];
      var lab = svgEl('text', {
        x: last[0] + 10, y: last[1] + 4, fill: s.color,
        style: 'font-family:var(--sans);font-size:12px;letter-spacing:0.02em'
      });
      lab.textContent = s.name + ' ' + s.values[s.values.length - 1];
      peopleSvg.appendChild(lab);
    });

    // hover hit areas
    years.forEach(function (yr, i) {
      var hit = svgEl('rect', {
        x: x(i) - (W - L - R) / (n - 1) / 2,
        y: T,
        width: (W - L - R) / (n - 1),
        height: H - T - B,
        fill: 'transparent'
      });
      hit.addEventListener('mouseenter', function (ev) {
        guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i)); guide.setAttribute('opacity', '0.55');
        var html = '<b>' + yr + '</b>';
        DATA.people.forEach(function (s) {
          if (peopleHidden[s.key]) return;
          html += '<div class="tt-row"><i class="tt-dot" style="background:' + s.color + '"></i>' +
            s.name + ' · ' + s.values[i] + ' 次</div>';
        });
        showTip(html, ev.clientX, ev.clientY);
      });
      hit.addEventListener('mousemove', function (ev) {
        var html = '<b>' + yr + '</b>';
        DATA.people.forEach(function (s) {
          if (peopleHidden[s.key]) return;
          html += '<div class="tt-row"><i class="tt-dot" style="background:' + s.color + '"></i>' +
            s.name + ' · ' + s.values[i] + ' 次</div>';
        });
        showTip(html, ev.clientX, ev.clientY);
      });
      hit.addEventListener('mouseleave', function () {
        guide.setAttribute('opacity', '0'); hideTip();
      });
      peopleSvg.appendChild(hit);
    });
  }
  renderPeople();

  $$('#peopleLegend span').forEach(function (item) {
    item.addEventListener('click', function () {
      var key = item.getAttribute('data-key');
      peopleHidden[key] = !peopleHidden[key];
      item.classList.toggle('off', !!peopleHidden[key]);
      renderPeople();
    });
  });

  /* ============================================================
     Word frequency bars
     ============================================================ */
  var freqList = $('#freqList');
  function renderFreq() {
    if (!freqList) return;
    var max = DATA.freq[0][1];
    DATA.freq.forEach(function (pair, i) {
      var row = document.createElement('div');
      row.className = 'freq-row';
      row.innerHTML = '<span class="w">' + pair[0] + '</span>' +
        '<span class="freq-bar"><i data-w="' + Math.round(pair[1] / max * 100) + '" style="transition-delay:' + (i * 55) + 'ms"></i></span>' +
        '<span class="n">' + pair[1] + '</span>';
      freqList.appendChild(row);
    });
  }
  renderFreq();
  if (freqList && 'IntersectionObserver' in window) {
    var fo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$('.freq-bar i', freqList).forEach(function (bar) {
          bar.style.width = bar.getAttribute('data-w') + '%';
        });
        fo.unobserve(en.target);
      });
    }, { threshold: 0.25 });
    fo.observe(freqList);
  } else {
    $$('.freq-bar i').forEach(function (bar) { bar.style.width = bar.getAttribute('data-w') + '%'; });
  }

  /* ============================================================
     Social network (radial constellation)
     ============================================================ */
  var netSvg = $('#networkSvg');
  var NODES = [
    { id: 'simei', name: '四妹', count: 188, group: 'love', ring: 1, angle: -90, note: '伴侣；2027 年 4 月婚礼筹备中，倾向金鸡湖游轮。', tag: '188 次提及' },
    { id: 'muqin', name: '母亲', count: 101, group: 'family', ring: 1, angle: -30, note: '最深的爱与最痛的伤来自同一个人。', tag: '101 次提及' },
    { id: 'yan', name: '言', count: 105, group: 'past', ring: 1, angle: 30, note: '2020.10—2021.8。2021 是他最糟糕的一年。', tag: '约 105 次提及' },
    { id: 'xingjian', name: '行健', count: 54, group: 'friend', ring: 1, angle: 90, note: '高中最好的朋友；2026 年得了抑郁症。', tag: '54 次提及' },
    { id: 'zhongtai', name: '忠太', count: 56, group: 'friend', ring: 1, angle: 150, note: '交易伙伴与精神战友；一起「股 X 行动」。', tag: '56 次提及' },
    { id: 'kunlun', name: '昆仑', count: 23, group: 'friend', ring: 1, angle: 210, note: '老友、大乱斗、火锅与比赛。', tag: '23 次提及' },
    { id: 'fuqin', name: '父亲', count: 43, group: 'family', ring: 2, angle: -72, note: '少言、爱麻将、腰伤与贲门失弛缓。', tag: '43 次提及' },
    { id: 'nainai', name: '奶奶', count: 38, group: 'family', ring: 2, angle: -36, note: '童年竹床、纸扇、满天星；88 岁。', tag: '38 次提及' },
    { id: 'jiazhu', name: '家珠', count: 21, group: 'friend', ring: 2, angle: 0, note: '老家发小；春节一起走山路采风、编悬疑故事。', tag: '21 次提及' },
    { id: 'papa', name: '啪啪哲', count: 29, group: 'friend', ring: 2, angle: 36, note: '游戏搭子；2021 年连夜陪他去扬州治耳。', tag: '29 次提及' },
    { id: 'laowu', name: '老武', count: 12, group: 'friend', ring: 2, angle: 72, note: '高中同学，2025 年结婚。', tag: '12 次提及' },
    { id: 'caoyang', name: '曹阳', count: 12, group: 'friend', ring: 2, angle: 108, note: '同事；一起吃饭、捏脚、聊代码。', tag: '12 次提及' },
    { id: 'wangzong', name: '王总', count: 11, group: 'friend', ring: 2, angle: 144, note: '领导/同事；一起剪视频、聊公司与交易。', tag: '11 次提及' },
    { id: 'zixiu', name: '子修', count: 4, group: 'friend', ring: 2, angle: 180, note: '医生朋友；父亲的病先问过他。', tag: '4 次提及' },
    { id: 'dahuang', name: '大黄', count: 7, group: 'past', ring: 2, angle: 216, note: '2020.8.15 离世。', tag: '7 次提及' },
    { id: 'laohuang', name: '老黄', count: 5, group: 'past', ring: 2, angle: 252, note: '干爹；2024.7 离世。世界上另一个爱着母亲的人。', tag: '5 次提及' }
  ];
  var GROUP_COLOR = {
    love: 'var(--rose)', family: 'var(--gold)', friend: 'var(--blue)',
    past: 'var(--muted)', self: 'var(--ink)'
  };
  var RELS = [
    ['simei', 'muqin', '张力'],
    ['xingjian', 'zhongtai', ''], ['xingjian', 'kunlun', ''], ['zhongtai', 'kunlun', ''],
    ['papa', 'kunlun', ''], ['laowu', 'xingjian', ''], ['zixiu', 'fuqin', ''],
    ['jiazhu', 'muqin', '']
  ];

  function renderNetwork() {
    if (!netSvg) return;
    var cx = 460, cy = 330, R1 = 158, R2 = 282;
    while (netSvg.firstChild) netSvg.removeChild(netSvg.firstChild);
    var pos = {};
    NODES.forEach(function (n) {
      var rad = n.ring === 1 ? R1 : R2;
      var a = n.angle * Math.PI / 180;
      n.x = cx + Math.cos(a) * rad;
      n.y = cy + Math.sin(a) * rad;
      n.r = 9 + Math.sqrt(n.count) * 1.45;
      pos[n.id] = n;
    });

    // defs glow
    var defs = svgEl('defs');
    var f = svgEl('filter', { id: 'softGlow', x: '-80%', y: '-80%', width: '260%', height: '260%' });
    var gb = svgEl('feGaussianBlur', { stdDeviation: '6', result: 'b' });
    var mg = svgEl('feMerge');
    mg.appendChild(svgEl('feMergeNode', { in: 'b' })); mg.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    f.appendChild(gb); f.appendChild(mg); defs.appendChild(f);
    netSvg.appendChild(defs);

    // faint orbit rings
    [R1, R2].forEach(function (r) {
      netSvg.appendChild(svgEl('circle', {
        cx: cx, cy: cy, r: r, fill: 'none', stroke: 'var(--line)',
        'stroke-width': 1, 'stroke-dasharray': '2 7', opacity: 0.55
      }));
    });

    // relation edges (behind)
    var edgeLayer = svgEl('g');
    netSvg.appendChild(edgeLayer);
    RELS.forEach(function (rel) {
      var a = pos[rel[0]], b = pos[rel[1]];
      if (!a || !b) return;
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var dx = b.x - a.x, dy = b.y - a.y;
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / len, ny = dx / len;
      var bow = rel[2] ? 26 : 10;
      var d = 'M' + a.x + ',' + a.y + ' Q' + (mx + nx * bow) + ',' + (my + ny * bow) + ' ' + b.x + ',' + b.y;
      var p = svgEl('path', {
        d: d, class: 'net-edge rel',
        stroke: rel[2] ? 'var(--rose)' : 'var(--muted)',
        'stroke-width': rel[2] ? 1.4 : 1
      });
      edgeLayer.appendChild(p);
      if (rel[2]) {
        var t = svgEl('text', {
          x: mx + nx * bow, y: my + ny * bow - 6,
          'text-anchor': 'middle',
          style: 'font-family:var(--sans);font-size:10px;letter-spacing:0.12em;fill:var(--rose);opacity:.8'
        });
        t.textContent = rel[2];
        edgeLayer.appendChild(t);
      }
    });

    // spokes from center
    NODES.forEach(function (n) {
      var c = GROUP_COLOR[n.group];
      var dx = n.x - cx, dy = n.y - cy;
      var dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var sx = cx + dx / dist * 30, sy = cy + dy / dist * 30;
      var ex = n.x - dx / dist * (n.r + 3), ey = n.y - dy / dist * (n.r + 3);
      var line = svgEl('line', {
        x1: sx, y1: sy, x2: ex, y2: ey,
        stroke: c, 'stroke-width': (0.7 + Math.sqrt(n.count) / 8).toFixed(2),
        opacity: n.group === 'past' ? 0.28 : 0.42
      });
      if (n.group === 'past') line.setAttribute('stroke-dasharray', '3 5');
      netSvg.appendChild(line);
    });

    // center node
    var center = svgEl('g', { transform: 'translate(' + cx + ',' + cy + ')' });
    center.appendChild(svgEl('circle', { r: 46, fill: 'var(--gold)', opacity: 0.08, filter: 'url(#softGlow)' }));
    center.appendChild(svgEl('circle', { r: 30, fill: 'var(--bg)', stroke: 'var(--gold)', 'stroke-width': 1.6 }));
    var ct = svgEl('text', { x: 0, y: 7, 'text-anchor': 'middle', class: 'net-center-label' });
    ct.textContent = '柯摩';
    center.appendChild(ct);
    netSvg.appendChild(center);

    // nodes
    NODES.forEach(function (n) {
      var c = GROUP_COLOR[n.group];
      var g = svgEl('g', { transform: 'translate(' + n.x + ',' + n.y + ')', class: 'net-node' });
      g.style.color = c;
      g.appendChild(svgEl('circle', { r: n.r + 9, fill: c, opacity: 0.06 }));
      g.appendChild(svgEl('circle', {
        r: n.r, fill: 'var(--bg)', stroke: c, 'stroke-width': 1.6
      }));
      g.appendChild(svgEl('circle', { r: Math.max(2, n.r * 0.32), fill: c, opacity: 0.7 }));

      // label placement
      var dx = n.x - cx, dy = n.y - cy;
      var anchor = 'middle', lx = 0, ly = n.r + 20;
      if (Math.abs(dx) > Math.abs(dy) * 0.9) {
        if (dx > 0) { anchor = 'start'; lx = n.r + 10; ly = 5; }
        else { anchor = 'end'; lx = -(n.r + 10); ly = 5; }
      } else if (dy < 0) { ly = -(n.r + 11); }
      var t = svgEl('text', {
        x: lx, y: ly, 'text-anchor': anchor,
        class: 'net-label' + (n.count < 25 ? ' small' : '')
      });
      t.textContent = n.name;
      g.appendChild(t);

      g.addEventListener('mouseenter', function (ev) {
        g.classList.add('active');
        showTip(
          '<b>' + n.name + '</b> · ' + n.tag + '<br>' + n.note,
          ev.clientX, ev.clientY
        );
      });
      g.addEventListener('mousemove', function (ev) {
        showTip(
          '<b>' + n.name + '</b> · ' + n.tag + '<br>' + n.note,
          ev.clientX, ev.clientY
        );
      });
      g.addEventListener('mouseleave', function () {
        g.classList.remove('active');
        hideTip();
      });
      netSvg.appendChild(g);
    });
  }
  renderNetwork();

  /* ============================================================
     boot
     ============================================================ */
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  if (canvas && ctx) requestAnimationFrame(drawStars);
  window.addEventListener('scroll', hideTip, { passive: true });
})();
