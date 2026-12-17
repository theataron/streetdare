/* ===== STREETDARE - settings & helpers =====
   API_URL: paste the Google Apps Script web-app link (ending in /exec) between the quotes.
   While it is empty the site runs in DEMO MODE: email sign-ups are NOT collected,
   and wall messages only live on the visitor's own phone. See backend/SETUP.md. */
/* GTM_ID: Google Tag Manager container (GA4 is set up inside it). GA_ID: optional direct GA4 ID (G-...) if GTM isn't used.
   While both are empty there is no analytics and no cookie banner. */
const SD = { GTM_ID: '', GA_ID: 'G-P7KSSZ5108', API_URL: 'https://script.google.com/macros/s/AKfycbzJsL0f9hHVi1GYV_vMrzFgDBMkWBeLgugA8oV-zaMIh1sDrTbZ3LN595ZrwVy5eLAt/exec' };

const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
};
const $ = id => document.getElementById(id);
const SHIRT = (new URLSearchParams(location.search).get('s') || '').replace(/[^\w-]/g,'').slice(0,12);

/* ----- referral: scanning someone's shirt in real life remembers whose shirt it was -----
   referred_by stays, so a later sign-up or order can be credited to that wearer.
   The scanner's own perk (money off their shirt) only lasts REF_HOURS from the scan. */
const REF_HOURS = 6;
function refSave(id){
  const r = refGet();
  if (r && r.id === id && r.left > 0) return;
  store.set('referred_by', id); store.set('referred_at', String(Date.now()));
}
function refGet(){
  const id = store.get('referred_by'); if (!id) return null;
  const at = Number(store.get('referred_at')) || 0;
  return { id, at, left: at + REF_HOURS * 3600000 - Date.now() };
}

/* ----- language ----- */
/* English is the default for everyone: the phone's language is not used any more. Other languages are
   auto-generated, so the picker (js/langpick.js) warns before switching. Key is sd_lang2 so that choices
   made before the warning existed don't stick. */
const LANG_CHOSEN = !!store.get('sd_lang2');
let LANG = ['es','hu'].includes(store.get('sd_lang2')) ? store.get('sd_lang2') : 'en';
function setLang(code){ LANG = code; store.set('sd_lang2', code); applyLang(); }
let DICT = { en:{} };
const t = k => (DICT[LANG] && DICT[LANG][k]) ?? (DICT.en[k] ?? k);
/* ----- account links: "Log in" in the header, "Log in" + "Create account" in the menu ----- */
const ACCT = {
  en:{ contact:'Contact', contactS:'Questions, collabs, press', pass:'Shirtless Pass', passS:'No shirt? Play tonight with your friends', login:'Log in', me:'Profile', signup:'Create account', loginS:'Your profile, your shirts, your stats', signupS:'Got a shirt? Claim it here', meS:'Your picture, your shirts and your stats' },
  hu:{ contact:'Kapcsolat', contactS:'Kérdések, együttműködés, sajtó', pass:'Shirtless Pass', passS:'Nincs pólód? Játssz ma este a barátaiddal', login:'Belépés', me:'Profil', signup:'Fiók létrehozása', loginS:'A profilod, a pólóid, a statisztikáid', signupS:'Van pólód? Itt igényelheted', meS:'A fotód, a pólóid és a statisztikáid' },
  es:{ contact:'Contacto', contactS:'Preguntas, colaboraciones, prensa', pass:'Shirtless Pass', passS:'¿Sin camiseta? Juega esta noche con tus amigos', login:'Entrar', me:'Perfil', signup:'Crear cuenta', loginS:'Tu perfil, tus camisetas, tus estadísticas', signupS:'¿Tienes camiseta? Reclámala aquí', meS:'Tu foto, tus camisetas y tus estadísticas' }
};
const loggedIn = () => !!store.get('sb-jlnsqerwiwmbqpzzcskf-auth-token');
function paintAccount(){
  const a = ACCT[LANG] || ACCT.en, right = document.querySelector('.top .right'), menu = $('menu');
  if (window.STAGE) return;
  if (right && !$('acctBtn')){ const l = document.createElement('a'); l.id = 'acctBtn'; l.className = 'acct'; right.appendChild(l);  /* far right of the header */ }
  /* only once: mLogin never exists, so the old check let every repaint add a second set of empty rows */
  if (menu && !$('mPass')){
    /* Everything we add goes above the dark-mode row, so that row stays at the bottom. */
    const foot = menu.querySelector('.nightrow') || menu.querySelector('.foot');
    const mk = id => { const el = document.createElement('a'); el.id = id; el.innerHTML = '<span></span><small></small>'; menu.insertBefore(el, foot); return el; };
    mk('mPass'); mk('mSignup');
    /* The Wall belongs low in the menu, right above Contact. Profile is not in here at
       all any more: it's the highlighted button in the top right of the header. */
    const wall = menu.querySelector('a[href="#wall"], a[href="/#wall"], a[data-to="wall"]');
    if (wall) menu.insertBefore(wall, foot);
    mk('mContact');
  }
  const mc = $('mContact');
  if (mc){ mc.href = '/contact/'; mc.querySelector('span').textContent = a.contact; mc.querySelector('small').textContent = a.contactS; }
  const mp = $('mPass');
  if (mp){ mp.href = '/pass/'; mp.querySelector('span').textContent = a.pass; mp.querySelector('small').textContent = a.passS; }
  const btn = $('acctBtn');
  if (btn){
    btn.href = loggedIn() ? '/me/' : '/login/'; btn.textContent = loggedIn() ? a.me : a.login;
    const pic = store.get('sd_avatar');
    if (loggedIn() && pic && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(pic)){ const i = document.createElement('img'); i.src = pic; i.alt = ''; btn.prepend(i); btn.classList.add('withpic'); }
  }
  const ms = $('mSignup');
  if (ms){ ms.hidden = loggedIn(); ms.href = '/login/?mode=signup'; ms.querySelector('span').textContent = a.signup; ms.querySelector('small').textContent = a.signupS; }
}
/* ----- Shirtless Pass: while a night is live it is the home page, and a bar links back to it ----- */
function livePass(){ try{ const p = JSON.parse(store.get('sd_pass') || 'null'); return p && p.ends > Date.now() && loggedIn() ? p : null; }catch(e){ return null; } }
(function passTakeover(){
  const q = new URLSearchParams(location.search), home = location.pathname === '/' || location.pathname === '/index.html';
  if (q.has('home')){ try{ sessionStorage.setItem('sd_home_ok', '1'); }catch(e){} }
  let ok = false; try{ ok = !!sessionStorage.getItem('sd_home_ok'); }catch(e){}
  const p = livePass();
  if (home && p && !ok && !window.STAGE && !location.hash) location.replace('/pass/?n=' + encodeURIComponent(p.id));
})();
function paintPassBar(){
  const p = livePass(); let bar = $('passBar');
  if (!p || window.STAGE || location.pathname.startsWith('/p/')){ if (bar) bar.remove(); return; }
  if (!bar){ bar = document.createElement('a'); bar.id = 'passBar'; bar.className = 'passbar'; document.body.prepend(bar); }
  bar.href = '/pass/?n=' + encodeURIComponent(p.id);
  const ms = p.ends - Date.now(), h = Math.floor(ms / 36e5), m = Math.floor(ms / 6e4) % 60;
  bar.innerHTML = '<span>⏱ ' + h + 'h ' + m + 'm · <b></b></span><span>→</span>';
  bar.querySelector('b').textContent = p.name;
}
function applyLang(){
  paintAccount();
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = t(el.dataset.i18nAlt); });
  if (window.paintLangPick) paintLangPick();
  document.dispatchEvent(new Event('langchange'));
}
function initLang(dict){
  DICT = dict;
  window.paintLangPick = langPicker($('lang'), () => LANG, code => setLang(code));
  applyLang();
}

