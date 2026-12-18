// CAD-Detailed Parametric Instruments (LatheGeometry, TubeGeometry, ExtrudeGeometry),
// Chalkboard Diagrams, Woven Rugs, Companion Scholar Furniture, Grad Lounge Diorama,
// and Myst-Style Illustrated Linking-Book Pedestals & Field Journals.

import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export const CHALK_PALETTE = [
  { id: 0, name: 'White Chalk', hex: '#f6f6ee', glow: 'rgba(246, 246, 238, 0.22)' },
  { id: 1, name: 'Buff Gold',   hex: '#fbe192', glow: 'rgba(251, 225, 146, 0.22)' },
  { id: 2, name: 'Sky Blue',    hex: '#8ecbff', glow: 'rgba(142, 203, 255, 0.22)' },
  { id: 3, name: 'Coral Rose',  hex: '#f7a3a3', glow: 'rgba(247, 163, 163, 0.22)' },
  { id: 4, name: 'Sage Green',  hex: '#9de5b6', glow: 'rgba(157, 229, 182, 0.22)' },
  { id: 5, name: 'Felt Eraser', hex: '#1e2924', glow: 'rgba(218, 230, 220, 0.05)', isEraser: true },
];

function hashBoardSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str || 'board');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h || 1;
}

function nextBoardRand(stateObj) {
  let x = stateObj.s >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  stateObj.s = (x >>> 0) || 1;
  return (stateObj.s >>> 0) / 4294967296;
}

function traceSmoothStrokePath(ctx, pts, W, H) {
  const n = pts.length;
  if (n < 4) return;
  const x0 = (pts[0] / 1000) * W;
  const y0 = (pts[1] / 1000) * H;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  if (n === 4) {
    ctx.lineTo((pts[2] / 1000) * W, (pts[3] / 1000) * H);
    return;
  }
  for (let i = 2; i < n - 2; i += 2) {
    const cx = (pts[i] / 1000) * W;
    const cy = (pts[i + 1] / 1000) * H;
    const nx = (pts[i + 2] / 1000) * W;
    const ny = (pts[i + 3] / 1000) * H;
    ctx.quadraticCurveTo(cx, cy, (cx + nx) * 0.5, (cy + ny) * 0.5);
  }
  ctx.lineTo((pts[n - 2] / 1000) * W, (pts[n - 1] / 1000) * H);
}

