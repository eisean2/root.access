/* Root Access: header effects only. Nothing here can take a click. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var cfg = window.rootAccess || {}, P = cfg.colors || {};
  /* a color with some see-through, for the canvases */
  cfg.see = function (h, a) { return 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(',') + ',' + a + ')'; };
  /* Dashboard graphs: Unraid sets these colors in its own script, so swap them there */
  try {
    if (Array.isArray(window.colors)) [P.frame, P.track, '#3dff8b', '#8f7bff', '#ffa033', '#ff6b79', P.ink].forEach(function (c, i) { window.colors[i] = c; });
    if (typeof window.fontColor === 'function') {
      var base = window.fontColor, swap = {'#4f8a10': '#7dffb0', '#e68a00': '#ffb65c', '#f0000c': '#ff8a95'};
      window.fontColor = function () { var c = base.apply(this, arguments); return swap[c] || c; };
    }
    [[window.cpuchart, [P.frame]], [window.netchart, ['#3dff8b', P.frame]]].forEach(function (p) {
      if (!p[0]) return;
      p[0].options.grid.strokeStyle = P.faint;
      p[0].options.labels.fillStyle = P.ink;
      p[0].seriesSet.forEach(function (s, i) { s.options.strokeStyle = p[1][i] || P.frame; s.options.lineWidth = 1.5; });
    });
  } catch (e) { console.warn('Root Access: dashboard colors skipped', e); }

  var head = document.getElementById('header');
  if (!head) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* System Stats plugin: it builds its charts after this runs, so hand it our colors first */
  try {
    var H = window.Highcharts;
    if (H && H.Chart && H.setOptions && H.merge && document.getElementById('sys')) {
      var pal = {
        sys: [['#b3273a', '#a85808', '#14804a', P.fill2], 'df -h'],
        cpu: [[P.frame, '#ffa033', '#3dff8b'], 'top'],
        ram: [null, 'free -h'],
        com: [['#3dff8b', P.frame], 'ifstat'],
        hdd: [['#3dff8b', P.frame], 'iostat']
      };
      if (window.memcolor) {
        var mc = {'Free': P.fill1, 'Cached': P.fill3, 'ZFS cache': '#ffa033', 'Docker': '#8f7bff', 'VM': '#3dff8b', 'System': P.frame};
        Object.keys(mc).forEach(function (k) { window.memcolor[k] = mc[k]; });
      }
      var setO = H.setOptions, Plain = H.Chart, skin = {
        chart: {backgroundColor: P.panel, borderWidth: 1, borderColor: P.line, borderRadius: 0},
        title: {style: {color: P.bright, fontWeight: 'bold'}},
        subtitle: {style: {color: P.dim}},
        plotOptions: {area: {fillOpacity: .3, lineWidth: 2, states: {hover: {lineWidth: 2}}}, bar: {borderRadius: 0}},
        xAxis: {lineColor: P.line, tickColor: P.line, labels: {style: {color: P.dim}}},
        yAxis: {gridLineColor: P.faint, labels: {style: {color: P.dim}}},
        tooltip: {backgroundColor: P.bg, borderWidth: 1, borderColor: P.frame, borderRadius: 0},
        legend: {itemStyle: {color: P.ink}, itemHoverStyle: {color: P.frame}, itemHiddenStyle: {color: P.off}}
      };
      H.setOptions = function (o) { return setO.call(this, H.merge(o, skin)); };
      H.Chart = function (o, done) {
        var p = o && o.chart && pal[o.chart.renderTo];
        if (p) {
          if (p[0]) o.colors = p[0];
          if (cfg.cmd && o.title) o.title.text = '<span style="color:' + P.accent + '">~#</span> ' + p[1];
        }
        return new Plain(o, done);
      };
      H.Chart.prototype = Plain.prototype;
    }
  } catch (e) { console.warn('Root Access: stats colors skipped', e); }

  /* color tables for tinted icons: plain, flipped (light tiles become dark ones), and three to suit other icon sets */
  if (P.frame) {
    var tint = document.createElement('div');
    tint.setAttribute('aria-hidden', 'true');
    tint.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    /* the default look has hand-picked tables; the others are worked out from their own colors */
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); };
    var mix = function (a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); };
    var F = rgb(P.frame), B = rgb(P.bg), W = [1, 1, 1], K = [0, 0, 0], own = cfg.look !== 'default' && cfg.look !== 'ice';
    var tables = own ? {
      duo: [mix(B, F, .4), mix(F, K, .12), mix(F, W, .85)],
      flip: [mix(F, W, .6), mix(F, K, .15), mix(B, F, .24), mix(B, F, .17), mix(B, F, .32)],
      pale: [mix(F, W, .6), mix(F, W, .55), mix(B, F, .62), mix(B, F, .17), mix(B, F, .26)],
      dark: [mix(B, F, .14), mix(B, F, .2), mix(F, K, .1), mix(F, W, .75)],
      glow: [mix(B, F, .1), mix(B, F, .22), mix(B, F, .32), mix(B, F, .5), mix(F, W, .8)]
    } : {
      duo: [[.05, .36, .44], [.13, .75, .85], [.85, 1, 1]],
      flip: [[.6, 1, 1], [.16, .72, .82], [.03, .23, .29], [.03, .17, .22], [.05, .3, .37]],
      pale: [[.6, 1, 1], [.6, 1, 1], [.14, .6, .7], [.03, .17, .22], [.04, .24, .3]],
      dark: [[.03, .15, .2], [.03, .2, .26], [.2, .8, .9], [.75, 1, 1]],
      glow: [[.02, .1, .14], [.03, .2, .26], [.05, .28, .34], [.1, .42, .52], [.8, 1, 1]]
    };
    /* Unraid's logo runs from dark to light orange, so it gets the look's own dark to light */
    tables.logo = [mix(F, K, .55), mix(F, K, .3), F, mix(F, W, .25), W];
    tint.innerHTML = '<svg width="0" height="0">' + Object.keys(tables).map(function (n) {
      return '<filter id="ra-i-' + n + '" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer>' + ['R', 'G', 'B'].map(function (c, i) {
        return '<feFunc' + c + ' type="table" tableValues="' + tables[n].map(function (v) { return v[i].toFixed(3); }).join(' ') + '"/>';
      }).join('') + '</feComponentTransfer></filter>';
    }).join('') + '</svg>';
    document.body.appendChild(tint);
  }

  /* some plugin tiles have a bare text title: give it the same heading as the rest */
  document.querySelectorAll('table.dashboard .tile-header-left > .section').forEach(function (s) {
    var t = s.firstChild;
    if (!t || t.nodeType !== 3 || !t.nodeValue.trim() || s.querySelector('h3')) return;
    var h = document.createElement('h3');
    h.className = 'tile-header-main ra-title';
    s.replaceChild(h, t);
    h.appendChild(t);
  });

  /* Dashboard titles as commands. Unraid tracks tiles by their own title attribute, so this is only text */
  if (cfg.cmd) {
    var cmds = {'Motherboard': 'dmidecode', 'Processor': 'top', 'System': 'free -h', 'Interface': 'ifstat', 'VPN': 'wg show', 'Power': 'apcaccess', 'Airflow': 'sensors', 'Docker Containers': 'docker ps', 'Virtual Machines': 'virsh list', 'Virtual Machines Usage': 'virt-top', 'Shares': 'ls /mnt/user', 'Users': 'getent passwd', 'Parity': 'mdcmd status', 'Array': 'df -h /mnt/disk*', 'Unassigned': 'lsblk'};
    document.querySelectorAll('table.dashboard h3.tile-header-main').forEach(function (h) {
      var node = h.firstChild, box = h.closest('tbody');
      if (!node || node.nodeType !== 3) return;
      var m = node.nodeValue.trim().match(/^(.*?)(\s\(.*\))?$/), name = m[1], cmd = Object.prototype.hasOwnProperty.call(cmds, name) ? cmds[name] : '';
      if (box && box.classList.contains('system')) cmd = 'ssh ' + name;
      else if (box && /^pool_list/.test(box.id)) cmd = 'df -h /mnt/' + name.toLowerCase();
      else if (!cmd && /^GPU\b/.test(name)) cmd = /nvidia/i.test(box ? box.textContent : '') ? 'nvidia-smi' : 'intel_gpu_top';
      else if (!cmd) cmd = name.toLowerCase();
      node.nodeValue = cmd + (m[2] || '') + ' ';
      h.title = name;
    });
  }

  /* the same for section titles on the other pages; anything not listed keeps its name */
  if (cfg.cmd) {
    var heads = {'Array Devices': 'df -h /mnt/disk*', 'Pool Devices': 'df -h /mnt/*', 'Boot Device': 'df -h /boot', 'Unassigned Devices': 'lsblk', 'Array Operation': 'mdcmd', 'User Shares': 'ls /mnt/user', 'Disk Shares': 'ls /mnt', 'Docker Containers': 'docker ps -a', 'Virtual Machines': 'virsh list --all', 'VM Usage Statistics': 'virt-top', 'Installed Plugins': 'plugin list', 'Install Plugin': 'plugin install', 'Processes': 'ps aux', 'System Log': 'tail -f /var/log/syslog', 'System Devices': 'lspci', 'System Drivers': 'lsmod', 'Hardware Profile': 'lshw', 'Users': 'getent passwd'};
    document.querySelectorAll('div.title > .left, .tabs [role=tab]').forEach(function (h) {
      var walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), node;
      while ((node = walk.nextNode())) {
        var name = node.nodeValue.trim();
        if (!Object.prototype.hasOwnProperty.call(heads, name)) continue;
        node.nodeValue = node.nodeValue.replace(name, function () { return heads[name]; });
        h.title = name;
        break;
      }
    });
  }

  /* filter buttons for the container list; the list itself is Unraid's own, restyled */
  var tile = document.getElementById('docker_view');
  if (cfg.ps && tile && tile.rows[0]) {
    var kinds = [['', 'All'], ['up', 'Running'], ['down', 'Stopped'], ['new', 'Updates']], bar = document.createElement('div'), wait = 0;
    bar.className = 'ra-filter';
    kinds.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(k[0] === ''));
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        if (k[0]) tile.setAttribute('data-ra', k[0]); else tile.removeAttribute('data-ra');
        Array.prototype.forEach.call(bar.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
      bar.appendChild(b);
    });
    var tally = function () {
      var all = Array.prototype.slice.call(tile.querySelectorAll('span.outer.apps:not(.folder-docker)'));
      var down = all.filter(function (x) { return x.classList.contains('stopped'); }).length;
      var fresh = all.filter(function (x) { return x.querySelector('span.inner > span:first-of-type.blue-text, span.inner > span:first-of-type .blue-text, span.inner > span:first-of-type.orange-text, span.inner > span:first-of-type .orange-text'); }).length;
      [all.length, all.length - down, down, fresh].forEach(function (n, i) {
        var t = kinds[i][1] + ' ' + n;
        if (bar.children[i].textContent !== t) bar.children[i].textContent = t;
      });
    };
    tile.rows[0].cells[0].appendChild(bar);
    tally();
    new MutationObserver(function () { clearTimeout(wait); wait = setTimeout(tally, 150); }).observe(tile, {childList: true, subtree: true, attributes: true, attributeFilter: ['class']});
  }

  /* one box for whatever is wrong, read from what the Dashboard already shows; hidden when all is well */
  var frame = document.querySelector('div.frame');
  if (cfg.need && frame && frame.querySelector('table.dashboard')) {
    var need = document.createElement('section'), title = document.createElement('h3'), list = document.createElement('div'), last = '';
    need.id = 'ra-need';
    need.hidden = true;
    title.textContent = 'needs attention';
    need.appendChild(title);
    need.appendChild(list);
    frame.insertBefore(need, frame.firstChild);
    var look = function () {
      if (document.hidden) return;
      var out = [];
      frame.querySelectorAll('#docker_view span.outer.apps.stopped:not(.folder-docker)').forEach(function (c) {
        var hand = c.querySelector('span.hand'), args = (hand && hand.getAttribute('onclick') || '').match(/',\d,\d,\d,(true|false),/);
        var auto = args ? args[1] === 'true' : c.classList.contains('autostart');
        var name = c.querySelector('.fv3-name') || c.querySelector('span.inner > span');
        if (auto && name) out.push([1, name.textContent.trim() + ' is stopped', 'It is set to autostart', '/Docker']);
      });
      frame.querySelectorAll('tr.updated > td > span.w26 > a[href*="Device?name="]').forEach(function (a) {
        var row = a.closest('tr'), name = a.textContent.trim(), url = a.getAttribute('href'), x;
        if ((x = row.querySelector('[id^="smart-"].fa-thumbs-o-down'))) {
          var why = (x.title || '').split('\n').slice(0, -1).filter(Boolean).join(', ');
          out.push([x.classList.contains('red-text'), name + (x.classList.contains('red-text') ? ' failed its health check' : ' has a health warning'), why || 'SMART error', url]);
        }
        if ((x = row.querySelector('.orb.red-orb, .orb.yellow-orb'))) out.push([x.classList.contains('red-orb'), name + ' has a problem', (x.nextSibling && x.nextSibling.nodeValue || 'Check its status').trim(), url]);
        if ((x = row.querySelector('span.w18 > span.red-text:not([id]), span.w18 > span.orange-text:not([id])'))) out.push([x.classList.contains('red-text'), name + ' is running hot', x.textContent.trim(), url]);
        var load = row.querySelector('.load'), bar = row.querySelector('.usage-disk > .redbar, .usage-disk > .orangebar'), pct = load ? parseInt(load.textContent, 10) : 0;
        if (bar || (pct >= 80 && a.closest('[id^="pool_list"]'))) out.push([bar && bar.classList.contains('redbar'), name + ' is ' + pct + '% full', 'Free up some space', url]);
      });
      var now = JSON.stringify(out);
      if (now === last) return;
      last = now;
      if (cfg.news) cfg.news(out);
      list.textContent = '';
      out.forEach(function (o) {
        var a = document.createElement('a'), b = document.createElement('b');
        a.href = o[3];
        if (o[0]) a.className = 'bad';
        b.textContent = o[1];
        a.appendChild(b);
        a.appendChild(document.createTextNode(o[2]));
        list.appendChild(a);
      });
      need.hidden = !out.length;
    };
    setInterval(look, 3000);
    setTimeout(look, 1200);
  }

  if (cfg.word) {
    var goal = cfg.text || 'ROOT ACCESS', box = document.createElement('div'), big = document.createElement('b'), line = document.createElement(cfg.prompt ? 'button' : 'span'), cmd = document.createElement('i');
    box.id = 'ra-word';
    if (cfg.prompt) { line.type = 'button'; line.title = 'Click to type, or press `'; big.setAttribute('aria-hidden', 'true'); } else box.setAttribute('aria-hidden', 'true');
    line.className = 'ra-ps1';
    big.textContent = goal;
    if (goal.length > 14) big.style.fontSize = Math.max(18, Math.round(34 * 14 / goal.length)) + 'px';
    line.textContent = 'root@' + cfg.host + ':~# ';
    cmd.textContent = 'cd ' + decodeURIComponent(location.pathname.replace(/\/$/, '') || '/Main');
    line.appendChild(cmd);
    if (cfg.icon) {
      var mark = document.createElement('span');
      mark.className = 'ra-mark';
      mark.setAttribute('aria-hidden', 'true');
      mark.innerHTML = cfg.icon;
      box.classList.add('ra-has');
      box.appendChild(mark);
    }
    box.appendChild(big);
    box.appendChild(line);
    head.appendChild(box);
    var seen = true;
    try { seen = sessionStorage.getItem('ra-seen'); sessionStorage.setItem('ra-seen', '1'); } catch (e) {}
    if (!seen && !still.matches) {
      var set = '01<>/#$%&*+=X7E', n = 0;
      box.style.minWidth = box.offsetWidth + 'px';
      var t = setInterval(function () {
        var lock = Math.floor(++n / 3);
        big.textContent = goal.split('').map(function (c, i) { return i < lock || c === ' ' ? c : set[Math.floor(Math.random() * set.length)]; }).join('');
        if (lock >= goal.length) clearInterval(t);
      }, 45);
    }
  }

  if (cfg.rain > 0) {
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), drops = [], size = 15, glyphs = '0123456789ABCDEF<>/|:;+*=#$', timer = 0, ink = [P.rain, P.spark];
    cfg.ink = ink;
    cfg.pit = cfg.see(P.pit, .14);
    cv.id = 'ra-rain';
    cv.setAttribute('aria-hidden', 'true');
    head.insertBefore(cv, head.firstChild);
    var fit = function () {
      cv.width = head.clientWidth;
      cv.height = head.clientHeight;
      drops = [];
      for (var i = 0; i * size < cv.width; i++) drops.push(Math.floor(Math.random() * cv.height / size * 3) - 8);
      for (var k = 0; k < 24; k++) step();
    };
    var step = function () {
      g.fillStyle = cfg.pit;
      g.fillRect(0, 0, cv.width, cv.height);
      g.font = '14px clear-sans,monospace';
      for (var i = 0; i < drops.length; i++) {
        if ((i * 37) % 100 < cfg.rain) {
          g.fillStyle = Math.random() > .9 ? ink[1] : ink[0];
          g.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, drops[i] * size);
        }
        drops[i] = drops[i] * size > cv.height && Math.random() > .93 ? 0 : drops[i] + 1;
      }
    };
    /* stop when the tab is hidden, the header is off screen, or the device asks for less motion */
    var onScreen = true, run = function () {
      clearInterval(timer);
      if (onScreen && !document.hidden && !still.matches) timer = setInterval(step, 80 * (cfg.pace || 1));
    };
    fit();
    run();
    window.addEventListener('resize', fit);
    document.addEventListener('visibilitychange', run);
    still.addEventListener('change', run);
    new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; run(); }).observe(head);
  }
});
