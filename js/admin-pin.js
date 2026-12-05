// Admin-mode PIN check, shared by the hub and the tool pages.
// The PIN is NOT in this repo (the repo is public). It lives only in the
// go-shortener .env on the VPS (APP_PIN) and is checked by POST /api/admin-pin.
// Admin mode only changes what is visible; the real auth stays omri_session.
(function () {
  function base() {
    var b = null;
    try { b = localStorage.getItem('hub_api_base'); } catch (_) {}
    return (b || 'https://go.omri-iram.co.il').replace(/\/+$/, '');
  }
  // Resolves to 'ok' | 'wrong' | 'wait' | 'error'.
  window.adminPinCheck = function (pin) {
    return fetch(base() + '/api/admin-pin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin: String(pin) })
    }).then(function (r) {
      if (r.status === 204) return 'ok';
      if (r.status === 429) return 'wait';
      if (r.status === 401) return 'wrong';
      return 'error';
    }, function () { return 'error'; });
  };
  // Asks for the PIN; on a good one sets the admin flag and calls onOk().
  window.adminPinAsk = function (onOk) {
    var v = prompt('קוד אדמין:');
    if (v === null) return;
    window.adminPinCheck(v).then(function (res) {
      if (res === 'ok') {
        try { localStorage.setItem('omri_admin', '1'); } catch (_) {}
        onOk();
      } else if (res === 'wait') {
        alert('יותר מדי ניסיונות. לנסות שוב בעוד 15 דקות.');
      } else if (res === 'wrong') {
        alert('קוד שגוי');
      } else {
        alert('אין חיבור לשרת. לנסות שוב.');
      }
    });
  };
})();
