import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.chdir(__dirname);
import fs from 'fs';
import * as THREE from './vendor/three.module.min.js';

function parseFontSpec(fontStr) {
  const s = String(fontStr || '16px sans-serif');
  const m = s.match(/(\d+(?:\.\d+)?)px/i);
  const px = m ? parseFloat(m[1]) : 16;
  const bold = /\bbold\b|[6-9]00/i.test(s);
  const italic = /\bitalic\b/i.test(s);
  const mono = /courier|mono|consolas|menlo/i.test(s);
  const serif = !mono && /georgia|times|garamond|palatino|serif/i.test(s) && !/sans-serif/i.test(s);
  return { px, bold, italic, mono, serif, raw: s };
}

function estimateTextWidth(text, fontStr) {
  const str = String(text ?? '');
  if (!str) return 0;
  const { px, bold, mono, serif } = parseFontSpec(fontStr);
  if (mono) {
    return str.length * px * (bold ? 0.618 : 0.604);
  }
  let units = 0;
  for (const ch of str) {
    if (' ilI.,:;\'!|1'.includes(ch)) units += 0.31;
    else if ('fjrt()[]{}-/"`'.includes(ch)) units += 0.39;
    else if ('sckvxyz?'.includes(ch)) units += 0.52;
    else if ('abdeghnopquL023456789$#_+=~^'.includes(ch)) units += 0.58;
    else if ('FTZJXYPEBCSRKDAVGNOQUH'.includes(ch)) units += 0.70;
    else if ('MWm@%&—…⇄↔→←↑↓·•'.includes(ch)) units += 0.88;
    else units += 0.61;
  }
  const familyMul = serif ? 0.99 : 1.04;
  const weightMul = bold ? 1.08 : 1.0;
  return units * px * familyMul * weightMul;
}

const findings = [];
const allCanvases = [];