/* ----- backend (Google Apps Script) with demo fallback ----- */
const Demo = {
  _wall(){ try{ return JSON.parse(store.get('sd_demo_wall')||'[]'); }catch(e){ return []; } },
  getWall(){ return this._wall(); },
  postMessage(d){ const w = this._wall(), c = Date.now(), key = 'demo-' + c + '-' + Math.random().toString(36).slice(2); w.unshift({ text:d.text, ig:d.ig||'', created:c, key }); store.set('sd_demo_wall', JSON.stringify(w.slice(0,50))); return { key, created:c }; },
  deleteMessage(d){ store.set('sd_demo_wall', JSON.stringify(this._wall().filter(m => m.key !== d.key))); return true; },
  reportMessage(d){ store.set('sd_demo_wall', JSON.stringify(this._wall().filter(m => m.created !== d.created))); return true; },
  joinWaitlist(){ return true; },
  logEvent(){ return true; }
};
async function api(fn, data){
  if (!SD.API_URL) return Demo[fn](data||{});
  const res = fn === 'getWall'
    ? await fetch(SD.API_URL + '?fn=getWall&t=' + Date.now())
    : await fetch(SD.API_URL, { method:'POST', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(Object.assign({ fn, shirt: SHIRT || (refGet() || {}).id || '', lang:LANG }, data||{})) });
  const j = await res.json();
  if (!j.ok) throw new Error(j.error || 'error');
  return j.data;
}
/* the hidden /stage/ preview never writes scan stats */
function track(type, extra){
  if (SD.API_URL && !window.STAGE) api('logEvent', Object.assign({ type }, extra||{})).catch(()=>{});
  gaEvent(type, extra);
}

/* ----- Google Analytics 4, only after a clear "OK" -----
   Nothing from Google loads until the visitor taps OK (Consent Mode v2, basic). "No thanks" is the same size and colour.
   The choice is remembered for 12 months; /privacy/ has a button to change it. */
