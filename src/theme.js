/* Root Access: header effects only. Nothing here can take a click. */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  /* Dashboard graphs: Unraid sets these colors in its own script, so swap them there */
  try {
    if (Array.isArray(window.colors)) ['#37e6ff', '#0a2830', '#3dff8b', '#8f7bff', '#ffa033', '#ff6b79', '#d3f3f5'].forEach(function (c, i) { window.colors[i] = c; });
    if (typeof window.fontColor === 'function') {
      var base = window.fontColor, swap = {'#4f8a10': '#7dffb0', '#e68a00': '#ffb65c', '#f0000c': '#ff8a95'};
      window.fontColor = function () { var c = base.apply(this, arguments); return swap[c] || c; };
    }
    [[window.cpuchart, ['#37e6ff']], [window.netchart, ['#3dff8b', '#37e6ff']]].forEach(function (p) {
      if (!p[0]) return;
      p[0].options.grid.strokeStyle = '#0f343e';
      p[0].options.labels.fillStyle = '#d3f3f5';
      p[0].seriesSet.forEach(function (s, i) { s.options.strokeStyle = p[1][i] || '#37e6ff'; s.options.lineWidth = 1.5; });
    });
  } catch (e) { console.warn('Root Access: dashboard colors skipped', e); }

  var head = document.getElementById('header'), cfg = window.rootAccess || {};
  if (!head) return;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* System Stats plugin: it builds its charts after this runs, so hand it our colors first */
  try {
    var H = window.Highcharts;
    if (H && H.Chart && H.setOptions && H.merge && document.getElementById('sys')) {
      var pal = {
        sys: [['#b3273a', '#a85808', '#14804a', '#1a6f82'], 'df -h'],
        cpu: [['#37e6ff', '#ffa033', '#3dff8b'], 'top'],
        ram: [null, 'free -h'],
        com: [['#3dff8b', '#37e6ff'], 'ifstat'],
        hdd: [['#3dff8b', '#37e6ff'], 'iostat']
      };
      if (window.memcolor) {
        var mc = {'Free': '#0f4452', 'Cached': '#2a8296', 'ZFS cache': '#ffa033', 'Docker': '#8f7bff', 'VM': '#3dff8b', 'System': '#37e6ff'};
        Object.keys(mc).forEach(function (k) { window.memcolor[k] = mc[k]; });
      }
      var setO = H.setOptions, Plain = H.Chart, skin = {
        chart: {backgroundColor: '#041318', borderWidth: 1, borderColor: '#1f6475', borderRadius: 0},
        title: {style: {color: '#eaffff', fontWeight: 'bold'}},
        subtitle: {style: {color: '#8fb9bf'}},
        plotOptions: {area: {fillOpacity: .3, lineWidth: 2, states: {hover: {lineWidth: 2}}}, bar: {borderRadius: 0}},
        xAxis: {lineColor: '#1f6475', tickColor: '#1f6475', labels: {style: {color: '#8fb9bf'}}},
        yAxis: {gridLineColor: '#0f343e', labels: {style: {color: '#8fb9bf'}}},
        tooltip: {backgroundColor: 'rgba(2,7,10,.95)', borderWidth: 1, borderColor: '#37e6ff', borderRadius: 0},
        legend: {itemStyle: {color: '#d3f3f5'}, itemHoverStyle: {color: '#37e6ff'}, itemHiddenStyle: {color: '#6f9da4'}}
      };
      H.setOptions = function (o) { return setO.call(this, H.merge(o, skin)); };
      H.Chart = function (o, done) {
        var p = o && o.chart && pal[o.chart.renderTo];
        if (p) {
          if (p[0]) o.colors = p[0];
          if (cfg.cmd && o.title) o.title.text = '<span style="color:#7dffb0">~#</span> ' + p[1];
        }
        return new Plain(o, done);
      };
      H.Chart.prototype = Plain.prototype;
    }
  } catch (e) { console.warn('Root Access: stats colors skipped', e); }

  /* color tables for tinted icons: plain, flipped (light tiles become dark ones), and three to suit other icon sets */
  if (document.documentElement.classList.contains('ra-tint')) {
    var tint = document.createElement('div');
    tint.setAttribute('aria-hidden', 'true');
    tint.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    tint.innerHTML = '<svg width="0" height="0"><filter id="ra-i-duo" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".05 .13 .85"/><feFuncG type="table" tableValues=".36 .75 1"/><feFuncB type="table" tableValues=".44 .85 1"/></feComponentTransfer></filter><filter id="ra-i-flip" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".6 .16 .03 .03 .05"/><feFuncG type="table" tableValues="1 .72 .23 .17 .30"/><feFuncB type="table" tableValues="1 .82 .29 .22 .37"/></feComponentTransfer></filter><filter id="ra-i-pale" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".6 .6 .14 .03 .04"/><feFuncG type="table" tableValues="1 1 .6 .17 .24"/><feFuncB type="table" tableValues="1 1 .7 .22 .3"/></feComponentTransfer></filter><filter id="ra-i-dark" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".03 .03 .2 .75"/><feFuncG type="table" tableValues=".15 .2 .8 1"/><feFuncB type="table" tableValues=".2 .26 .9 1"/></feComponentTransfer></filter><filter id="ra-i-glow" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".02 .03 .05 .1 .8"/><feFuncG type="table" tableValues=".1 .2 .28 .42 1"/><feFuncB type="table" tableValues=".14 .26 .34 .52 1"/></feComponentTransfer></filter></svg>';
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
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), drops = [], size = 15, glyphs = '0123456789ABCDEF<>/|:;+*=#$', timer = 0, ink = cfg.color === 'cyan' ? ['#1fa9c0', '#eaffff'] : ['#22c96a', '#d8ffe8'];
    cfg.ink = ink;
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
      g.fillStyle = 'rgba(1,4,5,.14)';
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
