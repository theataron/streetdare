/* ===== STREETDARE - memories on the scan page =====
   After a code-confirmed yes, a dare can save something for the memory: a picture, who won, a short
   answer. Those have to be filled in before "We did it". Then "Say goodbye" lets the scanner leave
   a picture together, a message for tomorrow and their contacts, and save the encounter for themselves.
   Loaded after js/play.js and uses its globals (current, verified, owner, who, show, practice …). */
(function(){
const MEM = {
  en:{ photoL:'Take the picture for this dare', photoBtn:'Open camera', retake:'Take another', winL:'Who won?', you:'You', both:'Both of you', none:'Nobody', hintPhoto:'Take the picture to finish.', hintWin:'Tap who won to finish.', hintAns:'Fill this in to finish.', ansYou:'You',
       sayBye:'Say goodbye', sayByeS:'and swap Instagrams', doneSub:'Now you know each other. Tap a box to fill it in.',
       mcH:'Your memories with {name}', mcN:'{n} of 4', mcAdd:'Add your part', tDare:'Dare', tPhoto:'Picture', tName:'Name', tMsgT:'Message', shirtLink:'Get your own shirt', shirtS:'With your own QR, people come up to you.', xTag:'Posting it? Tag @street.dare', igK:'STREETDARE on Instagram', igB:'The best dares end up on our page', igBtn:'Follow', picUp:'…',
       byeH:'Your memories with {name}', byeP:'Fill in the gaps. {name} wakes up to this tomorrow.',
       hello:'HELLO my name is', wore:'wore the shirt', wentUp:'came over to say hi', namePh:'+ your name', dareDone:'Dare done ✓',
       tMsg:'Leave {name} a message', tMsgS:'They’ll see it tomorrow morning', msgPh:'You were the best part of my night…',
       addPhoto:'Add pictures', changePhoto:'+ Add more', upErr:'Some pictures didn’t upload. Try again.', sending:'Sending…', launch:'The STREETDARE team can see this while we’re launching.',
       igL:'Your Instagram', igNote:'Get {name}’s Instagram by giving them yours.', pillH:'Memories with {name} saved', pillS:'Say goodbye and swap Instagrams whenever you want', msgPhD:'A message {name} reads tomorrow', savedD:'Saved ✓ {name} gets it tomorrow.', addPics:'+ Pictures', igNoteNone:'{name} wakes up to it tomorrow.', waL:'Or leave your WhatsApp',
       send:'Swap Instagrams', sendS:'and say goodbye', sendBye:'Say goodbye', sendByeS:'and send it', another:'One more dare with {name}', skip:'Skip, back to my friends',
       errContact:'That Instagram or number doesn’t look right.', errHurt:'Let’s keep it kind 🙏', errNet:'Couldn’t send it. Try again.',
       sentH:'Sent. Nice one.', sentP:'{name} gets it all tomorrow morning.', skipH:'That was a good one', skipP:'Your dare with {name} counts for their shirt.',
       stampA:'Sent ✓', stampB:'LANDS TOMORROW', more:'+ Add something',
       noIgK:'{name} GETS YOURS. THEY HAVEN’T ADDED THEIRS YET', connK:'YOU TWO ARE CONNECTED', connBtn:'Follow @{ig}', wantK:'ALMOST THERE', wantBtn:'Add your Instagram', you2:'You',
       saveH:'Keep a copy for yourself', saveP:'Tonight’s pictures and dares, on your own page.', saveBtn:'Save my copy', saveNote:'With Google or email, 20 seconds, no password.', notNow:'Not now' },
  es:{ photoL:'Haz la foto de este reto', photoBtn:'Abrir la cámara', retake:'Hacer otra', winL:'¿Quién ha ganado?', you:'Tú', both:'Los dos', none:'Nadie', hintPhoto:'Haz la foto para terminar.', hintWin:'Toca quién ha ganado para terminar.', hintAns:'Rellena esto para terminar.', ansYou:'Tú',
       sayBye:'Despídete', sayByeS:'e intercambiad Instagram', doneSub:'Ya os conocéis. Toca una casilla para rellenarla.',
       mcH:'Tus recuerdos con {name}', mcN:'{n} de 4', mcAdd:'Añade tu parte', tDare:'Reto', tPhoto:'Foto', tName:'Nombre', tMsgT:'Mensaje', shirtLink:'Consigue tu propia camiseta', shirtS:'Con tu propio QR, la gente viene a ti.', xTag:'¿La subes? Etiqueta a @street.dare', igK:'STREETDARE en Instagram', igB:'Los mejores retos acaban en nuestra página', igBtn:'Seguir', picUp:'…',
       byeH:'Tus recuerdos con {name}', byeP:'Rellena los huecos. {name} se despierta mañana con esto.',
       hello:'HOLA, me llamo', wore:'llevaba la camiseta', wentUp:'se acercó a saludar', namePh:'+ tu nombre', dareDone:'Reto hecho ✓',
       tMsg:'Déjale un mensaje a {name}', tMsgS:'Lo verá mañana por la mañana', msgPh:'Has sido lo mejor de mi noche…',
       addPhoto:'Añadir fotos', changePhoto:'+ Añadir más', upErr:'Algunas fotos no se han subido. Inténtalo otra vez.', sending:'Enviando…', launch:'El equipo de STREETDARE puede ver esto mientras lanzamos.',
       igL:'Tu Instagram', igNote:'Consigue el Instagram de {name} dándole el tuyo.', pillH:'Recuerdos con {name} guardados', pillS:'Despídete e intercambiad Instagram cuando queráis', msgPhD:'Un mensaje que {name} leerá mañana', savedD:'Guardado ✓ {name} lo recibe mañana.', addPics:'+ Fotos', igNoteNone:'{name} se despierta mañana con esto.', waL:'O deja tu WhatsApp',
       send:'Intercambiad Instagram', sendS:'y despídete', sendBye:'Despídete', sendByeS:'y envíalo', another:'Un reto más con {name}', skip:'Saltar, vuelvo con mis amigos',
       errContact:'Ese Instagram o número no parece correcto.', errHurt:'Mejor algo bonito 🙏', errNet:'No se pudo enviar. Inténtalo otra vez.',
       sentH:'Enviado. Bien hecho.', sentP:'{name} lo recibe todo mañana por la mañana.', skipH:'Ha estado genial', skipP:'Vuestro reto cuenta para la camiseta de {name}.',
       stampA:'Enviado ✓', stampB:'LLEGA MAÑANA', more:'+ Añadir algo',
       noIgK:'{name} RECIBE EL TUYO. AÚN NO HA AÑADIDO EL SUYO', connK:'YA ESTÁIS CONECTADOS', connBtn:'Sigue a @{ig}', wantK:'YA CASI', wantBtn:'Añade tu Instagram', you2:'Tú',
       saveH:'Guárdate una copia', saveP:'Las fotos y los retos de esta noche, en tu propia página.', saveBtn:'Guardar mi copia', saveNote:'Con Google o email, 20 segundos, sin contraseña.', notNow:'Ahora no' },
  hu:{ photoL:'Készítsd el a kihíváshoz a fotót', photoBtn:'Kamera megnyitása', retake:'Új fotó', winL:'Ki nyert?', you:'Te', both:'Mindketten', none:'Senki', hintPhoto:'A befejezéshez készítsd el a fotót.', hintWin:'A befejezéshez koppints arra, aki nyert.', hintAns:'A befejezéshez töltsd ki.', ansYou:'Te',
       sayBye:'Köszönj el', sayByeS:'és cseréljetek Instagramot', doneSub:'Most már ismeritek egymást. Koppints egy mezőre a kitöltéshez.',
       mcH:'Közös emlékeitek: {name}', mcN:'{n} / 4', mcAdd:'Add hozzá a részed', tDare:'Kihívás', tPhoto:'Fotó', tName:'Név', tMsgT:'Üzenet', shirtLink:'Legyen saját pólód', shirtS:'A saját QR-kódoddal hozzád jönnek oda.', xTag:'Kiteszed? Jelöld be: @street.dare', igK:'STREETDARE az Instagramon', igB:'A legjobb kihívások felkerülnek az oldalunkra', igBtn:'Követés', picUp:'…',
       byeH:'Közös emlékeitek: {name}', byeP:'Töltsd ki a hiányzó részeket. {name} holnap erre ébred.',
       hello:'SZIA, a nevem', wore:'viselte a pólót', wentUp:'odajött köszönni', namePh:'+ a neved', dareDone:'Kihívás teljesítve ✓',
       tMsg:'Hagyj üzenetet neki: {name}', tMsgS:'Holnap reggel látja meg', msgPh:'Te voltál az estém legjobb része…',
       addPhoto:'Fotók hozzáadása', changePhoto:'+ Még több', upErr:'Néhány fotó nem töltődött fel. Próbáld újra.', sending:'Küldés…', launch:'A STREETDARE csapata az indulás alatt ezt is láthatja.',
       igL:'Az Instagramod', igNote:'Add meg a tiédet, és megkapod {name} Instagramját.', pillH:'Elmentve: emlékek vele: {name}', pillS:'Búcsúzz el és cseréljetek Instagramot, amikor csak akarjátok', msgPhD:'Üzenet, amit {name} holnap olvas', savedD:'Elmentve ✓ {name} holnap megkapja.', addPics:'+ Fotók', igNoteNone:'{name} holnap erre ébred.', waL:'Vagy add meg a WhatsAppodat',
       send:'Cseréljetek Instagramot', sendS:'és köszönj el', sendBye:'Köszönj el', sendByeS:'és küldd el', another:'Még egy kihívás vele: {name}', skip:'Kihagyom, vissza a barátaimhoz',
       errContact:'Ez az Instagram vagy szám nem tűnik jónak.', errHurt:'Legyen inkább kedves 🙏', errNet:'Nem sikerült elküldeni. Próbáld újra.',
       sentH:'Elküldve. Szép volt.', sentP:'{name} holnap reggel mindent megkap.', skipH:'Ez jó volt', skipP:'A közös kihívásotok beszámít {name} pólójába.',
       stampA:'Elküldve ✓', stampB:'HOLNAP ÉRKEZIK', more:'+ Még valami',
       noIgK:'{name} MEGKAPJA A TIÉDET. Ő MÉG NEM ADTA MEG AZ ÖVÉT', connK:'ÖSSZEKAPCSOLÓDTATOK', connBtn:'Kövesd: @{ig}', wantK:'MAJDNEM KÉSZ', wantBtn:'Add meg az Instagramodat', you2:'Te',
       saveH:'Tarts meg egy példányt magadnak', saveP:'A ma esti fotók és kihívások a saját oldaladon.', saveBtn:'Elmentem', saveNote:'Google-lel vagy e-maillel, 20 másodperc, jelszó nélkül.', notNow:'Most nem' }
};
const m = k => ((MEM[LANG] || MEM.en)[k] || MEM.en[k] || '').replace(/\{name\}/g, who());
const sh = () => SHIRT.toLowerCase();

/* ----- what this phone has done with this shirt tonight (kept for 8 hours) ----- */
const ENC_MAX = 8 * 3600e3;
const encKey = () => 'sd_enc_' + sh();
function enc(){
  let e = null; try{ e = JSON.parse(store.get(encKey()) || 'null'); }catch(x){}
  if (!e || Date.now() - e.at > ENC_MAX) e = { at: Date.now(), dares: [], bye: null, sent: null };
  if (e.thumb || e.photo){ /* older shape: one picture for the whole encounter */ e.dares = e.dares || []; if (e.dares.length && !e.dares.some(d => d.thumb || d.photo)) Object.assign(e.dares[e.dares.length - 1], { photo: e.photo, thumb: e.thumb }); delete e.photo; delete e.thumb; }
  return e;
}
function encSave(e){ try{ store.set(encKey(), JSON.stringify(e)); }catch(x){ try{ (e.dares || []).forEach(d => { if (d.photo) d.thumb = null; }); store.set(encKey(), JSON.stringify(e)); }catch(y){} } }
/* all the pictures of this encounter: one per picture dare, then the goodbye picture */
const shots = e => (e.dares || []).filter(d => d.thumb || d.photo).map(d => d.thumb).filter(Boolean);
/* goodbye pictures already sent from this phone (older shape: one e.bye.thumb) */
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
      headers:{ apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': blob.type || 'image/jpeg', 'x-upsert':'false' }, body: blob });
    return r.ok ? path : null;
  }catch(e){ return null; }
}

/* ===== 1. the dare's extra, before "We did it" ===== */
let ex = { blob: null, thumb: null, winner: null };
let lastPhoto = null; /* where the dare's picture was uploaded, for afterDone */
const xOf = () => (current && current.x) || { extra:'none', photo:false, lab:{}, two:false, win:false };
const wants = () => {
  const x = xOf(), on = verified || practice();
  return { photo: on && x.photo, win: on && (x.extra === 'winner' || x.win), ans: on && x.extra === 'answer' };
};
function paintExtras(){
  const w = wants(), x = xOf(), box = $('extras');
  box.hidden = !(w.photo || w.win || w.ans);
  $('xPhotoBox').hidden = !w.photo; $('xWinBox').hidden = !w.win; $('xAnsBox').hidden = !w.ans;
  $('xPhotoL').textContent = m('photoL'); $('xTag').textContent = m('xTag'); $('xPhotoBtnT').textContent = m('photoBtn'); $('xRetake').textContent = m('retake');
  $('xThumbWrap').hidden = !ex.thumb; $('xPhotoBtn').hidden = !!ex.thumb; if (ex.thumb) $('xThumb').src = ex.thumb;
  $('xWinL').textContent = m('winL'); $('xWinMe').textContent = m('you'); $('xWinThem').textContent = who();
  /* a tie is a real result (both guessed right, or nobody did), so it can be picked too (Aron, 17 Dec) */
  $('xWinBoth').textContent = m('both'); $('xWinNone').textContent = m('none');
  [['xWinMe','scanner'],['xWinThem','owner'],['xWinBoth','both'],['xWinNone','none']].forEach(([id, v]) => {
    $(id).setAttribute('aria-checked', ex.winner === v); $(id).classList.toggle('red', ex.winner === v); });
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
/* the dare's picture. On iPhones the old hidden input sometimes lost it; now the input sits on top of
   the button, we listen to both events, and if the picture can't be shrunk we keep the original file */
async function takeDarePic(e){
  const f = e.target.files && e.target.files[0]; if (!f) return;
  e.target.value = '';
  $('xPhotoBtnT').textContent = '…';
  try{ const r = await shrink(f, 1080, .78); ex.blob = r.blob; ex.thumb = r.thumb; }
  catch(x){ ex.blob = f; try{ ex.thumb = URL.createObjectURL(f); }catch(y){ ex.thumb = null; } }
  paintExtras();
}
$('xPhotoIn').addEventListener('change', takeDarePic);
$('xPhotoIn').addEventListener('input', takeDarePic);
$('xRetake').onclick = () => $('xPhotoIn').click();
$('xWinMe').onclick = () => { ex.winner = 'scanner'; paintExtras(); };
$('xWinThem').onclick = () => { ex.winner = 'owner'; paintExtras(); };
$('xWinBoth').onclick = () => { ex.winner = 'both'; paintExtras(); };
$('xWinNone').onclick = () => { ex.winner = 'none'; paintExtras(); };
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
  if (counted && owner && owner.ig){ const e0 = enc(); e0.oig = owner.ig; encSave(e0); }
  if (practice() && owner && !owner.ig) ownIgForPreview();
  if (counted || practice()){
    /* every dare is kept with its own picture, so the wall shows all of them */
    const e = enc(); e.dares.push({ t: (current || [])[0] || '', tx: txt(current || ['']), at: Date.now(), photo: lastPhoto, thumb: ex.thumb || null }); e.sent = null; encSave(e);
  }
  resetExtras();
  paintDone();
}
/* "Get your own shirt": a card with the shirt on it, not a grey text link (15 Dec 2026) */
function paintTee(id){ const c = $(id); if (!c) return; c.querySelector('b').textContent = m('shirtLink'); c.querySelector('small').textContent = m('shirtS'); }
const canSayBye = () => practice() || enc().dares.length > 0;
const draft = () => enc().draft || {};
function saveDraft(){
  const e = enc(); e.draft = { name: $('byeName').value, msg: $('byeMsgIn').value, ig: $('byeIg').value, wa: $('byeWa').value }; encSave(e);
}
/* what's on the wall so far: dare, picture, name, message */
function wallState(){
  const e = enc(), d = draft();
  return { dare: e.dares.length > 0, photo: shots(e).length > 0 || bye.list.length > 0 || byeSent(e).length > 0,
    name: !!(d.name || '').trim(), msg: !!(d.msg || '').trim() };
}
function paintDone(){
  const can = canSayBye(), card = $('memCard'), leave = $('leaveBtn');
  $('doneSubT').textContent = can ? m('doneSub') : t('doneSub');
  paintTee('doneShirt');
  card.hidden = !can;
  leave.classList.toggle('igbtn2', can); leave.classList.toggle('big', !can); leave.classList.toggle('big2', can);
  if (!can) return;
  leave.innerHTML = '<span class="l1"></span><span class="l2"></span>';
  leave.querySelector('.l1').textContent = m('sayBye'); leave.querySelector('.l2').textContent = m('sayByeS');
  const w = wallState(), tiles = [['dare', 'tDare'], ['photo', 'tPhoto'], ['name', 'tName'], ['msg', 'tMsgT']];
  const n = tiles.filter(x => w[x[0]]).length;
  $('mcH').textContent = m('mcH'); $('mcN').textContent = m('mcN').replace('{n}', n);
  $('mcFill').style.width = (n / 4 * 100) + '%'; $('mcAdd').textContent = m('mcAdd');
  /* the name and message are typed right here, kept with the goodbye draft (11 Dec 2026) */
  const d = draft(), nm = $('mcName'), mg = $('mcMsg');
  if (document.activeElement !== nm) nm.value = $('byeName').value || d.name || '';
  if (document.activeElement !== mg) mg.value = $('byeMsgIn').value || d.msg || '';
  nm.placeholder = m('namePh'); mg.placeholder = m('msgPhD');
  $('mcSaved').textContent = (w.name || w.msg) ? m('savedD') : '';
  $('mcAdd').textContent = m('addPics');
  /* every box is tappable (15 Dec 2026): Picture opens the camera, Name and Message open the keyboard */
  const box = $('mcTiles'); box.textContent = '';
  tiles.forEach(([k, lab], i) => {
    const pic = k === 'photo';
    const s = document.createElement(pic ? 'label' : (k === 'dare' ? 'span' : 'button'));
    if (k !== 'dare' && !pic) s.type = 'button';
    s.className = 'mct' + (w[k] ? ' on' : '') + (pic && w.photo ? ' pic' : '') + (k !== 'dare' ? ' tap' : '');
    s.style.setProperty('--r', [-3, 2, -2, 3][i] + 'deg');
    const b = document.createElement('b'); b.textContent = w[k] ? (pic ? '' : '✓') : (picBusy && pic ? m('picUp') : '+');
    if (pic && w.photo){ const src = lastThumb(); if (src){ const im = document.createElement('img'); im.src = src; im.alt = ''; b.appendChild(im); } }
    const l = document.createElement('small'); l.textContent = m(lab);
    s.appendChild(b); s.appendChild(l);
    if (pic){ const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.multiple = true; inp.className = 'mctin'; inp.setAttribute('aria-label', m(lab));
      inp.addEventListener('change', ev => { const f = [...(ev.target.files || [])]; ev.target.value = ''; picsNow(f); }); s.appendChild(inp); }
    if (k === 'name') s.onclick = () => { $('mcName').focus(); };
    if (k === 'msg') s.onclick = () => { $('mcMsg').focus(); };
    box.appendChild(s);
  });
}
const lastThumb = () => { const e = enc(), a = byeSent(e).map(x => x.thumb).filter(Boolean).concat(bye.list.map(x => x.thumb)); return a[a.length - 1] || shots(e)[0] || ''; };
/* pictures from the Dare complete screen are uploaded right away and added to the encounter
   (encounter_add_photos works before the goodbye), so they're not lost if nobody says goodbye.
   Any that fail wait on the wall and go with the goodbye, like before. */
let picBusy = false;
async function picsNow(files){
  if (!files.length) return;
  const e0 = enc(), room = MAX_PICS - byeSent(e0).length - bye.list.length; if (room <= 0) return;
  picBusy = true; paintDone();
  const done = [];
  for (const f of files.slice(0, room)){
    let r = null; try{ r = await shrink(f, 1080, .78); }catch(x){ continue; }
    const path = practice() ? null : await upload(r.blob);
    if (path) done.push({ photo: path, thumb: r.thumb }); else bye.list.push(r);
  }
  if (done.length && !practice()){
    let ok = false;
    try{ const res = await fetch(SB.url + '/rest/v1/rpc/encounter_add_photos', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_shirt: sh(), p_device: deviceId(), p_photos: done.map(x => x.photo) }) }); ok = res.ok && (await res.json()) === 'ok'; }catch(x){}
    if (ok){ const e = enc(); const prev = byeSent(e); e.bye = Object.assign({}, e.bye || {}, { photos: prev.concat(done).slice(-MAX_PICS) }); encSave(e); }
    else done.forEach(x => bye.list.push({ blob: null, thumb: x.thumb, path: x.photo }));
  }
  picBusy = false; saveDraft(); paintDone();
  track('done_pics', { n: files.length });
}
$('mcAdd').onclick = () => toGoodbye('byeCamBtn');
['mcName','mcMsg'].forEach(id => $(id).addEventListener('input', () => {
  $(id === 'mcName' ? 'byeName' : 'byeMsgIn').value = $(id).value; saveDraft(); paintDone(); saveSoon();
}));
/* the name and message also go to the server as they're typed (encounter_save_draft, 11 Dec 2026),
   so the wearer gets them even if the two lose each other before saying goodbye. Only after a
   real, code-confirmed dare (otherwise there is no encounter and the server says 'no'). */
