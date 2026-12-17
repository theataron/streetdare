/* ===== STREETDARE - the page a shirt's QR code opens ===== */
const VIEWS = ['hi','why','how','spin','show','accept','confirm','done','bye','sent','thanks','keep'];
let owner = SHIRTS[SHIRT.toLowerCase()] || null;
const demo = !SHIRT || SHIRT === 'demo';
/* "Try a dare" from anywhere (menu, homepage, any page) lands on the demo. An owner who is logged in
   goes to their OWN scan page instead, so they see what people see when they scan them
   (Aron, 17 Dec). Nothing is counted there (?mine=1). ?s=demo&deck=street stays the demo. */
(function ownInsteadOfDemo(){
  const q = new URLSearchParams(location.search);
  if (!demo || q.has('deck') || q.get('demo') === '1' || typeof loggedIn !== 'function' || !loggedIn()) return;
  const go = id => location.replace('/p/?s=' + encodeURIComponent(id) + '&mine=1');
  let cached = ''; try{ cached = sessionStorage.getItem('sd_myshirt') || ''; }catch(e){}
  if (cached && cached !== '-') return go(cached);
  if (cached === '-') return;
  document.documentElement.classList.add('lookingup');
  const done = () => document.documentElement.classList.remove('lookingup');
  setTimeout(done, 2500);
  sbSession().then(s => s && fetch(SB.url + '/rest/v1/rpc/owner_home', { method:'POST', headers:{ apikey: SB.key, Authorization:'Bearer ' + s.access_token, 'Content-Type':'application/json' }, body:'{}' }))
    .then(r => r && r.ok ? r.json() : null)
    .then(h => { if (!h){ done(); return; } const id = (h.shirts && h.shirts[0]) || '-'; try{ sessionStorage.setItem('sd_myshirt', id); }catch(e){} if (id !== '-') go(id); else done(); })
    .catch(done);
})();
let current = null, spinning = false, seen = [];

const who = () => (owner && owner.name) ? owner.name : t('thePerson');
const fill = k => t(k).replace('{name}', who());
if (!demo && !MINE_PREVIEW) refSave(SHIRT.toLowerCase());

function show(v){
  VIEWS.forEach(n => $('v-'+n).hidden = n !== v);
  if (window.sdMenu) window.sdMenu.close(); else $('menu').hidden = true;
  document.body.classList.toggle('hot', $('devil').checked && ['spin','accept','confirm','done'].includes(v));
  document.body.style.overflow = v === 'show' ? 'hidden' : '';
  document.body.classList.toggle('showing', v === 'show');
  document.body.classList.toggle('inintro', ['hi','why','how'].includes(v));
  window.scrollTo(0,0);
  if (['hi','why','how'].includes(v)) fitIntro($('v-' + v));
}
/* The intro screens must fit on one phone screen without scrolling (Aron, 30 Nov). The big
   picture of each screen (picture, picture stack, the drawn path) shrinks until the page fits. */
function fitIntro(sec){
  if (!sec || sec.hidden) return;
  const vis = sec.querySelector('.ipic, .istack:not([hidden]), .ipath'); if (!vis) return;
  vis.style.zoom = '';
  /* the wearer's pictures (9 Dec, Aron: "as big as possible"): as wide as the screen allows, then
     taller until they reach the button. Never over the text above or the button below. */
  if (vis.classList.contains('istack')){
    vis.style.setProperty('--gx', '0px');
    const z = Math.min(1.45, Math.max(1, (sec.clientWidth - 8) / 292));
    vis.style.zoom = String(z);
    requestAnimationFrame(() => {
      const btns = sec.querySelector('.stack');
      const over = document.documentElement.scrollHeight - window.innerHeight;
      if (over > 0){ const h = vis.getBoundingClientRect().height; vis.style.zoom = String(Math.max(.5, z * (h - over - 4) / h)); return; }
      const free = btns.getBoundingClientRect().top - vis.getBoundingClientRect().bottom - 14;
      if (free > 0) vis.style.setProperty('--gx', Math.min(free / z, vis.classList.contains('n1') ? 170 : 120) + 'px');
    });
    return;
  }
  requestAnimationFrame(() => {
    const over = document.documentElement.scrollHeight - window.innerHeight;
    if (over <= 0) return;
    const h = vis.offsetHeight; if (!h) return;
    vis.style.zoom = String(Math.max(.5, (h - over - 4) / h));
  });
}
let fitT; window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => ['hi','why','how'].forEach(v => fitIntro($('v-' + v))), 150); });

/* ----- menu ----- */
$('mSpinLink').onclick = e => { e.preventDefault(); if (window.sdMenu) window.sdMenu.close(); };
document.querySelectorAll('[data-to]').forEach(a => { a.href = '../' + (SHIRT ? '?s=' + SHIRT : '') + '#' + a.dataset.to; });
$('homeLogo').href = '../' + (SHIRT ? '?s=' + SHIRT : '');

/* ----- the dare deck: cards flick off the top until yours lands ----- */
const deckEl = $('deck'), front = $('front'), machine = $('machine'), burst = $('burst');
const still = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function deckReset(){ machine.classList.remove('won','shuffling'); front.classList.remove('flip'); burst.textContent = ''; }
function flick(){
  const g = document.createElement('div'); g.className = 'card ghost'; g.textContent = $('reel').textContent;
  g.style.setProperty('--dir', Math.random() < .5 ? -1 : 1);
  deckEl.appendChild(g); g.addEventListener('animationend', () => g.remove());
}
function confetti(){
  burst.textContent = '';
  const cols = ['var(--red)','#ffc531','var(--ink)','#2a5bd7','var(--blush)'];
  for (let i = 0; i < 18; i++){
    const c = document.createElement('i'), a = (i / 18) * Math.PI * 2, d = 90 + Math.random() * 70;
    c.style.cssText = '--x:' + Math.cos(a) * d + 'px;--y:' + (Math.sin(a) * d - 30) + 'px;--r:' + (Math.random() * 540 - 270) + 'deg;background:' + cols[i % cols.length] + ';animation-delay:' + Math.random() * .08 + 's';
    burst.appendChild(c);
  }
}

/* decks: start with the built-in copy (js/quests.js), swap in the live ones from the database when they arrive */
const DECKS = { classic: QUESTS.classic, spicy: QUESTS.devil, shirt: (owner && owner.quests) || [] };
/* Wild mode adds the bolder dares on top of the Party deck */
const deck = () => DECKS.classic.concat(DECKS.shirt, $('devil').checked ? DECKS.spicy : []);
const isAdult = q => !!(q && (q.adult || q[2]));
/* Two calls, not one (15 Dec 2026, after the first night out): the wearer's name and picture come
   from a tiny call that is painted the moment it lands; the dare list is the big download and
   comes on its own. Before, both waited for each other, and on a slow club connection the 4 s
   timeout could drop the name and picture with the list. The card is also kept for the session,
   so a reload shows the wearer straight away. */