const CONSENT_TEXT = {
  en:{ q:'Can we count your visit with Google Analytics? It helps us improve STREETDARE.', yes:'OK', no:'No thanks', more:'Details' },
  es:{ q:'¿Podemos contar tu visita con Google Analytics? Nos ayuda a mejorar STREETDARE.', yes:'Vale', no:'No, gracias', more:'Detalles' },
  hu:{ q:'Megszámolhatjuk a látogatásodat a Google Analyticsszel? Ezzel segítesz jobbá tenni a STREETDARE-t.', yes:'Mehet', no:'Inkább ne', more:'Részletek' }
};
function consentGet(){
  try{ const c = JSON.parse(store.get('sd_consent') || 'null'); if (c && Date.now() - c.at < 365 * 864e5) return c.v; }catch(e){}
  return null;
}
function consentSet(v){ store.set('sd_consent', JSON.stringify({ v, at: Date.now() })); }
let gaReady = false;
const analyticsOn = () => !!(SD.GTM_ID || SD.GA_ID) && !window.STAGE;
function gaLoad(){
  if (gaReady || !analyticsOn()) return; gaReady = true;
  setTimeout(() => { const q = gaPending; gaPending = []; q.forEach(([n, x]) => gaEvent(n, x)); }, 0);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  gtag('consent', 'default', { analytics_storage:'granted', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied' });
  if (SD.GTM_ID){
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(SD.GTM_ID); document.head.appendChild(g);
    return;
  }
  gtag('js', new Date());
  gtag('config', SD.GA_ID, { anonymize_ip: true, page_path: location.pathname + location.hash });
  const sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(SD.GA_ID); document.head.appendChild(sc);
}
/* Events from before the answer wait here, in this page only (nothing stored, nothing sent).
   If they tap OK they go to Google with the rest of the visit; if not, they're dropped. */
let gaPending = [];
function gaEvent(name, extra){
  if (!gaReady){ if (analyticsOn() && !consentGet() && gaPending.length < 60) gaPending.push([name, extra]); return; }
  const p = {}; if (typeof SHIRT !== 'undefined' && SHIRT) p.shirt = SHIRT.toLowerCase(); if (extra && 'verified' in extra) p.verified = !!extra.verified;
  if (SD.GTM_ID) dataLayer.push(Object.assign({ event: 'sd_' + name }, p));
  else if (window.gtag) gtag('event', 'sd_' + name, p);
}
function consentAsk(dim, then){
  if (!analyticsOn() || consentGet() || $('consent')) return then && then();
  const c = CONSENT_TEXT[LANG] || CONSENT_TEXT.en, base = location.pathname.split('/').length > 2 ? '../' : '';
  const box = document.createElement('div'); box.id = 'consent'; box.className = 'consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-live', 'polite');
  box.innerHTML = '<p>' + c.q + ' <a href="' + base + 'privacy/#cookies">' + c.more + '</a></p><div class="cbtns"><button type="button" data-v="denied">' + c.no + '</button><button type="button" data-v="granted">' + c.yes + '</button></div>';
  box.querySelectorAll('button').forEach(b => b.onclick = () => { consentSet(b.dataset.v); box.remove(); const d = $('consentDim'); if (d) d.remove(); if (b.dataset.v !== 'granted') gaPending = []; if (b.dataset.v === 'granted') gaLoad(); if (then) then(); });
  if (dim){ const d = document.createElement('div'); d.id = 'consentDim'; d.className = 'consentdim'; document.body.appendChild(d); box.classList.add('raised'); }
  document.body.appendChild(box);
}
/* the scan page asks at a moment of its choosing, over a dimmed screen, then carries on */
function consentGate(then){
  if (!analyticsOn() || consentGet()) return then();
  if ($('consent')) $('consent').remove();
  consentAsk(true, then);
}
function consentInit(){
  if (!analyticsOn()) return;
  if (consentGet() === 'granted') return gaLoad();
  if (consentGet() === 'denied') return;
  if (window.SD_CONSENT_LATER) return;
  setTimeout(() => consentAsk(), 900);
}
window.addEventListener('hashchange', () => { if (gaReady && !SD.GTM_ID && window.gtag) gtag('event', 'page_view', { page_path: location.pathname + location.hash }); });
function consentReset(){ try{ localStorage.removeItem('sd_consent'); }catch(e){} location.reload(); }

/* ----- Supabase database (decks, shirts, live stats for /admin) -----
   The publishable key is meant to be public: the database's own rules decide what it can do.
   If the database is unreachable the site keeps working with the decks in js/quests.js. */
const SB = { url: 'https://jlnsqerwiwmbqpzzcskf.supabase.co', key: 'sb_publishable_zWPRZvdU4QyCI5hlmAvCWA_Mz7_koXT' };
async function sbGet(path, ms){
  const ctl = window.AbortController ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), ms || 4000);
  try{
    const res = await fetch(SB.url + '/rest/v1/' + path, { headers:{ apikey: SB.key }, signal: ctl && ctl.signal });
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } finally { if (timer) clearTimeout(timer); }
}
function deviceId(){
  let d = store.get('sd_device');
  if (!d){ d = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2); store.set('sd_device', d); }
  return d;
}
/* the phone's timezone (e.g. Europe/Madrid): tells us roughly where a scan happened, without IP or GPS */
function phoneTz(){ try{ return (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40) || null; }catch(e){ return null; } }
/* an owner looking at their own scan page (?mine=1, from "Try a dare"): nothing is counted */
const MINE_PREVIEW = new URLSearchParams(location.search).get('mine') === '1';
function sbLog(event, extra){
  const s = SHIRT.toLowerCase();
  if (window.STAGE || MINE_PREVIEW || !s || s === 'demo') return;
  /* someone who said they're not with the wearer: only their 'remote' answer is logged, so the wearer's stats stay real */
  if (window.SD_REMOTE && event !== 'remote') return;
  fetch(SB.url + '/rest/v1/play_events', {
    method:'POST', keepalive:true,
    headers:{ apikey: SB.key, 'Content-Type':'application/json', Prefer:'return=minimal' },
    body: JSON.stringify(Object.assign({ event, shirt_id: s, device_id: deviceId(), lang: LANG, tz: phoneTz() }, extra||{}))
  }).catch(()=>{});
}

