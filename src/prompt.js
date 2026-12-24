/* Root Access: the header prompt. It opens pages, web UIs, logs and consoles, and shows what is on the server. It never starts, stops or changes anything. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var cfg = window.rootAccess || {};
  if (!cfg.prompt) return;
  var make = function (tag, id, text) { var e = document.createElement(tag); if (id) e.id = id; if (text) e.textContent = text; return e; };

  var panel = make('div', 'ra-prompt'), row = make('div', 'ra-line'), ps1 = make('label', '', 'root@' + cfg.host + ':~#'), input = make('input', 'ra-in'), out = make('div', 'ra-out'), list = make('div', 'ra-list');
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Prompt');
  ps1.htmlFor = 'ra-in';
  input.type = 'text';
  ['autocomplete', 'autocapitalize', 'autocorrect'].forEach(function (a) { input.setAttribute(a, 'off'); });
  input.spellcheck = false;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-controls', 'ra-list');
  input.setAttribute('aria-expanded', 'true');
  list.setAttribute('role', 'listbox');
  out.setAttribute('aria-live', 'polite');
  row.appendChild(ps1);
  row.appendChild(input);
  [row, list, out].forEach(function (e) { panel.appendChild(e); });
  document.body.appendChild(panel);

  /* what it knows: the menu's own pages, and containers from the list Unraid gives its Dashboard */
  var pages = [], seen = {};
  var page = function (name, href, more) { var k = name.toLowerCase(); if (!name || seen[k]) return; seen[k] = 1; pages.push({name: k, href: href, more: more || 'page'}); };
  document.querySelectorAll('#menu .nav-item:not(.util) a[href^="/"]').forEach(function (a) { page(a.textContent.trim(), a.getAttribute('href')); });
  [['docker settings', '/Settings/DockerSettings'], ['network settings', '/Settings/NetworkSettings'], ['disk settings', '/Settings/DiskSettings'], ['display settings', '/Settings/DisplaySettings'], ['user scripts', '/Settings/Userscripts'], ['theme settings', '/Settings/RootAccessSettings'], ['syslog', '/Tools/Syslog'], ['diagnostics', '/Tools/Diagnostics']].forEach(function (p) { page(p[0], p[1], 'settings and tools'); });

  var boxes = null, loading = false, failed = false;
  var load = function () {
    if (loading) return;
    loading = true;
    failed = false;
    cfg.read().then(function (l) { boxes = l; }, function () { failed = !boxes; }).then(function () { loading = false; if (!panel.hidden && !at) draw(); });
  };

  var say = function (lines) {
    out.textContent = '';
    lines.forEach(function (l) {
      var d = make('div');
      if (Array.isArray(l)) { d.appendChild(make('b', '', l[0])); d.appendChild(document.createTextNode(l[1])); } else d.textContent = l;
      out.appendChild(d);
    });
  };
  var rank = function (all, q) {
    if (!q) return all.slice();
    return all.map(function (x) {
      var n = x.name.toLowerCase(), i = n.indexOf(q);
      /* apps you open come before the helpers around them (exporters, and anything without a web page) */
      return {x: x, s: n === q ? 0 : i < 0 ? 9 : (i ? 3 : 1) + (/export/.test(n) || x.url === '' ? 1 : 0)};
    }).filter(function (r) { return r.s < 9; }).sort(function (a, b) { return a.s - b.s; }).map(function (r) { return r.x; });
  };

  var close = function (back) { input.blur(); panel.hidden = true; if (back && opener) opener.focus(); };
  var web = function (b) {
    if (!b.up) return say([b.name + ' is stopped.', 'Type "logs ' + b.name + '" to see why, or "docker" to start it.']);
    if (!b.url) return say([b.name + ' has no web page.', 'Try "logs ' + b.name + '" or "sh ' + b.name + '".']);
    window.open(b.url, '_blank', 'noopener');
    close();
  };
  var logs = function (b) { window.openTerminal('docker', b.name, '.log'); close(); };
  var shell = function (b) {
    if (!b.up) return say([b.name + ' is stopped, so it has no console.']);
    window.openTerminal('docker', b.name, b.shell);
    close();
  };
  var go = function (p) { location.href = p.href; };

  /* turn what is typed into a list of things Enter can do */
  var verbs = {open: ['web page', web], logs: ['logs', logs], log: ['logs', logs], sh: ['console', shell], console: ['console', shell]};
  var find = function () {
    var q = input.value.trim().toLowerCase().replace(/\s+/g, ' '), w = q.split(' '), v = verbs[w[0]], made = [];
    var add = function (b, how) { made.push({label: b.name, note: (b.up ? '' : 'stopped, ') + (how[1] === web && !b.url ? 'no web page' : how[0]), up: b.up, run: function () { how[1](b); }, fill: (v ? w[0] + ' ' : '') + b.name}); };
    if (v && (w.length > 1 || /\s$/.test(input.value))) {
      rank(boxes || [], w.slice(1).join(' ')).forEach(function (b) { add(b, v); });
    } else if (w[0] === 'cd') {
      rank(pages, w.slice(1).join(' ').replace(/^\//, '')).forEach(function (p) { made.push({label: p.name, note: p.more, run: function () { go(p); }, fill: 'cd ' + p.name}); });
    } else if (q && !Object.prototype.hasOwnProperty.call(words, w[0])) {
      rank(pages, q).forEach(function (p) { made.push({label: p.name, note: p.more, exact: p.name === q, run: function () { go(p); }, fill: p.name}); });
      var hits = rank(boxes || [], q);
      if (hits.length && !(made[0] && made[0].exact)) { var rest = made; made = []; hits.forEach(function (b) { add(b, verbs.open); }); made = made.concat(rest); } else hits.forEach(function (b) { add(b, verbs.open); });
    }
    return made;
  };
  var count = function () { var up = boxes.filter(function (b) { return b.up; }).length; return up + ' running, ' + (boxes.length - up) + ' stopped'; };
  var need = function (f) { return function (w) { if (!boxes) { say([failed ? "Couldn't read the container list. Refresh the page and try again." : 'Still reading the container list. Try again in a second.']); return; } f(w); }; };
  var names = function (l) { return l.length ? l.map(function (b) { return b.name; }).join('  ') : 'none'; };
  /* answers that come from the server; cmd.php only reads */
  var turn = 0;
  var ask = function (data, done, wait) {
    var mine = ++turn;
    say([wait || '...']);
    data.csrf_token = window.csrf_token || '';
    fetch('/plugins/root.access/cmd.php', {method: 'POST', credentials: 'same-origin', body: new URLSearchParams(data)}).then(function (r) {
      if (!r.ok || r.redirected) throw new Error('no answer');
      return r.json();
    }).then(function (d) { if (mine === turn) { if (d.error) say([d.error]); else { out.textContent = ''; done(d); } } }).catch(function () { if (mine === turn) say(["The server didn't answer. Refresh the page and try again."]); });
  };
  var size = function (n) { var u = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'], i = 0; while (n >= 1000 && i < 5) { n /= 1000; i++; } return (i && n < 100 ? n.toFixed(1) : Math.round(n)) + ' ' + u[i]; };
  var line2 = function (cells, cls) { var d = make('div'); d.className = 'ra-row' + (cls ? ' ' + cls : ''); cells.forEach(function (c, i) { d.appendChild(make(i ? 'span' : 'b', '', c)); }); out.appendChild(d); };
  /* where ls is looking, kept for this tab */
  var here = '/mnt/user';
  try { here = sessionStorage.getItem('ra-here') || here; } catch (e) {}
  var stay = function (p) { here = p; try { sessionStorage.setItem('ra-here', p); } catch (e) {} };
  var full = function (p) {
    if (!p || p === '.') return here;
    if (p === '~' || p === '/') return '/mnt/user';
    p = p.replace(/^["']|["']$/g, '').replace(/\\ /g, ' ');
    var parts = [];
    ((p[0] === '/' ? '' : here + '/') + p).split('/').forEach(function (x) { if (x === '..') parts.pop(); else if (x && x !== '.') parts.push(x); });
    return '/' + parts.join('/');
  };
  var ls = function (p) {
    ask({cmd: 'ls', path: p}, function (d) {
      stay(d.path);
      var top = make('div'), box = make('div');
      top.appendChild(make('b', '', d.path));
      var link = function (text, to) { var b = make('button', '', text); b.type = 'button'; b.addEventListener('click', function () { ls(to); input.focus(); }); return b; };
      if (d.path !== '/mnt') top.appendChild(link('..', d.path.replace(/\/[^/]*$/, '') || '/mnt'));
      out.appendChild(top);
      box.className = 'ra-ls';
      d.items.forEach(function (i) { box.appendChild(i[1] ? link(i[0] + '/', d.path + '/' + i[0]) : make('span', '', i[0] + '  ' + size(i[2]))); });
      if (!d.items.length) box.appendChild(make('span', '', 'empty'));
      out.appendChild(box);
      if (d.all > d.items.length) out.appendChild(make('div', '', (d.all - d.items.length) + ' more. Type cd to see them all in the file browser.'));
    });
  };
  var nope = function () { say(['Nice try. This prompt only looks. Type "terminal" for the real thing.']); };
  var words = {
    ls: function (w, raw) { ls(full(raw.replace(/^\S+\s*/, '').replace(/^(-\w+\s*)+/, ''))); },
    pwd: function () { say([here]); },
    df: function () {
      ask({cmd: 'df'}, function (d) {
        var row = function (n, s, f) { var p = Math.round((s - f) / s * 100); line2([n, size(s), size(f) + ' free', p + '%'], p >= 90 ? 'ra-hot' : ''); };
        var arr = d.disks.filter(function (x) { return x.array; }), sum = function (k) { return arr.reduce(function (t, x) { return t + x[k]; }, 0); };
        if (!d.disks.length) return say(['No mounted drives.']);
        d.disks.forEach(function (x) { row(x.name, x.size, x.free); });
        if (arr.length > 1) row('whole array', sum('size'), sum('free'));
      });
    },
    free: function () { ask({cmd: 'free'}, function (d) { line2(['memory', size(d.total), size(d.used) + ' used', size(d.free) + ' free']); }); },
    uptime: function () { ask({cmd: 'uptime'}, function (d) { say(['up ' + d.up, 'load ' + d.load]); }); },
    top: function () { ask({cmd: 'top'}, function (d) { d.rows.forEach(function (r) { line2([r[0], '', r[1].toFixed(1) + '% cpu', r[2]], r[1] >= 100 ? 'ra-hot' : ''); }); out.appendChild(make('div', '', 'top ' + d.rows.length + ' of ' + d.all + ' running. 100% is one full core.')); }, 'Measuring. This takes a few seconds...'); },
    tail: function (w) {
      if (w[1] && w[1] !== 'syslog' && w[1] !== '-f') { var hit = rank(boxes || [], w.slice(1).join(' '))[0]; return hit ? logs(hit) : say(['No container called ' + w.slice(1).join(' ') + '.']); }
      ask({cmd: 'tail'}, function (d) { d.lines.forEach(function (l) { var e = make('div', '', l); e.className = 'ra-log'; out.appendChild(e); }); out.scrollTop = out.scrollHeight; });
    },
    neofetch: function () {
      ask({cmd: 'neofetch'}, function (d) {
        var box = make('div'), pic = make('div'), txt = make('div');
        box.className = 'ra-neo';
        pic.innerHTML = cfg.icon || '';
        var rows = [['root@' + d.host, ''], ['os', d.os], ['kernel', d.kernel], ['uptime', d.up], ['cpu', d.cpu], ['memory', size(d.used) + ' of ' + size(d.total)], ['array', d.array]];
        if (boxes) rows.push(['containers', count()]);
        rows.forEach(function (r) { var e = make('div'); e.appendChild(make('b', '', r[0])); e.appendChild(document.createTextNode(r[1])); txt.appendChild(e); });
        if (cfg.icon) box.appendChild(pic);
        box.appendChild(txt);
        out.appendChild(box);
      });
    },
    history: function () {
      say([]);
      past.slice(1).reverse().forEach(function (p) { var d = make('div'), b = make('button', '', p); b.type = 'button'; b.addEventListener('click', function () { input.value = p; input.focus(); draw(); }); d.appendChild(b); out.appendChild(d); });
      if (past.length < 2) say(['Nothing yet.']);
    },
    uname: function () { ask({cmd: 'neofetch'}, function (d) { say(['Linux ' + d.host + ' ' + d.kernel + ' (' + d.os + ')']); }); },
    help: function () {
      say([['radarr', 'open a container\'s web page'], ['logs radarr', 'open its logs'], ['sh radarr', 'open its console'], ['main', 'go to a page (cd main works too)'], ['ps', 'what is running, stopped and waiting for updates'], ['stopped', 'list stopped containers'], ['updates', 'list containers with updates'], ['ls, cd', 'look in a share or folder; cd opens it in the file browser'], ['df, free', 'drive space and memory'], ['top', 'busiest containers'], ['uptime, tail', 'uptime and load, last lines of the system log'], ['neofetch', 'the server at a glance'], ['history', 'what you typed before'], ['terminal', 'open the real server terminal'], ['saver, boot, panic', 'show the screensaver, startup lines or red alert'], ['clear, exit', 'tidy up, close']]);
    },
    ps: need(function () { say([count(), boxes.filter(function (b) { return b.fresh; }).length + ' with updates waiting']); }),
    stopped: need(function () { say([names(boxes.filter(function (b) { return !b.up; }))]); }),
    updates: need(function () { say([names(boxes.filter(function (b) { return b.fresh; }))]); }),
    terminal: function () { window.openTerminal('ttyd', 'Web Terminal ' + Date.now(), ''); close(); },
    clear: function () { say([]); },
    exit: function () { close(true); },
    whoami: function () { say(['root. Obviously.']); },
    sudo: function () { say(['You already have root access.']); },
    rm: nope, mv: nope, cp: nope, kill: nope, reboot: nope, shutdown: nope, mkdir: nope, chmod: nope,
    saver: function () { close(); cfg.saver(); },
    boot: function () { close(); cfg.bootUp(); },
    panic: function () { close(); cfg.alarm('drill, not a real problem'); },
    red: function (w) { if (w[1] !== 'pill') return say(['red: not found. Did you mean "red pill"?']); close(); cfg.redPill(); },
    blue: function (w) { if (w[1] !== 'pill') return say(['blue: not found. Did you mean "blue pill"?']); close(); cfg.bluePill(); },
    date: function () { say([new Date().toString()]); }
  };
  words['?'] = words.help;

  var items = [], at = 0;
  var draw = function () {
    items = find();
    at = 0;
    list.textContent = '';
    items.slice(0, 8).forEach(function (it, i) {
      var o = make('div', 'ra-o' + i);
      o.setAttribute('role', 'option');
      o.className = it.up === undefined ? '' : it.up ? 'up' : 'down';
      o.appendChild(make('b', '', it.label));
      o.appendChild(make('span', '', it.note));
      o.addEventListener('mousedown', function (e) { e.preventDefault(); });
      o.addEventListener('click', function () { it.run(); });
      list.appendChild(o);
    });
    if (items.length > 8) list.appendChild(make('p', '', (items.length - 8) + ' more, keep typing'));
    else if (!items.length && input.value.trim() && !boxes && !failed) list.appendChild(make('p', '', 'Reading the container list...'));
    mark();
  };
  var mark = function () {
    var n = Math.min(items.length, 8);
    for (var i = 0; i < n; i++) list.children[i].setAttribute('aria-selected', String(i === at));
    if (n) input.setAttribute('aria-activedescendant', 'ra-o' + at); else input.removeAttribute('aria-activedescendant');
  };
  var past = [], back = 0;
  try { past = JSON.parse(sessionStorage.getItem('ra-past') || '[]'); } catch (e) {}
  var enter = function () {
    var q = input.value.trim(), w = q.toLowerCase().split(/\s+/);
    if (!q) return;
    past = [q].concat(past.filter(function (p) { return p !== q; })).slice(0, 20);
    try { sessionStorage.setItem('ra-past', JSON.stringify(past)); } catch (e) {}
    back = 0;
    turn++;
    /* cd to a folder opens the file browser; cd to a page name is handled by the list */
    if (w[0] === 'cd' && (w.length === 1 || /^(\/mnt(\/|$)|\.|~)/.test(w[1]) || !items.length)) {
      var to = w.length === 1 ? here : full(q.replace(/^\S+\s+/, ''));
      ask({cmd: 'ls', path: to}, function (d) { stay(d.path); location.href = '/Main/Browse?dir=' + encodeURIComponent(d.path).replace(/%2F/g, '/'); });
      return;
    }
    if (Object.prototype.hasOwnProperty.call(words, w[0])) { words[w[0]](w, q); input.value = ''; draw(); return; }
    if (items[at]) { items[at].run(); return; }
    if (!boxes && !failed) return say(['Still reading the container list. Try again in a second.']);
    say([failed ? "Couldn't read the container list. Refresh the page and try again." : w[0] + ': not found. Type help to see what works.']);
  };
  input.addEventListener('input', function () { back = 0; turn++; say([]); draw(); });
  input.addEventListener('keydown', function (e) {
    var n = Math.min(items.length, 8);
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); close(true); }
    else if (e.key === 'Enter') { e.preventDefault(); enter(); }
    else if (e.key === 'Tab') { if (items[at] && !e.shiftKey) { e.preventDefault(); input.value = items[at].fill; draw(); } }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n && !back) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; mark(); }
    else if (e.key === 'ArrowUp' || (e.key === 'ArrowDown' && back)) {
      e.preventDefault();
      back = Math.max(0, Math.min(past.length, back + (e.key === 'ArrowUp' ? 1 : -1)));
      input.value = back ? past[back - 1] : '';
      draw();
    }
  });

  var opener = null;
  var show = function (from) {
    var head = document.getElementById('header'), box = document.getElementById('ra-word');
    var low = Math.max(box && box.offsetWidth ? box.getBoundingClientRect().bottom : head ? head.getBoundingClientRect().bottom : 0, 0);
    opener = from || null;
    panel.style.top = low + 6 + 'px';
    panel.hidden = false;
    input.value = '';
    turn++;
    say(['Type a container or page name, or a command like ls. "help" lists everything.']);
    load();
    draw();
    input.focus();
  };
  var line = document.querySelector('#ra-word button');
  if (line) line.addEventListener('click', function (e) { e.stopPropagation(); if (panel.hidden) show(line); else close(true); });
  document.addEventListener('mousedown', function (e) { if (!panel.hidden && !panel.contains(e.target) && !(line && line.contains(e.target))) close(); });
  /* the ` key opens it from anywhere, except while typing somewhere */
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key !== '`' || e.ctrlKey || e.metaKey || e.altKey || !panel.hidden) return;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t.closest && t.closest('.ace_editor,.CodeMirror,.xterm')))) return;
    e.preventDefault();
    show();
  });
});
