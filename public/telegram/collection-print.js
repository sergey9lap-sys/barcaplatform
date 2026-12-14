const base = new URL('./identity-dark/', import.meta.url);
const fabric = new Image();
fabric.src = new URL('fabric.webp', base).href;
await fabric.decode().catch(() => {});
const cloth = fabric.naturalWidth ? fabric : null;

export function drawCloth(ctx, width, height) {
  ctx.save();
  ctx.fillStyle = '#101726';
  ctx.fillRect(0, 0, width, height);
  if (cloth) {
    ctx.globalAlpha = 0.60;
    ctx.fillStyle = ctx.createPattern(cloth, 'repeat');
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

export function stitch(ctx, x, y, w, h) {
  ctx.save();
  ctx.strokeStyle = '#b89865';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.roundRect(x+6, y+6, w-12, h-12, 9);
  ctx.stroke();
  ctx.restore();
}

const colors = new Map([
  ['#203f78','#572539'], ['#213c79','#572539'], ['#183a84','#512638'],
  ['#09152c','#182130'], ['#0d1e3b','#192332'], ['#0c1731','#192332'],
  ['#334b70','#987a55'], ['#304669','#806947'], ['#d2f67b','#f0ca83'],
  ['#fff','#faedd6'], ['#ffffff','#faedd6'], ['#f7f8ff','#faedd6'],
  ['#b6c7e3','#d8c6aa'], ['#bac9df','#dfd0b8'], ['#b8cae5','#d7b582'],
  ['#f4cd58','#e7c28b'], ['#f2cb67','#e7c28b'], ['#d8bed0','#e1c29e']
]);

export function collectionContext(canvas, tactical) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return new Proxy(ctx, {
    get(target, key) {
      if (key === 'fillRect') return (x,y,w,h) => {
        if (!tactical && x === 0 && y === 0 && w === canvas.width && h === canvas.height) {
          if (target.globalAlpha < 1) return;
          drawCloth(target, w, h);
          return;
        }
        target.fillRect(x,y,w,h);
      };
      const value = target[key];
      return typeof value === 'function' ? value.bind(target) : value;
    },
    set(target, key, value) {
      if (key === 'fillStyle' || key === 'strokeStyle') value = colors.get(value) || value;
      if (key === 'font' && /(?:bold|[6-9]00)/.test(value) && Number(value.match(/([\d.]+)px/)?.[1]) >= 36)
        value = value.replace(/(px)\s+.+$/, '$1 "BV Collection", Georgia, serif');
      target[key] = value;
      return true;
    }
  });
}

// Keep the entire design inside the stitched fabric mount, including tall lists and story layouts.
export async function mountCard(blob, lineup = false) {
  const source = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const w = canvas.width, h = canvas.height, ctx = canvas.getContext('2d');
    const inset = Math.round(w * .024), top = lineup ? Math.round(w*.15) : inset;
    drawCloth(ctx,w,h);
    const scale = Math.min((w-inset*2)/source.width,(h-inset-top)/source.height);
    const sw=source.width*scale, sh=source.height*scale;
    const left=(w-sw)/2, y=top+(h-top-inset-sh)/2;
    ctx.drawImage(source,left,y,sw,sh);
    stitch(ctx,9,9,w-18,h-18);
    if (lineup) {
      ctx.fillStyle='#e2c08d';ctx.font='600 18px Georgia';ctx.fillText('1899  |  Barça Vision',left,47);
      ctx.fillStyle='#f6e6c9';ctx.font='bold 42px "BV Collection", Georgia';ctx.fillText('Мой стартовый состав',left,103,w-2*left);
    }
    return await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('Не удалось сохранить карточку')),'image/png'));
  } finally { source.close(); }
}
