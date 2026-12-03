import * as THREE from 'three';

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export interface WorldTexturePack {
  majolica: THREE.CanvasTexture;
  sandstoneBrick: THREE.CanvasTexture;
  plazaStone: THREE.CanvasTexture;
  turquoiseTile: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  ikatPattern: THREE.CanvasTexture;
  roadStone: THREE.CanvasTexture;
}

let cachedPack: WorldTexturePack | null = null;

export function getWorldTextures(): WorldTexturePack {
  if (cachedPack) return cachedPack;

  // 1. Samarkand Majolica (Cobalt, Turquoise, Gold Girih stars)
  const [mCan, mCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#0f3b6e';
  mCtx.fillRect(0, 0, 256, 256);
  mCtx.strokeStyle = '#2dd4bf';
  mCtx.lineWidth = 3;
  for (let gx = 0; gx < 4; gx++) {
    for (let gy = 0; gy < 4; gy++) {
      const cx = gx * 64 + 32;
      const cy = gy * 64 + 32;
      mCtx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 26 : 12;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) mCtx.moveTo(px, py);
        else mCtx.lineTo(px, py);
      }
      mCtx.closePath();
      mCtx.fillStyle = (gx + gy) % 2 === 0 ? '#0d9488' : '#1d4ed8';
      mCtx.fill();
      mCtx.stroke();

      mCtx.beginPath();
      mCtx.arc(cx, cy, 5, 0, Math.PI * 2);
      mCtx.fillStyle = '#fbbf24';
      mCtx.fill();
    }
  }
  const majolica = finalizeTexture(mCan, 3, 4);

  // 2. Bukhara & Khiva Sandstone Brick
  const [bCan, bCtx] = makeCanvas(256, 256);
  bCtx.fillStyle = '#c89d6c';
  bCtx.fillRect(0, 0, 256, 256);
  const rows = 16;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * 32;
    for (let c = -1; c < 5; c++) {
      const x = c * 64 + offset;
      const y = r * rowH;
      const shade = 185 + ((r * 13 + c * 7) % 30);
      bCtx.fillStyle = `rgb(${shade + 18}, ${shade - 18}, ${shade - 62})`;
      bCtx.fillRect(x + 2, y + 2, 60, rowH - 3);
    }
  }
  const sandstoneBrick = finalizeTexture(bCan, 4, 4);

  // 3. Plaza Travertine / Limestone Paving
  const [pCan, pCtx] = makeCanvas(256, 256);
  pCtx.fillStyle = '#dfd3be';
  pCtx.fillRect(0, 0, 256, 256);
  pCtx.strokeStyle = '#b9a88d';
  pCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 64) {
      const ox = (y / 32) % 2 === 0 ? 0 : 32;
      pCtx.strokeRect((x + ox) % 256, y, 64, 32);
    }
  }
  const plazaStone = finalizeTexture(pCan, 8, 8);

  // 4. Turquoise Glazed Dome Tile
  const [tCan, tCtx] = makeCanvas(128, 128);
  const grad = tCtx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#06b6d4');
  grad.addColorStop(0.5, '#0d9488');
  grad.addColorStop(1, '#0284c7');
  tCtx.fillStyle = grad;
  tCtx.fillRect(0, 0, 128, 128);
  tCtx.strokeStyle = 'rgba(255,255,255,0.18)';
  tCtx.lineWidth = 1;
  for (let i = 0; i < 128; i += 16) {
    tCtx.beginPath();
    tCtx.moveTo(i, 0);
    tCtx.lineTo(i, 128);
    tCtx.stroke();
    tCtx.beginPath();
    tCtx.moveTo(0, i);
    tCtx.lineTo(128, i);
    tCtx.stroke();
  }
  const turquoiseTile = finalizeTexture(tCan, 3, 2);

  // 5. Lush Grass
  const [gCan, gCtx] = makeCanvas(256, 256);
  gCtx.fillStyle = '#3d6b3b';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const gx = (i * 73) % 256;
    const gy = (i * 139) % 256;
    gCtx.fillStyle = i % 3 === 0 ? '#4d8246' : i % 3 === 1 ? '#2f572e' : '#588c4b';
    gCtx.fillRect(gx, gy, 3, 4);
  }
  const grass = finalizeTexture(gCan, 24, 24);

  // 6. Uzbek Atlas / Ikat Pattern
  const [iCan, iCtx] = makeCanvas(128, 128);
  iCtx.fillStyle = '#9f1239';
  iCtx.fillRect(0, 0, 128, 128);
  const ikatColors = ['#fbbf24', '#14b8a6', '#f43f5e', '#fef3c7'];
  for (let x = 0; x < 128; x += 16) {
    iCtx.fillStyle = ikatColors[(x / 16) % ikatColors.length];
    iCtx.beginPath();
    iCtx.moveTo(x + 8, 0);
    iCtx.lineTo(x + 15, 32);
    iCtx.lineTo(x + 8, 64);
    iCtx.lineTo(x + 15, 96);
    iCtx.lineTo(x + 8, 128);
    iCtx.lineTo(x + 1, 96);
    iCtx.lineTo(x + 8, 64);
    iCtx.lineTo(x + 1, 32);
    iCtx.closePath();
    iCtx.fill();
  }
  const ikatPattern = finalizeTexture(iCan, 2, 2);

  // 7. Silk Road Stone Boulevard
  const [rCan, rCtx] = makeCanvas(128, 128);
  rCtx.fillStyle = '#8b8378';
  rCtx.fillRect(0, 0, 128, 128);
  rCtx.fillStyle = '#a39a8e';
  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 32) {
      rCtx.fillRect(x + 2, y + 2, 28, 12);
    }
  }
  const roadStone = finalizeTexture(rCan, 1, 16);

  cachedPack = {
    majolica,
    sandstoneBrick,
    plazaStone,
    turquoiseTile,
    grass,
    ikatPattern,
    roadStone,
  };
  return cachedPack;
}
