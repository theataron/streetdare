/* ===== STREETDARE - the star signature (15 Dec 2026) =====
   Replaces typing a 4-digit code. The wearer draws their own secret shape through a 3x3 grid of
   outline stars in one swipe, like signing the dare. Stored like the old code, as "S:" + the
   stars in order (1-9, left to right, top to bottom), e.g. "S:1478" is an L. At least 4 stars.
   Used on the scan page (js/play.js) and on the profile (/me) to set it.

   sdStarSig(el, { onDone(seq), min }) -> { reset(), bad(), good(), show(seq) }   */
(function(){
  const STAR = 'M16.38 99.33C14.01 98.73 12.62 96.57 12.24 92.89C11.86 89.30 12.26 85.23 13.59 79.13C14.80 73.58 14.96 72.84 14.89 72.78C14.86 72.74 14.33 72.49 13.72 72.22C7.42 69.40 3.03 66.02 1.12 62.52C-0.15 60.20 -0.28 57.25 0.77 54.60C2.29 50.78 5.34 47.26 10.07 43.87C12.96 41.80 17.30 39.44 23.13 36.76C24.58 36.09 25.82 35.49 25.88 35.43C25.94 35.37 26.17 34.76 26.39 34.07C27.77 29.87 30.64 22.38 32.58 17.95C37.56 6.57 41.10 1.81 45.45 0.67C46.25 0.47 47.85 0.48 48.75 0.71C51.07 1.30 53.21 2.62 55.60 4.94C58.84 8.10 61.50 11.90 65.83 19.61C66.64 21.05 67.36 22.25 67.42 22.28C67.48 22.30 68.52 22.13 69.73 21.89C80.86 19.71 87.67 19.37 92.71 20.73C95.15 21.39 97.25 22.63 98.42 24.12C98.98 24.81 99.56 26.01 99.77 26.87C100.01 27.84 99.99 29.57 99.72 30.84C99.06 34.00 96.89 37.81 93.25 42.18C91.40 44.40 85.59 50.11 82.69 52.56L82.41 52.79L84.09 56.72C86.56 62.49 88.75 67.82 89.79 70.61C92.34 77.42 93.52 82.84 93.20 86.22C92.85 89.89 91.25 92.40 88.34 93.81C85.28 95.30 81.36 95.41 75.48 94.19C69.75 93.00 62.40 90.72 51.92 86.87C46.61 84.92 44.53 84.20 44.43 84.27C44.37 84.30 43.71 84.79 42.96 85.36C35.23 91.21 28.75 95.44 24.25 97.60C22.64 98.37 21.62 98.76 20.25 99.14C19.09 99.46 17.24 99.55 16.38 99.33ZM21.69 93.91C23.55 93.29 26.55 91.55 30.42 88.83C33.43 86.73 39.19 82.34 39.11 82.21C39.09 82.16 38.69 82.00 38.22 81.83C37.76 81.67 36.10 81.08 34.53 80.52C30.26 79.01 26.40 77.56 23.06 76.21C21.42 75.54 20.03 75.00 19.99 75.00C19.83 75.00 18.22 81.78 17.86 83.97C17.39 86.76 17.28 89.92 17.59 91.44C18.10 93.93 19.37 94.69 21.69 93.91ZM83.29 88.91C85.70 88.61 86.79 87.39 87.04 84.69C87.33 81.75 86.21 76.70 84.02 70.97C81.41 64.17 78.29 56.72 78.05 56.72C77.99 56.72 77.06 57.47 76.00 58.40C74.93 59.32 73.72 60.36 73.32 60.70C72.91 61.04 71.70 62.08 70.62 63.01C66.29 66.73 58.00 73.52 51.93 78.31C50.67 79.32 49.63 80.16 49.62 80.19C49.61 80.26 59.17 83.40 62.57 84.44C72.37 87.46 76.04 88.36 80.95 88.95C81.56 89.02 82.52 89.01 83.29 88.91ZM44.75 77.84C46.81 76.19 49.82 73.73 51.92 71.99C54.15 70.14 55.36 69.14 57.01 67.80C57.24 67.61 58.69 66.44 60.22 65.21C65.57 60.90 68.38 58.52 73.54 53.95C75.67 52.06 76.01 51.73 75.95 51.55C75.81 51.11 72.34 43.80 70.82 40.74C69.11 37.31 66.67 32.67 65.33 30.32C64.88 29.53 64.42 28.70 64.31 28.48C64.18 28.22 64.04 28.07 63.92 28.07C63.46 28.07 58.34 29.31 55.71 30.05C49.03 31.94 41.75 34.35 35.36 36.79C32.29 37.96 30.87 38.53 30.74 38.66C30.68 38.72 29.96 40.78 29.14 43.23C27.59 47.90 27.39 48.51 26.59 51.10C25.61 54.26 25.43 54.84 24.63 57.63C22.45 65.16 21.34 69.31 21.46 69.43C21.61 69.57 26.13 71.48 29.03 72.63C32.19 73.88 34.04 74.58 38.15 76.05C43.17 77.86 44.00 78.15 44.18 78.16C44.27 78.16 44.53 78.02 44.75 77.84ZM17.14 63.77C18.52 58.31 19.99 53.39 22.60 45.45C23.27 43.43 23.80 41.76 23.78 41.75C23.73 41.70 18.97 44.06 17.85 44.69C14.26 46.72 11.94 48.39 9.76 50.52C7.98 52.26 6.75 53.98 6.23 55.46C5.94 56.29 5.88 57.62 6.09 58.35C6.72 60.53 8.99 62.82 12.72 65.05C13.79 65.68 16.17 66.94 16.26 66.91C16.31 66.89 16.70 65.48 17.14 63.77ZM82.82 45.38C87.88 40.24 91.14 35.69 92.40 32.02C92.71 31.10 92.75 30.89 92.75 29.99C92.75 29.05 92.73 28.95 92.47 28.48C91.66 27.00 89.83 26.10 86.66 25.60C85.13 25.37 80.36 25.37 78.21 25.61C75.33 25.93 70.12 26.72 69.99 26.86C69.96 26.89 70.72 28.37 71.67 30.15C74.48 35.44 76.78 40.12 79.19 45.49C79.67 46.55 80.10 47.51 80.14 47.63L80.23 47.86L80.59 47.57C80.79 47.41 81.79 46.43 82.82 45.38ZM36.22 31.22C42.21 28.95 52.00 25.98 59.76 24.09L61.60 23.63L61.33 23.19C61.18 22.95 60.55 21.88 59.93 20.83C55.98 14.14 53.55 10.68 51.09 8.28C49.05 6.28 47.69 5.76 46.29 6.43C43.45 7.80 38.87 16.50 33.60 30.52C33.23 31.52 32.92 32.37 32.92 32.41C32.92 32.45 33.21 32.37 33.57 32.23C33.92 32.10 35.11 31.64 36.22 31.22Z';
  const NS = 'http://www.w3.org/2000/svg', W = 300, R = 40;
  const POS = [0,1,2,3,4,5,6,7,8].map(i => ({ x: 50 + (i % 3) * 100, y: 50 + Math.floor(i / 3) * 100 }));
  const CSS = '.sdsig{position:relative;width:100%;max-width:300px;margin:0 auto;aspect-ratio:1/1;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'
    + '.sdsig svg{width:100%;height:100%;display:block;overflow:visible}'
    + '.sdsig .st{fill:currentColor;transition:transform .18s cubic-bezier(.2,.9,.3,1.4)}'
    + '.sdsig .sg{color:var(--mute,#6f625c)}.sdsig .sg.on{color:var(--red,#e20000)}.sdsig .sg.on .st{transform:scale(1.22)}'
    + '.sdsig .dot{fill:var(--red,#e20000);opacity:0;transition:opacity .15s}.sdsig .sg.on .dot{opacity:1}'
    + '.sdsig .ln{fill:none;stroke:var(--red,#e20000);stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:2 13}'
    + '.sdsig.bad .ln{stroke:#8a7d77}.sdsig.bad .sg.on{color:#8a7d77}.sdsig.bad{animation:sdsigNo .4s}'
    + '.sdsig.good .ln{stroke:#ffe32a;stroke-dasharray:none;stroke-width:6}.sdsig.good .sg.on{color:#ffe32a}.sdsig.good .dot{fill:#ffe32a}'
    + '.sdsig.mini{max-width:120px;pointer-events:none}.sdsig.mini .ln{stroke-width:9;stroke-dasharray:none}'
    + 'html.night .sdsig .sg{color:#8a7d77}html.night .sdsig .sg.on{color:#ff3b3b}html.night .sdsig.good .sg.on{color:#ffe32a}html.night .sdsig.bad .sg.on{color:#8a7d77}'
    + '@keyframes sdsigNo{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}'
    + '@media (prefers-reduced-motion:reduce){.sdsig.bad{animation:none}.sdsig .st{transition:none}}';
  function css(){ if (document.getElementById('sdsigcss')) return; const s = document.createElement('style'); s.id = 'sdsigcss'; s.textContent = CSS; document.head.appendChild(s); }
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };

  window.sdStarSig = function(box, opt){
    opt = opt || {}; css();
    const min = opt.min || 4;
    box.classList.add('sdsig'); if (opt.mini) box.classList.add('mini'); box.textContent = '';
    const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + W, 'aria-hidden': 'true' });
    const line = el('polyline', { class: 'ln', points: '' }); svg.appendChild(line);
    const gs = POS.map(p => {
      const g = el('g', { class: 'sg' });
      const tg = el('g', { transform: 'translate(' + (p.x - 24) + ' ' + (p.y - 24) + ') scale(.48)' });
      const st = el('path', { class: 'st', d: STAR, 'fill-rule': 'evenodd' });
      st.style.transformBox = 'fill-box'; st.style.transformOrigin = 'center';
      tg.appendChild(st); g.appendChild(tg); g.appendChild(el('circle', { class: 'dot', cx: p.x, cy: p.y - 1, r: 5 })); svg.appendChild(g); return g;
    });
    box.appendChild(svg);
    let seq = [], down = false, tip = null, locked = false;
    const pts = () => seq.map(i => POS[i].x + ',' + POS[i].y).concat(tip ? [tip.x + ',' + tip.y] : []).join(' ');
    const paint = () => { gs.forEach((g, i) => g.classList.toggle('on', seq.includes(i))); line.setAttribute('points', pts()); };
    const at = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * W }; };
    function hit(p){
      for (let i = 0; i < 9; i++){
        if (seq.includes(i)) continue;
        const dx = p.x - POS[i].x, dy = p.y - POS[i].y;
        if (dx * dx + dy * dy < R * R){
          /* a star jumped over in a straight line (1 to 3 over 2) is taken too, like a pattern lock */
          const last = seq[seq.length - 1];
          if (last !== undefined){ const mx = (POS[last].x + POS[i].x) / 2, my = (POS[last].y + POS[i].y) / 2, mid = POS.findIndex(q => q.x === mx && q.y === my); if (mid >= 0 && !seq.includes(mid)) seq.push(mid); }
          seq.push(i); if (navigator.vibrate) navigator.vibrate(12);
        }
      }
    }
    function reset(){ seq = []; tip = null; locked = false; box.classList.remove('bad', 'good'); paint(); }
    /* drawing owns the touch: no scrolling, no pull-to-refresh, no bounce while a finger is on the stars
       (Aron, 17 Dec: dragging down on the pad refreshed the page). Set inline so no page CSS can undo it. */
    if (!opt.mini){
      box.style.touchAction = 'none'; svg.style.touchAction = 'none';
      box.style.overscrollBehavior = 'none'; box.style.userSelect = 'none'; box.style.webkitUserSelect = 'none';
      /* the whole card around the stars, padding included, and the touch is followed at document level:
         a finger that starts on the pad never scrolls or refreshes the page, wherever it moves to */
      const area = box.closest('.sigbox') || box;
      area.style.touchAction = 'none'; area.style.overscrollBehavior = 'none';
      let held = false;
      area.addEventListener('touchstart', e => { held = true; if (e.cancelable) e.preventDefault(); }, { passive:false });
      document.addEventListener('touchmove', e => { if (held && e.cancelable) e.preventDefault(); }, { passive:false });
      const release = () => { held = false; };
      document.addEventListener('touchend', release, { passive:true }); document.addEventListener('touchcancel', release, { passive:true });
    }
    box.addEventListener('pointerdown', e => {
      if (locked || opt.mini) return; e.preventDefault();
      reset(); down = true; try{ box.setPointerCapture(e.pointerId); }catch(x){}
      const p = at(e); hit(p); tip = p; paint();
    });
    box.addEventListener('pointermove', e => { if (!down) return; e.preventDefault(); const p = at(e); hit(p); tip = p; paint(); });
    const up = () => {
      if (!down) return; down = false; tip = null; paint();
      if (seq.length < min){ if (opt.onShort) opt.onShort(seq.length); if (seq.length) bad(); return; }
      locked = true; if (opt.onDone) opt.onDone(seq.map(i => i + 1).join(''));
    };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    function bad(){ box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); if (navigator.vibrate) navigator.vibrate([40, 50, 40]); setTimeout(reset, 650); }
    function good(){ box.classList.add('good'); }
    function show(s){ seq = String(s || '').replace(/^S:/, '').split('').map(n => +n - 1).filter(n => n >= 0 && n < 9); tip = null; paint(); }
    return { reset, bad, good, show, unlock(){ locked = false; } };
  };
  window.sdIsSig = c => /^S:[1-9]{4,9}$/.test(String(c || ''));
})();
