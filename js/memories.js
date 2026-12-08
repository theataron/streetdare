/* ===== STREETDARE - memories on the scan page =====
   After a code-confirmed yes, a dare can save something for the memory: a photo, who won, a short
   answer. Those have to be filled in before "We did it". Then "Say goodbye" lets the scanner leave
   a photo together, a message for tomorrow and their contacts, and save the encounter for themselves.
   Loaded after js/play.js and uses its globals (current, verified, owner, who, show, practice …). */
(function(){
const MEM = {
  en:{ photoL:'Take the photo for this dare', photoBtn:'Open camera', retake:'Take another', winL:'Who won?', you:'You', hintPhoto:'Take the photo to finish.', hintWin:'Tap who won to finish.', hintAns:'Fill this in to finish.', ansYou:'You',
       sayBye:'Say goodbye', sayByeS:'and swap contacts', doneSub:'You two officially know each other now. But your night with {name} isn’t saved yet.',
       mcH:'Your memories with {name}', mcN:'{n} of 4', mcAdd:'Add more memories', tDare:'Dare', tPhoto:'Photo', tName:'Name', tMsgT:'Message', shirtLink:'Get my own shirt',
       byeH:'Your memories with {name}', byeP:'Fill the gaps and add photos. {name} finds it tomorrow morning.',
       hello:'HELLO my name is', wore:'wore the shirt', wentUp:'went up to {name}', namePh:'+ your name', dareDone:'Dare done ✓',
       tMsg:'Leave a message for {name}', tMsgS:'{name} reads it tomorrow', msgPh:'You were the best part of my night…',
       addPhoto:'Add photos', changePhoto:'+ Add more photos', upErr:'Some photos didn’t upload. Try again.', sending:'Sending…', launch:'The STREETDARE team can see this during the launch phase.',
       igL:'Your Instagram', igNote:'You get {name}’s right after. {name} gets yours tomorrow morning.', igNoteNone:'{name} finds it tomorrow morning.', waL:'Or leave your WhatsApp',
       send:'Swap Instagrams', sendS:'and say goodbye', sendBye:'Say goodbye', sendByeS:'and send your memories', another:'Another dare with {name}', skip:'Skip, back to my friends',
       errContact:'That Instagram or number doesn’t look right.', errHurt:'Let’s keep it kind 🙏', errNet:'Couldn’t send it. Try again.',
       sentH:'Memories sent', sentP:'{name} finds your wall tomorrow morning.', skipH:'That was a good one', skipP:'Your dare with {name} counts for their shirt.',
       stampA:'Sent ✓', stampB:'ARRIVES TOMORROW', more:'+ Add more memories',
       connK:'YOU’RE CONNECTED', connBtn:'Follow @{ig}', wantK:'ONE STEP LEFT', wantBtn:'Add your Instagram to swap', you2:'You',
       saveH:'Keep your copy too', saveP:'Tonight’s photos and dares, saved on your own page.', saveBtn:'Save my memories', saveNote:'With Google or your email. Takes 20 seconds, no password.', notNow:'Not now' },
  es:{ photoL:'Haz la foto de este reto', photoBtn:'Abrir la cámara', retake:'Hacer otra', winL:'¿Quién ha ganado?', you:'Tú', hintPhoto:'Haz la foto para terminar.', hintWin:'Toca quién ha ganado para terminar.', hintAns:'Rellena esto para terminar.', ansYou:'Tú',
       sayBye:'Despídete', sayByeS:'e intercambiad contactos', doneSub:'Oficialmente, ya os conocéis. Pero tu noche con {name} todavía no está guardada.',
       mcH:'Tus recuerdos con {name}', mcN:'{n} de 4', mcAdd:'Añadir más recuerdos', tDare:'Reto', tPhoto:'Foto', tName:'Nombre', tMsgT:'Mensaje', shirtLink:'Quiero mi propia camiseta',
       byeH:'Tus recuerdos con {name}', byeP:'Rellena los huecos y añade fotos. {name} lo encuentra mañana por la mañana.',
       hello:'HOLA, me llamo', wore:'llevaba la camiseta', wentUp:'se acercó a {name}', namePh:'+ tu nombre', dareDone:'Reto hecho ✓',
       tMsg:'Déjale un mensaje a {name}', tMsgS:'{name} lo lee mañana', msgPh:'Has sido lo mejor de mi noche…',
       addPhoto:'Añadir fotos', changePhoto:'+ Añadir más fotos', upErr:'Algunas fotos no se han subido. Inténtalo otra vez.', sending:'Enviando…', launch:'El equipo de STREETDARE puede ver esto durante la fase de lanzamiento.',
       igL:'Tu Instagram', igNote:'Tú recibes el de {name} al momento. {name} recibe el tuyo mañana por la mañana.', igNoteNone:'{name} lo encuentra mañana por la mañana.', waL:'O deja tu WhatsApp',
       send:'Intercambiad Instagram', sendS:'y despídete', sendBye:'Despídete', sendByeS:'y envía tus recuerdos', another:'Otro reto con {name}', skip:'Saltar, vuelvo con mis amigos',
       errContact:'Ese Instagram o número no parece correcto.', errHurt:'Mejor algo bonito 🙏', errNet:'No se pudo enviar. Inténtalo otra vez.',
       sentH:'Recuerdos enviados', sentP:'{name} encuentra tu muro mañana por la mañana.', skipH:'Ha estado genial', skipP:'Vuestro reto cuenta para la camiseta de {name}.',
       stampA:'Enviado ✓', stampB:'LLEGA MAÑANA', more:'+ Añadir más recuerdos',
       connK:'YA ESTÁIS CONECTADOS', connBtn:'Sigue a @{ig}', wantK:'TE QUEDA UN PASO', wantBtn:'Añade tu Instagram para intercambiarlo', you2:'Tú',
       saveH:'Guarda tu copia también', saveP:'Las fotos y los retos de esta noche, guardados en tu propia página.', saveBtn:'Guardar mis recuerdos', saveNote:'Con Google o tu email. 20 segundos, sin contraseña.', notNow:'Ahora no' },
  hu:{ photoL:'Készítsd el a kihíváshoz a fotót', photoBtn:'Kamera megnyitása', retake:'Új fotó', winL:'Ki nyert?', you:'Te', hintPhoto:'A befejezéshez készítsd el a fotót.', hintWin:'A befejezéshez koppints arra, aki nyert.', hintAns:'A befejezéshez töltsd ki.', ansYou:'Te',
       sayBye:'Köszönj el', sayByeS:'és cseréljetek elérhetőséget', doneSub:'Mostantól hivatalosan is ismeritek egymást. De a közös estétek még nincs elmentve.',
       mcH:'Közös emlékeitek: {name}', mcN:'{n} / 4', mcAdd:'Még több emlék', tDare:'Kihívás', tPhoto:'Fotó', tName:'Név', tMsgT:'Üzenet', shirtLink:'Kérem a saját pólómat',
       byeH:'Közös emlékeitek: {name}', byeP:'Töltsd ki a hiányzó részeket, és adj hozzá fotót. {name} holnap reggel megtalálja.',
       hello:'SZIA, a nevem', wore:'viselte a pólót', wentUp:'odament hozzá: {name}', namePh:'+ a neved', dareDone:'Kihívás teljesítve ✓',
       tMsg:'Hagyj üzenetet neki: {name}', tMsgS:'{name} holnap olvassa el', msgPh:'Te voltál az estém legjobb része…',
       addPhoto:'Fotók hozzáadása', changePhoto:'+ Még több fotó', upErr:'Néhány fotó nem töltődött fel. Próbáld újra.', sending:'Küldés…', launch:'A STREETDARE csapata az indulási időszakban ezt is láthatja.',
       igL:'Az Instagramod', igNote:'Az övét azonnal megkapod. {name} holnap reggel kapja meg a tiédet.', igNoteNone:'{name} holnap reggel megtalálja.', waL:'Vagy add meg a WhatsAppodat',
       send:'Cseréljetek Instagramot', sendS:'és köszönj el', sendBye:'Köszönj el', sendByeS:'és küldd el az emlékeiteket', another:'Még egy kihívás vele: {name}', skip:'Kihagyom, vissza a barátaimhoz',
       errContact:'Ez az Instagram vagy szám nem tűnik jónak.', errHurt:'Legyen inkább kedves 🙏', errNet:'Nem sikerült elküldeni. Próbáld újra.',
       sentH:'Emlékek elküldve', sentP:'{name} holnap reggel megtalálja a faladat.', skipH:'Ez jó volt', skipP:'A közös kihívásotok beszámít {name} pólójába.',
       stampA:'Elküldve ✓', stampB:'HOLNAP ÉRKEZIK', more:'+ Még több emlék',
       connK:'ÖSSZEKAPCSOLÓDTATOK', connBtn:'Kövesd: @{ig}', wantK:'MÉG EGY LÉPÉS', wantBtn:'Add meg az Instagramodat a cseréhez', you2:'Te',
       saveH:'Tartsd meg te is', saveP:'A ma esti fotók és kihívások a saját oldaladon.', saveBtn:'Elmentem az emlékeimet', saveNote:'Google-lel vagy e-maillel. 20 másodperc, jelszó nélkül.', notNow:'Most nem' }
};
const m = k => ((MEM[LANG] || MEM.en)[k] || MEM.en[k] || '').replace(/\{name\}/g, who());
const sh = () => SHIRT.toLowerCase();

/* ----- what this phone has done with this shirt tonight (kept for 8 hours) ----- */
const ENC_MAX = 8 * 3600e3;
const encKey = () => 'sd_enc_' + sh();
function enc(){
  let e = null; try{ e = JSON.parse(store.get(encKey()) || 'null'); }catch(x){}
  if (!e || Date.now() - e.at > ENC_MAX) e = { at: Date.now(), dares: [], bye: null, sent: null };
  if (e.thumb || e.photo){ /* older shape: one photo for the whole encounter */ e.dares = e.dares || []; if (e.dares.length && !e.dares.some(d => d.thumb || d.photo)) Object.assign(e.dares[e.dares.length - 1], { photo: e.photo, thumb: e.thumb }); delete e.photo; delete e.thumb; }
  return e;
}
function encSave(e){ try{ store.set(encKey(), JSON.stringify(e)); }catch(x){ try{ (e.dares || []).forEach(d => { if (d.photo) d.thumb = null; }); store.set(encKey(), JSON.stringify(e)); }catch(y){} } }
/* all the photos of this encounter: one per photo dare, then the goodbye photo */
const shots = e => (e.dares || []).filter(d => d.thumb || d.photo).map(d => d.thumb).filter(Boolean);
/* goodbye photos already sent from this phone (older shape: one e.bye.thumb) */
const byeSent = e => e.bye ? (e.bye.photos || (e.bye.thumb ? [{ photo: e.bye.photo, thumb: e.bye.thumb }] : [])) : [];
const MAX_PICS = 12;

/* ----- photos: shrunk on the phone before upload (low resolution is all we keep) -----
   sdPhoto (js/photo.js) hands back a canvas that is already upright, whatever way the phone
   was held, and already shrunk. We only make the blob and the little preview thumbnail. */
async function shrink(file, max, q){
  const c = await sdPhoto.canvas(file, max);
  const blob = await sdPhoto.blob(c, q);
  const t = document.createElement('canvas'), k = Math.min(1, 320 / Math.max(c.width, c.height));
  t.width = Math.round(c.width * k); t.height = Math.round(c.height * k);
  t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  return { blob, thumb: t.toDataURL('image/jpeg', .7) };
}
const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
async function upload(blob){
  if (practice()) return null;
  const path = sh() + '/' + deviceId() + '/' + uid() + '.jpg';
  try{
    const r = await fetch(SB.url + '/storage/v1/object/moments/' + path, { method:'POST',
      headers:{ apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type':'image/jpeg', 'x-upsert':'false' }, body: blob });
    return r.ok ? path : null;
  }catch(e){ return null; }
}

/* ===== 1. the dare's extra, before "We did it" ===== */
let ex = { blob: null, thumb: null, winner: null };
let lastPhoto = null; /* where the dare's photo was uploaded, for afterDone */
const xOf = () => (current && current.x) || { extra:'none', photo:false, lab:{}, two:false, win:false };
const wants = () => {
  const x = xOf(), on = verified || practice();
  return { photo: on && x.photo, win: on && (x.extra === 'winner' || x.win), ans: on && x.extra === 'answer' };
};
function paintExtras(){
  const w = wants(), x = xOf(), box = $('extras');
  box.hidden = !(w.photo || w.win || w.ans);
  $('xPhotoBox').hidden = !w.photo; $('xWinBox').hidden = !w.win; $('xAnsBox').hidden = !w.ans;
  $('xPhotoL').textContent = m('photoL'); $('xPhotoBtnT').textContent = m('photoBtn'); $('xRetake').textContent = m('retake');
  $('xThumbWrap').hidden = !ex.thumb; $('xPhotoBtn').hidden = !!ex.thumb; if (ex.thumb) $('xThumb').src = ex.thumb;
  $('xWinL').textContent = m('winL'); $('xWinMe').textContent = m('you'); $('xWinThem').textContent = who();
  $('xWinMe').setAttribute('aria-checked', ex.winner === 'scanner'); $('xWinThem').setAttribute('aria-checked', ex.winner === 'owner');
  $('xWinMe').classList.toggle('red', ex.winner === 'scanner'); $('xWinThem').classList.toggle('red', ex.winner === 'owner');
  const lab = x.lab || {};
  $('xAnsL').textContent = lab[LANG] || lab.en || '';
  $('xA2').hidden = !x.two;
  $('xA1').placeholder = x.two ? m('ansYou') : ''; $('xA2').placeholder = who();
  check();
}
function check(){
  const w = wants(), x = xOf();
  let hint = '';
  if (w.ans && (!$('xA1').value.trim() || (x.two && !$('xA2').value.trim()))) hint = m('hintAns');
  if (w.win && !ex.winner) hint = m('hintWin');
  if (w.photo && !ex.blob) hint = m('hintPhoto');
  $('xHint').textContent = hint; $('xHint').hidden = !hint;
  $('doneBtn').disabled = !!hint;
  return !hint;
}
function resetExtras(){ lastPhoto = null; ex = { blob: null, thumb: null, winner: null }; $('xA1').value = ''; $('xA2').value = ''; $('xPhotoIn').value = ''; }
$('xPhotoIn').onchange = async e => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try{ const r = await shrink(f, 1080, .78); ex.blob = r.blob; ex.thumb = r.thumb; }catch(x){}
  paintExtras();
};
$('xRetake').onclick = () => $('xPhotoIn').click();
$('xWinMe').onclick = () => { ex.winner = 'scanner'; paintExtras(); };
$('xWinThem').onclick = () => { ex.winner = 'owner'; paintExtras(); };
$('xA1').oninput = check; $('xA2').oninput = check;
async function collectExtras(){
  const w = wants(), x = xOf(), out = {};
  if (w.win) out.winner = ex.winner;
  if (w.ans){ out.a1 = $('xA1').value.trim(); if (x.two) out.a2 = $('xA2').value.trim(); }
  if (w.photo && ex.blob){
    out.photo = await upload(ex.blob); lastPhoto = out.photo;
  }
  return out;
}

/* ===== 2. after "We did it": the done screen shows what's still missing (8 Dec 2026) ===== */
function afterDone(counted){
  if (counted || practice()){
    /* every dare is kept with its own photo, so the wall shows all of them */
    const e = enc(); e.dares.push({ t: (current || [])[0] || '', tx: txt(current || ['']), at: Date.now(), photo: lastPhoto, thumb: ex.thumb || null }); e.sent = null; encSave(e);
  }
  resetExtras();
  paintDone();
}
const canSayBye = () => practice() || enc().dares.length > 0;
const draft = () => enc().draft || {};
function saveDraft(){
  const e = enc(); e.draft = { name: $('byeName').value, msg: $('byeMsgIn').value, ig: $('byeIg').value, wa: $('byeWa').value }; encSave(e);
}
/* what's on the wall so far: dare, photo, name, message */
function wallState(){
  const e = enc(), d = draft();
  return { dare: e.dares.length > 0, photo: shots(e).length > 0 || bye.list.length > 0 || byeSent(e).length > 0,
    name: !!(d.name || '').trim(), msg: !!(d.msg || '').trim() };
}
function paintDone(){
  const can = canSayBye(), card = $('memCard'), leave = $('leaveBtn');
  $('doneSubT').textContent = can ? m('doneSub') : t('doneSub');
  $('doneShirt').textContent = m('shirtLink');
  card.hidden = !can;
  leave.classList.toggle('igbtn2', can); leave.classList.toggle('big', !can); leave.classList.toggle('big2', can);
  if (!can) return;
  leave.innerHTML = '<span class="l1"></span><span class="l2"></span>';
  leave.querySelector('.l1').textContent = m('sayBye'); leave.querySelector('.l2').textContent = m('sayByeS');
  const w = wallState(), tiles = [['dare', 'tDare'], ['photo', 'tPhoto'], ['name', 'tName'], ['msg', 'tMsgT']];
  const n = tiles.filter(x => w[x[0]]).length;
  $('mcH').textContent = m('mcH'); $('mcN').textContent = m('mcN').replace('{n}', n);
  $('mcFill').style.width = (n / 4 * 100) + '%'; $('mcAdd').textContent = m('mcAdd');
  const box = $('mcTiles'); box.textContent = '';
  tiles.forEach(([k, lab], i) => {
    const s = document.createElement('span'); s.className = 'mct' + (w[k] ? ' on' : '') + (k === 'photo' && w.photo ? ' pic' : '');
    s.style.setProperty('--r', [-3, 2, -2, 3][i] + 'deg');
    const b = document.createElement('b'); b.textContent = w[k] ? (k === 'photo' ? '' : '✓') : '?';
    if (k === 'photo' && w.photo){ const src = shots(enc())[0] || (bye.list[0] || {}).thumb || (byeSent(enc())[0] || {}).thumb; if (src){ const im = document.createElement('img'); im.src = src; im.alt = ''; b.appendChild(im); } }
    const l = document.createElement('small'); l.textContent = m(lab);
    s.appendChild(b); s.appendChild(l); box.appendChild(s);
  });
}
$('memCard').onclick = () => toGoodbye();

/* ===== 3. the memory wall ===== */
let bye = { list: [] };  /* goodbye photos picked but not sent yet: { blob, thumb } */
const MY_IG = 'sd_my_ig';
function toGoodbye(focus){
  const d = draft();
  if (!$('byeName').value && d.name) $('byeName').value = d.name;
  if (!$('byeMsgIn').value && d.msg) $('byeMsgIn').value = d.msg;
  if (!$('byeIg').value) $('byeIg').value = d.ig || store.get(MY_IG) || '';
  if (!$('byeWa').value && d.wa) $('byeWa').value = d.wa;
  $('byeErr').hidden = true;
  paintBye(); show('bye'); track('goodbye_open');
  if (focus) setTimeout(() => { const el = $(focus); el.scrollIntoView({ block:'center' }); el.focus(); }, 120);
  if (!$('byeIg').value) fillIgFromProfile();
}
/* a logged-in scanner with an Instagram on their profile doesn't have to type it */
async function fillIgFromProfile(){
  try{
    const ses = await sbSession(); if (!ses) return;
    const r = await fetch(SB.url + '/rest/v1/profiles?select=instagram&id=eq.' + ses.user.id, { headers:{ apikey: SB.key, Authorization: 'Bearer ' + ses.access_token } });
    const d = r.ok ? await r.json() : []; const ig = d[0] && (d[0].instagram || '').replace(/^@/, '').trim();
    if (ig && !$('byeIg').value){ $('byeIg').value = ig; paintBye(); }
  }catch(e){}
}
const polaroid = (src, cap, cls) => {
  const f = document.createElement('figure'); f.className = 'mpol' + (cls ? ' ' + cls : '');
  if (src){ const i = document.createElement('img'); i.src = src; i.alt = ''; f.appendChild(i); }
  if (cap){ const c = document.createElement('figcaption'); c.innerHTML = cap; f.appendChild(c); }
  return f;
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
function paintBye(){
  const e = enc();
  $('byeH').textContent = m('byeH'); $('byeP').textContent = m('byeP');
  $('wHello1').textContent = $('wHello2').textContent = m('hello');
  $('wOwner').textContent = who(); $('wOwnerS').textContent = m('wore'); $('wYouS').textContent = m('wentUp');
  $('byeName').placeholder = m('namePh');
  /* the dares they did together: each one a polaroid if it has a photo, a ticket if not */
  const box = $('byeShots'); box.textContent = '';
  (e.dares.length ? e.dares : [{ tx: txt(current || ['']) }]).slice(-3).forEach((d, i) => {
    const cap = '<small>' + esc(m('dareDone')) + '</small>' + esc(d.tx || d.t || '');
    box.appendChild(polaroid(d.thumb, cap, d.thumb ? '' : 'ticket'));
  });
  $('tMsgL').textContent = m('tMsg'); $('tMsgS').textContent = m('tMsgS'); $('byeMsgIn').placeholder = m('msgPh');
  $('byeMsgCount').textContent = $('byeMsgIn').value.length + ' / 140';
  $('byeMsgIn').closest('.mnote').classList.toggle('on', !!$('byeMsgIn').value.trim());
  /* their own goodbye photos: the ones already sent, then the ones waiting to be sent */
  const pics = byeSent(e).map(x => x.thumb).filter(Boolean).concat(bye.list.map(x => x.thumb));
  const pb = $('byePics'); pb.textContent = ''; pb.hidden = !pics.length;
  pics.forEach(src => pb.appendChild(polaroid(src, '', 'small')));
  $('byeCamT').textContent = pics.length ? m('changePhoto') : m('addPhoto');
  $('byeCamBtn').hidden = pics.length >= MAX_PICS;
  $('byeName').closest('.mtag').classList.toggle('on', !!$('byeName').value.trim());
  $('byeLaunch').textContent = m('launch');
  $('byeIgL').textContent = m('igL'); $('byeIgNote').textContent = (owner && (owner.ig || hasIgOwner())) ? m('igNote') : m('igNoteNone');
  $('byeWaL').textContent = m('waL');
  const ig = !!$('byeIg').value.trim();
  $('byeSendT').textContent = ig ? m('send') : m('sendBye'); $('byeSendS').textContent = ig ? m('sendS') : m('sendByeS');
  $('byeAnother').textContent = m('another'); $('byeShirt').textContent = m('shirtLink'); $('byeSkip').textContent = m('skip');
}
const hasIgOwner = () => typeof hasIg !== 'undefined' && hasIg;
const filled = () => { const w = wallState(); return (w.name ? 1 : 0) + (w.msg ? 1 : 0) + (bye.list.length ? 1 : 0) + ($('byeIg').value.trim() || $('byeWa').value.trim() ? 1 : 0); };
['byeName','byeMsgIn','byeWa'].forEach(id => $(id).addEventListener('input', () => { saveDraft(); paintBye(); }));
$('byeIg').oninput = () => { const v = $('byeIg').value, c = v.replace(/^@+/, '').replace(/\s/g, ''); if (c !== v) $('byeIg').value = c; saveDraft(); paintBye(); };
$('byePhotoIn').onchange = async ev => {
  const files = [...(ev.target.files || [])]; ev.target.value = '';
  const room = MAX_PICS - byeSent(enc()).length - bye.list.length;
  $('byeCamT').textContent = '…';
  for (const f of files.slice(0, Math.max(0, room))){
    try{ const r = await shrink(f, 1080, .78); bye.list.push(r); }catch(x){}
  }
  saveDraft(); paintBye();
};
/* another dare with the same person: the wall keeps everything typed so far */
$('byeAnother').onclick = () => { saveDraft(); $('anotherBtn').click(); };
async function sendBye(kind){
  const err = $('byeErr'); err.hidden = true;
  const name = $('byeName').value.trim(), msg = $('byeMsgIn').value.trim();
  const ig = $('byeIg').value.trim().replace(/^@/, ''), wa = $('byeWa').value.trim();
  if (kind === 'sent'){
    if ((ig && !/^[\w.]{1,30}$/.test(ig)) || (wa && (wa.replace(/\D/g, '').length < 6))){ err.textContent = m('errContact'); err.hidden = false; return; }
    const hurt = window.sdHurtful || (() => false);
    if (hurt(msg) || hurt(name)){ err.textContent = m('errHurt'); err.hidden = false; return; }
  }
  const btn = $(kind === 'sent' ? 'byeSend' : 'byeSkip'); btn.disabled = true;
  const e = enc();
  /* upload every photo still waiting; the ones that fail stay on the wall for another try */
  const sentPics = byeSent(e), paths = [], left = [];
  if (kind === 'sent' && bye.list.length){
    $('byeSendT').textContent = m('sending');
    for (const x of bye.list){
      const path = await upload(x.blob);
      if (path || practice()){ paths.push(path || 'practice'); sentPics.push({ photo: path || 'practice', thumb: x.thumb }); } else left.push(x);
    }
  }
  let ok = practice();
  if (!practice()){
    try{
      const r = await fetch(SB.url + '/rest/v1/rpc/encounter_goodbye', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
        body: JSON.stringify({ p_shirt: sh(), p_device: deviceId(), p_kind: kind, p_name: kind === 'sent' ? name : null, p_message: msg || null, p_ig: ig || null, p_wa: wa || null, p_photo: null }) });
      ok = r.ok;
      const real = paths.filter(p => p !== 'practice');
      if (ok && real.length){
        const r2 = await fetch(SB.url + '/rest/v1/rpc/encounter_add_photos', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
          body: JSON.stringify({ p_shirt: sh(), p_device: deviceId(), p_photos: real }) });
        if (!r2.ok){ left.push(...bye.list.filter(x => !left.includes(x))); }
      }
    }catch(x){}
  }
  btn.disabled = false;
  if (!ok && kind === 'sent'){ paintBye(); err.textContent = m('errNet'); err.hidden = false; return; }
  if (ig) store.set(MY_IG, ig);
  /* keep at most 6 small previews on the phone; the photos themselves are uploaded */
  e.bye = { photos: sentPics.slice(-MAX_PICS).map((x, i, a) => ({ photo: x.photo, thumb: i >= a.length - 6 ? x.thumb : null })) };
  bye.list = left;
  if (left.length){ encSave(e); paintBye(); err.textContent = m('upErr'); err.hidden = false; return; }
  e.sent = kind; e.swapped = e.swapped || !!(ig || wa); e.draft = { name, msg, ig, wa }; encSave(e);
  track('goodbye_' + kind, { ticked: filled() });
  paintSent(); show('sent');
}
$('byeSend').onclick = () => sendBye(filled() ? 'sent' : 'skip');
$('byeSkip').onclick = () => sendBye('skip');

/* ===== 4. memories sent: the little wall, the connection, keep a copy ===== */
const savedUrl = '/nights/?saved=1';
const saveHref = () => loggedIn() ? savedUrl : '/login/?next=' + encodeURIComponent(savedUrl);
const okPic = src => src && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(src);
function avatar(el, src, letter){
  el.textContent = '';
  if (okPic(src)){ const i = document.createElement('img'); i.src = src; i.alt = ''; el.appendChild(i); }
  else el.textContent = (letter || '?').trim().charAt(0).toUpperCase() || '?';
}
function paintSent(){
  const e = enc(), sent = e.sent === 'sent', d = e.draft || {};
  $('sentH').textContent = m(sent ? 'sentH' : 'skipH'); $('sentP').textContent = m(sent ? 'sentP' : 'skipP');
  /* the little wall, stamped */
  const wall = $('sentWall'); wall.textContent = '';
  const pics = shots(e).concat(byeSent(e).map(x => x.thumb).filter(Boolean));
  if (pics[0]) wall.appendChild(polaroid(pics[0], '', 'p1'));
  if (pics[1]) wall.appendChild(polaroid(pics[1], '', 'p2'));
  if (d.name){ const tg = document.createElement('div'); tg.className = 'mtag mini on'; tg.innerHTML = '<b class="mhello"></b><span class="display"></span>';
    tg.querySelector('b').textContent = m('hello'); tg.querySelector('span').textContent = d.name; wall.appendChild(tg); }
  if (d.msg){ const n = document.createElement('div'); n.className = 'mnote mini'; n.textContent = d.msg; wall.appendChild(n); }
  if (sent){ const st = document.createElement('div'); st.className = 'mstamp'; st.innerHTML = '<b class="display"></b><small></small>';
    st.querySelector('b').textContent = m('stampA'); st.querySelector('small').textContent = m('stampB'); wall.appendChild(st); }
  wall.hidden = !wall.children.length;
  $('sentMore').textContent = m('more');
  /* the connection: both faces, joined */
  const ig = owner && owner.ig, card = $('connCard');
  card.hidden = !ig;
  if (ig){
    const swapped = !!(e.swapped && d.ig);
    card.classList.toggle('want', !swapped);
    $('connK').textContent = m(swapped ? 'connK' : 'wantK');
    avatar($('connMe'), null, d.name || m('you2')); $('connMeT').textContent = swapped ? '@' + d.ig : (d.name || m('you2'));
    avatar($('connThem'), owner.photo, who()); $('connThemT').textContent = '@' + ig;
    const b = $('connBtn');
    if (swapped){ b.href = 'https://instagram.com/' + encodeURIComponent(ig); b.target = '_blank'; b.textContent = m('connBtn').replace('{ig}', ig); b.onclick = () => sbLog('ig_click'); }
    else { b.removeAttribute('target'); b.href = '#'; b.textContent = m('wantBtn'); b.onclick = ev => { ev.preventDefault(); toGoodbye('byeIg'); }; }
  }
  $('saveH').textContent = m('saveH'); $('saveP').textContent = m('saveP');
  $('saveBtn').textContent = m('saveBtn'); $('saveBtn').href = saveHref(); $('saveNote').textContent = loggedIn() ? '' : m('saveNote');
  $('notNowBtn').textContent = m('notNow');
}
$('sentMore').onclick = () => toGoodbye();
$('saveBtn').addEventListener('click', () => track('save_encounter'));
$('notNowBtn').onclick = () => { track('save_not_now'); openStory(); };

/* ===== 5. the shirt, as a story: what you'd get with your own (8 Dec 2026) =====
   Six full-screen slides like Instagram Stories. Each one moves on by itself after 6 s,
   or with a tap: right side forward, left side back. The last one stays. */
const ST = {
  en:{ k0:'WHAT IF IT WAS YOU?', h0:'Tonight you walked up to {name}.', p0:'With your own shirt, people walk up to you.',
       h1:'Your phone would light up all night.',
       n:[['Someone just scanned your shirt','They’re spinning a dare for you','now'],['Someone is coming over','Ready for a dare with you','1 min'],['Dare done ✓','They typed your code. +1 person met','4 min'],['New memory on your wall','A photo and a message from Lena','6 min'],['Marco just scanned you','Here we go again','9 min']],
       h2:'Every night out lights a star.', p2:'Photos, dares and messages from everyone you meet, collected in your own sky.',
       k3:'THE MORNING AFTER', h3:'Wake up to what happened.', mFrom:'From STREETDARE · 12:00', mSub:'Last night: 14 scans, 5 dares', mScans:'scans', mDares:'dares done', mPeople:'new people', mMsgs:'3 messages waiting for you', m1:'Same time next Friday? You owe me a rematch.', m2:'Best conga line of my life 😂', m3:'Thanks for making my first week in Madrid',
       h4:'Your shirt. Your dares.', p4:'Pick a deck for the night, or write dares only you would think of.', dParty:'+ Wild mode', dStreet:'for daytime', dFest:'for the weekend', dOwnK:'DARE BY YOU', dOwn:'Teach me one word in your language and use it all night.',
       tag:'DROP ALERT', h5:'Be the first when the shirts drop.', p5:'Join the drop alert. Everyone on it gets the Founders’ price.', pass:'Out with friends tonight? Play with the Shirtless Pass', save:'Save my memories', again:'Watch again', tap:'Tap to continue' },
  es:{ k0:'¿Y SI FUERAS TÚ?', h0:'Esta noche te has acercado tú a {name}.', p0:'Con tu propia camiseta, la gente se acerca a ti.',
       h1:'Tu móvil se iluminaría toda la noche.',
       n:[['Alguien acaba de escanear tu camiseta','Está girando un reto para ti','ahora'],['Alguien viene hacia ti','Con ganas de un reto contigo','1 min'],['Reto hecho ✓','Ha escrito tu código. +1 persona','4 min'],['Nuevo recuerdo en tu muro','Una foto y un mensaje de Lena','6 min'],['Marco te acaba de escanear','Allá vamos otra vez','9 min']],
       h2:'Cada noche enciende una estrella.', p2:'Fotos, retos y mensajes de toda la gente que conoces, en tu propio cielo.',
       k3:'LA MAÑANA SIGUIENTE', h3:'Despiértate con lo que pasó.', mFrom:'De STREETDARE · 12:00', mSub:'Anoche: 14 escaneos, 5 retos', mScans:'escaneos', mDares:'retos hechos', mPeople:'personas nuevas', mMsgs:'3 mensajes te esperan', m1:'¿Repetimos el viernes que viene? Me debes la revancha.', m2:'La mejor conga de mi vida 😂', m3:'Gracias por hacer genial mi primera semana en Madrid',
       h4:'Tu camiseta. Tus retos.', p4:'Elige una baraja para la noche o escribe retos que solo se te ocurrirían a ti.', dParty:'+ Modo Salvaje', dStreet:'para el día', dFest:'para el finde', dOwnK:'RETO TUYO', dOwn:'Enséñame una palabra en tu idioma y úsala toda la noche.',
       tag:'AVISO DE LANZAMIENTO', h5:'Sé de los primeros cuando salgan las camisetas.', p5:'Apúntate al aviso. Todos los que estén en la lista tienen el Founders’ price.', pass:'¿Sales con amigos esta noche? Jugad con el Shirtless Pass', save:'Guardar mis recuerdos', again:'Ver otra vez', tap:'Toca para seguir' },
  hu:{ k0:'MI LENNE, HA TE LENNÉL?', h0:'Ma este te mentél oda hozzá: {name}.', p0:'Saját pólóval hozzád jönnek oda az emberek.',
       h1:'Egész este pörögne a telefonod.',
       n:[['Valaki most szkennelte be a pólódat','Épp kihívást pörget neked','most'],['Valaki jön feléd','Kész egy kihívásra veled','1 perce'],['Kihívás teljesítve ✓','Beírta a kódodat. +1 új ismerős','4 perce'],['Új emlék a faladon','Egy fotó és egy üzenet Lenától','6 perce'],['Marco most szkennelt be','Kezdődik újra','9 perce']],
       h2:'Minden este egy új csillag.', p2:'Fotók, kihívások és üzenetek mindenkitől, akit megismersz, a saját égboltodon.',
       k3:'MÁSNAP REGGEL', h3:'Ébredj arra, ami történt.', mFrom:'A STREETDARE-től · 12:00', mSub:'Tegnap este: 14 szkennelés, 5 kihívás', mScans:'szkennelés', mDares:'kihívás', mPeople:'új ismerős', mMsgs:'3 üzenet vár rád', m1:'Jövő péntek, ugyanitt? Tartozol egy visszavágóval.', m2:'Életem legjobb kongasora 😂', m3:'Köszi, hogy szuper lett az első hetem Madridban',
       h4:'A te pólód. A te kihívásaid.', p4:'Válassz paklit az estére, vagy írj olyan kihívásokat, amik csak neked jutnának eszedbe.', dParty:'+ Vad mód', dStreet:'nappalra', dFest:'hétvégére', dOwnK:'A TE KIHÍVÁSOD', dOwn:'Taníts meg egy szót a nyelveden, és használd egész este.',
       tag:'ÉRTESÍTŐ', h5:'Legyél az elsők között, amikor kijönnek a pólók.', p5:'Iratkozz fel az értesítőre. Aki fent van a listán, Founders’ price-t kap.', pass:'Ma este a barátaiddal vagy? Játsszatok a Shirtless Passszal', save:'Elmentem az emlékeimet', again:'Újra megnézem', tap:'Koppints a folytatáshoz' }
};
const sx = k => { const v = (ST[LANG] || ST.en)[k]; return typeof v === 'string' ? v.replace(/\{name\}/g, who()) : v; };
const SN = 6, STEP = 6000;
let si = 0, sTimer = null, sFrom = 'done';
function paintStory(){
  const sec = $('v-thanks');
  sec.querySelectorAll('[data-st]').forEach(el => { el.textContent = sx(el.dataset.st); });
  const box = $('sNotis'); box.textContent = '';
  (sx('n') || []).forEach((n, i) => {
    const d = document.createElement('div'); d.className = 'snoti pop'; d.style.setProperty('--d', (.4 + i * .7) + 's');
    d.innerHTML = '<span class="sicon" aria-hidden="true"><i class="sdstar"></i></span><span><b></b><small></small></span><em></em>';
    d.querySelector('b').textContent = n[0]; d.querySelector('small').textContent = n[1]; d.querySelector('em').textContent = n[2];
    box.appendChild(d);
  });
  $('thxSave').href = saveHref();
}
function goStory(i){
  si = Math.max(0, Math.min(SN - 1, i));
  const sec = $('v-thanks'); sec.dataset.s = si;
  sec.querySelectorAll('.sslide').forEach(s => s.classList.toggle('on', +s.dataset.s === si));
  /* bars: the done ones full, the current one filling; rebuilt so the animation restarts */
  const bars = $('sBars'); bars.textContent = '';
  for (let k = 0; k < SN; k++){ const b = document.createElement('span'); const f = document.createElement('i');
    if (k < si || (si === SN - 1 && k === si)) f.style.width = '100%'; else if (k === si) f.className = 'run';
    b.appendChild(f); bars.appendChild(b); }
  const last = si === SN - 1;
  $('sTap').hidden = last; $('sNext').hidden = last; $('sPrev').hidden = last;
  clearTimeout(sTimer); if (!last) sTimer = setTimeout(() => goStory(si + 1), STEP);
  track('story_step', { n: si + 1 });
}
function openStory(from){
  sFrom = from || ($('v-sent').hidden ? ($('v-bye').hidden ? 'done' : 'bye') : 'sent');
  paintStory(); show('thanks'); document.body.classList.add('storying'); goStory(0); track('upsell_shirt');
}
function closeStory(){ clearTimeout(sTimer); document.body.classList.remove('storying'); show(sFrom === 'thanks' ? 'done' : sFrom); }
$('sNext').onclick = () => goStory(si + 1);
$('sPrev').onclick = () => goStory(si - 1);
$('sClose').onclick = closeStory;
$('sAgain').onclick = () => goStory(0);
$('upPassBtn').addEventListener('click', () => track('upsell_pass'));
document.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', () => openStory()));

document.addEventListener('langchange', () => {
  if (!$('v-accept').hidden) paintExtras();
  if (!$('v-done').hidden) paintDone();
  if (!$('v-bye').hidden) paintBye();
  if (!$('v-sent').hidden) paintSent();
  if (!$('v-thanks').hidden) paintStory();
});

window.sdMem = { paintExtras, collectExtras, afterDone, canSayBye, toGoodbye, paintDone };
/* a dare restored after a reload may already be on the accept screen */
if (!$('v-accept').hidden) paintExtras();
})();