const CARD_KEY = () => 'sd_card_' + SHIRT.toLowerCase();
function useCard(c){
  if (!c) return;
  if (c.status === 'off'){ shirtOff(); return; }
  if (c.status === 'new'){ shirtNew(); return; }
  /* A shirt can be printed and handed over before anyone has claimed it, and then it has no
     name yet: it stays on the anonymous card until its owner claims it. */
  hasIg = !!c.has_ig;
  /* the deck playing on this shirt: the Street Deck has its own look and flow (js/street.js, 17 Dec 2026) */
  if (window.sdStreetCard) sdStreetCard(c.deck);
  const nm = (c.name || '').trim();
  if (nm) owner = Object.assign({}, owner, { name: nm, ig: c.ig || (owner && owner.ig) || '', photo: c.photo || '' });
  if (c.photo && /^https:\/\//.test(c.photo)){ const im = new Image(); im.src = c.photo; }
  applyLang(); paintPhoto(); paintExtras();
}
async function loadCard(){
  const s = demo ? '' : SHIRT.toLowerCase(); if (!s) return;
  try{ const c = JSON.parse(sessionStorage.getItem(CARD_KEY()) || 'null'); if (c) useCard(c); }catch(e){}
  for (const ms of [6000, 12000]){
    try{
      const r = await sbGet('rpc/shirt_card?p_id=' + encodeURIComponent(s), ms);
      if (r[0]){ try{ sessionStorage.setItem(CARD_KEY(), JSON.stringify(Object.assign({}, r[0], { ig: '' }))); }catch(e){} useCard(r[0]); }
      return;
    }catch(e){ /* slow or asleep: one more try with more time */ }
  }
}
async function loadLiveDecks(){
  const s = demo ? '' : SHIRT.toLowerCase();
  const where = s ? 'or=(deck_id.in.(classic,spicy),shirt_id.eq.' + encodeURIComponent(s) + ')' : 'deck_id=in.(classic,spicy)';
  try{
    const rows = await sbGet('dares?select=id,deck_id,shirt_id,text_en,text_es,text_hu,adult,extra,needs_photo,label_en,label_es,label_hu,two_fields,also_winner&active=eq.true&' + where + '&order=sort,id', 15000);
    const live = { classic: [], spicy: [], shirt: [] };
    rows.forEach(r => { const q = [r.text_en, r.text_es]; q.id = r.id; q.adult = !!r.adult; q.hu = r.text_hu || ''; q.deck = r.shirt_id ? 'shirt' : r.deck_id;
      /* what the dare saves for the memory: a picture, who won, a short answer */
      q.x = { extra: r.extra || 'none', photo: !!r.needs_photo, lab: { en: r.label_en || '', es: r.label_es || '', hu: r.label_hu || '' }, two: !!r.two_fields, win: !!r.also_winner };
      (live[q.deck] || []).push(q); });
    /* only swap decks between spins, never under a dare that is already on screen */
    if (live.classic.length && !spinning){ DECKS.classic = live.classic; DECKS.spicy = live.spicy.length ? live.spicy : DECKS.spicy; DECKS.shirt = live.shirt; seen = []; }
  }catch(e){ /* offline or database asleep: keep the built-in decks */ }
}
/* a shirt switched off after reports (fair play): no dares through it */
const OFF = {
  en:{ h:'This shirt is taking a break 🌙', p:'STREETDARE shirts have a QR code on the back. It means the person wearing it is up for meeting new people.',
       s1:'Scan the shirt', s2:'Get a random dare', s3:'Do it together',
       p2:'This shirt is inactive right now. Maybe its owner is on a break, or in the middle of another challenge. Two ways to play tonight anyway:',
       t1:'Live now', c1h:'Shirtless Pass', c1p:'No shirt needed. 24 hours of dares on your phone for you and your friends: walk up to strangers, collect points and see who wins.', b:'Play with the Shirtless Pass',
       t2:'Coming soon', c2h:'Your own shirt', c2p:'Your own QR on the back, so people come up to you. New dare decks, your own dares and stats every time you wear it.', b2:'I want my own shirt', lb:'Tonight', you:'You' },
  es:{ h:'Esta camiseta se está tomando un descanso 🌙', p:'Las camisetas STREETDARE llevan un código QR en la espalda. Significa que quien la lleva tiene ganas de conocer gente nueva.',
       s1:'Escanea la camiseta', s2:'Te sale un reto', s3:'Lo hacéis juntos',
       p2:'Esta camiseta está inactiva ahora mismo. Puede que su dueño esté de descanso o en medio de otro reto. Dos formas de jugar esta noche igualmente:',
       t1:'Ya disponible', c1h:'Shirtless Pass', c1p:'Sin camiseta. 24 horas de retos en el móvil para ti y tus amigos: acercaos a desconocidos, sumad puntos y a ver quién gana.', b:'Jugar con el Shirtless Pass',
       t2:'Muy pronto', c2h:'Tu propia camiseta', c2p:'Tu propio QR en la espalda, para que la gente venga a ti. Nuevas barajas de retos, tus propios retos y estadísticas cada vez que la llevas.', b2:'Quiero mi propia camiseta', lb:'Esta noche', you:'Tú' },
  hu:{ h:'Ez a póló most pihen 🌙', p:'A STREETDARE pólók hátán QR-kód van. Ez azt jelenti, hogy aki viseli, szívesen megismer új embereket.',
       s1:'Szkenneld be a pólót', s2:'Kapsz egy kihívást', s3:'Együtt megcsináljátok',
       p2:'Ez a póló most nem aktív. Lehet, hogy a gazdája épp szünetet tart, vagy egy másik kihívás közepén jár. Két mód, hogy ma este így is játssz:',
       t1:'Már elérhető', c1h:'Shirtless Pass', c1p:'Póló nélkül. 24 óra kihívás a telefonodon neked és a barátaidnak: menjetek oda idegenekhez, gyűjtsetek pontokat, és kiderül, ki nyer.', b:'Játék a Shirtless Passszal',
       t2:'Hamarosan', c2h:'Saját póló', c2p:'Saját QR-kód a hátadon, hogy hozzád jöjjenek az emberek. Új kihíváspaklik, saját kihívások és statisztikák minden alkalommal, amikor viseled.', b2:'Saját pólót szeretnék', lb:'Ma este', you:'Te' }
};
let isOff = false;
function shirtOff(){
  isOff = true;
  const paint = () => { const x = OFF[LANG] || OFF.en;
    [['offH','h'],['offP','p'],['offS1','s1'],['offS2','s2'],['offS3','s3'],['offP2','p2'],['offTag1','t1'],['offC1h','c1h'],['offC1p','c1p'],['offBtn','b'],['offTag2','t2'],['offC2h','c2h'],['offC2p','c2p'],['offBtn2','b2'],['offLb','lb'],['offYou','you']]
      .forEach(([id, k]) => { $(id).textContent = x[k]; }); };
  document.querySelectorAll('main > section').forEach(s => { s.hidden = s.id !== 'v-off'; });
  const b = $('spinBtn'); if (b) b.disabled = true;
  paint(); document.addEventListener('langchange', paint);
  new MutationObserver(() => { document.querySelectorAll('main > section').forEach(s => { if (s.id !== 'v-off' && !s.hidden) s.hidden = true; }); $('v-off').hidden = false; })
    .observe(document.querySelector('main'), { subtree:true, attributes:true, attributeFilter:['hidden'] });
}
/* A shirt that has been printed and handed over but that nobody has claimed yet. It is not
   playable: whoever scans it would be spinning dares against an empty profile, and the owner
   would never see them. Instead the page explains STREETDARE and offers the claim code, which
   only the person holding the shirt has. */
const NEWS = {
  en:{ h:'This shirt isn\u2019t activated yet \ud83d\udd12', p:'STREETDARE shirts have a QR code on the back. You scan it, you get a dare, and you do it together with the person wearing it. It is the easiest way to start talking to someone new.',
       s1:'Scan the shirt', s2:'Get a random dare', s3:'Do it together',
       boxH:'Is this your shirt?', boxP:'It came with a claim code. Enter it and the shirt becomes yours: your name and picture, your dare code and your own dares.',
       btn:'Activate my shirt \u2192', bad:'That code doesn\u2019t look right. It looks like DARE-XXXXXX.',
       p2:'Not your shirt? Nobody has activated this one yet, so there are no dares on it. Two ways to play tonight anyway:',
       b1:'Play with the Shirtless Pass', b2:'I want my own shirt' },
  es:{ h:'Esta camiseta a\u00fan no est\u00e1 activada \ud83d\udd12', p:'Las camisetas STREETDARE llevan un c\u00f3digo QR en la espalda. Lo escaneas, te sale un reto y lo hac\u00e9is juntos con quien la lleva puesta. Es la forma m\u00e1s f\u00e1cil de empezar a hablar con alguien nuevo.',
       s1:'Escanea la camiseta', s2:'Te sale un reto', s3:'Lo hac\u00e9is juntos',
       boxH:'\u00bfEs tu camiseta?', boxP:'Ven\u00eda con un c\u00f3digo de activaci\u00f3n. Introd\u00facelo y la camiseta pasa a ser tuya: tu nombre y tu foto, tu c\u00f3digo de reto y tus propios retos.',
       btn:'Activar mi camiseta \u2192', bad:'Ese c\u00f3digo no parece correcto. Tiene la forma DARE-XXXXXX.',
       p2:'\u00bfNo es tu camiseta? Nadie ha activado esta todav\u00eda, as\u00ed que no tiene retos. Dos formas de jugar esta noche igualmente:',
       b1:'Jugar con el Shirtless Pass', b2:'Quiero mi propia camiseta' },
  hu:{ h:'Ez a p\u00f3l\u00f3 m\u00e9g nincs aktiv\u00e1lva \ud83d\udd12', p:'A STREETDARE p\u00f3l\u00f3k h\u00e1t\u00e1n QR-k\u00f3d van. Beszkenneled, kapsz egy kih\u00edv\u00e1st, \u00e9s azzal csin\u00e1lod meg, aki a p\u00f3l\u00f3t viseli. Ez a legegyszer\u0171bb m\u00f3d, hogy sz\u00f3ba \u00e1llj valakivel, akit m\u00e9g nem ismersz.',
       s1:'Szkenneld be a p\u00f3l\u00f3t', s2:'Kapsz egy kih\u00edv\u00e1st', s3:'Egy\u00fctt megcsin\u00e1lj\u00e1tok',
       boxH:'A ti\u00e9d ez a p\u00f3l\u00f3?', boxP:'Kaptál hozz\u00e1 egy aktiv\u00e1l\u00f3 k\u00f3dot. \u00cdrd be, \u00e9s a p\u00f3l\u00f3 a ti\u00e9d lesz: a neved \u00e9s a f\u00e9nyk\u00e9ped, a saj\u00e1t kih\u00edv\u00e1sk\u00f3dod \u00e9s a saj\u00e1t kih\u00edv\u00e1said.',
       btn:'Aktiv\u00e1lom a p\u00f3l\u00f3mat \u2192', bad:'Ez a k\u00f3d nem t\u0171nik j\u00f3nak. \u00cdgy n\u00e9z ki: DARE-XXXXXX.',
       p2:'Nem a ti\u00e9d? Ezt m\u00e9g senki nem aktiv\u00e1lta, \u00edgy nincsenek rajta kih\u00edv\u00e1sok. K\u00e9t m\u00f3d, hogy ma este \u00edgy is j\u00e1tssz:',
       b1:'J\u00e1t\u00e9k a Shirtless Passszal', b2:'Saj\u00e1t p\u00f3l\u00f3t szeretn\u00e9k' }
};
let isNew = false;
function shirtNew(){
  isNew = true;
  const paint = () => { const x = NEWS[LANG] || NEWS.en;
    [['newH','h'],['newP','p'],['newS1','s1'],['newS2','s2'],['newS3','s3'],['newBoxH','boxH'],['newBoxP','boxP'],['newBtn','btn'],['newP2','p2'],['newBtn1','b1'],['newBtn2','b2']]
      .forEach(([id, k]) => { const el = $(id); if (el) el.textContent = x[k]; }); };
  document.querySelectorAll('main > section').forEach(sec => { sec.hidden = sec.id !== 'v-new'; });
  const b = $('spinBtn'); if (b) b.disabled = true;
  paint(); document.addEventListener('langchange', paint);
  new MutationObserver(() => { document.querySelectorAll('main > section').forEach(sec => { if (sec.id !== 'v-new' && !sec.hidden) sec.hidden = true; }); $('v-new').hidden = false; })
    .observe(document.querySelector('main'), { subtree:true, attributes:true, attributeFilter:['hidden'] });

  /* The code is checked by claim_shirt, which needs a logged-in account, so the form only
     checks the shape here and hands the code to /me, which claims it after login. */
  const form = $('newForm'), input = $('newCode'), err = $('newErr');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const code = (input.value || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!/^DARE-[A-Z0-9]{6}$/.test(code)){
      err.textContent = (NEWS[LANG] || NEWS.en).bad; err.hidden = false; input.focus(); return;
    }
    err.hidden = true;
    location.href = '/me/?claim=' + encodeURIComponent(code);
  });
}
/* preview without a real unclaimed shirt: /p/?s=demo&preview=new */
if (new URLSearchParams(location.search).get('preview') === 'new') setTimeout(shirtNew, 0);
/* preview of the switched-off screen without switching off a real shirt: /p/?s=demo&preview=off */
if (new URLSearchParams(location.search).get('preview') === 'off') setTimeout(shirtOff, 0);
/* after a completed dare: the wearer's Instagram, if they chose to show it */
const EXTRA = {
  en:{ igH:'Don’t lose each other 👀', igP:'You just did a dare with {name}. Follow them now, so you can find each other after tonight.', ig:'Follow @{ig} on Instagram',
       lock:'Want {name}’s Instagram? Ask for their 4-digit dare code.', lockBtn:'I have the code 🔐', leave:'Back to your friends 👋', igLeave:'Follow @{ig} & back to your friends 👋', bye:'Have an amazing time 🙌 Scan again whenever you want another dare.', rateL:'How was this dare?', rateThx:'Thanks! 🙌', star:'{n} out of 5 stars', by:'✍️ Dare by {name}', mine:'Is this your shirt? Open your dashboard →' },
  es:{ igH:'No os perdáis 👀', igP:'Acabas de hacer un reto con {name}. Síguele ahora para encontraros después de esta noche.', ig:'Sigue a @{ig} en Instagram',
       lock:'¿Quieres el Instagram de {name}? Pídele su código de reto de 4 cifras.', lockBtn:'Tengo el código 🔐', leave:'Volver con tus amigos 👋', igLeave:'Sigue a @{ig} y vuelve con tus amigos 👋', bye:'¡Que lo pases genial! 🙌 Escanea otra vez cuando quieras otro reto.', rateL:'¿Qué tal este reto?', rateThx:'¡Gracias! 🙌', star:'{n} de 5 estrellas', by:'✍️ Reto de {name}', mine:'¿Es tu camiseta? Abre tu panel →' },
  hu:{ igH:'Ne veszítsétek el egymást 👀', igP:'Most csináltál meg egy kihívást vele: {name}. Kövesd be most, hogy ma este után is megtaláljátok egymást.', ig:'Kövesd: @{ig} Instagramon',
       lock:'Kéne {name} Instagramja? Kérd el a 4 jegyű kihíváskódját.', lockBtn:'Megvan a kód 🔐', leave:'Vissza a barátaidhoz 👋', igLeave:'Kövesd: @{ig}, és vissza a barátaidhoz 👋', bye:'Érezd jól magad 🙌 Szkenneld be újra, ha jöhet a következő kihívás.', rateL:'Milyen volt ez a kihívás?', rateThx:'Köszönjük! 🙌', star:'{n} csillag az 5-ből', by:'✍️ {name} kihívása', mine:'A te pólód? Nyisd meg a profilodat →' }
};
let verified = false;
/* shirt_card tells us whether the wearer chose to share an Instagram, without giving it away:
   no point asking the scanner for a code to unlock something that isn't there. */
