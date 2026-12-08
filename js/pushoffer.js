/* ===== STREETDARE - "tell me when someone scans my shirt" =====
   Shirt owners turn on push notifications here (home page and /nights/). The push itself comes from
   the Edge Function push-scan, woken by a trigger on play_events when someone scans the shirt.
   Same service worker (/sw.js), VAPID key and push_subs table as the Group Feed chat push.
   Usage: sdPushOffer({ after: element, token, uid, lang }) - the card goes right after `after`.
   If notifications are already allowed it shows nothing and just keeps the subscription saved. */
(function(){
  const SBU = 'https://jlnsqerwiwmbqpzzcskf.supabase.co', SBK = 'sb_publishable_zWPRZvdU4QyCI5hlmAvCWA_Mz7_koXT';
  const VAPID = 'BM8ia1Obj0ldIwieR67tvF6SkUbzKNze3OlSMG2HmmDmWM64AgtHRb5cGYyKiaC2EGPMklZLnbc8S_BnKRIUAdg';
  const OFF = 'sd_scanpush_off';
  const T = {
    en:{ h:'Know when someone scans you', p:'Your phone buzzes the moment someone scans your shirt, so you can look around and find them.', btn:'Turn on notifications', later:'Not now', on:'Notifications are on',
         ios:'On iPhone this only works from the STREETDARE icon on your home screen.\n\n1. Open streetdare.com in Safari.\n2. Tap Share, then “Add to Home Screen”.\n3. Open STREETDARE from the new icon and log in there with the same email.\n4. Come back to this card and tap the button.',
         blocked:'Notifications are blocked for STREETDARE on this phone. Turn them back on in your phone settings, then come back here.', err:'Something went wrong. Try again.' },
    es:{ h:'Entérate cuando alguien te escanee', p:'Tu móvil vibra en cuanto alguien escanea tu camiseta, para que mires alrededor y le encuentres.', btn:'Activar las notificaciones', later:'Ahora no', on:'Notificaciones activadas',
         ios:'En iPhone esto solo funciona desde el icono de STREETDARE en tu pantalla de inicio.\n\n1. Abre streetdare.com en Safari.\n2. Toca Compartir y luego «Añadir a pantalla de inicio».\n3. Abre STREETDARE desde el icono nuevo e inicia sesión con el mismo correo.\n4. Vuelve a esta tarjeta y toca el botón.',
         blocked:'Las notificaciones de STREETDARE están bloqueadas en este móvil. Actívalas en los ajustes y vuelve aquí.', err:'Algo ha fallado. Inténtalo otra vez.' },
    hu:{ h:'Tudd meg, ha valaki beszkennel', p:'A telefonod jelez, amint valaki beszkenneli a pólódat, így körülnézhetsz és megtalálhatod.', btn:'Értesítések bekapcsolása', later:'Most nem', on:'Értesítések bekapcsolva',
         ios:'iPhone-on ez csak a kezdőképernyőn lévő STREETDARE ikonról működik.\n\n1. Nyisd meg a streetdare.com oldalt Safariban.\n2. Koppints a Megosztásra, majd a „Hozzáadás a kezdőképernyőhöz” lehetőségre.\n3. Nyisd meg a STREETDARE-t az új ikonról, és lépj be ugyanazzal az e-mail-címmel.\n4. Gyere vissza ehhez a kártyához, és koppints a gombra.',
         blocked:'A STREETDARE értesítései le vannak tiltva ezen a telefonon. Kapcsold vissza őket a beállításokban, aztán gyere vissza ide.', err:'Valami hiba történt. Próbáld újra.' } };

  const ready = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const get = k => { try{ return localStorage.getItem(k); }catch(e){ return null; } };
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };

  function css(){
    if (document.getElementById('sdPushCss')) return;
    const s = document.createElement('style'); s.id = 'sdPushCss';
    s.textContent = '.sdpush{background:var(--card,#fffdf7);color:var(--ink,#1b1412);border:2.5px solid var(--ink,#1b1412);border-radius:20px;padding:16px 18px;margin:14px 0;box-shadow:var(--sh,4px 4px 0 #1b1412)}' +
      '.sdpush b{display:block;font-family:"Caprasimo","Bookman Old Style",Georgia,serif;font-weight:400;font-size:1.2rem;margin-bottom:6px}' +
      '.sdpush p{font-size:.92rem;line-height:1.45;margin:0 0 12px;white-space:pre-line}' +
      '.sdpush .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}' +
      '.sdpush button{font:700 .95rem "DM Sans",sans-serif;border-radius:99px;padding:10px 16px;cursor:pointer;border:2px solid var(--ink,#1b1412)}' +
      '.sdpush .go{background:var(--red,#e20000);color:#fff}.sdpush .no{border:0;background:none;color:var(--mute,#6f625c);text-decoration:underline;font-weight:500}';
    document.head.appendChild(s);
  }

  async function save(o){
    const reg = await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
    const j = sub.toJSON();
    if (!j.keys || !j.keys.p256dh) throw new Error('no keys');
    const r = await fetch(SBU + '/rest/v1/push_subs?on_conflict=endpoint', { method:'POST',
      headers:{ apikey: SBK, Authorization:'Bearer ' + o.token, 'Content-Type':'application/json', Prefer:'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ profile_id: o.uid, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, ua: navigator.userAgent.slice(0, 200) }) });
    if (!r.ok) throw new Error('save failed ' + r.status);
  }

  window.sdPushOffer = function(o){
    if (!o || !o.after || !o.token || !o.uid || !ready() && !isIOS()) return;
    const t = T[o.lang] || T.en;
    const old = document.getElementById('sdPush'); if (old) old.remove();
    const granted = ready() && Notification.permission === 'granted';
    if (granted){ save(o).catch(() => {}); return; }           /* already allowed: keep it fresh, no card */
    if (get(OFF)) return;
    const blocked = ready() && Notification.permission === 'denied', needsInstall = isIOS() && !installed();
    css();
    const c = document.createElement('div'); c.id = 'sdPush'; c.className = 'sdpush';
    c.innerHTML = '<b></b><p></p><div class="row"><button class="go" type="button"></button><button class="no" type="button"></button></div>';
    c.querySelector('b').textContent = t.h;
    c.querySelector('p').textContent = needsInstall ? t.ios : blocked ? t.blocked : t.p;
    const go = c.querySelector('.go'), no = c.querySelector('.no');
    go.textContent = t.btn; go.hidden = needsInstall || blocked || !ready();
    no.textContent = t.later;
    no.onclick = () => { try{ localStorage.setItem(OFF, '1'); }catch(e){} c.remove(); };
    go.onclick = async () => {
      go.disabled = true;
      try{
        const perm = await Notification.requestPermission();
        if (perm !== 'granted'){ go.disabled = false; if (perm === 'denied'){ c.querySelector('p').textContent = t.blocked; go.hidden = true; } return; }
        await save(o);
        c.innerHTML = '<b></b>'; c.querySelector('b').textContent = t.on;
        setTimeout(() => c.remove(), 2500);
      }catch(e){ go.disabled = false; c.querySelector('p').textContent = t.err + ' (' + ((e && e.message) || e) + ')'; }
    };
    o.after.insertAdjacentElement('afterend', c);
  };
})();