function makeTrackedCanvas() {
  const canvas = {
    width: 256,
    height: 256,
    style: {},
    _borders: [],
    _draws: [],
    addEventListener() {},
    removeEventListener() {},
    getContext() {
      const state = {
        font: '16px sans-serif',
        textAlign: 'left',
        textBaseline: 'alphabetic',
        tx: 0,
        ty: 0,
        rot: 0,
        sx: 1,
        sy: 1,
        stack: [],
        clipBox: null,
      };

      const recordText = (kind, text, x, y, maxWidth) => {
        const str = String(text ?? '');
        if (!str.trim()) return;
        const spec = parseFontSpec(state.font);
        const estW = estimateTextWidth(str, state.font);
        const hasMW = maxWidth != null && Number.isFinite(maxWidth);
        const effW = hasMW ? Math.min(estW, maxWidth) : estW;
        const squeeze = hasMW && estW > 0 ? maxWidth / estW : 1.0;

        const rotMod = Math.abs(state.rot % Math.PI);
        const isRotated = rotMod > 0.08 && Math.abs(rotMod - Math.PI) > 0.08;
        const cx = state.tx + x * state.sx;
        const cy = state.ty + y * state.sy;
        const scaledW = effW * Math.abs(state.sx);
        const pxH = spec.px * Math.abs(state.sy);

        let left = cx;
        let right = cx + scaledW;
        if (state.textAlign === 'center') {
          left = cx - scaledW * 0.5;
          right = cx + scaledW * 0.5;
        } else if (state.textAlign === 'right' || state.textAlign === 'end') {
          left = cx - scaledW;
          right = cx;
        }

        let top = cy - pxH * 0.78;
        let bottom = cy + pxH * 0.22;
        if (state.textBaseline === 'top' || state.textBaseline === 'hanging') {
          top = cy;
          bottom = cy + pxH;
        } else if (state.textBaseline === 'middle') {
          top = cy - pxH * 0.5;
          bottom = cy + pxH * 0.5;
        } else if (state.textBaseline === 'bottom' || state.textBaseline === 'ideographic') {
          top = cy - pxH;
          bottom = cy;
        }

        // Tightest enclosing strokeRect box (including sub-panels >= 60px wide & >= 24px tall!)
        let boundLeft = 0;
        let boundRight = canvas.width;
        let boundTop = 0;
        let boundBottom = canvas.height;
        for (const b of canvas._borders) {
          if (b.w >= 64 && b.h >= 22) {
            if (cx >= b.x + 1 && cx <= b.x + b.w - 1 && cy >= b.y + 1 && cy <= b.y + b.h - 1) {
              boundLeft = Math.max(boundLeft, b.x);
              boundRight = Math.min(boundRight, b.x + b.w);
              boundTop = Math.max(boundTop, b.y);
              boundBottom = Math.min(boundBottom, b.y + b.h);
            }
          }
        }
        if (state.clipBox) {
          boundLeft = Math.max(boundLeft, state.clipBox.x);
          boundRight = Math.min(boundRight, state.clipBox.x + state.clipBox.w);
          boundTop = Math.max(boundTop, state.clipBox.y);
          boundBottom = Math.min(boundBottom, state.clipBox.y + state.clipBox.h);
        }

        const stackLines = new Error().stack.split('\n').slice(2, 8).map((l) => l.trim());
        const where = stackLines.find((l) => l.includes('/sim/js/')) || stackLines[0];

        const drawRec = {
          kind,
          text: str,
          font: state.font,
          pxH,
          align: state.textAlign,
          baseline: state.textBaseline,
          canvasW: canvas.width,
          canvasH: canvas.height,
          x: Number(cx.toFixed(1)),
          y: Number(cy.toFixed(1)),
          maxWidth: maxWidth ?? null,
          estW: Number(estW.toFixed(1)),
          left: Number(left.toFixed(1)),
          right: Number(right.toFixed(1)),
          top: Number(top.toFixed(1)),
          bottom: Number(bottom.toFixed(1)),
          boundLeft: Number(boundLeft.toFixed(1)),
          boundRight: Number(boundRight.toFixed(1)),
          boundTop: Number(boundTop.toFixed(1)),
          boundBottom: Number(boundBottom.toFixed(1)),
          squeeze: Number(squeeze.toFixed(2)),
          isRotated,
          where,
        };
        if (!isRotated) canvas._draws.push(drawRec);

        const overLeft = boundLeft - left;
        const overRight = right - boundRight;
        const overTop = boundTop - top;
        const overBottom = bottom - boundBottom;

        if (!isRotated && (overLeft > 1.5 || overRight > 1.5 || overTop > 2.5 || overBottom > 2.5 || squeeze < 0.62)) {
          findings.push({
            issue:
              overLeft > 1.5 || overRight > 1.5
                ? 'horiz_overflow'
                : overTop > 2.5 || overBottom > 2.5
                ? 'vert_overflow'
                : 'heavy_squeeze',
            overLeft: Number(overLeft.toFixed(1)),
            overRight: Number(overRight.toFixed(1)),
            overTop: Number(overTop.toFixed(1)),
            overBottom: Number(overBottom.toFixed(1)),
            ...drawRec,
          });
        }
      };

      let lastRect = null;
      return new Proxy(state, {
        set(target, prop, val) {
          target[prop] = val;
          return true;
        },
        get(target, prop) {
          if (prop === 'save') {
            return () => {
              target.stack.push({
                font: target.font,
                textAlign: target.textAlign,
                textBaseline: target.textBaseline,
                tx: target.tx,
                ty: target.ty,
                rot: target.rot,
                sx: target.sx,
                sy: target.sy,
                clipBox: target.clipBox,
              });
            };
          }
          if (prop === 'restore') {
            return () => {
              const prev = target.stack.pop();
              if (prev) Object.assign(target, prev);
            };
          }
          if (prop === 'translate') return (dx, dy) => { target.tx += dx * target.sx; target.ty += dy * target.sy; };
          if (prop === 'rotate') return (ang) => { target.rot += ang; };
          if (prop === 'scale') return (sx, sy) => { target.sx *= sx; target.sy *= sy; };
          if (prop === 'setTransform') return (a, b, c, d, e, f) => {
            if (a === 1 && b === 0 && c === 0 && d === 1 && e === 0 && f === 0) {
              target.tx = 0; target.ty = 0; target.rot = 0; target.sx = 1; target.sy = 1;
            }
          };
          if (prop === 'fillRect') {
            return (rx, ry, rw, rh) => {
              // Full-canvas clear resets previous frame's draws & borders on animated canvases!
              if (rx <= 0 && ry <= 0 && rw >= canvas.width && rh >= canvas.height) {
                canvas._borders = [];
                canvas._draws = [];
              }
            };
          }
          if (prop === 'clearRect') {
            return (rx, ry, rw, rh) => {
              if (rx <= 0 && ry <= 0 && rw >= canvas.width && rh >= canvas.height) {
                canvas._borders = [];
                canvas._draws = [];
              }
            };
          }
          if (prop === 'strokeRect') {
            return (rx, ry, rw, rh) => {
              if (target.rot === 0) {
                canvas._borders.push({ x: target.tx + rx * target.sx, y: target.ty + ry * target.sy, w: rw * target.sx, h: rh * target.sy });
              }
            };
          }
          if (prop === 'rect') {
            return (rx, ry, rw, rh) => {
              lastRect = { x: target.tx + rx * target.sx, y: target.ty + ry * target.sy, w: rw * target.sx, h: rh * target.sy };
            };
          }
          if (prop === 'beginPath') return () => { lastRect = null; };
          if (prop === 'clip') return () => { if (lastRect) target.clipBox = lastRect; };
          if (prop === 'measureText') return (txt) => ({ width: estimateTextWidth(txt, target.font) });
          if (prop === 'fillText') return (txt, x, y, mw) => recordText('fillText', txt, x, y, mw);
          if (prop === 'strokeText') return (txt, x, y, mw) => recordText('strokeText', txt, x, y, mw);
          if (prop === 'createImageData' || prop === 'getImageData') {
            return (w = 128, h = 128) => ({ data: new Uint8ClampedArray(w * h * 4) });
          }
          if (prop in target) return target[prop];
          return () => ({ addColorStop() {} });
        },
      });
    },
  };
  allCanvases.push(canvas);
  return canvas;
}