/* ----- email sign-up forms (any <form class="wl">) ----- */
const WL_TEXT = {
  en:{ ctry:'Where do you live now? (optional)', ctryNone:'No country with that name', ship:'We start in Spain and Hungary. Shipping to more countries coming soon.', member:'You’re already in the STREETDARE community ✓', optL:'Email me so I don’t miss new shirts, decks, features and events', optOn:'You’re on the list ✓', optFail:'Your login has run out. <a href="{login}">Log in again</a> and you can switch this on.', note:'One email when the shirts are ready, plus new decks, features and events now and then. No spam, unsubscribe with one reply. <a href="/privacy/">Privacy</a>', ph:'Your email', send:'Join & get the drop alert 🎟️', sending:'Sending…', ok:'You’re in 🎉 Welcome to the STREETDARE community. You won’t miss the launch.', bad:'That email doesn’t look right.', err:'Couldn’t connect. Try again.', demo:'Demo mode - sign-ups are not being saved yet.' },
  hu:{ ctry:'Hol élsz most? (nem kötelező)', ctryNone:'Nincs ilyen nevű ország', ship:'Spanyolországban és Magyarországon kezdünk. Hamarosan több országba is szállítunk.', member:'Már a STREETDARE közösség tagja vagy ✓', optL:'Írjatok, hogy ne maradjak le az új pólókról, paklikról, funkciókról és eseményekről', optOn:'Fent vagy a listán ✓', optFail:'Lejárt a bejelentkezésed. <a href="{login}">Lépj be újra</a>, és bekapcsolhatod.', note:'Egy e-mail, amikor kijönnek a pólók, és néha hírek az új paklikról, funkciókról és eseményekről. Spam nincs, egy válasszal leiratkozhatsz. <a href="/privacy/">Adatvédelem</a>', ph:'Az e-mail-címed', send:'Feliratkozom az értesítőre 🎟️', sending:'Küldés…', ok:'Bent vagy 🎉 Üdv a STREETDARE közösségben! Nem maradsz le az indulásról.', bad:'Ez az e-mail-cím nem tűnik jónak.', err:'Nem sikerült csatlakozni. Próbáld újra.', demo:'Demó mód: a feliratkozásokat még nem mentjük.' },
  es:{ ctry:'¿Dónde vives ahora? (opcional)', ctryNone:'No hay ningún país con ese nombre', ship:'Empezamos en España y Hungría. Pronto enviaremos a más países.', member:'Ya estás en la comunidad STREETDARE ✓', optL:'Escribidme para no perderme camisetas, barajas y funciones nuevas, ni eventos', optOn:'Estás en la lista ✓', optFail:'Tu sesión ha caducado. <a href="{login}">Vuelve a entrar</a> y podrás activarlo.', note:'Un email cuando salgan las camisetas y, de vez en cuando, novedades sobre barajas, funciones y eventos. Sin spam, te das de baja con una respuesta. <a href="/privacy/">Privacidad</a>', ph:'Tu email', send:'Únete y recibe el aviso 🎟️', sending:'Enviando…', ok:'Ya estás dentro 🎉 Te damos la bienvenida a la comunidad STREETDARE. No te vas a perder el lanzamiento.', bad:'Ese email no parece correcto.', err:'No se pudo conectar. Inténtalo otra vez.', demo:'Modo demo - todavía no se guardan los registros.' }
};
/* ----- consent log: every waitlist sign-up and email switch is saved with the exact wording shown ----- */
const plainText = h => { const d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
async function sbRpc(fn, args, token){
  const r = await fetch(SB.url + '/rest/v1/rpc/' + fn, { method:'POST',
    headers: Object.assign({ apikey: SB.key, 'Content-Type':'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: JSON.stringify(args) });
  if (!r.ok) throw new Error('rpc ' + r.status);
  return r.json();
}
function initWaitlist(){
  /* account holders are already members: no email form, just a pointer to the email switch in their profile */
  if (loggedIn() && !window.STAGE){ initMemberOptIn(); return; }
  document.querySelectorAll('form.wl').forEach(form => {
    const input = form.querySelector('input'), btn = form.querySelector('button');
    const err = form.querySelector('.wlerr'), demo = form.parentElement.querySelector('.demo');
    const label = () => form.dataset.send ? t(form.dataset.send) : WL_TEXT[LANG].send;
    const paint = () => { const w = WL_TEXT[LANG]; input.placeholder = w.ph; if (!btn.disabled) btn.textContent = label(); if (demo){ demo.textContent = w.demo; demo.hidden = !!SD.API_URL; } };
    /* optional country, searchable, never pre-filled */
    let ctry = null;
    if (typeof sdCountryCombo === 'function'){
      const box = document.createElement('div'); box.className = 'wlc';
      ctry = document.createElement('select'); ctry.setAttribute('aria-label', 'Country');
      const ship = document.createElement('p'); ship.className = 'wlship';
      box.appendChild(ctry); box.appendChild(ship); input.after(box);
      const cw = () => WL_TEXT[LANG] || WL_TEXT.en;
      sdFillCountries(ctry, LANG, '');
      sdCountryCombo(ctry, { placeholder: () => cw().ctry, none: () => cw().ctryNone });
      const paintC = () => { sdFillCountries(ctry, LANG, ''); ship.textContent = cw().ship; ctry._sdCombo.sync(); };
      document.addEventListener('langchange', paintC); paintC();
    }
    const note = document.createElement('p'); note.className = 'wlnote'; form.after(note);
    const paintNote = () => { note.innerHTML = (WL_TEXT[LANG] || WL_TEXT.en).note; };
    document.addEventListener('langchange', paintNote); paintNote();
    document.addEventListener('langchange', paint); paint();
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const w = WL_TEXT[LANG], v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){ err.textContent = w.bad; err.hidden = false; return; }
      err.hidden = true; btn.disabled = true; btn.textContent = w.sending;
      try{
        const src = (window.STAGE ? 'stage-' : '') + (form.dataset.source||'');
        const wording = label() + ' | ' + plainText((WL_TEXT[LANG] || WL_TEXT.en).note);
        const res = await Promise.allSettled([
          window.STAGE ? Promise.reject('stage') : sbRpc('join_waitlist', { p_email: v, p_wording: wording, p_lang: LANG, p_page: location.pathname, p_source: src, p_country: (ctry && ctry.value) || null }),
          api('joinWaitlist', { email:v, source: src, country: (ctry && ctry.value) || '' })
        ]);
        if (!res.some(x => x.status === 'fulfilled')) throw new Error('both failed');
        store.set('sd_joined','1');
        document.querySelectorAll('form.wl').forEach(f => { const p = document.createElement('p'); p.className = 'wlmsg'; p.textContent = w.ok; f.replaceWith(p); });
        document.querySelectorAll('.wlnote').forEach(n => n.remove());
      }catch(x){ err.textContent = w.err; err.hidden = false; btn.disabled = false; btn.textContent = label(); }
    });
  });
}

/* ----- logged-in members: a switch right where the email form would be, saved straight to their profile ----- */
/* login sessions last an hour; outside /me nobody refreshes them, so do it here when needed */
const SB_KEY = 'sb-jlnsqerwiwmbqpzzcskf-auth-token';
async function sbSession(){
  let x = null;
  try{ x = JSON.parse(store.get(SB_KEY) || 'null'); }catch(e){}
  if (!x || !x.user) return null;
  if (x.access_token && (x.expires_at || 0) * 1000 > Date.now() + 60000) return x;
  if (!x.refresh_token) return null;
  try{
    const r = await fetch(SB.url + '/auth/v1/token?grant_type=refresh_token', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' }, body: JSON.stringify({ refresh_token: x.refresh_token }) });
    if (!r.ok) return null;
    const n = await r.json();
    if (!n.expires_at && n.expires_in) n.expires_at = Math.floor(Date.now() / 1000) + n.expires_in;
    store.set(SB_KEY, JSON.stringify(n));
    return n.access_token && n.user ? n : null;
  }catch(e){ return null; }
}
async function initMemberOptIn(){
  const w = () => WL_TEXT[LANG] || WL_TEXT.en;
  let ses = await sbSession();
  const failMsg = () => w().optFail.replace('{login}', '/login/?next=' + encodeURIComponent(location.pathname + location.search));
  let on = false;
  if (ses){
    try{
      const r = await fetch(SB.url + '/rest/v1/profiles?select=marketing_opt_in&id=eq.' + ses.user.id, { headers:{ apikey: SB.key, Authorization: 'Bearer ' + ses.access_token } });
      const d = r.ok ? await r.json() : []; on = !!(d[0] && d[0].marketing_opt_in);
    }catch(e){}
  }
  document.querySelectorAll('form.wl').forEach(form => {
    const box = document.createElement('div'); box.className = 'wlmember';
    box.innerHTML = '<p class="wlmsg"></p><label class="tog optin"><input type="checkbox"><span></span></label><p class="wlnote"></p>';
    form.replaceWith(box);
    const cp = box.parentElement && box.parentElement.querySelector('.coupon'); if (cp) cp.hidden = true;
    const cb = box.querySelector('input'); cb.checked = on;
    const paint = () => { box.querySelector('.wlmsg').textContent = w().member; box.querySelector('span').textContent = cb.checked ? w().optOn : w().optL; box.querySelector('.wlnote').innerHTML = w().note; };
    paint(); document.addEventListener('langchange', paint);
    if (!ses){ box.querySelector('.optin').hidden = true; box.querySelector('.wlnote').innerHTML = failMsg(); return; }
    cb.onchange = async () => {
      const v = cb.checked; paint();
      try{
        ses = await sbSession(); if (!ses) throw 0;
        const ok = await sbRpc('record_consent', { p_granted: v, p_wording: w().optL + ' [' + (v ? 'switched on' : 'switched off') + '] ' + plainText(w().note), p_lang: LANG, p_page: location.pathname, p_source: 'member-switch' }, ses.access_token);
        if (ok !== 'ok') throw 0;
        document.querySelectorAll('.wlmember input').forEach(x => { x.checked = v; });
        document.dispatchEvent(new Event('langchange'));
        if (v) track('optin', {});
      }catch(e){ cb.checked = !v; paint(); box.querySelector('.wlnote').innerHTML = failMsg(); }
    };
  });
}

/* ----- "add your dare to the deck" forms (any <form class="dareform">) -----
   Ideas land in the Events tab of the Sheet with type "dare_idea" (stage: "dare_idea_stage"),
   the dare in the "quest" column and the optional @ after a " | ". No backend change needed. */
function initDareForms(){
  document.querySelectorAll('form.dareform').forEach(form => {
    const ta = form.querySelector('textarea'), ig = form.querySelector('input'), btn = form.querySelector('button'), msg = form.querySelector('.daremsg');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const v = ta.value.trim().replace(/\s+/g,' ').slice(0,170); if (v.length < 6){ ta.focus(); return; }
      const at = (ig.value.trim().replace(/^@/,'').match(/^[\w.]{1,30}$/) || [''])[0];
      btn.disabled = true; btn.textContent = t('dareSending');
      try{
        await api('logEvent', { type: window.STAGE ? 'dare_idea_stage' : 'dare_idea', quest: v + (at ? ' | @' + at : '') });
        ta.value = ''; ig.value = ''; msg.textContent = t('dareOk'); msg.hidden = false; setTimeout(() => { msg.hidden = true; }, 6000);
      }catch(x){ msg.textContent = t('dareErr'); msg.hidden = false; }
      btn.disabled = false; btn.textContent = t('dareSend');
    });
  });
}

/* ----- the hamburger opens AND closes the menu -----
   While it is open the header steps aside (see body.menuopen in the CSS), so the top of the
   screen is just the burger and the menu's own close, with nothing of the page showing
   through behind them. */
(function(){
  const menu = document.getElementById('menu'), burger = document.getElementById('burger');
  if (!menu || !burger) return;
  const head = document.querySelector('header.top');
  function set(on){
    menu.hidden = !on;
    document.body.classList.toggle('menuopen', on);
    if (on && head) head.classList.remove('hid');   /* never open it onto a hidden header */
  }
  window.sdMenu = { open: () => set(true), close: () => set(false), toggle: () => set(menu.hidden) };
  burger.addEventListener('click', () => window.sdMenu.toggle());
  const x = document.getElementById('menuClose');
  if (x) x.addEventListener('click', () => window.sdMenu.close());
  menu.addEventListener('click', e => { if (e.target.closest('a')) window.sdMenu.close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) window.sdMenu.close(); });
})();