let hasIg = false;
/* the dashboard link is for the person this shirt belongs to, not for anyone who happens to be logged in */
let isMine = false;
async function checkMine(){
  if (demo || window.STAGE || !SHIRT) return;
  try{
    const ses = await sbSession(); if (!ses) return;
    const r = await fetch(SB.url + '/rest/v1/shirts?select=id&id=eq.' + encodeURIComponent(SHIRT.toLowerCase()) + '&owner_id=eq.' + ses.user.id,
      { headers:{ apikey: SB.key, Authorization: 'Bearer ' + ses.access_token } });
    isMine = r.ok && (await r.json()).length > 0;
  }catch(e){ /* logged out or offline: the link just stays hidden */ }
  paintExtras();
}
function paintExtras(){
  const x = EXTRA[LANG] || EXTRA.en, ig = $('igReveal');
  /* the wearer's Instagram only comes back from the server after the right dare code */
  const has = verified && !!(owner && owner.ig);
  /* Nobody's Instagram shows on this screen any more: it comes only after "Send" on the goodbye (js/memories.js) */
  $('igCard').hidden = true;
  $('igLocked').hidden = verified || practice() || demo || !hasIg;
  if (has){
    ig.href = 'https://instagram.com/' + encodeURIComponent(owner.ig); ig.textContent = x.ig.replace('{ig}', owner.ig);
    $('igH').textContent = x.igH;
    const pic = $('igPic'), src = owner.photo; pic.hidden = !(src && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(src)); if (!pic.hidden){ pic.src = src; pic.alt = who(); }
  }
  $('igLockP').textContent = codeKind === 'sig' ? sg('lock') : x.lock.replace('{name}', who()); $('igLockBtn').textContent = codeKind === 'sig' ? sg('lockBtn') : x.lockBtn;
  $('leaveBtn').textContent = x.leave; $('leaveBtn').hidden = false; $('byeMsg').textContent = x.bye;
  paintStars();
  const m = $('mineLink'); if (m){ m.textContent = x.mine; m.hidden = !isMine; }
  /* the done screen's memories card and goodbye button (js/memories.js) */
  if (window.sdMem && sdMem.paintDone) sdMem.paintDone();
}
document.addEventListener('langchange', paintExtras);
function logPlay(type){
  const q = current || [];
  if (type === 'spin') track('spin'); else track(type, { quest: q[0] });
  sbLog(type, { dare_id: q.id || null, dare_text: q[0] || null, deck_id: q.deck || (QUESTS.devil.includes(q) ? 'spicy' : 'classic') });
}
const txt = q => LANG === 'hu' ? (q.hu || q[3] || q[0]) : (q[LANG === 'es' ? 1 : 0] || q[0]);
/* A wearer writing their own dare can leave a language empty. Nobody reading in that language
   should be handed it: they would get a dare in a language they may not read, which is worse
   than one dare fewer in the deck. */