globalThis.document = {
  createElement(tag) {
    if (tag === 'canvas') return makeTrackedCanvas();
    return { style: {}, addEventListener() {}, removeEventListener() {}, appendChild() {} };
  },
  createElementNS(_, tag) {
    return this.createElement(tag);
  },
  getElementById() {
    return null;
  },
};
globalThis.window = { AudioContext: null, webkitAudioContext: null, addEventListener() {} };
globalThis.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };

globalThis.fetch = async (url) => {
  if (String(url).includes('akdeniz')) {
    const payload = {
      ok: true,
      jobsIso: '2026-12-11T12:47:29',
      tok: {
        total: 146250,
        avg_24h: 57800,
        max_24h: 246590,
        by: {
          deltaai: 20390,
          nrp: 3010,
          orchard: 22850,
          wright: 4430,
        },
      },
      clusters: [
        { name: 'NCSA', label: 'DeltaAI', jobs: { running: { gpu: 3 }, waiting: { gpu: 27 } }, gpus: { running: 6, waiting: 54 }, alloc: { balance: 13354 } },
        { name: 'ORCHARD', jobs: { running: { gpu: 8 }, waiting: { gpu: 30 } }, gpus: { running: 8, waiting: 60 }, hours: { gpu: 11472 } },
        { name: 'NRP', label: 'Nautilus', jobs: { running: { gpu: 20 }, waiting: { gpu: 0 } }, gpus: { running: 20, waiting: 0 }, hours: { gpu: 15075 } },
        { name: 'WRIGHT', label: 'pn04', jobs: { running: { gpu: 8 }, waiting: { gpu: 0 } }, gpus: { running: 4, waiting: 0 }, hours: { gpu: 83 } },
      ],
      gpu: {
        name: 'NVIDIA GeForce RTX 4090',
        util: 100,
        mem_used_mb: 23900,
        mem_total_mb: 24576,
        temp: 78,
        power: 445,
      },
    };
    return {
      ok: true,
      async json() { return payload; },
      async text() { return JSON.stringify(payload); },
    };
  }
  if (String(url).includes('commits')) {
    const payload = {
      ok: true,
      commits: [
        { sha: '2a26c589a1', version: 'v155', iso: '2026-12-11T12:10:00Z', message: 'Convert Basement B7 Thomas Hydraulic Tilting Flume into Close-Up sequent-depth stilling-basin puzzle (?v=155)' },
        { sha: '1910f5c44b', version: 'v154', iso: '2026-12-11T08:05:00Z', message: 'Add Level A27B abandoned 03:30 tuning-fork polishing trolley and 1914 Frahm four-relay reed trunk board (?v=154)' },
        { sha: '5098c67aa0', version: 'v153', iso: '2026-12-11T04:02:00Z', message: 'Upgrade Room 332P Dodge Mirror Tachistoscope into chronometric mental-rotation shutter puzzle (?v=153)' },
      ],
    };
    return { ok: true, async json() { return payload; }, async text() { return JSON.stringify(payload); } };
  }
  if (String(url).includes('ganesha')) {
    const payload = {
      ok: true,
      kernel: '6.12.41-gentoo-x86_64',
      uptime_s: 8421900,
      services: { started: 27 },
      health: {
        mce: { n_7d: 0, n_30d: 0, total: 0, memory_errors: false, last: '2026-11-20T04:12:00Z' },
        ecc_sensors_ok: 16,
        watchdog: { recoveries_30d: 1, recoveries_7d: 0, last_event: { msg: 'igb0: link reset recovered', t: '2026-11-28T09:15:00Z' } },
        sel: { entries: 142, pct: 28, overflow: false },
      },
      emerge: { world: { ok: true, t: Date.now() / 1000 - 86400 * 2, done: Date.now() / 1000 - 86400 * 2 + 1940, merged: 48 } },
      events: {
        since: '2026-09-01T00:00:00Z',
        oom: { n: 1, n_24h: 0, recent: [{ t: '2026-10-14T15:22:00Z', comm: 'python3.12', rss: 68719476736, where: 'user.slice', user: 'simon' }] },
        err: { n: 0, n_24h: 0, recent: [] },
      },
      disk: [{ label: 'nvme0n1 · Samsung 990 PRO', wear_pct: 12, hours: 19420 }],
      ipmi: { volts: [{ n: 'VBAT', v: 3.08 }] },
    };
    return { ok: true, async json() { return payload; }, async text() { return JSON.stringify(payload); } };
  }
  return { ok: false, status: 404, async text() { return ''; }, async json() { return {}; } };
};