/* ----- the background on every page: big soft stars and a few QR pixels ----- */
(function(){
  const NS = 'http://www.w3.org/2000/svg';
  /* the logo star (outline, traced from Aron's logo file, 27 Nov) everywhere; the fat filled star stays on /nights/ */
  const OUTLINE = 'M16.3 99.3C14.0 98.7 12.6 96.5 12.2 92.8C11.8 89.3 12.2 85.2 13.5 79.1C14.8 73.5 14.9 72.8 14.8 72.7C14.8 72.7 14.3 72.4 13.7 72.2C7.4 69.4 3.0 66.0 1.1 62.5C-0.1 60.2 -0.2 57.2 0.7 54.6C2.2 50.7 5.3 47.2 10.0 43.8C12.9 41.8 17.3 39.4 23.1 36.7C24.5 36.0 25.8 35.4 25.8 35.4C25.9 35.3 26.1 34.7 26.3 34.0C27.7 29.8 30.6 22.3 32.5 17.9C37.5 6.5 41.1 1.8 45.4 0.6C46.2 0.4 47.8 0.4 48.7 0.7C51.0 1.3 53.2 2.6 55.6 4.9C58.8 8.1 61.5 11.9 65.8 19.6C66.6 21.0 67.3 22.2 67.4 22.2C67.4 22.3 68.5 22.1 69.7 21.8C80.8 19.7 87.6 19.3 92.7 20.7C95.1 21.3 97.2 22.6 98.4 24.1C98.9 24.8 99.5 26.0 99.7 26.8C100.0 27.8 99.9 29.5 99.7 30.8C99.0 34.0 96.8 37.8 93.2 42.1C91.4 44.4 85.5 50.1 82.6 52.5L82.4 52.7L84.0 56.7C86.5 62.4 88.7 67.8 89.7 70.6C92.3 77.4 93.5 82.8 93.2 86.2C92.8 89.8 91.2 92.4 88.3 93.8C85.2 95.3 81.3 95.4 75.4 94.1C69.7 93.0 62.4 90.7 51.9 86.8C46.6 84.9 44.5 84.2 44.4 84.2C44.3 84.3 43.7 84.7 42.9 85.3C35.2 91.2 28.7 95.4 24.2 97.6C22.6 98.3 21.6 98.7 20.2 99.1C19.0 99.4 17.2 99.5 16.3 99.3ZM21.6 93.9C23.5 93.2 26.5 91.5 30.4 88.8C33.4 86.7 39.1 82.3 39.1 82.2C39.0 82.1 38.6 82.0 38.2 81.8C37.7 81.6 36.1 81.0 34.5 80.5C30.2 79.0 26.4 77.5 23.0 76.2C21.4 75.5 20.0 75.0 19.9 75.0C19.8 75.0 18.2 81.7 17.8 83.9C17.3 86.7 17.2 89.9 17.5 91.4C18.1 93.9 19.3 94.6 21.6 93.9ZM83.2 88.9C85.7 88.6 86.7 87.3 87.0 84.6C87.3 81.7 86.2 76.7 84.0 70.9C81.4 64.1 78.2 56.7 78.0 56.7C77.9 56.7 77.0 57.4 76.0 58.4C74.9 59.3 73.7 60.3 73.3 60.7C72.9 61.0 71.7 62.0 70.6 63.0C66.2 66.7 58.0 73.5 51.9 78.3C50.6 79.3 49.6 80.1 49.6 80.1C49.6 80.2 59.1 83.4 62.5 84.4C72.3 87.4 76.0 88.3 80.9 88.9C81.5 89.0 82.5 89.0 83.2 88.9ZM44.7 77.8C46.8 76.1 49.8 73.7 51.9 71.9C54.1 70.1 55.3 69.1 57.0 67.8C57.2 67.6 58.6 66.4 60.2 65.2C65.5 60.9 68.3 58.5 73.5 53.9C75.6 52.0 76.0 51.7 75.9 51.5C75.8 51.1 72.3 43.8 70.8 40.7C69.1 37.3 66.6 32.6 65.3 30.3C64.8 29.5 64.4 28.7 64.3 28.4C64.1 28.2 64.0 28.0 63.9 28.0C63.4 28.0 58.3 29.3 55.7 30.0C49.0 31.9 41.7 34.3 35.3 36.7C32.2 37.9 30.8 38.5 30.7 38.6C30.6 38.7 29.9 40.7 29.1 43.2C27.5 47.9 27.3 48.5 26.5 51.1C25.6 54.2 25.4 54.8 24.6 57.6C22.4 65.1 21.3 69.3 21.4 69.4C21.6 69.5 26.1 71.4 29.0 72.6C32.1 73.8 34.0 74.5 38.1 76.0C43.1 77.8 44.0 78.1 44.1 78.1C44.2 78.1 44.5 78.0 44.7 77.8ZM17.1 63.7C18.5 58.3 19.9 53.3 22.6 45.4C23.2 43.4 23.8 41.7 23.7 41.7C23.7 41.7 18.9 44.0 17.8 44.6C14.2 46.7 11.9 48.3 9.7 50.5C7.9 52.2 6.7 53.9 6.2 55.4C5.9 56.2 5.8 57.6 6.0 58.3C6.7 60.5 8.9 62.8 12.7 65.0C13.7 65.6 16.1 66.9 16.2 66.9C16.3 66.8 16.7 65.4 17.1 63.7ZM82.8 45.3C87.8 40.2 91.1 35.6 92.4 32.0C92.7 31.1 92.7 30.8 92.7 29.9C92.7 29.0 92.7 28.9 92.4 28.4C91.6 27.0 89.8 26.1 86.6 25.6C85.1 25.3 80.3 25.3 78.2 25.6C75.3 25.9 70.1 26.7 69.9 26.8C69.9 26.8 70.7 28.3 71.6 30.1C74.4 35.4 76.7 40.1 79.1 45.4C79.6 46.5 80.1 47.5 80.1 47.6L80.2 47.8L80.5 47.5C80.7 47.4 81.7 46.4 82.8 45.3ZM36.2 31.2C42.2 28.9 52.0 25.9 59.7 24.0L61.6 23.6L61.3 23.1C61.1 22.9 60.5 21.8 59.9 20.8C55.9 14.1 53.5 10.6 51.0 8.2C49.0 6.2 47.6 5.7 46.2 6.4C43.4 7.8 38.8 16.5 33.6 30.5C33.2 31.5 32.9 32.3 32.9 32.4C32.9 32.4 33.2 32.3 33.5 32.2C33.9 32.1 35.1 31.6 36.2 31.2Z';
  const FILLED = 'M96.3 34.8 L94.9 33.4 L92.6 32.0 L83.2 28.4 L76.6 26.7 L69.9 25.4 L66.9 19.8 L64.2 15.2 L61.8 11.9 L59.9 9.6 L57.6 7.4 L55.3 5.7 L53.3 4.7 L50.8 4.2 L48.4 4.4 L45.8 5.4 L44.0 6.5 L41.2 9.2 L37.4 14.1 L33.1 20.8 L31.7 23.5 L31.2 24.0 L23.6 24.8 L17.3 26.0 L12.3 27.8 L9.1 29.3 L6.4 30.9 L3.8 33.4 L3.0 34.6 L2.4 36.0 L2.0 37.4 L2.0 40.2 L2.9 43.5 L4.8 47.3 L8.1 51.8 L16.4 60.3 L16.4 60.9 L14.6 66.5 L13.1 72.4 L10.9 83.2 L10.5 86.6 L10.5 88.7 L10.9 90.9 L11.8 92.9 L12.5 93.7 L14.0 94.7 L17.2 95.6 L21.8 95.6 L26.0 94.9 L30.9 93.6 L36.1 91.8 L45.6 87.7 L51.8 84.6 L52.3 84.6 L63.0 90.0 L68.6 92.5 L72.4 93.8 L76.7 94.8 L79.4 94.9 L81.1 94.6 L82.8 93.7 L84.2 92.0 L85.0 89.9 L85.4 87.9 L85.6 83.4 L85.4 80.2 L84.6 74.2 L82.3 63.2 L87.1 57.9 L91.3 52.9 L94.9 47.8 L96.7 44.6 L97.6 41.9 L97.9 38.9 L97.3 36.5Z';
  const STAR = location.pathname.startsWith('/nights') ? FILLED : OUTLINE;

  /* x, y, size, rotation, red */
  const stars = [
    [ -40,  40, 300, -12, false],
    [ 250, 150, 210,  18, true ],
    [  20, 430, 380,   7, false],
    [ 255, 600, 240, -22, false],
    [ -60, 720, 300,  14, true ],
    [ 170, 300, 120,  -6, false]
  ];
  /* x, y, cell size, the rows of the little QR block */
  const pixels = [
    [ 300,  60, 9, ['1011','0110','1101','0011'], false],
    [  26, 250, 8, ['110','011','101'],           true ],
    [ 320, 470, 9, ['0110','1011','1100'],        false],
    [  40, 820, 8, ['101','110','011','101'],     false]
  ];

  let gfx = '<defs><path id="sdst" fill-rule="evenodd" d="' + STAR + '"/></defs>';
  for (const [x, y, size, rot, red] of stars){
    gfx += '<use href="#sdst" class="st' + (red ? ' red' : '') + '" x="0" y="0" width="100" height="100" ' +
           'transform="translate(' + x + ' ' + y + ') rotate(' + rot + ' 50 50) scale(' + (size / 100) + ')"/>';
  }
  for (const [x, y, cell, rows, red] of pixels){
    let block = '';
    rows.forEach((row, r) => [...row].forEach((on, c) => {
      if (on === '1') block += '<rect x="' + (x + c * cell) + '" y="' + (y + r * cell) + '" width="' + (cell - 1.5) + '" height="' + (cell - 1.5) + '" rx="1"/>';
    }));
    gfx += '<g class="px' + (red ? ' red' : '') + '">' + block + '</g>';
  }

  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'bgmap');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('viewBox', '0 0 390 844');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  svg.innerHTML = gfx;
  document.body.prepend(svg);
})();