let saveT = null;
function saveSoon(){
  if (practice()) return;
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    const name = $('byeName').value.trim(), msg = $('byeMsgIn').value.trim();
    const hurt = window.sdHurtful || (() => false);
    if (hurt(name) || hurt(msg)) return;
    try{
      await fetch(SB.url + '/rest/v1/rpc/encounter_save_draft', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
        body: JSON.stringify({ p_shirt: sh(), p_device: deviceId(), p_name: name || null, p_message: msg || null }) });
    }catch(x){}
  }, 1200);
}
/* after the first dare together: the 1-2-3 goes, and a pill keeps the goodbye one tap away */
window.sdDidDare = () => enc().dares.length > 0;
window.sdPaintPill = () => {
  const p = $('memPill'); if (!p) return;
  p.hidden = !(enc().dares.length > 0);
  $('mpH').textContent = m('pillH'); $('mpS').textContent = m('pillS');
};
$('memPill').onclick = () => toGoodbye();

/* previewing your own shirt: your own Instagram stands in for the wearer's */
async function ownIgForPreview(){
  try{
    const ses = await sbSession(); if (!ses) return;
    const r = await fetch(SB.url + '/rest/v1/profiles?select=instagram&id=eq.' + ses.user.id, { headers:{ apikey: SB.key, Authorization: 'Bearer ' + ses.access_token } });
    const d = r.ok ? await r.json() : []; const ig = d[0] && (d[0].instagram || '').replace(/^@/, '').trim();
    if (ig && owner){ owner.ig = ig; const e = enc(); e.oig = ig; encSave(e); }
  }catch(x){}
}
const ownerIg = () => (owner && owner.ig) || enc().oig || '';

