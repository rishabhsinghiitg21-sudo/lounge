/* Lounge helper: a Tizen web service that runs beside the Lounge app.
   Rule (his ask, 27 Nov): when an app is closed (Exit, or Back out of it), land on Lounge.
   Pressing Home must still show Samsung's home bar, and it does: the bar sits on top of the
   running app, so the TV keeps reporting that app as on screen and nothing here fires.

   How: Lounge tells us which app it just opened. We ask the TV's own status page
   (http://127.0.0.1:8001/api/v2/applications/<store id>) about once a second whether that app
   is still on screen. When it leaves the screen we wait a moment; if another known app took
   over we watch that one instead, and if nothing did we reopen Lounge.
   The TV does not send app on/off events to services (tested 27 Nov), hence the polling. */

var SELF = 'LoungeHom1.Lounge';
var LOG = { host: '192.168.1.8', port: 4360, path: '/log' }; // testing: the Mac's log listener

// Tizen id -> the TV's store id (the status page only knows store ids). From `sdb shell 0 vd_applist`.
var STORE = {
  'org.tizen.netflix-app': '3201907018807', 'org.tizen.primevideo': '3201910019365',
  '9Ur5IzDKqV.TizenYouTube': '111299001912', 'rJeHak5zRg.Spotify': '3201606009684',
  'fiZNCxMH9Y.Hotstar': '3201711015117', 'com.samsung.tv.aria-video': '3201807016597',
  'AQKO41xyKP.AmazonAlexa': '3202004020626', 'EUKHUxrGQA.SonyLIV': '3201709014748',
  'org.tizen.browser': '3202010022079', 'com.samsung.tv.gallery': '3201710015037',
  'MR1fLJV4w5.SmartTVShop': '3202208028139', 'AkhP5nCr24.GoogleAssistant': '3202004020674',
  'J9fZJDMi1v.SecurityCenter': '3202009021877', 'jPPp4KCHp4.emanual': '20212100003',
  'wKDM33Rods.ZEE5': '3201810017104', 'reAEEFwRi8.hoichoi': '3202002020145',
  'dY5YOOBTrj.airtelxstream': '3202206027723', 'D0Sl6HjMwv.Glance': '3202207027940',
  'dChOJK7EJA.mubi': '111399002178', 'KCKrPXpbAS.JioCinema': '3201705012339',
  'OGLLvqej7u.CrunchyrollWebApp': '3202302030097'
};
// Apps checked when deciding "did he switch to another app?": his usual ones, kept short so the
// check is quick while the TV is busy closing the last app.
var LIKELY = ['3201907018807', '3201910019365', '111299001912', '3201606009684', '3201711015117', '3201807016597'];

var POLL_MS = 600;       // how often we look while an app is open
var SETTLE_MS = 300;     // after it leaves the screen, give a new app this long to appear
var START_MS = 25000;    // an app has this long to first appear before we stop waiting

function report(obj) {
  var body = JSON.stringify(obj);
  try {
    var req = require('http').request({ host: LOG.host, port: LOG.port, path: LOG.path, method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } });
    req.on('error', function () {});
    req.end(body);
  } catch (e) {}
}

// Is this store id on screen? cb(true | false | null when unknown)
function visible(storeId, cb) {
  var done = false;
  function finish(v) { if (!done) { done = true; cb(v); } }
  try {
    var req = require('http').get({ host: '127.0.0.1', port: 8001, path: '/api/v2/applications/' + storeId }, function (res) {
      var s = '';
      res.on('data', function (c) { s += c; });
      res.on('end', function () { try { finish(JSON.parse(s).visible === true); } catch (e) { finish(null); } });
    });
    req.on('error', function () { finish(null); });
    req.setTimeout(900, function () { req.abort(); finish(null); });
  } catch (e) { finish(null); }
}

// Which known app is on screen, if any? cb(storeId | null)
function anyVisible(cb) {
  var left = LIKELY.length, found = null;
  LIKELY.forEach(function (id) {
    visible(id, function (v) {
      if (v && !found) found = id;
      if (--left === 0) cb(found);
    });
  });
}

var watch = null;  // { store, since, seen }
var timer = null;

function stop() { watch = null; if (timer) { clearTimeout(timer); timer = null; } }
function next(ms) { timer = setTimeout(tick, ms); }

function bringBack(reason) {
  report({ from: 'svc', ev: 'bring-back', reason: reason });
  stop();
  try { tizen.application.launch(SELF, function () {}, function (e) { report({ from: 'svc', ev: 'launch-error', msg: e && e.message }); }); } catch (e) {}
}

function tick() {
  if (!watch) return;
  visible(watch.store, function (v) {
    if (!watch) return;
    if (v === null) return next(POLL_MS);              // status page hiccup: try again
    if (v) { watch.seen = true; return next(POLL_MS); }
    if (!watch.seen) {                                   // still starting up
      if (Date.now() - watch.since > START_MS) { report({ from: 'svc', ev: 'gave-up', store: watch.store }); return stop(); }
      return next(POLL_MS);
    }
    // It left the screen. Give a newly chosen app a moment to appear, then decide.
    var gone = Date.now();
    report({ from: 'svc', ev: 'left-screen', store: watch.store });
    setTimeout(function () {
      if (!watch) return;
      var scan = Date.now();
      anyVisible(function (other) {
        report({ from: 'svc', ev: 'scanned', ms: Date.now() - scan, sinceGone: Date.now() - gone });
        if (!watch) return;
        if (other) { report({ from: 'svc', ev: 'switched', to: other }); watch = { store: other, since: Date.now(), seen: true }; return next(POLL_MS); }
        bringBack('closed ' + watch.store);
      });
    }, SETTLE_MS);
  });
}

function startWatching(tizenId) {
  var store = STORE[tizenId];
  if (!store) { report({ from: 'svc', ev: 'unknown-app', id: tizenId }); return; }
  stop();
  watch = { store: store, since: Date.now(), seen: false };
  report({ from: 'svc', ev: 'watch', id: tizenId, store: store });
  next(2000);
}

module.exports.onStart = function () { report({ from: 'svc', ev: 'start' }); };

module.exports.onRequest = function () {
  try {
    var ac = tizen.application.getCurrentApplication().getRequestedAppControl().appControl;
    var data = {};
    (ac.data || []).forEach(function (d) { data[d.key] = d.value && d.value[0]; });
    if (data.watch) startWatching(data.watch);
    else if (data.stop) stop();
  } catch (e) { report({ from: 'svc', ev: 'request-error', msg: String(e && e.message || e) }); }
};

module.exports.onExit = function () { report({ from: 'svc', ev: 'exit' }); stop(); };