/* ----- tap a profile picture to see it big; small info pop-up ----- */
function sdModal(inner, cls){
  const m = document.createElement('div'); m.className = 'sdmodal ' + (cls || ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = '<div class="sdmodal-in">' + inner + '</div>';
  const close = () => { m.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', esc);
  document.body.appendChild(m);
  const f = m.querySelector('button'); if (f) f.focus();
  return m;
}
/* every picture on the site opens full screen: js/zoom.js, on every page */
function openPhoto(src, alt){ if (window.sdZoom) sdZoom.show(src, alt); }
function openInfo(text){
  const m = sdModal('<p></p><button class="btn red" type="button" data-close></button>', 'info');
  m.querySelector('p').textContent = text; m.querySelector('button').textContent = t('gotIt') || 'OK';
}

/* ===== Logged-in homepage: a summary of your nights on top, the normal homepage below =====
   Shirt owners see tonight (if a night is running) or their last night; people who saved an
   encounter see their memories. Everything links to /nights/. (Aron, 26 Nov: replaces sending
   owners straight to /nights/.) */
(function nightsCard(){
  const home = document.getElementById('v-home');
  if (!home || !loggedIn() || window.STAGE) return;
  const NC = {
    en:{ live:'LIVE NOW', tonight:'Your shirt is out tonight', last:'Your last night', mem:'Your STREETDARE memories', people:'new people met', dares:'dares done', enc:'saved encounters', open:'Your nights →', since:'since {t}', all:'Your STREETDARE nights', nights:'nights out' },
    es:{ live:'EN DIRECTO', tonight:'Tu camiseta está fuera esta noche', last:'Tu última noche', mem:'Tus recuerdos STREETDARE', people:'personas nuevas', dares:'retos hechos', enc:'encuentros guardados', open:'Tus noches →', since:'desde las {t}', all:'Tus noches STREETDARE', nights:'noches' },
    hu:{ live:'ÉLŐ', tonight:'Ma este kint van a pólód', last:'Az utolsó estéd', mem:'A STREETDARE emlékeid', people:'új ember', dares:'kihívás', enc:'elmentett találkozás', open:'Az estéid →', since:'{t} óta', all:'A STREETDARE estéid', nights:'este' } };
  let data = null, sess = null;
  const loc = () => LANG === 'hu' ? 'hu-HU' : LANG === 'es' ? 'es-ES' : 'en-GB';
  function nights(ev){
    const items = (ev || []).map(e => ({ e: e.e, d: e.d, at: +new Date(e.at) })).sort((a, b) => a.at - b.at), out = [];
    let cur = null;
    items.forEach(it => { if (!cur || it.at - cur.end > 6 * 3600e3){ cur = { start: it.at, end: it.at, ev: [] }; out.push(cur); } cur.ev.push(it); cur.end = it.at; });
    out.forEach(n => { const done = n.ev.filter(e => e.e === 'done'); n.dares = done.length; n.people = new Set(done.map(e => e.d)).size; });
    return out.filter(n => n.ev.some(e => e.e === 'scan' || e.e === 'done')).reverse();
  }
  function paint(){
    if (!data) return;
    const c = NC[LANG] || NC.en;
    let el = document.getElementById('nightsCard');
    let html = '';
    const ns = nights(data.home && data.home.events), owner = !!(data.home && data.home.shirts && data.home.shirts.length);
    /* "Your last night" only when it really was last night (or earlier tonight); an older night isn't shown here (Aron, 28 Nov) */
    const nday = ms => new Date(ms - 6 * 3600e3).toLocaleDateString('en-CA', { timeZone:'Europe/Madrid' });
    const recent = n => !!n && [nday(Date.now()), nday(Date.now() - 24 * 3600e3)].includes(nday(n.start));
    const live = ns[0] && Date.now() - ns[0].end < 3 * 3600e3 ? ns[0] : null, last = recent(live ? ns[1] : ns[0]) ? (live ? ns[1] : ns[0]) : null;
    const one = (k, v) => v === 1 && LANG === 'en' ? ({ people:'new person met', dares:'dare done' })[k] : c[k];
    const nums = n => '<div class="nc-nums"><span><b>' + n.people + '</b> ' + one('people', n.people) + '</span><span><b>' + n.dares + '</b> ' + one('dares', n.dares) + '</span></div>';
    const day = n => { const d = new Date(n.start - 6 * 3600e3).toLocaleDateString(loc(), { weekday:'long', day:'numeric', month:'short' }); return d.charAt(0).toUpperCase() + d.slice(1); };
    const hm = ms => new Date(ms).toLocaleTimeString(loc(), { hour:'2-digit', minute:'2-digit' });
    if (owner && live) html += '<div class="nc-row live"><small><i class="nc-dot"></i>' + c.live + '</small><b>' + c.tonight + ' · ' + c.since.replace('{t}', hm(live.start)) + '</b>' + nums(live) + '</div>';
    /* nothing happened that night (no dares, nobody met): don't show it (Aron, 30 Nov) */
    if (owner && last && (last.dares || last.people)) html += '<div class="nc-row"><small>' + c.last + '</small><b>' + day(last) + '</b>' + nums(last) + '</div>';
    /* owners always get the card, so the app's home shows their nights even after a quiet week (Aron, 8 Dec) */
    if (owner && !html){
      const tot = ns.reduce((a, n) => ({ people: a.people + n.people, dares: a.dares + n.dares }), { people: 0, dares: 0 });
      html += '<div class="nc-row"><small>' + c.all + '</small><b>' + ns.length + ' ' + c.nights + '</b>' + nums(tot) + '</div>';
    }
    const mem = (data.mine || []).length;
    if (!owner && mem) html += '<div class="nc-row"><small>' + c.mem + '</small><b>' + mem + ' ' + c.enc + '</b></div>';
    if (!html){ if (el) el.remove(); return; }
    if (!el){ el = document.createElement('a'); el.id = 'nightsCard'; el.className = 'nightscard'; el.href = '/nights/'; home.insertBefore(el, home.firstChild); }
    el.innerHTML = html + '<span class="nc-open">' + c.open + '</span>';
    /* shirt owners: offer the "someone scanned you" notification right under the card */
    if (owner && sess && window.sdPushOffer) sdPushOffer({ after: el, token: sess.access_token, uid: sess.user.id, lang: LANG });
  }
  setTimeout(() => sbSession().then(s => {
    if (!s) return;
    sess = s;
    const h = { apikey: SB.key, Authorization: 'Bearer ' + s.access_token, 'Content-Type':'application/json' };
    const rpc = fn => fetch(SB.url + '/rest/v1/rpc/' + fn, { method:'POST', headers: h, body: '{}' }).then(r => r.ok ? r.json() : null).catch(() => null);
    return Promise.all([rpc('owner_home'), rpc('my_encounters')]).then(([home, mine]) => { data = { home, mine }; paint(); });
  }).catch(() => {}), 0);
  document.addEventListener('langchange', paint);
})();

/* "Try a dare" for someone logged in with a shirt opens THEIR scan page, so they see what people
   see when they scan them (Aron, 30 Nov). Nothing is counted there (?mine=1). Everyone else
   keeps the demo. */
(function myScanPage(){
  const KEY = 'sd_myshirt';
  const mine = () => { try{ return sessionStorage.getItem(KEY) || ''; }catch(e){ return ''; } };
  const ownHome = s => fetch(SB.url + '/rest/v1/rpc/owner_home', { method:'POST', headers:{ apikey: SB.key, Authorization:'Bearer ' + s.access_token, 'Content-Type':'application/json' }, body:'{}' })
    .then(r => r.ok ? r.json() : null).then(h => { if (!h) return ''; const id = (h.shirts && h.shirts[0]) || '-'; try{ sessionStorage.setItem(KEY, id); }catch(e){} return id; });
  const go = id => { location.href = '/p/?s=' + encodeURIComponent(id) + '&mine=1'; };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="p/?s=demo"]'); if (!a) return;
    const id = mine();
    if (id && id !== '-'){ e.preventDefault(); return go(id); }
    /* logged in but the shirt isn't known yet in this tab (new tab, home-screen app, a quick tap):
       look it up now instead of falling back to the demo (Aron, 17 Dec) */
    if (id === '-' || typeof loggedIn !== 'function' || !loggedIn()) return;
    e.preventDefault();
    const demoHref = a.href;
    sbSession().then(s => s ? ownHome(s) : '-').then(x => x && x !== '-' ? go(x) : (location.href = demoHref)).catch(() => { location.href = demoHref; });
  }, true);
  if (mine() || typeof loggedIn !== 'function' || !loggedIn()) return;
  setTimeout(() => sbSession().then(s => {
    if (!s) return;
    return ownHome(s);
  }).catch(() => {}), 300);
})();
