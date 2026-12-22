/* Rentracks socket integration: capture the referral code (rtsp) on landing
   (the registered landing URL is the top page) and keep it for 60 days,
   matching the affiliate cookie period, so it survives navigation to the
   diagnosis application form. */
(function () {
  var KEY = 'kainoria_rtsp';
  var MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000;
  var pattern = /^[A-Za-z0-9._-]{1,128}$/;

  function fromUrl() {
    var v = new URLSearchParams(window.location.search).get('rtsp') || '';
    return pattern.test(v) ? v : '';
  }

  function stored() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) return '';
      var data = JSON.parse(raw);
      if (!data || !pattern.test(data.v || '')) return '';
      if (Date.now() - data.at > MAX_AGE_MS) {
        window.localStorage.removeItem(KEY);
        return '';
      }
      return data.v;
    } catch (e) {
      return '';
    }
  }

  var current = fromUrl();
  if (current) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ v: current, at: Date.now() }));
    } catch (e) { /* storage unavailable: URL hand-off still applies */ }
  }

  window.__kainoriaRtsp = function () {
    return fromUrl() || stored();
  };
})();
