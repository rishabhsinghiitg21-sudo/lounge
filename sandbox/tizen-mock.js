/* Stand-in for the few Tizen TV APIs Lounge uses, so the home screen runs in a laptop browser.
   On the TV, window.tizen already exists and this file does nothing. */
(function () {
  'use strict';
  if (window.tizen) return;
  window.__TIZEN_MOCK__ = true;

  var apps = [
    { id: 'mock.netflix', name: 'Netflix' },
    { id: 'mock.primevideo', name: 'Prime Video' },
    { id: 'mock.youtube', name: 'YouTube' },
    { id: 'mock.spotify', name: 'Spotify' },
    { id: 'com.samsung.tv.csfs', name: 'Samsung Home' }
  ];
  var source = { type: 'TV', number: 1 };

  function later(fn) { if (fn) setTimeout(fn, 0); }

  window.tizen = {
    application: {
      getAppsInfo: function (ok) { later(function () { ok(apps.slice()); }); },
      launch: function (id, ok) { console.log('[tizen mock] launch', id); later(ok); },
      getCurrentApplication: function () { return { appInfo: { id: 'Lounge0.Home' }, exit: function () {} }; }
    },
    systeminfo: {
      getPropertyValue: function (prop, ok, err) {
        if (prop === 'VIDEOSOURCE') {
          later(function () { ok({ connected: [{ type: 'HDMI', number: 1 }, { type: 'HDMI', number: 2 }] }); });
        } else if (err) {
          later(function () { err({ name: 'NotSupportedError' }); });
        }
      }
    },
    tvwindow: {
      setSource: function (s, ok) { source = s; console.log('[tizen mock] source', s.type + ' ' + s.number); later(ok); },
      getSource: function () { return source; },
      show: function (ok) { later(ok); },
      hide: function (ok) { later(ok); }
    },
    tvinputdevice: {
      registerKey: function () {}, registerKeyBatch: function () {}, unregisterKey: function () {},
      getSupportedKeys: function () { return []; }
    }
  };
})();