const hasLang = (q, l) => {
  const v = l === 'hu' ? (q.hu || q[3]) : q[l === 'es' ? 1 : 0];
  return !!(v && String(v).trim());
};
const deckFor = () => { const d = deck().filter(q => hasLang(q, LANG)); return d.length ? d : deck(); };
/* the card says which deck the dare is from and its number in that deck, like the Instagram dare card (11 Dec 2026) */
function dareLabel(q){
  if (q && q.deck === 'street' && window.sdStreetLabel) return sdStreetLabel(q);
  if (q && q.deck === 'shirt') return { deck: '', num: '' };
  const wild = !!(q && (q.deck === 'spicy' || DECKS.spicy.includes(q)));
  const list = wild ? DECKS.spicy : DECKS.classic;
  let i = q ? list.indexOf(q) : -1;
  if (q && i < 0) i = list.findIndex(x => (q.id && x.id === q.id) || x[0] === q[0]);
  const deckName = wild ? t('devil') : t('deckParty');
  return { deck: deckName, num: t('dareNo') + ' ' + (i >= 0 ? String(i + 1).padStart(2, '0') : '??') };
}
function paintNum(){
  const l = dareLabel(current);
  $('dDeck').textContent = current ? l.deck : t('deckParty'); $('dNum').textContent = current ? l.num : t('dareNo') + ' ??';
  $('shNum').textContent = [l.deck, l.num].filter(Boolean).join(' · '); $('shNum').hidden = !l.num;
  $('accNum').textContent = l.num || 'Dare';
}
/* after the first dare together they know how it works: the 1-2-3 goes, the memories pill comes */
const didDare = () => !!(window.sdDidDare && window.sdDidDare());
function paintDare(){
  const a = isAdult(current);
  $('adultTag').hidden = !a; $('accAdult').hidden = !a;
  $('howRow').hidden = didDare();
  if (window.sdPaintPill) window.sdPaintPill();
  paintNum();
  paintBy();
  paintProof();
}
/* what the dare needs as proof, said BEFORE anyone agrees to it (15 Dec 2026, after the first
   night: people did the dare and only then found out they needed a picture or an answer) */
const PROOF = {
  en:{ k:'Proof', photo:'Take a picture together', win:'Say who won', ans:'Write down your answer', ans2:'Write down both answers' },
  es:{ k:'Prueba', photo:'Haced una foto juntos', win:'Decid quién ha ganado', ans:'Escribe tu respuesta', ans2:'Escribid las dos respuestas' },
  hu:{ k:'Bizonyíték', photo:'Készítsetek közös fotót', win:'Mondjátok meg, ki nyert', ans:'Írd le a válaszod', ans2:'Írjátok le mindkét választ' }
};
const PICON = { photo:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/>', win:'<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>', ans:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>' };
function paintProof(){
  const x = (current && current.x) || null, P = PROOF[LANG] || PROOF.en, need = [];
  if (x){ if (x.photo) need.push(['photo', P.photo]); if (x.extra === 'winner' || x.win) need.push(['win', P.win]); if (x.extra === 'answer') need.push(['ans', x.two ? P.ans2 : P.ans]); }
  ['spProof','shProof'].forEach(id => {
    const el = $(id); if (!el) return;
    el.hidden = !need.length; el.textContent = '';
    if (!need.length) return;
    const k = document.createElement('small'); k.textContent = P.k; el.appendChild(k);
    need.forEach(([ic, tx]) => { const s = document.createElement('span'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + PICON[ic] + '</svg>'; s.appendChild(document.createTextNode(tx)); el.appendChild(s); });
  });
}
/* dares the wearer wrote themselves carry their name */
function paintBy(){
  const mine = !!(current && current.deck === 'shirt'), txt = (EXTRA[LANG] || EXTRA.en).by.replace('{name}', who());
  ['byFront','byShow','byAcc'].forEach(id => { $(id).hidden = !mine; $(id).textContent = txt; });
}
function resetSpin(){ current = null; deckReset(); paintDare(); const r = $('reel'); r.className = 'reel q'; r.textContent = '? ? ?'; $('preSpin').hidden = false; $('postSpin').hidden = true; }
/* dares this shirt's wearer was already shown in the last 30 days still come up, but 5x less often */
let recent = new Set();
const RECENT_WEIGHT = 0.2;
async function loadRecent(){
  if (demo) return;
  try{ const ids = await sbGet('rpc/shirt_recent_dares?p_id=' + encodeURIComponent(SHIRT.toLowerCase())); recent = new Set(ids.map(Number)); }catch(e){}
}
function pick(){
  const d = deckFor(); let pool = d.filter(q => !seen.includes(q));
  if (!pool.length){ seen = seen.filter(q => !d.includes(q)); pool = d; }
  const w = pool.map(q => q.id && recent.has(Number(q.id)) ? RECENT_WEIGHT : 1);
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  while (i < pool.length - 1 && (r -= w[i]) > 0) i++;
  const q = pool[i]; seen.push(q); return q;
}
function setReel(text, cls){ const r = $('reel'); r.className = 'reel'; void r.offsetWidth; r.textContent = text; r.className = 'reel ' + cls; }

function spin(){
  if (spinning) return; spinning = true;
  $('preSpin').hidden = false; $('postSpin').hidden = true; $('spinBtn').disabled = true;
  deckReset(); setReel('? ? ?', 'q'); $('howRow').hidden = didDare(); $('spProof').hidden = true; $('adultTag').hidden = true; $('dNum').textContent = '· · ·';
  const final = pick();
  /* other dares flick past first, so people see how deep the deck is */
  const others = deckFor().filter(q => q !== final).sort(() => Math.random() - .5);
  const GAPS = still() ? [] : [70,75,80,90,100,115,135,160,195,240,300,380];
  let k = 0;
  function land(){
    machine.classList.remove('shuffling');
    if (GAPS.length) flick();
    current = final; setReel(txt(final), 'land'); paintDare();
    front.classList.remove('flip'); void front.offsetWidth; front.classList.add('flip');
    machine.classList.add('won'); if (!still()) confetti();
    if (navigator.vibrate) navigator.vibrate([30,40,60]);
    spinning = false; $('spinBtn').disabled = false; $('preSpin').hidden = true; $('postSpin').hidden = false; logPlay('spin'); document.dispatchEvent(new Event('sd:landed'));
  }
  machine.classList.add('shuffling');
  (function step(){
    if (k >= GAPS.length || !others.length) return land();
    if (k) flick();
    setReel(txt(others[k % others.length]), 'sample tick');
    setTimeout(step, GAPS[k++]);
  })();
}
/* ----- the dare in progress is kept on the phone, so a locked screen or reload doesn't lose it ----- */
const CUR_KEY = 'sd_current', CUR_MAX = 4 * 3600e3;
function saveCur(view){
  if (!current) return;
  try{ store.set(CUR_KEY, JSON.stringify({ s: SHIRT.toLowerCase(), view, at: Date.now(), sl: shLang, devil: $('devil').checked, v: verified, st: codeStage,
    q: { en: current[0], es: current[1], hu: current.hu || current[3] || '', id: current.id || null, adult: isAdult(current), deck: current.deck || null, x: current.x || null } })); }catch(e){}
}
function clearCur(){ try{ localStorage.removeItem(CUR_KEY); }catch(e){} }
function restoreCur(){
  let c = null; try{ c = JSON.parse(store.get(CUR_KEY) || 'null'); }catch(e){}
  if (!c || c.s !== SHIRT.toLowerCase() || Date.now() - c.at > CUR_MAX || !c.q || !c.q.en){ clearCur(); return false; }
  const q = [c.q.en, c.q.es || c.q.en]; q.hu = c.q.hu; q.id = c.q.id; q.adult = !!c.q.adult; q.deck = c.q.deck; q.x = c.q.x || null;
  current = q; shLang = c.sl || LANG; $('devil').checked = !!c.devil; verified = !!c.v; codeStage = c.st || 'accept';
  if (c.view === 'show'){ paintShow(); show('show'); }
  else { $('accText').textContent = txtIn(current, shLang); paintDare(); show(c.view); }
  return true;
}

/* ----- show mode: the card opens up big for the person in the shirt, with an English / Spanish flip ----- */
const LANG_NAME = { en:'English', es:'Español', hu:'Magyar' };
let shLang = LANG;
const txtIn = (q, l) => l === 'hu' ? (q.hu || q[3] || q[0]) : (q[l === 'es' ? 1 : 0] || q[0]);
const flipTo = () => shLang !== LANG ? LANG : (LANG === 'en' ? 'es' : 'en');
function paintShow(){
  $('shText').textContent = txtIn(current, shLang);
  $('shText').lang = shLang;
  $('shAdult').hidden = !isAdult(current); paintBy(); paintProof();
  $('shFlip').textContent = '🌐 ' + LANG_NAME[flipTo()];
}
$('showBtn').onclick = () => {
  if (!current) return;
  shLang = LANG; paintShow(); logPlay('show'); show('show'); saveCur('show');
  const c = $('bigCard'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
};
$('shFlip').onclick = () => {
  shLang = flipTo(); paintShow(); saveCur('show');
  const x = $('shText'); x.classList.remove('swap'); void x.offsetWidth; x.classList.add('swap');
};
$('shNo').onclick = () => { clearCur(); show('spin'); spin(); };

$('spinBtn').onclick = spin;
$('againBtn').onclick = spin;
/* the wearer's code is typed the moment you both say yes: it seals the dare, and from then on it counts */
let codeStage = 'accept';
function askCode(stage){ codeStage = stage; $('codeIn').value = ''; $('codeErr').hidden = true; if (sigPad) sigPad.reset(); paintKind(); show('confirm'); saveCur('confirm'); }
function toAccept(){ $('accText').textContent = txtIn(current, shLang); paintDare(); show('accept'); saveCur('accept'); if (window.sdMem) sdMem.paintExtras(); }
$('acceptBtn').onclick = () => { track('accept', { quest: (current || [])[0] }); askCode('accept'); };
$('changeBtn').onclick = () => { clearCur(); verified = false; resetSpin(); show('spin'); };
$('doneBtn').onclick = () => verified ? finishVerified() : finishDare(false);
async function finishVerified(){
  let res = 'error';
  const btn = $('doneBtn'); btn.disabled = true;
  try{
    const q = current || [];
    /* the dare's picture / winner / answer go with it, so they land on the wearer's timeline */
    const ex = window.sdMem ? await sdMem.collectExtras() : {};
    const r = await fetch(SB.url + '/rest/v1/rpc/finish_dare_ex', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_shirt: SHIRT.toLowerCase(), p_device: deviceId(), p_dare_id: q.id || null, p_dare_text: q[0] || null, p_deck: q.deck || 'classic', p_lang: LANG,
        p_winner: ex.winner || null, p_a1: ex.a1 || null, p_a2: ex.a2 || null, p_photo: ex.photo || null }) });
    res = r.ok ? await r.json() : 'error';
  }catch(x){}
  btn.disabled = false;
  if (typeof res === 'string' && (res === 'ok' || res.startsWith('ok|'))) return finishDare(true, res.slice(3));
  finishDare(false);
}

