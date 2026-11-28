// 鵜島 Discover USHIMA — 共通スクリプト（2026-11-28 改修2）
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  // ヘッダー：写真の上では透明、スクロールしたら白に（ヘッダー自体は常に表示）
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (!header) return;
    var limit = document.body.classList.contains('over') ? 80 : 0;
    header.classList.toggle('solid', window.scrollY > limit);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // スマホのメニュー
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('gnav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      header.classList.toggle('solid', open || window.scrollY > 0);
      document.body.style.overflow = open ? 'hidden' : '';
    });
  }

  // ふわっと表示
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('on'); });
  }

  // 写真アーカイブの絞り込み
  var filters = document.querySelectorAll('.filters button');
  var pics = document.querySelectorAll('.gallery [data-cat]');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      pics.forEach(function (p) { p.hidden = !(cat === 'all' || p.getAttribute('data-cat') === cat); });
    });
  });
})();

// ---------- 次の船（令和8年10月1日改正の時刻表） ----------
(function () {
  // [尾浦発, 鵜島着, 鵜島発(宮窪行), 宮窪着, 宮窪発, 鵜島着, 鵜島発(尾浦行), 尾浦着]
  var TT = [
    ['07:00','07:10','07:12','07:17','07:25','07:30','07:32','07:42'],
    ['09:20','09:30','09:32','09:37','09:45','09:50','09:52','10:02'],
    ['12:30','12:40','12:42','12:47','12:55','13:00','13:02','13:12'],
    ['13:25','13:35','13:37','13:42','13:55','14:00','14:02','14:12'],
    ['15:45','15:55','15:57','16:02','16:10','16:15','16:17','16:27'],
    ['17:30','17:40','17:42','17:47','17:55','18:00','18:02','18:12']
  ];
  function jstNow() {
    var p = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    return { m: +o.month, d: +o.day, min: (+o.hour % 24) * 60 + (+o.minute) };
  }
  function toMin(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function first(col, now, skipFirst) {
    for (var i = 0; i < TT.length; i++) {
      if (i === 0 && skipFirst) continue;
      if (toMin(TT[i][col]) >= now) return TT[i][col];
    }
    return null;
  }
  var n = jstNow();
  var skip = n.m === 1 && n.d <= 3;
  var miya = first(4, n.min, skip), oura = first(0, n.min, skip);
  var text;
  if (miya || oura) {
    text = '<span class="nb">次に鵜島へ向かう船</span>　' + (miya ? '<span class="nb">宮窪港 ' + miya + '発</span>' : '') + (miya && oura ? '　' : '') + (oura ? '<span class="nb">尾浦港 ' + oura + '発</span>' : '');
  } else {
    var nm = n.m, nd = n.d + 1;
    var tomorrowSkip = (nm === 12 && nd === 32) || (nm === 1 && nd <= 3);
    text = 'きょうの船は終わりました。あすの始発は宮窪港 ' + TT[tomorrowSkip ? 1 : 0][4] + '発';
  }
  document.querySelectorAll('[data-next-ship]').forEach(function (el) { el.innerHTML = text; });
  var back = first(2, n.min, skip);
  document.querySelectorAll('[data-next-ship-box]').forEach(function (el) {
    el.textContent = back ? '鵜島発の次の宮窪行き ' + back + '発' : 'きょうの鵜島発の船は終わりました';
    el.hidden = false;
  });
})();

// ---------- ヒーローの写真を切り替える ----------
(function () {
  var box = document.querySelector('[data-slides]');
  if (!box) return;
  var slides = box.querySelectorAll('.slide');
  if (slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.addEventListener('load', function () {
    slides.forEach(function (s) { var im = s.querySelector('img[data-src]'); if (im) { im.src = im.dataset.src; im.removeAttribute('data-src'); } });
  });
  var i = 0;
  setInterval(function () {
    if (document.hidden) return;
    slides[i].classList.remove('on');
    i = (i + 1) % slides.length;
    slides[i].classList.add('on');
  }, 7000);
})();

// ---------- 帯の写真をゆっくり動かす ----------
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var items = [].slice.call(document.querySelectorAll('.parallax .photo img'));
  if (!items.length) return;
  items.forEach(function (im) { im.style.transform = 'scale(1.12)'; });
  var ticking = false;
  function run() {
    var h = innerHeight;
    items.forEach(function (im) {
      var r = im.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      var p = (r.top + r.height / 2 - h / 2) / h; // -1..1
      im.style.transform = 'translateY(' + (p * -6).toFixed(2) + '%) scale(1.12)';
    });
    ticking = false;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
  run();
})();

// ---------- きょうの潮（いつ、どれくらい速いか、何時に行くか） ----------
(function () {
  var box = document.querySelector('[data-tide]');
  if (!box) return;
  var $ = function (k) { return box.querySelector('[data-tide-' + k + ']'); };
  var input = $('day');
  function jstDate() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  function jstMinutes() { var p = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':'); return (+p[0] % 24) * 60 + (+p[1]); }
  function toMin(t) { var a = t.split(':'); return +a[0] * 60 + +a[1]; }
  function hm(m) { m = Math.round(m / 10) * 10; var h = Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; }
  var today = jstDate();
  input.value = today;
  input.addEventListener('change', function () { load(input.value || today); });

  function load(day) {
    var a = day.split('-');
    $('msg').hidden = true;
    fetch('https://tide736.net/api/get_tide.php?pc=' + box.dataset.pc + '&hc=' + box.dataset.hc + '&yr=' + a[0] + '&mn=' + (+a[1]) + '&dy=' + (+a[2]) + '&rg=day')
      .then(function (r) { return r.json(); })
      .then(function (j) { var c = j.tide.chart[day]; if (!c) throw 0; render(c, day === today, a); })
      .catch(function () { $('msg').hidden = false; $('lead').textContent = ''; $('times').innerHTML = ''; });
  }

  function render(c, isToday, a) {
    var pts = c.tide.map(function (p) { return { t: toMin(p.time), h: p.cm }; });
    var hs = pts.map(function (p) { return p.h; });
    var range = Math.max.apply(null, hs) - Math.min.apply(null, hs);
    // 潮位の変わる速さ＝流れの強さの目安（その日の最大を1とする）
    var rate = pts.map(function (p, i) { var x = pts[Math.max(0, i - 1)], y = pts[Math.min(pts.length - 1, i + 1)]; return Math.abs((y.h - x.h) / ((y.t - x.t) || 1)); });
    var mx = Math.max.apply(null, rate) || 1;
    var s = rate.map(function (r) { return r / mx; });
    // 速い時間帯（日中 6〜18時を優先して表示）
    var wins = [], cur = null;
    pts.forEach(function (p, i) { var f = s[i] >= 0.75; if (f && !cur) cur = [p.t, p.t]; else if (f) cur[1] = p.t; else if (cur) { wins.push(cur); cur = null; } });
    if (cur) wins.push(cur);
    var day = wins.filter(function (w) { return w[1] >= 6 * 60 && w[0] <= 18 * 60; });
    var show = day.length ? day : wins;
    // 大きさ：干満差から（今治港で300cm前後なら大潮並み）
    var t = c.moon.title || '';
    var label = (isToday ? 'きょう' : (+a[1]) + '月' + (+a[2]) + '日') + (t ? 'は' + t + '。' : '。');
    $('lead').innerHTML = label + '<br>今治港の潮位から見た、潮が速くなる時間の目安は <em>' + show.map(function (w) { return hm(w[0]) + '〜' + hm(w[1]); }).join('</em> と <em>') + '</em> ごろです。';
    var dl = $('times');
    dl.innerHTML = '<div><dt>満潮</dt><dd>' + c.flood.map(function (f) { return f.time; }).join('　') + '</dd></div>' +
      '<div><dt>干潮</dt><dd>' + c.edd.map(function (f) { return f.time; }).join('　') + '</dd></div>';

  }
  load(today);
})();

