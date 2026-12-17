/* ===== STREETDARE - the Street Deck on the scan page (17 Dec 2026) =====
   A shirt whose owner switched it to the Street Deck gets a lighter look and its own flow:
   the first step is always the same (say hi, where are you heading, got 5 minutes?), then
   both pick how much time they have, then they swipe through that level's dares together and
   say "We're both in". From there it joins the usual flow: star signature, proof, done.
   After a dare they stay on the level or go up one. Only shirts with access can switch to it
   (early access, Aron only for now); the database checks that, not this file. */
(function(){
  const ST = {
    en:{ firstK:'The first step, always', firstH:'Go say hi to {name}', firstHA:'Go say hi',
         s1:'Tell {name} where you’re heading', s1A:'Tell them where you’re heading', s2:'Ask where they’re going', s3:'Ask if they have 5 minutes',
         nudge:'That’s it, you’re talking', timeQ:'How much time do you both have?', foot:'After every dare you can stay on the same level or go up one.',
         lvK:'Time you both have', deck:'Street Deck', swipe:'Swipe for another', both:'We’re both in', loading:'Getting the dares…',
         lv:['1 min','5 min','10 min','30+'], about:['About 1 min','About 5 min','About 10 min','30 min or more'],
         names:['A quick hello','Get to know each other','A real chat','Go somewhere together'],
         titles:['A quick one, right here','Pick one together','You’ve got time to talk','Take it somewhere'],
         doneH:'Nice to meet you, {name}', doneHA:'Nice to meet you', more:'Got more time?', another:'Another one', anotherS:'stay at {lv}', up:'Level up', upS:'go to {lv}', bye:'Say goodbye' },
    es:{ firstK:'El primer paso, siempre', firstH:'Ve a saludar a {name}', firstHA:'Ve a saludar',
         s1:'Dile a {name} adónde vas', s1A:'Dile adónde vas', s2:'Pregúntale adónde va', s3:'Pregúntale si tiene 5 minutos',
         nudge:'Ya está, estáis hablando', timeQ:'¿Cuánto tiempo tenéis los dos?', foot:'Después de cada reto podéis quedaros en el mismo nivel o subir uno.',
         lvK:'El tiempo que tenéis', deck:'Street Deck', swipe:'Desliza para otro', both:'Nos apuntamos los dos', loading:'Cargando los retos…',
         lv:['1 min','5 min','10 min','30+'], about:['Cerca de 1 min','Unos 5 min','Unos 10 min','30 min o más'],
         names:['Un saludo rápido','Conoceros un poco','Una charla de verdad','Ir juntos a algún sitio'],
         titles:['Uno rápido, aquí mismo','Elegid uno juntos','Tenéis tiempo para hablar','Llevadlo a otro sitio'],
         doneH:'Un placer, {name}', doneHA:'Un placer conoceros', more:'¿Tenéis más tiempo?', another:'Otro más', anotherS:'seguir en {lv}', up:'Subir de nivel', upS:'pasar a {lv}', bye:'Despedirse' },
    hu:{ firstK:'Az első lépés, mindig', firstH:'Menj oda, és köszönj', firstHA:'Menj oda, és köszönj',
         s1:'Mondd el, hová tartasz', s1A:'Mondd el, hová tartasz', s2:'Kérdezd meg, ő hová megy', s3:'Kérdezd meg, van-e 5 perce',
         nudge:'Ennyi, már beszélgettek is', timeQ:'Mennyi időtök van?', foot:'Minden kihívás után maradhattok ezen a szinten, vagy léphettek egyet feljebb.',
         lvK:'Ennyi időtök van', deck:'Street Deck', swipe:'Húzd el a következőért', both:'Mindketten benne vagyunk', loading:'Jönnek a kihívások…',
         lv:['1 perc','5 perc','10 perc','30+'], about:['Kb. 1 perc','Kb. 5 perc','Kb. 10 perc','30 perc vagy több'],
         names:['Egy gyors hello','Megismerni egymást','Egy igazi beszélgetés','Elmenni valahová együtt'],
         titles:['Egy gyors, itt helyben','Válasszatok együtt','Van időtök beszélgetni','Vigyétek el valahová'],
         doneH:'Örülök, hogy megismertelek', doneHA:'Örülök, hogy megismertelek', more:'Van még időtök?', another:'Még egy', anotherS:'maradunk: {lv}', up:'Szintlépés', upS:'tovább: {lv}', bye:'Elköszönés' }
  };
  const S = k => (ST[LANG] || ST.en)[k];
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const nm = s => String(s).replace(/\{name\}/g, who());
  const named = () => !!(owner && owner.name);
  const EXIT = '<svg class="stexit" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 8l4 4-4 4"/><path d="M19 12H9"/></svg>';

  let on = false, level = 2, dares = { 1:[], 2:[], 3:[], 4:[] }, order = [], idx = 0, loaded = false;
  const lvList = () => (dares[level] || []).filter(q => hasLang(q, LANG));

  /* forcing the look without a real shirt: /p/?s=demo&deck=street */
  const forced = new URLSearchParams(location.search).get('deck') === 'street' && demo;

  window.sdStreetCard = deck => { if (deck === 'street' || forced) start(); };
  /* "Street Deck · 5 min" and the dare's number inside its level. A dare restored after a reload may
     come back without its level, so every level is searched; with no match the number is left out
     instead of showing "??" (Aron, 17 Dec). */
  window.sdStreetLabel = q => {
    let lv = q.level, i = -1;
    for (const l of (lv ? [lv] : [1, 2, 3, 4])){
      i = (dares[l] || []).findIndex(x => x === q || (q.id && x.id == q.id) || (x[0] && x[0] === q[0]));
      if (i >= 0){ lv = l; break; }
    }
    lv = lv || level;
    return { deck: S('deck') + ' · ' + S('lv')[lv - 1], num: i >= 0 ? t('dareNo') + ' ' + String(i + 1).padStart(2, '0') : S('deck') + ' · ' + S('lv')[lv - 1] };
  };

  if (forced) setTimeout(start, 0);

  function start(){
    if (on) return; on = true;
    document.body.classList.add('street');
    document.querySelector('meta[name=theme-color]') && document.querySelector('meta[name=theme-color]').setAttribute('content', '#fbf8ef');
    ['first','swipe'].forEach(v => { if (!VIEWS.includes(v)) VIEWS.push(v); });
    $('devil').checked = false;
    /* "Get a dare" goes to the first step, not the spin */
    $('hiBtn').onclick = () => (window.consentGate || (f => f()))(() => show('first'));
    $('howBtn').onclick = $('hiBtn').onclick;
    $('changeBtn').onclick = () => { clearCur(); verified = false; current = null; show('swipe'); paintSwipe(); };
    $('anotherBtn').onclick = () => { clearCur(); verified = false; current = null; next(0); show('swipe'); };
    $('levelBtn').onclick = () => { clearCur(); verified = false; current = null; setLevel(Math.min(4, level + 1)); show('swipe'); };
    $('stIn').onclick = bothIn;
    $('stPrev').onclick = () => next(-1);
    $('stNext').onclick = () => fling(-1);
    bindSwipe($('stCard'));
    /* no pull-to-refresh or overscroll bounce while the swipe screen is open */
    const sw = $('v-swipe'), mark = () => document.documentElement.classList.toggle('stswipe', !sw.hidden);
    new MutationObserver(mark).observe(sw, { attributes:true, attributeFilter:['hidden'] }); mark();
    load();
    paintAll();
    document.addEventListener('langchange', paintAll);
    /* the done screen is painted by play.js and memories.js; the Street look goes on top */
    const pe = window.paintExtras;
    if (typeof pe === 'function') window.paintExtras = function(){ pe.apply(this, arguments); paintDone(); };
    new MutationObserver(paintDone).observe($('v-done'), { attributes:true, attributeFilter:['hidden'] });
  }

  async function load(){
    try{
      const rows = await sbGet('dares?select=id,deck_id,level,text_en,text_es,text_hu,extra,needs_photo,label_en,label_es,label_hu,two_fields,also_winner&active=eq.true&deck_id=eq.street&level=not.is.null&order=level,sort,id', 15000);
      const d = { 1:[], 2:[], 3:[], 4:[] };
      rows.forEach(r => { const q = [r.text_en, r.text_es]; q.id = r.id; q.hu = r.text_hu || ''; q.deck = 'street'; q.level = r.level; q.adult = false;
        q.x = { extra: r.extra || 'none', photo: !!r.needs_photo, lab: { en: r.label_en || '', es: r.label_es || '', hu: r.label_hu || '' }, two: !!r.two_fields, win: !!r.also_winner };
        (d[r.level] || []).push(q); });
      dares = d;
    }catch(e){ /* stays on "getting the dares", the arrows try again */ }
    loaded = true; shuffle(); paintSwipe();
    try{ if (current && current.deck === 'street' && window.paintNum) paintNum(); }catch(e){}
  }
  function shuffle(){
    const n = lvList().length;
    order = Array.from({ length: n }, (_, i) => i);
    /* dares this wearer was shown in the last 30 days go to the back */
    order.sort(() => Math.random() - .5);
    const r = typeof recent !== 'undefined' ? recent : new Set(), L = lvList();
    order.sort((a, b) => (r.has(Number(L[a].id)) ? 1 : 0) - (r.has(Number(L[b].id)) ? 1 : 0));
    idx = 0;
  }
  const cur = () => { const L = lvList(); return L.length ? L[order[((idx % L.length) + L.length) % L.length]] : null; };
  function setLevel(lv){ level = lv; shuffle(); paintSwipe(); }
  function next(dir){ if (!lvList().length){ if (!loaded) return; load(); return; } idx += dir || 1; paintSwipe(); }

  function paintAll(){
    if (!on) return;
    $('stFirstK').textContent = S('firstK');
    /* the wearer's own picture and name, so it feels like meeting a person, not a page */
    const src = owner && owner.photo, ok = !!(src && /^https:\/\/[a-z0-9.-]+\.supabase\.co\//.test(src));
    $('stPic').hidden = !ok; if (ok){ $('stPic').src = src; $('stPic').alt = who(); }
    $('stInit').hidden = ok; $('stInit').textContent = (named() ? owner.name.trim()[0] : '?').toUpperCase();
    $('stFirstH').textContent = named() ? nm(S('firstH')) : S('firstHA');
    $('stS1').textContent = named() ? nm(S('s1')) : S('s1A'); $('stS2').textContent = S('s2'); $('stS3').textContent = S('s3');
    $('stNudge').textContent = S('nudge'); $('stTimeQ').textContent = S('timeQ'); $('stFoot').textContent = S('foot');
    $('stTimes').innerHTML = S('lv').map((l, i) => '<button type="button" data-lv="' + (i + 1) + '"' + (i + 1 === 2 ? ' class="hl"' : '') + '><b>' + esc(l.replace(/ (min|perc)$/, '')) + (/(min|perc)$/.test(l) ? ' <small>' + esc(l.split(' ')[1]) + '</small>' : ' <small>' + (LANG === 'hu' ? 'perc' : 'min') + '</small>') + '</b><span>' + esc(S('names')[i]) + '</span></button>').join('');
    $('stTimes').querySelectorAll('button').forEach(b => b.onclick = () => { setLevel(+b.dataset.lv); track('street_level', { level: +b.dataset.lv }); show('swipe'); });
    $('stLvK').textContent = S('lvK'); $('stSwipeT').textContent = S('swipe'); $('stIn').textContent = S('both');
    paintSwipe(); paintDone();
  }
  function paintSwipe(){
    if (!on) return;
    $('stLv').innerHTML = S('lv').map((l, i) => '<button type="button" data-lv="' + (i + 1) + '" aria-pressed="' + (i + 1 === level) + '">' + esc(l) + '</button>').join('');
    $('stLv').querySelectorAll('button').forEach(b => b.onclick = () => setLevel(+b.dataset.lv));
    $('stTitle').textContent = S('titles')[level - 1];
    const q = cur(), L = lvList(), card = $('stCard');
    $('stDeck').textContent = S('deck') + ' · ' + S('lv')[level - 1];
    $('stNum').textContent = L.length ? ((((idx % L.length) + L.length) % L.length) + 1) + ' / ' + L.length : '';
    $('stText').textContent = q ? txt(q) : S('loading');
    const chips = $('stChips'); chips.textContent = '';
    const chip = (ic, tx) => { const s = document.createElement('span'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg>'; s.appendChild(document.createTextNode(tx)); chips.appendChild(s); };
    chip('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', S('about')[level - 1]);
    if (q && q.x){ const P = PROOF[LANG] || PROOF.en, x = q.x;
      if (x.photo) chip(PICON.photo, P.photo);
      if (x.extra === 'winner' || x.win) chip(PICON.win, P.win);
      if (x.extra === 'answer') chip(PICON.ans, x.two ? P.ans2 : P.ans); }
    $('stIn').disabled = !q;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  }
  function bothIn(){
    const q = cur(); if (!q) return;
    current = q; shLang = LANG; seen.push(q);
    logPlay('spin'); track('accept', { quest: q[0], level });
    askCode('accept');
  }

  /* ----- swipe: drag the card sideways, past a third of its width it flies off ----- */
  function fling(dir){
    const c = $('stCard');
    if (still()){ next(1); return; }
    c.style.transition = 'transform .22s ease-out'; c.style.transform = 'translateX(' + (dir * 120) + '%) rotate(' + (dir * 14) + 'deg)';
    setTimeout(() => { c.style.transition = 'none'; c.style.transform = ''; next(1); }, 220);
  }
  function bindSwipe(c){
    /* the card takes the whole gesture, so the browser never turns a swipe into a refresh or a scroll */
    c.addEventListener('touchmove', e => { if (e.cancelable) e.preventDefault(); }, { passive:false });
    let x0 = null, y0 = 0, dx = 0, id = null, horiz = null;
    c.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; dx = 0; horiz = null; id = e.pointerId; c.style.transition = 'none'; });
    c.addEventListener('pointermove', e => {
      if (x0 === null || e.pointerId !== id) return;
      dx = e.clientX - x0; const dy = e.clientY - y0;
      if (horiz === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)){ horiz = Math.abs(dx) > Math.abs(dy); if (horiz) try{ c.setPointerCapture(id); }catch(er){} }
      if (horiz) c.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 22) + 'deg)';
    });
    const up = () => {
      if (x0 === null) return; x0 = null;
      if (horiz && Math.abs(dx) > Math.min(110, c.offsetWidth / 3)) return fling(dx > 0 ? 1 : -1);
      c.style.transition = 'transform .2s ease-out'; c.style.transform = '';
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  }

  /* ----- done: "Another one" and "Level up" lead, "Say goodbye" has a way-out sign ----- */
  function paintDone(){
    if (!on) return;
    const h = document.querySelector('#v-done > h1'); if (h){ h.removeAttribute('data-i18n'); h.textContent = named() ? nm(S('doneH')) : S('doneHA'); }
    $('stMore').hidden = false; $('stMore').textContent = S('more');
    const lv = S('lv'), a = $('anotherBtn'), u = $('levelBtn'), l = $('leaveBtn');
    a.innerHTML = '<b></b><small></small>'; a.querySelector('b').textContent = S('another'); a.querySelector('small').textContent = S('anotherS').replace('{lv}', lv[level - 1]);
    u.hidden = level >= 4; a.classList.toggle('wide', level >= 4);
    if (level < 4){ u.innerHTML = '<b></b><small></small>'; u.querySelector('b').textContent = S('up'); u.querySelector('small').textContent = S('upS').replace('{lv}', lv[level]); }
    l.className = 'btn stbye'; l.innerHTML = '<span></span>' + EXIT; l.querySelector('span').textContent = S('bye');
  }
})();