/* ===== 3. the memory wall ===== */
let bye = { list: [] };  /* goodbye pictures picked but not sent yet: { blob, thumb } */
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
  /* the dares they did together: each one a polaroid if it has a picture, a ticket if not */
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
  $('byeIgL').textContent = m('igL'); $('byeIgNote').textContent = (ownerIg() || hasIgOwner()) ? m('igNote') : m('igNoteNone');
  $('byeWaL').textContent = m('waL');
  const ig = !!$('byeIg').value.trim();
  $('byeSendT').textContent = ig ? m('send') : m('sendBye'); $('byeSendS').textContent = ig ? m('sendS') : m('sendByeS');
  $('byeAnother').textContent = m('another'); paintTee('byeShirt'); $('byeSkip').textContent = m('skip');
}
const hasIgOwner = () => typeof hasIg !== 'undefined' && hasIg;
const filled = () => { const w = wallState(); return (w.name ? 1 : 0) + (w.msg ? 1 : 0) + (bye.list.length ? 1 : 0) + ($('byeIg').value.trim() || $('byeWa').value.trim() ? 1 : 0); };
['byeName','byeMsgIn','byeWa'].forEach(id => $(id).addEventListener('input', () => { saveDraft(); paintBye(); if (id !== 'byeWa') saveSoon(); }));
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
  /* upload every picture still waiting; the ones that fail stay on the wall for another try */
  const sentPics = byeSent(e), paths = [], left = [];
  if (kind === 'sent' && bye.list.length){
    $('byeSendT').textContent = m('sending');
    for (const x of bye.list){
      const path = x.path || (x.blob ? await upload(x.blob) : null);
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
  /* keep at most 6 small previews on the phone; the pictures themselves are uploaded */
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
  /* the connection: both faces, joined. After a swap it always shows; Follow only when we know theirs */
  const ig = ownerIg(), card = $('connCard'), swapped = !!(e.swapped && d.ig);
  card.hidden = !(ig || swapped);
  if (!card.hidden){
    card.classList.toggle('want', !swapped);
    $('connK').textContent = m(swapped ? (ig ? 'connK' : 'noIgK') : 'wantK');
    avatar($('connMe'), null, d.name || m('you2')); $('connMeT').textContent = swapped ? '@' + d.ig : (d.name || m('you2'));
    avatar($('connThem'), owner && owner.photo, who()); $('connThemT').textContent = ig ? '@' + ig : who();
    const b = $('connBtn'); b.hidden = swapped && !ig;
    if (swapped && ig){ b.href = 'https://instagram.com/' + encodeURIComponent(ig); b.target = '_blank'; b.textContent = m('connBtn').replace('{ig}', ig); b.onclick = () => sbLog('ig_click'); }
    else if (!swapped){ b.removeAttribute('target'); b.href = '#'; b.textContent = m('wantBtn'); b.onclick = ev => { ev.preventDefault(); toGoodbye('byeIg'); }; }
  }
  $('saveH').textContent = m('saveH'); $('saveP').textContent = m('saveP');
  $('saveBtn').textContent = m('saveBtn'); $('saveBtn').href = saveHref(); $('saveNote').textContent = loggedIn() ? '' : m('saveNote');
  $('notNowBtn').textContent = m('notNow');
  $('sdIgK').textContent = m('igK'); $('sdIgB').textContent = m('igB'); $('sdIgBtn').textContent = m('igBtn');
}
$('sentMore').onclick = () => toGoodbye();
$('sdIg').addEventListener('click', () => track('brand_ig', { from: 'sent' }));
$('xTag').addEventListener('click', () => track('brand_ig', { from: 'dare_pic' }));
$('saveBtn').addEventListener('click', ev => {
  track('save_encounter');
  if (!loggedIn()){ ev.preventDefault(); openKeep(); }
});

/* ===== 4b. not logged in yet: a page that shows what an account keeps (9 Dec 2026) ===== */
const KP = {
  en:{ kick:'DON’T LOSE TONIGHT', h:'Right now, tonight only lives on this phone.', p:'Make a free account and it’s yours for good: every dare, every picture, every person you met.',
       name:'You + {name}', l1:'Tonight’s pictures and dares', l1s:'Saved, even if you change phones or clear your browser.',
       l2:'Your progress', l2s:'People met and dares done, counted across every night.',
       l3:'Every encounter, one page', l3s:'Tonight is the first. The next ones land right under it.',
       go:'Save my night', note:'With Google or email, 20 seconds, no password.', not:'Not now' },
  es:{ kick:'QUE NO SE PIERDA ESTA NOCHE', h:'Ahora mismo, esta noche solo vive en este móvil.', p:'Crea una cuenta gratis y será tuya para siempre: cada reto, cada foto, cada persona que has conocido.',
       name:'Tú + {name}', l1:'Las fotos y los retos de esta noche', l1s:'Guardados, aunque cambies de móvil o borres el navegador.',
       l2:'Tu progreso', l2s:'Gente que has conocido y retos hechos, sumados noche tras noche.',
       l3:'Cada encuentro, en una página', l3s:'Esta noche es el primero. Los siguientes van justo debajo.',
       go:'Guardar mi noche', note:'Con Google o email, 20 segundos, sin contraseña.', not:'Ahora no' },
  hu:{ kick:'NE VESSZEN EL A MAI ESTE', h:'A mai este most csak ezen a telefonon él.', p:'Csinálj egy ingyenes fiókot, és örökre a tiéd: minden kihívás, minden fotó, mindenki, akit megismertél.',
       name:'Te + {name}', l1:'A ma esti fotók és kihívások', l1s:'Megmaradnak, akkor is, ha telefont váltasz vagy törlöd a böngészőt.',
       l2:'A fejlődésed', l2s:'Új ismerősök és teljesített kihívások, minden estéről összeszámolva.',
       l3:'Minden találkozás egy oldalon', l3s:'A mai az első. A következők közvetlenül alá kerülnek.',
       go:'Elmentem az estémet', note:'Google-lel vagy e-maillel, 20 másodperc, jelszó nélkül.', not:'Most nem' }
};
const kx = k => ((KP[LANG] || KP.en)[k] || KP.en[k]).replace(/\{name\}/g, who());
function paintKeep(){
  [['kKick','kick'],['kH','h'],['kP','p'],['kName','name'],['kL1','l1'],['kL1s','l1s'],['kL2','l2'],['kL2s','l2s'],['kL3','l3'],['kL3s','l3s'],['kGo','go'],['kNote','note'],['kNot','not']]
    .forEach(([id, k]) => { $(id).textContent = kx(k); });
  $('kGo').href = saveHref();
  /* tonight's real pictures around the big star; made-up colour polaroids if there are none */
  const e = enc(), pics = shots(e).concat(byeSent(e).map(x => x.thumb).filter(Boolean)).slice(0, 3), box = $('kPics');
  box.textContent = '';
  for (let i = 0; i < 3; i++){
    const d = document.createElement('span'); d.className = 'kpol p' + i + (pics[i] ? '' : ' g' + (i + 1)); d.style.setProperty('--d', (1 + i * .18) + 's');
    if (pics[i]){ const im = document.createElement('img'); im.src = pics[i]; im.alt = ''; d.appendChild(im); }
    box.appendChild(d);
  }
}
let kFrom = 'sent';
function openKeep(){
  kFrom = $('v-thanks').hidden ? 'sent' : 'thanks';
  paintKeep(); show('keep'); document.body.classList.add('storying'); track('save_explainer');
}
function closeKeep(){
  if (kFrom === 'thanks'){ show('thanks'); return; }
  document.body.classList.remove('storying'); show('sent');
}
$('kClose').onclick = closeKeep;
$('kNot').onclick = () => { track('save_not_now'); if (kFrom === 'thanks') show('thanks'); else openStory('sent'); };
$('kGo').addEventListener('click', () => track('save_go'));
$('notNowBtn').onclick = () => { track('save_not_now'); openStory(); };

/* ===== 5. the shirt, as a story: what you'd get with your own (8 Dec 2026) =====
   Six full-screen slides like Instagram Stories. Only a tap moves them (Aron, 8 Dec: no
   auto-advance): right side forward, left side back. The bars show where you are. */
const ST = {
  en:{ k0:'WHAT IF IT WAS YOU?', h0:'Tonight you went up to {name}.', p0:'With your own shirt and QR code, people come up to YOU.',
       h1:'Get notified when someone notices you.',
       n:[['Someone just scanned your shirt','They’re spinning a dare for you','now'],['Someone’s on their way over','Ready for a dare with you','1 min'],['Dare done ✓','They typed your code. +1 person met','4 min'],['New memory in your sky','A picture and a message for you','6 min'],['Another scan','Here we go again','9 min']],
       h2:'Every story, in one place.', p2:'The pictures, dares and messages from every night out, all collected in your own sky.',
       k3:'THE MORNING AFTER', h3:'Wake up to what happened.', mFrom:'From STREETDARE · 12:00', mSub:'Last night: 14 scans, 5 dares', mScans:'scans', mDares:'dares done', mPeople:'new people', mMsgs:'3 messages waiting for you', m1:'Same time next Friday? You owe me a rematch.', m2:'Best conga line of my life 😂', m3:'Thanks for making my first week in Madrid',
       h4:'Your shirt. Your dares.', p4:'Pick a deck for the night, or write dares only you’d come up with.', p4b:'One shirt, every deck: switch whenever you want.', dParty:'+ Wild mode', dStreet:'for daytime', dFest:'for the weekend', dOwnK:'DARE BY YOU', dOwn:'Get me to dance on top of the bar.',
       tag:'FOUNDERS’ PRICE', h5:'Be first when the shirts are ready.', p5:'Everyone on the list gets the Founders’ price.', pass:'Out with friends tonight? Try the Shirtless Pass', save:'Save my memories', again:'Watch again', tap:'Tap to continue' },
  es:{ k0:'¿Y SI FUERAS TÚ?', h0:'Esta noche te has acercado tú a {name}.', p0:'Con tu propia camiseta y tu código QR, la gente se acerca a TI.',
       h1:'Entérate cuando alguien se fije en ti.',
       n:[['Alguien acaba de escanear tu camiseta','Está girando un reto para ti','ahora'],['Alguien viene hacia ti','Con ganas de un reto contigo','1 min'],['Reto hecho ✓','Ha escrito tu código. +1 persona','4 min'],['Nuevo recuerdo en tu cielo','Una foto y un mensaje para ti','6 min'],['Otro escaneo','Allá vamos otra vez','9 min']],
       h2:'Todas tus historias, en un solo sitio.', p2:'Las fotos, los retos y los mensajes de cada noche, todo guardado en tu propio cielo.',
       k3:'LA MAÑANA SIGUIENTE', h3:'Despiértate con lo que pasó.', mFrom:'De STREETDARE · 12:00', mSub:'Anoche: 14 escaneos, 5 retos', mScans:'escaneos', mDares:'retos hechos', mPeople:'personas nuevas', mMsgs:'3 mensajes te esperan', m1:'¿Repetimos el viernes que viene? Me debes la revancha.', m2:'La mejor conga de mi vida 😂', m3:'Gracias por hacer genial mi primera semana en Madrid',
       h4:'Tu camiseta. Tus retos.', p4:'Elige una baraja para la noche o escribe retos que solo se te ocurrirían a ti.', p4b:'Una camiseta, todas las barajas: cambia cuando quieras.', dParty:'+ Modo Salvaje', dStreet:'para el día', dFest:'para el finde', dOwnK:'RETO TUYO', dOwn:'Consigue que baile encima de la barra.',
       tag:'FOUNDERS’ PRICE', h5:'Sé de los primeros cuando salgan las camisetas.', p5:'Todos los de la lista tienen el Founders’ price.', pass:'¿Sales con amigos esta noche? Prueba el Shirtless Pass', save:'Guardar mis recuerdos', again:'Ver otra vez', tap:'Toca para seguir' },
  hu:{ k0:'MI LENNE, HA TE LENNÉL?', h0:'Ma este te mentél oda hozzá: {name}.', p0:'Saját pólóval és QR-kóddal HOZZÁD jönnek oda az emberek.',
       h1:'Kapj értesítést, amikor valaki felfigyel rád.',
       n:[['Valaki most szkennelte be a pólódat','Épp kihívást pörget neked','most'],['Valaki jön feléd','Kész egy kihívásra veled','1 perce'],['Kihívás teljesítve ✓','Beírta a kódodat. +1 új ismerős','4 perce'],['Új emlék az égboltodon','Egy fotó és egy üzenet neked','6 perce'],['Újabb szkennelés','Kezdődik újra','9 perce']],
       h2:'Minden sztorid egy helyen.', p2:'Minden este fotói, kihívásai és üzenetei, összegyűjtve a saját égboltodon.',
       k3:'MÁSNAP REGGEL', h3:'Ébredj arra, ami történt.', mFrom:'A STREETDARE-től · 12:00', mSub:'Tegnap este: 14 szkennelés, 5 kihívás', mScans:'szkennelés', mDares:'kihívás', mPeople:'új ismerős', mMsgs:'3 üzenet vár rád', m1:'Jövő péntek, ugyanitt? Tartozol egy visszavágóval.', m2:'Életem legjobb kongasora 😂', m3:'Köszi, hogy szuper lett az első hetem Madridban',
       h4:'A te pólód. A te kihívásaid.', p4:'Válassz paklit az estére, vagy írj olyan kihívásokat, amik csak neked jutnának eszedbe.', p4b:'Egy póló, az összes pakli: válts, amikor csak akarsz.', dParty:'+ Vad mód', dStreet:'nappalra', dFest:'hétvégére', dOwnK:'A TE KIHÍVÁSOD', dOwn:'Érd el, hogy táncoljak a pult tetején.',
       tag:'FOUNDERS’ PRICE', h5:'Legyél az elsők között, amikor kijönnek a pólók.', p5:'Mindenki, aki fent van a listán, Founders’ price-t kap.', pass:'Ma este a barátaiddal vagy? Próbáld ki a Shirtless Passt', save:'Elmentem az emlékeimet', again:'Újra megnézem', tap:'Koppints a folytatáshoz' }
};
const sx = k => { const v = (ST[LANG] || ST.en)[k]; return typeof v === 'string' ? v.replace(/\{name\}/g, who()) : v; };
const SN = 6;
let si = 0, sTimer = null, sFrom = 'done';
function paintStory(){
  const sec = $('v-thanks');
  sec.querySelectorAll('[data-st]').forEach(el => { el.textContent = sx(el.dataset.st); });
  const box = $('sNotis'); box.textContent = '';
  (sx('n') || []).forEach((n, i) => {
    const d = document.createElement('div'); d.className = 'snoti pop'; d.style.setProperty('--d', (.4 + i * .7) + 's');
    d.innerHTML = '<span class="sicon" aria-hidden="true"><img src="/img/icon-192.png" alt=""></span><span><b></b><small></small></span><em></em>';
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
    if (k <= si) f.style.width = '100%';
    b.appendChild(f); bars.appendChild(b); }
  const last = si === SN - 1;
  $('sTap').hidden = last; $('sNext').hidden = last; $('sPrev').hidden = last;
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
$('thxSave').addEventListener('click', ev => { if (!loggedIn()){ ev.preventDefault(); openKeep(); } });
document.querySelectorAll('[data-story]').forEach(b => b.addEventListener('click', () => openStory()));

document.addEventListener('langchange', () => {
  if (window.sdPaintPill) window.sdPaintPill();
  if (!$('v-accept').hidden) paintExtras();
  if (!$('v-done').hidden) paintDone();
  if (!$('v-bye').hidden) paintBye();
  if (!$('v-sent').hidden) paintSent();
  if (!$('v-thanks').hidden) paintStory();
  if (!$('v-keep').hidden) paintKeep();
});

window.sdMem = { paintExtras, collectExtras, afterDone, canSayBye, toGoodbye, paintDone };
/* a dare restored after a reload may already be on the accept screen */
if (!$('v-accept').hidden) paintExtras();
})();
