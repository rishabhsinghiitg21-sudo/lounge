/* Lounge: his home screen for the Samsung TV (Glass, Lines wallpaper, Field layout).
   Runs on the TV's old Chromium (about 76): no optional chaining, no ??, no flex gap.
   On a laptop, js/tizen-mock.js stands in for the TV, and ?t=HHMM previews a time of day. */
(function () {
  'use strict';

  var W = 1920, H = 1080;
  var stage = document.getElementById('stage');
  var tizen = window.tizen;
  var SELF = 'LoungeHom1.Lounge';

  /* ---------- What is on the screen ---------- */

  // ids: the real app ids on his TV (read with `sdb shell 0 applist`, 27 Nov), tried in order.
  // match: a fallback by name from the TV's app list, in case an app is reinstalled under a new id.
  var ITEMS = {
    netflix: { name: 'Netflix', kind: 'app', ids: ['org.tizen.netflix-app'], match: /^netflix$/i },
    prime: { name: 'Prime Video', kind: 'app', ids: ['org.tizen.primevideo'], match: /prime video/i },
    youtube: { name: 'YouTube', kind: 'app', ids: ['9Ur5IzDKqV.TizenYouTube'], match: /^youtube$/i },
    spotify: { name: 'Spotify', kind: 'app', ids: ['rJeHak5zRg.Spotify'], match: /^spotify/i },
    all: { name: 'All apps', kind: 'all' },
    console: { name: 'Console', kind: 'input', source: { type: 'HDMI', number: 1 } },
    samsung: { name: 'Samsung Home', kind: 'app', ids: ['com.samsung.tv.csfs', 'com.samsung.tv.coba.home'] },
    settings: { name: 'Settings', kind: 'app', ids: ['com.samsung.tv.coba.setting', 'org.tizen.menu'] }
  };
  var APPS = ['netflix', 'prime', 'youtube', 'spotify', 'all'];
  var SYS = ['console', 'samsung', 'settings'];

  /* Drawn marks for the tiles, in one consistent style. w = width in a 5:3 tile (percent).
     Tiles are white in the light theme and black in the dark one; class="ink" text follows the theme. */
  var ARTS = {
    netflix: { vb: '0 0 200 60', w: 62, svg:
      '<text x="100" y="49" text-anchor="middle" font-size="52" font-weight="900" letter-spacing="-1.5" fill="#E50914">NETFLIX</text>' },
    prime: { vb: '0 0 200 84', w: 50, svg:
      '<text x="100" y="40" text-anchor="middle" font-size="42" font-weight="700" letter-spacing="-1" class="ink">prime</text>' +
      '<text x="100" y="78" text-anchor="middle" font-size="32" font-weight="600" letter-spacing="-.5" fill="#1A98FF">video</text>' },
    youtube: { vb: '0 0 240 60', w: 66, svg:
      '<rect x="0" y="6" width="70" height="48" rx="14" fill="#FF0033"/>' +
      '<path d="M27 18 L27 42 L49 30 Z" fill="#fff"/>' +
      '<text x="80" y="44" font-size="38" font-weight="700" letter-spacing="-1.6" class="ink">YouTube</text>' },
    spotify: { vb: '0 0 100 100', w: 34, svg:
      '<circle cx="50" cy="50" r="48" fill="#1ED760"/>' +
      '<path d="M25 37 Q52 26 77 41" stroke="#121212" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M28 53 Q51 44 72 56" stroke="#121212" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M31 67 Q50 60 67 69" stroke="#121212" stroke-width="6" fill="none" stroke-linecap="round"/>' },
    all: { vb: '0 0 100 100', w: 24, svg:
      '<g fill="currentColor"><circle cx="22" cy="22" r="9"/><circle cx="50" cy="22" r="9"/><circle cx="78" cy="22" r="9"/>' +
      '<circle cx="22" cy="50" r="9"/><circle cx="50" cy="50" r="9"/><circle cx="78" cy="50" r="9"/>' +
      '<circle cx="22" cy="78" r="9"/><circle cx="50" cy="78" r="9"/><circle cx="78" cy="78" r="9"/></g>' },
    console: { vb: '0 0 120 84', w: 38, svg:
      '<path d="M34 16 H86 C104 16 114 30 114 48 C114 66 104 72 96 72 C88 72 84 62 76 60 H44 C36 62 32 72 24 72 C16 72 6 66 6 48 C6 30 16 16 34 16 Z" ' +
      'fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M33 34 V52 M24 43 H42" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="82" cy="37" r="5" fill="currentColor"/><circle cx="94" cy="49" r="5" fill="currentColor"/>' },
    samsung: { vb: '0 0 100 100', w: 28, svg:
      '<path d="M16 46 L50 18 L84 46 M26 38 V82 H44 V60 H56 V82 H74 V38" fill="none" stroke="currentColor" stroke-width="6" ' +
      'stroke-linecap="round" stroke-linejoin="round"/>' },
    settings: { vb: '0 0 100 100', w: 28, svg:
      '<g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M14 28 H86 M14 50 H86 M14 72 H86"/></g>' +
      '<g stroke="currentColor" stroke-width="6" class="knob"><circle cx="34" cy="28" r="9"/><circle cx="66" cy="50" r="9"/><circle cx="42" cy="72" r="9"/></g>' }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function art(key) {
    var a = ARTS[key];
    return '<div class="art art-' + key + '"><svg viewBox="' + a.vb + '" style="width:' + a.w + '%" aria-hidden="true">' + a.svg + '</svg></div>';
  }
  function tile(key) {
    return '<div class="tile" data-key="' + key + '"><div class="tile-shadow"></div>' +
      '<div class="tile-face">' + art(key) + '<div class="tile-sheen"></div></div>' +
      '<div class="tile-label">' + ITEMS[key].name + '</div></div>';
  }
  function chip(key) {
    var it = ITEMS[key], a = ARTS[key];
    var sub = it.kind === 'input' ? '<em data-source>' + it.source.type + ' ' + it.source.number + '</em>' : '';
    return '<div class="chip" data-key="' + key + '"><svg viewBox="' + a.vb + '" aria-hidden="true">' + a.svg + '</svg>' +
      '<span>' + it.name + '</span>' + sub + '</div>';
  }

  /* ---------- Time of day and the light curve ---------- */

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var preview = (function () { // ?t=HHMM, for checking a time of day on the laptop
    var m = /[?&]t=(\d{1,2}):?(\d{2})/.exec(location.search);
    return m ? (+m[1] % 24) * 60 + (+m[2] % 60) : null;
  })();

  function minutesNow() {
    if (preview !== null) return preview;
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }
  function timeText(m) {
    var h = Math.floor(m / 60) % 24, mm = m % 60;
    return (h % 12 === 0 ? 12 : h % 12) + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function greetText(m) {
    if (m < 300) return 'Good night';
    if (m < 720) return 'Good morning';
    if (m < 1020) return 'Good afternoon';
    return 'Good evening';
  }

  // 0 at midnight, 1 for afternoon white; early morning and early evening are light but softer.
  var LIGHT = [[0, 0], [270, 0.04], [360, 0.3], [450, 0.78], [720, 1], [960, 1], [1050, 0.8], [1140, 0.42], [1260, 0.14], [1440, 0]];
  function curve(table, x) {
    var i = 0;
    while (i < table.length - 2 && table[i + 1][0] <= x) i++;
    var a = table[i], b = table[i + 1], t = (x - a[0]) / (b[0] - a[0]);
    return { a: a, b: b, t: t };
  }
  function light(m) {
    var c = curve(LIGHT, m), t = c.t * c.t * (3 - 2 * c.t);
    return c.a[1] + (c.b[1] - c.a[1]) * t;
  }

  // Two themes only (his call, 27 Nov: the in-between evening greys looked bad).
  // Light: near-white ground, dark lanes. Dark: near-black ground, grey lanes (not white).
  // The red lines stay red. The swap happens with the text flip at half light, as a short
  // CSS fade on the fills (see .ln-bg in home.css).
  var LINES_THEME = {
    light: { ground: '#ececec', lanes: '#232323' },
    dark: { ground: '#131313', lanes: '#4a4a4c' }
  };
  function paintLines(L) {
    var t = LINES_THEME[L >= 0.5 ? 'light' : 'dark'];
    var svg = stage.querySelector('.lines');
    svg.querySelector('.ln-bg').style.fill = t.ground;
    svg.querySelector('.ln-lanes').style.fill = t.lanes;
    svg.querySelector('.ln-red').style.fill = '#e0262a';
  }

  function tick() {
    var m = minutesNow(), d = new Date(), L = light(m);
    stage.classList.remove('theme-light', 'theme-dark');
    stage.classList.add(L >= 0.5 ? 'theme-light' : 'theme-dark');
    stage.querySelector('[data-clock="time"]').textContent = timeText(m);
    stage.querySelector('[data-clock="greet"]').textContent = greetText(m);
    stage.querySelector('[data-clock="date"]').textContent = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
    paintLines(L);
  }
  function scheduleTick() {
    tick();
    setTimeout(scheduleTick, 60000 - (Date.now() % 60000) + 50); // on the minute
  }

  /* ---------- Building the home screen ---------- */

  function build() {
    var A = window.LINES_ART;
    stage.innerHTML =
      '<svg class="lines" viewBox="0 0 ' + A.w + ' ' + A.h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect class="ln-bg" x="-400" y="-100" width="' + (A.w + 800) + '" height="' + (A.h + 200) + '"/>' +
        '<g transform="translate(0,' + A.h + ') scale(1,-1)">' +
        '<path class="ln-lanes" fill-rule="evenodd" d="' + A.dark + '"/>' +
        '<path class="ln-red" d="' + A.red + '"/></g></svg>' +
      '<div class="home">' +
        '<div class="clock"><div class="clock-greet" data-clock="greet"></div>' +
        '<div class="clock-time" data-clock="time"></div><div class="clock-date" data-clock="date"></div></div>' +
        '<div class="chips" data-row="0">' + SYS.map(chip).join('') + '</div>' +
        '<div class="dock" data-row="1">' + APPS.map(tile).join('') + '</div>' +
      '</div>' +
      '<div class="all" aria-hidden="true"><div class="all-panel"><div class="all-title">All apps</div>' +
        '<div class="all-window"><div class="all-grid"></div></div></div></div>' +
      '<div class="launch"></div><div class="toast"></div>';
  }

  /* ---------- Focus and the D-pad ---------- */

  var screen = 'home';           // home | all | tv
  var pos = { home: [1, 0], all: [0, 0] };

  function root() { return stage.querySelector(screen === 'all' ? '.all' : '.home'); }
  function rowEls(r) {
    var row = root().querySelector('[data-row="' + r + '"]');
    return row ? Array.prototype.slice.call(row.querySelectorAll('[data-key]')) : [];
  }
  function rowCount() { return root().querySelectorAll('[data-row]').length; }
  function focused() { var p = pos[screen]; return rowEls(p[0])[p[1]] || null; }

  function setFocus(r, c) {
    var els = rowEls(r);
    if (!els.length) return;
    c = Math.max(0, Math.min(els.length - 1, c));
    var old = root().querySelector('.is-focused');
    if (old) old.classList.remove('is-focused');
    els[c].classList.add('is-focused');
    pos[screen] = [r, c];
    if (screen === 'all') scrollAll(r);
  }

  function move(dr, dc) {
    var p = pos[screen];
    if (dc) return setFocus(p[0], p[1] + dc);
    var r = p[0] + dr;
    if (r < 0 || r >= rowCount()) return;
    var from = focused().getBoundingClientRect(), cx = from.left + from.width / 2, best = 0, bestD = Infinity;
    rowEls(r).forEach(function (el, i) {
      var b = el.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - cx);
      if (d < bestD) { bestD = d; best = i; }
    });
    setFocus(r, best);
  }

  /* ---------- The TV's apps ---------- */

  var installed = [];   // ApplicationInformation[] from the TV

  function discover() {
    try {
      tizen.application.getAppsInfo(function (list) {
        installed = list || [];
        Object.keys(ITEMS).forEach(function (k) {
          var it = ITEMS[k];
          if (!it.match) return;
          var hit = installed.filter(function (a) { return it.match.test(a.name || ''); })[0];
          if (hit) it.appId = hit.id;
        });
        buildAll();
      }, function (e) { console.warn('getAppsInfo failed', e); });
    } catch (e) { console.warn('getAppsInfo unavailable', e); }

    try { // label the console chip with the first HDMI port that has something plugged in
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (vs) {
        var hdmi = (vs && vs.connected || []).filter(function (s) { return s.type === 'HDMI'; })[0];
        if (!hdmi) return;
        ITEMS.console.source = { type: 'HDMI', number: hdmi.number };
        var em = stage.querySelector('[data-source]');
        if (em) em.textContent = 'HDMI ' + hdmi.number;
      }, function () {});
    } catch (e) {}
  }

  function buildAll() {
    var apps = installed.filter(function (a) { return a.show !== false && a.id !== SELF && a.name; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });
    var COLS = 6, html = '';
    for (var r = 0; r * COLS < apps.length; r++) {
      html += '<div class="all-row" data-row="' + r + '">' + apps.slice(r * COLS, r * COLS + COLS).map(function (a) {
        var icon = a.iconPath ? '<img src="' + esc(a.iconPath) + '" alt="">' : '<span class="all-letter">' + esc(a.name.charAt(0)) + '</span>';
        return '<div class="all-app" data-key="app:' + esc(a.id) + '"><div class="all-icon">' + icon + '</div>' +
          '<div class="all-name">' + esc(a.name) + '</div></div>';
      }).join('') + '</div>';
    }
    stage.querySelector('.all-grid').innerHTML = html || '<p class="all-empty">No apps found on the TV.</p>';
  }

  function scrollAll(r) {
    var ROW = 236, VISIBLE = 3;
    var top = Math.max(0, Math.min(r - 1, rowCount() - VISIBLE));
    stage.querySelector('.all-grid').style.transform = 'translateY(' + (-top * ROW) + 'px)';
  }

  /* ---------- Opening things ---------- */

  var toastTimer = null;
  function toast(text) {
    var el = stage.querySelector('.toast');
    el.textContent = text;
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('on'); }, 2600);
  }

  function launchIds(ids, name) {
    if (!ids.length) { toast(name + ' isn’t linked yet'); return; }
    tellHelper(ids[0]); // before launching: Lounge may be closed the moment the app opens
    tizen.application.launch(ids[0], function () {}, function () { launchIds(ids.slice(1), name); });
  }

  function zoom(key) {
    var el = stage.querySelector('.launch');
    el.innerHTML = '<div class="launch-face tile-face">' + art(key) + '</div>';
    el.classList.add('on');
    setTimeout(function () { el.classList.remove('on'); }, 900);
  }

  function openFocused() {
    var el = focused();
    if (!el) return;
    var key = el.getAttribute('data-key');

    if (key.indexOf('app:') === 0) { // a tile in All apps
      var id = key.slice(4);
      closeAll();
      tellHelper(id);
      tizen.application.launch(id, function () {}, function () { toast('That app didn’t open'); });
      return;
    }
    var it = ITEMS[key];
    if (it.kind === 'all') return openAll();
    if (it.kind === 'input') return showInput(it.source);
    var ids = (it.ids || []).concat(it.appId && (it.ids || []).indexOf(it.appId) < 0 ? [it.appId] : []);
    if (!ids.length) return toast(it.name + ' isn’t installed');
    zoom(key);
    setTimeout(function () { launchIds(ids, it.name); }, 180);
  }

  function openAll() {
    screen = 'all';
    stage.classList.add('all-on');
    setFocus(pos.all[0], pos.all[1]);
  }
  function closeAll() {
    screen = 'home';
    stage.classList.remove('all-on');
  }

  // The console plays inside Lounge: switch the source and show the TV window full screen; Back returns.
  function showInput(src) {
    try {
      tizen.tvwindow.setSource(src, function () {
        tizen.tvwindow.show(function () {
          screen = 'tv';
          document.documentElement.classList.add('tv-on');
        }, function () { toast('Couldn’t show ' + src.type + ' ' + src.number); }, ['0px', '0px', '1920px', '1080px'], 'MAIN');
      }, function () { toast('Couldn’t switch to ' + src.type + ' ' + src.number); });
    } catch (e) { toast('Inputs aren’t available here'); }
  }
  function hideInput() {
    try { tizen.tvwindow.hide(function () {}, function () {}, 'MAIN'); } catch (e) {}
    document.documentElement.classList.remove('tv-on');
    screen = 'home';
  }

  /* ---------- Remote keys ---------- */

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (screen === 'tv') {
      if (k === 10009 || k === 27 || k === 8) { hideInput(); e.preventDefault(); }
      return;
    }
    if (k === 37) move(0, -1);
    else if (k === 39) move(0, 1);
    else if (k === 38) move(-1, 0);
    else if (k === 40) move(1, 0);
    else if (k === 13) openFocused();
    else if (k === 10009 || k === 27 || k === 8) { if (screen === 'all') closeAll(); } // Back never exits home
    else return;
    e.preventDefault();
  });

  document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(); });

  /* ---------- Fit: 1:1 on the TV, scaled to the window on a laptop ---------- */

  function fit() {
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    stage.style.transform = s === 1 ? '' : 'scale(' + s + ')';
    stage.style.left = Math.round((window.innerWidth - W * s) / 2) + 'px';
    stage.style.top = Math.round((window.innerHeight - H * s) / 2) + 'px';
  }
  window.addEventListener('resize', fit);

  /* ---------- Helper service (testing: reports to the Mac's log listener) ---------- */

  function report(o) {
    try { var x = new XMLHttpRequest(); x.open('POST', 'http://192.168.1.8:4360/log', true); x.send(JSON.stringify(o)); } catch (e) {}
  }
  // The helper service (service/service.js) brings Lounge back when an app we opened is closed.
  function helper(data, cb) {
    if (window.__TIZEN_MOCK__) return;
    try {
      tizen.application.launchAppControl(
        new tizen.ApplicationControl('http://tizen.org/appcontrol/operation/service', null, null, null, data || []),
        'LoungeHom1.LoungeSvc',
        function () { if (cb) cb(); },
        function (e) { report({ from: 'ui', ev: 'svc-error', msg: e && (e.name + ': ' + e.message) }); });
    } catch (e) { report({ from: 'ui', ev: 'svc-throw', msg: String(e && e.message || e) }); }
  }
  function tellHelper(appId) { helper([new tizen.ApplicationControlData('watch', [appId])]); }
  function startHelper() { helper([new tizen.ApplicationControlData('stop', ['1'])]); }

  build();
  fit();
  scheduleTick();
  setFocus(1, 0);
  discover();
  startHelper();
})();