/* 写真一覧：クリックで拡大 */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-zoom]'));
  if (!items.length) return;
  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', '写真の拡大表示');
  box.hidden = true;
  box.innerHTML = '<button type="button" class="lb-close" aria-label="閉じる">×</button>' +
    '<button type="button" class="lb-prev" aria-label="前の写真">‹</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="次の写真">›</button>';
  document.body.appendChild(box);
  var im = box.querySelector('img'), cap = box.querySelector('figcaption'), cur = 0, last = null;
  function visible() { return items.filter(function (f) { return !f.hidden; }); }
  function show(f) {
    var src = f.querySelector('img');
    im.src = src.currentSrc || src.src; im.alt = src.alt;
    cap.textContent = f.querySelector('figcaption') ? f.querySelector('figcaption').textContent : '';
    cur = visible().indexOf(f);
  }
  function open(f) { last = f; show(f); box.hidden = false; document.body.style.overflow = 'hidden'; box.querySelector('.lb-close').focus(); }
  function close() { box.hidden = true; im.src = ''; document.body.style.overflow = ''; if (last) last.focus(); }
  function step(d) { var v = visible(); if (!v.length) return; cur = (cur + d + v.length) % v.length; show(v[cur]); }
  items.forEach(function (f) {
    f.addEventListener('click', function () { open(f); });
    f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(f); } });
  });
  box.querySelector('.lb-close').addEventListener('click', close);
  box.querySelector('.lb-prev').addEventListener('click', function () { step(-1); });
  box.querySelector('.lb-next').addEventListener('click', function () { step(1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });
  var sx = null;
  box.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
})();
