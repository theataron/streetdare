/* ===== STREETDARE - home page (home, wall, about, club, shop) ===== */
const VIEWS = ['home','wall','about','club','shop'];
function show(v){
  if (!VIEWS.includes(v)) v = 'home';
  VIEWS.forEach(n => $('v-'+n).hidden = n !== v);
  /* the redesigned home page has its own wide layout (css/home.css); the other views keep theirs */
  document.body.classList.toggle('homev', v === 'home');
  if (window.sdMenu) window.sdMenu.close(); else $('menu').hidden = true;
  if (v === 'wall') loadWall();
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', () => {
  const v = location.hash.slice(1);
  /* a hash that is a spot on the home page (#join, #shop…) scrolls to it */
  if (!VIEWS.includes(v) && v && $(v)){ show('home'); requestAnimationFrame(() => $(v).scrollIntoView({ behavior:'smooth' })); return; }
  show(v);
});
/* arrived from a shirt's page: the "spin" link goes back to that shirt */
if (SHIRT) $('tryLink').href = 'p/?s=' + SHIRT;

/* the shop shows the same pictures as the community page */
document.querySelectorAll('#v-shop [data-art]').forEach(box => {
  const src = document.querySelector('#v-club .art.' + box.dataset.art);
  if (!src) return;
  const c = src.cloneNode(true);
  c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  box.replaceWith(c);
});

/* ----- home page: the statement turns to ink word by word as it passes (10 Dec 2026) ----- */
const REDUCE = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let stmtWords = [];
function splitStatement(){
  const p = $('stmtP'); if (!p) return;
  const words = p.textContent.split(/\s+/).filter(Boolean);
  p.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span'); s.className = 'w' + (/\d\d:\d\d/.test(w) ? ' hot' : ''); s.textContent = w;
    p.appendChild(s); if (i < words.length - 1) p.appendChild(document.createTextNode(' '));
  });
  stmtWords = [...p.querySelectorAll('.w')];
  paintStatement();
}
function paintStatement(){
  const p = $('stmtP'); if (!p || $('v-home').hidden) return;
  if (REDUCE){ stmtWords.forEach(w => w.classList.add('on')); return; }
  const r = p.getBoundingClientRect(), mid = innerHeight * .62;
  const k = Math.min(1, Math.max(0, (mid - r.top) / (r.height + innerHeight * .15)));
  const n = Math.round(k * stmtWords.length);
  stmtWords.forEach((w, i) => w.classList.toggle('on', i < n));
}
let stmtTick = false;
addEventListener('scroll', () => { if (stmtTick) return; stmtTick = true; requestAnimationFrame(() => { stmtTick = false; paintStatement(); }); }, { passive:true });
addEventListener('resize', paintStatement);

/* ----- home page: Spain / Hungary shortcuts under the waitlist's country box ----- */
function countryChips(){
  const form = document.querySelector('#join form.wl'); if (!form) return;
  const sel = form.querySelector('.wlc select'); if (!sel || form.querySelector('.hchips')) return;
  const box = document.createElement('div'); box.className = 'hchips';
  [['ES','chipES'],['HU','chipHU']].forEach(([code, key]) => {
    if (![...sel.options].some(o => o.value === code)) return;
    const b = document.createElement('button'); b.type = 'button'; b.dataset.i18n = key; b.textContent = t(key);
    b.onclick = () => { sel.value = code; sel.dispatchEvent(new Event('change', { bubbles:true })); if (sel._sdCombo) sel._sdCombo.sync(); };
    box.appendChild(b);
  });
  if (box.children.length) sel.closest('.sdcc').after(box);
}