/* ----- a dare only counts on the owner's profile when the scanner types the owner's 4-digit code -----
   "Practice" is every way of playing that writes nothing: the demo shirt, and an owner looking at
   their own scan page from "Try a dare" (?mine=1). Aron, 30 Nov: a dare he tries on his own page
   was landing in his statistics and his nights, which it must not. Nothing below is sent for it:
   no confirmed dare, no finished dare, no rating, no picture, no saved encounter. */
const practice = () => demo || !!window.STAGE || MINE_PREVIEW;
/* ----- rate the dare: 1–5 empty stars, tap one; tapping another star changes it ----- */
let rated = 0, ratedDare = null;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/></svg>';
function paintStars(){
  const x = EXTRA[LANG] || EXTRA.en;
  $('rateL').textContent = rated ? x.rateThx : x.rateL;
  $('stars').innerHTML = [1,2,3,4,5].map(n => '<button type="button" role="radio" aria-checked="' + (n === rated) + '" aria-label="' + x.star.replace('{n}', n) + '" data-n="' + n + '" class="' + (n <= rated ? 'on' : '') + '">' + STAR + '</button>').join('');
}
$('stars').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  rated = +b.dataset.n; paintStars();
  const q = ratedDare || [];
  track('rate', { quest: q[0], rating: rated });
  if (practice()) return;
  fetch(SB.url + '/rest/v1/rpc/rate_dare', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
    body: JSON.stringify({ p_shirt: SHIRT.toLowerCase(), p_device: deviceId(), p_dare_id: q.id || null, p_dare_text: q[0] || null, p_rating: rated, p_verified: verified, p_lang: LANG }) }).catch(() => {});
};
function finishDare(counted, igHandle){ rated = 0; ratedDare = current; verified = !!counted; $('byeMsg').hidden = true; if (owner && counted) owner.ig = igHandle || ''; paintExtras(); if (window.sdMem) sdMem.afterDone(counted); clearCur(); track('done', { quest: (current || [])[0], verified: counted }); show('done'); }
/* ----- the keypad -----
   The code used to be typed on the phone's own keyboard, which meant waiting for it to slide up
   first. In a dark club that is one step too many, so the digits are on the screen (Aron,
   30 Nov). The fourth digit sends the code by itself: nothing else to press. */
function setCode(v){
  const el = $('codeIn');
  el.value = String(v).replace(/\D/g, '').slice(0, 4);
  $('codeErr').hidden = true;
  if (el.value.length === 4 && !$('codeBtn').disabled) $('codeForm').requestSubmit();
}
/* a tap after a full code starts a new one, so a wrong code doesn't need clearing first */
const codeDigit = d => setCode($('codeIn').value.length >= 4 ? d : $('codeIn').value + d);
const codeBack = () => setCode($('codeIn').value.slice(0, -1));
$('dialPad').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  b.dataset.d ? codeDigit(b.dataset.d) : codeBack();
};
/* and a real keyboard still works, for anyone on a laptop */
document.addEventListener('keydown', e => {
  if ($('v-confirm').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)){ e.preventDefault(); codeDigit(e.key); }
  else if (e.key === 'Backspace'){ e.preventDefault(); codeBack(); }
});
/* ----- the star signature (15 Dec 2026): instead of typing digits, the wearer draws their secret
   shape through 9 stars. Shirts whose owner hasn't set one yet keep the 4-digit keypad. ----- */
