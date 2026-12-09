/* ===== tap any picture to see it big =====
   Pictures used to be openable only in a few places (the profile picture, the Shirtless Pass
   pictures). Aron, 30 Nov: every picture on the site should open. So this listens for a tap on
   any picture, anywhere, and shows it full screen on a black background.

   It leaves alone the pictures that are part of something else you tap: a picture inside a link
   or a button does what the link or the button does, and the pages that already have their own
   picture viewer (the Shirtless Pass pictures, the profile picture) keep it. Add data-nozoom to a
   picture to keep it out of here.

   The styles live in here too, so the file works on its own on every page, /admin included. */
(function(){
  if (window.sdZoom) return;

  /* pictures that are part of something else you tap, or already open their own viewer */
  const SKIP = '[data-nozoom],a[href],button,label,[role="button"],summary,'
             + 'img.av,img.pic,#avatar,#photoGrid img,#avBig,#vImg,.pph,.sdzoom img';
  const MIN = 56;   /* icons, logos and the little picture on the Profile button stay as they are */

  const CSS = '.sdzoom{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.92);display:flex;'
    + 'align-items:center;justify-content:center;padding:max(56px,env(safe-area-inset-top)) 12px max(18px,env(safe-area-inset-bottom));'
    + 'animation:sdzin .15s ease}'
    + '.sdzoom img{max-width:100%;max-height:100%;object-fit:contain;border-radius:12px;'
    + '-webkit-touch-callout:default;user-select:auto}'
    + '.sdzoom .sdzx{position:absolute;top:max(12px,env(safe-area-inset-top));right:12px;width:42px;height:42px;'
    + 'border-radius:50%;border:0;background:#fff;color:#1b1412;font:800 1.1rem/1 system-ui,sans-serif;cursor:pointer}'
    + '@keyframes sdzin{from{opacity:0}to{opacity:1}}';

  function styles(){
    if (document.getElementById('sdzoom-css')) return;
    const s = document.createElement('style'); s.id = 'sdzoom-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  let open = null;
  function close(){
    if (!open) return;
    open.remove(); open = null;
    document.removeEventListener('keydown', onKey);
  }
  function onKey(e){ if (e.key === 'Escape') close(); }

  function show(src, alt){
    if (!src) return;
    close(); styles();
    const box = document.createElement('div');
    box.className = 'sdzoom'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
    box.innerHTML = '<img alt=""><button class="sdzx" type="button" aria-label="Close">✕</button>';
    const img = box.querySelector('img'); img.src = src; img.alt = alt || '';
    /* a tap anywhere closes it, including on the picture: nothing else to learn */
    box.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    open = box;
    box.querySelector('button').focus();
  }

  document.addEventListener('click', e => {
    if (open) return;                                  /* the open picture handles its own taps */
    const img = e.target.closest && e.target.closest('img');
    if (!img || img.hidden || !img.currentSrc && !img.getAttribute('src')) return;
    if (img.closest(SKIP)) return;
    const r = img.getBoundingClientRect();
    if (r.width < MIN || r.height < MIN) return;
    show(img.currentSrc || img.src, img.alt);
  });

  window.sdZoom = { show, close };
})();