/* ----- wall ----- */
function ago(ts){
  const m = Math.floor((Date.now() - ts) / 60000);
  if (m < 1) return t('now'); if (m < 60) return m + t('min');
  const h = Math.floor(m/60); if (h < 24) return h + t('hr'); return Math.floor(h/24) + t('day');
}
let wallData = null;
/* the messages this phone posted, with the secret key that lets it delete them */
function myWall(){ try{ return JSON.parse(localStorage.getItem('sd_wall_mine') || '[]'); }catch(e){ return []; } }
function rememberWall(x){ try{ localStorage.setItem('sd_wall_mine', JSON.stringify([x, ...myWall()].slice(0, 30))); }catch(e){} }
function forgetWall(key){ try{ localStorage.setItem('sd_wall_mine', JSON.stringify(myWall().filter(x => x.key !== key))); }catch(e){} }
function paintWall(){
  const box = $('msgs'); box.textContent = '';
  if (!wallData) return;
  if (!wallData.length){ const p = document.createElement('p'); p.className = 'empty'; p.textContent = t('wallEmpty'); box.appendChild(p); return; }
  wallData.filter(m => !(window.sdHurtful && (sdHurtful(m.text) || sdHurtful(m.ig)))).forEach(m => { const d = document.createElement('div'); d.className = 'msg'; d.textContent = m.text;
    const s = document.createElement('small');
    if (m.ig){ const a = document.createElement('a'); a.href = 'https://instagram.com/' + encodeURIComponent(m.ig); a.target = '_blank'; a.rel = 'noopener'; a.textContent = '@' + m.ig; s.appendChild(a); s.appendChild(document.createTextNode(' · ')); }
    s.appendChild(document.createTextNode(ago(m.created) + ' · '));
    const mine = myWall().find(x => x.text === m.text && Math.abs(x.created - m.created) < 120000);
    if (mine){
      /* your own message: delete it instead of reporting it */
      const x = document.createElement('button'); x.className = 'rep'; x.textContent = t('wallDelete');
      x.onclick = async () => { if (!confirm(t('wallDeleteQ'))) return; x.disabled = true;
        try{ await api('deleteMessage', { key: mine.key }); forgetWall(mine.key); wallData = wallData.filter(w => w !== m); paintWall(); }
        catch(e){ x.disabled = false; wallNote(t('wallErr'), 4000); } };
      s.appendChild(x); d.appendChild(s); box.appendChild(d); return;
    }
    const r = document.createElement('button'); r.className = 'rep'; r.textContent = t('wallReport');
    r.onclick = async () => { r.disabled = true; try{ await api('reportMessage', { created: m.created, text: m.text }); }catch(e){}
      d.textContent = t('wallReported'); d.classList.add('gone'); };
    s.appendChild(r); d.appendChild(s); box.appendChild(d); });
}
function wallNote(text, ms){
  const old = $('wallForm').querySelector('.wlnote'); if (old) old.remove();
  const p = document.createElement('p'); p.className = 'wlerr wlnote'; p.style.color = 'var(--redt)'; p.style.fontWeight = '600'; p.textContent = text;
  $('wallForm').appendChild(p); setTimeout(() => p.remove(), ms);
}
async function loadWall(){ $('wallDemo').hidden = !!SD.API_URL; try{ wallData = await api('getWall'); }catch(e){ wallData = wallData || []; } paintWall(); }
$('wallForm').addEventListener('submit', async e => {
  e.preventDefault();
  const ta = $('wallText'), b = $('wallSend'), v = ta.value.trim(); if (!v) return;
  /* keep the wall free of hurtful words: friendly note instead of posting */
  if (sdHurtful(v) || sdHurtful($('wallIg').value)){ wallNote(t('wallClean'), 9000); ta.focus(); return; }
  b.disabled = true; b.textContent = t('wallSending');
  const ig = ($('wallIg').value.trim().replace(/^@/,'').match(/^[\w.]{1,30}$/) || [''])[0];
  $('wallIg').value = ig ? '@' + ig : '';
  try{ const r = await api('postMessage', { text: v, ig }); if (r && r.key) rememberWall({ key: r.key, created: r.created, text: v }); ta.value = ''; await loadWall(); }
  catch(x){ wallNote(t('wallErr'), 4000); }
  b.disabled = false; b.textContent = t('wallSend');
});

document.addEventListener('langchange', () => { splitStatement(); paintWall(); });
initLang(T);
initWaitlist();
countryChips();
initDareForms();
{ const h = location.hash.slice(1);
  if (h && !VIEWS.includes(h) && $(h)){ show('home'); setTimeout(() => $(h).scrollIntoView(), 50); } else show(h); }
consentInit();
paintStatement();
/* the hero comes in once, on the first load only */
if (!$('v-home').hidden && !REDUCE){ document.body.classList.add('hin'); setTimeout(() => document.body.classList.remove('hin'), 1600); }
/* founder photo: always the current profile picture of Aron's account */
fetch(SB.url + '/rest/v1/rpc/shirt_card?p_id=aron', { headers:{ apikey: SB.key } })
  .then(r => r.ok ? r.json() : []).then(d => { const u = d[0] && d[0].photo; if (u && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(u)){ const i = $('founderPic'); if (i){ i.src = u; i.hidden = false; }
    /* his picture in the scanned-shirt phone on the home page ("Aron's shirt"), the A stays if it fails */
    const av = $('phAv'); if (av){ const im = new Image(); im.alt = ''; im.onload = () => { av.textContent = ''; av.appendChild(im); }; im.src = u; } } }).catch(() => {});
