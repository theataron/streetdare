/* ===== photos from a phone, always the right way up =====
   A phone camera doesn't turn the pixels when you hold it sideways: it saves the picture as it
   came off the sensor and writes an "orientation" flag next to it (EXIF). Browsers honour that
   flag when they show an <img>, but not all of them honour it when the same picture is drawn
   into a <canvas> - and drawing into a canvas is how we shrink photos before uploading them.
   That is why a portrait shot could arrive lying on its side (Aron, 30 Nov).

   So we read the flag ourselves and turn the pixels before the upload. Every photo on the site
   goes through sdPhoto.canvas(): the dare photo, the goodbye photo, the night photos, the
   profile pictures. What comes back is a canvas that is already upright and already shrunk.

   sdPhoto.canvas(file, max)  -> Promise<canvas>, longest side at most `max`
   sdPhoto.square(file, side) -> Promise<canvas>, upright and cropped to a centred square */
window.sdPhoto = (function(){

  /* ---- what the file says about itself: the orientation flag, and its real pixel size ----
     The pixel size comes from the JPEG's own SOF header. We compare it with the size the
     browser reports after decoding, and that tells us whether the browser already turned the
     picture for us (if it did, turning it again would put it back on its side). */
  function readJpeg(file){
    return new Promise(resolve => {
      const out = { o: 1, w: 0, h: 0 };
      const r = new FileReader();
      r.onerror = () => resolve(out);
      r.onload = () => {
        try{
          const v = new DataView(r.result);
          if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return resolve(out); /* not a JPEG */
          let p = 2;
          while (p + 4 <= v.byteLength){
            const marker = v.getUint16(p);
            if ((marker & 0xFF00) !== 0xFF00) break;      /* lost the thread: give up quietly */
            if (marker === 0xFFD8 || (marker >= 0xFFD0 && marker <= 0xFFD9)){ p += 2; continue; }
            const size = v.getUint16(p + 2);
            if (size < 2) break;
            /* APP1 is where EXIF lives */
            if (marker === 0xFFE1 && p + 10 <= v.byteLength && v.getUint32(p + 4) === 0x45786966){
              const tiff = p + 10;                        /* past "Exif\0\0" */
              if (tiff + 8 <= v.byteLength){
                const le = v.getUint16(tiff) === 0x4949;  /* "II" = little endian */
                const ifd = tiff + v.getUint32(tiff + 4, le);
                if (ifd + 2 <= v.byteLength){
                  const n = v.getUint16(ifd, le);
                  for (let i = 0; i < n && ifd + 2 + i * 12 + 12 <= v.byteLength; i++){
                    const e = ifd + 2 + i * 12;
                    if (v.getUint16(e, le) === 0x0112){    /* the orientation tag */
                      const o = v.getUint16(e + 8, le);
                      if (o >= 1 && o <= 8) out.o = o;
                      break;
                    }
                  }
                }
              }
            }
            /* any start-of-frame marker carries the picture's height and width */
            if (marker >= 0xFFC0 && marker <= 0xFFCF && marker !== 0xFFC4 && marker !== 0xFFC8
                && marker !== 0xFFCC && p + 9 <= v.byteLength){
              out.h = v.getUint16(p + 5); out.w = v.getUint16(p + 7);
            }
            if (marker === 0xFFDA) break;                 /* the image data starts here */
            p += 2 + size;
          }
        }catch(e){}
        resolve(out);
      };
      /* the flag and the header sit at the front of the file, so we only read the first part */
      r.readAsArrayBuffer(file.slice(0, 256 * 1024));
    });
  }

  function loadImg(file){
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('img')); };
      img.src = url;
    });
  }

  /* ---- what this browser does on its own ----
     Some browsers apply the orientation flag for us, some don't, and a mirror or a half turn
     doesn't change the width and height, so afterwards we can't tell by measuring. Rather than
     guess from the browser's name or age, we ask it once, with a picture we know: one pixel wide
     and two tall, flagged as a quarter turn. If it comes back two wide, this browser turns
     pictures by itself. The same picture tells us whether it hands over raw pixels when we ask
     for them. It is 195 bytes and never leaves the page. */
  const PROBE = '/9j/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/4AAQSkZJRgABAQAAAQABAAD/2wBDAP'
    + '//////////////////////////////////////////////////////////////////////////////////////wAA'
    + 'LCAACAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z';
  let asked = null;
  function ask(){
    if (asked) return asked;
    asked = (async () => {
      let bytes = null;
      try{
        const s = atob(PROBE), a = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
        bytes = new Blob([a], { type: 'image/jpeg' });
      }catch(e){}
      let turns = true, raw = false;   /* if the probe can't run, assume it turns them itself */
      if (bytes){
        try{ const i = await loadImg(bytes); turns = (i.naturalWidth === 2); }catch(e){}
        if (window.createImageBitmap){
          try{
            const b = await createImageBitmap(bytes, { imageOrientation: 'none' });
            raw = (b.width === 1);     /* one pixel wide: untouched, as asked */
            if (b.close) b.close();
          }catch(e){}
        }
      }
      return { turns, raw };
    })();
    return asked;
  }

  /* decode the file and work out how much turning is still left to do */
  async function decode(file){
    const meta = await readJpeg(file);
    if (meta.o === 1) return { src: await loadImg(file), o: 1 };
    const can = await ask();
    if (can.raw){
      try{ return { src: await createImageBitmap(file, { imageOrientation: 'none' }), o: meta.o }; }catch(e){}
    }
    const img = await loadImg(file);
    let o = can.turns ? 1 : meta.o;
    /* a quarter turn swaps width and height, so for those we can also just look: if the size
       that came back is the swapped one, the turn has been made and must not be made again */
    if (meta.o >= 5 && meta.w && meta.h && meta.w !== meta.h){
      o = (img.naturalWidth === meta.h && img.naturalHeight === meta.w) ? 1 : meta.o;
    }
    return { src: img, o };
  }

  /* the eight orientations, each as one canvas transform */
  const MAT = { 1:[1,0,0,1,0,0], 2:[-1,0,0,1,1,0], 3:[-1,0,0,-1,1,1], 4:[1,0,0,-1,0,1],
                5:[0,1,1,0,0,0], 6:[0,1,-1,0,1,0], 7:[0,-1,-1,0,1,1], 8:[0,-1,1,0,0,1] };

  function paint(src, o, w, h){
    const c = document.createElement('canvas');
    c.width = Math.max(1, w); c.height = Math.max(1, h);
    const x = c.getContext('2d');
    const m = (MAT[o] || MAT[1]).slice();
    m[4] *= c.width; m[5] *= c.height;                    /* the move is a whole width / height */
    x.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
    const swap = o >= 5;
    x.drawImage(src, 0, 0, swap ? c.height : c.width, swap ? c.width : c.height);
    x.setTransform(1, 0, 0, 1, 0, 0);
    if (src.close) try{ src.close(); }catch(e){}           /* let an ImageBitmap go */
    return c;
  }

  async function canvas(file, max){
    const { src, o } = await decode(file);
    const sw = src.naturalWidth || src.width, sh = src.naturalHeight || src.height;
    const up = o >= 5 ? { w: sh, h: sw } : { w: sw, h: sh };   /* size once it is upright */
    const s = Math.min(1, (max || Math.max(up.w, up.h)) / Math.max(up.w, up.h));
    return paint(src, o, Math.round(up.w * s), Math.round(up.h * s));
  }

  async function square(file, side){
    const big = await canvas(file, Math.max(side * 2, 1280));
    const cut = Math.min(big.width, big.height), out = side || 640;
    const c = document.createElement('canvas'); c.width = c.height = out;
    c.getContext('2d').drawImage(big, (big.width - cut) / 2, (big.height - cut) / 2, cut, cut, 0, 0, out, out);
    return c;
  }

  const blob = (c, q) => new Promise((resolve, reject) =>
    c.toBlob(b => b ? resolve(b) : reject(new Error('blob')), 'image/jpeg', q === undefined ? 0.8 : q));

  return { canvas, square, blob, read: readJpeg };
})();