const SIG = {
  en:{ t:'{name}’s star signature', tA:'Their star signature', s:'{name}, draw your secret shape.', sA:'Hand the phone over. They draw their secret shape.', hint:'One swipe through at least 4 stars', short:'Connect at least 4 stars', wrong:'Not {name}’s shape. Try again.', demo:'Demo shirt: any shape works.', lock:'Want {name}’s Instagram? Ask them to draw their star signature.', lockBtn:'Draw the signature', skip:'Skip, play without the signature' },
  es:{ t:'La firma de estrellas de {name}', tA:'Su firma de estrellas', s:'{name}, dibuja tu forma secreta.', sA:'Pásale el móvil. Dibuja su forma secreta.', hint:'Un solo trazo por al menos 4 estrellas', short:'Une al menos 4 estrellas', wrong:'No es la forma de {name}. Prueba otra vez.', demo:'Camiseta demo: vale cualquier forma.', lock:'¿Quieres el Instagram de {name}? Pídele que dibuje su firma de estrellas.', lockBtn:'Dibujar la firma', skip:'Saltar, jugar sin la firma' },
  hu:{ t:'{name} csillagaláírása', tA:'A csillagaláírása', s:'{name}, rajzold meg a titkos formádat.', sA:'Add oda neki a telefont. Rajzolja meg a titkos formáját.', hint:'Egy húzással legalább 4 csillagon át', short:'Köss össze legalább 4 csillagot', wrong:'Ez nem {name} formája. Próbáld újra.', demo:'Demó póló: bármilyen forma jó.', lock:'Kéne {name} Instagramja? Kérd meg, hogy rajzolja meg a csillagaláírását.', lockBtn:'Aláírás rajzolása', skip:'Kihagyom, játsszunk aláírás nélkül' }
};
const sg = k => ((SIG[LANG] || SIG.en)[k] || SIG.en[k]).replace(/\{name\}/g, who());
let codeKind = demo ? 'sig' : 'pin';
let sigPad = null;
function paintKind(){
  const sig = codeKind === 'sig', named = !!(owner && owner.name);
  $('sigBox').hidden = !sig; $('codeIn').hidden = sig; $('dialPad').hidden = sig; $('codeBtn').hidden = sig;
  $('v-confirm').classList.toggle('sigmode', sig);
  if (sig){
    if (!sigPad && window.sdStarSig) sigPad = sdStarSig($('sigPad'), { onDone: seq => sendCode('S:' + seq), onShort: () => { $('codeErr').textContent = sg('short'); $('codeErr').hidden = false; } });
    $('cfTitleH').textContent = named ? sg('t') : sg('tA');
    $('cfSub').textContent = named ? sg('s') : sg('sA');
    $('sigHint').textContent = sg('hint');
    $('codeDemo').textContent = sg('demo');
    $('codeSkip').textContent = sg('skip');
  }
}
async function loadKind(){
  if (demo || !SHIRT) return paintKind();
  try{ const k = await sbGet('rpc/shirt_code_kind?p_id=' + encodeURIComponent(SHIRT.toLowerCase()), 8000); if (k === 'sig' || k === 'pin'){ codeKind = k; } }catch(e){}
  paintKind(); paintExtras();
}
$('codeForm').onsubmit = e => {
  e.preventDefault();
  const code = $('codeIn').value;
  if (code.length !== 4){ $('codeErr').textContent = t('cfShort'); $('codeErr').hidden = false; return; }
  sendCode(code);
};
async function sendCode(code){
  const err = $('codeErr'), btn = $('codeBtn'), sig = code.startsWith('S:');
  err.hidden = true;
  const wrong = msg => { err.textContent = msg; err.hidden = false; if (sig && sigPad) sigPad.bad(); };
  const pass = then => { if (sig && sigPad){ sigPad.good(); setTimeout(then, 450); } else then(); };
  /* nothing is written, so the code only has to look right: 1234 on the demo shirt, and on your
     own shirt any four digits, because you already know your real one */
  if (practice()){ if (MINE_PREVIEW || sig || code === '1234') return pass(() => codeStage === 'late' ? finishDare(false) : toAccept()); return wrong(fill('cfWrong')); }
  btn.disabled = true;
  let res = 'error';
  try{
    const q = current || [];
    const r = await fetch(SB.url + '/rest/v1/rpc/confirm_dare', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_shirt: SHIRT.toLowerCase(), p_code: code, p_device: deviceId(), p_dare_id: q.id || null, p_dare_text: q[0] || null, p_deck: q.deck || 'classic', p_lang: LANG }) });
    res = r.ok ? await r.json() : 'error';
  }catch(x){}
  btn.disabled = false;
  if (res === 'ok'){ verified = true; return pass(() => codeStage === 'late' ? finishVerified() : toAccept()); }
  if (res === 'error') return codeStage === 'late' ? finishDare(false) : toAccept();
  wrong(res === 'locked' ? t('cfLocked') : (sig ? sg('wrong') : fill('cfWrong')));
}
$('codeSkip').onclick = () => { verified = false; codeStage === 'late' ? show('done') : toAccept(); };

/* ----- tapping the wearer's picture or name: how to get their Instagram ----- */
function igTip(){
  const src = owner && owner.photo, ok = src && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(src);
  const m = sdModal((ok ? '<img class="tippic" alt="">' : '') + '<p></p><button class="btn red" type="button" data-close></button>', 'info');
  if (ok){ const i = m.querySelector('img'); i.src = src; i.alt = who(); }
  m.querySelector('p').textContent = (owner && owner.name) ? fill('nameTip') : t('nameTipAnon');
  m.querySelector('button').textContent = t('gotIt') || 'OK';
}
$('ownerPic').onclick = igTip;
$('ownerPic').onkeydown = e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); igTip(); } };
$('igLockBtn').onclick = () => askCode('late');
/* clean way out */
/* after leaving (or following on Instagram) "Another dare" stays, in case they come back */
function byeBye(){ $('leaveBtn').hidden = true; $('igLocked').hidden = true; $('byeMsg').hidden = false; }
/* after a code-confirmed dare, leaving means saying goodbye properly (js/memories.js) */
$('leaveBtn').onclick = () => (window.sdMem && sdMem.canSayBye()) ? sdMem.toGoodbye() : byeBye();
$('igReveal').addEventListener('click', () => sbLog('ig_click'));

/* the owner's own preview: a small yellow PREVIEW chip next to the name (not a banner that pushes
   everything down, Aron 9 Dec). Tapping it explains that nothing here counts. */