export function renderSharedChalkboardCanvas(ctx, W, H, meta = {}, ops = [], liveOp = null) {
  if (!ctx) return;
  const rng = { s: hashBoardSeed(meta.boardId || meta.roomId || '154A') };

  // 1. Deep honed green-black classroom slate + subtle vignette
  ctx.save();
  ctx.fillStyle = '#1c2722';
  ctx.fillRect(0, 0, W, H);

  const grad = ctx.createRadialGradient(W * 0.5, H * 0.46, W * 0.08, W * 0.5, H * 0.5, W * 0.68);
  grad.addColorStop(0, 'rgba(38, 54, 47, 0.36)');
  grad.addColorStop(1, 'rgba(14, 20, 18, 0.52)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Deterministic faint eraser clouds & chalk-tray haze
  for (let i = 0; i < 48; i++) {
    const dx = nextBoardRand(rng) * W;
    const dy = nextBoardRand(rng) * H;
    const rad = (22 + nextBoardRand(rng) * 64) * (W / 1024);
    const alpha = 0.012 + nextBoardRand(rng) * 0.020;
    ctx.fillStyle = `rgba(226, 236, 226, ${alpha.toFixed(4)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle corner chalk header (faded like permanent room stencil / previous term's date)
  const sc = W / 1024;
  const isFoyerSlate = meta.boardId === '1:176';
  ctx.fillStyle = isFoyerSlate ? 'rgba(235, 244, 232, 0.42)' : 'rgba(224, 235, 224, 0.28)';
  ctx.font = `600 ${Math.round(16 * sc)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const roomHdr = isFoyerSlate ? "BAKER EAST FOYER · TRAVELERS' LIVE SLATE" : (meta.roomId ? `ROOM ${meta.roomId}` : 'CLASSROOM SLATE');
  const deptHdr = (!isFoyerSlate && meta.deptLabel) ? ` · ${String(meta.deptLabel).toUpperCase()}` : '';
  ctx.fillText(`${roomHdr}${deptHdr}`, Math.round(26 * sc), Math.round(18 * sc), W - Math.round(52 * sc));

  ctx.strokeStyle = 'rgba(224, 235, 224, 0.12)';
  ctx.lineWidth = Math.max(1, 1.2 * sc);
  ctx.beginPath();
  ctx.moveTo(24 * sc, 44 * sc);
  ctx.lineTo(W - 24 * sc, 44 * sc);
  ctx.stroke();

  const hasOps = (ops && ops.length > 0) || Boolean(liveOp);
  if (!hasOps) {
    if (isFoyerSlate) {
      ctx.fillStyle = 'rgba(244, 228, 172, 0.54)';
      ctx.font = `italic ${Math.round(29 * sc)}px Georgia, serif`;
      ctx.fillText('Welcome aboard Baker–Porter · Leave a mark for the next traveler:', Math.round(40 * sc), Math.round(68 * sc), W - Math.round(80 * sc));

      ctx.fillStyle = 'rgba(176, 224, 246, 0.40)';
      ctx.font = `italic ${Math.round(22 * sc)}px Georgia, serif`;
      ctx.fillText('ζ(½ + it) = 0   ·   Suite 219 (Fl. 2)   ·   EVA Pod 4 (Shaft 380, Fl. 3)', Math.round(40 * sc), Math.round(116 * sc), W - Math.round(80 * sc));

      // Gentle chalk damped-harmonic wave sketch across middle-left
      ctx.strokeStyle = 'rgba(244, 184, 194, 0.34)';
      ctx.lineWidth = Math.max(1.5, 2.2 * sc);
      ctx.beginPath();
      for (let i = 0; i <= 120; i++) {
        const u = i / 120;
        const wx = (44 + u * 540) * sc;
        const wy = (232 - Math.sin(u * Math.PI * 7.5) * Math.exp(-u * 1.15) * 46) * sc;
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(240, 246, 236, 0.44)';
      ctx.font = `italic ${Math.round(19 * sc)}px Georgia, serif`;
      ctx.textAlign = 'right';
      ctx.fillText('Shared across all live sessions — press [E] to draw or type in chalk', W - Math.round(28 * sc), H - Math.round(34 * sc), W - Math.round(56 * sc));
      ctx.textAlign = 'left';
    } else {
      // Gentle ghosted equation & prompt on untouched boards so they look lived-in from across the room
      const ghostFormulas = [
        'ζ(½ + it) = 0',
        '∮ f(z) dz = 2πi Σ Res',
        'P(A | B) · P(B) = P(B | A) · P(A)',
        '∇²ψ + k²ψ = 0',
        'e^{iπ} + 1 = 0',
      ];
      const gf = ghostFormulas[hashBoardSeed(meta.roomId || '') % ghostFormulas.length];
      ctx.fillStyle = 'rgba(232, 240, 232, 0.13)';
      ctx.font = `italic ${Math.round(32 * sc)}px Georgia, serif`;
      ctx.fillText(gf, Math.round(44 * sc), Math.round(76 * sc), W - Math.round(88 * sc));

      ctx.fillStyle = 'rgba(232, 240, 230, 0.22)';
      ctx.font = `italic ${Math.round(17 * sc)}px Georgia, serif`;
      ctx.textAlign = 'right';
      ctx.fillText('Chalk & eraser on ledge — press [E] to write', W - Math.round(28 * sc), H - Math.round(32 * sc), W - Math.round(56 * sc));
      ctx.textAlign = 'left';
    }
  }

  const drawOneOp = (op) => {
    if (!op || !op.k) return;
    if (op.k === 's' && Array.isArray(op.p) && op.p.length >= 4) {
      const pal = CHALK_PALETTE[op.c] || CHALK_PALETTE[0];
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (pal.isEraser) {
        const ew = (18 + (op.w || 3) * 8) * sc;
        ctx.strokeStyle = 'rgba(218, 228, 218, 0.045)';
        ctx.lineWidth = ew * 1.35;
        traceSmoothStrokePath(ctx, op.p, W, H);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(29, 40, 35, 0.94)';
        ctx.lineWidth = ew;
        traceSmoothStrokePath(ctx, op.p, W, H);
        ctx.stroke();
      } else {
        const bw = (2.2 + (op.w || 2) * 1.65) * sc;
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = bw * 2.1;
        traceSmoothStrokePath(ctx, op.p, W, H);
        ctx.stroke();

        ctx.strokeStyle = pal.hex;
        ctx.globalAlpha = 0.91;
        ctx.lineWidth = bw;
        traceSmoothStrokePath(ctx, op.p, W, H);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }
    } else if (op.k === 't' && op.txt) {
      const pal = CHALK_PALETTE[Math.min(4, Math.max(0, op.c || 0))] || CHALK_PALETTE[0];
      const szTier = op.sz || 2;
      const pxSize = Math.round((szTier === 1 ? 23 : (szTier === 3 ? 44 : 32)) * sc);
      const lines = String(op.txt).split('\n').slice(0, 3);
      ctx.font = `${pxSize}px Georgia, "Times New Roman", serif`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';

      let maxW = 0;
      for (const ln of lines) {
        const m = ctx.measureText(ln).width;
        if (m > maxW) maxW = m;
      }
      const lineH = Math.round(pxSize * 1.24);
      const totalH = lines.length * lineH + (op.by ? Math.round(16 * sc) : 0);
      const tx = Math.max(24 * sc, Math.min(W - 24 * sc - Math.min(maxW, W - 48 * sc), (op.x / 1000) * W));
      const ty = Math.max(50 * sc, Math.min(H - 20 * sc - totalH, (op.y / 1000) * H - lineH * 0.45));

      ctx.shadowColor = pal.glow;
      ctx.shadowBlur = 4 * sc;
      ctx.fillStyle = pal.hex;
      ctx.globalAlpha = 0.93;
      for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], tx, ty + i * lineH, W - 48 * sc);
      }
      if (op.by) {
        ctx.font = `italic ${Math.round(14 * sc)}px Georgia, serif`;
        ctx.globalAlpha = 0.62;
        ctx.fillText(`— ${op.by}`, tx + 4 * sc, ty + lines.length * lineH + 2 * sc, W - 56 * sc);
      }
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;
    }
  };

  if (Array.isArray(ops)) {
    for (let i = 0; i < ops.length; i++) drawOneOp(ops[i]);
  }
  if (liveOp) drawOneOp(liveOp);
  ctx.restore();
}

// =========================================================================
// 1. FIELD JOURNALS & LINKING-BOOK ENTRIES (Riven-style Environmental Narrative)
// =========================================================================
export const FIELD_JOURNALS = {
  grad_lounge: {
    id: 'grad_lounge',
    artKey: 'miami_gaiasphere',
    artUrl: 'assets/art/miami_gaiasphere.jpg?v=25',
    dept: 'BH 161D Graduate Lounge · Gaiasphere Atlas Margin',
    title: '03:38 Station Time — Reflection in the North Window',
    author: 'M. Lindqvist (BH 161J), penned beside the Linking Atlas before heading to 145C',
    text: 'Rudich and I ducked into 161D at 03:38 to pull the Miami Gaiasphere transfer plates before reporting to Tug #3. Looking across from the doorway, your cordovan sofa under the bay window was completely empty—only your wool coat draped over the arm beside a folded tartan throw. Yet when I glanced up at the dark North Mall windowpane against Saturn’s ringlight, I could have sworn I saw your reflection curled fast asleep on those exact cushions. When I looked back at the couch, nobody was there. Up the east stair, W3VC’s automatic guard-band teleprinter in 446H was already chattering nonstop against the hull static.',
  },
  pittsburgh_miracle: {
    id: 'pittsburgh_miracle',
    artKey: 'pittsburgh_miracle',
    artUrl: 'assets/art/pittsburgh_miracle.jpg?v=25',
    dept: 'Philosophy Wing · Field Journal I',
    title: 'On the Launching of the Twin Halls',
    author: 'Notes of a Dietrich College Alchemist, Baker 1st Floor',
    text: 'When the brick halls and arched bridges of the Pittsburgh Miracle lifted out of Schenley Hollow, we brought our libraries, our Brashear optical benches, and Hornbostel’s +2.65° Guastavino spine intact—winching the 1912 Hamerschlag machinery cupola four seconds ahead along our orbital chord. Out past Jupiter and Saturn, the prime-spaced harmonics along the spine grew cleaner rather than fainter: not a clamor, merely patient, like a theorem waiting for someone to test its symmetry.',
  },
  riemannian_signal: {
    id: 'riemannian_signal',
    artKey: 'riemannian_signal',
    artUrl: 'assets/art/riemannian_signal.jpg?v=25',
    dept: 'Porter 100 Auditorium · Field Journal II',
    title: 'Non-Periodic Prime Harmonics Along the Spine',
    author: 'Marginalia on the Porter Auditorium Lecture Slate',
    text: 'Before the 03:39 evacuation alarm, W3VC’s upper-attic receivers logged forty hours of clean phase lock along the 1420.405 MHz reference carrier. They are neither speech nor terrestrial concert pitch: prime-indexed sidebands (2 · 3 · 5 · 7 · 11 ⇄ 13) sit folded across the acoustic modes of Hornbostel’s masonry corridor so that the brass conduits hum in sympathy. Half the Alienists in the third-floor psychology bays swore the building was remembering Oakland; the engineers simply checked their clinometers.',
  },
  dietrich_alchemy: {
    id: 'dietrich_alchemy',
    artKey: 'dietrich_alchemy',
    artUrl: 'assets/art/dietrich_alchemy.jpg?v=25',
    dept: 'Level A Subterranean Spine · Field Journal III',
    title: 'Four Relays Beneath the Slope',
    author: 'Sub-Spine Acoustic & Engineering Log',
    text: 'To hold zero libration against Saturn’s ring-plane shear, the early Theosophists and acousticians wired four phosphor-bronze tuning-fork relays across Baker and Porter—Philosophy (D4), Statistics (F#4), Level A Engineering (A4), and Upper Archive History (D5)—monitored on Level A’s vibrating-reed trunk and summed through Sub-Rotunda Riser B33 into the second-floor rotunda. Only when all four forks sing in D-major unison does the meridian lens in Suite 219 damp flat and resolve its eastern sightline.',
  },
  orb_219_blueprint: {
    id: 'orb_219_blueprint',
    artKey: 'orb_219_blueprint',
    artUrl: 'assets/art/orb_219_blueprint.jpg?v=25',
    dept: 'Suite 219 Observatory · Field Journal IV',
    title: 'The Meridian Containment Rotunda',
    author: 'Archival Note — Dietrich Meridian & Optical Survey',
    text: 'Hornbostel and John A. Brashear framed the two-story brass armillary cage in Suite 219 where the west wing of Baker meets Porter, sighting straight down the +2.65° masonry chord through Mezzanine B50 to the Graduate Lounge end-window and out toward Saturn L4. Whether one calls it an optical interferometer or a conversation across sixty degrees of orbit, we left the corridor doors etched translucent glass so whoever walks these halls next can see its amber glow before stepping inside.',
  },
};

// =========================================================================
// 2. PROCEDURAL TEXTURES FOR CHALKBOARDS & WOVEN FLOOR RUGS
// =========================================================================
export function createSetpieceTextures() {
  // Load the 6 bespoke Nano Banana artworks!
  const loader = new THREE.TextureLoader();
  const artNames = [
    'miami_gaiasphere',
    'riemannian_signal',
    'dietrich_alchemy',
    'pittsburgh_miracle',
    'orb_219_blueprint',
    'alienist_mindmap',
    'grand_unified_station_slate',
  ];
  const artSet = new Set(artNames);
  const customArtCache = {};
  const customArt = new Proxy(customArtCache, {
    get(target, prop) {
      if (typeof prop !== 'string' || prop in target) return target[prop];
      if (!artSet.has(prop)) return undefined;
      const t = loader.load(`assets/art/${prop}.jpg?v=77`);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      target[prop] = t;
      return t;
    },
  });

  // Dusty green-black university chalkboard textures (3 distinct variants!)
  function makeChalkboard(variant) {
    const W = 640, H = 384;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');
    ctx.fillStyle = variant === 1 ? '#1e2c26' : '#202624';
    ctx.fillRect(0, 0, W, H);
    // Chalk dust clouds & eraser smudges
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = `rgba(230,238,228,${0.015 + Math.random() * 0.025})`;
      ctx.beginPath();
      ctx.arc(Math.random() * W, Math.random() * H, 18 + Math.random() * 52, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(242,242,232,0.82)';
    ctx.fillStyle = 'rgba(244,244,234,0.88)';
    ctx.lineWidth = 2;

    if (variant === 0) {
      // Riemann Zeta & Signal Analysis
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('ζ(s) = Σ n⁻ˢ = Π (1 − p⁻ˢ)⁻¹', 34, 58);
      ctx.font = '18px "Trebuchet MS", sans-serif';
      ctx.fillStyle = 'rgba(255,220,140,0.88)';
      ctx.fillText('CRITICAL LINE  Re(s) = 1/2   ·   SIGNAL INTERCEPT #409', 34, 96);
      // Draw a complex-plane wave interference spiral
      ctx.beginPath();
      for (let t = 0; t < 380; t++) {
        const x = 40 + t * 1.45;
        const y = 215 + Math.sin(t * 0.09) * 48 * Math.cos(t * 0.023) + Math.sin(t * 0.21) * 18;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      // Axis & zero ticks
      ctx.strokeStyle = 'rgba(235,235,225,0.45)';
      ctx.beginPath(); ctx.moveTo(34, 215); ctx.lineTo(600, 215); ctx.stroke();
      ctx.fillStyle = 'rgba(255,160,140,0.9)';
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillText('→ NON-PERIODIC!  CHECK SUITE 219 CONTAINMENT', 34, 344, W - 68);
    } else if (variant === 1) {
      // Orbital Epicycles & Baker-Porter Drift Vector
      ctx.font = '24px Georgia, serif';
      ctx.fillText('ORBITAL DRIFT · SATURN → OUTER BELT', 34, 52, W - 68);
      // Nested Keplerian ellipses
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.ellipse(196, 215, r * 36, r * 23, -0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,214,120,0.9)';
      ctx.beginPath(); ctx.arc(196, 215, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(240,242,235,0.88)';
      ctx.font = '18.5px Georgia, serif';
      ctx.fillText('T² / a³ = 4π² / GM', 368, 140, W - 396);
      ctx.fillText('Δv = +0.042 m/s', 368, 182, W - 396);
      ctx.fillText('Hull Grade: 1.8m E→W', 368, 224, W - 396);
      ctx.fillStyle = 'rgba(160,230,255,0.88)';
      ctx.fillText('Miami Gaiasphere: 14.2 AU', 368, 290, W - 396);
    } else {
      // Bayesian Probability & Harmonic Relays
      ctx.font = '26px Georgia, serif';
      ctx.fillText('P(H | E) = P(E | H) · P(H) / P(E)', 38, 60, W - 76);
      // Bell curve sketch
      ctx.beginPath();
      for (let i = 0; i <= 260; i++) {
        const u = (i - 130) / 42;
        const x = 60 + i * 1.9;
        const y = 270 - Math.exp(-0.5 * u * u) * 145;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(50, 272); ctx.lineTo(570, 272); ctx.stroke();
      ctx.fillStyle = 'rgba(255,222,138,0.88)';
      ctx.font = '19px "Trebuchet MS", sans-serif';
      ctx.fillText('4 HARMONIC RELAYS:  PHILOSOPHY · STATS · CEE · LEVEL A', 38, 336, W - 76);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  // Ornate woven Persian-style scholar's floor rug texture
  function makeRugTexture(primary, border, gold) {
    const c = makeCanvas(256, 384);
    const ctx = c.getContext('2d');
    ctx.fillStyle = primary;
    ctx.fillRect(0, 0, 256, 384);
    ctx.strokeStyle = border;
    ctx.lineWidth = 22;
    ctx.strokeRect(18, 18, 220, 348);
    ctx.strokeStyle = gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, 192, 320);
    ctx.strokeRect(42, 42, 172, 300);
    // Central geometric medallion
    ctx.fillStyle = border;
    ctx.beginPath();
    ctx.moveTo(128, 118); ctx.lineTo(186, 192); ctx.lineTo(128, 266); ctx.lineTo(70, 192); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = gold;
    ctx.beginPath(); ctx.arc(128, 192, 16, 0, Math.PI * 2); ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const persianRug = loader.load('assets/textures/persian_rug.jpg?v=25');
  persianRug.colorSpace = THREE.SRGBColorSpace;
  persianRug.anisotropy = 4;

  return {
    customArt,
    chalkboards: [makeChalkboard(0), makeChalkboard(1), makeChalkboard(2)],
    rugs: [
      persianRug,
      makeRugTexture('#6e2426', '#21334a', '#cfa455'),
      makeRugTexture('#24384e', '#692a22', '#d4ae62'),
      makeRugTexture('#2b4232', '#5b341e', '#c9a154'),
    ],
  };
}

// =========================================================================
// 3. CAD-DETAILED PARAMETRIC SET-PIECE BUILDERS
// =========================================================================
export class SetpieceBuilder {
  constructor(mats, setTex) {
    this.mats = mats;
    this.setTex = setTex;
    this.collabStore = null;
    this.activeFloorId = '1';
    this.sharedBoards = new Map();
    this.sharedBoardMeta = new Map();
    this._dirtyBoards = new Set();
    this._boardTimers = new Map();
    this._boardLastDrawAt = new Map();
    this._sharedOakMat = new THREE.MeshStandardMaterial({
      color: '#b87634',
      roughness: 0.48,
      metalness: 0.05,
    });
    this._sharedScrewMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.26,
      metalness: 0.84,
    });
    this._sharedFeltMat = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.95 });
    this._sharedChalkStickMats = CHALK_PALETTE.slice(0, 5).map(
      (p) => new THREE.MeshStandardMaterial({ color: p.hex, roughness: 0.89 })
    );
    this._sharedManilaMat = new THREE.MeshStandardMaterial({ color: '#d8be86', roughness: 0.88, side: THREE.DoubleSide });
    this._sharedBlueprintTubeMat = new THREE.MeshStandardMaterial({ color: '#25456b', roughness: 0.78 });
    this._sharedWireMeshMat = new THREE.MeshStandardMaterial({
      color: '#525862',
      roughness: 0.52,
      metalness: 0.68,
      wireframe: true,
    });
    this._chalkDustMat = this._createChalkDustMat();
    this._chalkStickGeo = new THREE.CylinderGeometry(0.0062, 0.0062, 0.078, 7);
    this._chalkStubGeo = new THREE.CylinderGeometry(0.0062, 0.0058, 0.041, 7);
    this._crumpledPaperGeo = new THREE.IcosahedronGeometry(0.040, 0);
    this._sheetGeo = new THREE.PlaneGeometry(0.23, 0.30);
    this._wireBasketGeo = new THREE.CylinderGeometry(0.145, 0.105, 0.29, 10, 2, true);
    this._blueprintTubeGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.72, 10);

    const artMatCache = {};
    this.artMats = new Proxy(artMatCache, {
      get(target, prop) {
        if (typeof prop !== 'string' || prop in target) return target[prop];
        const tex = setTex.customArt[prop];
        if (!tex) return undefined;
        const m = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.62,
          metalness: 0.04,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        target[prop] = m;
        return m;
      },
    });
    this.chalkMats = setTex.chalkboards.map(
      (tex) => new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.90,
        metalness: 0.02,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    this.rugMats = setTex.rugs.map(
      (tex) => new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.94,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );

    // Reusable LatheGeometry CAD profiles!
    // Turned brass Foucault bob / Baroque chalice profile
    const bobPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.11, 0.05),
      new THREE.Vector2(0.22, 0.16),
      new THREE.Vector2(0.24, 0.28),
      new THREE.Vector2(0.16, 0.42),
      new THREE.Vector2(0.05, 0.50),
      new THREE.Vector2(0.0, 0.52),
    ];
    this.bobLatheGeo = new THREE.LatheGeometry(bobPts, 20);

    // Blown-glass alchemical Florence flask profile
    const flaskPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.16, 0.02),
      new THREE.Vector2(0.22, 0.12),
      new THREE.Vector2(0.20, 0.24),
      new THREE.Vector2(0.07, 0.34),
      new THREE.Vector2(0.06, 0.50),
      new THREE.Vector2(0.08, 0.54),
    ];
    this.flaskLatheGeo = new THREE.LatheGeometry(flaskPts, 18);

    // Extruded brass tuning fork profile!
    const tfShape = new THREE.Shape();
    tfShape.moveTo(-0.04, 0); tfShape.lineTo(0.04, 0);
    tfShape.lineTo(0.04, 0.42); tfShape.lineTo(0.22, 0.52);
    tfShape.lineTo(0.22, 1.48); tfShape.lineTo(0.14, 1.48);
    tfShape.lineTo(0.14, 0.58); tfShape.lineTo(-0.14, 0.58);
    tfShape.lineTo(-0.14, 1.48); tfShape.lineTo(-0.22, 1.48);
    tfShape.lineTo(-0.22, 0.52); tfShape.lineTo(-0.04, 0.42);
    tfShape.closePath();
    this.tuningForkGeo = new THREE.ExtrudeGeometry(tfShape, { depth: 0.06, bevelEnabled: false });
    this.tuningForkGeo.translate(0, 0, -0.03);
    this.activeRelayIds = null;
  }

  _createChalkDustMat() {
    const W = 256;
    const c = makeCanvas(W, W);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, W, W);

    // Soft multi-layered powdery chalk smudge cloud
    const puffs = [
      [128, 128, 96, 'rgba(248, 250, 252, 0.34)'],
      [96, 118, 66, 'rgba(253, 230, 138, 0.22)'],
      [158, 138, 62, 'rgba(186, 230, 253, 0.20)'],
      [122, 152, 54, 'rgba(253, 164, 175, 0.16)'],
    ];
    for (const [cx, cy, rad, col] of puffs) {
      const grd = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      grd.addColorStop(0, col);
      grd.addColorStop(0.55, col.replace(/[\d.]+\)$/, '0.11)'));
      grd.addColorStop(1, 'rgba(248, 250, 252, 0)');
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chalky boot/sweep streaks & fine powder specks
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.24)';
    for (let i = 0; i < 9; i++) {
      const y0 = 76 + i * 13;
      ctx.lineWidth = 1.5 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(46 + (i * 17) % 36, y0);
      ctx.quadraticCurveTo(128, y0 + ((i % 2 ? 1 : -1) * 12), 206 - (i * 13) % 34, y0 + 5);
      ctx.stroke();
    }
    for (let i = 0; i < 48; i++) {
      const ang = (i * 2.39996);
      const r = 10 + ((i * 19) % 82);
      const px = 128 + Math.cos(ang) * r;
      const py = 128 + Math.sin(ang) * r * 0.82;
      ctx.fillStyle = i % 5 === 0 ? 'rgba(253, 224, 71, 0.48)' : (i % 7 === 0 ? 'rgba(125, 211, 252, 0.45)' : 'rgba(248, 250, 252, 0.52)');
      ctx.beginPath();
      ctx.arc(px, py, 1.2 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
  }

  /**
   * Reusable spilled-chalk & powdery chalk-dust cluster on the floor:
   * optional tipped wooden chalk-gross box, dropped felt eraser, powdery smudge decal,
   * and 10–16 whole & snapped colored chalk sticks fanned across the floor.
   */
  addSpilledChalkCluster(parentGroup, lx, ly, lz, randOrSeed = 17, opts = {}) {
    let s = typeof randOrSeed === 'number' ? (Math.abs(Math.floor(randOrSeed)) || 17) : 0;
    const rng = typeof randOrSeed === 'function'
      ? randOrSeed
      : () => {
          s = (s * 1664525 + 1013904223) >>> 0;
          return s / 4294967296;
        };

    const spread = opts.spread || 0.34;
    const stickCount = opts.count || (11 + Math.floor(rng() * 6));
    const withBox = opts.withBox !== false;
    const withEraser = opts.withEraser !== false;

    const cg = new THREE.Group();
    cg.position.set(lx, ly, lz);

    // 1. Powdery chalk-dust floor smudge (elevated +22mm with polygonOffset so zero Z-fighting on any slab)
    const dustSz = spread * 2.35;
    const dust = new THREE.Mesh(new THREE.PlaneGeometry(dustSz, dustSz * 0.82), this._chalkDustMat);
    dust.rotation.x = -Math.PI * 0.5;
    dust.rotation.z = rng() * Math.PI * 2;
    dust.position.y = 0.022;
    cg.add(dust);

    // 2. Tipped-over dovetailed wooden gross-of-chalk box with open sliding lid
    const spillYaw = rng() * Math.PI * 2;
    if (withBox) {
      const boxG = new THREE.Group();
      boxG.position.set(-Math.cos(spillYaw) * (spread * 0.36), 0.044, -Math.sin(spillYaw) * (spread * 0.36));
      boxG.rotation.y = spillYaw;
      boxG.rotation.z = 0.14;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.068, 0.115), this.mats.crateWood || this._sharedOakMat);
      boxG.add(body);
      const cav = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.052, 0.095), this.mats.darkIron);
      cav.position.set(0.016, 0.011, 0);
      boxG.add(cav);
      const slideLid = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.010, 0.105), this._sharedOakMat);
      slideLid.position.set(-0.085, -0.026, 0.045);
      slideLid.rotation.set(0.12, 0.32, -0.22);
      boxG.add(slideLid);
      cg.add(boxG);
    }

    // 3. Dropped felt-and-oak chalkboard eraser lying askew in the chalk dust
    if (withEraser) {
      const erYaw = spillYaw + 1.35 + (rng() - 0.5) * 0.6;
      const erDist = spread * (0.28 + rng() * 0.32);
      const erG = new THREE.Group();
      erG.position.set(Math.cos(erYaw) * erDist, 0.028, Math.sin(erYaw) * erDist);
      erG.rotation.y = erYaw * 1.7;
      erG.rotation.z = rng() > 0.45 ? Math.PI : 0.08;
      const erBack = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.018, 0.048), this._sharedOakMat);
      erBack.position.y = 0.009;
      const erFelt = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.022, 0.048), this._sharedFeltMat);
      erFelt.position.y = -0.009;
      erG.add(erBack, erFelt);
      cg.add(erG);
    }

    // 4. Whole & snapped colored chalk sticks fanned out across the floor
    const mats = this._sharedChalkStickMats;
    for (let i = 0; i < stickCount; i++) {
      const ang = spillYaw + (rng() - 0.5) * 2.35;
      const dist = 0.05 + rng() * spread;
      const isStub = i % 3 !== 0;
      const mat = i % 3 === 0 ? mats[0] : mats[i % mats.length];
      const stick = new THREE.Mesh(isStub ? this._chalkStubGeo : this._chalkStickGeo, mat);
      stick.rotation.z = Math.PI * 0.5;
      stick.rotation.y = ang + (rng() - 0.5) * 1.4;
      stick.position.set(
        Math.cos(ang) * dist,
        0.017 + (i % 4) * 0.0012,
        Math.sin(ang) * dist
      );
      cg.add(stick);
    }

    parentGroup.add(cg);
    return cg;
  }

  attachCollabStore(collabStore) {
    this.collabStore = collabStore;
    if (!collabStore) return;
    collabStore.onBoardChange((boardId) => {
      this.scheduleRefreshSharedBoard(boardId);
    });
  }

  setActiveFloor(floorId) {
    this.activeFloorId = floorId;
    // Lazily flush any chalkboards on this floor that received remote strokes while we were on another floor!
    for (const boardId of Array.from(this._dirtyBoards)) {
      const rec = this.sharedBoards.get(boardId);
      if (!rec) {
        this._dirtyBoards.delete(boardId);
        continue;
      }
      if (rec.meta && rec.meta.floorId === floorId) {
        this._dirtyBoards.delete(boardId);
        this.refreshSharedBoard(boardId);
      }
    }
  }

  scheduleRefreshSharedBoard(boardId) {
    const rec = this.sharedBoards.get(boardId);
    if (!rec || !rec.ctx) return;
    // Defer 1024x576 canvas replay & 2.3 MB GPU texture upload for boards on non-active floors!
    if (rec.meta && this.activeFloorId && rec.meta.floorId !== this.activeFloorId) {
      this._dirtyBoards.add(boardId);
      return;
    }
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const last = this._boardLastDrawAt.get(boardId) || 0;
    const minIntervalMs = 140;
    const elapsed = now - last;
    if (elapsed >= minIntervalMs && !this._boardTimers.has(boardId)) {
      this.refreshSharedBoard(boardId);
      return;
    }
    if (this._boardTimers.has(boardId)) return;
    const wait = Math.max(16, minIntervalMs - elapsed);
    const tid = setTimeout(() => {
      this._boardTimers.delete(boardId);
      if (rec.meta && this.activeFloorId && rec.meta.floorId !== this.activeFloorId) {
        this._dirtyBoards.add(boardId);
        return;
      }
      this.refreshSharedBoard(boardId);
    }, wait);
    this._boardTimers.set(boardId, tid);
  }

  getSharedBoardMeta(boardId) {
    return this.sharedBoardMeta.get(boardId) || null;
  }

  refreshSharedBoard(boardId) {
    const rec = this.sharedBoards.get(boardId);
    if (!rec || !rec.ctx) return;
    this._dirtyBoards.delete(boardId);
    const prevTid = this._boardTimers.get(boardId);
    if (prevTid) {
      clearTimeout(prevTid);
      this._boardTimers.delete(boardId);
    }
    this._boardLastDrawAt.set(boardId, typeof performance !== 'undefined' ? performance.now() : Date.now());
    const ops = this.collabStore ? this.collabStore.getBoardOps(boardId) : [];
    renderSharedChalkboardCanvas(rec.ctx, rec.W, rec.H, rec.meta, ops, null);
    rec.tex.needsUpdate = true;
  }

  buildSharedClassroomChalkboard(x, y, z, yaw, clearSpanLen, floorId, room, group, interactables, freestanding = false) {
    const boardId = `${floorId}:${room.id}`;
    const rawDept = String(room.dept || '').trim();
    const deptLabel = (!rawDept || rawDept === 'Classroom' || /enrollment/i.test(rawDept))
      ? (room.spaceType === 'auditorium' ? 'Lecture Auditorium' : 'University Classroom')
      : rawDept;
    const meta = {
      boardId,
      floorId,
      roomId: room.id,
      deptLabel,
      spaceType: room.spaceType,
    };
    this.sharedBoardMeta.set(boardId, meta);

    let rec = this.sharedBoards.get(boardId);
    if (!rec) {
      const isSafari =
        typeof navigator !== 'undefined' &&
        /safari/i.test(navigator.userAgent || '') &&
        !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
      const lowMem =
        typeof window !== 'undefined' &&
        (isSafari ||
          (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
          Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520);
      const W = lowMem ? ((typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ? 512 : 768) : 1024;
      const H = lowMem ? ((typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ? 288 : 432) : 576;
      const canvas = makeCanvas(W, H);
      const ctx = canvas.getContext('2d');
      const ops = this.collabStore ? this.collabStore.getBoardOps(boardId) : [];
      renderSharedChalkboardCanvas(ctx, W, H, meta, ops, null);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      rec = { canvas, ctx, tex, W, H, meta };
      this.sharedBoards.set(boardId, rec);
    }

    const slateMat = new THREE.MeshStandardMaterial({
      map: rec.tex,
      emissive: '#ffffff',
      emissiveMap: rec.tex,
      emissiveIntensity: 0.16,
      roughness: 0.86,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const isAud = room.spaceType === 'auditorium' || (room.areaSqFt || 0) >= 1100;
    const maxW = isAud ? 3.52 : 2.72;
    const slateW = freestanding ? 2.08 : Math.min(maxW, Math.max(1.56, clearSpanLen - 0.36));
    const slateH = slateW * 0.5625;
    const centerY = freestanding ? 1.62 : (isAud ? 1.88 : 1.76);
    const border = 0.062;
    const outerW = slateW + border * 2;
    const outerH = slateH + border * 2;
    const oakMat = this._sharedOakMat;

    if (freestanding) {
      for (const sx of [-slateW * 0.46, slateW * 0.46]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, centerY + slateH * 0.5 + 0.14, 0.075), oakMat);
        leg.position.set(sx, (centerY + slateH * 0.5 + 0.14) * 0.5, 0);
        g.add(leg);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.68), oakMat);
        foot.position.set(sx, 0.03, 0);
        g.add(foot);
      }
    }

    // Anti-flicker offsets: backing inset inside frame rails at +16mm, slate at +32mm, frame rails centered at +28mm
    const backing = new THREE.Mesh(new THREE.BoxGeometry(slateW - 0.01, slateH - 0.01, 0.016), this.mats.darkIron);
    backing.position.set(0, centerY, 0.016);
    g.add(backing);

    const slate = new THREE.Mesh(new THREE.PlaneGeometry(slateW, slateH), slateMat);
    slate.position.set(0, centerY, 0.032);
    g.add(slate);

    if (freestanding) {
      const backSlate = new THREE.Mesh(new THREE.PlaneGeometry(slateW, slateH), slateMat);
      backSlate.position.set(0, centerY, 0.002);
      backSlate.rotation.y = Math.PI;
      g.add(backSlate);
    }

    const topRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, border, 0.042), oakMat);
    topRail.position.set(0, centerY + slateH * 0.5 + border * 0.5, 0.026);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, border, 0.042), oakMat);
    botRail.position.set(0, centerY - slateH * 0.5 - border * 0.5, 0.026);
    const leftStile = new THREE.Mesh(new THREE.BoxGeometry(border, slateH, 0.042), oakMat);
    leftStile.position.set(-slateW * 0.5 - border * 0.5, centerY, 0.026);
    const rightStile = new THREE.Mesh(new THREE.BoxGeometry(border, slateH, 0.042), oakMat);
    rightStile.position.set(slateW * 0.5 + border * 0.5, centerY, 0.026);
    g.add(topRail, botRail, leftStile, rightStile);

    for (const [sx, sy] of [
      [-outerW * 0.5 + 0.030, centerY + outerH * 0.5 - 0.10],
      [-outerW * 0.5 + 0.030, centerY - outerH * 0.5 + 0.12],
      [outerW * 0.5 - 0.030, centerY + outerH * 0.5 - 0.10],
      [outerW * 0.5 - 0.030, centerY - outerH * 0.5 + 0.12],
    ]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), this._sharedScrewMat);
      scr.rotation.x = Math.PI * 0.5;
      scr.position.set(sx, sy, 0.049);
      g.add(scr);
    }

    // Chalk tray + felt eraser + 5 colored chalk sticks
    const trayY = centerY - slateH * 0.5 - border - 0.010;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.06, 0.022, 0.098), oakMat);
    tray.position.set(0, trayY, 0.066);
    const trayLip = new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.06, 0.032, 0.015), oakMat);
    trayLip.position.set(0, trayY + 0.007, 0.110);
    g.add(tray, trayLip);

    const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.036, 0.048), this._sharedFeltMat);
    eraser.position.set(-Math.min(0.58, slateW * 0.28), trayY + 0.029, 0.072);
    g.add(eraser);

    for (let c = 0; c < this._sharedChalkStickMats.length; c++) {
      const st = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0055, 0.0055, 0.076, 8),
        this._sharedChalkStickMats[c]
      );
      st.rotation.z = Math.PI * 0.5;
      st.rotation.y = (c - 2) * 0.06;
      st.position.set(0.14 + c * 0.095, trayY + 0.017, 0.078 + (c % 2) * 0.008);
      g.add(st);
    }

    // Spilled chalk sticks, chalk-dust smudge, and dropped eraser/chalk box on the floor beneath the tray!
    let rHash = 2166136261;
    for (let k = 0; k < boardId.length; k++) {
      rHash = Math.imul(rHash ^ boardId.charCodeAt(k), 16777619) >>> 0;
    }
    if (rHash % 5 !== 0) {
      const offX = (((rHash >>> 4) % 100) / 100 - 0.5) * Math.max(0.45, slateW * 0.52);
      this.addSpilledChalkCluster(g, offX, 0, 0.34 + ((rHash % 7) * 0.022), rHash, {
        spread: isAud ? 0.44 : 0.32,
        count: isAud ? 16 : 12,
        withBox: (rHash % 3) === 0,
        withEraser: (rHash % 2) === 0,
      });
    }

    const inx = Math.sin(yaw);
    const inz = Math.cos(yaw);
    const isFoyerBoard = boardId === '1:176';
    interactables.push({
      x: x + inx * 0.22,
      y: y + centerY,
      z: z + inz * 0.22,
      radius: isFoyerBoard ? 2.95 : 2.75,
      inspectObj: g,
      boardId,
      label: isFoyerBoard
        ? "Write on Travelers' Foyer Chalkboard (Live Shared Slate)"
        : `Write on Chalkboard · Room ${room.id}`,
      getLabel: isFoyerBoard
        ? (game) => {
            const n = game?.collab?.getBoardOps?.(boardId)?.length || 0;
            return n > 0
              ? `Write on Travelers' Foyer Chalkboard (${n} live chalk mark${n === 1 ? '' : 's'})`
              : "Write on Travelers' Foyer Chalkboard (Live Shared Slate)";
          }
        : null,
      action: (sound, game) => {
        sound?.playClockTick();
        if (game && game.openChalkboardModal) {
          game.openChalkboardModal(boardId);
        }
        return '';
      },
    });

    group.add(g);
    return { halfSpan: outerW * 0.5 + 0.16 };
  }

  // A. GIANT FOUCAULT PENDULUM RIG (LatheGeometry brass bob + arched tripod!)
  buildFoucaultPendulum(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Inlaid brass compass rose floor ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.04, 8, 32), this.mats.brass);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    g.add(ring);

    // 12 tiny brass knock-down pegs around the compass perimeter
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.18, 6), this.mats.copper);
      peg.position.set(Math.cos(a) * 0.85, 0.09, Math.sin(a) * 0.85);
      g.add(peg);
    }

    // 3 arched CAD spline brass tripod legs rising to a 3.3m apex!
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.96, 0.04, Math.sin(a) * 0.96),
        new THREE.Vector3(Math.cos(a) * 0.68, 1.9, Math.sin(a) * 0.68),
        new THREE.Vector3(0, 3.25, 0),
      ]);
      const leg = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.036, 8, false), this.mats.brass);
      g.add(leg);
    }

    // Swinging Foucault pendulum wire + turned brass bob
    const swingPivot = new THREE.Group();
    swingPivot.position.y = 3.22;
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.65, 6), this.mats.darkIron);
    wire.position.y = -1.325;
    const bob = new THREE.Mesh(this.bobLatheGeo, this.mats.brass);
    bob.position.y = -2.85;
    swingPivot.add(wire, bob);
    g.add(swingPivot);

    let amp = 0.24;
    let precess = 0;
    animators.push((t, dt) => {
      precess += dt * 0.06;
      swingPivot.rotation.y = precess;
      swingPivot.rotation.z = Math.sin(t * 1.45 + x) * amp;
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 2.8,
      label: 'Nudge Foucault Pendulum',
      action: (sound) => {
        amp = amp > 0.32 ? 0.22 : 0.38;
        sound.playLiftBell();
        return 'The turned-brass pendulum precesses across the compass ring.';
      },
    });
    group.add(g);
  }

  // B. BRASS PIPE ORGAN / HARMONIC RESONANCE CONSOLE
  buildPipeOrganConsole(x, y, z, yaw, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.15, 0.72), this.mats.mahogany);
    consoleBox.position.y = 0.575;
    g.add(consoleBox);

    // Ivory & ebony keyboard manual
    const keys = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.24), this.mats.parchment);
    keys.position.set(0, 1.02, 0.38);
    g.add(keys);

    // 13 graduated gleaming copper & brass organ pipes rising in a symmetrical V-arch!
    const pipes = [];
    for (let i = 0; i < 13; i++) {
      const dist = Math.abs(i - 6);
      const h = 1.05 + (6 - dist) * 0.26;
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.044, h, 10),
        i % 2 === 0 ? this.mats.brass : this.mats.copper
      );
      pipe.position.set((i - 6) * 0.125, 1.15 + h * 0.5, -0.14);
      g.add(pipe);
      pipes.push({ pipe, baseY: 1.15 + h * 0.5, idx: i });
    }

    let chordIdx = 0;
    let ringTimer = 0;
    animators.push((t, dt) => {
      if (ringTimer > 0) {
        ringTimer -= dt;
        pipes.forEach((p) => {
          p.pipe.position.y = p.baseY + Math.sin(t * 28 + p.idx) * 0.015 * ringTimer;
        });
      }
    });

    soundBeacons.push({ x, z, kind: 'organ', radius: 26, active: true });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.8,
      label: 'Play Pipe Organ Console',
      action: (sound) => {
        sound.playOrganChord(chordIdx++);
        ringTimer = 1.5;
        return 'Warm brass organ harmonics resonate down the hall.';
      },
    });
    group.add(g);
  }

  // C. SINUOUS MULTI-FLASK ALCHEMICAL DISTILLATION BENCH (CatmullRomCurve3 + LatheGeometry!)
  buildSinuousAlchemicalBench(x, y, z, yaw, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.88, 0.84), this.mats.mahogany);
    bench.position.y = 0.44;
    g.add(bench);

    // Three LatheGeometry blown-glass flasks glowing emerald, amber, and cyan
    const fMats = [this.mats.emeraldFlask, this.mats.amberFlask, this.mats.leydenGlass];
    const flasks = [];
    for (let i = -1; i <= 1; i++) {
      const fl = new THREE.Mesh(this.flaskLatheGeo, fMats[i + 1]);
      fl.position.set(i * 0.62, 0.88, 0);
      g.add(fl);
      flasks.push(fl);
    }

    // Helical sinuous copper & glass distillation coil arching gracefully between all 3 flasks!
    const coilPts = [];
    for (let i = 0; i <= 24; i++) {
      const u = i / 24;
      const cx = -0.62 + u * 1.24;
      const cy = 1.42 + Math.sin(u * Math.PI) * 0.56 + Math.sin(u * Math.PI * 6) * 0.09;
      const cz = Math.cos(u * Math.PI * 6) * 0.14;
      coilPts.push(new THREE.Vector3(cx, cy, cz));
    }
    const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 42, 0.024, 8, false);
    g.add(new THREE.Mesh(coilGeo, this.mats.copper));

    let boil = 1;
    animators.push((t) => {
      flasks.forEach((fl, idx) => {
        fl.scale.setScalar(0.97 + 0.04 * Math.sin(t * 3.1 * boil + idx * 1.9));
      });
    });

    soundBeacons.push({ x, z, kind: 'harmonica', radius: 22, active: true });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.7,
      label: 'Adjust Alchemical Coil Bench',
      action: (sound) => {
        boil = boil === 1 ? 2.6 : 1;
        sound.playSteamHiss(0.11);
        sound.playTuningFork(528);
        return 'Luminescent vapor pulses through the helical glass condenser.';
      },
    });
    group.add(g);
  }

  // D. PNEUMATIC TUBE DISPATCH TERMINAL (Curved ceiling brass conduits!)
  buildPneumaticDispatchTerminal(x, y, z, yaw, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.05, 0.68), this.mats.oak);
    cab.position.y = 0.525;
    g.add(cab);

    // 3 curved brass pneumatic tubes swooping gracefully up into the ceiling!
    const capsules = [];
    for (let i = -1; i <= 1; i++) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(i * 0.28, 1.05, 0),
        new THREE.Vector3(i * 0.34, 2.25, -0.12),
        new THREE.Vector3(i * 0.26, 3.85, -0.32),
      ]);
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.068, 10, false), i === 0 ? this.mats.glassTube : this.mats.brass);
      g.add(tube);
      if (i === 0) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 8), this.mats.plasmaAmber);
        cap.position.set(0, 1.5, -0.05);
        g.add(cap);
        capsules.push({ cap, curve, t: 0.1 });
      }
    }

    let launching = false;
    animators.push((t, dt) => {
      for (const c of capsules) {
        if (launching) {
          c.t += dt * 0.85;
          if (c.t > 1) { c.t = 0.05; launching = false; }
        } else {
          c.t = 0.08 + Math.sin(t * 2.0) * 0.02;
        }
        c.cap.position.copy(c.curve.getPoint(Math.min(1, Math.max(0, c.t))));
      }
    });

    soundBeacons.push({ x, z, kind: 'hydraulic', radius: 22, active: true });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Dispatch Pneumatic Capsule',
      action: (sound) => {
        launching = true;
        sound.playDoorSlide();
        sound.playSteamHiss(0.12);
        return 'Brass message canister shot upward into the pneumatic manifold.';
      },
    });
    group.add(g);
  }

  // E. STATION HARMONIC TUNING-FORK RELAY (4 across Baker–Porter!)
  buildHarmonicTuningForkRig(x, y, z, relayId, freq, relayName, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.72, 12), this.mats.limestone);
    plinth.position.y = 0.36;
    g.add(plinth);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.045, 8, 24), this.mats.brass);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.73;
    g.add(rim);

    // 4 extruded brass tuning forks standing symmetrically around a central crystal
    const forks = [];
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const fork = new THREE.Mesh(this.tuningForkGeo, this.mats.brass);
      fork.position.set(Math.cos(a) * 0.44, 0.72, Math.sin(a) * 0.44);
      fork.rotation.y = -a;
      g.add(fork);
      forks.push(fork);
    }

    const coreMat = new THREE.MeshBasicMaterial({ color: '#6b7e8c' });
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), coreMat);
    crystal.position.y = 1.65;
    g.add(crystal);

    let active = Boolean(this.activeRelayIds && this.activeRelayIds.has(relayId));
    if (active) coreMat.color.set('#7bf2ff');
    const beacon = { x, z, kind: 'harmonica', radius: 30, active };
    soundBeacons.push(beacon);

    animators.push((t, dt) => {
      const nowActive = this.activeRelayIds ? Boolean(this.activeRelayIds.has(relayId)) : active;
      if (nowActive !== active) {
        active = nowActive;
        beacon.active = nowActive;
        coreMat.color.set(nowActive ? '#7bf2ff' : '#6b7e8c');
        if (!nowActive) {
          forks.forEach((f) => { f.scale.x = 1; });
        }
      }
      crystal.rotation.y += dt * (active ? 2.4 : 0.45);
      crystal.position.y = 1.65 + Math.sin(t * (active ? 3.5 : 1.2)) * 0.06;
      if (active) {
        forks.forEach((f, idx) => {
          f.scale.x = 1 + Math.sin(t * 36 + idx) * 0.04;
        });
      }
    });

    interactables.push({
      x, y: y + 1.5, z, radius: 3.1,
      label: `Strike Harmonic Relay (${relayName})`,
      action: (sound, game) => {
        active = true;
        beacon.active = true;
        coreMat.color.set('#7bf2ff');
        sound.playTuningFork(freq);
        if (game && game.activateHarmonicRelay) {
          const count = game.activateHarmonicRelay(relayId);
          if (count === 4) {
            sound.playDiscoveryMotif();
            return 'All 4 Station Harmonic Relays aligned! Suite 219 has shifted into resonance.';
          }
          return `${relayName} humming in tune (${count}/4 station relays active).`;
        }
        return `${relayName} resonates cleanly.`;
      },
    });
    group.add(g);
  }

  // F. DUSTY CHALKBOARD EASEL (Riemann zeta, Keplerian orbits, Bayes' theorem!)
  buildChalkboardEasel(x, y, z, yaw, variant, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (const sx of [-0.95, 0.95]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.25, 0.08), this.mats.oak);
      leg.position.set(sx, 1.125, 0);
      g.add(leg);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.32, 0.08), this.mats.oak);
    frame.position.y = 1.56;
    g.add(frame);

    const mat = this.chalkMats[variant % this.chalkMats.length];
    const front = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.18), mat);
    front.position.set(0, 1.56, 0.049);
    g.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.18), mat);
    back.position.set(0, 1.56, -0.049);
    back.rotation.y = Math.PI;
    g.add(back);

    // Spilled chalk & powdery dust smudge beneath the easel legs
    const cSeed = Math.floor(Math.abs(x * 73 + z * 137)) + variant * 19 + 5;
    this.addSpilledChalkCluster(g, (variant % 2 ? 0.28 : -0.26), 0, 0.26, cSeed, {
      spread: 0.30,
      count: 11,
      withBox: variant % 2 === 0,
      withEraser: true,
    });

    interactables.push({
      x, y: y + 1.5, z, radius: 2.8,
      label: 'Inspect Chalkboard Equations',
      action: (sound) => {
        sound.playClockTick();
        const notes = [
          'Chalk margin note: "Riemannian bursts peak along Re(s)=1/2 — check Suite 219."',
          'Chalk margin note: "Station drifting outward past Saturn; Miami Gaiasphere at 14.2 AU."',
          'Chalk margin note: "Four brass tuning-fork relays stabilize the upper rotunda."',
        ];
        return notes[variant % notes.length];
      },
    });
    group.add(g);
  }

  // F2. WALL-MOUNTED "GRAND UNIFIED STATION" CLASSROOM SLATE BLACKBOARD (Room 255A)
  buildGrandUnifiedBlackboard(x, y, z, yaw, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const slateW = 3.04;
    const slateH = 1.90;
    const centerY = 1.93;
    const border = 0.072;
    const outerW = slateW + border * 2;
    const outerH = slateH + border * 2;

    const honeyOakMat = new THREE.MeshStandardMaterial({
      color: '#c98438',
      roughness: 0.46,
      metalness: 0.05,
    });
    const screwMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.25,
      metalness: 0.85,
    });
    const slateTex = this.setTex.customArt.grand_unified_station_slate;
    const slateMat = new THREE.MeshStandardMaterial({
      map: slateTex,
      emissive: '#ffffff',
      emissiveMap: slateTex,
      emissiveIntensity: 0.14,
      roughness: 0.84,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    // Backing board + rectified high-resolution hand-chalked slate surface (+20 mm proud + polygonOffset)
    const backing = new THREE.Mesh(new THREE.BoxGeometry(slateW + 0.04, slateH + 0.04, 0.018), this.mats.darkIron);
    backing.position.set(0, centerY, 0.010);
    g.add(backing);

    const slate = new THREE.Mesh(new THREE.PlaneGeometry(slateW, slateH), slateMat);
    slate.position.set(0, centerY, 0.039);
    g.add(slate);

    // 4-sided mitered golden honey-oak frame + corner wall-mounting screw heads
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, border, 0.056), honeyOakMat);
    topRail.position.set(0, centerY + slateH * 0.5 + border * 0.5, 0.028);
    const botRail = new THREE.Mesh(new THREE.BoxGeometry(outerW, border, 0.056), honeyOakMat);
    botRail.position.set(0, centerY - slateH * 0.5 - border * 0.5, 0.028);
    const leftStile = new THREE.Mesh(new THREE.BoxGeometry(border, slateH, 0.056), honeyOakMat);
    leftStile.position.set(-slateW * 0.5 - border * 0.5, centerY, 0.028);
    const rightStile = new THREE.Mesh(new THREE.BoxGeometry(border, slateH, 0.056), honeyOakMat);
    rightStile.position.set(slateW * 0.5 + border * 0.5, centerY, 0.028);
    g.add(topRail, botRail, leftStile, rightStile);

    for (const [sx, sy] of [
      [-outerW * 0.5 + 0.034, centerY + outerH * 0.5 - 0.11],
      [-outerW * 0.5 + 0.034, centerY - outerH * 0.5 + 0.14],
      [outerW * 0.5 - 0.034, centerY + outerH * 0.5 - 0.11],
      [outerW * 0.5 - 0.034, centerY - outerH * 0.5 + 0.14],
    ]) {
      const scr = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.008, 10), screwMat);
      scr.rotation.x = Math.PI * 0.5;
      scr.position.set(sx, sy, 0.058);
      g.add(scr);
    }

    // Protruding honey-oak chalk tray & front lip
    const trayY = centerY - slateH * 0.5 - border - 0.012;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.08, 0.024, 0.105), honeyOakMat);
    tray.position.set(0, trayY, 0.062);
    const trayLip = new THREE.Mesh(new THREE.BoxGeometry(outerW - 0.08, 0.034, 0.016), honeyOakMat);
    trayLip.position.set(0, trayY + 0.008, 0.108);
    g.add(tray, trayLip);

    // Charcoal-felt blackboard eraser + white & cobalt-blue chalk sticks (matching the photo!)
    const feltMat = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.95 });
    const whiteChalkMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.90 });
    const blueChalkMat = new THREE.MeshStandardMaterial({ color: '#3b82f6', roughness: 0.88 });
    const buffChalkMat = new THREE.MeshStandardMaterial({ color: '#f3d9b1', roughness: 0.90 });

    const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.038, 0.052), feltMat);
    eraser.position.set(-0.68, trayY + 0.031, 0.068);
    g.add(eraser);

    const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.048, 8), whiteChalkMat);
    stub.rotation.z = Math.PI * 0.5;
    stub.rotation.y = -0.08;
    stub.position.set(-0.46, trayY + 0.018, 0.078);
    g.add(stub);

    const stick1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.082, 8), buffChalkMat);
    stick1.rotation.z = Math.PI * 0.5;
    stick1.position.set(0.37, trayY + 0.018, 0.076);
    const stick2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.082, 8), whiteChalkMat);
    stick2.rotation.z = Math.PI * 0.5;
    stick2.position.set(0.45, trayY + 0.018, 0.078);
    const blueStick = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.078, 8), blueChalkMat);
    blueStick.rotation.z = Math.PI * 0.5;
    blueStick.position.set(0.42, trayY + 0.029, 0.077);
    g.add(stick1, stick2, blueStick);

    // Spilled chalk sticks & dust smudge on the floor beneath the Grand Unified timetable board
    this.addSpilledChalkCluster(g, 0.38, 0, 0.34, 255101, {
      spread: 0.36,
      count: 14,
      withBox: true,
      withEraser: false,
    });

    const notes = [
      'GRAND UNIFIED STATION · SUMMER ARRANGEMENT (Except on Sundays) — Hand-chalked interplanetary railway schedule listing departures across Pluto (+10.77.21), Mercury (+10.78.20), Jupiter (+10.71.20), Uranus ([no time coordinate]), Venus, Neptune (-10.84.00), Nirvana (∞), Mars, and Saturn (+10.48.27).',
      'TRAINS GOING ECLIPTIC NORTH — No. 1 Sagittarius A-Star · No. 2 California Zephyr (Delay / Cancelled / Early Departure / Leaves from Venus / See Nirvana) · No. 3 Anise Trophy (“Various orders of M ↓”) · No. 4 The Cholla (“Service Discont’d”) · No. 5 Super-Duper Cooper · No. 6 Santa Fe Chief.',
      'TRAINS GOING GALACTIC NORTH — No. 1 Cannonball Run · No. 2 The Narrow Gauge · No. π · No. 4 · No. 5 Corona Flash · No. 6 Teleportation Express.',
      'SATURN & NIRVANA CONNECTIONS — Local Saturn stop logged at +10.48.27 on both No. 1 Sagittarius A-Star and No. 2 California Zephyr; Nirvana listed at ∞.',
    ];
    let noteIdx = 0;

    interactables.push({
      x: x + Math.sin(yaw) * 0.12,
      y: y + centerY,
      z: z + Math.cos(yaw) * 0.12,
      radius: 3.4,
      inspectObj: g,
      label: 'Inspect "Grand Unified Station" Blackboard',
      customInspect: {
        fyOffset: centerY - 0.04,
        pitch: -0.02,
        dist: 1.95,
        kicker: 'BAKER HALL CLASSROOM 255A · CHALK TIMETABLE',
        title: 'Grand Unified Station — Summer Arrangement',
        operateLabel: 'Read Timetable Columns [Space]',
      },
      action: (sound) => {
        const out = notes[noteIdx % notes.length];
        noteIdx = (noteIdx + 1) % notes.length;
        sound?.playClockTick();
        return out;
      },
    });

    group.add(g);
  }

  // G. MECHANICAL TELEGRAPH & TICKER-TAPE DESK
  buildTelegraphDesk(x, y, z, yaw, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Quarter-sawn oak telegrapher's desk with rear pigeonhole message hutch & brass gallery rail
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.82, 0.72), this.mats.oak);
    desk.position.y = 0.41;
    g.add(desk);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.76), this.mats.mahogany);
    deskTop.position.y = 0.835;
    g.add(deskTop);
    const hutch = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.28, 0.20), this.mats.oak);
    hutch.position.set(0, 0.99, -0.25);
    g.add(hutch);
    for (let p = -2; p <= 2; p++) {
      const div = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.24, 0.18), this.mats.mahogany);
      div.position.set(p * 0.24, 0.99, -0.24);
      g.add(div);
    }

    // Banker's green-shaded desk lamp on left rear corner
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.055, 0.34, 10), this.mats.brass);
    lampStem.position.set(-0.48, 1.02, -0.18);
    g.add(lampStem);
    const lampShade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.13), this.mats.bookGreen);
    lampShade.position.set(-0.48, 1.20, -0.14);
    lampShade.rotation.x = 0.24;
    g.add(lampShade);

    // 1. Western Electric Camelback Brass Morse Sounder (left-center) with rocking armature!
    const sounderBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.20), this.mats.mahogany);
    sounderBase.position.set(-0.34, 0.874, 0.08);
    g.add(sounderBase);
    for (const cxOff of [-0.055, 0.055]) {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.11, 12), this.mats.darkIron);
      coil.position.set(-0.34 + cxOff, 0.945, 0.08);
      g.add(coil);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 12), this.mats.brass);
      cap.position.set(-0.34 + cxOff, 1.005, 0.08);
      g.add(cap);
    }
    const anvil = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.15, 0.045), this.mats.brass);
    anvil.position.set(-0.45, 0.96, 0.08);
    g.add(anvil);
    const armaturePivot = new THREE.Group();
    armaturePivot.position.set(-0.45, 1.03, 0.08);
    const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.022, 0.032), this.mats.brass);
    armBar.position.set(0.10, 0, 0);
    armaturePivot.add(armBar);
    g.add(armaturePivot);

    // Straight brass telegraph hand key & circuit-closer lever (front-left)
    const keyPivot = new THREE.Group();
    keyPivot.position.set(-0.10, 0.89, 0.20);
    const keyLever = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.022), this.mats.brass);
    keyLever.position.set(0.04, 0, 0);
    keyPivot.add(keyLever);
    const keyKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.024, 12), this.mats.darkIron);
    keyKnob.position.set(0.12, 0.018, 0);
    keyPivot.add(keyKnob);
    g.add(keyPivot);

    const closerLever = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 0.016), this.mats.copper);
    closerLever.position.set(-0.08, 0.88, 0.15);
    g.add(closerLever);

    // 2. Edison Universal Glass-Domed Ticker Mechanism (right side) with type-wheel, reel & extruding tape!
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.08, 16), this.mats.darkIron);
    ped.position.set(0.38, 0.895, 0.02);
    g.add(ped);
    const brassDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 16), this.mats.brass);
    brassDeck.position.set(0.38, 0.945, 0.02);
    g.add(brassDeck);

    const typeWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.035, 14), this.mats.brass);
    typeWheel.rotation.x = Math.PI / 2;
    typeWheel.position.set(0.35, 1.04, 0.02);
    g.add(typeWheel);
    const tapeReel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.032, 16), this.mats.parchment);
    tapeReel.rotation.x = Math.PI / 2;
    tapeReel.position.set(0.45, 1.09, 0.02);
    g.add(tapeReel);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), this.mats.glassTube);
    dome.position.set(0.38, 0.96, 0.02);
    g.add(dome);

    // Scrolling printed paper ticker strip emerging from the brass chute toward a wire wastebasket
    const tapeCanvas = makeCanvas(768, 48);
    const tCtx = tapeCanvas.getContext('2d');
    const tapeTex = new THREE.CanvasTexture(tapeCanvas);
    tapeTex.wrapS = THREE.RepeatWrapping;
    tapeTex.colorSpace = THREE.SRGBColorSpace;
    const tapeMat = new THREE.MeshStandardMaterial({ map: tapeTex, roughness: 0.84, side: THREE.DoubleSide });
    const tapeStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.042, 8, 1), tapeMat);
    tapeStrip.position.set(0.55, 0.78, 0.18);
    tapeStrip.rotation.set(0.55, 0.35, -0.78);
    g.add(tapeStrip);

    const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.11, 0.30, 12), this.mats.copper);
    basket.position.set(0.76, 0.15, 0.24);
    g.add(basket);

    // 3. Live Decoded Western Union / CMU Wire Dispatch Blotter Sheet (center desktop)
    const blotCanvas = makeCanvas(512, 256);
    const bCtx = blotCanvas.getContext('2d');
    const blotTex = new THREE.CanvasTexture(blotCanvas);
    blotTex.colorSpace = THREE.SRGBColorSpace;
    const blotter = new THREE.Mesh(
      new THREE.PlaneGeometry(0.44, 0.24),
      new THREE.MeshStandardMaterial({
        map: blotTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    blotter.rotation.x = -Math.PI / 2;
    blotter.position.set(0.02, 0.865, 0.06);
    g.add(blotter);

    const dispatches = [
      {
        hdr: 'WESTERN UNION · PITTSBURGH PA · NOV 15 1904',
        line1: 'TO DIR. A. A. HAMERSCHLAG — SCHENLEY PARK:',
        line2: 'ENDOWMENT BOND TRANSFER COMPLETE. AUTHORIZE',
        line3: 'HORNBOSTEL INCLINED CORRIDOR & BRICK WORKS.',
        tape: '· −·−· ·− ·−· −· · −−· ·· ·   1904   TECH SCHOOLS   ',
        speed: 1.55,
        morseRate: 11.0,
        toast: 'Wire #1 (1904): Andrew Carnegie authorizes Hornbostel construction.',
      },
      {
        hdr: 'CMU-RAND TELETYPE · JAN 09 1956 · BAUDOT CH-B',
        line1: 'FROM NEWELL & SIMON (GSIA) TO JOHNNIAC OPS:',
        line2: 'LOGIC THEORIST PROVED PRINCIPIA THM *2.01',
        line3: 'BY HEURISTIC SEARCH. IPL-II DECK FOLLOWS.',
        tape: '·−·· −−− −−· ·· −·−·   *2.01   Q.E.D.   NEWELL SIMON   ',
        speed: 2.35,
        morseRate: 16.5,
        toast: 'Wire #2 (1956): Newell & Simon transmit Logic Theorist proof *2.01.',
      },
      {
        hdr: 'STATION EPHEMERIS · 10,000 AD · RING-PLANE WIRE',
        line1: 'NAV RELAY TO SUITE 219 HARMONIC GOVERNANCE:',
        line2: 'CASSINI DIVISION TRANSIT +00:14:22 · Δv NOMINAL',
        line3: 'ZETA ZERO #1 (14.134725) PHASE LOCKED.',
        tape: '219 ORB   14.1347   21.0220   25.0108   LOCK   ',
        speed: 3.10,
        morseRate: 21.0,
        toast: 'Wire #3 (10,000 AD): Saturnian ring-plane ephemeris & Zeta phase lock.',
      },
      {
        hdr: 'CIRCUIT CLOSER LOCKED · NIGHT STANDBY',
        line1: 'LOCAL BATTERY LOOP CLOSED — SOUNDER QUIET',
        line2: 'PRESS [E] TO OPEN CIRCUIT CLOSER LEVER',
        line3: 'AND RESUME INCOMING TELEGRAPH TRAFFIC.',
        tape: '−−−−−   LINE IDLE   CIRCUIT CLOSED   −−−−−   ',
        speed: 0.0,
        morseRate: 0.0,
        toast: 'Circuit closer swung shut — telegraph sounder & ticker paused.',
      },
    ];

    let mode = 0;
    const renderDispatch = (idx) => {
      const d = dispatches[idx];
      bCtx.fillStyle = '#efe3c2';
      bCtx.fillRect(0, 0, 512, 256);
      bCtx.strokeStyle = '#6b4c2a';
      bCtx.lineWidth = 6;
      bCtx.strokeRect(10, 10, 492, 236);
      bCtx.fillStyle = '#2b2118';
      bCtx.fillRect(20, 20, 472, 38);
      bCtx.fillStyle = '#f5deb0';
      bCtx.font = 'bold 15px monospace';
      bCtx.fillText(d.hdr, 30, 45, 452);
      bCtx.fillStyle = '#231b12';
      bCtx.font = 'bold 16px monospace';
      bCtx.fillText(d.line1, 28, 98, 456);
      bCtx.font = '15.5px monospace';
      bCtx.fillText(d.line2, 28, 142, 456);
      bCtx.fillText(d.line3, 28, 182, 456);
      bCtx.fillStyle = idx === 3 ? '#7a3328' : '#235c3b';
      bCtx.font = 'bold 15px monospace';
      bCtx.fillText(idx === 3 ? '● LOOP CLOSED (SILENT)' : `● LIVE WIRE [${idx + 1}/3] · SOUNDER ACTIVE`, 28, 226, 456);
      blotTex.needsUpdate = true;

      tCtx.fillStyle = '#f6ecd2';
      tCtx.fillRect(0, 0, 768, 48);
      tCtx.fillStyle = '#221a12';
      tCtx.font = 'bold 20px monospace';
      tCtx.fillText(d.tape, 12, 31, 744);
      tapeTex.needsUpdate = true;
    };
    renderDispatch(0);

    let scrollU = 0;
    animators.push((t, dt) => {
      const d = dispatches[mode];
      if (d.speed > 0) {
        tapeReel.rotation.z -= dt * d.speed;
        typeWheel.rotation.z += dt * d.speed * 2.4;
        scrollU = (scrollU + dt * d.speed * 0.28) % 1.0;
        tapeTex.offset.x = -scrollU;
        const pulse = Math.sin(t * d.morseRate) * Math.cos(t * d.morseRate * 0.37) > 0.08 ? 1 : 0;
        armaturePivot.rotation.z = -pulse * 0.085;
        keyPivot.rotation.z = -pulse * 0.055;
      } else {
        armaturePivot.rotation.z = 0;
        keyPivot.rotation.z = 0;
      }
      const targetCloser = mode === 3 ? 0.0 : -0.58;
      closerLever.rotation.y += (targetCloser - closerLever.rotation.y) * Math.min(1, dt * 10);
    });

    const beacon = { x, z, kind: 'telegraph', radius: 24, active: true };
    soundBeacons.push(beacon);

    interactables.push({
      x, y: y + 1.1, z, radius: 2.6,
      label: 'Operate Telegraph Key & Ticker Dispatch',
      action: (sound) => {
        mode = (mode + 1) % dispatches.length;
        beacon.active = mode !== 3;
        renderDispatch(mode);
        if (sound && sound.playTelegraphBurst) sound.playTelegraphBurst(mode);
        else if (sound) sound.playLeverClunk();
        return dispatches[mode].toast;
      },
    });
    group.add(g);
  }

  // H. MYST-STYLE ILLUSTRATED LINKING-BOOK PEDESTAL & FIELD JOURNAL
  buildLinkingBookPedestal(x, y, z, yaw, journalKey, group, animators, interactables) {
    const journal = FIELD_JOURNALS[journalKey];
    if (!journal) return;

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Ornate turned mahogany pedestal with brass collar
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.42, 1.04, 12), this.mats.mahogany);
    base.position.y = 0.52;
    g.add(base);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 8, 20), this.mats.brass);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.04;
    g.add(collar);

    // Angled lectern cradle holding an open thick leather folio
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 1.14, 0);
    bookGroup.rotation.x = 0.40;
    g.add(bookGroup);

    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.66), this.mats.bookRed);
    bookGroup.add(cover);
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.58), this.mats.parchment);
    leftPage.position.set(-0.22, 0.04, 0);
    bookGroup.add(leftPage);

    // Right page features a glowing Myst-style Nano-Banana Linking Panel!
    const artMat = this.artMats[journal.artKey] || this.mats.parchment;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.52), new THREE.MeshBasicMaterial({ map: artMat.map }));
    panel.rotation.x = -Math.PI / 2;
    panel.position.set(0.22, 0.065, 0);
    bookGroup.add(panel);

    // Warm floating light beacon above the Linking Book
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.mats.plasmaAmber);
    glow.position.y = 1.65;
    g.add(glow);

    animators.push((t) => {
      glow.position.y = 1.65 + Math.sin(t * 2.2 + x) * 0.06;
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 3.1,
      label: `Open Field Journal — ${journal.title}`,
      action: (sound, game) => {
        sound.playPageTurn();
        sound.playDiscoveryMotif();
        if (game && game.openJournalModal) {
          game.openJournalModal(journal);
          return null;
        }
        return journal.title;
      },
    });
    group.add(g);
  }

  // I. BESPOKE NANO-BANANA ARTWORK GALLERY STAND (hung across Dietrich & upper rooms!)
  buildCustomArtDisplay(x, y, z, yaw, artKey, caption, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (const sx of [-0.54, 0.54]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 2.15, 8), this.mats.mahogany);
      leg.position.set(sx, 1.04, 0.08);
      leg.rotation.x = -0.10;
      g.add(leg);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.36, 0.07), this.mats.brass);
    frame.position.set(0, 1.56, 0.14);
    frame.rotation.x = -0.10;
    g.add(frame);

    const artMat = this.artMats[artKey] || this.mats.parchment;
    const canvasMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 1.22), artMat);
    canvasMesh.position.set(0, 1.56, 0.185);
    canvasMesh.rotation.x = -0.10;
    g.add(canvasMesh);

    interactables.push({
      x, y: y + 1.5, z, radius: 2.8,
      label: `Inspect Archival Plate (${caption})`,
      action: (sound) => {
        sound.playPageTurn();
        return caption;
      },
    });
    group.add(g);
  }

  // J. THE GRAD LOUNGE DIORAMA (Where YOU were napping when everyone evacuated!)
  buildGradLoungeDiorama(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Woven lounge rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), this.rugMats[0]);
    rug.rotation.x = -Math.PI / 2;
    rug.position.y = 0.012;
    g.add(rug);

    // Rumpled burgundy velvet sofa (where you napped!)
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.44, 0.88), this.mats.bookRed);
    seat.position.set(0, 0.28, -0.78);
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 0.22), this.mats.bookRed);
    back.position.set(0, 0.68, -1.14);
    g.add(back);
    for (const sx of [-1.02, 1.02]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.88), this.mats.bookRed);
      arm.position.set(sx, 0.44, -0.78);
      g.add(arm);
    }
    // Rumpled pillow left on the sofa
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.18, 0.34), this.mats.parchment);
    pillow.position.set(-0.62, 0.56, -0.82);
    pillow.rotation.set(0.18, 0.34, 0.12);
    g.add(pillow);

    // Low oak coffee table with ceramic mug & CMU Cheese Club plate!
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.44, 0.66), this.mats.oak);
    table.position.set(0, 0.22, 0.32);
    g.add(table);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 10), this.mats.limestone);
    mug.position.set(-0.34, 0.50, 0.28);
    g.add(mug);
    const cheesePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14), this.mats.parchment);
    cheesePlate.position.set(0.24, 0.46, 0.32);
    g.add(cheesePlate);
    const cheeseWedge = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.09, 3), this.mats.plasmaAmber);
    cheeseWedge.position.set(0.24, 0.51, 0.32);
    g.add(cheeseWedge);

    // Warm brass reading floor lamp
    const lampPost = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 1.72, 8), this.mats.brass);
    lampPost.position.set(1.38, 0.86, -0.78);
    g.add(lampPost);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 14, 1, true), this.mats.emeraldFlask);
    shade.position.set(1.38, 1.72, -0.78);
    g.add(shade);

    group.add(g);

    // Put the Miami Gaiasphere Linking Book & Evacuation Note right beside the sofa!
    this.buildLinkingBookPedestal(x + Math.cos(yaw) * 1.4, y, z - Math.sin(yaw) * 1.4, yaw - 0.5, 'grad_lounge', group, animators, interactables);
  }

  // K. COMPANION ROOM FURNISHINGS & FLOOR DETRITUS (adds woven rug + side lamp + scattered papers, wastebaskets & chalk!)
  decorateRoomEnsemble(room, cx, cy, cz, yaw, group, rand) {
    if (room.areaSqFt < 92 || room.spaceType === 'corridor' || room.spaceType === 'stairway' || room.spaceType === 'restroom' || room.spaceType === 'food') return;

    const ptInPoly = (px, pz, pts) => {
      let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], zi = pts[i][1];
        const xj = pts[j][0], zj = pts[j][1];
        if (((zi > pz) !== (zj > pz)) && (px < ((xj - xi) * (pz - zi)) / (zj - zi + 1e-9) + xi)) {
          inside = !inside;
        }
      }
      return inside;
    };

    // Collect doorway positions on this room so furniture & detritus never block a door
    const doorPts = [];
    for (const e of (room.edges || [])) {
      if (!e.openings || e.len < 0.1) continue;
      for (const op of e.openings) {
        doorPts.push([
          e.x1 + (e.x2 - e.x1) * op.t,
          e.z1 + (e.z2 - e.z1) * op.t,
        ]);
      }
    }

    // 1. Ornate woven rug beneath centerpiece (in rooms >= 185 sf) — cardinally aligned & verified strictly inside polygon!
    if (room.areaSqFt >= 185 && room.spaceType !== 'lab' && room.spaceType !== 'mechanical' && rand() < 0.62) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const [px, pz] of room.polygon) {
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (pz < minZ) minZ = pz;
        if (pz > maxZ) maxZ = pz;
      }
      const spanX = Math.min(cx - minX, maxX - cx) * 2 - 0.85;
      const spanZ = Math.min(cz - minZ, maxZ - cz) * 2 - 0.85;
      const rw = Math.min(2.4, spanX);
      const rd = Math.min(3.1, spanZ);
      if (rw >= 1.25 && rd >= 1.25) {
        const m = 0.25;
        const cornersOk =
          ptInPoly(cx - rw * 0.5 - m, cz - rd * 0.5 - m, room.polygon) &&
          ptInPoly(cx + rw * 0.5 + m, cz - rd * 0.5 - m, room.polygon) &&
          ptInPoly(cx - rw * 0.5 - m, cz + rd * 0.5 + m, room.polygon) &&
          ptInPoly(cx + rw * 0.5 + m, cz + rd * 0.5 + m, room.polygon);
        if (cornersOk) {
          const rugMat = this.rugMats[Math.floor(rand() * this.rugMats.length)];
          const rug = new THREE.Mesh(new THREE.PlaneGeometry(rw, rd), rugMat);
          rug.rotation.x = -Math.PI / 2;
          rug.position.set(cx, cy + 0.012, cz);
          group.add(rug);
        }
      }
    }

    // 2. Companion side table with glowing green-glass banker's lamp (rooms >= 185 sf) — verified clear of walls & doorways!
    if (room.areaSqFt >= 185 && rand() < 0.55) {
      const sideDist = 1.75;
      for (let attempt = 0; attempt < 4; attempt++) {
        const ang = yaw + 1.1 + attempt * (Math.PI * 0.5);
        const sx = cx + Math.cos(ang) * sideDist;
        const sz = cz + Math.sin(ang) * sideDist;
        const pad = 0.55;
        const insideAll =
          ptInPoly(sx, sz, room.polygon) &&
          ptInPoly(sx - pad, sz - pad, room.polygon) &&
          ptInPoly(sx + pad, sz - pad, room.polygon) &&
          ptInPoly(sx - pad, sz + pad, room.polygon) &&
          ptInPoly(sx + pad, sz + pad, room.polygon);
        if (!insideAll) continue;
        if (doorPts.some(([dx, dz]) => Math.hypot(sx - dx, sz - dz) < 1.35)) continue;
        if (room._chalkboardPt && Math.hypot(sx - room._chalkboardPt[0], sz - room._chalkboardPt[1]) < 1.45) continue;

        const nook = new THREE.Group();
        nook.position.set(sx, cy, sz);
        nook.rotation.y = ang + Math.PI;

        const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.74, 0.52), this.mats.mahogany);
        tbl.position.y = 0.37;
        nook.add(tbl);

        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.06, 0.36, 8), this.mats.brass);
        stem.position.set(-0.16, 0.92, 0);
        nook.add(stem);
        const hood = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.14), this.mats.emeraldFlask);
        hood.position.set(-0.16, 1.12, 0);
        nook.add(hood);

        const bookMats = [this.mats.bookRed, this.mats.bookBlue, this.mats.bookGreen];
        for (let b = 0; b < 3; b++) {
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.18), bookMats[b]);
          bk.position.set(0.16, 0.77 + b * 0.058, 0.02);
          bk.rotation.y = (b - 1) * 0.18;
          nook.add(bk);
        }
        group.add(nook);
        break;
      }
    }

    // 3. Ambient scholarly & technical floor detritus (overturned wire wastebasket + crumpled paper,
    //    scattered folios/folders, toppled books, blueprint tubes, or spilled chalk!)
    const deptLower = String(room.dept || '').toLowerCase();
    const isChalkHeavy =
      room.spaceType === 'classroom' ||
      room.spaceType === 'auditorium' ||
      deptLower.includes('statistics') ||
      deptLower.includes('philosophy') ||
      deptLower.includes('social & decision') ||
      deptLower.includes('computer');
    const isDraftingOrLab =
      room.spaceType === 'lab' ||
      room.spaceType === 'mechanical' ||
      deptLower.includes('architecture') ||
      deptLower.includes('civil') ||
      deptLower.includes('engineering');

    const clusterTarget = room.areaSqFt >= 240 ? 2 : 1;
    let placedDetritus = 0;
    for (let attempt = 0; attempt < 7 && placedDetritus < clusterTarget; attempt++) {
      const dist = (room.areaSqFt >= 180 ? 1.15 : 0.82) + rand() * 0.75;
      const ang = yaw + 2.15 + attempt * 1.05 + (rand() - 0.5) * 0.35;
      const dx = cx + Math.cos(ang) * dist;
      const dz = cz + Math.sin(ang) * dist;
      const pad = 0.42;
      const ok =
        ptInPoly(dx, dz, room.polygon) &&
        ptInPoly(dx - pad, dz - pad, room.polygon) &&
        ptInPoly(dx + pad, dz - pad, room.polygon) &&
        ptInPoly(dx - pad, dz + pad, room.polygon) &&
        ptInPoly(dx + pad, dz + pad, room.polygon);
      if (!ok) continue;
      if (doorPts.some(([ox, oz]) => Math.hypot(dx - ox, dz - oz) < 1.12)) continue;

      const dg = new THREE.Group();
      dg.position.set(dx, cy, dz);
      dg.rotation.y = rand() * Math.PI * 2;

      const roll = rand();
      if (isChalkHeavy && roll < 0.38) {
        // Spilled chalk box + chalk-dust smudge + loose manuscript pages!
        this.addSpilledChalkCluster(dg, 0, 0, 0, rand, {
          spread: 0.30,
          count: 11 + Math.floor(rand() * 5),
          withBox: true,
          withEraser: rand() < 0.65,
        });
        for (let p = 0; p < 3; p++) {
          const pg = new THREE.Mesh(this._sheetGeo, p % 2 === 0 ? this.mats.parchment : this._sharedManilaMat);
          pg.rotation.x = -Math.PI * 0.5;
          pg.rotation.z = rand() * Math.PI * 2;
          pg.position.set((rand() - 0.5) * 0.55, 0.029 + p * 0.006, (rand() - 0.5) * 0.55);
          dg.add(pg);
        }
      } else if (roll < 0.56) {
        // Overturned wire wastepaper basket + spilled crumpled paper balls & loose sheets
        const tipped = rand() < 0.68;
        const basket = new THREE.Mesh(this._wireBasketGeo, this._sharedWireMeshMat);
        const bBot = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.012, 10), this.mats.darkIron);
        if (tipped) {
          basket.rotation.z = Math.PI * 0.44;
          basket.position.set(-0.10, 0.13, 0);
          bBot.rotation.z = Math.PI * 0.44;
          bBot.position.set(-0.23, 0.11, 0);
        } else {
          basket.position.set(0, 0.145, 0);
          bBot.position.set(0, 0.012, 0);
        }
        dg.add(basket, bBot);
        const ballCount = 5 + Math.floor(rand() * 4);
        for (let b = 0; b < ballCount; b++) {
          const ba = (b / ballCount) * Math.PI * 1.5 - 0.6 + (rand() - 0.5) * 0.4;
          const bd = (tipped ? 0.12 : 0.18) + rand() * 0.34;
          const ball = new THREE.Mesh(this._crumpledPaperGeo, b % 3 === 0 ? this._sharedManilaMat : this.mats.parchment);
          ball.position.set(Math.cos(ba) * bd, 0.036, Math.sin(ba) * bd);
          ball.rotation.set(rand() * 3, rand() * 3, rand() * 3);
          ball.scale.set(0.85 + rand() * 0.35, 0.72 + rand() * 0.25, 0.85 + rand() * 0.35);
          dg.add(ball);
        }
        for (let s = 0; s < 3; s++) {
          const sh = new THREE.Mesh(this._sheetGeo, this.mats.parchment);
          sh.rotation.x = -Math.PI * 0.5;
          sh.rotation.z = rand() * Math.PI * 2;
          sh.position.set(0.10 + (rand() - 0.5) * 0.48, 0.028 + s * 0.006, (rand() - 0.5) * 0.48);
          dg.add(sh);
        }
      } else if (isDraftingOrLab && roll < 0.82) {
        // Rolled architectural blueprint tubes with brass end-caps + loose schematics & brass caliper/wrench
        for (let t = 0; t < 2; t++) {
          const tube = new THREE.Mesh(this._blueprintTubeGeo, t === 0 ? this._sharedBlueprintTubeMat : this.mats.cardboard);
          tube.rotation.order = 'YXZ';
          tube.rotation.z = Math.PI * 0.5;
          tube.rotation.y = (t - 0.5) * 0.18 + (rand() - 0.5) * 0.10;
          tube.position.set((t - 0.5) * 0.04, 0.042, (t - 0.5) * 0.11);
          dg.add(tube);
          for (const endS of [-0.36, 0.36]) {
            const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.022, 10), this.mats.brass);
            cap.rotation.order = 'YXZ';
            cap.rotation.z = Math.PI * 0.5;
            cap.rotation.y = tube.rotation.y;
            cap.position.set(
              tube.position.x + Math.cos(tube.rotation.y) * endS,
              tube.position.y,
              tube.position.z - Math.sin(tube.rotation.y) * endS
            );
            dg.add(cap);
          }
        }
        for (let s = 0; s < 3; s++) {
          const sh = new THREE.Mesh(this._sheetGeo, s === 0 ? this._sharedManilaMat : this.mats.parchment);
          sh.rotation.x = -Math.PI * 0.5;
          sh.rotation.z = rand() * Math.PI * 2;
          sh.position.set((rand() - 0.5) * 0.52, 0.028 + s * 0.006, 0.16 + (rand() - 0.5) * 0.34);
          dg.add(sh);
        }
      } else {
        // Toppled stack of hardcover books, manila folder & abandoned porcelain coffee mug
        const bMats = [this.mats.bookRed, this.mats.bookBlue, this.mats.bookGreen];
        for (let b = 0; b < 3; b++) {
          const bk = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.048, 0.17), bMats[b]);
          bk.position.set((b - 1) * 0.05, 0.030 + b * 0.046, (b % 2) * 0.04);
          bk.rotation.y = b * 0.38 + rand() * 0.3;
          if (b === 2) bk.rotation.z = 0.24;
          dg.add(bk);
        }
        for (let s = 0; s < 4; s++) {
          const sh = new THREE.Mesh(this._sheetGeo, s === 0 ? this._sharedManilaMat : this.mats.parchment);
          sh.rotation.x = -Math.PI * 0.5;
          sh.rotation.z = rand() * Math.PI * 2;
          sh.position.set((rand() - 0.5) * 0.62, 0.028 + s * 0.006, (rand() - 0.5) * 0.56);
          dg.add(sh);
        }
        if (this.mats.porcelain) {
          const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.036, 0.088, 10), this.mats.porcelain);
          mug.position.set(0.24, 0.048, -0.14);
          if (rand() < 0.4) {
            mug.rotation.z = Math.PI * 0.48;
            mug.position.y = 0.042;
          }
          dg.add(mug);
        }
      }

      group.add(dg);
      placedDetritus++;
    }
  }
}