const { createTextures } = await import('./js/textures.js');
const { BuildingEngine } = await import('./js/building.js');
const { SteampunkPropSystem } = await import('./js/steampunk.js');
const { StationCollabStore } = await import('./js/shadows.js');

const ALL_FLOORS = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
const world = JSON.parse(fs.readFileSync('./data/meta.json', 'utf8'));
world.floors = ALL_FLOORS.map((fid) => JSON.parse(fs.readFileSync(`./data/floor_${fid}.json`, 'utf8')));

const procTex = createTextures();
const collab = new StationCollabStore();
const building = new BuildingEngine(world, procTex);
const props = new SteampunkPropSystem(world, building, procTex, collab);

const mockGame = {
  collab,
  hasDiscovery() { return true; },
  recordDiscovery() { return false; },
  showToast() {},
  sound: { playFootstep() {}, playClick() {}, playChime() {} },
};

for (const fid of ALL_FLOORS) {
  building.buildFloor(fid);
  building.getExteriorHullGroupForFloor(fid);
  const pf = props.buildFloorProps(fid);
  for (const fn of (pf.animators || [])) {
    try { fn(1.5, 0.016); } catch {}
  }
  for (const it of (pf.interactables || [])) {
    if (it.action && !/climb|descend|ride|call|lift|elevator|enter|exit|board|undock|autopilot/i.test(it.label || '')) {
      for (let step = 0; step < 4; step++) {
        try { it.action(mockGame.sound, mockGame); } catch {}
      }
    }
    if (it.minigame?.getControls) {
      try {
        it.minigame.getControls(mockGame);
      } catch {}
    }
  }
}

await new Promise((r) => setTimeout(r, 80));

// Check same-row horizontal text-vs-text collisions on every canvas!
for (const c of allCanvases) {
  const ds = c._draws;
  for (let i = 0; i < ds.length; i++) {
    for (let j = i + 1; j < ds.length; j++) {
      const a = ds[i];
      const b = ds[j];
      // Skip identical deliberate drop-shadow / double-stroke text at nearly identical x,y
      if (a.text === b.text && Math.abs(a.x - b.x) <= 4 && Math.abs(a.y - b.y) <= 4) continue;
      const minH = Math.min(a.pxH, b.pxH);
      const yOverlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      const xOverlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      if (yOverlap > minH * 0.42 && xOverlap > 3.0) {
        findings.push({
          issue: 'same_row_collision',
          xOverlap: Number(xOverlap.toFixed(1)),
          yOverlap: Number(yOverlap.toFixed(1)),
          textA: a.text,
          textB: b.text,
          leftA: a.left,
          rightA: a.right,
          leftB: b.left,
          rightB: b.right,
          yA: a.y,
          yB: a.y,
          canvasW: c.width,
          canvasH: c.height,
          whereA: a.where,
          whereB: b.where,
          where: `${a.where} <-> ${b.where}`,
        });
      }
    }
  }
}

// Group unique call sites
const bySite = new Map();
for (const f of findings) {
  const key = `${f.issue} || ${f.where}`;
  const prev = bySite.get(key);
  const sev = Math.max(f.overLeft || 0, f.overRight || 0, f.overTop || 0, f.overBottom || 0, f.xOverlap || 0, (1 - (f.squeeze || 1)) * 100);
  const prevSev = prev ? Math.max(prev.overLeft || 0, prev.overRight || 0, prev.overTop || 0, prev.overBottom || 0, prev.xOverlap || 0, (1 - (prev.squeeze || 1)) * 100) : -1;
  if (!prev || sev > prevSev) {
    bySite.set(key, { ...f, count: (prev?.count || 0) + 1 });
  } else {
    prev.count++;
  }
}

const unique = [...bySite.values()];
console.log(`Total runtime text issues: ${findings.length} across ${unique.length} unique call sites`);
for (const u of unique) {
  console.log(JSON.stringify(u));
}
// Optional --out=<path> JSON export (keeps repo working tree clean by default)
const outArg = process.argv.find((a) => a.startsWith("--out=")); if (outArg) fs.writeFileSync(outArg.slice(6), JSON.stringify(unique, null, 2));
process.exit(0);