if (MINE_PREVIEW){
  const PV = { en:{ chip:'Preview', h:'This is your preview', p:'It’s what people see when they scan your shirt. Nothing you do here counts: no scans, no dares, no notifications.', ok:'Got it' },
               es:{ chip:'Vista previa', h:'Esto es tu vista previa', p:'Es lo que ve la gente cuando escanea tu camiseta. Nada de lo que hagas aquí cuenta: ni escaneos, ni retos, ni notificaciones.', ok:'Entendido' },
               hu:{ chip:'Előnézet', h:'Ez az előnézeted', p:'Ezt látják, amikor valaki beszkenneli a pólódat. Semmi, amit itt csinálsz, nem számít: se szkennelés, se kihívás, se értesítés.', ok:'Értem' } };
  const pv = k => (PV[LANG] || PV.en)[k];
  const dlg = document.createElement('div'); dlg.className = 'prevdlg'; dlg.hidden = true;
  dlg.innerHTML = '<div class="prevbox" role="dialog" aria-modal="true"><span class="prevchip big"></span><h2 class="display"></h2><p></p><button class="btn red" type="button"></button></div>';
  document.body.appendChild(dlg);
  const open = () => { dlg.hidden = false; }, close = () => { dlg.hidden = true; };
  dlg.onclick = e => { if (e.target === dlg || e.target.tagName === 'BUTTON') close(); };
  const chips = [];
  const mk = (where, cls) => { if (!where) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'prevchip' + (cls ? ' ' + cls : ''); b.onclick = open; where.appendChild(b); chips.push(b); };
  mk(document.querySelector('#v-hi .ibar > span'));
  document.querySelectorAll('#v-why .iwho, #v-how .iwho').forEach(w => mk(w));
  mk(document.body, 'float');   /* every other screen: a small chip under the header */
  const pn = () => {
    chips.forEach(c => { c.textContent = pv('chip'); });
    dlg.querySelector('.prevchip').textContent = pv('chip'); dlg.querySelector('h2').textContent = pv('h');
    dlg.querySelector('p').textContent = pv('p'); dlg.querySelector('button').textContent = pv('ok');
  };
  pn(); document.addEventListener('langchange', pn);
}
/* ----- the three intro screens before the spin (29 Nov 2026): who this is, why the shirt, how it works ----- */
const INTRO = {
  en:{ hiH:'You just scanned {name}’s shirt', hiHAnon:'You just scanned a STREETDARE shirt', hiP1:'This is {name}.', hiP2:'Up for meeting new people by doing dares together, so go up and say hi.',
       hiBtn:'Get a dare', skip:'How does it work?',
       whyH:'{name} wants to do dares with strangers', whyHAnon:'They want to do dares with strangers', whyP:'That’s what the shirt is for. STREETDARE is a shirt with a game inside: you scan it, get a dare and do it together.',
       nL:'dares done with strangers so far', whyBtn:'How does it work?',
       howH:'Here’s how it works', s1:'Spin a dare', s1p:'On your phone.', s2:'Go up to {name}', s2Anon:'Go up to them', s2p:'Show them your screen.',
       s3:'Do the dare together', s3p:'That’s it.', ag:'Don’t like it? Spin again.', agp:'Either of you can say no.', howBtn:'Spin a dare' },
  es:{ hiH:'Acabas de escanear la camiseta de {name}', hiHAnon:'Acabas de escanear una camiseta STREETDARE', hiP1:'Te presentamos a {name}.', hiP2:'Con ganas de conocer gente nueva haciendo retos juntos, así que acércate a saludar.',
       hiBtn:'Saca un reto', skip:'¿Cómo funciona?',
       whyH:'{name} quiere hacer retos con desconocidos', whyHAnon:'Quiere hacer retos con desconocidos', whyP:'Para eso es la camiseta. STREETDARE es una camiseta con un juego dentro: la escaneas, te sale un reto y lo hacéis juntos.',
       nL:'retos hechos con desconocidos', whyBtn:'¿Cómo funciona?',
       howH:'Así funciona', s1:'Saca un reto', s1p:'En tu móvil.', s2:'Acércate a {name}', s2Anon:'Acércate', s2p:'Enséñale tu pantalla.',
       s3:'Haced el reto juntos', s3p:'Y ya está.', ag:'¿No te gusta? Gira otra vez.', agp:'Cualquiera puede decir que no.', howBtn:'Saca un reto' },
  hu:{ hiH:'Most szkennelted be {name} pólóját', hiHAnon:'Most szkenneltél be egy STREETDARE pólót', hiP1:'Ő itt {name}.', hiP2:'Kihívásokon keresztül szeretne új embereket megismerni, úgyhogy menj oda, és köszönj.',
       hiBtn:'Kérek egy kihívást', skip:'Hogy működik?',
       whyH:'{name} kihívásokat akar csinálni idegenekkel', whyHAnon:'Kihívásokat akar csinálni idegenekkel', whyP:'Ezért hordja a pólót. A STREETDARE egy póló, benne egy játékkal: beszkenneled, kapsz egy kihívást, és együtt megcsináljátok.',
       nL:'kihívás idegenekkel eddig', whyBtn:'Hogy működik?',
       howH:'Így működik', s1:'Pörgess egy kihívást', s1p:'A telefonodon.', s2:'Menj oda hozzá', s2Anon:'Menj oda hozzá', s2p:'Mutasd meg neki a képernyőd.',
       s3:'Csináljátok meg együtt', s3p:'Ennyi.', ag:'Nem tetszik? Pörgess újra.', agp:'Bármelyikőtök mondhat nemet.', howBtn:'Pörgess egy kihívást' }
};
/* pictures the wearer chose to show (profiles.dare_photos) and their done-dare count, from shirt_intro */
let intro = { n: 0, photos: [] };
const okPic = u => typeof u === 'string' && (/^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(u) || /^\/img\/[\w.-]+$/.test(u));
const COUNT_MIN = 10;
function paintIntro(){
  const x = INTRO[LANG] || INTRO.en, named = !!(owner && owner.name), nm = who();
  const f = k => x[k].replace('{name}', nm);
  $('hiH').textContent = named ? f('hiH') : x.hiHAnon;
  const p = $('hiP'); p.textContent = '';
  if (named){ const b = document.createElement('b'); b.textContent = f('hiP1') + ' '; p.appendChild(b); }
  p.appendChild(document.createTextNode(x.hiP2));
  $('hiBtn').textContent = x.hiBtn; $('hiSkip').textContent = x.skip;
  $('whyH').textContent = named ? f('whyH') : x.whyHAnon; $('whyP').textContent = x.whyP; $('whyBtn').textContent = x.whyBtn;
  $('whyNL').textContent = x.nL; $('whyN').textContent = intro.n; $('whyCount').hidden = !(intro.n > COUNT_MIN);
  $('howH').textContent = x.howH;
  [['hS1','s1'],['hS1p','s1p'],['hS2p','s2p'],['hS3','s3'],['hS3p','s3p'],['hAgain','ag'],['hAgainP','agp'],['howBtn','howBtn']].forEach(([id, k]) => { $(id).textContent = x[k]; });
  $('hS2').textContent = named ? f('s2') : x.s2Anon;
  /* the wearer's photo: big on screen 1, small next to their name on 2 and 3 */
  const src = owner && owner.photo, ok = okPic(src), init = (named ? nm.trim()[0] : '?').toUpperCase();
  const big = $('hiPic'); big.hidden = !ok; if (ok){ big.src = src; big.alt = nm; } $('hiInit').hidden = ok; $('hiInit').textContent = init;
  document.querySelectorAll('.iwho').forEach(w => {
    const i = w.querySelector('img'), b = w.querySelector('b');
    i.hidden = !ok; if (ok) i.src = src; b.hidden = ok; b.textContent = init;
    w.querySelector('.iname').textContent = named ? nm : '';
  });
  paintPics(x);
  paintHiPics(x);
  ['hi','why','how'].forEach(v => fitIntro($('v-' + v)));
}
/* the first screen: the wearer's picture, then up to 3 pictures from their dares (15 Dec 2026) */
function paintHiPics(x){
  const box = $('hiPics'), list = intro.photos.filter(okPic).slice(0, 3);
  box.hidden = !list.length; $('v-hi').classList.toggle('haspics', !!list.length);
  $('hiNL').textContent = x.nL; $('hiN').textContent = intro.n; $('hiCount').hidden = !(intro.n > COUNT_MIN);
  const k = list.join('|');
  if (box.dataset.k === k) return;
  box.dataset.k = k; box.textContent = ''; box.className = 'hipics n' + list.length;
  list.forEach((u, i) => {
    const d = document.createElement('div'), im = document.createElement('img');
    d.className = 'ph'; d.style.setProperty('--r', ['-6deg','3deg','-2deg'][i]); d.style.setProperty('--d', (.35 + i * .15) + 's');
    im.src = u; im.alt = ''; im.onload = fitHiPics; d.appendChild(im); box.appendChild(d);
  });
  fitHiPics();
}
/* 17 Dec (Aron: pictures didn't fill their frames): each frame takes its picture's own shape,
   portrait or landscape. All frames share one height, picked so the row fits the screen width. */
function fitHiPics(){
  const box = $('hiPics'); if (!box || box.hidden) return;
  const ph = [...box.querySelectorAll('.ph')]; if (!ph.length) return;
  const ar = ph.map(d => { const i = d.querySelector('img'); const r = i && i.naturalWidth ? i.naturalWidth / i.naturalHeight : .75; return Math.min(1.6, Math.max(.56, r)); });
  const W = Math.min(box.clientWidth || 340, 360), PAD = 15, OVER = 12 * (ph.length - 1) - 28;
  const maxH = window.innerHeight < 700 ? 110 : (ph.length === 1 ? 160 : 150);
  const h = Math.max(70, Math.min(maxH, (W + OVER - PAD * ph.length) / ar.reduce((a, b) => a + b, 0)));
  ph.forEach((d, i) => { d.style.width = Math.round(h * ar[i] + 15) + 'px'; d.style.aspectRatio = 'auto'; d.querySelector('img').style.height = Math.round(h) + 'px'; });
}
window.addEventListener('resize', () => { try{ fitHiPics(); }catch(e){} });
function paintPics(x){
  const box = $('whyPics'), list = intro.photos.filter(okPic).slice(0, 3);
  box.hidden = !list.length; box.className = 'istack n' + list.length;
  /* 8 Dec: spread out, they were covering each other. Three at 106px wide (set in the CSS for
     .istack.n3) sitting 93px apart overlap by 13px instead of 34px, and still fill the 292px box. */
  const POS = [['0px','26px','-7deg','l'],['93px','6px','4deg','r'],['186px','34px','-2deg','r']];
  if (box.dataset.k === list.join('|') + LANG) return;
  box.dataset.k = list.join('|') + LANG; box.textContent = '';
  list.forEach((u, i) => {
    const d = document.createElement('div'), im = document.createElement('img'), ps = POS[i];
    d.className = 'ph ' + ps[3]; d.style.cssText = 'left:' + ps[0] + ';top:' + ps[1] + ';--r:' + ps[2];
    im.src = u; im.alt = ''; im.loading = 'lazy';
    d.appendChild(im); box.appendChild(d);
  });
}
async function loadIntro(){
  if (demo || !SHIRT) return;
  try{ const r = await sbGet('rpc/shirt_intro?p_id=' + encodeURIComponent(SHIRT.toLowerCase()));
    if (r && r[0]){ intro = { n: Number(r[0].dares_done) || 0, photos: Array.isArray(r[0].photos) ? r[0].photos : [] }; paintIntro(); } }catch(e){}
}
/* 15 Dec 2026: people tapped through everything after the first picture, so the picture screen
   now goes straight to the dares; how it works is one tap away for whoever wants it */
/* the analytics question comes after "Get a dare", over a dimmed spin screen, and the dare spins
   once they've answered (15 Dec 2026: on the first screen it covered half the button) */
const toSpin = () => { show('spin'); if (current) return; (window.consentGate || (f => f()))(spin); };
$('hiBtn').onclick = toSpin;
$('hiSkip').onclick = () => show('how');
$('whyBtn').onclick = () => show('how');
$('howBtn').onclick = toSpin;
document.querySelectorAll('[data-back]').forEach(b => { b.onclick = () => show(b.dataset.back); });
document.addEventListener('langchange', paintIntro);

