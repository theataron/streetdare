/* ===== STREETDARE - home page (home, wall, about, club, shop) ===== */
const VIEWS = ['home','wall','about','club','shop'];
function show(v){
  if (!VIEWS.includes(v)) v = 'home';
  VIEWS.forEach(n => $('v-'+n).hidden = n !== v);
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

function chips(){
  const pickText = q => LANG === 'hu' ? (q[3] || q[0]) : LANG === 'es' ? q[1] : q[0];
  /* The examples on the home page are hand-picked rather than just the first five in the
     deck, so the showcase can change without reordering the deck itself. */
  const SHOWCASE = [0, 1, 2, 3, 5];
  const picked = SHOWCASE.map(i => QUESTS.classic[i]).filter(Boolean);
  $('chips').innerHTML = picked.map(q => '<span class="chip">'+pickText(q)+'</span>').join('');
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

document.addEventListener('langchange', () => { chips(); paintWall(); });
initLang(T);
initWaitlist();
initDareForms();
{ const h = location.hash.slice(1);
  if (h && !VIEWS.includes(h) && $(h)){ show('home'); setTimeout(() => $(h).scrollIntoView(), 50); } else show(h); }
consentInit();
/* founder photo: always the current profile picture of Aron's account */
fetch(SB.url + '/rest/v1/rpc/shirt_card?p_id=aron', { headers:{ apikey: SB.key } })
  .then(r => r.ok ? r.json() : []).then(d => { const u = d[0] && d[0].photo; if (u && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(u)){ const i = $('founderPic'); if (i){ i.src = u; i.hidden = false; } } }).catch(() => {});
