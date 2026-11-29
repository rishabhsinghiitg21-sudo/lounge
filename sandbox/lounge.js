/* Lounge home screen: three art directions on one stage, driven by the remote's D-pad.
   Written for the TV's old Chromium (about 76): no optional chaining, no ?? and no flex gap. */
(function () {
  'use strict';

  var W = 1920, H = 1080;
  var stage = document.getElementById('stage');
  var viewport = document.getElementById('viewport');

  /* ---------- What is on the screen ---------- */

  var ITEMS = {
    netflix: { name: 'Netflix', kind: 'app', appId: 'mock.netflix', line: 'Press OK to open',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #6d0b12 0%, #2a0507 45%, #0b0b0b 80%)', ink: 'dark' },
    prime: { name: 'Prime Video', kind: 'app', appId: 'mock.primevideo', line: 'Press OK to open',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #11507f 0%, #072640 45%, #00050d 82%)', ink: 'dark' },
    youtube: { name: 'YouTube', kind: 'app', appId: 'mock.youtube', line: 'Press OK to open',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #5c0a10 0%, #250608 45%, #0f0f0f 82%)', ink: 'dark' },
    spotify: { name: 'Spotify', kind: 'app', appId: 'mock.spotify', line: 'Press OK to open',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #11683a 0%, #0a2f1c 45%, #121212 82%)', ink: 'dark' },
    all: { name: 'All apps', kind: 'all', line: 'Everything installed on the TV', shelf: null, ink: 'theme' },
    console: { name: 'Console', kind: 'input', source: { type: 'HDMI', number: 1 }, line: 'Switch to HDMI 1',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #2b2d6e 0%, #15163a 45%, #08081a 82%)', ink: 'dark' },
    samsung: { name: 'Samsung Home', kind: 'system', appId: 'com.samsung.tv.csfs', line: 'Back to Samsung’s own home bar',
      shelf: 'radial-gradient(ellipse 70% 90% at 78% 30%, #1d3aa8 0%, #0d1b55 45%, #060b22 82%)', ink: 'dark' },
    settings: { name: 'Settings', kind: 'system', appId: 'com.samsung.tv.settings', line: 'Picture, sound and network',
      shelf: null, ink: 'theme' }
  };

  /* Stand-in marks. On the TV the real icons come from the app list.
     w = width in a 5:3 tile, sq = width in a square tile (percent). */
  var ARTS = {
    netflix: { vb: '0 0 200 60', w: 62, sq: 84, svg:
      '<text x="100" y="49" text-anchor="middle" font-size="52" font-weight="900" letter-spacing="-1.5" fill="#E50914">NETFLIX</text>' },
    prime: { vb: '0 0 200 84', w: 50, sq: 70, svg:
      '<text x="100" y="40" text-anchor="middle" font-size="42" font-weight="700" letter-spacing="-1" fill="#ffffff">prime</text>' +
      '<text x="100" y="78" text-anchor="middle" font-size="32" font-weight="600" letter-spacing="-.5" fill="#1A98FF">video</text>' },
    youtube: { vb: '0 0 240 60', w: 66, sq: 88, svg:
      '<rect x="0" y="6" width="70" height="48" rx="14" fill="#FF0033"/>' +
      '<path d="M27 18 L27 42 L49 30 Z" fill="#fff"/>' +
      '<text x="80" y="44" font-size="38" font-weight="700" letter-spacing="-1.6" fill="#0f0f0f">YouTube</text>' },
    spotify: { vb: '0 0 100 100', w: 34, sq: 56, svg:
      '<circle cx="50" cy="50" r="48" fill="#1ED760"/>' +
      '<path d="M25 37 Q52 26 77 41" stroke="#121212" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<path d="M28 53 Q51 44 72 56" stroke="#121212" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M31 67 Q50 60 67 69" stroke="#121212" stroke-width="6" fill="none" stroke-linecap="round"/>' },
    all: { vb: '0 0 100 100', w: 24, sq: 40, svg:
      '<g fill="currentColor"><circle cx="22" cy="22" r="9"/><circle cx="50" cy="22" r="9"/><circle cx="78" cy="22" r="9"/>' +
      '<circle cx="22" cy="50" r="9"/><circle cx="50" cy="50" r="9"/><circle cx="78" cy="50" r="9"/>' +
      '<circle cx="22" cy="78" r="9"/><circle cx="50" cy="78" r="9"/><circle cx="78" cy="78" r="9"/></g>' },
    console: { vb: '0 0 120 84', w: 38, sq: 58, svg:
      '<path d="M34 16 H86 C104 16 114 30 114 48 C114 66 104 72 96 72 C88 72 84 62 76 60 H44 C36 62 32 72 24 72 C16 72 6 66 6 48 C6 30 16 16 34 16 Z" ' +
      'fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>' +
      '<path d="M33 34 V52 M24 43 H42" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="82" cy="37" r="5" fill="currentColor"/><circle cx="94" cy="49" r="5" fill="currentColor"/>' },
    samsung: { vb: '0 0 100 100', w: 28, sq: 44, svg:
      '<path d="M16 46 L50 18 L84 46 M26 38 V82 H44 V60 H56 V82 H74 V38" fill="none" stroke="currentColor" stroke-width="6" ' +
      'stroke-linecap="round" stroke-linejoin="round"/>' },
    settings: { vb: '0 0 100 100', w: 28, sq: 44, svg:
      '<g stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M14 28 H86 M14 50 H86 M14 72 H86"/></g>' +
      '<g stroke="currentColor" stroke-width="6" class="knob"><circle cx="34" cy="28" r="9"/><circle cx="66" cy="50" r="9"/><circle cx="42" cy="72" r="9"/></g>' }
  };

  function art(key, shape) {
    var a = ARTS[key];
    var width = shape === 'sq' ? a.sq : (shape === 'hero' ? 100 : a.w);
    return '<div class="art art-' + key + '"><svg viewBox="' + a.vb + '" style="width:' + width + '%" aria-hidden="true">' +
      a.svg + '</svg></div>';
  }

  function tile(key, shape) {
    return '<div class="tile tile-' + shape + '" data-key="' + key + '">' +
      '<div class="tile-shadow"></div>' +
      '<div class="tile-face">' + art(key, shape) + '<div class="tile-sheen"></div></div>' +
      '<div class="tile-label">' + ITEMS[key].name + '</div></div>';
  }

  function chip(key) {
    var it = ITEMS[key];
    var a = ARTS[key];
    var sub = it.kind === 'input' ? '<em>HDMI ' + it.source.number + '</em>' : '';
    return '<div class="chip" data-key="' + key + '"><svg viewBox="' + a.vb + '" aria-hidden="true">' + a.svg + '</svg>' +
      '<span>' + it.name + '</span>' + sub + '</div>';
  }

  function clockBlock(cls) {
    return '<div class="clock ' + cls + '"><div class="clock-greet" data-clock="greet"></div>' +
      '<div class="clock-time" data-clock="time"></div><div class="clock-date" data-clock="date"></div></div>';
  }

  /* ---------- The three directions ---------- */

  var DIRS = {
    glass: {
      label: 'Glass',
      rows: [['console', 'samsung', 'settings'], ['netflix', 'prime', 'youtube', 'spotify', 'all']],
      start: [1, 0],
      html: function () {
        var lay = wall === 'lines' ? layout : 'classic';
        var APPS = ['netflix', 'prime', 'youtube', 'spotify', 'all'], SYS = ['console', 'samsung', 'settings'];
        var wp = '<div class="wp">' + wallHTML(wall) + '<div class="veil"></div></div>';
        stage.setAttribute('data-layout', lay);

        if (lay === 'band') {
          // Small clock in the clear band above the lanes; every control in one glass dock.
          this.rows = [APPS.concat(SYS)];
          this.start = [0, 0];
          return wp +
            '<div class="band-clock"><span class="band-time" data-clock="time"></span>' +
            '<span class="band-meta"><span data-clock="greet"></span><span data-clock="date"></span></span></div>' +
            '<div class="glass-dock band-dock" data-row="0">' + APPS.map(function (k) { return tile(k, 'wide'); }).join('') +
            '<div class="dock-divider"></div>' + SYS.map(function (k) { return tile(k, 'sq'); }).join('') + '</div>';
        }

        if (lay === 'rail') {
          // One glass rail on the left: clock on top, then a list. The art slides right to make room.
          var keys = APPS.concat(SYS);
          this.rows = keys.map(function (k) { return [k]; });
          this.start = [0, 0];
          return wp +
            '<div class="rail">' + clockBlock('clock-rail') + '<div class="rail-list">' +
            keys.map(function (k, i) {
              return (i === APPS.length ? '<div class="rail-divider"></div>' : '') +
                '<div class="rail-row" data-row="' + i + '"><div class="rail-item" data-key="' + k + '">' +
                '<div class="rail-mini">' + art(k, 'wide') + '</div><span>' + ITEMS[k].name + '</span>' +
                (ITEMS[k].kind === 'input' ? '<em>HDMI ' + ITEMS[k].source.number + '</em>' : '') + '</div></div>';
            }).join('') + '</div></div>';
        }

        // classic (other wallpapers) and field (Lines): clock top left, chips above the dock.
        this.rows = [SYS, APPS];
        this.start = [1, 0];
        return wp + clockBlock(lay === 'field' ? 'clock-glass clock-field' : 'clock-glass') +
          '<div class="glass-chips" data-row="0">' + SYS.map(chip).join('') + '</div>' +
          '<div class="glass-dock" data-row="1">' + APPS.map(function (k) { return tile(k, 'wide'); }).join('') + '</div>';
      },
      onTime: function (m) { paintWall(m); }
    },

    shelf: {
      label: 'Top Shelf',
      rows: [['netflix', 'prime', 'youtube', 'spotify', 'all'], ['console', 'samsung', 'settings']],
      start: [0, 0],
      html: function () {
        return '<div class="shelf"><div class="shelf-layer"></div><div class="shelf-layer"></div><div class="shelf-fade"></div></div>' +
          '<div class="shelf-clock"><span data-clock="time"></span><span data-clock="date"></span></div>' +
          '<div class="shelf-row shelf-row-1" data-row="0">' + ['netflix', 'prime', 'youtube', 'spotify', 'all'].map(function (k) {
            return tile(k, 'wide');
          }).join('') + '</div>' +
          '<div class="shelf-row shelf-row-2" data-row="1">' + ['console', 'samsung', 'settings'].map(function (k) {
            return tile(k, 'wide');
          }).join('') + '</div>';
      },
      onFocus: function (key) { showShelf(key); }
    },

    sky: {
      label: 'Sky',
      rows: [['netflix', 'prime', 'youtube', 'spotify', 'console', 'samsung', 'settings', 'all']],
      start: [0, 0],
      html: function () {
        var stars = '';
        for (var i = 0; i < 70; i++) {
          var x = (i * 7919) % 1920, y = (i * 104729) % 620, s = 1.5 + (i % 3);
          stars += '<i style="left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;opacity:' + (0.35 + (i % 5) / 8) + '"></i>';
        }
        var first = ['netflix', 'prime', 'youtube', 'spotify'], rest = ['console', 'samsung', 'settings', 'all'];
        return '<div class="sky"></div><div class="stars">' + stars + '</div><div class="orb"></div><div class="ground"></div>' +
          clockBlock('clock-sky') +
          '<div class="sky-row" data-row="0">' + first.map(function (k) { return tile(k, 'sq'); }).join('') +
          '<div class="sky-divider"></div>' + rest.map(function (k) { return tile(k, 'sq'); }).join('') + '</div>';
      },
      onTime: function (m) { paintSky(m); }
    }
  };

  /* ---------- Time of day ---------- */

  var preview = null; // minutes since midnight, or null for the real clock

  function minutesNow() {
    if (preview !== null) return preview;
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  function timeText(m) {
    var h = Math.floor(m / 60) % 24, mm = m % 60;
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm;
  }
  function greetText(m) {
    if (m < 300) return 'Good night';
    if (m >= 300 && m < 720) return 'Good morning';
    if (m >= 720 && m < 1020) return 'Good afternoon';
    return 'Good evening';
  }
  /* How bright the room's screen should be, 0 (midnight) to 1 (afternoon white).
     Early morning and early evening are light but softer; everything between eases. */
  var LIGHT = [[0, 0], [270, 0.04], [360, 0.3], [450, 0.78], [720, 1], [960, 1], [1050, 0.8], [1140, 0.42], [1260, 0.14], [1440, 0]];
  function light(m) {
    var i = 0;
    while (i < LIGHT.length - 2 && LIGHT[i + 1][0] <= m) i++;
    var a = LIGHT[i], b = LIGHT[i + 1], t = (m - a[0]) / (b[0] - a[0]);
    t = t * t * (3 - 2 * t);
    return a[1] + (b[1] - a[1]) * t;
  }
  function ease(e0, e1, x) { var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
  // Text and controls flip to their dark set once the screen is darker than half.
  function isDay(m) { return light(m) >= 0.5; }

  /* ---------- Glass wallpapers ---------- */

  var WALLS = ['field', 'hills', 'mecha', 'lines'];
  var wall = 'lines';
  var LAYOUTS = ['field', 'band', 'rail'];
  var layout = 'field';

  /* Lines colours along the light curve: [light, background, lane fill] as grey levels.
     By night the lanes sink into the dark and an outline takes over, so they never vanish
     where fill and background cross. */
  var LN = [[0, 11, 17], [0.15, 22, 30], [0.3, 58, 34], [0.5, 140, 34], [0.8, 214, 35], [1, 236, 35]];
  function lnAt(L) {
    var i = 0;
    while (i < LN.length - 2 && LN[i + 1][0] <= L) i++;
    var a = LN[i], b = LN[i + 1], t = (L - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function grey(v, warm) { v = Math.round(v); return 'rgb(' + v + ',' + v + ',' + Math.round(v + (warm || 0)) + ')'; }

  function paintLines(wp, L) {
    var g = lnAt(L);
    wp.querySelector('.ln-bg').setAttribute('fill', grey(g[0], L < 0.5 ? 3 : -2));
    var lanes = wp.querySelector('.ln-lanes');
    lanes.setAttribute('fill', grey(g[1], 2));
    var outline = 1 - ease(0.22, 0.55, L);
    lanes.setAttribute('stroke', 'rgba(150,150,160,' + (outline * 0.55).toFixed(3) + ')');
    lanes.setAttribute('stroke-width', '2.4');
    wp.querySelector('.ln-red').setAttribute('fill', L > 0.3 ? '#e0262a' : mix('#a51d22', '#e0262a', L / 0.3));
    wp.querySelector('.ln-shift').setAttribute('transform', layout === 'rail' ? 'translate(360,0)' : '');
  }

  function wallHTML(w) {
    if (w === 'field') return '<div class="wall wall-day"></div><div class="wall wall-night"></div>';
    if (w === 'hills') {
      return '<svg class="hills" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
        '<linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="hs0"/><stop offset=".72" class="hs1"/></linearGradient>' +
        '<radialGradient id="hGlow"><stop offset="0" class="hg0"/><stop offset=".16" class="hg1"/><stop offset=".19" class="hg2"/>' +
        '<stop offset="1" class="hg3" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="1920" height="1080" fill="url(#hSky)"/>' +
        '<circle class="h-orb" r="340" fill="url(#hGlow)"/>' +
        '<path class="h-layer" d="M0 610 C 260 540, 520 590, 760 575 S 1220 500, 1480 545 S 1800 590, 1920 565 V1080 H0 Z"/>' +
        '<path class="h-layer" d="M0 700 C 280 640, 560 690, 860 676 S 1320 620, 1600 664 S 1860 706, 1920 690 V1080 H0 Z"/>' +
        '<path class="h-layer" d="M0 800 C 320 736, 660 784, 1000 772 S 1520 722, 1920 772 V1080 H0 Z"/>' +
        '<path class="h-layer" d="M0 918 C 400 856, 780 892, 1120 888 S 1660 846, 1920 886 V1080 H0 Z"/>' +
        '</svg>';
    }
    if (w === 'lines') {
      var A = window.LINES_ART;
      return '<svg class="lines" viewBox="0 0 ' + A.w + ' ' + A.h + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect class="ln-bg" x="-400" y="-100" width="' + (A.w + 800) + '" height="' + (A.h + 200) + '"/>' +
        '<g class="ln-shift"><g transform="translate(0,' + A.h + ') scale(1,-1)">' +
        '<path class="ln-lanes" fill-rule="evenodd" d="' + A.dark + '"/>' +
        '<path class="ln-red" d="' + A.red + '"/></g></g></svg>';
    }
    return '<div class="wall wall-img" style="background-image:url(img/' + w + '-day.jpg)"></div>' +
      '<div class="wall wall-img wall-night" style="background-image:url(img/' + w + '-night.jpg)"></div>' +
      '<div class="scrim"></div>';
  }

  /* Hills palette through the day: [minute, sky top, horizon, far hill, near hill, glow]. */
  var HILLS = [
    [0, '#060914', '#121a33', '#161d36', '#05070e', '#cfd6ff'],
    [270, '#0b1129', '#232850', '#1f2446', '#0a0c1c', '#cfd6ff'],
    [360, '#7c86b8', '#efbfae', '#9a95bb', '#3f3d62', '#ffd2b8'],
    [450, '#c6d6ec', '#fbe6da', '#c5cbdc', '#8890aa', '#fff0e0'],
    [720, '#eef3f9', '#ffffff', '#e2e7ee', '#c2cad6', '#ffffff'],
    [960, '#edf1f7', '#fffcf6', '#e0e4eb', '#c0c7d2', '#ffffff'],
    [1050, '#d6d1e4', '#fbd6bd', '#cdc0cc', '#978aa3', '#ffe2c4'],
    [1140, '#43477e', '#de9580', '#655c82', '#28243f', '#ffc2a0'],
    [1260, '#121734', '#272a51', '#202447', '#0b0d1f', '#cfd6ff'],
    [1440, '#060914', '#121a33', '#161d36', '#05070e', '#cfd6ff']
  ];

  function paintWall(m) {
    var L = light(m);
    var wp = stage.querySelector('.wp');
    if (!wp) return;
    var night = 1 - ease(0.32, 0.62, L);
    each('.wp .wall-night', function (el) { el.style.opacity = night.toFixed(3); });

    // Afternoon lifts toward white; midnight sinks toward black.
    var veil = wp.querySelector('.veil');
    var lift = { field: 0.22, hills: 0, mecha: 0, lines: 0 }[wall];
    var sink = { field: 0.35, hills: 0.25, mecha: 0.35, lines: 0 }[wall];
    if (wall === 'lines') paintLines(wp, L);
    veil.style.backgroundColor = L >= 0.5
      ? 'rgba(255,255,255,' + ((L - 0.5) / 0.5 * lift).toFixed(3) + ')'
      : 'rgba(0,0,0,' + ((0.5 - L) / 0.5 * sink).toFixed(3) + ')';

    if (wall === 'hills') {
      var i = 0;
      while (i < HILLS.length - 2 && HILLS[i + 1][0] <= m) i++;
      var a = HILLS[i], b = HILLS[i + 1], t = (m - a[0]) / (b[0] - a[0]);
      var c = [1, 2, 3, 4, 5].map(function (k) { return mix(a[k], b[k], t); });
      var day = m >= 360 && m < 1080;
      wp.querySelector('.hs0').setAttribute('stop-color', c[0]);
      wp.querySelector('.hs1').setAttribute('stop-color', c[1]);
      ['.hg0', '.hg1', '.hg2', '.hg3'].forEach(function (s, k) {
        var el = wp.querySelector(s);
        el.setAttribute('stop-color', k === 0 ? '#ffffff' : c[4]);
        el.setAttribute('stop-opacity', ['1', '1', day ? '.42' : '.12', '0'][k]);
      });
      Array.prototype.forEach.call(wp.querySelectorAll('.h-layer'), function (el, k) {
        el.setAttribute('fill', mixRgb(c[2], c[3], k / 3));
      });
      var p = day ? (m - 360) / 720 : (((m - 1080) + 1440) % 1440) / 720;
      var orb = wp.querySelector('.h-orb');
      orb.setAttribute('cx', Math.round(980 + p * 760));
      orb.setAttribute('cy', Math.round(640 - Math.sin(Math.PI * p) * 420));
    }
  }

  function mixRgb(a, b, t) {
    var x = a.match(/\d+/g).map(Number), y = b.match(/\d+/g).map(Number);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t); }).join(',') + ')';
  }

  function setWall(w) {
    wall = w;
    try { localStorage.setItem('lounge.wall', w); } catch (e) {}
    if (dir === 'glass') render('glass');
  }
  function setLayout(l) {
    layout = l;
    try { localStorage.setItem('lounge.layout', l); } catch (e) {}
    if (dir === 'glass') render('glass');
  }

  function applyTime() {
    var m = minutesNow();
    var d = new Date();
    var dateLong = DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
    var dateShort = DAYS[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3);
    var theme = isDay(m) ? 'light' : 'dark';
    stage.classList.remove('theme-light', 'theme-dark');
    stage.classList.add('theme-' + theme);
    each('[data-clock="time"]', function (el) { el.textContent = timeText(m); });
    each('[data-clock="greet"]', function (el) { el.textContent = greetText(m); });
    each('[data-clock="date"]', function (el) { el.textContent = dir === 'shelf' ? dateShort : dateLong; });
    if (DIRS[dir].onTime) DIRS[dir].onTime(m);
    if (dir === 'shelf' && focusKey()) showShelf(focusKey(), true);
    syncBar(m);
  }

  /* ---------- Sky ---------- */

  var SKY = [
    [0, '#05081a', '#0b1330', '#18234a'],
    [300, '#080e26', '#18224c', '#33396a'],
    [360, '#26336a', '#77689a', '#eea88c'],
    [420, '#4d84c8', '#9bc3e8', '#f5d5b6'],
    [600, '#2c7ccf', '#6cade6', '#cde4f7'],
    [900, '#3884d1', '#7bb6e9', '#d6eaf8'],
    [1020, '#4a6eb6', '#c29a9b', '#f5c389'],
    [1080, '#2a2e69', '#88598a', '#ea8e69'],
    [1125, '#111a3d', '#2c2e61', '#574877'],
    [1200, '#070b1c', '#0f1838', '#1d2a4f'],
    [1440, '#05081a', '#0b1330', '#18234a']
  ];

  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    var x = hex(a), y = hex(b);
    return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(x[i] + (y[i] - x[i]) * t); }).join(',') + ')';
  }

  function paintSky(m) {
    var i = 0;
    while (i < SKY.length - 2 && SKY[i + 1][0] <= m) i++;
    var a = SKY[i], b = SKY[i + 1], t = (m - a[0]) / (b[0] - a[0]);
    var sky = stage.querySelector('.sky');
    if (!sky) return;
    sky.style.background = 'linear-gradient(180deg,' + mix(a[1], b[1], t) + ' 0%,' + mix(a[2], b[2], t) + ' 52%,' + mix(a[3], b[3], t) + ' 78%)';

    var day = m >= 360 && m < 1080;
    var p = day ? (m - 360) / 720 : (((m - 1080) + 1440) % 1440) / 720;
    var orb = stage.querySelector('.orb');
    orb.className = 'orb ' + (day ? 'orb-sun' : 'orb-moon');
    // The arc keeps to the right of the clock and sets behind the horizon (y 820) at either end.
    orb.style.transform = 'translate(' + Math.round(800 + p * 1000) + 'px,' + Math.round(830 - Math.sin(Math.PI * p) * 640) + 'px)';

    var night = m < 330 || m > 1140 ? 1 : (m < 390 ? (390 - m) / 60 : (m > 1080 ? (m - 1080) / 60 : 0));
    stage.querySelector('.stars').style.opacity = night.toFixed(2);
  }

  /* ---------- Top Shelf ---------- */

  var shelfOn = 0, shelfKey = null;

  function showShelf(key, force) {
    if (key === shelfKey && !force) return;
    var layers = stage.querySelectorAll('.shelf-layer');
    if (!layers.length) return;
    var it = ITEMS[key];
    var next = layers[1 - shelfOn];
    var dark = stage.classList.contains('theme-dark');
    var ink = it.ink === 'theme' ? (dark ? 'dark' : 'light') : it.ink;
    next.style.background = it.shelf || (dark
      ? 'radial-gradient(ellipse 70% 90% at 78% 30%, #3a3a40 0%, #1c1c1f 50%, #000 85%)'
      : 'radial-gradient(ellipse 70% 90% at 78% 30%, #ffffff 0%, #e9e9ee 50%, #f2f2f7 85%)');
    next.className = 'shelf-layer ink-' + ink;
    next.innerHTML = '<div class="shelf-mark">' + art(key, 'hero') + '</div>' +
      '<div class="shelf-copy"><div class="shelf-name">' + it.name + '</div><div class="shelf-line">' + it.line + '</div></div>';
    next.classList.add('on');
    layers[shelfOn].classList.remove('on');
    shelfOn = 1 - shelfOn;
    shelfKey = key;
    stage.setAttribute('data-ink', ink);
  }

  /* ---------- Focus and the D-pad ---------- */

  var dir = 'glass';
  var pos = [0, 0];

  function each(sel, fn) { Array.prototype.forEach.call(stage.querySelectorAll(sel), fn); }
  function rowEls(r) {
    var row = stage.querySelector('[data-row="' + r + '"]');
    return row ? Array.prototype.slice.call(row.querySelectorAll('[data-key]')) : [];
  }
  function focusKey() {
    var el = rowEls(pos[0])[pos[1]];
    return el ? el.getAttribute('data-key') : null;
  }

  function setFocus(r, c) {
    var els = rowEls(r);
    if (!els.length) return;
    c = Math.max(0, Math.min(els.length - 1, c));
    each('.is-focused', function (el) { el.classList.remove('is-focused'); });
    els[c].classList.add('is-focused');
    pos = [r, c];
    stage.setAttribute('data-focus-row', r);
    if (DIRS[dir].onFocus) DIRS[dir].onFocus(els[c].getAttribute('data-key'));
  }

  function move(dr, dc) {
    if (dc) return setFocus(pos[0], pos[1] + dc);
    var r = pos[0] + dr;
    if (r < 0 || r >= DIRS[dir].rows.length) return;
    var from = rowEls(pos[0])[pos[1]].getBoundingClientRect();
    var cx = from.left + from.width / 2, best = 0, bestD = Infinity;
    rowEls(r).forEach(function (el, i) {
      var b = el.getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - cx);
      if (d < bestD) { bestD = d; best = i; }
    });
    setFocus(r, best);
  }

  /* ---------- Opening things ---------- */

  var launchTimer = null;

  function open() {
    var key = focusKey();
    if (!key) return;
    var it = ITEMS[key];
    var verb = it.kind === 'input' ? 'Switching to ' + it.source.type + ' ' + it.source.number
      : it.kind === 'all' ? 'All apps' : 'Opening ' + it.name;
    if (it.kind === 'input') {
      window.tizen.tvwindow.setSource(it.source, function () {}, function () {});
    } else if (it.appId) {
      window.tizen.application.launch(it.appId, function () {}, function () {});
    }
    var el = stage.querySelector('.launch');
    el.innerHTML = '<div class="launch-face tile-face">' + art(key, 'wide') + '</div><div class="launch-text">' + verb + '</div>';
    el.classList.add('on');
    clearTimeout(launchTimer);
    launchTimer = setTimeout(back, 1400);
  }

  function back() {
    clearTimeout(launchTimer);
    var el = stage.querySelector('.launch');
    if (el) el.classList.remove('on');
  }

  /* ---------- Building a direction ---------- */

  function render(next) {
    dir = next;
    shelfKey = null;
    stage.setAttribute('data-dir', dir);
    stage.innerHTML = DIRS[dir].html() + '<div class="launch" aria-live="polite"></div>';
    var s = DIRS[dir].start;
    applyTime();
    setFocus(s[0], s[1]);
    try { localStorage.setItem('lounge.dir', dir); } catch (e) {}
    if (location.hash !== '#' + dir) history.replaceState(null, '', '#' + dir);
    syncBar(minutesNow());
  }

  /* ---------- Sandbox controls ---------- */

  var bar = document.getElementById('bar');
  var scrub = document.getElementById('scrub');
  var out = document.getElementById('scrub-out');

  function syncBar(m) {
    Array.prototype.forEach.call(bar.querySelectorAll('[data-dir]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-dir') === dir);
    });
    Array.prototype.forEach.call(bar.querySelectorAll('[data-time]'), function (b) {
      var v = b.getAttribute('data-time');
      b.classList.toggle('on', v === 'now' ? preview === null : preview === +v);
    });
    Array.prototype.forEach.call(bar.querySelectorAll('[data-wall]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-wall') === wall);
    });
    document.getElementById('walls').style.display = dir === 'glass' ? '' : 'none';
    document.getElementById('layouts').style.display = dir === 'glass' && wall === 'lines' ? '' : 'none';
    Array.prototype.forEach.call(bar.querySelectorAll('[data-layout]'), function (b) {
      b.classList.toggle('on', b.getAttribute('data-layout') === layout);
    });
    scrub.value = m;
    var h = Math.floor(m / 60), mm = m % 60;
    out.textContent = (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm + ' · ' + Math.round(light(m) * 100) + '% light';
  }

  bar.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-dir')) render(b.getAttribute('data-dir'));
    if (b.hasAttribute('data-wall')) setWall(b.getAttribute('data-wall'));
    if (b.hasAttribute('data-layout')) setLayout(b.getAttribute('data-layout'));
    if (b.hasAttribute('data-time')) {
      var v = b.getAttribute('data-time');
      preview = v === 'now' ? null : +v;
      applyTime();
    }
    b.blur();
  });
  scrub.addEventListener('input', function () { preview = +scrub.value; applyTime(); });
  scrub.addEventListener('change', function () { scrub.blur(); });

  document.addEventListener('keydown', function (e) {
    var k = e.keyCode;
    if (e.target === scrub && (k >= 37 && k <= 40)) return;
    if (k === 37) move(0, -1);
    else if (k === 39) move(0, 1);
    else if (k === 38) move(-1, 0);
    else if (k === 40) move(1, 0);
    else if (k === 13) open();
    else if (k === 27 || k === 8 || k === 10009) back();
    else if (e.key === '1') render('glass');
    else if (e.key === '2') render('shelf');
    else if (e.key === '3') render('sky');
    else if (e.key === 't' || e.key === 'T') { preview = isDay(minutesNow()) ? 0 : 840; applyTime(); }
    else if (e.key === 'w' || e.key === 'W') { setWall(WALLS[(WALLS.indexOf(wall) + 1) % WALLS.length]); }
    else if (e.key === 'l' || e.key === 'L') { setLayout(LAYOUTS[(LAYOUTS.indexOf(layout) + 1) % LAYOUTS.length]); }
    else return;
    e.preventDefault();
  });

  /* ---------- Fit the 1920×1080 stage to the window ---------- */

  function fit() {
    var avail = window.innerHeight - bar.offsetHeight;
    var s = Math.min(window.innerWidth / W, avail / H);
    stage.style.transform = 'scale(' + s + ')';
    viewport.style.height = avail + 'px';
    stage.style.left = Math.round((window.innerWidth - W * s) / 2) + 'px';
    stage.style.top = Math.round((avail - H * s) / 2) + 'px';
  }
  window.addEventListener('resize', fit);

  try {
    var w0 = localStorage.getItem('lounge.wall'); if (WALLS.indexOf(w0) >= 0) wall = w0;
    var l0 = localStorage.getItem('lounge.layout'); if (LAYOUTS.indexOf(l0) >= 0) layout = l0;
  } catch (e) {}
  var saved = (location.hash || '').slice(1);
  if (!DIRS[saved]) { try { saved = localStorage.getItem('lounge.dir'); } catch (e) { saved = null; } }
  render(DIRS[saved] ? saved : 'glass');
  fit();
  setInterval(function () { if (preview === null) applyTime(); }, 15000);
})();