/* ----- the owner's picture next to their name ----- */
function paintPhoto(){
  paintIntro();
  const img = $('ownerPic'), src = owner && owner.photo;
  if (!src || !/^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(src)){ img.hidden = true; return; }
  img.src = src; img.alt = who(); img.hidden = false;
}
$('anotherBtn').onclick = () => { clearCur(); verified = false; resetSpin(); show('spin'); };
$('devil').onchange = () => { document.body.classList.toggle('hot', $('devil').checked); if (!spinning) resetSpin(); };

/* ----- words that depend on the language and on whose shirt it is ----- */
document.addEventListener('langchange', () => {
  if (owner && owner.name){
    const nm = who().replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), parts = t('found').split('{name}');
    $('foundKicker').innerHTML = parts.map(x => x.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')).join('<button type="button" class="namebtn" id="nameBtn">' + nm + '</button>');
    $('nameBtn').onclick = igTip;
  } else $('foundKicker').textContent = t('foundAnon');
  $('foundKicker').hidden = true;  /* the first screen already says whose shirt it is (15 Dec 2026) */
  const safeName = who().replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  $('spinSub').innerHTML = (owner && owner.name) ? t('spinSub').replace('{name}', safeName) : t('spinSubAnon');
  $('spinSub').hidden = true;  /* the 1-2-3 row says it shorter (15 Dec 2026) */
  $('how2').textContent = (owner && owner.name) ? fill('how2') : t('how2Anon');
  $('devNote').textContent = fill('devilNote');
  $('cfTitleH').textContent = (owner && owner.name) ? fill('cfTitleN') : t('cfTitle');
  paintNum();
  if ($('refLine') && typeof refText === 'function'){ $('refLine').textContent = refText(); $('refLine').hidden = !refText(); }
  $('accNote').textContent = fill('accNote');
  $('showBtn').textContent = (owner && owner.name) ? fill('showBtn') : t('showBtnAnon');
  $('shNote').textContent = (owner && owner.name) ? fill('shNote') : t('shNoteAnon');
  if (current && !$('v-show').hidden) paintShow();
  $('cfSub').textContent = fill('cfSub'); $('cfTitleH').textContent = (owner && owner.name) ? fill('cfTitleN') : t('cfTitle'); $('codeDemo').hidden = !(demo || window.STAGE);
  paintKind();
  if (current && !spinning){ $('reel').textContent = txt(current); $('accText').textContent = txtIn(current, shLang); }
  paintDare();
});

initLang(T);
initWaitlist();
initDareForms();
/* ----- scanned from far away (a picture or video)? Ask once, and explain STREETDARE if they're not with the wearer ----- */
const FAR = {
  en:{ h:'Are you with {name} right now? 👀', p:'Looks like you scanned this from somewhere else. Is {name} right next to you?', yes:'Yes, they’re right here', no:'No, I saw it online',
       h2:'Want your own shirt? 👕', p2:'STREETDARE is a shirt with a QR code on the back. At a party, a stranger scans it, gets a dare and does it together with the person wearing it. It’s the easiest way to meet someone new.',
       p3:'We’re building a community of people who love meeting new people, starting in Madrid and Budapest. The shirts are coming soon: join now and you’ll be the first to know, with the Founders’ price.', own:'Join and get the drop alert 🎟️', about:'What is STREETDARE? →', look:'Just look around', away:'{name} isn’t next to you, so you can’t play together right now.' },
  es:{ h:'¿Estás con {name} ahora mismo? 👀', p:'Parece que lo has escaneado desde otro sitio. ¿{name} está a tu lado?', yes:'Sí, está aquí', no:'No, lo he visto en internet',
       h2:'¿Quieres tu propia camiseta? 👕', p2:'STREETDARE es una camiseta con un código QR en la espalda. En una fiesta, alguien la escanea, saca un reto y lo hace junto a quien la lleva. Es la forma más fácil de conocer a alguien nuevo.',
       p3:'Estamos creando una comunidad de gente a la que le encanta conocer gente nueva, empezando por Madrid y Budapest. Las camisetas llegan pronto: únete ahora y serás de los primeros en saberlo, con el precio de fundador.', own:'Únete y recibe el aviso 🎟️', about:'¿Qué es STREETDARE? →', look:'Solo quiero mirar', away:'{name} no está a tu lado, así que ahora no podéis jugar juntos.' },
  hu:{ h:'Most {name} mellett vagy? 👀', p:'Úgy tűnik, máshonnan szkennelted be. {name} ott van melletted?', yes:'Igen, itt van', no:'Nem, a neten láttam',
       h2:'Kéne neked is egy saját póló? 👕', p2:'A STREETDARE egy póló, aminek QR-kód van a hátán. Egy buliban valaki beszkenneli, kap egy kihívást, és együtt csinálja meg azzal, aki a pólót viseli. Ez a legegyszerűbb módja, hogy megismerj valakit.',
       p3:'Közösséget építünk azokból, akik szeretnek új emberekkel megismerkedni, Madridtól Budapestig. A pólók hamarosan jönnek: csatlakozz most, és elsőként tudod meg, alapítói áron.', own:'Feliratkozom az értesítőre 🎟️', about:'Mi az a STREETDARE? →', look:'Csak nézelődöm', away:'{name} most nincs melletted, így most nem tudtok együtt játszani.' }
};
const farKey = () => 'sd_far_' + SHIRT.toLowerCase();
function farText(k){ const x = FAR[LANG] || FAR.en; return x[k].replace(/\{name\}/g, who()); }
function farInfo(m){
  const home = '../' + (SHIRT ? '?s=' + encodeURIComponent(SHIRT) : '');
  m.querySelector('.sdmodal-in').innerHTML = '<h2 class="display"></h2><p></p><p class="far3"></p><div class="stack">' +
    '<a class="btn red" href="' + home + '#join"></a><a class="btn" href="' + home + '#about"></a><button class="btn plain" type="button" data-close></button></div><p class="faraway"></p>';
  const q = m.querySelectorAll('h2,p,a,button');  /* h2, p, p.far3, a, a, button, p.faraway */
  q[0].textContent = farText('h2'); q[1].textContent = farText('p2'); q[2].textContent = farText('p3');
  q[3].textContent = farText('own'); q[4].textContent = farText('about'); q[5].textContent = farText('look'); q[6].textContent = farText('away');
}
function farAsk(){
  const m = sdModal('<h2 class="display"></h2><p></p><div class="stack"><button class="btn red" type="button" data-a="yes"></button><button class="btn" type="button" data-a="no"></button></div>', 'info far');
  m.querySelector('h2').textContent = farText('h'); m.querySelector('p').textContent = farText('p');
  m.querySelector('[data-a=yes]').textContent = farText('yes'); m.querySelector('[data-a=no]').textContent = farText('no');
  m.querySelector('[data-a=yes]').onclick = () => { try{ sessionStorage.setItem(farKey(), 'yes'); }catch(e){} sbLog('here'); m.remove(); };
  m.querySelector('[data-a=no]').onclick = () => {
    try{ sessionStorage.setItem(farKey(), 'no'); }catch(e){}
    sbLog('remote'); window.SD_REMOTE = true; track('remote'); farInfo(m);
  };
}
async function farCheck(){
  if (demo || window.STAGE || MINE_PREVIEW) return;
  let ans = null; try{ ans = sessionStorage.getItem(farKey()); }catch(e){}
  if (ans === 'no'){ window.SD_REMOTE = true; return; }
  if (ans === 'yes') return;
  try{
    const r = await fetch(SB.url + '/rest/v1/rpc/scan_far', { method:'POST', headers:{ apikey: SB.key, 'Content-Type':'application/json' },
      body: JSON.stringify({ p_id: SHIRT.toLowerCase(), p_tz: phoneTz(), p_device: deviceId() }) });
    if (r.ok && (await r.json()) === true) farAsk();
  }catch(e){}
}

if (!restoreCur()) show('hi');
try{ if (!demo && !sessionStorage.getItem('sd_scan')){ sessionStorage.setItem('sd_scan','1'); track('scan'); sbLog('scan'); } }catch(e){}
loadCard();
loadKind();
loadLiveDecks();
loadIntro();
checkMine();
loadRecent();
window.SD_CONSENT_LATER = true;  /* asked after Get a dare, see toSpin */
consentInit();
