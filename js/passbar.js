/* STREETDARE live-group bar: while you're in a live Shirtless Pass night, every page shows a bar
   under the header with the countdown and a link back into the group. (Not on /pass itself.) */
(function(){
  if (location.pathname.indexOf('/pass') === 0 || window.STAGE) return;
  var T = { en: ['Your group is live', 'Open'], es: ['Tu grupo está en marcha', 'Abrir'], hu: ['A csapatod játékban van', 'Megnyitás'] };
  function lang(){ try{ var l = localStorage.getItem('sd_lang2'); if (T[l]) return l; }catch(e){} return 'en'; }
  function live(){
    try{
      var logged = false;
      for (var i = 0; i < localStorage.length; i++){ if (/^sb-.*-auth-token$/.test(localStorage.key(i))){ logged = true; break; } }
      var p = JSON.parse(localStorage.getItem('sd_pass') || 'null');
      return logged && p && p.ends > Date.now() ? p : null;
    }catch(e){ return null; }
  }
  var bar, t;
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function tick(){
    var p = live();
    if (!p){ if (bar){ bar.remove(); bar = null; } clearInterval(t); return; }
    if (!bar){
      bar = document.createElement('a'); bar.className = 'livebar'; bar.id = 'liveBar';
      var h = document.querySelector('header.top');
      if (h && h.parentNode) h.parentNode.insertBefore(bar, h.nextSibling); else document.body.prepend(bar);
    }
    bar.href = '/pass/?n=' + encodeURIComponent(p.id);
    var s = Math.max(0, Math.floor((p.ends - Date.now()) / 1000)), w = T[lang()];
    bar.innerHTML = '<span class="lbdot"></span><span class="lbtxt"><b></b><small>' + w[0] + '</small></span><span class="lbclock">' + pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + '</span><span class="lbgo">' + w[1] + ' →</span>';
    bar.querySelector('b').textContent = p.name;
  }
  /* Logged in on a phone that never opened the night (new browser, the home-screen app, logged in
     from another page): ask the database once every few minutes whether a live group exists, so
     the bar shows on every page right after logging in. */
  var SB = 'https://jlnsqerwiwmbqpzzcskf.supabase.co', KEY = 'sb_publishable_zWPRZvdU4QyCI5hlmAvCWA_Mz7_koXT';
  function token(){
    try{
      for (var i = 0; i < localStorage.length; i++){
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k)){ var j = JSON.parse(localStorage.getItem(k) || 'null'); if (j && j.access_token && (!j.expires_at || j.expires_at * 1000 > Date.now())) return j.access_token; }
      }
    }catch(e){}
    return null;
  }
  function lookup(){
    var tk = token(); if (!tk || live()) return;
    try{ var last = Number(sessionStorage.getItem('sd_pass_chk') || 0); if (Date.now() - last < 3 * 60000) return; sessionStorage.setItem('sd_pass_chk', String(Date.now())); }catch(e){}
    fetch(SB + '/rest/v1/rpc/my_nights', { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function(r){ return r.ok ? r.json() : []; })
      .then(function(list){
        var n = (list || []).filter(function(x){ return x.active && !x.lobby && x.ends_at; })[0];
        if (!n) return;
        localStorage.setItem('sd_pass', JSON.stringify({ id: n.id, name: n.name, ends: new Date(n.ends_at).getTime() }));
        clearInterval(t); init();
      }).catch(function(){});
  }
  function init(){ tick(); if (live()) t = setInterval(tick, 1000); else lookup(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
