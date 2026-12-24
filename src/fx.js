/* Root Access: container reader, screensaver, startup lines, trouble alert. Runs before prompt.js. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var cfg = window.rootAccess || {}, calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  var store = function (box, key, val) { try { if (val === undefined) return box().getItem(key); box().setItem(key, val); return true; } catch (e) { return null; } };
  var tab = function () { return window.sessionStorage; }, disk = function () { return window.localStorage; };

  /* the same container list Unraid gives its Dashboard: name, running, update waiting, autostart, web page, shell */
  var kept = null, when = 0, busy = null;
  var args = function (code) {
    var got = [], re = /'((?:[^'\\]|\\.)*)'|(true|false|-?\d+)(?=\s*[,)])/g, m;
    re.lastIndex = code.indexOf('(') + 1;
    while ((m = re.exec(code))) got.push(m[1] !== undefined ? m[1].replace(/\\(.)/g, '$1') : m[2]);
    return got;
  };
  cfg.read = function (age) {
    if (kept && Date.now() - when < (age || 20000)) return Promise.resolve(kept);
    if (busy) return busy;
    busy = fetch('/webGui/include/DashboardApps.php', {method: 'POST', credentials: 'same-origin', body: new URLSearchParams({docker: '1', csrf_token: window.csrf_token || ''})}).then(function (r) {
      if (!r.ok || r.redirected) throw new Error('no list');
      return r.text();
    }).then(function (t) {
      var doc = new DOMParser().parseFromString('<table>' + t.split('\0')[0] + '</table>', 'text/html');
      kept = Array.prototype.map.call(doc.querySelectorAll('span.hand[onclick^="addDockerContainerContext"]'), function (h) {
        var a = args(h.getAttribute('onclick'));
        return {name: a[0], up: a[3] === '1', fresh: a[5] === '1', auto: a[6] === 'true', url: /^https?:\/\//i.test(a[7]) ? a[7] : '', shell: a[9] || 'sh'};
      }).filter(function (b) { return b.name; }).sort(function (x, y) { return x.name.toLowerCase() < y.name.toLowerCase() ? -1 : 1; });
      when = Date.now();
      busy = null;
      return kept;
    }, function (e) { busy = null; throw e; });
    busy.catch(function () {});
    return busy;
  };
  var tally = function (l) { var up = l.filter(function (b) { return b.up; }).length; return up + ' running, ' + (l.length - up) + ' stopped'; };

  /* full-screen layer used by the screensaver, startup lines and red pill; one at a time */
  var glyphs = '0123456789ABCDEF<>/|:;+*=#$', layer = null;
  var cover = function (name, opt) {
    if (layer) layer.end();
    var box = make('div', 'ra-full ra-' + name), cv = make('canvas'), g = cv.getContext('2d'), size = 18, drops = [], timer = 0, born = Date.now(), from = null, done = false;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', opt.label);
    var fit = function () {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
      drops = [];
      for (var i = 0; i * size < cv.width; i++) drops.push(-Math.floor(Math.random() * cv.height / size));
    };
    var step = function () {
      if (document.hidden) return;
      var ink = opt.ink || cfg.ink || [cfg.colors.rain, cfg.colors.spark];
      g.fillStyle = cfg.see(cfg.colors.pit, .09);
      g.fillRect(0, 0, cv.width, cv.height);
      g.font = '17px clear-sans,monospace';
      for (var i = 0; i < drops.length; i++) {
        g.fillStyle = Math.random() > .93 ? ink[1] : ink[0];
        g.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, drops[i] * size);
        drops[i] = drops[i] * size > cv.height && Math.random() > .96 ? 0 : drops[i] + 1;
      }
    };
    if (opt.rain && !calm.matches) { box.appendChild(cv); fit(); window.addEventListener('resize', fit); timer = setInterval(step, 65 * (cfg.pace || 1)); }
    var stop = function (e) { if (Date.now() - born > 250) { if (e.type === 'keydown') { e.preventDefault(); e.stopPropagation(); } me.end(); } };
    var moved = function (e) {
      if (!from) { from = [e.clientX, e.clientY]; return; }
      if (Date.now() - born > 900 && Math.abs(e.clientX - from[0]) + Math.abs(e.clientY - from[1]) > 12) me.end();
    };
    var me = {
      box: box,
      end: function () {
        if (done) return;
        done = true;
        clearInterval(timer);
        window.removeEventListener('resize', fit);
        window.removeEventListener('keydown', stop, true);
        box.remove();
        if (layer === me) layer = null;
        if (opt.after) opt.after();
      }
    };
    window.addEventListener('keydown', stop, true);
    ['mousedown', 'touchstart', 'wheel'].forEach(function (n) { box.addEventListener(n, stop, {passive: true}); });
    if (opt.move) box.addEventListener('mousemove', moved);
    document.body.appendChild(box);
    layer = me;
    return me;
  };

  /* screensaver */
  var trouble = '', cool = 0, refresh = null;
  cfg.saver = function () {
    var clock = make('div', 'ra-clock'), day = make('div', 'ra-day'), info = make('div', 'ra-info'), mid = make('div', 'ra-mid'), tick = 0, slow = 0;
    var s = cover('saver', {label: 'Screensaver. Press any key to go back.', rain: true, move: true, after: function () { clearInterval(tick); clearInterval(slow); refresh = null; if (!document.documentElement.classList.contains('ra-red')) trouble = ''; idle = Date.now(); }});
    /* with less motion there is no rain, so never leave the screen empty */
    var show = calm.matches && cfg.show === 'rain' ? 'both' : cfg.show || 'both', status = show === 'both' || show === 'status';
    clock.hidden = day.hidden = show === 'rain' || show === 'status';
    if (show === 'status') mid.classList.add('ra-only');
    [clock, day, info].forEach(function (e) { mid.appendChild(e); });
    s.box.appendChild(mid);
    var time = function () {
      var d = new Date(), t = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'});
      if (clock.textContent === t) return;
      clock.textContent = t;
      day.textContent = d.toLocaleDateString([], {weekday: 'long', month: 'long', day: 'numeric'});
      /* drift a little every minute so nothing burns into the screen */
      mid.style.transform = 'translate(calc(-50% + ' + Math.round(Math.random() * 120 - 60) + 'px), calc(-50% + ' + Math.round(Math.random() * 100 - 50) + 'px))';
    };
    var facts = function () {
      var bar = document.getElementById('statusbar'), arr = bar ? bar.textContent.trim().split('\n')[0].slice(0, 60) : '';
      var put = function (parts) {
        info.textContent = parts.filter(Boolean).join('  //  ');
        info.hidden = !info.textContent;
        mid.hidden = clock.hidden && info.hidden;
      };
      put([trouble]);
      if (status) cfg.read(60000).then(function (l) { put([trouble, tally(l), arr]); }, function () { put([trouble, arr]); });
    };
    time();
    facts();
    refresh = facts;
    tick = setInterval(time, 1000);
    slow = setInterval(facts, 60000);
  };
  var idle = Date.now();
  ['mousemove', 'mousedown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (n) { window.addEventListener(n, function () { idle = Date.now(); }, {passive: true, capture: true}); });
  var seenOn = function (sel) { return Array.prototype.some.call(document.querySelectorAll(sel), function (e) { var c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0; }); };
  /* never cover typing, an update window, a dialog or the prompt */
  var occupied = function () {
    var a = document.activeElement;
    return document.hidden || !!layer || (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName) && !/^(button|submit|reset|checkbox|radio)$/.test(a.type))) || seenOn('.sweet-alert,.ui-dialog,#sb-container,.sweet-overlay') || !!document.querySelector('#ra-prompt:not([hidden])');
  };
  if (cfg.idle > 0) setInterval(function () {
    if (occupied()) { idle = Math.max(idle, Date.now() - cfg.idle * 60000 + 30000); return; }
    if (Date.now() - idle > cfg.idle * 60000) cfg.saver();
  }, 5000);

  /* startup lines, once a day */
  cfg.bootUp = function () {
    var text = make('div', 'ra-boot-text'), f = cfg.facts || {}, at = 0, timer = 0;
    var s = cover('boot', {label: 'Startup. Press any key to skip.', after: function () { clearTimeout(timer); }});
    s.box.appendChild(text);
    s.box.appendChild(make('div', 'ra-skip', 'press any key to skip'));
    var lines = [['connecting to ' + cfg.host, 'ok'], ['unraid ' + (f.version || ''), 'ok'], ['uptime ' + (f.uptime || 'unknown'), 'ok'], ['array ' + String(f.array || 'unknown').toLowerCase(), f.array === 'Started' ? 'ok' : '!!'], ['parity ' + (f.parity || 'unknown'), f.parityOk ? 'ok' : '!!']], list = null, waited = 0;
    cfg.read().then(function (l) { list = l; }, function () { list = []; });
    var put = function (a, cls) { var d = make('div', cls); d.appendChild(make('span', '', a[0])); if (a[1]) d.appendChild(make('b', a[1] === 'ok' ? '' : 'bad', '[ ' + a[1] + ' ]')); text.appendChild(d); };
    var next = function () {
      if (at < lines.length) { put(lines[at++]); timer = setTimeout(next, 210); return; }
      if (at === lines.length) {
        if (!list && waited < 2000) { waited += 100; timer = setTimeout(next, 100); return; }
        at++;
        if (list && list.length) put(['containers ' + tally(list), 'ok']);
        timer = setTimeout(next, 320);
        return;
      }
      put(['ACCESS GRANTED'], 'ra-granted');
      timer = setTimeout(s.end, 950);
    };
    next();
  };
  var today = new Date().toDateString(), each = cfg.boot === 'tab', where = each ? tab : disk, mark = each ? 'yes' : today;
  if (cfg.boot !== 'no' && !calm.matches && !document.hidden && store(where, 'ra-boot') !== mark && store(where, 'ra-boot', mark)) cfg.bootUp();

  /* trouble: header goes red for as long as the settings say when an autostart container goes down or the Dashboard finds a new problem */
  var usual = cfg.ink ? cfg.ink.slice() : null;
  var quiet = function () {
    var line = document.querySelector('#ra-word .ra-ps1');
    clearTimeout(cool);
    cool = 0;
    try { sessionStorage.removeItem('ra-red'); } catch (e) {}
    if (cfg.ink && usual) { cfg.ink[0] = usual[0]; cfg.ink[1] = usual[1]; cfg.pit = cfg.see(cfg.colors.pit, .14); }
    document.documentElement.classList.remove('ra-red', 'ra-held');
    if (line) line.removeAttribute('data-say');
    /* the screensaver keeps the message up until someone comes back */
    if (!refresh) trouble = '';
  };
  /* ends is when to stop; 0 means wait for a click on the header */
  cfg.alarm = function (what, ends) {
    what = String(what);
    if (what.length > 80) what = what.slice(0, 78).trim() + '\u2026';
    var root = document.documentElement, line = document.querySelector('#ra-word .ra-ps1');
    if (cfg.ink) {
      cfg.ink[0] = cfg.loud ? '#ffb3ba' : '#ff4d5e';
      cfg.ink[1] = cfg.loud ? '#ffffff' : '#ffd7db';
      /* where the rain is red already, the whole header fills with red instead */
      if (cfg.loud) cfg.pit = cfg.see('#4a0713', .2);
    }
    if (ends === undefined) ends = cfg.hold ? Date.now() + cfg.hold * 1000 : 0;
    /* kept for this tab, so moving to another page does not lose it */
    store(tab, 'ra-red', JSON.stringify({what: what, ends: ends}));
    trouble = what;
    if (refresh) refresh();
    root.classList.add('ra-red');
    root.classList.toggle('ra-held', !ends);
    if (line) line.setAttribute('data-say', what + (ends ? '' : '  [click to clear]'));
    clearTimeout(cool);
    cool = ends ? setTimeout(quiet, Math.max(0, ends - Date.now())) : 0;
  };
  /* a click on the header clears it when it is set to stay; the prompt does not open on that click */
  var head = document.getElementById('header');
  if (head) head.addEventListener('click', function (e) {
    if (!document.documentElement.classList.contains('ra-held')) return;
    quiet();
    if (e.target.closest('#ra-word')) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  try {
    var left = JSON.parse(store(tab, 'ra-red') || 'null');
    if (left && (!left.ends || left.ends > Date.now())) cfg.alarm(left.what, left.ends);
  } catch (e) {}
  cfg.news = function (items) {
    var now = items.map(function (i) { return i[1].replace(/\d+/g, '#'); }), old = store(tab, 'ra-known');
    store(tab, 'ra-known', JSON.stringify(now));
    if (!cfg.red || !cfg.redDash || old === null) return;
    try { old = JSON.parse(old); } catch (e) { return; }
    /* stopped containers are covered by the check below */
    items.forEach(function (i, n) { if (old.indexOf(now[n]) < 0 && !/ is stopped$/.test(i[1])) cfg.alarm(i[1]); });
  };
  var check = function () {
    if (document.hidden) return;
    cfg.read(60000).then(function (l) {
      var up = l.filter(function (b) { return b.up && b.auto; }).map(function (b) { return b.name; }), was = null;
      try { was = JSON.parse(store(tab, 'ra-up') || 'null'); } catch (e) {}
      store(tab, 'ra-up', JSON.stringify({t: Date.now(), up: up}));
      if (!was || Date.now() - was.t > 900000) return;
      var gone = l.filter(function (b) { return !b.up && was.up.indexOf(b.name) >= 0; });
      if (gone.length) cfg.alarm(gone.length === 1 ? gone[0].name + ' went down' : gone.length + ' containers went down');
    }, function () {});
  };
  /* Unraid's own unread notifications: a new one at alert level (or warning, if set) turns the header red. Only reads the list, never clears it. */
  var plain = function (t) { return (new DOMParser().parseFromString(String(t || ''), 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); };
  var asking = false, known = cfg.redNote === 'warning' ? 'ra-warnings' : 'ra-alerts';
  var notes = function () {
    if (document.hidden || asking) return;
    asking = true;
    fetch('/webGui/include/Notify.php', {method: 'POST', credentials: 'same-origin', body: new URLSearchParams({cmd: 'get', csrf_token: window.csrf_token || ''})}).then(function (r) {
      if (!r.ok || r.redirected) throw new Error('no list');
      return r.json();
    }).then(function (l) {
      if (!Array.isArray(l)) return;
      var bad = l.filter(function (n) { return n && n.file && (n.importance === 'alert' || (cfg.redNote === 'warning' && n.importance === 'warning')); }), old = null;
      try { old = JSON.parse(store(disk, known) || 'null'); } catch (e) {}
      store(disk, known, JSON.stringify(bad.map(function (n) { return n.file; })));
      if (!Array.isArray(old)) return;
      var fresh = bad.filter(function (n) { return old.indexOf(n.file) < 0; });
      if (!fresh.length) return;
      var last = fresh[fresh.length - 1];
      cfg.alarm(fresh.length > 1 ? fresh.length + (cfg.redNote === 'warning' ? ' new warnings' : ' new alerts') : plain(last.subject) || plain(last.description) || plain(last.event) || 'new notification');
    }).catch(function () {}).then(function () { asking = false; });
  };
  if (cfg.red && cfg.redDown) { setTimeout(check, 4000); setInterval(check, 120000); }
  if (cfg.red && cfg.redNote !== 'no') {
    setTimeout(notes, 5000);
    setInterval(notes, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) notes(); });
  }

  /* hidden extras, used by the prompt */
  cfg.redPill = function () {
    var words = make('div', 'ra-mid ra-pill'), at = 0, timer = 0;
    var s = cover('saver', {label: 'Red pill. Press any key to go back.', rain: true, ink: ['#ff4d5e', '#ffd7db'], after: function () { clearTimeout(timer); }});
    s.box.appendChild(words);
    cfg.read().catch(function () { return []; }).then(function (l) {
      var say = ['No going back now.', l.length ? 'You run ' + l.length + ' containers at home. On purpose.' : 'You run a data center at home. On purpose.', 'It was never about saving money on streaming.', 'Press any key to pretend this is normal.'];
      var next = function () { words.textContent = say[at++]; if (at < say.length) timer = setTimeout(next, 3000); };
      next();
    });
  };
  cfg.bluePill = function () {
    var css = document.querySelector('link[href*="root.access/theme.css"]'), hide = ['ra-rain', 'ra-word', 'ra-need', 'ra-prompt'].map(function (i) { return document.getElementById(i); }).filter(Boolean);
    if (!css) return;
    hide.forEach(function (e) { e.style.visibility = 'hidden'; });
    css.disabled = true;
    setTimeout(function () { css.disabled = false; hide.forEach(function (e) { e.style.visibility = ''; }); }, 8000);
  };
});
