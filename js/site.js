(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, top = document.querySelector('.top'), $ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  // addresses from the old one-page site still land in the right place
  var old = { 'lead-router': 'projects', 'credential-leak-scanner': 'projects', kitchensense: 'projects', canary: 'projects', 'phishing-risk-analyzer': 'projects', experience: 'about', credentials: 'about' }, tag = location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(old, tag) && !document.getElementById(tag)) { location.replace(old[tag] + '.html#' + tag); return; }
  if (tag === 'work' || tag === 'about') { location.replace((tag === 'work' ? 'projects' : 'about') + '.html'); return; }
  // header hides going down, returns going up
  var was = 0, nav = document.querySelector('.nav'), menu = document.querySelector('.menu');
  function head() { var y = scrollY; top.classList.toggle('solid', y > 40); if (Math.abs(y - was) > 6) { top.classList.toggle('away', y > was && y > 300); was = y; } }
  addEventListener('scroll', head, { passive: true }); head(); top.addEventListener('focusin', function () { top.classList.remove('away'); });
  function shut(o) { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); document.documentElement.style.overflow = o ? 'hidden' : ''; }
  menu.addEventListener('click', function () { shut(!nav.classList.contains('open')); }); nav.addEventListener('click', function (e) { if (e.target.closest('a')) shut(false); }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(false); menu.focus(); } });
  // the statement lights up word by word
  var say = document.querySelector('.say p');
  if (say && !calm) {
    (function split(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 1) return split(c); var f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(function (w) { if (!w.trim()) return f.append(w); var s = document.createElement('s'); s.textContent = w; f.append(s); }); c.replaceWith(f); }); })(say);
    var ws = [].slice.call(say.querySelectorAll('s')), box = say.parentNode;
    var lit = function () { var small = innerWidth <= 820, b = (small ? say : box).getBoundingClientRect(), p = small ? (innerHeight * .85 - b.top) / (b.height + innerHeight * .3) : (innerHeight * .62 - b.top) / (b.height * .5); ws.forEach(function (w, i) { w.classList.toggle('on', p > i / ws.length); }); };
    addEventListener('scroll', lit, { passive: true }); addEventListener('resize', lit); lit();
  }
  // numbers roll up the first time they are seen
  if (!calm && window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; io.unobserve(e.target); var b = e.target, to = +b.dataset.n, t0 = performance.now(); (function tick(t) { var p = Math.min(1, Math.max(0, (t - t0) / 1300)); b.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(tick); })(t0); }); }, { threshold: .5 }); $('[data-n]').forEach(function (b) { io.observe(b); }); }
  // drag the row of projects
  $('.rail').forEach(function (r) { var x = null, s = 0, moved = 0; r.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') { x = e.clientX; s = r.scrollLeft; moved = 0; } }); addEventListener('pointermove', function (e) { if (x === null) return; moved = Math.abs(e.clientX - x); if (moved > 5) r.classList.add('held'); r.scrollLeft = s - (e.clientX - x); }); addEventListener('pointerup', function () { x = null; setTimeout(function () { r.classList.remove('held'); }, 30); }); r.addEventListener('dragstart', function (e) { e.preventDefault(); }); });
  // work page: the picture follows the project you're reading
  var jobs = $('.job'), pics = $('.show img'), swap;
  if (pics.length) { var cur = 0; swap = function () { if (innerWidth <= 820) return; var n = Math.max(0, jobs.findIndex(function (j) { return !j.hidden; })); jobs.forEach(function (j, i) { if (!j.hidden && j.getBoundingClientRect().top < innerHeight * .5) n = i; }); if (n === cur && pics[n].classList.contains('on')) return; pics.forEach(function (p, i) { p.classList.toggle('was', i === cur && i !== n); p.classList.toggle('on', i === n); }); $('.show nav a').forEach(function (l, i) { l.classList.toggle('on', i === n); }); cur = n; }; addEventListener('scroll', swap, { passive: true }); swap(); }
  // show one kind of project
  $('.filter button').forEach(function (b, i, all) { b.addEventListener('click', function () { all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); jobs.forEach(function (j, k) { var off = !!b.dataset.show && j.dataset.kind !== b.dataset.show; j.hidden = off; $('.show nav a')[k].hidden = off; }); if (swap) swap(); }); });
  // light or dark
  var root = document.documentElement, theme = document.querySelector('.theme'), bar = document.querySelector('meta[name=theme-color]');
  var paintTheme = function () { var l = root.dataset.theme === 'light'; theme.setAttribute('aria-label', l ? 'Switch to dark mode' : 'Switch to light mode'); bar.content = l ? '#fdf6ee' : '#1b0308'; };
  theme.addEventListener('click', function () { if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light'; try { localStorage.setItem('theme', root.dataset.theme || 'dark'); } catch (e) { /* storage blocked: lasts for this page only */ } paintTheme(); }); paintTheme();
  // copy email
  $('.copy-mail').forEach(function (b) { b.addEventListener('click', function () { var a = b.dataset.mail, t = document.querySelector('.toast'), say = function (m) { t.textContent = m; t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 2200); }; if (navigator.clipboard) navigator.clipboard.writeText(a).then(function () { say('Email copied'); }, function () { say(a); }); else say(a); }); });
  // name a lock part, get what it does
  var info = document.querySelector('.partinfo'); $('[data-info]').forEach(function (b, i, all) { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', function () { all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); info.textContent = b.dataset.info; }); });
  // lead routing: score the lead, then give it to the rep with the lightest load
  var repsEl = document.getElementById('reps');
  if (repsEl) {
    var names = ['Maya', 'Jordan', 'Luis', 'Priya'], CAP = 8, load, out = document.getElementById('routeOut'), qs = $('[data-q]');
    var paint = function (hit) { repsEl.replaceChildren.apply(repsEl, names.map(function (n, i) { var li = document.createElement('li'), a = document.createElement('b'), bar = document.createElement('i'), c = document.createElement('span'); a.textContent = n; for (var k = 0; k < CAP; k++) { var u = document.createElement('u'); if (k < load[i]) u.className = 'f'; bar.append(u); } c.textContent = load[i] + ' of ' + CAP; if (i === hit) li.className = 'hit'; li.append(a, bar, c); return li; })); };
    var tell = function (head, text) { var h = document.createElement('strong'); h.textContent = head; out.replaceChildren(h, text); };
    var level = function (n) { return n >= 85 ? 'Critical' : n >= 65 ? 'High' : n >= 40 ? 'Medium' : 'Low'; };
    var give = function () { var i = load.indexOf(Math.min.apply(null, load)); if (load[i] >= CAP) return -1; load[i]++; return i; };
    var start = function () { load = [3, 1, 4, 2]; paint(-1); tell('Ready', 'Each rep can hold 8 open leads. New leads go to whoever has the fewest.'); };
    qs.forEach(function (q) { q.addEventListener('click', function (e) { var b = e.target.closest('.vtog'); if (b) [].forEach.call(q.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }); });
    document.getElementById('routeGo').addEventListener('click', function () { var on = qs.map(function (q) { return q.querySelector('[aria-pressed=true]'); }), n = on.reduce(function (a, b) { return a + +b.dataset.v; }, 0), why = on.map(function (b) { return b.dataset.why; }).join(', '), i = give(); paint(i);
      tell(level(n) + ', ' + n + '/100', i < 0 ? 'Every rep is full, so this lead waits in the queue. Scored on: ' + why + '.' : 'Assigned to ' + names[i] + ', who had the fewest open leads. Scored on: ' + why + '.'); });
    document.getElementById('routeTen').addEventListener('click', function () { var got = {}, wait = 0, last = -1; for (var k = 0; k < 10; k++) { var n = qs.reduce(function (a, q) { var c = q.children; return a + +c[Math.floor(Math.random() * c.length)].dataset.v; }, 0); got[level(n)] = (got[level(n)] || 0) + 1; var i = give(); if (i < 0) wait++; else last = i; } paint(last);
      tell('10 leads sorted', ['Critical', 'High', 'Medium', 'Low'].filter(function (l) { return got[l]; }).map(function (l) { return got[l] + ' ' + l.toLowerCase(); }).join(', ') + '. ' + (wait ? wait + ' waiting because every rep is full.' : 'All assigned, with the work spread evenly.')); });
    document.getElementById('routeReset').addEventListener('click', start); start();
  }
  // pick the lock: a stack is set when the gap between its two pins sits on the shear line
  var pins = $('.pin');
  if (pins.length) {
    var st = document.querySelector('.status'), host = document.querySelector('[data-lock=pick]'), need = [3, 1, 4, 2, 3], at, STEP = 14;
    var draw = function (say) { var n = 0; pins.forEach(function (p, i) { var ok = at[i] === need[i], up = at[i] * STEP, gap = need[i] * STEP; n += ok; p.classList.toggle('set', ok); p.setAttribute('aria-label', 'Pin ' + (i + 1) + ', height ' + at[i] + ' of 5, ' + (ok ? 'set' : 'not set')); var k = p.children; k[0].style.transform = 'scaleY(' + (98 + gap - up - 21) / 100 + ')'; k[1].style.transform = 'translateY(' + (gap - up - 21) + 'px)'; k[2].style.transform = 'translateY(' + (gap - up - 21) + 'px)'; k[2].style.height = 112 - gap + 'px'; });
      host.dataset.open = n === 5 ? '1' : '0'; if (say) st.textContent = n === 5 ? 'It\u2019s open. All five gaps line up, so the plug can turn.' : n + ' of 5 pins set.'; };
    var reset = function (say) { at = [0, 0, 0, 0, 0]; draw(say); };
    pins.forEach(function (p, i) { p.addEventListener('click', function () { at[i] = (at[i] + 1) % 6; draw(true); }); p.addEventListener('keydown', function (e) { var d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); at[i] = Math.max(0, Math.min(5, at[i] + d)); draw(true); } }); });
    document.getElementById('pinReset').addEventListener('click', function () { reset(true); }); document.getElementById('pinShow').addEventListener('click', function () { need.forEach(function (v, i) { setTimeout(function () { at[i] = v; draw(true); }, calm ? 0 : i * 260); }); }); reset(false);
  }
})();
