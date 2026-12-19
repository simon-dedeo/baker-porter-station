// Procedural PBR-style Canvas Textures inspired by CMU Baker-Porter Hall
// (Henry Hornbostel buff/red Kittanning brick, Guastavino herringbone terracotta vaults,
// speckled institutional terrazzo, aged plaster, reclaimed oak, and riveted brass)
import * as THREE from '../vendor/three.module.min.js';
import { createCampusFlyerTextures } from './media.js?v=110';

const IS_SAFARI_TEX =
  typeof navigator !== 'undefined' &&
  /safari/i.test(navigator.userAgent || '') &&
  !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
const LOW_MEM_TEX =
  typeof window !== 'undefined' &&
  (IS_SAFARI_TEX ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520);

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  const scale = LOW_MEM_TEX && w >= 512 ? 0.5 : 1.0;
  c.width = Math.max(64, Math.round(w * scale));
  c.height = Math.max(64, Math.round(h * scale));
  if (scale !== 1.0) {
    const origGetCtx = c.getContext.bind(c);
    let scaled = false;
    c.getContext = (type, opts) => {
      const ctx = origGetCtx(type, opts);
      if (type === '2d' && ctx && !scaled) {
        scaled = true;
        ctx.scale(c.width / w, c.height / h);
      }
      return ctx;
    };
  }
  return c;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function finishTex(canvas, rx = 1, ry = 1, isColor = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function loadPaintedArchTex(url, fallbackTex, clampY = false) {
  if (typeof Image === 'undefined') return fallbackTex;
  const loader = new THREE.TextureLoader();
  const tex = loader.load(url);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = clampY ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  if (fallbackTex?.repeat) tex.repeat.copy(fallbackTex.repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createTextures() {
  const rand = seededRand(1905);

  // 1. Hornbostel Kittanning Buff & Terracotta Brick (Porter Hall / Exterior Reveals)
  const brickC = makeCanvas(512, 512);
  const bctx = brickC.getContext('2d');
  bctx.fillStyle = '#a89a82'; // warm mortar
  bctx.fillRect(0, 0, 512, 512);
  const rows = 16, cols = 8;
  const bh = 512 / rows, bw = 512 / cols;
  const brickPalette = ['#b47a4c', '#c38c5a', '#9f6540', '#b98657', '#8f593b', '#cfa06b', '#a87048'];
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset + 2;
      const y = r * bh + 2;
      bctx.fillStyle = brickPalette[Math.floor(rand() * brickPalette.length)];
      bctx.fillRect(x, y, bw - 4, bh - 4);
      // Subtle brick grain & kiln darkening
      bctx.fillStyle = `rgba(30,15,5,${0.06 + rand() * 0.14})`;
      bctx.fillRect(x, y + bh - 10, bw - 4, 6);
      for (let k = 0; k < 14; k++) {
        bctx.fillStyle = rand() > 0.5 ? 'rgba(255,235,200,0.08)' : 'rgba(25,12,5,0.12)';
        bctx.fillRect(x + rand() * (bw - 6), y + rand() * (bh - 6), 3 + rand() * 6, 2 + rand() * 3);
      }
    }
  }
  const brickMap = finishTex(brickC, 1, 1);

  // 2. Guastavino Herringbone Terracotta Tile (Baker Hall Vaults & Stairwells)
  const guastC = makeCanvas(512, 512);
  const gctx = guastC.getContext('2d');
  gctx.fillStyle = '#c4b69d';
  gctx.fillRect(0, 0, 512, 512);
  const gPalette = ['#c98f68', '#d5a47d', '#b87a56', '#cfa078', '#be835f', '#dcaf88'];
  gctx.save();
  gctx.translate(256, 256);
  gctx.rotate(Math.PI / 4);
  gctx.translate(-384, -384);
  const tw = 64, th = 22;
  for (let row = 0; row < 40; row++) {
    for (let col = 0; col < 16; col++) {
      const horiz = (row + col) % 2 === 0;
      const x = col * tw + (row % 2) * (tw * 0.5);
      const y = row * th;
      gctx.fillStyle = gPalette[Math.floor(rand() * gPalette.length)];
      if (horiz) {
        gctx.fillRect(x + 1.5, y + 1.5, tw - 3, th - 3);
      } else {
        gctx.fillRect(x + 1.5, y + 1.5, th - 3, tw - 3);
      }
    }
  }
  gctx.restore();
  // Subtle vaulted vignette lines
  gctx.strokeStyle = 'rgba(70,45,25,0.16)';
  gctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    gctx.beginPath(); gctx.moveTo(0, i); gctx.lineTo(512, i); gctx.stroke();
  }
  const guastavinoMap = finishTex(guastC, 1, 1);

  // 3. Classic CMU Baker-Porter Speckled Terrazzo Floor with Brass Divider Strips
  const terrC = makeCanvas(512, 512);
  const tctx = terrC.getContext('2d');
  tctx.fillStyle = '#c8beaa';
  tctx.fillRect(0, 0, 512, 512);
  // Subtle mottled stone base
  for (let i = 0; i < 400; i++) {
    tctx.fillStyle = rand() > 0.5 ? 'rgba(255,248,235,0.06)' : 'rgba(90,78,60,0.06)';
    tctx.beginPath();
    tctx.arc(rand() * 512, rand() * 512, 10 + rand() * 28, 0, Math.PI * 2);
    tctx.fill();
  }
  // Terrazzo marble/granite chips
  const chipCols = ['#6d5d4b', '#8d7960', '#3f3b36', '#d9ceb9', '#a87d52', '#52493e', '#ede5d4', '#7a4f38'];
  for (let i = 0; i < 3200; i++) {
    tctx.fillStyle = chipCols[Math.floor(rand() * chipCols.length)];
    const x = rand() * 512, y = rand() * 512;
    const s = 1.5 + rand() * 4.5;
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + s, y + (rand() - 0.5) * s);
    tctx.lineTo(x + s * 0.6, y + s);
    tctx.closePath();
    tctx.fill();
  }
  // Brass terrazzo expansion grid strips
  tctx.strokeStyle = '#b9934c';
  tctx.lineWidth = 3;
  tctx.strokeRect(2, 2, 508, 508);
  tctx.beginPath();
  tctx.moveTo(256, 0); tctx.lineTo(256, 512);
  tctx.moveTo(0, 256); tctx.lineTo(512, 256);
  tctx.stroke();
  const terrazzoMap = finishTex(terrC, 1, 1);

  // 4. Aged Myst-like Cream Plaster Wall + Dark Oak Wainscoting Dado
  const plasC = makeCanvas(512, 512);
  const pctx = plasC.getContext('2d');
  // Upper aged parchment plaster
  const pGrad = pctx.createLinearGradient(0, 0, 0, 355);
  pGrad.addColorStop(0, '#cfc2a6');
  pGrad.addColorStop(0.6, '#ddd1b8');
  pGrad.addColorStop(1, '#c9ba9d');
  pctx.fillStyle = pGrad;
  pctx.fillRect(0, 0, 512, 355);
  // Subtle plaster patina
  for (let i = 0; i < 900; i++) {
    pctx.fillStyle = rand() > 0.5 ? 'rgba(255,250,238,0.05)' : 'rgba(95,78,52,0.045)';
    pctx.fillRect(rand() * 512, rand() * 355, 8 + rand() * 34, 4 + rand() * 18);
  }
  // Crown molding at top
  pctx.fillStyle = '#5c3f28';
  pctx.fillRect(0, 0, 512, 18);
  pctx.fillStyle = '#b48d46';
  pctx.fillRect(0, 18, 512, 4);
  // Chair rail / brass trim strip at y=355
  pctx.fillStyle = '#4c321f';
  pctx.fillRect(0, 348, 512, 16);
  pctx.fillStyle = '#c49b4e';
  pctx.fillRect(0, 352, 512, 4);
  // Lower dark reclaimed oak wainscoting (y=364..512)
  pctx.fillStyle = '#5a3b24';
  pctx.fillRect(0, 364, 512, 148);
  for (let i = 0; i < 4; i++) {
    const px = i * 128 + 12;
    pctx.strokeStyle = '#382213';
    pctx.lineWidth = 4;
    pctx.strokeRect(px, 380, 104, 100);
    pctx.fillStyle = '#68462c';
    pctx.fillRect(px + 6, 386, 92, 88);
    pctx.strokeStyle = '#805a3b';
    pctx.lineWidth = 2;
    pctx.strokeRect(px + 6, 386, 92, 88);
  }
  // Baseboard
  pctx.fillStyle = '#2d1c10';
  pctx.fillRect(0, 492, 512, 20);
  const plasterWainscotMap = finishTex(plasC, 1, 1);

  // 5. Reclaimed Oak Wood Grain (Doors, Trim, Desks, Bookshelves)
  const woodC = makeCanvas(256, 512);
  const wctx = woodC.getContext('2d');
  wctx.fillStyle = '#6b4628';
  wctx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 2) {
    const shade = Math.sin(x * 0.12) * 12 + (rand() - 0.5) * 14;
    wctx.fillStyle = `rgb(${105 + shade}, ${68 + shade * 0.65}, ${38 + shade * 0.4})`;
    wctx.fillRect(x, 0, 2, 512);
  }
  // Door recessed panels
  wctx.strokeStyle = '#3b2413';
  wctx.lineWidth = 6;
  wctx.strokeRect(26, 40, 204, 195);
  wctx.strokeRect(26, 265, 204, 195);
  // Brass kickplate & handle plate
  wctx.fillStyle = '#b99345';
  wctx.fillRect(8, 478, 240, 26);
  const woodDoorMap = finishTex(woodC, 1, 1);

  // 6. Warm Parquet Hardwood Floor (Offices / Classrooms / 219 Suite)
  const parqC = makeCanvas(512, 512);
  const qctx = parqC.getContext('2d');
  qctx.fillStyle = '#5e3d24';
  qctx.fillRect(0, 0, 512, 512);
  const pCols = ['#744d2e', '#664226', '#7f5534', '#5b3920', '#6e472a'];
  const pw = 64, ph = 16;
  for (let y = 0; y < 512; y += ph) {
    const off = ((y / ph) % 2) * 32;
    for (let x = -32; x < 512; x += pw) {
      qctx.fillStyle = pCols[Math.floor(rand() * pCols.length)];
      qctx.fillRect(x + off + 1, y + 1, pw - 2, ph - 2);
    }
  }
  const parquetMap = finishTex(parqC, 1, 1);

  // 7. Riveted Aged Brass / Patinated Bronze Plate
  const brassC = makeCanvas(256, 256);
  const brctx = brassC.getContext('2d');
  const bGr = brctx.createLinearGradient(0, 0, 256, 256);
  bGr.addColorStop(0, '#c89e4c');
  bGr.addColorStop(0.5, '#9d7430');
  bGr.addColorStop(1, '#b98e3e');
  brctx.fillStyle = bGr;
  brctx.fillRect(0, 0, 256, 256);
  // Brushed metal streaks
  for (let i = 0; i < 400; i++) {
    brctx.fillStyle = rand() > 0.5 ? 'rgba(255,240,185,0.08)' : 'rgba(35,24,8,0.1)';
    brctx.fillRect(0, rand() * 256, 256, 1 + rand() * 2);
  }
  // Plate seams & rivets
  brctx.strokeStyle = 'rgba(40,26,8,0.65)';
  brctx.lineWidth = 3;
  brctx.strokeRect(2, 2, 252, 252);
  brctx.beginPath(); brctx.moveTo(0, 128); brctx.lineTo(256, 128); brctx.stroke();
  for (let x = 16; x < 256; x += 32) {
    for (const y of [14, 114, 142, 242]) {
      brctx.fillStyle = '#e5be6a';
      brctx.beginPath(); brctx.arc(x, y, 3.5, 0, Math.PI * 2); brctx.fill();
      brctx.strokeStyle = '#4e3512';
      brctx.lineWidth = 1;
      brctx.stroke();
    }
  }
  const brassPlateMap = finishTex(brassC, 1, 1);

  // 8. Industrial Slate / Concrete Lab Floor (Labs & Mechanical Tunnels)
  const labC = makeCanvas(256, 256);
  const lctx = labC.getContext('2d');
  lctx.fillStyle = '#43494e';
  lctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 800; i++) {
    lctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
    lctx.fillRect(rand() * 256, rand() * 256, 4 + rand() * 14, 4 + rand() * 14);
  }
  lctx.strokeStyle = 'rgba(20,24,28,0.5)';
  lctx.lineWidth = 2;
  for (let i = 0; i < 256; i += 64) {
    lctx.beginPath(); lctx.moveTo(i, 0); lctx.lineTo(i, 256); lctx.stroke();
    lctx.beginPath(); lctx.moveTo(0, i); lctx.lineTo(256, i); lctx.stroke();
  }
  const labFloorMap = finishTex(labC, 1, 1);

  // 9. Procedural Planet Textures for the Solar System Space Vista!
  function makeGasGiant(palette, hasSpot = false) {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    for (let y = 0; y < 256; y++) {
      const idx = Math.floor((y / 256) * palette.length * 2.5) % palette.length;
      ctx.fillStyle = palette[idx];
      ctx.fillRect(0, y, 512, 1);
      // Turbulent horizontal storm wisps
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = `rgba(255,240,210,${0.04 + rand() * 0.08})`;
        ctx.fillRect(rand() * 512, y, 25 + rand() * 90, 2);
      }
    }
    if (hasSpot) {
      const gr = ctx.createRadialGradient(310, 152, 4, 310, 152, 34);
      gr.addColorStop(0, '#c8502c');
      gr.addColorStop(0.6, '#b04828');
      gr.addColorStop(1, 'rgba(176,72,40,0)');
      ctx.fillStyle = gr;
      ctx.save();
      ctx.scale(1.5, 0.85);
      ctx.beginPath(); ctx.arc(206, 178, 34, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    return finishTex(c, 1, 1);
  }

  function makeRockyPlanet(baseCol, craterCol, polar = false) {
    const c = makeCanvas(512, 256);
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = craterCol;
      ctx.globalAlpha = 0.08 + rand() * 0.16;
      ctx.beginPath();
      ctx.arc(rand() * 512, rand() * 256, 3 + rand() * 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (polar) {
      ctx.fillStyle = 'rgba(235,245,255,0.75)';
      ctx.fillRect(0, 0, 512, 14);
      ctx.fillRect(0, 242, 512, 14);
    }
    return finishTex(c, 1, 1);
  }

  function makeGlowSprite(inner, mid, outer) {
    const c = makeCanvas(256, 256);
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, inner);
    g.addColorStop(0.28, mid);
    g.addColorStop(0.65, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeRingTexture() {
    const c = makeCanvas(512, 32);
    const ctx = c.getContext('2d');
    for (let x = 0; x < 512; x++) {
      const t = x / 512;
      let a = 0;
      if (t > 0.15 && t < 0.92) {
        a = 0.55 + 0.35 * Math.sin(t * 48) * Math.cos(t * 17);
        // Cassini division gap
        if (t > 0.60 && t < 0.67) a *= 0.08;
      }
      const r = Math.floor(210 + 35 * Math.sin(t * 25));
      const g = Math.floor(185 + 25 * Math.cos(t * 19));
      const b = Math.floor(135 + 25 * Math.sin(t * 13));
      ctx.fillStyle = `rgba(${r},${g},${b},${Math.max(0, Math.min(0.9, a))})`;
      ctx.fillRect(x, 0, 1, 32);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const jupiterMap = makeGasGiant(['#d6bfa0', '#b87d52', '#e4d2b4', '#9e623f', '#c99f74', '#d8c3a5', '#8f593b'], true);
  const saturnMap = makeGasGiant(['#e8d5a8', '#cfb583', '#dfc798', '#bfa16c', '#ead9b2', '#c8ac78'], false);
  const marsMap = makeRockyPlanet('#b55233', '#6b2814', true);
  const neptuneMap = makeGasGiant(['#2c5db5', '#3d74cc', '#1f4496', '#5690e0', '#2a57ad'], false);
  const moonMap = makeRockyPlanet('#9c9b97', '#5a5a58', false);
  const saturnRingMap = makeRingTexture();
  const sunGlowMap = makeGlowSprite('rgba(255,252,230,1)', 'rgba(255,196,90,0.85)', 'rgba(255,110,30,0.25)');
  const orbGlowMap = makeGlowSprite('rgba(255,255,245,1)', 'rgba(130,235,255,0.75)', 'rgba(255,195,70,0.22)');

  // 10. Real Public-Domain Renaissance & Enlightenment Archival Plates (local JPEGs)
  const loader = new THREE.TextureLoader();
  const plateNames = [
    'kepler_solids',
    'hooke_microscope',
    'hooke_flea',
    'kircher_mundus',
    'kircher_optics',
    'diderot_press',
    'diderot_astronomy',
    'cellarius_atlas',
    'fludd_monochord',
    'galileo_moon',
    'vesalius_anatomy',
  ];
  const plateSet = new Set(plateNames);
  const archivalPlatesCache = {};
  const archivalPlates = new Proxy(archivalPlatesCache, {
    get(target, prop) {
      if (typeof prop !== 'string' || prop in target) return target[prop];
      if (!plateSet.has(prop)) return undefined;
      const t = loader.load(`assets/plates/${prop}.jpg?v=25`);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = LOW_MEM_TEX ? 2 : 4;
      target[prop] = t;
      return t;
    },
  });

  // Photographic texture maps (generated, then optimized for the web)
  const crateWoodMap = loader.load('assets/textures/crate_wood.jpg?v=25');
  crateWoodMap.colorSpace = THREE.SRGBColorSpace;
  crateWoodMap.wrapS = crateWoodMap.wrapT = THREE.RepeatWrapping;
  crateWoodMap.anisotropy = 4;
  const antiqueGlobeMap = loader.load('assets/textures/antique_globe.jpg?v=25');
  antiqueGlobeMap.colorSpace = THREE.SRGBColorSpace;
  antiqueGlobeMap.anisotropy = 4;

  // 11. Realistic CMU Campus Student Group Posters (512x680 varied photocopy/tabloid/tear-off styles)
  const flyerTextures = createCampusFlyerTextures();

  // 12. Cork Bulletin Board & Carved Indiana Limestone Textures
  const corkC = makeCanvas(256, 256);
  const cctx = corkC.getContext('2d');
  cctx.fillStyle = '#8b6342';
  cctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) {
    cctx.fillStyle = rand() > 0.5 ? 'rgba(55,34,18,0.16)' : 'rgba(180,140,95,0.14)';
    cctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 5, 2 + rand() * 5);
  }
  const corkMap = finishTex(corkC, 2, 1);

  const stoneC = makeCanvas(256, 256);
  const stctx = stoneC.getContext('2d');
  stctx.fillStyle = '#c8beaa';
  stctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const band = Math.sin(y * 0.09) * 6 + (rand() - 0.5) * 8;
    stctx.fillStyle = `rgb(${198 + band}, ${188 + band}, ${168 + band})`;
    stctx.fillRect(0, y, 256, 2);
  }
  for (let i = 0; i < 1800; i++) {
    stctx.fillStyle = rand() > 0.5 ? 'rgba(65,56,42,0.12)' : 'rgba(248,242,228,0.14)';
    stctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 4, 1 + rand() * 3);
  }
  const limestoneMap = finishTex(stoneC, 2, 2);

  // 13. Baker Entrance Cream/Ivory Glazed Subway Brick & Red Terracotta Quarry-Tile Floor
  const glazedC = makeCanvas(256, 256);
  const gbctx = glazedC.getContext('2d');
  gbctx.fillStyle = '#8b8577'; // crisp warm-grey mortar bed
  gbctx.fillRect(0, 0, 256, 256);
  const gRows = 12;
  const gCols = 4;
  const gbh = 256 / gRows;
  const gbw = 256 / gCols;
  for (let r = 0; r < gRows; r++) {
    const xOff = (r % 2) * (gbw * 0.5);
    for (let c = -1; c <= gCols; c++) {
      const bx = c * gbw + xOff;
      const by = r * gbh;
      const tone = Math.floor((rand() - 0.5) * 14);
      gbctx.fillStyle = `rgb(${228 + tone}, ${223 + tone}, ${205 + tone})`;
      gbctx.fillRect(bx + 1.5, by + 1.5, gbw - 3, gbh - 3);
      // Subtle ceramic glaze highlight along upper edge of each brick
      gbctx.fillStyle = 'rgba(255,253,245,0.22)';
      gbctx.fillRect(bx + 2, by + 2, gbw - 4, 2.5);
    }
  }
  const creamGlazedBrickMap = finishTex(glazedC, 1, 1);

  const quarryC = makeCanvas(256, 256);
  const qrctx = quarryC.getContext('2d');
  qrctx.fillStyle = '#4e352c'; // dark quarry grout
  qrctx.fillRect(0, 0, 256, 256);
  const qN = 6;
  const qs = 256 / qN;
  for (let qr = 0; qr < qN; qr++) {
    for (let qc = 0; qc < qN; qc++) {
      const v = (rand() - 0.5) * 18;
      // Occasional warm buff/olive accent tile recalling the Baker foyer border pattern
      const isAccent = ((qr + qc * 3) % 19 === 0);
      if (isAccent) {
        qrctx.fillStyle = `rgb(${156 + v}, ${136 + v}, ${96 + v})`;
      } else {
        qrctx.fillStyle = `rgb(${164 + v}, ${71 + v * 0.6}, ${52 + v * 0.5})`;
      }
      qrctx.fillRect(qc * qs + 1.8, qr * qs + 1.8, qs - 3.6, qs - 3.6);
      qrctx.fillStyle = 'rgba(255,220,195,0.08)';
      qrctx.fillRect(qc * qs + 3, qr * qs + 3, qs - 6, 3);
    }
  }
  const bakerQuarryTileMap = finishTex(quarryC, 1, 1);

  // Hand-painted gouache architectural suite (12/12 seamless 512x512 WebP surfaces, ~364 KB total across all 8 floors!)
  const paintedBrick = loadPaintedArchTex('assets/textures/hornbostel_brick_painted.webp', brickMap, false);
  const paintedGuastavino = loadPaintedArchTex('assets/textures/guastavino_painted.webp', guastavinoMap, false);
  const paintedTerrazzo = loadPaintedArchTex('assets/textures/terrazzo_painted.webp', terrazzoMap, false);
  const paintedPlasterWainscot = loadPaintedArchTex('assets/textures/plaster_wainscot_painted.webp', plasterWainscotMap, true);
  const paintedWoodDoor = loadPaintedArchTex('assets/textures/oak_wood_painted.webp', woodDoorMap, false);
  const paintedParquet = loadPaintedArchTex('assets/textures/parquet_painted.webp', parquetMap, false);
  const paintedBrass = loadPaintedArchTex('assets/textures/brass_painted.webp', brassPlateMap, false);
  const paintedLabFloor = loadPaintedArchTex('assets/textures/lab_floor_painted.webp', labFloorMap, false);
  const paintedCork = loadPaintedArchTex('assets/textures/cork_painted.webp', corkMap, false);
  const paintedLimestone = loadPaintedArchTex('assets/textures/limestone_painted.webp', limestoneMap, false);
  const paintedCreamBrick = loadPaintedArchTex('assets/textures/cream_brick_painted.webp', creamGlazedBrickMap, false);
  const paintedQuarryTile = loadPaintedArchTex('assets/textures/quarry_tile_painted.webp', bakerQuarryTileMap, false);

  return {
    brickMap: paintedBrick,
    guastavinoMap: paintedGuastavino,
    terrazzoMap: paintedTerrazzo,
    plasterWainscotMap: paintedPlasterWainscot,
    woodDoorMap: paintedWoodDoor,
    parquetMap: paintedParquet,
    brassPlateMap: paintedBrass,
    labFloorMap: paintedLabFloor,
    corkMap: paintedCork,
    limestoneMap: paintedLimestone,
    creamGlazedBrickMap: paintedCreamBrick,
    bakerQuarryTileMap: paintedQuarryTile,
    crateWoodMap,
    antiqueGlobeMap,
    archivalPlates,
    flyerTextures,
    jupiterMap,
    saturnMap,
    marsMap,
    neptuneMap,
    moonMap,
    saturnRingMap,
    sunGlowMap,
    orbGlowMap,
  };
}
