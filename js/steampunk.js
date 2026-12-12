// Procedural Instruments, Department-Specific Curiosities, Vertical Brass Ladders,
// Lift Stations, and the 219 Suite Luminous Orb for Baker-Porter Hall.
import * as THREE from '../vendor/three.module.min.js';
import { ARCHIVAL_TEXTS, makeProjectionScreenTexture, makeMakingMathFlyerTexture } from './media.js?v=110';
import { createSetpieceTextures, SetpieceBuilder } from './setpieces.js?v=156';
import { AntiquitySystem, DROPPED_LETTERS, HISTORICAL_PORTRAITS } from './antiquities.js?v=162';
import { zetaCritical } from './zeta.js?v=25';

const PLATE_TITLES = {
  kepler_solids: 'Kepler — Mysterium Cosmographicum (1596)',
  hooke_microscope: 'Robert Hooke — Micrographia (1665)',
  hooke_flea: 'Robert Hooke — Micrographia Plate (1665)',
  kircher_mundus: 'Athanasius Kircher — Mundus Subterraneus (1665)',
  kircher_optics: 'Athanasius Kircher — Ars Magna Lucis et Umbrae (1646)',
  diderot_press: 'Diderot & d’Alembert — Encyclopédie, Printing Plate (1762)',
  diderot_astronomy: 'Diderot & d’Alembert — Encyclopédie, Armillary Plate (1762)',
  cellarius_atlas: 'Andreas Cellarius — Harmonia Macrocosmica (1660)',
  fludd_monochord: 'Robert Fludd — Utriusque Cosmi Historia (1617)',
  galileo_moon: 'Galileo Galilei — Sidereus Nuncius (1610)',
  vesalius_anatomy: 'Andreas Vesalius — De Humani Corporis Fabrica (1543)',
};

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeGearGeometry(radius, teeth, thickness = 0.09, holeRatio = 0.28) {
  const shape = new THREE.Shape();
  const innerR = radius * 0.84;
  const outerR = radius;
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.32;
    const a3 = a0 + step * 0.68;
    const a4 = a0 + step * 0.78;
    if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * holeRatio, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 8 });
  geo.translate(0, 0, -thickness * 0.5);
  return geo;
}

function makePlaqueTexture(title, subtitle) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#241a11';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#c89e4e';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2dca8';
  let tPx = 34;
  while (tPx > 18) {
    ctx.font = `bold ${tPx}px Georgia, serif`;
    if (ctx.measureText(title).width <= 468) break;
    tPx--;
  }
  ctx.fillText(title, 256, 72, 468);
  ctx.fillStyle = '#bfa678';
  let sPx = 24;
  while (sPx > 14) {
    ctx.font = `${sPx}px "Trebuchet MS", sans-serif`;
    if (ctx.measureText(subtitle).width <= 468) break;
    sPx--;
  }
  ctx.fillText(subtitle, 256, 118, 468);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLeibnizAccumulatorTexture(opIdx = 0) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 160;
  const ctx = c.getContext('2d');

  // Burnished 17th-century Hanover gilt brass plate
  ctx.fillStyle = '#b98b37';
  ctx.fillRect(0, 0, 640, 160);
  ctx.strokeStyle = '#3d280a';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 630, 150);
  ctx.strokeStyle = '#efd28a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(11, 11, 618, 138);

  // Engraved Latin inscription across top frieze
  ctx.fillStyle = '#261704';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('G. G. LEIBNITZ · MACHINA ARITHMETICA · HANNOVERAE · “CALCULEMUS!”', 320, 31);

  const states = [
    { acc: '000000711896', carries: [0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0] }, // 1679 × 424 = 711,896
    { acc: '000078539816', carries: [0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0] }, // pi/4 Leibniz series
    { acc: '000010110111', carries: [0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1] }, // 1703 Dyadik binary 183
    { acc: '000000000000', carries: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }, // Cleared & carries resolved
  ][opIdx % 4];

  // 12 Porcelain Accumulator Windows + Pentagonal Carry-Warning Stars above each decade!
  for (let i = 0; i < 12; i++) {
    const wx = 26 + i * 49;
    // Small pentagonal carry-status aperture
    ctx.fillStyle = states.carries[i] ? '#b82218' : '#2a1c08';
    ctx.beginPath();
    ctx.arc(wx + 19, 54, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a3210';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Ivory-enamel result digit aperture
    ctx.fillStyle = '#f6eed8';
    ctx.fillRect(wx, 70, 38, 52);
    ctx.strokeStyle = '#2d1d07';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(wx, 70, 38, 52);
    ctx.fillStyle = '#18120a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(states.acc[i], wx + 19, 107);

    // Roman/Arabic decade index underneath
    ctx.fillStyle = '#2d1d07';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText(String(12 - i), wx + 19, 138);
  }
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLeibnizDialTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f4ebd2';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#3b260b';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#1d1306';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let d = 0; d < 10; d++) {
    const a = (d / 10) * Math.PI * 2 - Math.PI * 0.5;
    ctx.fillText(String(d), 64 + Math.cos(a) * 43, 64 + Math.sin(a) * 43);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCardSorterRailTexture(modeIdx = 0) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 96;
  const ctx = c.getContext('2d');

  // Brushed steel & IBM slate-blue 13-pocket legend fascia
  ctx.fillStyle = '#293848';
  ctx.fillRect(0, 0, 768, 96);
  ctx.fillStyle = '#cfd5dc';
  ctx.fillRect(8, 8, 566, 40);
  ctx.strokeStyle = '#141a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(8, 8, 566, 40);

  // 13 authentic IBM 082/083 pockets left-to-right (R, 12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 — fed from right!)
  const labels = ['R', '12', '11', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  ctx.font = 'bold 18px "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  labels.forEach((lbl, idx) => {
    const px = 30 + idx * 43;
    ctx.fillStyle = lbl === 'R' ? '#a8221c' : (lbl === '12' || lbl === '11') ? '#1e4e7c' : '#14181e';
    ctx.fillText(lbl, px, 35);
  });

  // Lower brass/ivory nameplate
  ctx.fillStyle = '#e8d8b0';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('IBM TYPE 083 HIGH-SPEED CARD SORTER · 650 CARDS/MIN · CARNEGIE TECH COMP. CTR', 14, 76);

  // Right-side 5-Digit Veeder-Root Mechanical Card Counter + Active Column Readout!
  const counters = [
    { cnt: '01840', col: 'COL 80' },
    { cnt: '04219', col: 'COL 44' },
    { cnt: '06508', col: 'COL 01' },
    { cnt: '00000', col: 'STOP  ' },
  ][modeIdx % 4];

  ctx.fillStyle = '#0f1216';
  ctx.fillRect(588, 10, 168, 76);
  ctx.strokeStyle = '#c8a048';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(588, 10, 168, 76);
  ctx.fillStyle = '#f5be60';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillText(`BRUSH: ${counters.col}`, 600, 29);

  // 5 white-on-black Veeder-Root digit wheels
  for (let d = 0; d < 5; d++) {
    const dx = 600 + d * 29;
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(dx, 38, 24, 36);
    ctx.strokeStyle = '#6e7682';
    ctx.lineWidth = 1;
    ctx.strokeRect(dx, 38, 24, 36);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText(counters.cnt[d], dx + 5, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVUMeterPanelTexture(modeIdx = 0) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');

  // Brushed charcoal-silver Ampex 351 studio meter bridge
  ctx.fillStyle = '#1f2328';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 3;
  ctx.strokeRect(4, 4, 504, 136);

  const states = [
    { ips: '7.5 IPS · PLAY',   cnt: '0418', lamp: '#4ade80' },
    { ips: '15 IPS · MASTER',  cnt: '1294', lamp: '#fbbf24' },
    { ips: 'FFWD · SHUTTLE',   cnt: '2860', lamp: '#38bdf8' },
    { ips: 'STOP · BRAKED',    cnt: '2860', lamp: '#ef4444' },
  ][modeIdx % 4];

  // Twin backlit warm-amber VU meter windows (CH 1 LEFT / CH 2 RIGHT)
  for (let ch = 0; ch < 2; ch++) {
    const mx = 18 + ch * 174;
    ctx.fillStyle = modeIdx === 3 ? '#6b5a3c' : '#f7dca0';
    ctx.fillRect(mx, 16, 156, 86);
    ctx.strokeStyle = '#111418';
    ctx.lineWidth = 3;
    ctx.strokeRect(mx, 16, 156, 86);

    // -20..0 dB black scale arc & +1..+3 dB red overload arc
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(mx + 78, 94, 56, -Math.PI * 0.80, -Math.PI * 0.34);
    ctx.stroke();

    ctx.strokeStyle = '#b91c1c';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(mx + 78, 94, 56, -Math.PI * 0.34, -Math.PI * 0.18);
    ctx.stroke();

    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 10px "Helvetica Neue", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('-20', mx + 32, 62);
    ctx.fillText('-7', mx + 60, 44);
    ctx.fillText('0', mx + 98, 43);
    ctx.fillStyle = '#b91c1c';
    ctx.fillText('+3', mx + 126, 56);
    ctx.fillStyle = '#292524';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('VU', mx + 78, 76);
  }

  // Right-side 4-digit footage counter + transport status badge
  ctx.fillStyle = '#101317';
  ctx.fillRect(368, 16, 126, 86);
  ctx.strokeStyle = '#c8a048';
  ctx.lineWidth = 2;
  ctx.strokeRect(368, 16, 126, 86);
  ctx.fillStyle = states.lamp;
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(states.ips, 431, 36);

  for (let d = 0; d < 4; d++) {
    const dx = 381 + d * 25;
    ctx.fillStyle = '#1e242c';
    ctx.fillRect(dx, 48, 21, 34);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(states.cnt[d], dx + 10.5, 72);
  }

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('AMPEX MODEL 351 · ¼-INCH MAGNETIC RECORDER · CMU ARCHIVE', 18, 126);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeShortwaveDialTexture(bandIdx = 0) {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 192;
  const ctx = c.getContext('2d');

  const active = bandIdx !== 6;
  ctx.fillStyle = active ? (bandIdx === 4 ? '#291414' : (bandIdx === 2 ? '#1e162e' : '#132229')) : '#0d1114';
  ctx.fillRect(0, 0, 640, 192);
  ctx.strokeStyle = '#c9a050';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 632, 184);

  const bands = [
    { scale: ['3.5', '7.0', '14.205 W3VC', '21.0', '28.5 MHz'], color: '#5eead4' },
    { scale: ['87.9', '88.3 WRCT BACH', '89.7', '90.5', '91.1 MHz'], color: '#fcd34d' },
    { scale: ['91.3', '91.5 SYNTHWAVE', '93.7', '96.1', '98.5 MHz'], color: '#c084fc' },
    { scale: ['101.5', '104.3 CMU LAB', '105.9', '107.1', '107.9 MHz'], color: '#86efac' },
    { scale: ['530', '640 EBS ALERT', '830', '1240', '1600 kHz'], color: '#fca5a5' },
    { scale: ['1418', '1420.405 ζ', '1421', '1423', '1425 MHz'], color: '#67e8f9' },
  ];

  bands.forEach((b, row) => {
    const ry = 26 + row * 23;
    const isSel = bandIdx === row;
    ctx.strokeStyle = isSel ? b.color : 'rgba(148, 163, 184, 0.30)';
    ctx.lineWidth = isSel ? 2.2 : 1.0;
    ctx.beginPath();
    ctx.moveTo(26, ry);
    ctx.lineTo(614, ry);
    ctx.stroke();

    for (let t = 0; t <= 24; t++) {
      const tx = 26 + (t / 24) * 588;
      ctx.beginPath();
      ctx.moveTo(tx, ry - (t % 4 === 0 ? 5 : 2.5));
      ctx.lineTo(tx, ry + (t % 4 === 0 ? 5 : 2.5));
      ctx.stroke();
    }

    ctx.fillStyle = isSel ? b.color : 'rgba(203, 213, 225, 0.40)';
    ctx.font = isSel ? 'bold 10px "Courier New", monospace' : '9px "Courier New", monospace';
    ctx.textAlign = 'center';
    b.scale.forEach((lbl, k) => {
      const lx = 54 + (k / (b.scale.length - 1)) * 532;
      ctx.fillText(lbl, lx, ry - 6);
    });
  });

  const statusTxt = [
    '14.205 MHz · W3VC CARNEGIE TECH RADIO CLUB (CW/SSB)',
    '88.3 MHz · WRCT BACH FUGUES (BWV 578 · 847 · 846 · 542)',
    '91.5 MHz · WRCT MODERN MODULAR SYNTHWAVE & ARPEGGIOS',
    '104.3 MHz · CMU COMPUTER MUSIC LAB · GENERATIVE AMBIENT',
    '640 kHz · EMERGENCY BROADCAST SYSTEM · EVACUATION VOICE',
    '1420.405 MHz · RIEMANNIAN 21-CM PRIME-HARMONIC INTERCEPT',
    'RECEIVER MUTED · B+ PLATE STANDBY · SQUELCH CLOSED',
  ][bandIdx % 7];

  ctx.fillStyle = active ? (bandIdx === 4 ? '#fecaca' : (bandIdx === 2 ? '#e9d5ff' : '#fef08a')) : '#64748b';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(statusTxt, 24, 174);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SteampunkPropSystem {
  constructor(worldData, building, textures, collabStore = null) {
    this.world = worldData;
    this.building = building;
    this.textures = textures;
    this.collabStore = collabStore;
    this.builtFloors = new Map();
    this.liftFloors = {
      baker_east: '1',
      porter_west: '1',
      adamson_lift: '1',
    };

    const podFloorY = this.building.getFloorY('1', -103.51) + 3.72;
    this.evaPodHome = {
      x: -103.51,
      y: podFloorY + 1.16,
      z: -11.46,
      floorY: podFloorY,
    };
    this.evaPodState = {
      status: 0, // 0 = docked, 1 = flying, 2 = homing
      pilotId: 0,
      pilotName: '',
      flags: 1, // bit0 = headlamps, bit1 = claws flexing, bit2 = RCS thrusting
      x: this.evaPodHome.x,
      y: this.evaPodHome.y,
      z: this.evaPodHome.z,
      yaw: 0,
      pitch: 0,
      roll: 0,
      tx: this.evaPodHome.x,
      ty: this.evaPodHome.y,
      tz: this.evaPodHome.z,
      tyaw: 0,
      tpitch: 0,
      troll: 0,
      speed: 0,
      isLocalPilot: false,
      manualClawFlex: 0,
    };
    this.evaPodRig = null;

    this.mats = {
      brass: new THREE.MeshStandardMaterial({ map: textures.brassPlateMap, color: '#d4a64a', roughness: 0.34, metalness: 0.80 }),
      brassDouble: new THREE.MeshStandardMaterial({ map: textures.brassPlateMap, color: '#d4a64a', roughness: 0.34, metalness: 0.80, side: THREE.DoubleSide }),
      brassWireframe: new THREE.MeshStandardMaterial({ color: '#c9a050', wireframe: true }),
      mercury: new THREE.MeshStandardMaterial({ color: '#cfd8e4', roughness: 0.12, metalness: 0.95 }),
      porcelain: new THREE.MeshStandardMaterial({ color: '#efe9dc', roughness: 0.28, metalness: 0.04 }),
      botanicalGreen: new THREE.MeshStandardMaterial({ color: '#2f6e44', emissive: '#0c2614', emissiveIntensity: 0.28, roughness: 0.62, side: THREE.DoubleSide }),
      copper: new THREE.MeshStandardMaterial({ map: textures.brassPlateMap, color: '#c06a44', roughness: 0.38, metalness: 0.76 }),
      darkIron: new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.62, metalness: 0.72 }),
      mahogany: new THREE.MeshStandardMaterial({ map: textures.woodDoorMap, color: '#5c361f', roughness: 0.50, metalness: 0.08 }),
      oak: new THREE.MeshStandardMaterial({ map: textures.woodDoorMap, color: '#8a5d38', roughness: 0.54, metalness: 0.06 }),
      terracotta: new THREE.MeshStandardMaterial({ map: textures.guastavinoMap, color: '#c88c66', roughness: 0.70, metalness: 0.05 }),
      parchment: new THREE.MeshStandardMaterial({ color: '#e6d8b8', roughness: 0.85, metalness: 0.02 }),
      blueprint: new THREE.MeshStandardMaterial({ color: '#1d4a7a', emissive: '#103058', emissiveIntensity: 0.45, roughness: 0.6 }),
      limestone: new THREE.MeshStandardMaterial({ map: textures.limestoneMap || textures.terrazzoMap, color: '#d4cab6', roughness: 0.86, metalness: 0.03 }),
      glassTube: new THREE.MeshPhysicalMaterial({ color: '#9ee8ff', transparent: true, opacity: 0.30, roughness: 0.08, metalness: 0.1 }),
      plasmaCyan: new THREE.MeshBasicMaterial({ color: '#78e6f5' }),
      plasmaAmber: new THREE.MeshBasicMaterial({ color: '#f5be60' }),
      plasmaRuby: new THREE.MeshBasicMaterial({ color: '#df654e' }),
      gaugeFace: new THREE.MeshBasicMaterial({ color: '#f3e7c9' }),
      bookRed: new THREE.MeshStandardMaterial({ color: '#7c2f2a', roughness: 0.75 }),
      bookGreen: new THREE.MeshStandardMaterial({ color: '#2f5741', roughness: 0.75 }),
      bookBlue: new THREE.MeshStandardMaterial({ color: '#2c4268', roughness: 0.75 }),
      bookOchre: new THREE.MeshStandardMaterial({ color: '#9b7438', roughness: 0.75 }),
      emeraldFlask: new THREE.MeshPhysicalMaterial({ color: '#3ee090', emissive: '#14663e', emissiveIntensity: 0.55, transparent: true, opacity: 0.78, roughness: 0.12, side: THREE.DoubleSide }),
      amberFlask: new THREE.MeshPhysicalMaterial({ color: '#f5b041', emissive: '#784808', emissiveIntensity: 0.5, transparent: true, opacity: 0.78, roughness: 0.12 }),
      leydenGlass: new THREE.MeshPhysicalMaterial({ color: '#64a8e8', transparent: true, opacity: 0.55, roughness: 0.12, metalness: 0.1 }),
      cardboard: new THREE.MeshStandardMaterial({ color: '#9c7d56', roughness: 0.92, metalness: 0.02 }),
      crateWood: new THREE.MeshStandardMaterial({ map: textures.crateWoodMap, color: '#c9b49a', roughness: 0.86, metalness: 0.03 }),
      suitCanvas: new THREE.MeshStandardMaterial({ color: '#cfc5b0', roughness: 0.86, metalness: 0.05 }),
      suitAccent: new THREE.MeshStandardMaterial({ color: '#9e472d', roughness: 0.65, metalness: 0.15 }),
      porcelain: new THREE.MeshStandardMaterial({ color: '#ebe6dc', roughness: 0.24, metalness: 0.04, side: THREE.DoubleSide }),
      cobaltRim: new THREE.MeshStandardMaterial({ color: '#2b4d7e', roughness: 0.30, metalness: 0.08, side: THREE.DoubleSide }),
      mineralStain: new THREE.MeshStandardMaterial({
        color: '#5a6b5c',
        transparent: true,
        opacity: 0.36,
        roughness: 0.92,
        metalness: 0.04,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      oilStain: new THREE.MeshStandardMaterial({
        color: '#1b1916',
        transparent: true,
        opacity: 0.52,
        roughness: 0.28,
        metalness: 0.22,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      projBeam: new THREE.MeshBasicMaterial({ color: '#ffe09c', transparent: true, opacity: 0.11, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      plateMats: Object.fromEntries(
        Object.entries(textures.archivalPlates || {}).map(([k, tex]) => [
          k,
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0.02 }),
        ])
      ),
    };
    this.textScreenCache = new Map();
    this.usedQuotes = new Set();
    this.usedPortraits = new Set();
    this.usedArtPlates = new Set(['orb_219_blueprint', 'riemannian_signal']);
    // Disjoint per-floor pools partitioning all 32 historical CMU photographs (1912–1996) by historical location
    // so every photograph appears at most once across the entire building regardless of floor visit order!
    this.floorPortraitPools = {
      C: [],
      B: ['otto_stern_beam', 'ibm650_porter', 'navlab5_no_hands'],
      'B.5': [],
      A: ['alan_perlis', 'porter_materials_press', 'zener_metallurgy', 'cmmp_switch', 'navlab_van', 'dante_volcano_walker'],
      '1': ['baker_guastavino_rotunda', 'henry_hornbostel', 'grace_hopper', 'dana_scott', 'morris_degroot', 'carnegie_calculators', 'andrew_baker_cluster', 'tetrad_causal_seminar'],
      '2': ['humanities_seminar', 'arthur_hamerschlag', 'richard_cyert', 'hornbostel_colonnade', 'raj_reddy', 'lycos_baker_spider', 'mach_microkernel_lab'],
      '3': ['herbert_simon', 'allen_newell', 'john_anderson', 'spice_lisp_station', 'soar_actr_coglab'],
      '4': ['w3vc_radio_shack', 'hitech_chess', 'sphinx_speech_workstation'],
    };
    this.quoteDecks = {};
    const qRand = seededRand(19001203);
    for (const [k, list] of Object.entries(ARCHIVAL_TEXTS)) {
      const deck = [...list];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(qRand() * (i + 1));
        const tmp = deck[i];
        deck[i] = deck[j];
        deck[j] = tmp;
      }
      this.quoteDecks[k] = deck;
    }
    this.setTex = createSetpieceTextures();
    this.setpieces = new SetpieceBuilder(this.mats, this.setTex);
    if (this.collabStore) this.setpieces.attachCollabStore(this.collabStore);
    this.antiquities = new AntiquitySystem(this.mats);

    this.geos = {
      gearBig: makeGearGeometry(0.60, 14, 0.08),
      gearMed: makeGearGeometry(0.38, 11, 0.07),
      gearSmall: makeGearGeometry(0.24, 8, 0.06),
      pedestal: new THREE.CylinderGeometry(0.42, 0.54, 0.85, 8),
      boiler: new THREE.CylinderGeometry(0.44, 0.44, 1.50, 14),
      pipeTall: new THREE.CylinderGeometry(0.055, 0.055, 2.35, 8),
      tubeGlass: new THREE.CylinderGeometry(0.23, 0.23, 1.40, 14),
      plasmaCore: new THREE.CylinderGeometry(0.10, 0.10, 1.20, 10),
      sphereNode: new THREE.SphereGeometry(0.11, 12, 10),
      torusRing: new THREE.TorusGeometry(0.52, 0.03, 8, 28),
    };
  }

  buildFloorProps(floorId) {
    if (this.builtFloors.has(floorId)) return this.builtFloors.get(floorId);

    const flObj = this.world.floors.find((f) => f.id === floorId);
    if (!flObj) return null;

    const group = new THREE.Group();
    group.name = `Props_${floorId}`;
    const animators = [];
    const interactables = [];
    const stairZones = [];
    const soundBeacons = [];

    // Automatically link every pushed interactable to its exact 3D prop Group for close-up inspection!
    const pendingItems = [];
    const origPush = interactables.push.bind(interactables);
    interactables.push = (...items) => {
      for (const it of items) {
        if (it && !it.inspectObj) pendingItems.push(it);
      }
      return origPush(...items);
    };
    const origAdd = group.add.bind(group);
    group.add = (...objs) => {
      const res = origAdd(...objs);
      for (const obj of objs) {
        if (!obj) continue;
        for (let k = pendingItems.length - 1; k >= 0; k--) {
          const it = pendingItems[k];
          if (Math.hypot(obj.position.x - it.x, obj.position.z - it.z) < 2.2) {
            it.inspectObj = obj;
            pendingItems.splice(k, 1);
          }
        }
      }
      return res;
    };

    const rand = seededRand(floorId.charCodeAt(0) * 9973 + 42);
    const yAt = (x) => this.building.getFloorY(floorId, x);

    // Collect stair & lift centers on this floor so room objects never collide with them
    const reservedPts = [];
    for (const st of (this.world.stairs || [])) {
      const ld = st.landings.find((l) => l.floor === floorId);
      if (ld) reservedPts.push([ld.x, ld.z]);
    }
    for (const lf of (this.world.lifts || [])) {
      const s = lf.stops.find((st) => st.floor === floorId);
      if (s) {
        reservedPts.push([s.x, s.z]);
        if (s.doorX != null && s.doorZ != null) {
          reservedPts.push([s.doorX + (s.outNx || 0) * 1.25, s.doorZ + (s.outNz || 0) * 1.25]);
        }
      }
    }

    // 1. Place Landmark Hero Set-Pieces (Grad Lounge, Myst Linking Books, 4 Harmonic Tuning-Fork Relays!)
    const landmarkRoomIds = new Set();
    const pickLandmarkRoom = (predicate, preferX = null, minWall = 1.45, minDoor = 1.55) => {
      const cands = [];
      for (const r of flObj.rooms) {
        if (r.is219Suite || landmarkRoomIds.has(r.id) || r.spaceType === 'corridor' || r.spaceType === 'stairway' || r.areaSqFt < 150) continue;
        if (!predicate(r)) continue;
        const anchor = this._bestRoomAnchor(r, minWall, minDoor, floorId);
        if (anchor) cands.push({ room: r, anchor });
      }
      if (!cands.length) return null;
      if (preferX !== null) cands.sort((a, b) => Math.abs(a.anchor.x - preferX) - Math.abs(b.anchor.x - preferX));
      else cands.sort((a, b) => b.room.areaSqFt - a.room.areaSqFt);
      landmarkRoomIds.add(cands[0].room.id);
      return cands[0];
    };

    if (floorId === '1') {
      // Reserve BH 161D (Dietrich Graduate Lounge), BH 161 (Philosophy Anteroom), & BH 161F (Sealed Asteroid Breach!)
      landmarkRoomIds.add('161D');
      landmarkRoomIds.add('161');
      landmarkRoomIds.add('161F');

      // Grad-Lounge Wake-Up Ensemble in BH 161D (panoramic North windows facing Saturn!) +
      // East Entrance Foyer (176) Visitor Logbook Lectern, Brass Station Directory Board & Shared Chalkboard (1:176)!
      this._buildEastFoyerWelcomeEnsemble(yAt, group, animators, interactables);
      // Narrative Ch. 10: Baker East Portico Harbor-Lantern & Forecourt Skiff Berth Pedestal (centered inside East Portal x = 153.37)
      reservedPts.push([152.72, -1.70]);
      this._build176EastPorticoHarborPedestal(152.72, yAt(152.72), -1.70, -Math.PI * 0.5, group, animators, interactables);
      this._buildPhilosophy161FAsteroidBreach(yAt, group, animators, interactables);
      // Linking Book I — Pittsburgh Miracle (Philosophy room on Floor 1)
      const philBook = pickLandmarkRoom((r) => (r.dept || '').toLowerCase().includes('philosophy'), null, 1.20, 1.50);
      if (philBook) {
        const { x: bx, z: bz } = philBook.anchor;
        const dYaw = this._findFacingDoorInfo(floorId, philBook.room, flObj, bx, bz)?.yaw ?? 0.4;
        this.setpieces.buildLinkingBookPedestal(bx, yAt(bx), bz, dYaw, 'pittsburgh_miracle', group, animators, interactables);
      }
      // Harmonic Relay #1 (Philosophy) & #2 (Statistics)
      const relayPhil = pickLandmarkRoom((r) => (r.dept || '').toLowerCase().includes('philosophy'), null, 1.45, 1.55);
      if (relayPhil) {
        const { x: rx, z: rz } = relayPhil.anchor;
        this.setpieces.buildHarmonicTuningForkRig(rx, yAt(rx), rz, 'relay_phil', 293.66, 'Philosophy Relay (D4)', group, animators, interactables, soundBeacons);
      }
      const relayStat = pickLandmarkRoom((r) => (r.dept || '').toLowerCase().includes('statistics'), null, 1.45, 1.55);
      if (relayStat) {
        const { x: rx, z: rz } = relayStat.anchor;
        this.setpieces.buildHarmonicTuningForkRig(rx, yAt(rx), rz, 'relay_stat', 369.99, 'Statistics Relay (F#4)', group, animators, interactables, soundBeacons);
      }
      // Porter 100 Auditorium — Linking Book II (Riemannian Signal) + giant chalkboard facing the doors!
      const aud100 = flObj.rooms.find((r) => r.id === '100' || r.spaceType === 'auditorium');
      if (aud100) {
        const bx = aud100.center[0] - 2.6, bz = aud100.center[1] + 2.0;
        const cx = aud100.center[0] + 2.8, cz = aud100.center[1] - 2.2;
        const bYaw = this._findFacingDoorInfo(floorId, aud100, flObj, bx, bz)?.yaw ?? 0.3;
        const cYaw = this._findFacingDoorInfo(floorId, aud100, flObj, cx, cz)?.yaw ?? -0.4;
        this.setpieces.buildLinkingBookPedestal(bx, yAt(aud100.center[0]), bz, bYaw, 'riemannian_signal', group, animators, interactables);
        this.setpieces.buildChalkboardEasel(cx, yAt(aud100.center[0]), cz, cYaw, 0, group, interactables);
      }
      // Room 140F (885 sf University Registrar's South Pavilion) — 1908 Lamson Brass Pneumatic-Tube Transcript Vault
      const room140F = flObj.rooms.find((r) => r.id === '140F');
      if (room140F) {
        landmarkRoomIds.add('140F');
        const vx = 51.88;
        const vz = 30.80;
        reservedPts.push([vx, vz]);
        this.setpieces.decorateRoomEnsemble(room140F, 49.30, yAt(49.30), 34.40, Math.PI, group, rand);
        this.setpieces.decorateRoomEnsemble(room140F, 54.40, yAt(54.40), 34.40, Math.PI, group, rand);
        this._buildRegistrarPneumaticVault(vx, yAt(vx), vz, Math.PI, group, animators, interactables);
      }
      // Room 107H (829 sf Porter Hall West Mechanics & Vibrations Lab) — Clarence Zener & Ernst Chladni Nodal-Plate Minigame
      const room107H = flObj.rooms.find((r) => r.id === '107H');
      if (room107H) {
        landmarkRoomIds.add('107H');
        const cx = -117.76;
        const cz = 27.08;
        reservedPts.push([cx, cz]);
        this.setpieces.decorateRoomEnsemble(room107H, -111.40, yAt(-111.40), 26.40, -Math.PI * 0.5, group, rand);
        this.setpieces.decorateRoomEnsemble(room107H, -123.60, yAt(-123.60), 24.40, Math.PI * 0.5, group, rand);
        this.antiquities.buildChladniPlateBench(cx, yAt(cx), cz, 0.0, group, animators, interactables, { isLandmark107H: true });
      }
    } else if (floorId === 'A') {
      // Level A Subterranean Spine — Linking Book III & Harmonic Relay #3 (CEE / Engineering)
      const lvlABook = pickLandmarkRoom((r) => r.spaceType === 'auditorium' || r.areaSqFt > 350, null, 1.25, 1.55);
      if (lvlABook) {
        const { x: bx, z: bz } = lvlABook.anchor;
        const dYaw = this._findFacingDoorInfo(floorId, lvlABook.room, flObj, bx, bz)?.yaw ?? 0.2;
        this.setpieces.buildLinkingBookPedestal(bx, yAt(bx), bz, dYaw, 'dietrich_alchemy', group, animators, interactables);
      }
      const relayEng = pickLandmarkRoom((r) => (r.dept || '').toLowerCase().includes('civil') || (r.dept || '').toLowerCase().includes('mechanical') || r.spaceType === 'lab', null, 1.45, 1.55);
      if (relayEng) {
        const { x: rx, z: rz } = relayEng.anchor;
        this.setpieces.buildHarmonicTuningForkRig(rx, yAt(rx), rz, 'relay_eng', 440.0, 'Level A Engineering Relay (A4)', group, animators, interactables, soundBeacons);
        if (relayEng.room.id === 'A27B') {
          const tx = -58.35;
          const tz = -10.15;
          reservedPts.push([tx, tz]);
          this._buildAcousticPolishingTrolley(tx, yAt(tx), tz, 0.42, group, animators, interactables);
          this._buildFrahmRelayTrunkBoard(-58.40, yAt(-58.40), -6.294, Math.PI, group, animators, interactables);
        }
      }
      // Room A7C (1,114 sf Mechanical Engineering West Bay) — Hans Moravec's 1983 CMU "Pluto" Autonomous Sonar/Stereo Rover
      const roomA7C = flObj.rooms.find((r) => r.id === 'A7C');
      if (roomA7C) {
        const rx = -152.60;
        const rz = 36.80;
        reservedPts.push([rx, rz]);
        this.setpieces.decorateRoomEnsemble(roomA7C, -156.40, yAt(-156.40), 39.20, -0.35, group, rand);
        this._buildCMUPlutoAutonomousRover(rx, yAt(rx), rz, -0.35, group, animators, interactables);
      }
      // Room A55A (393 sf Baker East Level A Machine Room, adjacent to A55B C.mmp Crossbar Photo) —
      // 1975 Carnegie Mellon C.mmp 16x16 Crossbar & DEC PDP-11/45 HYDRA Descriptor Minigame (?v=162)
      const roomA55A = flObj.rooms.find((r) => r.id === 'A55A');
      if (roomA55A) {
        landmarkRoomIds.add('A55A');
        const px = 119.10;
        const pz = 35.10;
        reservedPts.push([px, pz]);
        this.setpieces.decorateRoomEnsemble(roomA55A, 115.55, yAt(115.55), 33.40, Math.PI * 0.5, group, rand);
        this.antiquities.buildPDP11Rack(px, yAt(px), pz, Math.PI, group, animators, interactables, { isLandmarkA55A: true });
      }
      soundBeacons.push({ x: 20, z: 0, kind: 'hydraulic', radius: 55, active: true });
      soundBeacons.push({ x: -30, z: 0, kind: 'warning', radius: 48, active: true });
    } else if (floorId === '2') {
      // Room 208D Landmark — Scientist John Miller fiddling with his Agent-Based Apparatus!
      const room208D = flObj.rooms.find((r) => r.id === '208D');
      if (room208D) {
        landmarkRoomIds.add('208D');
        const anchor208D = this._bestRoomAnchor(room208D, 1.15, 1.45, floorId) || { x: room208D.center[0], z: room208D.center[1] };
        const mx = anchor208D.x;
        const mz = anchor208D.z;
        const my = yAt(mx);
        const dYaw = this._findFacingDoorInfo(floorId, room208D, flObj, mx, mz)?.yaw ?? -2.35;
        this.setpieces.decorateRoomEnsemble(room208D, mx, my, mz, dYaw, group, rand);
        this.antiquities.buildJohnMiller208D(mx, my, mz, dYaw, group, animators, interactables, this.setpieces);
      }

      // Room 222D Landmark — Giant Water-Powered Computer (MONIAC-IX Hydraulic Integrator)!
      const room222D = flObj.rooms.find((r) => r.id === '222D');
      if (room222D) {
        landmarkRoomIds.add('222D');
        const wx = -70.00;
        const wz = 33.48;
        const wy = yAt(wx);
        this.antiquities.buildGiantWaterComputer222D(wx, wy, wz, 0.0, group, animators, interactables);
        soundBeacons.push({ x: wx, z: wz, kind: 'hydraulic', radius: 18, active: true });
      }

      // Room 255A Classroom Landmark — Wall-Mounted "Grand Unified Station" Slate Blackboard!
      const room255A = flObj.rooms.find((r) => r.id === '255A');
      if (room255A) {
        landmarkRoomIds.add('255A');
        const bbx = 102.82;
        const bbz = -11.45;
        const bby = yAt(bbx);
        this.setpieces.buildGrandUnifiedBlackboard(bbx, bby, bbz, Math.PI * 0.5, group, interactables);
        // Set lecture podium & seminar chairs back toward center-east so the full blackboard sightline is wide open!
        this._buildLecturePodium(105.6, yAt(105.6), -13.2, Math.PI * 0.5, group, animators, interactables);
        this.setpieces.decorateRoomEnsemble(room255A, 108.4, yAt(108.4), -11.6, -Math.PI * 0.5, group, rand);
      }

      // Floor 2 — Harmonic Relay #4 (History / English) + Suite 219 Blueprint Linking Book right outside 219!
      const relayHist = pickLandmarkRoom((r) => (r.dept || '').toLowerCase().includes('history') || (r.dept || '').toLowerCase().includes('english'), null, 1.45, 1.55);
      if (relayHist) {
        const { x: rx, z: rz } = relayHist.anchor;
        this.setpieces.buildHarmonicTuningForkRig(rx, yAt(rx), rz, 'relay_hist', 587.33, 'Upper Archive Relay (D5)', group, animators, interactables, soundBeacons);
        if (relayHist.room.id === '254') {
          // Narrative Ch. 10: Apprentice T. Sato's Abandoned 03:31 Oak Library Step-Stool, Unbuckled D5 Clamp & Stroboscope
          const sx = 103.98;
          const sz = 12.68;
          reservedPts.push([rx, rz], [sx, sz]);
          this._build254SatoArchiveStepStool(sx, yAt(sx), sz, 0.58, group, animators, interactables);
        }
      }
      if (this.world.orb219) {
        const bx = this.world.orb219.x + 6.0;
        const bz = this.world.orb219.z + 2.6;
        this.setpieces.buildLinkingBookPedestal(bx, yAt(bx), bz, -Math.PI * 0.5, 'orb_219_blueprint', group, animators, interactables);
        // Framed Nano-Banana plates flanking the 219 Suite Rotunda!
        this.setpieces.buildCustomArtDisplay(this.world.orb219.x - 5.2, yAt(this.world.orb219.x - 5.2), this.world.orb219.z - 4.2, 0.7, 'orb_219_blueprint', 'Suite 219 Containment Rotunda Cross-Section', group, interactables);
        this.setpieces.buildCustomArtDisplay(this.world.orb219.x - 5.2, yAt(this.world.orb219.x - 5.2), this.world.orb219.z + 4.2, 2.4, 'riemannian_signal', 'Intercepted Riemannian Prime-Harmonic Spectrum', group, interactables);
      }
      // Room 233A (241 sf CMU Press) — Porter Garnett's 1923 "Laboratory Press" Cast-Iron Albion Hand Press
      const room233A = flObj.rooms.find((r) => r.id === '233A');
      if (room233A) {
        landmarkRoomIds.add('233A');
        const px = 15.90;
        const pz = -9.09;
        reservedPts.push([px, pz]);
        this._buildLaboratoryPressAlbion(px, yAt(px), pz, 0.0, group, animators, interactables);
      }
      // Room 225C (848 sf History Gallery) — 1875 Edgar Thomson / Monongahela Bessemer Converter Diorama Table
      const room225C = flObj.rooms.find((r) => r.id === '225C');
      if (room225C) {
        landmarkRoomIds.add('225C');
        const hx = -48.12;
        const hz = -11.30;
        reservedPts.push([hx, hz]);
        this.setpieces.decorateRoomEnsemble(room225C, -53.60, yAt(-53.60), -13.60, 0.0, group, rand);
        this.setpieces.decorateRoomEnsemble(room225C, -44.40, yAt(-44.40), -13.60, 0.0, group, rand);
        this._buildPittsburghBessemerDiorama(hx, yAt(hx), hz, 0.0, group, animators, interactables);
      }
    } else if (floorId === 'C') {
      // Sub-Basement Level C (y = -17.6m) Landmarks:
      // 1) Room C4 — Severed Hamerschlag Hall Steam-Tunnel Pressure Bulkhead & Deep-Space Viewport
      const roomC4 = flObj.rooms.find((r) => r.id === 'C4');
      if (roomC4) {
        const bx = -100.81;
        const bz = -33.74;
        reservedPts.push([bx, -33.10]);
        this._buildHamerschlagTunnelBulkhead(bx, yAt(bx), bz, 0.0, group, animators, interactables);
      }
      // 2) Room C1 — Orbital Separation Seismograph & Bedrock-Shear Strip-Chart Drum facing C3 double doors
      const sx = -95.60;
      const sz = -25.40;
      reservedPts.push([sx, sz]);
      this._buildOrbitalSeparationSeismograph(sx, yAt(sx), sz, -Math.PI * 0.5, group, animators, interactables);
      soundBeacons.push({ x: sx, z: sz, kind: 'hydraulic', radius: 24, active: true });
      // 3) Narrative Ch. 9: Room C2 (Steam-Tunnel Watchman's Vault Office) — Passive L4 Helmholtz Bell-Jar & Cutaway Cupola Blueprint
      const roomC2 = flObj.rooms.find((r) => r.id === 'C2');
      if (roomC2) {
        landmarkRoomIds.add('C2');
        reservedPts.push([-86.42, -15.48]);
        this._buildC2TunnelMasterDraftingDesk(-86.42, yAt(-86.42), -15.48, 0.0, group, animators, interactables);
      }
    } else if (floorId === 'B') {
      // Basement Level B (y = -8.8m) Porter Hall Subterranean Research Vault Landmarks:
      // 1) Room B6 (810 sf Lab) — Otto Stern's 1933–1945 Carnegie Tech Molecular-Beam & Velocity-Selector Vacuum Bench
      const roomB6 = flObj.rooms.find((r) => r.id === 'B6');
      if (roomB6) {
        landmarkRoomIds.add('B6');
        const sx = -117.40;
        const sz = 15.10;
        const cx = -114.60;
        const cz = 10.42;
        reservedPts.push([sx, sz], [cx, cz]);
        this.setpieces.decorateRoomEnsemble(roomB6, -121.40, yAt(-121.40), 15.10, Math.PI * 0.5, group, rand);
        this._buildOttoSternMolecularBeamBench(sx, yAt(sx), sz, Math.PI * 0.5, group, animators, interactables);
        this._buildSternHyperfineChronometerDesk(cx, yAt(cx), cz, 0.0, group, animators, interactables);
        this._buildSternHyperfineWallSlate(-114.60, yAt(-114.60), 9.736, 0.0, group, interactables);
        soundBeacons.push({ x: sx, z: sz, kind: 'riemann', radius: 19, active: true });
      }
      // 2) Room B7 (1,143 sf CEE Lab) — Harold A. Thomas Glass-Walled Hydraulic Tilting Flume & Monongahela Weir Tank
      const roomB7 = flObj.rooms.find((r) => r.id === 'B7');
      if (roomB7) {
        landmarkRoomIds.add('B7');
        const fx = -136.00;
        const fz = 26.20;
        reservedPts.push([fx, fz]);
        this.setpieces.decorateRoomEnsemble(roomB7, -129.40, yAt(-129.40), 27.60, 0.0, group, rand);
        this.setpieces.decorateRoomEnsemble(roomB7, -142.80, yAt(-142.80), 27.60, 0.0, group, rand);
        this._buildThomasHydraulicFlume(fx, yAt(fx), fz, 0.0, group, animators, interactables);
        soundBeacons.push({ x: fx, z: fz, kind: 'hydraulic', radius: 22, active: true });
      }
    } else if (floorId === 'B.5') {
      // Mezzanine Level B.5 (y = -13.2m) Hull-Trim & Attitude Control Landmarks:
      // 1) Room B50 (963 sf Mezzanine Gallery) — 3-Axis Cardan-Gimballed Station Attitude Gyrostat
      const roomB50 = flObj.rooms.find((r) => r.id === 'B50');
      if (roomB50) {
        const gx = -102.60;
        const gz = -24.63;
        reservedPts.push([gx, gz]);
        this._buildStationAttitudeGyrostat(gx, yAt(gx), gz, 0.0, group, animators, interactables);
        soundBeacons.push({ x: gx, z: gz, kind: 'hydraulic', radius: 18, active: true });
      }
      // 2) Room B48 (178 sf Chief Watch-Engineer's Office) — Pneumatic Speaking-Tube, 2.65° Hornbostel Trim Desk & Inclined-Axis Blueprint
      const roomB48 = flObj.rooms.find((r) => r.id === 'B48');
      if (roomB48) {
        landmarkRoomIds.add('B48');
        const dx = -100.80;
        const dz = -17.20;
        reservedPts.push([dx, dz]);
        this._buildChiefEngineerTrimDesk(dx, yAt(dx), dz, -1.25, group, animators, interactables);
        this._buildHornbostelInclinedAxisBlueprint(-98.182, yAt(-98.182), -17.20, -Math.PI * 0.5, group, interactables);
      }
    } else if (floorId === '3') {
    // 1.15m -> 0.85m), while Floor 3's 319 Gallery sits cleanly open above!
      landmarkRoomIds.add('319');
      // Narrative Ch. 8: Six-Pen Leeds & Northrup Harmonic Strip-Chart Chronograph on Suite 319 East Overlook
      this._build319HarmonicChronographRecorder(-109.72, yAt(-109.72), -2.04, Math.PI * 0.5, group, animators, interactables);
      // Narrative Ch. 8: Room 319H SDS Hoistway Threshold Lounge — 03:49 Emergency Quorum Table, Torn Chart & Condorcet Slate
      const room319H = flObj.rooms.find((r) => r.id === '319H');
      if (room319H) {
        landmarkRoomIds.add('319H');
        reservedPts.push([-101.60, -1.58]);
        this._build319HQuorumTable(-101.60, yAt(-101.60), -1.58, 0, group, interactables);
      }
      // Room 380 — Open Upper Elevator Hoistway Shaft (no 3rd-floor lift stop; drop through cab roof escape hatch to Floor 2!)
      const room380 = flObj.rooms.find((r) => r.id === '380');
      if (room380) {
        landmarkRoomIds.add('380');
        this._build380OpenHoistwayShaft(yAt, group, animators, interactables);
      }
      // Floor 3 (y = +8.8m) SDS & Psychology Historical Landmarks:
      // 1) Room 321 East Sky-Gallery (Social & Decision Sciences) — Simon, Newell & Shaw's 1956 "Logic Theorist" Console
      const room321 = flObj.rooms.find((r) => r.id === '321');
      if (room321) {
        const lx = -75.80;
        const lz = -8.95;
        reservedPts.push([lx, lz]);
        this._buildLogicTheoristConsole(lx, yAt(lx), lz, -Math.PI * 0.5, group, animators, interactables);
        soundBeacons.push({ x: lx, z: lz, kind: 'telegraph', radius: 20, active: true });
      }
      // 2) Room 332P South Glass Pavilion (Psychology) — Bingham / Just & Carpenter Mirror Tachistoscope & Saccade Rig
      const room332P = flObj.rooms.find((r) => r.id === '332P');
      if (room332P) {
        landmarkRoomIds.add('332P');
        const px = 5.40;
        const pz = 32.20;
        reservedPts.push([px, pz]);
        this.setpieces.decorateRoomEnsemble(room332P, 1.40, yAt(1.40), 34.00, Math.PI, group, rand);
        this.setpieces.decorateRoomEnsemble(room332P, 9.40, yAt(9.40), 34.00, Math.PI, group, rand);
        this._buildPsychologyTachistoscopeRig(px, yAt(px), pz, Math.PI, group, animators, interactables);
      }
    } else if (floorId === '4') {
      // Floor 4 Observatory Attic (y = +13.2m) Landmarks:
      // 1) Room 434 (3-sided glass West Attic Pavilion) — John A. Brashear 9-Inch Equatorial Refractor & Clockwork Governor
      const room434 = flObj.rooms.find((r) => r.id === '434');
      if (room434) {
        landmarkRoomIds.add('434');
        const tx = -1.20;
        const tz = 3.44;
        reservedPts.push([tx, tz]);
        this.setpieces.decorateRoomEnsemble(room434, tx, yAt(tx), tz, Math.PI * 0.5, group, rand);
        this._buildBrashearEquatorialRefractor(tx, yAt(tx), tz, 0.35, group, animators, interactables);
        this._buildBrashearBlinkComparatorDesk(1.95, yAt(1.95), 1.75, 0.0, group, animators, interactables);
        reservedPts.push([1.95, 1.75]);
      }
      // 2) Combined Room 446H + 446G (East Observatory Lab) — W3VC Carnegie Tech Radio Club (est. 1913) Deep-Space CW Beacon
      const room446G = flObj.rooms.find((r) => r.id === '446G');
      const room446H = flObj.rooms.find((r) => r.id === '446H');
      if (room446G && room446H) {
        landmarkRoomIds.add('446G');
        landmarkRoomIds.add('446H');
        const wx = 91.67;
        const wz = 4.10;
        reservedPts.push([wx, wz]);
        this.setpieces.decorateRoomEnsemble(room446G, 94.4, yAt(94.4), 3.6, Math.PI, group, rand);
        this.setpieces.decorateRoomEnsemble(room446H, 88.9, yAt(88.9), 3.6, Math.PI, group, rand);
        this._buildW3VCDeepSpaceStation(wx, yAt(wx), wz, Math.PI, group, animators, interactables);
        // Narrative Ch. 9: Room 446G East Window Bench — Guard-Band Ephemeris Plotter & Tug #3 All-Clear CW Return Receiver
        reservedPts.push([96.36, 5.10]);
        this._build446GTugTelemetryPlotter(96.36, yAt(96.36), 5.10, -Math.PI * 0.5, group, animators, interactables);
        soundBeacons.push({ x: wx, z: wz, kind: 'telegraph', radius: 22, active: true });
      }
    }

    // 1b. Shared Writable Slate Chalkboards in ALL Classrooms & Lecture Auditoriums (Floors A, 1, 2, 3)
    this._placeClassroomChalkboards(flObj, floorId, group, interactables, yAt);

    // 2. Department-specific objects, CAD sculptures, archival projectors & companion scholar ensembles
    for (let i = 0; i < flObj.rooms.length; i++) {
      const room = flObj.rooms[i];
      if (room.is219Suite || landmarkRoomIds.has(room.id)) continue;

      if (room.spaceType === 'corridor') {
        if (room.areaSqFt >= 120) {
          this._decorateCorridor(room, flObj, floorId, reservedPts, group, animators, interactables, soundBeacons, yAt, rand);
        }
        continue;
      }

      const isAmenityRoom = room.spaceType === 'restroom' || room.spaceType === 'food';
      const isMaintSpace =
        room.spaceType === 'mechanical' ||
        room.spaceType === 'utility' ||
        room.spaceType === 'telecom';
      if (
        room.spaceType === 'stairway' ||
        room.spaceType === 'elevator' ||
        (!isAmenityRoom && !isMaintSpace && room.areaSqFt < 85) ||
        ((isAmenityRoom || isMaintSpace) && room.areaSqFt < 16)
      ) continue;

      if (room.spaceType === 'restroom') {
        this._decorateRestroomWalls(room, flObj, floorId, group, animators, interactables, yAt, rand);
      } else if (isMaintSpace) {
        this._decorateMechanicalSpace(room, flObj, floorId, reservedPts, group, animators, interactables, yAt, rand);
      }

      const anchor = (isAmenityRoom || isMaintSpace)
        ? (this._bestRoomAnchor(room, 0.72, 1.15, floorId) || this._bestRoomAnchor(room, 0.42, 0.78, floorId))
        : (this._bestRoomAnchor(room, 0.96, 1.35, floorId) || this._bestRoomAnchor(room, 0.78, 1.15, floorId));
      if (!anchor) continue;
      const { x: cx, z: cz, wallClear } = anchor;
      const cy = yAt(cx);

      // Keep spawn entrance and stair/lift landings clear for regular rooms
      if (floorId === '1' && Math.hypot(cx - this.world.spawn.x, cz - this.world.spawn.z) < 5.5) continue;
      if (reservedPts.some(([rx, rz]) => Math.hypot(cx - rx, cz - rz) < ((isAmenityRoom || isMaintSpace) ? 2.3 : 4.2))) continue;

      const yaw = rand() * Math.PI * 2;
      const doorInfo = this._findFacingDoorInfo(floorId, room, flObj, cx, cz);
      const doorYaw = doorInfo ? doorInfo.yaw : yaw;
      const doorDist = doorInfo ? doorInfo.dist : 2.5;
      this.setpieces.decorateRoomEnsemble(room, cx, cy, cz, yaw, group, rand);
      this._placeDepartmentPiece(floorId, room, cx, cy, cz, yaw, doorYaw, doorDist, group, animators, interactables, soundBeacons, rand, wallClear);
    }

    // 2b. Dropped correspondence letters to/from historical CMU figures across rooms & hallways
    this._placeFloorCorrespondence(flObj, floorId, reservedPts, group, interactables, yAt, rand);

    // 2. Baker Ground Floor Entrance: keep the double-height Guastavino foyer & Philosophy/Advising glass storefronts clear!
    if (floorId === '1') {
      // Regulator lever mounted on the solid cream-brick balcony bridge pier
      this._buildInteractiveLever(138.85, yAt(138.85), 1.66, Math.PI, 'Corridor Regulator Lever', group, animators, interactables);

      // Evacuation clutter placed west of the balcony bridge along the main Baker corridor spine
      this._buildEvacuationLuggage(136.4, yAt(136.4), 1.05, Math.PI - 0.15, group, rand);
      this._buildEvacuationBarrier(124.2, yAt(124.2), -0.35, Math.PI + 0.12, group, animators, soundBeacons, false);
      this._buildSpilledBookCart(126.8, yAt(126.8), -5.35, 0.15, group, rand);

      // Abandoned Riemann zeta sculpture, revolving chalkboard & samovar along the Baker spine west of the stairwell
      this._buildZetaSculpture(122.6, yAt(122.6), -2.4, 0.35, group, animators, interactables);
      this._buildRollingChalkboard(118.4, yAt(118.4), -4.85, 0.18, 0, group, animators, interactables);
      this._buildTeaSamovarCart(121.0, yAt(121.0), -3.35, 0.25, group, animators, interactables);

      // Smaller framed "Making Math" course poster hung flush on the south foyer brick wall (edge 232, west of the corkboard display case)
      this._buildMakingMathPoster(141.18, yAt(141.18), 2.275, Math.PI, 0, false, group, interactables);
      this._scatterMakingMathFlyers(141.18, yAt(141.18), 1.88, 2, group, rand);

      // Ground-floor vintage green-phosphor CRT display showing live Akdeniz GPU cluster jobs & tok/sec (edge 191, west of north corkboard)
      this._buildAkdenizClusterMonitor(141.18, yAt(141.18), -5.66, 0, group, animators, interactables);

      // First Dean's Office room on the left when entering Baker Hall (BH 160 · Dietrich College Dean's Office):
      // Wide brass & mahogany GitHub Commit Revision Panel mounted on the south wall facing the storefront entrance!
      this._buildGithubCommitsPanel(146.85, yAt(146.85), 5.685, Math.PI - 0.0065, group, animators, interactables);

      // Further down the main Floor 1 Baker Hall corridor (west of Room 152 & swivel chair, south wall edge 230):
      // Old-style dark phosphor System Health Display Board showing live ganesha.html SYSTEM diagnostics!
      this._buildGaneshaSystemBoard(90.60, yAt(90.60), 0.305, Math.PI, group, animators, interactables);

      // Rideable Baker Hall downhill swivel office chair placed past the Riemann sculpture & rolling chalkboard on the open corridor run!
      this._buildRollingOfficeChair(113.5, yAt(113.5), -1.83, -Math.PI * 0.5, floorId, group, interactables);
    }
    if (floorId === '2') {
      // Second-floor rideable Baker Hall gravity swivel office chair on the open corridor spine!
      this._buildRollingOfficeChair(113.5, yAt(113.5), -1.83, -Math.PI * 0.5, floorId, group, interactables);
    }

    // 3. VERTICAL BRASS & IRON LADDERS WITH CEILING & FLOOR HATCHES
    for (const st of (this.world.stairs || [])) {
      const idx = st.landings.findIndex((l) => l.floor === floorId);
      if (idx === -1) continue;
      const cur = st.landings[idx];
      const below = idx > 0 ? st.landings[idx - 1] : null;
      const above = idx < st.landings.length - 1 ? st.landings[idx + 1] : null;
      this._buildStaircase(cur, above, below, st, group, interactables, stairZones, yAt);
    }

    // 4. Walk-In Wall Passenger Lifts (Recessed Cabs + Corridor Call Plates)
    for (const lift of (this.world.lifts || [])) {
      const stop = lift.stops.find((s) => s.floor === floorId);
      if (!stop) continue;
      this._buildLiftStation(stop, floorId, lift, group, animators, interactables, yAt);
    }

    // 5. The Two-Story 219 / 319 Suite Massive Glowing Orb & Containment Spire (visible & interactive on BOTH Floor 2 & Floor 3!)
    if ((floorId === '2' || floorId === '3') && this.world.orb219) {
      const ox = -116.80;
      const oz = -2.69;
      const oy2 = this.building.getFloorY('2', ox);
      this._build219SuiteMassiveOrb(ox, oy2, oz, group, animators, interactables, floorId === '3');
      soundBeacons.push({ x: ox + 8, z: oz, kind: 'riemann', radius: 34 });
    }
    // Baker Entrance subtle warning chime & radio signal near east portico on Floor 1
    if (floorId === '1') {
      soundBeacons.push({ x: this.world.spawn.x - 14, z: this.world.spawn.z, kind: 'warning', radius: 28 });
    }

    // Fallback bind for any interactable whose builder added its Group before pushing to interactables
    for (const it of interactables) {
      if (it.inspectObj) continue;
      let bestCh = null;
      let bestD = 2.2;
      for (const ch of group.children) {
        if (!ch || !ch.isGroup) continue;
        const d = Math.hypot(ch.position.x - it.x, ch.position.z - it.z);
        if (d < bestD) {
          bestD = d;
          bestCh = ch;
        }
      }
      if (bestCh) it.inspectObj = bestCh;
    }

    const built = { group, animators, interactables, stairZones, soundBeacons };
    this.builtFloors.set(floorId, built);
    return built;
  }

  // =========================================================================
  // DEPARTMENT-SPECIFIC ROOM OBJECTS, ARCHIVAL TEXT PROJECTORS & INSTRUMENTS
  // =========================================================================
  _placeClassroomChalkboards(flObj, floorId, group, interactables, yAt) {
    if (!flObj || !flObj.rooms) return;
    const wallFixtures = this.building.builtFloors?.get(floorId)?.wallFixtures || [];

    for (const room of flObj.rooms) {
      const isClassroom =
        (room.spaceType === 'classroom' || room.spaceType === 'auditorium') &&
        (room.areaSqFt || 0) >= 140;
      if (!isClassroom) continue;

      let best = null;
      for (const edge of (room.edges || [])) {
        if (edge.exterior || edge.len < 1.85) continue;
        const dx = (edge.x2 - edge.x1) / edge.len;
        const dz = (edge.z2 - edge.z1) / edge.len;
        const inx = -edge.nx;
        const inz = -edge.nz;

        const blocked = [];
        for (const op of (edge.openings || [])) {
          const half = op.width * 0.5 + 0.42;
          blocked.push([op.t * edge.len - half, op.t * edge.len + half]);
        }
        // Keep 255A's landmark "Grand Unified Station" blackboard wall completely clear
        if (floorId === '2' && room.id === '255A') {
          const proj = (102.82 - edge.x1) * dx + (-11.45 - edge.z1) * dz;
          const perp = Math.hypot(edge.x1 + dx * proj - 102.82, edge.z1 + dz * proj - (-11.45));
          if (perp < 1.25) blocked.push([proj - 2.15, proj + 2.15]);
        }
        // Avoid existing wall sconces / corkboards / flyers on the same classroom wall face
        for (const wf of wallFixtures) {
          if ((wf.nx * inx + wf.nz * inz) <= 0.35) continue;
          const proj = (wf.x - edge.x1) * dx + (wf.z - edge.z1) * dz;
          if (proj < -0.5 || proj > edge.len + 0.5) continue;
          const perp = Math.hypot(edge.x1 + dx * proj - wf.x, edge.z1 + dz * proj - wf.z);
          if (perp < 0.45) {
            const pad = (wf.halfSpan || 0.25) + 0.28;
            blocked.push([proj - pad, proj + pad]);
          }
        }
        blocked.sort((a, b) => a[0] - b[0]);

        let cur = 0.25;
        const spans = [];
        for (const [b0, b1] of blocked) {
          if (b0 - cur >= 1.65) spans.push([cur, b0]);
          if (b1 > cur) cur = b1;
        }
        if (edge.len - 0.25 - cur >= 1.65) {
          spans.push([cur, edge.len - 0.25]);
        }

        for (const [s0, s1] of spans) {
          const len = s1 - s0;
          const mid = (s0 + s1) * 0.5;
          const wx = edge.x1 + dx * mid;
          const wz = edge.z1 + dz * mid;
          if (!this._pointInPoly(wx + inx * 0.75, wz + inz * 0.75, room.polygon)) continue;
          if (!best || len > best.len) {
            best = { len, x: wx, z: wz, inx, inz, yaw: Math.atan2(inx, inz) };
          }
        }
      }

      if (best) {
        const res = this.setpieces.buildSharedClassroomChalkboard(
          best.x,
          yAt(best.x),
          best.z,
          best.yaw,
          best.len,
          floorId,
          room,
          group,
          interactables,
          false
        );
        room._chalkboardPt = [best.x, best.z];
        wallFixtures.push({
          x: best.x,
          z: best.z,
          nx: best.inx,
          nz: best.inz,
          halfSpan: res.halfSpan,
          kind: 'chalkboard',
        });
      } else {
        const fallback = this._bestRoomAnchor(room, 0.95, 1.35, floorId) || { x: room.center[0], z: room.center[1] };
        const fYaw = this._findFacingDoorInfo(floorId, room, flObj, fallback.x, fallback.z)?.yaw ?? 0;
        this.setpieces.buildSharedClassroomChalkboard(
          fallback.x,
          yAt(fallback.x),
          fallback.z,
          fYaw,
          2.4,
          floorId,
          room,
          group,
          interactables,
          true
        );
        room._chalkboardPt = [fallback.x, fallback.z];
      }
    }
  }

  _deptTextKey(dept) {
    if (dept.includes('philosophy')) return 'philosophy';
    if (dept.includes('history')) return 'history';
    if (dept.includes('english') || dept.includes('press')) return 'english';
    if (dept.includes('languages') || dept.includes('linguistic')) return 'languages';
    if (dept.includes('statistics')) return 'statistics';
    if (dept.includes('civil') || dept.includes('environmental')) return 'civil';
    if (dept.includes('psychology') || dept.includes('neuroscience')) return 'psychology';
    if (dept.includes('social & decision')) return 'sds';
    if (dept.includes('architecture') || dept.includes('design')) return 'architecture';
    if (dept === 'classroom' || dept.includes('enrollment')) return 'dietrich';
    if (dept.includes('dean') || dept.includes('provost') || dept.includes('registrar')) return 'dietrich';
    if (dept.includes('mechanical') || dept.includes('electrical') || dept.includes('network') || dept.includes('cluster') || dept.includes('cabling') || dept.includes('telecom') || dept.includes('fms')) return 'engineering';
    return 'dietrich';
  }

  _drawUniqueQuote(tKey) {
    const deck = this.quoteDecks[tKey] || this.quoteDecks.dietrich || [];
    while (deck.length > 0) {
      const cand = deck.pop();
      const qid = `${cand.author}|${cand.work}|${cand.excerpt.slice(0, 32)}`;
      if (!this.usedQuotes.has(qid)) {
        this.usedQuotes.add(qid);
        return cand;
      }
    }
    return null;
  }

  _drawUniquePortrait(floorId, preferredKey = null) {
    const pool = this.floorPortraitPools[floorId] || [];
    if (preferredKey && pool.includes(preferredKey) && !this.usedPortraits.has(preferredKey)) {
      this.usedPortraits.add(preferredKey);
      return preferredKey;
    }
    for (const k of pool) {
      if (!this.usedPortraits.has(k)) {
        this.usedPortraits.add(k);
        return k;
      }
    }
    return null;
  }

  _drawUniqueArtPlate(preferredKey = null) {
    const all = ['pittsburgh_miracle', 'miami_gaiasphere', 'dietrich_alchemy', 'alienist_mindmap'];
    if (preferredKey && !this.usedArtPlates.has(preferredKey)) {
      this.usedArtPlates.add(preferredKey);
      return preferredKey;
    }
    for (const k of all) {
      if (!this.usedArtPlates.has(k)) {
        this.usedArtPlates.add(k);
        return k;
      }
    }
    return null;
  }

  _hasInteriorLOS(room, ax, az, bx, bz) {
    const samples = [0.15, 0.30, 0.45, 0.60, 0.75, 0.88];
    for (const t of samples) {
      const sx = ax + (bx - ax) * t;
      const sz = az + (bz - az) * t;
      if (!this._pointInPoly(sx, sz, room.polygon)) return false;
      if (room.holes) {
        for (const h of room.holes) {
          if (this._pointInPoly(sx, sz, h)) return false;
        }
      }
    }
    return true;
  }

  _getRoomDoorCandidates(floorId, room, flObj = null) {
    const builtFloor = floorId ? this.building.builtFloors?.get(floorId) : null;
    const cands = builtFloor?.roomOpenings?.get(room.id);
    if (cands && cands.length > 0) return cands;
    const fallback = [];
    for (const e of (room.edges || [])) {
      if (!e.openings || !e.openings.length || e.len < 0.05) continue;
      const nb = (e.neighbor != null && flObj && flObj.rooms) ? flObj.rooms[e.neighbor] : null;
      for (const op of e.openings) {
        fallback.push({
          x: e.x1 + (e.x2 - e.x1) * op.t,
          z: e.z1 + (e.z2 - e.z1) * op.t,
          width: op.width || 1.0,
          partnerType: nb ? (nb.spaceType || '') : '',
        });
      }
    }
    return fallback;
  }

  _findFacingDoorInfo(floorId, room, flObj, cx, cz) {
    const cands = this._getRoomDoorCandidates(floorId, room, flObj);
    let best = null;
    let bestScore = -Infinity;
    for (const op of cands) {
      const dist = Math.hypot(op.x - cx, op.z - cz);
      if (dist < 0.12) continue;
      const isCorr = op.partnerType === 'corridor' || op.partnerType === 'stairway';
      const isPublic = op.partnerType === 'lounge' || op.partnerType === 'study';
      const clearLOS = this._hasInteriorLOS(room, cx, cz, op.x, op.z);
      const score = (clearLOS ? 500 : 0) + (isCorr ? 200 : (isPublic ? 80 : 0)) + Math.min(op.width || 1, 2.5) * 4 - dist * 3.5;
      if (score > bestScore) {
        bestScore = score;
        best = { yaw: Math.atan2(op.x - cx, op.z - cz), dist, x: op.x, z: op.z, clearLOS };
      }
    }
    return best;
  }

  _placeDepartmentPiece(floorId, room, cx, cy, cz, yaw, doorYaw, doorDist, group, animators, interactables, soundBeacons, rand, wallClear = 2.0) {
    const dept = (room.dept || '').toLowerCase();
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const isCompactRoom = wallClear < 1.32;

    if (room.spaceType === 'auditorium') {
      this._buildLecturePodium(cx, cy, cz, yaw, group, animators, interactables);
      this._buildTapeDeck(cx + 2.2, cy, cz - 1.2, yaw, 'Looping Lecture Tape', group, animators, interactables, soundBeacons);
      return;
    }

    if (room.spaceType === 'restroom') {
      this._buildRestroomPlumbingDetritus(cx, cy, cz, yaw, wallClear < 1.15, group, interactables, rand);
      return;
    }

    if (room.spaceType === 'food') {
      this._buildFoodFacilityDetritus(cx, cy, cz, yaw, wallClear < 1.15, group, animators, interactables, rand);
      return;
    }

    if (room.spaceType === 'utility' || (room.spaceType === 'mechanical' && (room.areaSqFt < 95 || wallClear < 1.05))) {
      this._buildMaintenanceClosetJunk(cx, cy, cz, doorYaw, wallClear < 0.95, group, interactables, rand);
      return;
    }

    // Floor 1 Room 160 (Dean's Office) + Room 161D (Dietrich Graduate Lounge) + Room 161 (Philosophy Walk to Atrium):
    // Keep center sightlines & exit path completely open!
    if (floorId === '1' && (room.id === '160' || room.id === '161D' || room.id === '161')) {
      return;
    }

    // Floor 1 Room 152 (Philosophy, ~23.4 m west of the Riemann zeta sculpture):
    // Shortwave receiver initially tuned to 88.3 MHz WRCT Bach BWV 578 so the fugue becomes
    // faintly audible right as you reach the Riemann sculpture and swells as you walk west.
    if (floorId === '1' && room.id === '152') {
      this._buildRadioConsole(cx, cy, cz, doorYaw, group, animators, interactables, soundBeacons, 1);
      return;
    }

    // Departmental rooms with generous clearance (>= 1.32m) may feature a standalone screen (~60%) or projector (~40%),
    // always oriented toward the room's doorway (`doorYaw`) so the screen can be read right through the open door!
    if (!isCompactRoom && room.spaceType !== 'mechanical' && room.spaceType !== 'telecom' && rand() < 0.26) {
      const tKey = this._deptTextKey(dept);
      const entry = this._drawUniqueQuote(tKey);
      if (entry) {
        const theme = rand() > 0.45 ? 'amber' : 'cyan';
        const isGenCls =
          room.spaceType === 'classroom' ||
          room.spaceType === 'auditorium' ||
          dept === 'classroom';
        const deptTitle = isGenCls ? 'University Classroom' : (room.dept || 'Baker–Porter Archive');
        if (doorDist < 1.80 || rand() < 0.60) {
          const screenStyle = rand() < 0.52 ? 'suspended' : 'stanchion';
          const ceilH = this.world.bounds?.ceilingHeight || 4.2;
          this.antiquities.buildStandaloneScreen(cx, cy, cz, doorYaw, screenStyle, entry, deptTitle, theme, ceilH, group, animators, interactables);
        } else {
          this._buildArchivalProjector(cx, cy, cz, doorYaw, entry, deptTitle, theme, group, animators, interactables);
        }
        return;
      }
    }

    let kind;
    if (isCompactRoom) {
      // Compact pedestal, desktop computer & archive instruments (< 0.65m radius) so smaller offices never clip walls!
      if ((dept.includes('cabling') || dept.includes('telecom') || dept.includes('network') || dept.includes('cluster')) && wallClear >= 0.78) {
        kind = pick(['switchboard', 'vt100', 'pdp11', 'andrewWS', 'switchboard', 'tek4014']);
      } else if (dept.includes('philosophy')) kind = pick(['lispMachine', 'curtaCase', 'nextCube', 'polyhedron', 'pet2001', 'andrewWS', 'vt100', 'macClassic', 'appleIIe']);
      else if (dept.includes('history')) kind = pick(['curtaCase', 'globe', 'telegraph', 'flatFile', 'archiveBoxes', 'punchCabinet', 'tapeRack', 'macClassic', 'barometer', 'clock']);
      else if (dept.includes('english') || dept.includes('press')) kind = pick(['nextCube', 'andrewWS', 'telegraph', 'pet2001', 'macClassic', 'vt100', 'archiveBoxes', 'folio:diderot_press', 'clock']);
      else if (dept.includes('languages') || dept.includes('linguistic')) kind = pick(['paperTape', 'nextCube', 'phonograph', 'telegraph', 'chladni', 'andrewWS', 'bbcMicro', 'vt100', 'macClassic']);
      else if (dept.includes('statistics')) kind = pick(['curtaCase', 'lispMachine', 'keypunch', 'nextCube', 'galton', 'pet2001', 'tek4014', 'punchCabinet', 'vt100']);
      else if (dept.includes('civil') || dept.includes('environmental')) kind = pick(['spectroBench', 'curtaCase', 'bellJar', 'flatFile', 'wheatstone', 'chladni', 'tek4014', 'oscilloscope']);
      else if (dept.includes('psychology') || dept.includes('neuroscience')) kind = pick(['lispMachine', 'tachistoscope', 'spectroBench', 'nextCube', 'pet2001', 'chladni', 'andrewWS', 'vt100']);
      else if (dept.includes('social & decision')) kind = pick(['curtaCase', 'lispMachine', 'nextCube', 'keypunch', 'andrewWS', 'pet2001', 'punchCabinet', 'vt100', 'reckoner']);
      else if (dept.includes('architecture') || dept.includes('design')) kind = pick(['curtaCase', 'nextCube', 'flatFile', 'tek4014', 'macClassic', 'archiveBoxes', 'polyhedron', 'wardianCase']);
      else if (room.spaceType === 'classroom' || dept === 'classroom') kind = pick(['chalkboard:0', 'chalkboard:1', 'chalkboard:2', 'andrewWS', 'vt100', 'macClassic', 'appleIIe', 'pet2001', 'curtaCase']);
      else if (dept.includes('mechanical') || dept.includes('electrical') || dept.includes('fms')) kind = pick(['paperTape', 'spectroBench', 'cloudChamber', 'bellJar', 'keypunch', 'wheatstone', 'chladni', 'tek4014', 'pdp11']);
      else kind = pick(['lispMachine', 'curtaCase', 'spectroBench', 'paperTape', 'nextCube', 'cloudChamber', 'keypunch', 'bellJar', 'pet2001', 'chladni', 'wheatstone', 'flatFile']);
    } else if (dept.includes('philosophy')) {
      kind = pick(['lispMachine', 'curtaCase', 'nextCube', 'andrewWS', 'pet2001', 'appleIIe', 'interferometer', 'diagram:0', 'diagram:11', 'diagram:12', 'archiveBoxes', 'portrait:dana_scott', 'portrait:tetrad_causal_seminar', 'portrait:spice_lisp_station', 'portrait:humanities_seminar', 'portrait:herbert_simon', 'polyhedron', 'orrery', 'foucault']);
    } else if (dept.includes('history')) {
      kind = pick(['curtaCase', 'flatFile', 'archiveBoxes', 'punchCabinet', 'portrait:baker_guastavino_rotunda', 'portrait:humanities_seminar', 'portrait:hornbostel_colonnade', 'portrait:henry_hornbostel', 'portrait:arthur_hamerschlag', 'diagram:2', 'diagram:14', 'globe', 'library', 'cardCatalog', 'teaSamovar']);
    } else if (dept.includes('english') || dept.includes('press')) {
      kind = pick(['nextCube', 'andrewWS', 'pet2001', 'macClassic', 'vt100', 'archiveBoxes', 'portrait:humanities_seminar', 'portrait:andrew_baker_cluster', 'portrait:baker_guastavino_rotunda', 'portrait:arthur_hamerschlag', 'press', 'library', 'cardCatalog', 'teaSamovar', 'organ', 'cameraObscura']);
    } else if (dept.includes('languages') || dept.includes('linguistic')) {
      kind = pick(['lispMachine', 'paperTape', 'nextCube', 'chladni', 'andrewWS', 'bbcMicro', 'diagram:5', 'diagram:10', 'portrait:raj_reddy', 'portrait:sphinx_speech_workstation', 'portrait:lycos_baker_spider', 'portrait:spice_lisp_station', 'tapeRack', 'archiveBoxes', 'phonograph', 'library', 'telegraph', 'radioConsole']);
    } else if (dept.includes('statistics')) {
      kind = pick(['curtaCase', 'paperTape', 'keypunch', 'nextCube', 'pet2001', 'tek4014', 'punchCabinet', 'pdp11', 'diagram:11', 'archiveBoxes', 'portrait:ibm650_porter', 'portrait:morris_degroot', 'portrait:tetrad_causal_seminar', 'portrait:carnegie_calculators', 'portrait:alan_perlis', 'galton', 'reckoner']);
    } else if (dept.includes('civil') || dept.includes('environmental')) {
      kind = pick(['spectroBench', 'curtaCase', 'bellJar', 'cloudChamber', 'flatFile', 'chladni', 'wheatstone', 'tek4014', 'diagram:2', 'diagram:14', 'portrait:porter_materials_press', 'portrait:zener_metallurgy', 'portrait:dante_volcano_walker', 'portrait:navlab5_no_hands', 'portrait:navlab_van', 'portrait:henry_hornbostel', 'bridge', 'flume', 'seismograph']);
    } else if (dept.includes('psychology') || dept.includes('neuroscience')) {
      kind = pick(['lispMachine', 'tachistoscope', 'spectroBench', 'nextCube', 'pet2001', 'chladni', 'andrewWS', 'diagram:3', 'diagram:4', 'diagram:12', 'archiveBoxes', 'portrait:soar_actr_coglab', 'portrait:spice_lisp_station', 'portrait:hitech_chess', 'portrait:john_anderson', 'portrait:herbert_simon', 'portrait:allen_newell', 'zoetrope']);
    } else if (dept.includes('social & decision')) {
      kind = pick(['curtaCase', 'lispMachine', 'nextCube', 'keypunch', 'andrewWS', 'punchCabinet', 'tachistoscope', 'diagram:0', 'diagram:3', 'diagram:11', 'archiveBoxes', 'portrait:lycos_baker_spider', 'portrait:ibm650_porter', 'portrait:herbert_simon', 'portrait:richard_cyert', 'balance', 'reckoner', 'galton']);
    } else if (dept.includes('architecture') || dept.includes('design')) {
      kind = pick(['curtaCase', 'nextCube', 'flatFile', 'tek4014', 'andrewWS', 'diagram:2', 'diagram:14', 'portrait:baker_guastavino_rotunda', 'portrait:hornbostel_colonnade', 'portrait:henry_hornbostel', 'portrait:mach_microkernel_lab', 'archiveBoxes', 'drafting', 'foucault', 'wardianCase', 'art:orb_219_blueprint']);
    } else if (room.spaceType === 'classroom' || dept === 'classroom') {
      kind = pick([
        'rollingChalk:0', 'rollingChalk:1', 'rollingChalk:2',
        'chalkboard:0', 'chalkboard:1', 'chalkboard:2',
        'podium', 'tapeDeck',
        'diagram:0', 'diagram:3', 'diagram:5', 'diagram:11', 'diagram:12',
        'andrewWS', 'vt100', 'macClassic', 'appleIIe', 'pet2001',
        'galton', 'orrery', 'polyhedron', 'chladni',
        'portrait:herbert_simon', 'portrait:allen_newell', 'portrait:alan_perlis', 'portrait:humanities_seminar', 'portrait:tetrad_causal_seminar',
      ]);
    } else if (dept.includes('dean') || dept.includes('provost') || dept.includes('registrar')) {
      kind = pick(['curtaCase', 'nextCube', 'flatFile', 'andrewWS', 'punchCabinet', 'macClassic', 'diagram:14', 'archiveBoxes', 'portrait:andrew_baker_cluster', 'portrait:baker_guastavino_rotunda', 'portrait:humanities_seminar', 'portrait:richard_cyert', 'portrait:arthur_hamerschlag', 'clock', 'cardCatalog', 'teaSamovar']);
    } else if (dept.includes('mechanical') || dept.includes('electrical')) {
      kind = pick(['switchboard', 'spectroBench', 'paperTape', 'cloudChamber', 'bellJar', 'wheatstone', 'chladni', 'tek4014', 'pdp11', 'telegraph', 'diagram:6', 'diagram:9', 'diagram:13', 'portrait:dante_volcano_walker', 'portrait:navlab5_no_hands', 'portrait:w3vc_radio_shack', 'portrait:porter_materials_press', 'portrait:zener_metallurgy', 'portrait:otto_stern_beam', 'gearTower', 'seismograph']);
    } else if (dept.includes('network') || dept.includes('cluster') || dept.includes('cabling') || dept.includes('telecom')) {
      kind = pick(['switchboard', 'telegraph', 'lispMachine', 'paperTape', 'nextCube', 'keypunch', 'andrewWS', 'tek4014', 'pdp11', 'vt100', 'switchboard', 'radioConsole', 'diagram:1', 'diagram:10', 'portrait:andrew_baker_cluster', 'portrait:mach_microkernel_lab', 'portrait:cmmp_switch']);
    } else if (dept.includes('fms') || room.spaceType === 'mechanical' || room.spaceType === 'utility') {
      kind = pick(['switchboard', 'spectroBench', 'paperTape', 'bellJar', 'cloudChamber', 'wheatstone', 'pdp11', 'oscilloscope', 'diagram:6', 'portrait:porter_materials_press', 'portrait:zener_metallurgy', 'portrait:otto_stern_beam', 'tapeRack', 'boiler', 'seismograph', 'gearTower']);
    } else {
      kind = pick([
        'lispMachine', 'curtaCase', 'spectroBench', 'paperTape',
        'nextCube', 'cloudChamber', 'keypunch', 'bellJar',
        'pet2001', 'chladni', 'wheatstone', 'flatFile',
        'andrewWS', 'tek4014', 'tachistoscope', 'punchCabinet',
        'vt100', 'pdp11', 'interferometer', 'tapeRack',
        'diagram:0', 'diagram:1', 'diagram:3', 'diagram:4', 'diagram:5', 'diagram:6', 'diagram:7', 'diagram:8', 'diagram:9', 'diagram:10', 'diagram:11', 'diagram:12', 'diagram:13', 'diagram:14',
        'appleIIe', 'macClassic', 'bbcMicro', 'oscilloscope', 'archiveBoxes',
        'portrait:herbert_simon', 'portrait:allen_newell', 'portrait:alan_perlis', 'portrait:henry_hornbostel',
        'portrait:arthur_hamerschlag', 'portrait:grace_hopper', 'portrait:morris_degroot', 'portrait:richard_cyert',
        'portrait:john_anderson', 'portrait:raj_reddy', 'portrait:dana_scott', 'portrait:carnegie_calculators',
        'portrait:navlab_van', 'portrait:hitech_chess', 'portrait:otto_stern_beam', 'portrait:hornbostel_colonnade',
        'portrait:ibm650_porter', 'portrait:cmmp_switch', 'portrait:zener_metallurgy', 'portrait:humanities_seminar',
        'portrait:spice_lisp_station', 'portrait:w3vc_radio_shack', 'portrait:baker_guastavino_rotunda', 'portrait:porter_materials_press',
        'portrait:andrew_baker_cluster', 'portrait:tetrad_causal_seminar', 'portrait:lycos_baker_spider', 'portrait:dante_volcano_walker',
        'portrait:navlab5_no_hands', 'portrait:mach_microkernel_lab', 'portrait:soar_actr_coglab', 'portrait:sphinx_speech_workstation',
        'orrery', 'foucault', 'organ', 'pneumatic', 'telegraph', 'cardCatalog', 'seismograph', 'cardSorter',
      ]);
    }

    if (kind === 'appleIIe') {
      this.antiquities.buildAppleIIe(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'macClassic') {
      this.antiquities.buildMacClassic(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'bbcMicro') {
      this.antiquities.buildBBCMicro(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'oscilloscope') {
      this.antiquities.buildOscilloscope(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'vt100') {
      this.antiquities.buildVT100Terminal(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'pdp11') {
      this.antiquities.buildPDP11Rack(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'interferometer') {
      this.antiquities.buildInterferometerBench(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'tapeRack') {
      this.antiquities.buildMagneticTapeRack(cx, cy, cz, yaw, group, interactables, rand, animators);
      return;
    }
    if (kind === 'andrewWS') {
      this.antiquities.buildAndrewWorkstation(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'tek4014') {
      this.antiquities.buildTektronix4014(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'tachistoscope') {
      this.antiquities.buildTachistoscopeRig(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'punchCabinet') {
      this.antiquities.buildPunchCardCabinet(cx, cy, cz, yaw, group, interactables, animators);
      return;
    }
    if (kind === 'pet2001') {
      this.antiquities.buildCommodorePET(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'chladni') {
      this.antiquities.buildChladniPlateBench(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'wheatstone') {
      this.antiquities.buildWheatstoneBridge(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'flatFile') {
      this.antiquities.buildBlueprintFlatFile(cx, cy, cz, yaw, group, interactables, animators);
      return;
    }
    if (kind === 'nextCube') {
      this.antiquities.buildNeXTcube(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'cloudChamber') {
      this.antiquities.buildCloudChamberBench(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'keypunch') {
      this.antiquities.buildKeypunchDesk(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'bellJar') {
      this.antiquities.buildVacuumBellJarRig(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'lispMachine') {
      this.antiquities.buildLispMachineConsole(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'curtaCase') {
      this.antiquities.buildCurtaCalculatorCase(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'spectroBench') {
      this.antiquities.buildSpectrophotometerBench(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind === 'paperTape') {
      this.antiquities.buildPaperTapeReader(cx, cy, cz, yaw, group, animators, interactables);
      return;
    }
    if (kind.startsWith('diagram:')) {
      const ceilH = this.world.bounds?.ceilingHeight || 4.2;
      this.antiquities.buildDiagramScreen(cx, cy, cz, doorYaw, 'suspended', Number(kind.slice(8)), ceilH, group, interactables);
      return;
    }
    if (kind === 'archiveBoxes') {
      this.antiquities.buildArchiveBoxes(cx, cy, cz, yaw, group, interactables, rand);
      return;
    }
    if (kind.startsWith('portrait:')) {
      const pKey = this._drawUniquePortrait(floorId, kind.slice(9));
      if (pKey && this.antiquities.buildHistoricalPortrait(cx, cy, cz, doorYaw, pKey, true, group, interactables)) {
        return;
      }
      kind = pick(['curtaCase', 'lispMachine', 'nextCube', 'andrewWS', 'archiveBoxes', 'vt100', 'macClassic', 'oscilloscope']);
    }
    if (kind.startsWith('art:')) {
      const aKey = this._drawUniqueArtPlate(kind.slice(4));
      if (!aKey) {
        kind = pick(['flatFile', 'wardianCase', 'drafting', 'archiveBoxes']);
      } else {
        kind = `art:${aKey}`;
      }
    }

    if (kind.startsWith('folio:')) {
      this._buildArchivalFolioLectern(cx, cy, cz, doorYaw, kind.slice(6), group, interactables);
    } else if (kind.startsWith('easel:')) {
      this._buildArchivalEasel(cx, cy, cz, doorYaw, kind.slice(6), group, interactables);
    } else if (kind.startsWith('chalkboard:')) {
      this.setpieces.buildChalkboardEasel(cx, cy, cz, doorYaw, Number(kind.slice(11)), group, interactables);
    } else if (kind.startsWith('rollingChalk:')) {
      this._buildRollingChalkboard(cx, cy, cz, doorYaw, Number(kind.slice(13)), group, animators, interactables);
    } else if (kind === 'podium') {
      this._buildLecturePodium(cx, cy, cz, doorYaw, group, animators, interactables);
    } else if (kind === 'cardCatalog') {
      this._buildCardCatalogCabinet(cx, cy, cz, yaw, group, interactables, rand);
    } else if (kind === 'teaSamovar') {
      this._buildTeaSamovarCart(cx, cy, cz, yaw, group, animators, interactables);
    } else if (kind === 'coatRack') {
      this._buildCoatUmbrellaRack(cx, cy, cz, yaw, group);
    } else if (kind === 'wardianCase') {
      this._buildBotanicalWardianCase(cx, cy, cz, yaw, group, animators, interactables);
    } else if (kind === 'seismograph') {
      this._buildHullSeismograph(cx, cy, cz, yaw, group, animators, interactables);
    } else if (kind === 'cardSorter') {
      this._buildPunchedCardSorter(cx, cy, cz, yaw, group, animators, interactables, rand);
    } else if (kind.startsWith('art:')) {
      const k = kind.slice(4);
      const captions = {
        miami_gaiasphere: 'The Miami Gaiasphere — Destination Habitat',
        riemannian_signal: 'Riemannian Signal Harmonics — Intercept Plate',
        dietrich_alchemy: 'Alchemists & Theosophists of Dietrich College',
        pittsburgh_miracle: 'The Pittsburgh Miracle — Orbital Ascent',
        orb_219_blueprint: 'Suite 219 Containment Rotunda Cross-Section',
        alienist_mindmap: 'Alienist Treatise on Optics & Perception',
      };
      this.setpieces.buildCustomArtDisplay(cx, cy, cz, doorYaw, k, captions[k] || 'Archival Plate', group, interactables);
    } else if (kind === 'foucault') this.setpieces.buildFoucaultPendulum(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'organ') this.setpieces.buildPipeOrganConsole(cx, cy, cz, yaw, group, animators, interactables, soundBeacons);
    else if (kind === 'alchemicalBench') this.setpieces.buildSinuousAlchemicalBench(cx, cy, cz, yaw, group, animators, interactables, soundBeacons);
    else if (kind === 'pneumatic') this.setpieces.buildPneumaticDispatchTerminal(cx, cy, cz, yaw, group, animators, interactables, soundBeacons);
    else if (kind === 'telegraph') this.setpieces.buildTelegraphDesk(cx, cy, cz, yaw, group, animators, interactables, soundBeacons);
    else if (kind === 'tapeDeck') {
      const tdDept = (room.spaceType === 'classroom' || dept === 'classroom') ? 'Classroom' : (room.dept || 'Archive');
      this._buildTapeDeck(cx, cy, cz, yaw, `${tdDept} Recorded Lecture`, group, animators, interactables, soundBeacons);
    } else if (kind === 'radioConsole') {
      const initBand = [0, 1, 2, 3][Math.floor(rand() * 4)];
      this._buildRadioConsole(cx, cy, cz, yaw, group, animators, interactables, soundBeacons, initBand);
    } else if (kind === 'polyhedron') this._buildPhilosophyPolyhedron(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'orrery') this._buildCelestialOrrery(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'globe') this._buildHistoryGlobeArchive(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'library') this._buildLibraryStack(cx, cy, cz, yaw, group, rand);
    else if (kind === 'press') this._buildPrintingPress(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'phonograph') this._buildLinguisticsPhonograph(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'galton') this._buildStatisticsGaltonBoard(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'bridge') this._buildCivilTrussBridge(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'flume') this._buildHydraulicFlume(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'zoetrope') this._buildPsychologyZoetrope(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'balance') this._buildDecisionBalance(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'drafting') this._buildArchitectureDraftingTable(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'clock') this._buildGrandfatherClock(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'switchboard') this._buildTelecomSwitchboard(cx, cy, cz, yaw, group, animators, interactables, rand);
    else if (kind === 'gearTower') this._buildGearTower(cx, cy, cz, yaw, group, animators, interactables, rand);
    else if (kind === 'condenser') this._buildCondenserCoil(cx, cy, cz, yaw, group, animators, interactables, rand);
    else if (kind === 'boiler') this._buildCopperBoiler(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'telescope') this._buildBrassTelescope(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'alembic') this._buildAlchemicalAlembic(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'microscope') this._buildHookeMicroscope(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'hauksbee') this._buildHauksbeeElectrostatic(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'cameraObscura') this._buildCameraObscura(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'reckoner') this._buildLeibnizReckoner(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'barometer') this._buildTorricelliBarometer(cx, cy, cz, yaw, group, animators, interactables);
    else if (kind === 'cabinet') this._buildWunderkammerCabinet(cx, cy, cz, yaw, group, rand);
  }

  // 15. BRASS REFRACTING TELESCOPE ON MAHOGANY TRIPOD (Galileo / Hevelius)
  _buildBrassTelescope(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 1.48, 8), this.mats.mahogany);
      leg.position.set(Math.cos(a) * 0.34, 0.68, Math.sin(a) * 0.34);
      leg.rotation.z = Math.cos(a) * 0.28;
      leg.rotation.x = -Math.sin(a) * 0.28;
      g.add(leg);
    }
    const spider = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.06, 10), this.mats.brass);
    spider.position.y = 1.32;
    g.add(spider);
    const mount = new THREE.Group();
    mount.position.y = 1.42;
    g.add(mount);

    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.22, 10), this.mats.brass);
    mount.add(cradle);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.048, 1.55, 14), this.mats.brass);
    tube.rotation.z = Math.PI * 0.36;
    tube.position.set(0.08, 0.14, 0);
    mount.add(tube);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), this.mats.plasmaCyan);
    lens.position.set(0.76, 0.48, 0);
    lens.rotation.y = Math.PI / 2;
    mount.add(lens);

    let sweep = 1;
    animators.push((t, dt, boost) => {
      mount.rotation.y = Math.sin(t * 0.28 * sweep * boost + x) * 0.55;
    });
    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Slew Brass Refracting Telescope',
      action: (sound) => {
        sweep = sweep === 1 ? 2.8 : 1;
        sound.playLeverClunk();
        return 'Telescope azimuth gear turned toward the outer planets.';
      },
    });
    group.add(g);
  }

  // 16. ALCHEMICAL COPPER ALEMBIC STILL (Dietrich College Alchemists & Theosophists)
  _buildAlchemicalAlembic(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.86, 0.78), this.mats.oak);
    bench.position.y = 0.43;
    g.add(bench);

    // Copper brazier & glowing ember ring
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.30, 12), this.mats.darkIron);
    brazier.position.set(-0.36, 1.01, 0);
    g.add(brazier);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), this.mats.plasmaRuby);
    ember.position.set(-0.36, 1.15, 0);
    g.add(ember);

    // Copper cucurbit & dome helm
    const cucurbit = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), this.mats.copper);
    cucurbit.position.set(-0.36, 1.44, 0);
    g.add(cucurbit);
    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.34, 14), this.mats.brass);
    helm.position.set(-0.36, 1.78, 0);
    g.add(helm);

    // Angled copper retort condensing beak -> glowing green receiving flask
    const beak = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, 0.92, 8), this.mats.copper);
    beak.position.set(0.06, 1.56, 0);
    beak.rotation.z = 0.92;
    g.add(beak);
    const flask = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), this.mats.emeraldFlask);
    flask.position.set(0.42, 1.12, 0);
    g.add(flask);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 10), this.mats.glassTube);
    neck.position.set(0.42, 1.38, 0);
    g.add(neck);

    let simmer = 1;
    animators.push((t) => {
      ember.scale.setScalar(0.92 + 0.12 * Math.sin(t * 4.2 * simmer + z));
      flask.scale.setScalar(0.98 + 0.03 * Math.sin(t * 2.6 * simmer));
    });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Stoke Alchemical Alembic',
      action: (sound) => {
        simmer = simmer === 1 ? 2.5 : 1;
        sound.playSteamHiss(0.09);
        return 'Distillate bubbles gently through the copper retort.';
      },
    });
    group.add(g);
  }

  // 17. ROBERT HOOKE COMPOUND BRASS MICROSCOPE (1665 Micrographia)
  _buildHookeMicroscope(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.86, 0.72), this.mats.mahogany);
    table.position.y = 0.43;
    g.add(table);

    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 16), this.mats.brass);
    basePlate.position.set(0.18, 0.90, 0);
    g.add(basePlate);
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.78, 8), this.mats.brass);
    pillar.position.set(0.28, 1.30, 0);
    g.add(pillar);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.62, 14), this.mats.copper);
    barrel.position.set(0.16, 1.36, 0);
    barrel.rotation.z = -0.32;
    g.add(barrel);

    // Water-globe condenser lamp beside the microscope (as drawn in Micrographia!)
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.28, 12), this.mats.brass);
    lampBase.position.set(-0.26, 1.00, 0);
    g.add(lampBase);
    const globeLens = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), this.mats.amberFlask);
    globeLens.position.set(-0.22, 1.24, 0);
    g.add(globeLens);

    let focus = 0;
    animators.push((t) => {
      barrel.position.y = 1.36 + Math.sin(t * 1.2 + focus) * 0.025;
      globeLens.scale.setScalar(0.97 + 0.04 * Math.sin(t * 3.1));
    });
    interactables.push({
      x, y: y + 1.2, z, radius: 2.5,
      label: 'Focus Hooke Compound Microscope',
      action: (sound) => {
        focus += 1.5;
        sound.playLeverClunk();
        return 'Brass focus barrel turned over the cork specimen stage.';
      },
    });
    group.add(g);
  }

  // 18. HAUKSBEE ELECTROSTATIC GLASS GLOBE & LEYDEN JAR BATTERY (1706)
  _buildHauksbeeElectrostatic(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.88, 0.72), this.mats.oak);
    frame.position.y = 0.44;
    g.add(frame);

    const wheel = new THREE.Mesh(this.geos.gearBig, this.mats.brass);
    wheel.position.set(-0.36, 1.32, 0);
    g.add(wheel);

    const glassGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), this.mats.glassTube);
    glassGlobe.position.set(0.22, 1.34, 0);
    g.add(glassGlobe);
    const innerSpark = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), this.mats.plasmaCyan);
    innerSpark.position.set(0.22, 1.34, 0);
    g.add(innerSpark);

    // 3 Leyden condenser jars in a row
    for (let k = -1; k <= 1; k++) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 10), this.mats.leydenGlass);
      jar.position.set(0.56, 1.02, k * 0.20);
      g.add(jar);
      const rod = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), this.mats.brass);
      rod.position.set(0.56, 1.22, k * 0.20);
      g.add(rod);
    }

    let charge = 1;
    animators.push((t, dt, boost) => {
      wheel.rotation.z -= dt * 1.8 * charge * boost;
      glassGlobe.rotation.y += dt * 3.6 * charge * boost;
      innerSpark.scale.setScalar(0.75 + 0.35 * Math.abs(Math.sin(t * 5.0 * charge)));
    });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Crank Electrostatic Glass Globe',
      action: (sound) => {
        charge = charge === 1 ? 3.0 : 1;
        sound.playSteamHiss(0.07);
        return 'Pale electrostatic glow brightens inside the evacuated sphere.';
      },
    });
    group.add(g);
  }

  // 19. CAMERA OBSCURA OPTICAL CABINET (Kircher, Ars Magna Lucis et Umbrae)
  _buildCameraObscura(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.92, 0.95), this.mats.mahogany);
    stand.position.y = 0.46;
    g.add(stand);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.78, 1.05), this.mats.mahogany);
    box.position.y = 1.30;
    g.add(box);
    const lensBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 14), this.mats.brass);
    lensBarrel.rotation.x = Math.PI / 2;
    lensBarrel.position.set(0, 1.32, 0.62);
    g.add(lensBarrel);
    const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), this.mats.plasmaAmber);
    lensGlass.position.set(0, 1.32, 0.81);
    g.add(lensGlass);

    // Frosted ground-glass viewing screen tilted on top
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66), this.mats.plateMats.kircher_optics || this.mats.parchment);
    screen.rotation.x = -Math.PI * 0.42;
    screen.position.set(0, 1.74, -0.04);
    g.add(screen);

    let slide = 0;
    animators.push((t) => {
      lensBarrel.position.z = 0.62 + Math.sin(t * 0.9 + slide) * 0.05;
    });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.5,
      label: 'Adjust Camera Obscura Lens',
      action: (sound) => {
        slide += 1.6;
        sound.playLeverClunk();
        return 'Brass lens sleeve focused onto the ground-glass screen.';
      },
    });
    group.add(g);
  }

  // 20. LEIBNIZ STEPPED RECKONER / MACHINA ARITHMETICA DESK (1672–1694)
  _buildLeibnizReckoner(x, y, z, yaw, group, animators, interactables) {
    if (!this._leibnizPlateMats) {
      this._leibnizPlateMats = [0, 1, 2, 3].map(
        (o) => new THREE.MeshStandardMaterial({
          map: makeLeibnizAccumulatorTexture(o),
          roughness: 0.36,
          metalness: 0.52,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      this._leibnizDialMat = new THREE.MeshStandardMaterial({ map: makeLeibnizDialTexture(), roughness: 0.34, metalness: 0.08 });
    }

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Baroque Quartersawn Oak & Mahogany Stand with Turned Corner Baluster Legs!
    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.06, 0.80), this.mats.oak);
    topSlab.position.y = 0.83;
    g.add(topSlab);
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.12, 0.70), this.mats.mahogany);
    apron.position.y = 0.74;
    g.add(apron);
    for (const [lx, lz] of [[-0.63, -0.31], [0.63, -0.31], [-0.63, 0.31], [0.63, 0.31]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.032, 0.74, 12), this.mats.mahogany);
      leg.position.set(lx, 0.37, lz);
      g.add(leg);
      const knop = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), this.mats.brass);
      knop.position.set(lx, 0.46, lz);
      g.add(knop);
    }

    // 2. Fixed Rear Mahogany & Gilt-Brass Accumulator Frame (12 Result Windows + Silver Carry Bell!)
    const mainCase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 0.50), this.mats.mahogany);
    mainCase.position.set(0, 0.93, -0.02);
    g.add(mainCase);

    const rearBank = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 0.18), this.mats.brass);
    rearBank.position.set(0, 1.04, -0.15);
    rearBank.rotation.x = 0.24;
    g.add(rearBank);

    const accumPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.22), this._leibnizPlateMats[0]);
    accumPlate.position.set(0, 1.100, -0.090);
    accumPlate.rotation.x = -Math.PI * 0.5 + 0.24;
    g.add(accumPlate);

    // Left-end Silvered Tens-Carry Warning Bell + Articulated Brass Striker Hammer!
    const bellPost = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.11, 10), this.mats.brass);
    bellPost.position.set(-0.54, 1.12, -0.14);
    g.add(bellPost);
    const carryBell = new THREE.Mesh(
      new THREE.SphereGeometry(0.048, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      this.mats.mercury
    );
    carryBell.position.set(-0.54, 1.165, -0.14);
    g.add(carryBell);
    const bellHammer = new THREE.Group();
    bellHammer.position.set(-0.47, 1.135, -0.14);
    const hArm = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.006, 0.006), this.mats.brass);
    hArm.position.x = -0.024;
    bellHammer.add(hArm);
    const hHead = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), this.mats.copper);
    hHead.position.x = -0.050;
    bellHammer.add(hHead);
    g.add(bellHammer);

    // Twin Polished Steel Carriage Slide Rails + Left Leadscrew Shift Handwheel!
    for (const rz of [-0.01, 0.19]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1.16, 10), this.mats.mercury);
      rail.rotation.z = Math.PI * 0.5;
      rail.position.set(0, 1.005, rz);
      g.add(rail);
    }
    const shiftWheel = new THREE.Group();
    shiftWheel.position.set(-0.62, 0.96, 0.09);
    const swRim = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.008, 8, 18), this.mats.brass);
    swRim.rotation.y = Math.PI * 0.5;
    shiftWheel.add(swRim);
    const swSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.012), this.mats.brass);
    shiftWheel.add(swSpoke);
    const swHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.045, 8), this.mats.mahogany);
    swHandle.rotation.z = Math.PI * 0.5;
    swHandle.position.set(-0.025, 0.048, 0);
    shiftWheel.add(swHandle);
    g.add(shiftWheel);

    // 3. Shifting Front Stepped-Drum Carriage (`carriageGrp` translates ±X across decimal places!)
    const carriageGrp = new THREE.Group();
    carriageGrp.position.set(-0.04, 1.02, 0.09);
    g.add(carriageGrp);

    const carFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.085, 0.22), this.mats.brass);
    carriageGrp.add(carFrame);

    // Cutaway Dark Interior Bay + Beveled Crystal Window Exposing 8 Fluted Brass Staffelwalzen!
    const drumWell = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.062, 0.11), this.mats.darkIron);
    drumWell.position.set(-0.04, 0.022, -0.035);
    carriageGrp.add(drumWell);

    const steppedDrums = [];
    const inputPointers = [];
    for (let i = 0; i < 8; i++) {
      const dx = -0.34 + i * 0.086;

      // Leibniz Staffelwalze (Stepped Drum with progressive-length brass ribs!)
      const drumGrp = new THREE.Group();
      drumGrp.position.set(dx, 0.028, -0.035);
      const arbor = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.095, 8), this.mats.mercury);
      arbor.rotation.x = Math.PI * 0.5;
      drumGrp.add(arbor);
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.072, 12), this.mats.copper);
      core.rotation.x = Math.PI * 0.5;
      drumGrp.add(core);
      // 9 stepped longitudinal brass teeth of staggered lengths (1/9..9/9 of drum length!)
      for (let tooth = 1; tooth <= 9; tooth++) {
        const ang = (tooth / 9) * Math.PI * 1.55;
        const tLen = (tooth / 9) * 0.068;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.0045, 0.006, tLen), this.mats.brass);
        rib.position.set(Math.cos(ang) * 0.020, Math.sin(ang) * 0.020, -0.034 + tLen * 0.5);
        rib.rotation.z = ang;
        drumGrp.add(rib);
      }
      carriageGrp.add(drumGrp);
      steppedDrums.push(drumGrp);

      // Front Engraved Enamel Setting Dial (0..9) + Blued-Steel Pointer Hand!
      const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 18), this._leibnizDialMat);
      dial.position.set(dx, 0.046, 0.058);
      carriageGrp.add(dial);
      const ptrPivot = new THREE.Group();
      ptrPivot.position.set(dx, 0.052, 0.058);
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.004, 0.028), this.mats.darkIron);
      ptr.position.z = -0.011;
      ptrPivot.add(ptr);
      carriageGrp.add(ptrPivot);
      inputPointers.push({ grp: ptrPivot, targetRot: 0 });
    }

    const drumGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.71, 0.105), this.mats.glassTube);
    drumGlass.rotation.x = -Math.PI * 0.5;
    drumGlass.position.set(-0.04, 0.054, -0.035);
    carriageGrp.add(drumGlass);

    // Right-end Multiplier Quotient Wheel + Front Ebony-Handled Addition Crank (`mainCrank`)!
    const multWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 20), this._leibnizDialMat);
    multWheel.position.set(0.35, 0.048, 0.02);
    carriageGrp.add(multWheel);

    const mainCrank = new THREE.Group();
    mainCrank.position.set(0.35, 0.062, 0.02);
    const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.010, 0.016), this.mats.brass);
    crankArm.position.set(0.034, 0.006, 0);
    mainCrank.add(crankArm);
    const crankGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.046, 10), this.mats.mahogany);
    crankGrip.position.set(0.068, 0.032, 0);
    mainCrank.add(crankGrip);
    carriageGrp.add(mainCrank);

    const calcModes = [
      {
        carriageX: -0.06,
        digits: [0, 0, 0, 0, 1, 6, 7, 9],
        turns: 2,
        msg: 'Leibniz Stepped Reckoner [Hanover Multiplicatio `1,679 × 424`]: Eight fluted brass *Staffelwalzen* mesh in unison, advancing the accumulator to `711,896` and chiming the silver tens-carry bell!',
      },
      {
        carriageX: 0.05,
        digits: [0, 7, 8, 5, 3, 9, 8, 2],
        turns: -2,
        msg: 'Leibniz Stepped Reckoner [Series Leibnitiana `π/4 = 1 − 1/3 + 1/5 − 1/7…`]: Subtractive crank strokes illuminate three crimson pentagonal carry-warning stars at `0.78539816`!',
      },
      {
        carriageX: -0.14,
        digits: [1, 0, 1, 1, 0, 1, 1, 1],
        turns: 3,
        msg: 'Leibniz Stepped Reckoner [1703 *Arithmétique Binaire* · `10110111₂`]: Dials snap to pure `1` and `0` (*Omnibus ex nihilo ducendis sufficit unum*), foreshadowing CMU’s digital era!',
      },
      {
        carriageX: 0.0,
        digits: [0, 0, 0, 0, 0, 0, 0, 0],
        turns: 1,
        msg: 'Leibniz Stepped Reckoner [*“Calculemus!”* — Decade Reset & Carry Resolution]: Leadscrew handwheel centers the carriage and resolves all pentagonal carry stars to `000000000000`!',
      },
    ];

    // Initialize dials to mode 0
    calcModes[0].digits.forEach((d, idx) => {
      inputPointers[idx].targetRot = -(d / 10) * Math.PI * 2;
      inputPointers[idx].grp.rotation.y = inputPointers[idx].targetRot;
    });

    let opIdx = 0;
    let opTimer = 0;
    const OP_DUR = 1.25;
    let targetCarX = -0.06;
    let baseCrankRot = 0;

    animators.push((t, dt = 0.016, boost = 1) => {
      const m = calcModes[opIdx];
      // Smooth carriage slide along polished steel rails + proportional leadscrew wheel turn
      const prevX = carriageGrp.position.x;
      carriageGrp.position.x += (targetCarX - carriageGrp.position.x) * Math.min(1, dt * 7.5);
      shiftWheel.rotation.x += (carriageGrp.position.x - prevX) * 28.0;

      // Smoothly snap 8 enamel input pointers to current digits
      for (const ip of inputPointers) {
        ip.grp.rotation.y += (ip.targetRot - ip.grp.rotation.y) * Math.min(1, dt * 10.0);
      }

      if (opTimer > 0) {
        opTimer = Math.max(0, opTimer - dt);
        const p = 1.0 - opTimer / OP_DUR;
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

        // Turn main ebony crank + multiplier wheel + all 8 cutaway fluted brass Staffelwalzen!
        mainCrank.rotation.y = baseCrankRot - ease * Math.PI * 2 * m.turns;
        multWheel.rotation.y = mainCrank.rotation.y * 0.25;
        for (let i = 0; i < steppedDrums.length; i++) {
          steppedDrums[i].rotation.z = ease * Math.PI * 2 * Math.abs(m.turns) * (m.turns < 0 ? -1 : 1) + i * 0.35;
        }

        // Strike the silvered tens-carry bell near end of crank stroke!
        bellHammer.rotation.z = (p > 0.76 && p < 0.92) ? Math.sin(((p - 0.76) / 0.16) * Math.PI) * 0.38 : 0;
      } else {
        // Subtle horological idle shimmer on rightmost stepped drum if machineryBoost elevated
        steppedDrums[7].rotation.z += dt * 0.35 * (boost - 1);
        bellHammer.rotation.z = 0;
      }
    });

    interactables.push({
      x, y: y + 1.08, z, radius: 2.5,
      inspectObj: g,
      label: 'Turn Leibniz Stepped Reckoner Crank',
      customInspect: {
        fyOffset: 1.02,
        pitch: -0.24,
        dist: 0.92,
        kicker: 'G. W. LEIBNIZ · STAFFELWALZE MACHINA ARITHMETICA (1672–1694)',
        title: 'Leibniz Stepped Reckoner (“Calculemus!”)',
        operateLabel: 'Shift Carriage & Crank Drums [Space]',
      },
      action: (sound) => {
        opIdx = (opIdx + 1) % calcModes.length;
        const m = calcModes[opIdx];
        accumPlate.material = this._leibnizPlateMats[opIdx];
        targetCarX = m.carriageX;
        baseCrankRot = mainCrank.rotation.y;
        m.digits.forEach((d, idx) => {
          inputPointers[idx].targetRot = -(d / 10) * Math.PI * 2;
        });
        opTimer = OP_DUR;

        if (sound && typeof sound.playLeibnizReckonerAction === 'function') {
          sound.playLeibnizReckonerAction(opIdx);
        } else if (sound) {
          sound.playLeverClunk();
        }
        return m.msg;
      },
    });
    group.add(g);
  }

  // 21. TORRICELLI MERCURY BAROMETER COLUMN (1643)
  _buildTorricelliBarometer(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.54, 2.32, 0.34), this.mats.mahogany);
    stand.position.y = 1.16;
    g.add(stand);
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.85, 10), this.mats.glassTube);
    tube.position.set(0, 1.24, 0.20);
    g.add(tube);
    const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.25, 8), this.mats.mercury);
    mercury.position.set(0, 0.95, 0.20);
    g.add(mercury);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.18, 16), this.mats.gaugeFace);
    dial.position.set(0, 2.02, 0.18);
    g.add(dial);

    animators.push((t) => {
      mercury.scale.y = 0.95 + 0.08 * Math.sin(t * 0.7 + x);
    });
    interactables.push({
      x, y: y + 1.3, z, radius: 2.4,
      label: 'Read Atmospheric Barometer',
      action: (sound) => {
        sound.playClockTick();
        return 'Station hull pressure steady at 760 mmHg.';
      },
    });
    group.add(g);
  }

  // 22. WUNDERKAMMER / APOTHECARY CURIOSITIES CABINET
  _buildWunderkammerCabinet(x, y, z, yaw, group, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.25, 0.52), this.mats.mahogany);
    cab.position.y = 1.125;
    g.add(cab);
    const glassFront = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.92), this.mats.glassTube);
    glassFront.position.set(0, 1.18, 0.27);
    g.add(glassFront);

    const vialMats = [this.mats.emeraldFlask, this.mats.amberFlask, this.mats.leydenGlass, this.mats.brass, this.mats.limestone];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const m = vialMats[Math.floor(rand() * vialMats.length)];
        const obj = rand() > 0.4
          ? new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.24, 8), m)
          : new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), m);
        obj.position.set(-0.48 + col * 0.24, 0.42 + row * 0.46, 0.16);
        g.add(obj);
      }
    }
    group.add(g);
  }

  // 23. ANTIQUARIAN ARCHIVAL FOLIO LECTERN (Real 17th–18th c. Wikimedia Plates!)
  _buildArchivalFolioLectern(x, y, z, yaw, plateKey, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 1.08, 10), this.mats.mahogany);
    ped.position.y = 0.54;
    g.add(ped);
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.86), this.mats.mahogany);
    desk.position.set(0, 1.12, 0);
    desk.rotation.x = 0.38;
    g.add(desk);

    const pMat = this.mats.plateMats[plateKey] || this.mats.parchment;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.76), pMat);
    plate.position.set(0, 1.18, 0.02);
    plate.rotation.x = -Math.PI / 2 + 0.38;
    g.add(plate);

    const title = PLATE_TITLES[plateKey] || 'Historical Archival Plate';
    interactables.push({
      x, y: y + 1.2, z, radius: 2.6,
      label: `Inspect Archival Folio (${title})`,
      action: (sound) => {
        sound.playFootstep('wood');
        return title;
      },
    });
    group.add(g);
  }

  // 24. FRAMED ARCHIVAL ENGRAVING GALLERY EASEL (Real 17th–18th c. Wikimedia Plates!)
  _buildArchivalEasel(x, y, z, yaw, plateKey, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (const sx of [-0.42, 0.42]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 2.05, 8), this.mats.mahogany);
      leg.position.set(sx, 0.98, 0.08);
      leg.rotation.x = -0.14;
      g.add(leg);
    }
    const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.95, 8), this.mats.mahogany);
    backLeg.position.set(0, 0.92, -0.34);
    backLeg.rotation.x = 0.28;
    g.add(backLeg);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.07), this.mats.mahogany);
    frame.position.set(0, 1.54, 0.14);
    frame.rotation.x = -0.14;
    g.add(frame);
    const pMat = this.mats.plateMats[plateKey] || this.mats.parchment;
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 1.04), pMat);
    plate.position.set(0, 1.54, 0.185);
    plate.rotation.x = -0.14;
    g.add(plate);

    const title = PLATE_TITLES[plateKey] || 'Framed Archival Engraving';
    interactables.push({
      x, y: y + 1.4, z, radius: 2.7,
      label: 'Examine Framed Engraving',
      action: (sound) => {
        sound.playClockTick();
        return title;
      },
    });
    group.add(g);
  }

  // 1. PHILOSOPHY: Floating Platonic Polyhedra in nested brass rings + lectern
  _buildPhilosophyPolyhedron(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const ped = new THREE.Mesh(this.geos.pedestal, this.mats.mahogany);
    ped.position.y = 0.425;
    g.add(ped);

    const cradle = new THREE.Group();
    cradle.position.y = 1.65;
    g.add(cradle);

    const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), this.mats.brassWireframe);
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.mats.plasmaAmber);
    const ring = new THREE.Mesh(this.geos.torusRing, this.mats.brass);
    cradle.add(outer, inner, ring);

    let speed = 1;
    animators.push((t, dt, boost) => {
      outer.rotation.y += dt * 0.4 * speed * boost;
      outer.rotation.x += dt * 0.25 * speed * boost;
      inner.rotation.y -= dt * 0.8 * speed * boost;
      ring.rotation.z += dt * 0.35 * speed * boost;
      cradle.position.y = 1.65 + Math.sin(t * 1.4 + x) * 0.05;
    });

    interactables.push({
      x, y: y + 1.5, z, radius: 2.6,
      label: 'Turn Philosophical Polyhedron',
      action: (sound) => {
        speed = speed === 1 ? 3.2 : 1;
        sound.playLeverClunk();
        return speed > 1 ? 'Polyhedral frame set into faster motion.' : 'Frame slowed to quiet rotation.';
      },
    });
    group.add(g);
  }

  // 2. HISTORY: Illuminated Antique Globe on turned oak stand + rolled scrolls
  _buildHistoryGlobeArchive(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.46, 0.88, 10), this.mats.mahogany);
    stand.position.y = 0.44;
    g.add(stand);

    const yokePin = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.18, 8), this.mats.brass);
    yokePin.position.y = 0.92;
    g.add(yokePin);

    const meridian = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 8, 28), this.mats.brass);
    meridian.position.y = 1.48;
    meridian.rotation.z = 0.41; // Earth axial tilt 23.5 deg
    g.add(meridian);

    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.47, 24, 18),
      new THREE.MeshStandardMaterial({ map: this.textures.antiqueGlobeMap, roughness: 0.55, metalness: 0.04 })
    );
    globe.position.y = 1.48;
    globe.rotation.z = 0.41;
    g.add(globe);

    // Rolled parchment scrolls resting on a brass side rack
    for (let k = 0; k < 3; k++) {
      const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.56, 8), this.mats.parchment);
      scroll.rotation.z = Math.PI / 2;
      scroll.position.set(0.0, 0.94 + k * 0.08, 0.46);
      g.add(scroll);
    }

    let spin = 0.35;
    animators.push((t, dt, boost) => {
      globe.rotation.y += dt * spin * boost;
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Spin Historical Globe',
      action: (sound) => {
        spin = spin > 1 ? 0.35 : 2.6;
        sound.playLeverClunk();
        return 'The antique globe turns slowly on its meridian.';
      },
    });
    group.add(g);
  }

  // 3. ENGLISH / CMU PRESS: Mechanical Rotary Printing Press with rolling brass cylinders
  _buildPrintingPress(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Cast-iron press bed & frame
    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 0.86), this.mats.darkIron);
    bed.position.y = 0.425;
    g.add(bed);
    for (const sx of [-0.62, 0.62]) {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.35, 0.72), this.mats.darkIron);
      side.position.set(sx, 1.15, 0);
      g.add(side);
    }
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.14, 14), this.mats.brass);
    roller.rotation.z = Math.PI / 2;
    roller.position.set(0, 1.32, 0);
    g.add(roller);

    const inkRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.14, 12), this.mats.copper);
    inkRoller.rotation.z = Math.PI / 2;
    inkRoller.position.set(0, 1.66, 0.14);
    g.add(inkRoller);

    const flywheel = new THREE.Mesh(this.geos.gearBig, this.mats.brass);
    flywheel.rotation.y = Math.PI / 2;
    flywheel.position.set(0.76, 1.25, 0);
    g.add(flywheel);

    // Fresh parchment sheet resting on press bed
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.02, 0.56), this.mats.parchment);
    sheet.position.set(0, 0.87, 0.12);
    g.add(sheet);

    let speed = 1;
    animators.push((t, dt, boost) => {
      const s = speed * boost;
      roller.rotation.x += dt * 1.4 * s;
      inkRoller.rotation.x -= dt * 2.4 * s;
      flywheel.rotation.z += dt * 1.1 * s;
      sheet.position.z = 0.12 + Math.sin(t * 2.2 * s) * 0.16;
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.7,
      label: 'Cycle Printing Press',
      action: (sound) => {
        speed = speed === 1 ? 2.8 : 1;
        sound.playLeverClunk();
        return speed > 1 ? 'Press rollers running.' : 'Press returned to idle pace.';
      },
    });
    group.add(g);
  }

  // 4. ENGLISH / GENERAL: Tall Floor-to-Ceiling Carved Oak Bookcase
  _buildLibraryStack(x, y, z, yaw, group, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 2.35, 0.44), this.mats.mahogany);
    frame.position.y = 1.175;
    g.add(frame);

    const bookMats = [this.mats.bookRed, this.mats.bookGreen, this.mats.bookBlue, this.mats.bookOchre];
    for (let shelf = 0; shelf < 4; shelf++) {
      const sy = 0.34 + shelf * 0.52;
      for (let bx = -0.58; bx <= 0.58; bx += 0.16) {
        const bh = 0.28 + rand() * 0.12;
        const book = new THREE.Mesh(new THREE.BoxGeometry(0.11, bh, 0.32), bookMats[Math.floor(rand() * bookMats.length)]);
        book.position.set(bx, sy + bh * 0.5, 0.08);
        g.add(book);
      }
    }
    const brassTop = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.48), this.mats.brass);
    brassTop.position.y = 2.38;
    g.add(brassTop);
    group.add(g);
  }

  // 5. LANGUAGES & LINGUISTICS: Brass Acoustic Phonograph Horn + Wax Cylinder
  _buildLinguisticsPhonograph(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.05, 0.82), this.mats.mahogany);
    cabinet.position.y = 0.525;
    g.add(cabinet);

    const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 18), this.mats.darkIron);
    platter.position.y = 1.09;
    g.add(platter);

    const hornNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.55, 10), this.mats.brass);
    hornNeck.position.set(-0.18, 1.38, -0.15);
    hornNeck.rotation.z = -0.45;
    g.add(hornNeck);

    const hornBell = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.72, 16, 1, true), this.mats.brassDouble);
    hornBell.position.set(0.12, 1.72, 0.06);
    hornBell.rotation.z = -Math.PI * 0.62;
    g.add(hornBell);

    let speed = 1;
    animators.push((t, dt, boost) => {
      platter.rotation.y += dt * 2.2 * speed * boost;
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Wind Acoustic Phonograph',
      action: (sound) => {
        speed = speed === 1 ? 2.5 : 1;
        sound.playLiftBell();
        return 'Brass horn resonates with a faint archival recording.';
      },
    });
    group.add(g);
  }

  // 6. STATISTICS & DATA SCIENCE: Mechanical Galton Probability Board (Bell Curve!)
  _buildStatisticsGaltonBoard(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.78, 0.48), this.mats.oak);
    stand.position.y = 0.39;
    g.add(stand);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.56, 0.16), this.mats.mahogany);
    frame.position.y = 1.56;
    g.add(frame);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.20, 1.44, 0.20), this.mats.glassTube);
    glass.position.y = 1.56;
    g.add(glass);

    // Triangular brass peg lattice
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), this.mats.brass);
        peg.rotation.x = Math.PI / 2;
        peg.position.set((col - row * 0.5) * 0.18, 2.08 - row * 0.16, 0.02);
        g.add(peg);
      }
    }

    // Glowing normal-distribution histogram bars along the bottom!
    const heights = [0.08, 0.18, 0.36, 0.54, 0.62, 0.54, 0.36, 0.18, 0.08];
    const bars = [];
    heights.forEach((h, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.12), this.mats.plasmaAmber);
      bar.position.set((i - 4) * 0.125, 0.88 + h * 0.5, 0.02);
      g.add(bar);
      bars.push({ bar, baseH: h, idx: i });
    });

    let active = 1;
    animators.push((t, dt, boost) => {
      bars.forEach((b) => {
        const s = 0.85 + 0.2 * Math.sin(t * 2.4 * active + b.idx * 0.6);
        b.bar.scale.y = s;
      });
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Release Galton Bead Cascade',
      action: (sound) => {
        active = active === 1 ? 3.0 : 1;
        sound.playLeverClunk();
        return 'Beads cascade through the brass pins into a bell curve.';
      },
    });
    group.add(g);
  }

  // 7. CIVIL & ENVIRONMENTAL ENGINEERING: Scale Brass Truss Bridge Model
  _buildCivilTrussBridge(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Two masonry bridge piers + wooden display plinth
    const table = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.84, 0.82), this.mats.oak);
    table.position.y = 0.42;
    g.add(table);
    for (const sx of [-0.82, 0.82]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.58), this.mats.limestone);
      pier.position.set(sx, 1.12, 0);
      g.add(pier);
    }
    // Truss deck & arch chord
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.08, 0.46), this.mats.darkIron);
    deck.position.y = 1.40;
    g.add(deck);
    for (const sz of [-0.21, 0.21]) {
      const topChord = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.055, 0.055), this.mats.brass);
      topChord.position.set(0, 1.88, sz);
      g.add(topChord);
      for (let i = -3; i <= 3; i++) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.52, 6), this.mats.brass);
        strut.position.set(i * 0.23, 1.64, sz);
        strut.rotation.z = (i % 2 === 0 ? 0.35 : -0.35);
        g.add(strut);
      }
    }
    // Tiny load-test brass carriage moving slowly across the span
    const car = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), this.mats.copper);
    car.position.set(0, 1.52, 0);
    g.add(car);

    let speed = 1;
    animators.push((t, dt, boost) => {
      car.position.x = Math.sin(t * 0.85 * speed * boost) * 0.72;
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 2.7,
      label: 'Run Truss Load Test',
      action: (sound) => {
        speed = speed === 1 ? 3.0 : 1;
        sound.playLeverClunk();
        return 'Test carriage traversing the brass truss span.';
      },
    });
    group.add(g);
  }

  // 8. CIVIL & ENVIRONMENTAL ENGINEERING: Glass Hydraulic Flow Flume
  _buildHydraulicFlume(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.92, 0.62), this.mats.darkIron);
    base.position.y = 0.46;
    g.add(base);
    const channel = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.48, 0.44), this.mats.glassTube);
    channel.position.y = 1.18;
    g.add(channel);
    const water = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.26, 0.36), this.mats.plasmaCyan);
    water.position.y = 1.08;
    g.add(water);
    const wheel = new THREE.Mesh(this.geos.gearMed, this.mats.copper);
    wheel.position.set(0, 1.32, 0);
    g.add(wheel);

    let flow = 1;
    animators.push((t, dt, boost) => {
      wheel.rotation.z -= dt * 1.8 * flow * boost;
      water.scale.y = 0.92 + 0.08 * Math.sin(t * 3.5 * flow);
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.6,
      label: 'Adjust Hydraulic Flume Flow',
      action: (sound) => {
        flow = flow === 1 ? 2.8 : 1;
        sound.playSteamHiss(0.08);
        return 'Hydraulic flow rate adjusted.';
      },
    });
    group.add(g);
  }

  // 9. PSYCHOLOGY / NEUROSCIENCE: Brass Optical Zoetrope Drum & Glass Dome
  _buildPsychologyZoetrope(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const ped = new THREE.Mesh(this.geos.pedestal, this.mats.mahogany);
    ped.position.y = 0.425;
    g.add(ped);

    const drum = new THREE.Group();
    drum.position.y = 1.25;
    g.add(drum);

    const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.08, 20), this.mats.brass);
    drum.add(basePlate);
    // Slotted zoetrope brass staves
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const stave = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.03), this.mats.darkIron);
      stave.position.set(Math.cos(a) * 0.46, 0.30, Math.sin(a) * 0.46);
      stave.rotation.y = -a + Math.PI / 2;
      drum.add(stave);
    }
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), this.mats.plasmaCyan);
    core.position.y = 0.32;
    drum.add(core);

    let speed = 1;
    animators.push((t, dt, boost) => {
      drum.rotation.y += dt * 1.4 * speed * boost;
      core.rotation.x += dt * 0.9 * speed;
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Spin Optical Zoetrope',
      action: (sound) => {
        speed = speed === 1 ? 3.5 : 1;
        sound.playLeverClunk();
        return 'Optical drum spinning at viewing cadence.';
      },
    });
    group.add(g);
  }

  // 10. SOCIAL & DECISION SCIENCES: Balanced Brass Decision Scales
  _buildDecisionBalance(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.86, 0.78), this.mats.mahogany);
    table.position.y = 0.43;
    g.add(table);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.05, 10), this.mats.brass);
    post.position.y = 1.38;
    g.add(post);

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 1.86;
    g.add(beamPivot);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 0.055), this.mats.brass);
    beamPivot.add(beam);

    for (const s of [-0.52, 0.52]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.48, 6), this.mats.copper);
      chain.position.set(s, -0.24, 0);
      beamPivot.add(chain);
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.08, 14), this.mats.brass);
      pan.position.set(s, -0.50, 0);
      beamPivot.add(pan);
      const weight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), s < 0 ? this.mats.plasmaAmber : this.mats.plasmaCyan);
      weight.position.set(s, -0.42, 0);
      beamPivot.add(weight);
    }

    let tiltBias = 0;
    animators.push((t, dt, boost) => {
      beamPivot.rotation.z = tiltBias + Math.sin(t * 1.4 * boost + x) * 0.16;
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Shift Brass Balance Scale',
      action: (sound) => {
        tiltBias = tiltBias === 0 ? 0.24 : (tiltBias > 0 ? -0.24 : 0);
        sound.playLeverClunk();
        return 'Balance beam shifted toward equilibrium.';
      },
    });
    group.add(g);
  }

  // 11. ARCHITECTURE / DESIGN: Illuminated Blueprint Drafting Table + Scale Classical Dome
  _buildArchitectureDraftingTable(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const legs = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.92, 0.86), this.mats.oak);
    legs.position.y = 0.46;
    g.add(legs);

    const board = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.98), this.mats.mahogany);
    board.position.set(0, 0.98, 0);
    board.rotation.x = 0.20;
    g.add(board);

    const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.02, 0.78), this.mats.blueprint);
    sheet.position.set(0, 1.02, 0);
    sheet.rotation.x = 0.20;
    g.add(sheet);

    // Scale classical dome model mounted on a brass turntable beside the drawing
    const model = new THREE.Group();
    model.position.set(0.42, 1.08, -0.16);
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.22, 14), this.mats.limestone);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.terracotta);
    dome.position.y = 0.11;
    model.add(drum, dome);
    g.add(model);

    let spin = 0.3;
    animators.push((t, dt, boost) => {
      model.rotation.y += dt * spin * boost;
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.6,
      label: 'Rotate Architectural Model',
      action: (sound) => {
        spin = spin > 1 ? 0.3 : 2.2;
        sound.playLeverClunk();
        return 'Scale rotunda turned on its plinth.';
      },
    });
    group.add(g);
  }

  // 12. DEAN / PROVOST / REGISTRAR: Tall Grandfather Pendulum Clock
  _buildGrandfatherClock(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.38, 0.44), this.mats.mahogany);
    body.position.y = 1.19;
    g.add(body);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 0.50), this.mats.brass);
    crown.position.y = 2.44;
    g.add(crown);

    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.24, 18), this.mats.gaugeFace);
    dial.position.set(0, 1.98, 0.23);
    g.add(dial);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.02), this.mats.darkIron);
    hand.position.set(0, 1.98, 0.245);
    g.add(hand);

    const pendPivot = new THREE.Group();
    pendPivot.position.set(0, 1.56, 0.23);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.82, 6), this.mats.brass);
    rod.position.y = -0.41;
    const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14), this.mats.brass);
    bob.rotation.x = Math.PI / 2;
    bob.position.y = -0.82;
    pendPivot.add(rod, bob);
    g.add(pendPivot);

    animators.push((t, dt, boost) => {
      pendPivot.rotation.z = Math.sin(t * Math.PI * 1.0) * 0.24;
      hand.rotation.z -= dt * 0.25 * boost;
    });

    interactables.push({
      x, y: y + 1.5, z, radius: 2.6,
      label: 'Chime Hall Clock',
      action: (sound) => {
        sound.playLiftBell();
        return 'The brass clock chimes across the office.';
      },
    });
    group.add(g);
  }

  // 13. NETWORK / CLUSTER / CABLING / TELECOM: Western Electric 555 Cordboard & CMU Trunk Patch Bay
  _buildTelecomSwitchboard(x, y, z, yaw, group, animators, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Tall upright mahogany-trimmed dark-iron switchboard cabinet + projecting operator cord shelf
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.08, 0.46), this.mats.darkIron);
    rack.position.y = 1.04;
    g.add(rack);
    for (const sx of [-0.61, 0.61]) {
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.08, 0.50), this.mats.mahogany);
      cheek.position.set(sx, 1.04, 0.02);
      g.add(cheek);
    }
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.10, 0.54), this.mats.brass);
    cornice.position.set(0, 2.11, 0.02);
    g.add(cornice);

    // Operator mahogany key-shelf & brass cord-weight trough at waist height (y = 0.90m)
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.34), this.mats.mahogany);
    shelf.position.set(0, 0.90, 0.34);
    g.add(shelf);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.045, 0.028), this.mats.brass);
    lip.position.set(0, 0.91, 0.51);
    g.add(lip);

    // 6 operator RING / TALK lever keys along the front of the mahogany shelf
    const talkKeys = [];
    for (let k = 0; k < 6; k++) {
      const kp = new THREE.Group();
      kp.position.set(-0.42 + k * 0.168, 0.935, 0.41);
      const baseEsc = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.065), this.mats.brass);
      kp.add(baseEsc);
      const bat = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.065, 8), this.mats.copper);
      bat.position.y = 0.032;
      kp.add(bat);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), k % 2 === 0 ? this.mats.darkIron : this.mats.crimson);
      tip.position.y = 0.066;
      kp.add(tip);
      g.add(kp);
      talkKeys.push(kp);
    }

    // Glass-fronted Strowger rotary stepping-switch bay in lower panel (y = 0.46m)
    const strowgerWin = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.34, 0.025), this.mats.glassTube);
    strowgerWin.position.set(0, 0.48, 0.24);
    g.add(strowgerWin);
    const strowgerRotors = [];
    for (let s = -1; s <= 1; s++) {
      const bank = new THREE.Group();
      bank.position.set(s * 0.25, 0.48, 0.18);
      const stator = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.12, 14, 1, false, 0, Math.PI), this.mats.brass);
      stator.rotation.y = -Math.PI * 0.5;
      bank.add(stator);
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.018, 0.018), this.mats.copper);
      wiper.position.z = 0.03;
      bank.add(wiper);
      g.add(bank);
      strowgerRotors.push({ wiper, targetAng: 0 });
    }

    // Overhead illuminated trunk status header display (512 x 144 CanvasTexture)
    const hdrCanvas = document.createElement('canvas');
    hdrCanvas.width = 512;
    hdrCanvas.height = 144;
    const hCtx = hdrCanvas.getContext('2d');
    const hdrTex = new THREE.CanvasTexture(hdrCanvas);
    hdrTex.colorSpace = THREE.SRGBColorSpace;
    const hdrScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.26),
      new THREE.MeshBasicMaterial({ map: hdrTex })
    );
    hdrScreen.position.set(0, 1.88, 0.242);
    g.add(hdrScreen);

    // 6x8 brass TRS jack field (48 jacks + jewel supervisory lamps)
    const jackPos = [];
    const lamps = [];
    for (let r = 0; r < 6; r++) {
      // Engraved white-on-ebonite designation strip per row
      const strip = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.018, 0.012), this.mats.brass);
      strip.position.set(0, 1.07 + r * 0.112, 0.236);
      g.add(strip);
      for (let c = 0; c < 8; c++) {
        const jx = -0.455 + c * 0.13;
        const jy = 1.03 + r * 0.112;
        jackPos.push({ x: jx, y: jy });

        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 10), this.mats.brass);
        sleeve.rotation.x = Math.PI / 2;
        sleeve.position.set(jx, jy, 0.236);
        g.add(sleeve);

        const lamp = new THREE.Mesh(
          new THREE.SphereGeometry(0.017, 8, 6),
          (r + c) % 2 === 0 ? this.mats.plasmaCyan : this.mats.plasmaAmber
        );
        lamp.position.set(jx + 0.032, jy + 0.022, 0.242);
        g.add(lamp);
        lamps.push({ lamp, r, c, phase: rand() * 6.28 });
      }
    }

    // 6 braided cloth patch cords with 3D brass 1/4" TRS plugs that re-patch across 4 trunk modes!
    const cordColors = [this.mats.crimson, this.mats.bookGreen, this.mats.copper, this.mats.brass, this.mats.crimson, this.mats.bookGreen];
    const trunkConfigs = [
      {
        code: 'TRUNK 01 · ANDREW CAMPUS TOKEN RING (4 Mbps)',
        sub: 'BAKER 254 <-> WEAN 5400 <-> CYERT AFS VICE · 6 CORDS UP',
        pairs: [[0, 41], [2, 35], [9, 44], [12, 38], [15, 46], [21, 47]],
        keyTilt: [0.35, -0.30, 0.35, 0.35, -0.30, 0.35],
        rate: 2.2,
        toast: 'Trunk 01 patched: CMU Andrew Campus Token Ring <-> Baker Hall Vice File Servers.',
      },
      {
        code: 'TRUNK 02 · ARPANET IMP #14 / C.mmp CROSSBAR',
        sub: 'CMU-10A <-> BBN CAMBRIDGE <-> RAND SANTA MONICA · 56 kbps',
        pairs: [[1, 32], [5, 29], [8, 43], [14, 39], [19, 45], [23, 40]],
        keyTilt: [-0.32, 0.35, -0.32, 0.35, 0.35, -0.32],
        rate: 4.5,
        toast: 'Trunk 02 patched: ARPANET IMP #14 & C.mmp 16-processor crossbar trunk.',
      },
      {
        code: 'TRUNK 03 · SUITE 219 RIEMANNIAN CARRIER BRIDGE',
        sub: 'FOUR WING RESONANCE RELAYS -> ROTUNDA 219 PHASE LOCK',
        pairs: [[3, 42], [4, 43], [11, 34], [12, 35], [18, 27], [19, 28]],
        keyTilt: [0.38, 0.38, 0.38, 0.38, 0.38, 0.38],
        rate: 6.4,
        toast: 'Trunk 03 patched: Four wing acoustic relays bridged directly to Suite 219.',
      },
      {
        code: 'TRUNK 04 · NIGHT BELL & ALL-LINE LOOPBACK TEST',
        sub: 'STROWGER SELECTORS HOME · 48 EXTENSION LINES CLEAR',
        pairs: [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]],
        keyTilt: [0, 0, 0, 0, 0, 0],
        rate: 0.7,
        toast: 'Trunk 04 patched: Night bell armed — 48 extension lines in local loopback.',
      },
    ];

    const cordMeshes = [];
    const buildCordsForMode = (mIdx) => {
      while (cordMeshes.length > 0) {
        const old = cordMeshes.pop();
        g.remove(old);
        if (old.geometry) old.geometry.dispose();
      }
      const cfg = trunkConfigs[mIdx];
      cfg.pairs.forEach(([ja, jb], ci) => {
        const pa = jackPos[ja % jackPos.length];
        const pb = jackPos[jb % jackPos.length];
        const sagY = Math.min(pa.y, pb.y) - (0.16 + (ci % 3) * 0.055);
        const midX = (pa.x + pb.x) * 0.5 + (ci - 2.5) * 0.018;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(pa.x, pa.y, 0.275),
          new THREE.Vector3(pa.x * 0.7 + midX * 0.3, sagY + 0.06, 0.36 + (ci % 2) * 0.03),
          new THREE.Vector3(midX, Math.max(0.93, sagY), 0.39 + (ci % 3) * 0.022),
          new THREE.Vector3(pb.x * 0.7 + midX * 0.3, sagY + 0.06, 0.36 + (ci % 2) * 0.03),
          new THREE.Vector3(pb.x, pb.y, 0.275),
        ]);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.011, 7, false), cordColors[ci % cordColors.length]);
        g.add(tube);
        cordMeshes.push(tube);

        for (const pt of [pa, pb]) {
          const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.055, 8), this.mats.brass);
          plug.rotation.x = Math.PI / 2;
          plug.position.set(pt.x, pt.y, 0.258);
          g.add(plug);
          cordMeshes.push(plug);
        }
      });

      hCtx.fillStyle = '#141a17';
      hCtx.fillRect(0, 0, 512, 144);
      hCtx.strokeStyle = '#c89e4c';
      hCtx.lineWidth = 4;
      hCtx.strokeRect(6, 6, 500, 132);
      hCtx.fillStyle = mIdx === 2 ? '#7ef3ff' : '#ffd27d';
      hCtx.font = 'bold 16.5px monospace';
      hCtx.fillText(cfg.code, 20, 46, 472);
      hCtx.fillStyle = '#cbe0d4';
      hCtx.font = '14px monospace';
      hCtx.fillText(cfg.sub, 20, 82, 472);
      hCtx.fillStyle = '#8ec79e';
      hCtx.font = 'bold 14px monospace';
      hCtx.fillText(`STROWGER BANK #0${mIdx + 1} · BELL R1-MF SIGNALING LOCKED`, 20, 116, 472);
      hdrTex.needsUpdate = true;

      strowgerRotors.forEach((sr, si) => {
        sr.targetAng = -0.9 + ((mIdx * 0.55 + si * 0.42) % 1.8);
      });
    };

    let mode = 0;
    buildCordsForMode(0);

    animators.push((t, dt) => {
      const cfg = trunkConfigs[mode];
      const activeSet = new Set(cfg.pairs.flat());
      for (let i = 0; i < lamps.length; i++) {
        const l = lamps[i];
        const patched = activeSet.has(i);
        const pulse = patched
          ? (Math.sin(t * cfg.rate * 2.4 + l.phase) > -0.35 ? 1.28 : 0.65)
          : (Math.sin(t * 1.1 + l.phase) > 0.82 ? 0.92 : 0.42);
        l.lamp.scale.setScalar(pulse);
      }
      for (let k = 0; k < talkKeys.length; k++) {
        const goal = cfg.keyTilt[k] || 0;
        talkKeys[k].rotation.x += (goal - talkKeys[k].rotation.x) * Math.min(1, (dt || 0.016) * 10);
      }
      for (const sr of strowgerRotors) {
        sr.wiper.rotation.z += (sr.targetAng - sr.wiper.rotation.z) * Math.min(1, (dt || 0.016) * 8);
      }
    });

    interactables.push({
      x, y: y + 1.3, z, radius: 2.6,
      label: 'Re-Patch Cordboard Trunk Circuits',
      action: (sound) => {
        mode = (mode + 1) % trunkConfigs.length;
        buildCordsForMode(mode);
        if (sound && sound.playSwitchboardPatch) sound.playSwitchboardPatch(mode);
        else if (sound) sound.playLeverClunk();
        return trunkConfigs[mode].toast;
      },
    });
    group.add(g);
  }

  // 14. AUDITORIUM: Ceremonial Lecture Podium + Brass Acoustic Canopy
  _buildLecturePodium(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const lectern = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.22, 0.72), this.mats.mahogany);
    lectern.position.y = 0.61;
    g.add(lectern);
    const folio = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.44), this.mats.parchment);
    folio.position.set(0, 1.25, 0);
    folio.rotation.x = 0.22;
    g.add(folio);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.06, 10, 32), this.mats.brass);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 3.55;
    g.add(halo);

    animators.push((t, dt) => {
      halo.rotation.z += dt * 0.18;
    });
    interactables.push({
      x, y: y + 1.2, z, radius: 3.0,
      label: 'Tap Lecture Podium Chime',
      action: (sound) => {
        sound.playLiftBell();
        return 'A clear tone echoes through the auditorium.';
      },
    });
    group.add(g);
  }

  // =========================================================================
  // WALKABLE STAIRCASES — wall-aware flights with real stairwell openings
  // =========================================================================
  // Ray/segment distance along (dx,dz) from (ox,oz); returns Infinity if no hit.
  _rayHit(ox, oz, dx, dz, c) {
    const ex = c.x2 - c.x1, ez = c.z2 - c.z1;
    const denom = dx * ez - dz * ex;
    if (Math.abs(denom) < 1e-9) return Infinity;
    const wx = c.x1 - ox, wz = c.z1 - oz;
    const t = (wx * ez - wz * ex) / denom;
    const u = (wx * dz - wz * dx) / denom;
    return t >= 0 && u >= 0 && u <= 1 ? t : Infinity;
  }

  // Free run length along a direction, testing parallel rays across the stair width
  // against BOTH solid wall colliders AND doorway openings (so stairs never aim into or block doors!).
  _stairClearance(colliders, doorSegs, x, z, dirX, dirZ, halfW, maxLen) {
    let best = maxLen;
    const px = -dirZ, pz = dirX;
    for (const off of [-halfW, 0, halfW]) {
      const ox = x + px * off, oz = z + pz * off;
      for (const c of colliders) {
        const t = this._rayHit(ox, oz, dirX, dirZ, c);
        if (t < best) best = t;
      }
      for (const ds of doorSegs) {
        const t = this._rayHit(ox, oz, dirX, dirZ, ds) - 0.55;
        if (t >= 0 && t < best) best = t;
      }
    }
    return best;
  }

  // Pick the clearest of 16 headings while strongly avoiding blocking any nearby doorway.
  _pickStairYaw(colliders, doorPassages, x, z, halfW, preferYaw, avoidYaw = null) {
    const doorSegs = [];
    const nearDoors = [];
    for (const p of (doorPassages || [])) {
      if (Math.hypot(p.x - x, p.z - z) > 6.5) continue;
      nearDoors.push(p);
      const span = p.hw + 0.35;
      doorSegs.push({
        x1: p.x - p.dx * span,
        z1: p.z - p.dz * span,
        x2: p.x + p.dx * span,
        z2: p.z + p.dz * span,
      });
    }

    let best = { yaw: preferYaw, clear: -1, score: -Infinity };
    for (let k = 0; k < 16; k++) {
      const yaw = (k / 16) * Math.PI * 2;
      if (avoidYaw !== null) {
        const d = Math.abs(Math.atan2(Math.sin(yaw - avoidYaw), Math.cos(yaw - avoidYaw)));
        if (d < Math.PI * 0.48) continue;
      }
      const dirX = Math.cos(yaw), dirZ = -Math.sin(yaw);
      const clear = this._stairClearance(colliders, doorSegs, x, z, dirX, dirZ, halfW, 5.2);
      const estLen = Math.max(1.8, Math.min(3.15, clear - 0.45));

      // Penalize headings whose flight footprint passes close to any doorway throat
      let doorPenalty = 0;
      for (const p of nearDoors) {
        const rx = p.x - x, rz = p.z - z;
        const along = rx * dirX + rz * dirZ;
        const perp = Math.abs(-rx * dirZ + rz * dirX);
        if (along > -0.35 && along < estLen + 0.85 && perp < halfW + p.hw + 0.55) {
          doorPenalty += (halfW + p.hw + 0.55 - perp) * 3.5;
        }
      }

      const pd = Math.abs(Math.atan2(Math.sin(yaw - preferYaw), Math.cos(yaw - preferYaw)));
      const score = clear - doorPenalty - pd * 0.14;
      if (score > best.score) best = { yaw, clear, score };
    }
    if (best.clear < 0) best.clear = 1.9;
    return best;
  }

  _shaftTexture(down) {
    const key = down ? 'down' : 'up';
    this._shaftTex = this._shaftTex || {};
    if (this._shaftTex[key]) return this._shaftTex[key];
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 72);
    g.addColorStop(0, '#020204');
    g.addColorStop(0.68, '#0c0906');
    g.addColorStop(1, '#261a10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    // Receding brass ladder rails & rungs disappearing into the shaft
    for (let i = 0; i < 6; i++) {
      const inset = 18 + i * 7;
      const a = Math.max(0.06, 0.44 - i * 0.065);
      ctx.strokeStyle = `rgba(218,176,98,${a})`;
      ctx.lineWidth = Math.max(1.2, 3.2 - i * 0.35);
      ctx.strokeRect(inset, inset, 128 - inset * 2, 128 - inset * 2);
      ctx.fillStyle = `rgba(228,186,108,${a * 1.1})`;
      ctx.fillRect(inset + 8, 22 + i * 14, 128 - (inset + 8) * 2, 2.5);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._shaftTex[key] = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
    });
    return this._shaftTex[key];
  }

  _makeDoubleFacedPlaque(w, h, title, subtitle) {
    const signGrp = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      map: makePlaqueTexture(title, subtitle),
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const backing = new THREE.Mesh(new THREE.BoxGeometry(w + 0.022, h + 0.022, 0.018), this.mats.brass);
    signGrp.add(backing);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    front.position.z = 0.015;
    signGrp.add(front);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    back.position.z = -0.015;
    back.rotation.y = Math.PI;
    signGrp.add(back);
    return signGrp;
  }

  _buildStaircase(cur, above, below, stairDef, group, interactables, stairZones, yAt) {
    const x = cur.x;
    const z = cur.z;
    const fy = yAt(x);
    const ceilH = this.world.bounds.ceilingHeight || 4.2;
    const built = this.building.builtFloors.get(cur.floor);
    const colliders = built ? built.colliders : [];
    const doorPassages = built ? built.doorPassages : [];

    // Choose a clean, door-clear orientation for the compact ladder station (< 0.85m wide!)
    const pick = this._pickStairYaw(colliders, doorPassages, x, z, 0.44, stairDef.yaw || 0);
    const yaw = pick.yaw;
    const dirX = Math.cos(yaw);
    const dirZ = -Math.sin(yaw);

    // 1. ASCENDING BRASS LADDER — bolted vertical rails, knurled rungs, safety cage & ceiling hatch!
    if (above) {
      const maxSafeOff = Math.max(0.0, pick.clear - 0.56);
      const upOff = below ? Math.min(0.56, Math.max(0.26, maxSafeOff)) : Math.min(0.32, maxSafeOff);
      const lx = x + dirX * upOff;
      const lz = z + dirZ * upOff;
      const lfy = yAt(lx);

      const g = new THREE.Group();
      g.position.set(lx, lfy, lz);
      g.rotation.y = yaw;
      group.add(g);

      const railHalfZ = 0.24;
      const railX = 0.22;
      // Floor mounting flanges & twin vertical tubular brass ladder stiles rising into ceiling hatch
      for (const sz of [-railHalfZ, railHalfZ]) {
        const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.04, 10), this.mats.darkIron);
        flange.position.set(railX, 0.02, sz);
        g.add(flange);
        const stile = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, ceilH + 0.04, 10), this.mats.brass);
        stile.position.set(railX, ceilH * 0.5, sz);
        g.add(stile);
      }

      // 14 cylindrical copper/brass rungs from y = 0.28m up to ceiling hatch
      const rungCount = Math.max(12, Math.floor((ceilH - 0.25) / 0.29));
      for (let i = 0; i < rungCount; i++) {
        const ry = 0.28 + i * 0.29;
        if (ry > ceilH - 0.12) break;
        const rung = new THREE.Mesh(
          new THREE.CylinderGeometry(0.017, 0.017, railHalfZ * 2, 8),
          i % 2 === 0 ? this.mats.copper : this.mats.brass
        );
        rung.rotation.x = Math.PI / 2;
        rung.position.set(railX, ry, 0);
        g.add(rung);
      }

      // Observatory / ship safety cage hoops above head height (y = 2.18m .. ceilH - 0.22m)
      const cageBottom = 2.18;
      const cageTop = ceilH - 0.22;
      if (cageTop > cageBottom + 0.3) {
        const hoopCount = 4;
        for (let h = 0; h < hoopCount; h++) {
          const hy = cageBottom + (h / (hoopCount - 1)) * (cageTop - cageBottom);
          const hoop = new THREE.Mesh(
            new THREE.TorusGeometry(0.34, 0.014, 6, 18, Math.PI * 1.45),
            this.mats.brass
          );
          hoop.rotation.x = Math.PI / 2;
          hoop.rotation.z = Math.PI * 0.275;
          hoop.position.set(railX - 0.18, hy, 0);
          g.add(hoop);
        }
        for (const ang of [-1.75, Math.PI, 1.75]) {
          const strap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, cageTop - cageBottom, 6),
            this.mats.darkIron
          );
          strap.position.set(
            railX - 0.18 + Math.cos(ang) * 0.34,
            (cageBottom + cageTop) * 0.5,
            Math.sin(ang) * 0.34
          );
          g.add(strap);
        }
      }

      // Framed 0.84m x 0.84m ceiling hatch opening & warm amber hatch lantern
      const hatchS = 0.84;
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(hatchS, hatchS), this._shaftTexture(false));
      hole.rotation.x = Math.PI / 2;
      hole.position.set(railX - 0.12, ceilH - 0.02, 0);
      g.add(hole);
      for (const s of [-1, 1]) {
        const side = new THREE.Mesh(new THREE.BoxGeometry(hatchS + 0.14, 0.28, 0.07), this.mats.limestone);
        side.position.set(railX - 0.12, ceilH - 0.14, s * (hatchS * 0.5 + 0.035));
        g.add(side);
        const end = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, hatchS), this.mats.limestone);
        end.position.set(railX - 0.12 + s * (hatchS * 0.5 + 0.035), ceilH - 0.14, 0);
        g.add(end);
      }
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), this.mats.plasmaAmber);
      beacon.position.set(railX + 0.08, ceilH - 0.24, railHalfZ + 0.12);
      g.add(beacon);

      const plaque = this._makeDoubleFacedPlaque(0.72, 0.24, `↑ FLOOR ${above.floor}`, 'Ladder Shaft');
      plaque.position.set(railX - 0.04, 2.02, 0);
      plaque.rotation.y = -Math.PI / 2;
      g.add(plaque);

      // Walk right up to the rungs to climb, or press [E]!
      stairZones.push({
        x: lx - dirX * 0.38,
        z: lz - dirZ * 0.38,
        dirX,
        dirZ,
        length: 0.68,
        width: 0.66,
        maxRise: 1.75,
        triggerProg: 0.62,
        direction: 'up',
        targetFloor: above.floor,
        targetX: above.x,
        targetZ: above.z,
        label: `Floor ${above.floor}`,
      });
      interactables.push({
        x: lx, y: lfy + 1.4, z: lz, radius: 2.1,
        label: `Climb Ladder to Floor ${above.floor}`,
        action: (sound, game) => {
          sound.playFootstep('metal');
          if (game) {
            game.setFloor(
              above.floor,
              above.x,
              above.z,
              null,
              false,
              'ladder_up',
              `Climbed ladder to Floor ${above.floor}.`
            );
          }
          return '';
        },
      });
    }

    // 2. DESCENDING FLOOR HATCH LADDER — coamed hatch opening, 3-sided safety rail & gooseneck grab-rails!
    if (below) {
      const dnYaw = yaw + Math.PI;
      const dnDirX = Math.cos(dnYaw);
      const dnDirZ = -Math.sin(dnYaw);
      const dnOff = above ? 0.66 : 0.0;
      const hx = x + dnDirX * dnOff;
      const hz = z + dnDirZ * dnOff;
      const hfy = yAt(hx);

      const g = new THREE.Group();
      g.position.set(hx, hfy, hz);
      g.rotation.y = dnYaw;
      group.add(g);

      const hatchW = 0.80;
      const hatchL = 0.80;
      const centerLocalX = 0.42;

      const hole = new THREE.Mesh(new THREE.PlaneGeometry(hatchL, hatchW), this._shaftTexture(true));
      hole.rotation.x = -Math.PI / 2;
      hole.position.set(centerLocalX, 0.018, 0);
      g.add(hole);

      // Limestone & brass hatch coaming curb around all 4 sides (butt-jointed corners, low step-over lip at entry)
      for (const s of [-1, 1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(hatchL + 0.12, 0.075, 0.06), this.mats.limestone);
        curb.position.set(centerLocalX, 0.038, s * (hatchW * 0.5 + 0.03));
        g.add(curb);
      }
      const farCurb = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, hatchW), this.mats.limestone);
      farCurb.position.set(centerLocalX + hatchL * 0.5 + 0.03, 0.038, 0);
      g.add(farCurb);
      const nearLip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.028, hatchW + 0.08), this.mats.brass);
      nearLip.position.set(centerLocalX - hatchL * 0.5 - 0.01, 0.014, 0);
      g.add(nearLip);

      // Ladder stiles descending into hatch + curved brass gooseneck grab-rails rising 1.08m above floor!
      const ladX = centerLocalX + hatchL * 0.5 - 0.09;
      for (const sz of [-0.23, 0.23]) {
        const riserPost = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.96, 8), this.mats.brass);
        riserPost.position.set(ladX, 0.48, sz);
        g.add(riserPost);
        const arch = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 8, 14, Math.PI), this.mats.brass);
        arch.position.set(ladX - 0.14, 0.96, sz);
        g.add(arch);
        const frontDrop = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 8), this.mats.brass);
        frontDrop.position.set(ladX - 0.28, 0.85, sz);
        g.add(frontDrop);
      }
      // Top two brass rungs visible right at the hatch throat
      for (let r = 0; r < 2; r++) {
        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), this.mats.copper);
        rung.rotation.x = Math.PI / 2;
        rung.position.set(ladX - r * 0.03, 0.035 - r * 0.01, 0);
        g.add(rung);
      }

      // Three-sided brass safety guard rail around the floor hatch (entry side open)
      const railY = 0.92;
      for (const s of [-1, 1]) {
        const rz = s * (hatchW * 0.5 + 0.04);
        const sRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, hatchL, 8), this.mats.brass);
        sRail.rotation.z = Math.PI / 2;
        sRail.position.set(centerLocalX, railY, rz);
        g.add(sRail);
        for (const px of [centerLocalX - hatchL * 0.5, centerLocalX + hatchL * 0.5]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, railY, 6), this.mats.darkIron);
          post.position.set(px, railY * 0.5, rz);
          g.add(post);
        }
      }
      const bRail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, hatchW + 0.08, 8), this.mats.brass);
      bRail.rotation.x = Math.PI / 2;
      bRail.position.set(centerLocalX + hatchL * 0.5, railY, 0);
      g.add(bRail);

      const plaqueD = this._makeDoubleFacedPlaque(0.72, 0.24, `↓ FLOOR ${below.floor}`, 'Ladder Hatch');
      plaqueD.position.set(centerLocalX + hatchL * 0.5 + 0.04, 1.24, 0);
      plaqueD.rotation.y = -Math.PI / 2;
      g.add(plaqueD);

      stairZones.push({
        x: hx + dnDirX * 0.05,
        z: hz + dnDirZ * 0.05,
        dirX: dnDirX,
        dirZ: dnDirZ,
        length: 0.72,
        width: 0.64,
        maxRise: -1.15,
        triggerProg: 0.55,
        direction: 'down',
        targetFloor: below.floor,
        targetX: below.x,
        targetZ: below.z,
        label: `Floor ${below.floor}`,
      });
      interactables.push({
        x: hx + dnDirX * 0.35, y: hfy + 1.1, z: hz + dnDirZ * 0.35, radius: 2.1,
        label: `Descend Ladder to Floor ${below.floor}`,
        action: (sound, game) => {
          sound.playFootstep('metal');
          if (game) {
            game.setFloor(
              below.floor,
              below.x,
              below.z,
              null,
              false,
              'ladder_down',
              `Descended ladder to Floor ${below.floor}.`
            );
          }
          return '';
        },
      });
    }
  }

  // =========================================================================
  // ARCHIVAL TEXT PROJECTORS, RADIO CONSOLES, TAPE DECKS & HALLWAY DETRITUS
  // =========================================================================
  _buildArchivalProjector(x, y, z, yaw, entry, deptLabel, theme, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Magic-lantern brass projector on wooden stand
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 1.05, 8), this.mats.mahogany);
    stand.position.set(0, 0.525, -0.78);
    g.add(stand);
    const lantern = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.48), this.mats.brass);
    lantern.position.set(0, 1.20, -0.78);
    g.add(lantern);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.22, 12), this.mats.copper);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 1.20, -0.46);
    g.add(lens);

    // Subtle volumetric projection light cone between lens and glass screen!
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.74, 1.05, 16, 1, true), this.mats.projBeam);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(0, 1.28, 0.08);
    g.add(beam);

    // 2. Freestanding brass-framed frosted projection screen displaying the pre-20th-c. text!
    const cacheKey = `${entry.work}:${theme}`;
    let screenMat = this.textScreenCache.get(cacheKey);
    if (!screenMat) {
      const tex = makeProjectionScreenTexture(entry, deptLabel, theme);
      screenMat = new THREE.MeshBasicMaterial({ map: tex });
      this.textScreenCache.set(cacheKey, screenMat);
    }

    for (const sx of [-0.88, 0.88]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.08, 8), this.mats.darkIron);
      post.position.set(sx, 1.04, 0.62);
      g.add(post);
    }
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.84, 1.38, 0.055), this.mats.brass);
    frame.position.set(0, 1.44, 0.62);
    g.add(frame);
    const screenFront = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.28), screenMat);
    screenFront.position.set(0, 1.44, 0.655);
    g.add(screenFront);
    const screenBack = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.28), screenMat);
    screenBack.position.set(0, 1.44, 0.585);
    screenBack.rotation.y = Math.PI;
    g.add(screenBack);

    animators.push((t) => {
      beam.material.opacity = 0.09 + 0.03 * Math.sin(t * 7.5 + x);
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 3.1,
      label: `Read Projected Text (${entry.author})`,
      action: (sound, game) => {
        sound.playClockTick();
        if (game && game.openTextReader) {
          game.openTextReader(entry, deptLabel);
          return null;
        }
        return `${entry.work} — ${entry.author}`;
      },
    });
    group.add(g);
  }

  _buildTapeDeck(x, y, z, yaw, label, group, animators, interactables, soundBeacons) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    if (!this._vuPanelMats) {
      this._vuPanelMats = [0, 1, 2, 3].map(
        (m) => new THREE.MeshStandardMaterial({
          map: makeVUMeterPanelTexture(m),
          emissive: m === 3 ? '#1a140c' : '#ffcf7c',
          emissiveMap: makeVUMeterPanelTexture(m),
          emissiveIntensity: m === 3 ? 0.08 : 0.42,
          roughness: 0.32,
          metalness: 0.18,
        })
      );
    }

    // Studio oak console table + lower tape reel storage shelf
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.80, 0.60), this.mats.oak);
    table.position.y = 0.40;
    g.add(table);

    // Sloped Ampex 351 quarter-inch studio transport & meter bridge
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.50, 0.36), this.mats.darkIron);
    chassis.position.set(0, 1.05, -0.02);
    g.add(chassis);
    const facePlate = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 0.02), this.mats.mercury);
    facePlate.position.set(0, 1.11, 0.165);
    g.add(facePlate);

    // Upper twin-VU meter bridge
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.20, 0.24), this.mats.darkIron);
    bridge.position.set(0, 1.38, -0.05);
    g.add(bridge);
    const vuPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.18), this._vuPanelMats[0]);
    vuPanel.position.set(0, 1.38, 0.072);
    g.add(vuPanel);

    // 3D swinging VU meter needles over left & right VU windows
    const vuNeedleGeo = new THREE.BoxGeometry(0.005, 0.075, 0.005);
    vuNeedleGeo.translate(0, 0.036, 0);
    const vuNeedleL = new THREE.Mesh(vuNeedleGeo, this.mats.darkIron);
    vuNeedleL.position.set(-0.225, 1.325, 0.078);
    const vuNeedleR = new THREE.Mesh(vuNeedleGeo, this.mats.darkIron);
    vuNeedleR.position.set(0.018, 1.325, 0.078);
    g.add(vuNeedleL, vuNeedleR);

    // Twin 10.5-inch NAB 3-slot reels with ferric-oxide magnetic tape pancakes
    const makeNABReel = (rx) => {
      const rg = new THREE.Group();
      rg.position.set(rx, 1.15, 0.185);
      const tapePack = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.018, 20), this.mats.mahogany);
      tapePack.rotation.x = Math.PI * 0.5;
      rg.add(tapePack);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.006, 24), this.mats.mercury);
      flange.rotation.x = Math.PI * 0.5;
      flange.position.z = 0.010;
      rg.add(flange);
      for (let s = 0; s < 3; s++) {
        const a = (s * Math.PI * 2) / 3;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.11, 0.009), this.mats.darkIron);
        spoke.position.set(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.012);
        spoke.rotation.z = a + Math.PI * 0.5;
        rg.add(spoke);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.026, 14), this.mats.brass);
      hub.rotation.x = Math.PI * 0.5;
      hub.position.z = 0.008;
      rg.add(hub);
      g.add(rg);
      return rg;
    };
    const reelL = makeNABReel(-0.21);
    const reelR = makeNABReel(0.21);

    // Magnetic head shield block, spring tension arms & solenoid pinch roller
    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.05), this.mats.brass);
    headBlock.position.set(0, 0.96, 0.19);
    g.add(headBlock);

    const pinchArm = new THREE.Group();
    pinchArm.position.set(0.13, 0.96, 0.19);
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 14), this.mats.darkIron);
    roller.rotation.x = Math.PI * 0.5;
    pinchArm.add(roller);
    g.add(pinchArm);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), this.mats.plasmaAmber);
    lamp.position.set(0.32, 0.90, 0.18);
    g.add(lamp);

    // 4 mechanical transport piano keys
    const keyMeshes = [];
    for (let k = 0; k < 4; k++) {
      const km = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.026, 0.045), k === 0 ? this.mats.brass : this.mats.darkIron);
      km.position.set(-0.26 + k * 0.068, 0.89, 0.19);
      g.add(km);
      keyMeshes.push(km);
    }

    const deckModes = [
      {
        speed: 2.2,
        playing: true,
        pinchY: 0.975,
        desc: '7½ IPS PLAYBACK — Reproducing Baker Hall colloquium tape (“Models of Bounded Rationality,” Reel #14). Dual VU meters peaking cleanly at -2 VU.',
      },
      {
        speed: 4.4,
        playing: true,
        pinchY: 0.975,
        desc: '15 IPS STUDIO MASTER — High-speed archival symposium reel (“20 Questions with Nature,” May 1972). Extended high-frequency response engaged.',
      },
      {
        speed: 13.5,
        playing: true,
        pinchY: 0.945,
        desc: 'FAST-FORWARD SHUTTLE — Pinch roller lifted for high-speed reel spooling across index markers; tape counter advancing rapidly.',
      },
      {
        speed: 0.0,
        playing: false,
        pinchY: 0.935,
        desc: 'TRANSPORT STOPPED — Solenoid brakes engaged on both 10.5-inch NAB reels; playback head muted and VU meters resting at -20 dB.',
      },
    ];

    let modeIdx = 0;
    let curSpeed = deckModes[0].speed;

    animators.push((t, dt = 0.016, boost = 1) => {
      const target = deckModes[modeIdx];
      curSpeed += (target.speed - curSpeed) * Math.min(1, dt * 6.5);
      if (Math.abs(curSpeed) > 0.01) {
        reelL.rotation.z -= dt * curSpeed * boost;
        reelR.rotation.z -= dt * curSpeed * 1.08 * boost;
      }
      pinchArm.position.y += (target.pinchY - pinchArm.position.y) * Math.min(1, dt * 10);
      lamp.visible = target.playing;
      if (target.playing) {
        const vuModL = -0.35 + 0.52 * Math.abs(Math.sin(t * (modeIdx === 2 ? 17.0 : 6.3) + x));
        const vuModR = -0.38 + 0.50 * Math.abs(Math.cos(t * (modeIdx === 2 ? 19.0 : 5.4) + z));
        vuNeedleL.rotation.z = -vuModL;
        vuNeedleR.rotation.z = -vuModR;
      } else {
        vuNeedleL.rotation.z += (0.58 - vuNeedleL.rotation.z) * Math.min(1, dt * 8);
        vuNeedleR.rotation.z += (0.58 - vuNeedleR.rotation.z) * Math.min(1, dt * 8);
      }
    });

    const beacon = { x, z, kind: 'lecture', radius: 22, active: true };
    soundBeacons.push(beacon);

    const item = {
      x, y: y + 1.12, z, radius: 2.6,
      label: `Operate ${label} (Ampex 351 Reel-to-Reel)`,
      customInspect: {
        kicker: 'MAGNETIC AUDIO ARCHIVE · ¼-INCH REEL DECK',
        title: `Ampex 351 Studio Recorder — ${label}`,
        operateLabel: 'Cycle Transport [Space]',
      },
      action: (sound) => {
        modeIdx = (modeIdx + 1) % deckModes.length;
        const m = deckModes[modeIdx];
        beacon.active = m.playing;
        vuPanel.material = this._vuPanelMats[modeIdx];
        keyMeshes.forEach((km, idx) => {
          km.position.y = idx === modeIdx ? 0.878 : 0.892;
        });
        if (sound?.playReelTapeDeckAction) sound.playReelTapeDeckAction(modeIdx);
        else sound?.playLeverClunk();
        return m.desc;
      },
    };
    interactables.push(item);
    group.add(g);
  }

  _buildRadioConsole(x, y, z, yaw, group, animators, interactables, soundBeacons, initialBandIdx = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    if (!this._swDialMats) {
      this._swDialMats = [0, 1, 2, 3, 4, 5, 6].map((b) => {
        const tex = makeShortwaveDialTexture(b);
        return new THREE.MeshStandardMaterial({
          map: tex,
          emissive: b === 6 ? '#0a1216' : (b === 4 ? '#fca5a5' : (b === 2 ? '#c084fc' : (b === 3 ? '#86efac' : '#7dd3fc'))),
          emissiveMap: tex,
          emissiveIntensity: b === 6 ? 0.06 : 0.62,
          roughness: 0.25,
          metalness: 0.14,
        });
      });
    }

    // Steel operator desk + receiver cabinet
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.82, 0.62), this.mats.darkIron);
    desk.position.y = 0.41;
    g.add(desk);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.66), this.mats.oak);
    deskTop.position.y = 0.83;
    g.add(deskTop);

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.44, 0.38), this.mats.darkIron);
    receiver.position.set(-0.06, 1.07, -0.03);
    g.add(receiver);

    // Illuminated multi-band slide-rule frequency dial + moving red vernier pointer
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.16), this._swDialMats[0]);
    dial.position.set(-0.16, 1.15, 0.163);
    g.add(dial);

    const dialPointer = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.15, 0.012),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    dialPointer.position.set(-0.12, 1.15, 0.169);
    g.add(dialPointer);

    // 6E5 glowing green "Magic Eye" tuning indicator tube + S-meter gauge
    const magicEye = new THREE.Mesh(
      new THREE.CircleGeometry(0.024, 14),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    magicEye.position.set(0.16, 1.20, 0.164);
    g.add(magicEye);

    const sMeterBack = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.065), this.mats.parchment);
    sMeterBack.position.set(0.27, 1.19, 0.163);
    g.add(sMeterBack);
    const sNeedleGeo = new THREE.BoxGeometry(0.004, 0.048, 0.004);
    sNeedleGeo.translate(0, 0.022, 0);
    const sNeedle = new THREE.Mesh(sNeedleGeo, this.mats.darkIron);
    sNeedle.position.set(0.27, 1.162, 0.167);
    g.add(sNeedle);

    // Louvered brass speaker cabinet + weighted main tuning & bandspread flywheels
    const spkCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.32, 0.28), this.mats.mahogany);
    spkCabinet.position.set(0.46, 1.01, 0.01);
    g.add(spkCabinet);
    const speaker = new THREE.Mesh(new THREE.CircleGeometry(0.095, 16), this.mats.brass);
    speaker.position.set(0.46, 1.02, 0.153);
    g.add(speaker);

    const mainKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.032, 18), this.mats.brass);
    mainKnob.rotation.x = Math.PI * 0.5;
    mainKnob.position.set(-0.24, 0.94, 0.175);
    const bandKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, 0.030, 18), this.mats.mercury);
    bandKnob.rotation.x = Math.PI * 0.5;
    bandKnob.position.set(-0.06, 0.94, 0.175);
    g.add(mainKnob, bandKnob);

    // Brass CW straight telegraph key on the desktop + whip antenna
    const cwBase = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.018, 0.16), this.mats.brass);
    cwBase.position.set(0.32, 0.86, 0.22);
    g.add(cwBase);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.016, 1.25, 8), this.mats.brass);
    antenna.position.set(-0.42, 1.84, -0.14);
    g.add(antenna);

    const bands = [
      {
        on: true,
        beaconKind: 'radio',
        ptrX: -0.14,
        sAngle: -0.32,
        eyeColor: '#4ade80',
        desc: '14.205 MHz (W3VC Amateur CW/SSB) — Carnegie Tech Radio Club carrier (est. 1913) broadcasting CW Morse & single-sideband telemetry down the hall.',
      },
      {
        on: true,
        beaconKind: 'radio_bach',
        ptrX: -0.22,
        sAngle: -0.48,
        eyeColor: '#fde047',
        desc: '88.3 MHz (WRCT Bach Computer Music) — Rotating 3-voice mainframe anthology of J. S. Bach fugues: BWV 578 (G Minor), BWV 847 (C Minor), BWV 846 (C Major) & BWV 542 (Great G Minor).',
      },
      {
        on: true,
        beaconKind: 'radio_modern',
        ptrX: -0.10,
        sAngle: -0.52,
        eyeColor: '#c084fc',
        desc: '91.5 MHz (WRCT Modern Modular / Synthwave) — Contemporary polyphonic arpeggiator, lush chorused chord pads, sub-bass & electronic 808 pulse.',
      },
      {
        on: true,
        beaconKind: 'radio_ambient',
        ptrX: -0.04,
        sAngle: -0.40,
        eyeColor: '#86efac',
        desc: '104.3 MHz (CMU Computer Music Lab · Generative Ambient) — Polyrhythmic D-Lydian FM glass bells and slowly breathing algorithmic harmonic pads.',
      },
      {
        on: true,
        beaconKind: 'radio_ebs',
        ptrX: -0.20,
        sAngle: -0.58,
        eyeColor: '#ef4444',
        desc: '640 kHz (Federation Emergency Broadcast) — Dual-tone 853/960 Hz EBS alert + clear synthesized evacuation voice: “Attention. This is an emergency broadcast. Dietrich College: evacuate to Miami Gaiasphere.”',
      },
      {
        on: true,
        beaconKind: 'riemann',
        ptrX: -0.24,
        sAngle: -0.64,
        eyeColor: '#38bdf8',
        desc: '1420.405 MHz (21 cm Hydrogen Line) — Intercepting Riemannian prime-harmonic telemetry bursts! S-Meter pinned at S9+20 dB.',
      },
      {
        on: false,
        beaconKind: 'radio',
        ptrX: -0.38,
        sAngle: 0.48,
        eyeColor: '#1e293b',
        desc: 'STANDBY / SQUELCH CLOSED — Receiver muted and RF front-end grounded.',
      },
    ];

    let bandIdx = Math.max(0, Math.min(bands.length - 1, initialBandIdx | 0));
    const initBand = bands[bandIdx];
    dial.material = this._swDialMats[bandIdx];
    dialPointer.position.x = initBand.ptrX;
    magicEye.material.color.set(initBand.eyeColor);
    animators.push((t, dt = 0.016) => {
      const b = bands[bandIdx];
      dialPointer.position.x += (b.ptrX - dialPointer.position.x) * Math.min(1, dt * 7.5);
      const flutter = b.on ? Math.sin(t * (bandIdx >= 4 ? 17.0 : 8.5) + x) * 0.08 : 0;
      sNeedle.rotation.z += ((b.sAngle + flutter) - sNeedle.rotation.z) * Math.min(1, dt * 8.0);
      magicEye.scale.setScalar(b.on ? 0.88 + 0.14 * Math.sin(t * 11.0) : 0.65);
    });

    const beacon = { x, z, kind: initBand.beaconKind, radius: 28, active: initBand.on };
    soundBeacons.push(beacon);

    interactables.push({
      x, y: y + 1.1, z, radius: 2.6,
      label: 'Tune Shortwave Receiver (Bach / Synthwave / Ambient / EBS)',
      customInspect: {
        kicker: 'W3VC & WRCT COMMUNICATIONS · 7-STATION RECEIVER',
        title: 'Multi-Band Shortwave & Computer Music Receiver',
        operateLabel: 'Tune Next Station [Space]',
      },
      action: (sound) => {
        bandIdx = (bandIdx + 1) % bands.length;
        const b = bands[bandIdx];
        beacon.kind = b.beaconKind;
        beacon.active = b.on;
        dial.material = this._swDialMats[bandIdx];
        magicEye.material.color.set(b.eyeColor);
        mainKnob.rotation.y += 0.85;
        bandKnob.rotation.y -= 1.35;
        if (sound?.playShortwaveTuneAction) sound.playShortwaveTuneAction(bandIdx);
        else sound?.playSteamHiss(0.06);
        return b.desc;
      },
    });
    group.add(g);
  }

  /**
   * Baker Hall 1.15° Gravity Swivel Office Chair:
   * A vintage 5-caster leather-and-walnut office chair parked at the top of the downhill corridor
   * that visitors can sit in and coast down Baker Hall's famous sloped hallway!
   */
  _buildRollingOfficeChair(x, y, z, yaw, floorId, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const leatherMat = new THREE.MeshStandardMaterial({ color: '#4a1d1f', roughness: 0.58, metalness: 0.08 });
    const wheelMeshes = [];

    // 5-spoke chrome/iron spider base + spinning rubber casters
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.08, 12), this.mats.darkIron);
    hub.position.y = 0.11;
    g.add(hub);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.028, 0.29), this.mats.darkIron);
      leg.position.set(Math.sin(a) * 0.14, 0.085, Math.cos(a) * 0.14);
      leg.rotation.y = a;
      leg.rotation.x = 0.14;
      g.add(leg);

      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.026, 10), this.mats.rubber || this.mats.darkIron);
      caster.rotation.z = Math.PI * 0.5;
      caster.position.set(Math.sin(a) * 0.265, 0.028, Math.cos(a) * 0.265);
      g.add(caster);
      wheelMeshes.push(caster);
    }

    // Threaded brass/steel swivel spindle
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.36, 12), this.mats.brass);
    stem.position.y = 0.29;
    g.add(stem);

    // Seat pan + burgundy leather cushion
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.045, 0.48), this.mats.mahogany);
    seatBase.position.set(0, 0.48, 0);
    g.add(seatBase);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.065, 0.44), leatherMat);
    cushion.position.set(0, 0.535, 0);
    g.add(cushion);

    // Curved backrest + spine post
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.035), this.mats.darkIron);
    spine.position.set(0, 0.70, -0.23);
    spine.rotation.x = -0.10;
    g.add(spine);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.065), leatherMat);
    backrest.position.set(0, 0.84, -0.22);
    backrest.rotation.x = -0.08;
    g.add(backrest);

    // Twin walnut armrests
    for (const sx of [-0.245, 0.245]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.20, 0.045), this.mats.darkIron);
      post.position.set(sx, 0.59, 0.02);
      g.add(post);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.34), this.mats.oak);
      arm.position.set(sx, 0.70, -0.02);
      g.add(arm);
    }

    const chairState = {
      chairGroup: g,
      wheelMeshes,
      floorId,
      homeX: x,
      homeZ: z,
      x,
      z,
      vx: 0,
      vz: 0,
      yaw,
    };

    const item = {
      x, y: y + 0.65, z, radius: 2.2,
      inspectObj: g,
      chairRide: chairState,
      label: 'Sit in Swivel Chair & Coast Down Baker Hall [E]',
      action: () => 'Settled into the Baker Hall gravity swivel chair — coasting downhill!',
    };
    chairState.item = item;
    interactables.push(item);
    group.add(g);
  }

  _buildAbandonedBoxes(x, y, z, yaw, group, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Brass-strapped wooden evacuation crate + stacked banker's boxes
    const crate = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.58, 0.56), this.mats.crateWood);
    crate.position.set(0, 0.29, 0);
    g.add(crate);
    for (const bx of [-0.36, 0.36]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.60, 0.58), this.mats.brass);
      strap.position.set(bx, 0.29, 0);
      g.add(strap);
    }
    const box1 = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.36, 0.42), this.mats.cardboard);
    box1.position.set(0.04, 0.76, -0.02);
    box1.rotation.y = 0.28;
    g.add(box1);
    const box2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.38), this.mats.cardboard);
    box2.position.set(0.64, 0.16, 0.10);
    box2.rotation.y = -0.35;
    g.add(box2);
    // Open crate lid leaned beside the stack
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.42), this.mats.crateWood);
    lid.position.set(-0.54, 0.22, 0.12);
    lid.rotation.z = 0.85;
    lid.rotation.y = 0.3;
    g.add(lid);

    // Scattered loose evacuation papers & manifest sheets flat on the terrazzo floor!
    for (let i = 0; i < 6; i++) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), this.mats.parchment);
      sheet.rotation.x = -Math.PI / 2;
      sheet.rotation.z = rand() * Math.PI * 2;
      sheet.position.set(-0.65 + rand() * 1.55, 0.014 + i * 0.002, 0.36 + rand() * 0.52);
      g.add(sheet);
    }
    group.add(g);
  }

  _buildAbandonedLabCart(x, y, z, yaw, group) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (const sy of [0.22, 0.84]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.54), this.mats.darkIron);
      shelf.position.y = sy;
      g.add(shelf);
    }
    for (const sx of [-0.44, 0.44]) {
      for (const sz of [-0.24, 0.24]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.92, 6), this.mats.brass);
        leg.position.set(sx, 0.46, sz);
        g.add(leg);
      }
    }
    // Glowing emerald carboy, amber flask, archive box & copper coil left behind
    const carboy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.36, 10), this.mats.emeraldFlask);
    carboy.position.set(-0.24, 1.04, -0.02);
    g.add(carboy);
    const flask = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.mats.amberFlask);
    flask.position.set(-0.02, 0.97, 0.12);
    g.add(flask);
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.32), this.mats.cardboard);
    box.position.set(0.24, 0.99, -0.02);
    box.rotation.y = 0.22;
    g.add(box);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 16), this.mats.copper);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(0, 0.28, 0);
    g.add(coil);

    group.add(g);
  }

  _buildEvacuationLuggage(x, y, z, yaw, group, rand) {
    // Brass-bound steamer trunk with popped lid, tilted leather suitcase, canvas duffel & dropped maps!
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.48, 0.50), this.mats.mahogany);
    trunk.position.set(-0.10, 0.24, -0.04);
    g.add(trunk);
    for (const bx of [-0.46, 0.26]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.50, 0.52), this.mats.brass);
      band.position.set(bx, 0.24, -0.04);
      g.add(band);
    }
    // Popped-open steamer lid leaning back
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.50), this.mats.mahogany);
    lid.position.set(-0.10, 0.56, -0.22);
    lid.rotation.x = -0.68;
    g.add(lid);
    // Spill of books & folded garments inside trunk
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.28), this.mats.bookRed);
    book.position.set(-0.22, 0.50, 0.04);
    book.rotation.y = 0.4;
    g.add(book);

    // Tilted leather valise beside the trunk
    const valise = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.18), this.mats.suitAccent);
    valise.position.set(0.54, 0.19, 0.12);
    valise.rotation.y = -0.45;
    valise.rotation.z = 0.18;
    g.add(valise);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 12, Math.PI), this.mats.brass);
    handle.position.set(0.51, 0.39, 0.12);
    handle.rotation.y = -0.45;
    g.add(handle);

    // Rolled canvas duffel & brass scroll case
    const duffel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 10), this.mats.suitCanvas);
    duffel.rotation.z = Math.PI / 2;
    duffel.rotation.y = 0.32;
    duffel.position.set(-0.56, 0.14, 0.28);
    g.add(duffel);

    for (let i = 0; i < 4; i++) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.30), this.mats.parchment);
      sheet.rotation.x = -Math.PI / 2;
      sheet.rotation.z = rand() * Math.PI * 2;
      sheet.position.set(-0.2 + rand() * 1.0, 0.014 + i * 0.002, 0.34 + rand() * 0.38);
      g.add(sheet);
    }
    group.add(g);
  }

  _buildTippedChairLantern(x, y, z, yaw, group, animators, rand) {
    // Overturned wooden Dietrich office chair, spilled folder, and a warm glowing brass hand-lantern left on the floor!
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Tipped chair resting cleanly on its side on the floor
    const chair = new THREE.Group();
    chair.position.set(-0.22, 0.23, 0.05);
    chair.rotation.z = Math.PI * 0.48;
    chair.rotation.y = 0.35;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.44), this.mats.oak);
    seat.position.y = 0.44;
    chair.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.46, 0.05), this.mats.oak);
    back.position.set(0, 0.68, -0.20);
    chair.add(back);
    for (const lx of [-0.19, 0.19]) {
      for (const lz of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.44, 6), this.mats.oak);
        leg.position.set(lx, 0.22, lz);
        chair.add(leg);
      }
    }
    g.add(chair);

    // Glowing brass emergency hand-lantern sitting upright on the terrazzo
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 10), this.mats.brass);
    lBase.position.set(0.42, 0.045, 0.16);
    g.add(lBase);
    const lGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 10), this.mats.plasmaAmber);
    lGlass.position.set(0.42, 0.20, 0.16);
    g.add(lGlass);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.09, 10), this.mats.brass);
    lCap.position.set(0.42, 0.35, 0.16);
    g.add(lCap);

    // Leather briefcase flat on the floor beside scattered memos
    const brief = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.30), this.mats.mahogany);
    brief.position.set(0.12, 0.045, 0.32);
    brief.rotation.y = 0.42;
    g.add(brief);
    for (let i = 0; i < 4; i++) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.28), this.mats.parchment);
      sheet.rotation.x = -Math.PI / 2;
      sheet.rotation.z = rand() * Math.PI * 2;
      sheet.position.set(-0.1 + rand() * 0.85, 0.014 + i * 0.002, 0.28 + rand() * 0.42);
      g.add(sheet);
    }

    animators.push((t) => {
      lGlass.scale.setScalar(0.95 + 0.07 * Math.sin(t * 5.2 + x));
    });
    group.add(g);
  }

  _buildEvacuationBarrier(x, y, z, yaw, group, animators, soundBeacons, withSound) {
    // Pushed-aside evacuation stanchion barrier & pulsing amber warning beacon!
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw + 0.14;

    for (const sx of [-0.62, 0.62]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.06, 10), this.mats.darkIron);
      foot.position.set(sx, 0.03, 0);
      g.add(foot);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.02, 8), this.mats.brass);
      post.position.set(sx, 0.54, 0);
      g.add(post);
    }
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.12, 0.05), this.mats.suitAccent);
    bar1.position.set(0, 0.84, 0);
    g.add(bar1);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.08, 0.04), this.mats.brass);
    bar2.position.set(0, 0.56, 0);
    g.add(bar2);

    // Pulsing amber evacuation beacon lamp atop right post
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), this.mats.plasmaAmber);
    beacon.position.set(0.62, 1.12, 0);
    g.add(beacon);

    animators.push((t) => {
      const pulse = 0.72 + 0.42 * Math.max(0, Math.sin(t * 3.4 + x * 0.3));
      beacon.scale.setScalar(pulse);
    });
    if (withSound) {
      soundBeacons.push({ x, z, kind: 'warning', radius: 24, active: true });
    }
    group.add(g);
  }

  _buildCableReelConduit(x, y, z, yaw, group) {
    // Heavy wooden/brass spool of copper umbilical conduit abandoned mid-unreel beside the wall
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    for (const sz of [-0.20, 0.20]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 14), this.mats.crateWood);
      flange.rotation.x = Math.PI / 2;
      flange.position.set(0, 0.42, sz);
      g.add(flange);
    }
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.38, 12), this.mats.copper);
    drum.rotation.x = Math.PI / 2;
    drum.position.set(0, 0.42, 0);
    g.add(drum);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 8), this.mats.darkIron);
    axle.rotation.x = Math.PI / 2;
    axle.position.set(0, 0.42, 0);
    g.add(axle);

    // Coiled copper conduit resting flat on terrazzo beside reel + brass toolbox
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.036, 8, 18), this.mats.copper);
    coil1.rotation.x = Math.PI / 2;
    coil1.position.set(0.64, 0.04, 0.14);
    g.add(coil1);
    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 8, 16), this.mats.brass);
    coil2.rotation.x = Math.PI / 2;
    coil2.position.set(0.66, 0.095, 0.12);
    g.add(coil2);
    const toolbox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.22), this.mats.darkIron);
    toolbox.position.set(-0.56, 0.11, 0.16);
    toolbox.rotation.y = 0.28;
    g.add(toolbox);

    group.add(g);
  }

  _buildSpilledBookCart(x, y, z, yaw, group, rand) {
    // Askew Dietrich College rolling book trolley with spilled leather-bound folios across the corridor floor
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw + 0.18;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.86, 0.44), this.mats.oak);
    frame.position.set(0, 0.50, 0);
    g.add(frame);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 0.48), this.mats.brass);
    topTrim.position.set(0, 0.94, 0);
    g.add(topTrim);

    const bMats = [this.mats.bookRed, this.mats.bookGreen, this.mats.bookBlue, this.mats.bookOchre];
    // Upright row of books on top shelf
    for (let i = 0; i < 6; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.22), bMats[i % bMats.length]);
      b.position.set(-0.34 + i * 0.11, 1.09, -0.02);
      b.rotation.z = i === 5 ? -0.45 : 0;
      g.add(b);
    }
    // Spilled books & open pages scattered on terrazzo floor in front of cart
    for (let i = 0; i < 6; i++) {
      const sb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.28), bMats[Math.floor(rand() * bMats.length)]);
      sb.position.set(-0.55 + rand() * 1.25, 0.03 + (i % 2) * 0.03, 0.34 + rand() * 0.42);
      sb.rotation.y = rand() * Math.PI * 2;
      g.add(sb);
    }
    for (let i = 0; i < 3; i++) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.30), this.mats.parchment);
      sheet.rotation.x = -Math.PI / 2;
      sheet.rotation.z = rand() * Math.PI * 2;
      sheet.position.set(-0.4 + rand() * 1.1, 0.014 + i * 0.002, 0.44 + rand() * 0.38);
      g.add(sheet);
    }
    group.add(g);
  }

  // =========================================================================
  // SHARED CORRIDOR & MECHANICAL INSTRUMENTS
  // =========================================================================
  _findCorridorZIntervals(poly, x) {
    const zs = [];
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const x1 = poly[j][0], z1 = poly[j][1];
      const x2 = poly[i][0], z2 = poly[i][1];
      if ((x1 <= x && x2 > x) || (x2 <= x && x1 > x)) {
        const t = (x - x1) / (x2 - x1);
        zs.push(z1 + t * (z2 - z1));
      }
    }
    zs.sort((a, b) => a - b);
    const out = [];
    for (let k = 0; k + 1 < zs.length; k += 2) {
      out.push([zs[k], zs[k + 1]]);
    }
    return out;
  }

  _measureRoomClearance(room, px, pz) {
    if (!this._pointInPoly(px, pz, room.polygon)) return null;
    if (room.holes) {
      for (const h of room.holes) {
        if (this._pointInPoly(px, pz, h)) return null;
      }
    }
    let minWall = Infinity;
    let minDoor = Infinity;
    for (const e of (room.edges || [])) {
      const vx = e.x2 - e.x1, vz = e.z2 - e.z1;
      const l2 = vx * vx + vz * vz;
      if (l2 < 1e-6) continue;
      const t = Math.max(0, Math.min(1, ((px - e.x1) * vx + (pz - e.z1) * vz) / l2));
      const dWall = Math.hypot(px - (e.x1 + vx * t), pz - (e.z1 + vz * t));
      if (dWall < minWall) minWall = dWall;
      if (e.openings) {
        for (const op of e.openings) {
          const ox = e.x1 + vx * op.t;
          const oz = e.z1 + vz * op.t;
          const dDoor = Math.hypot(px - ox, pz - oz);
          if (dDoor < minDoor) minDoor = dDoor;
        }
      }
    }
    return { wallClear: minWall, doorClear: minDoor };
  }

  _bestRoomAnchor(room, minWallD, minDoorD, floorId = null) {
    const doorCands = this._getRoomDoorCandidates(floorId, room);
    const corrDoors = doorCands.filter((d) => d.partnerType === 'corridor' || d.partnerType === 'stairway');

    const sightBonus = (px, pz) => {
      if (!doorCands.length) return 200;
      for (const d of corrDoors) {
        if (this._hasInteriorLOS(room, px, pz, d.x, d.z)) return 200;
      }
      for (const d of doorCands) {
        if (this._hasInteriorLOS(room, px, pz, d.x, d.z)) return 100;
      }
      return 0;
    };

    const [cx, cz] = room.center;
    const c0 = this._measureRoomClearance(room, cx, cz);
    const c0Bonus = c0 ? sightBonus(cx, cz) : 0;
    const idealSight = corrDoors.length > 0 ? 200 : (doorCands.length > 0 ? 100 : 200);
    if (c0 && c0Bonus >= idealSight && c0.wallClear >= Math.max(minWallD, 1.45) && c0.doorClear >= minDoorD) {
      return { x: cx, z: cz, wallClear: c0.wallClear, doorClear: c0.doorClear };
    }
    let best = (c0 && c0.wallClear >= minWallD && c0.doorClear >= minDoorD)
      ? { x: cx, z: cz, wallClear: c0.wallClear, doorClear: c0.doorClear, score: c0Bonus + c0.wallClear }
      : null;

    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const [px, pz] of room.polygon) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    const spanX = maxX - minX - minWallD * 1.5;
    const spanZ = maxZ - minZ - minWallD * 1.5;
    if (spanX > 0.2 && spanZ > 0.2) {
      const stepsX = Math.min(15, Math.max(4, Math.ceil(spanX / 0.70)));
      const stepsZ = Math.min(15, Math.max(4, Math.ceil(spanZ / 0.70)));
      for (let ix = 0; ix <= stepsX; ix++) {
        const gx = minX + minWallD * 0.75 + (ix / stepsX) * spanX;
        for (let iz = 0; iz <= stepsZ; iz++) {
          const gz = minZ + minWallD * 0.75 + (iz / stepsZ) * spanZ;
          const m = this._measureRoomClearance(room, gx, gz);
          if (!m || m.wallClear < minWallD || m.doorClear < minDoorD) continue;
          const sc = sightBonus(gx, gz) + m.wallClear;
          if (!best || sc > best.score) {
            best = { x: gx, z: gz, wallClear: m.wallClear, doorClear: m.doorClear, score: sc };
          }
        }
      }
    }
    return best;
  }

  _hasRoomClearance(room, px, pz, minWallD, minDoorD) {
    const m = this._measureRoomClearance(room, px, pz);
    return Boolean(m && m.wallClear >= minWallD && m.doorClear >= minDoorD);
  }

  _decorateCorridor(room, flObj, floorId, reservedPts, group, animators, interactables, soundBeacons, yAt, rand) {
    let minX = Infinity, maxX = -Infinity;
    for (const [px] of room.polygon) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
    }

    // 1. Overhead brass corridor arches, hanging warm lanterns & ceiling clockwork gears
    //    Uses true local polygon Z-slices so even L-shaped corridors (Floor 2, Level A) align dead-center!
    if (maxX - minX > 16) {
      for (let x = minX + 7; x < maxX - 6; x += 11.5) {
        const intervals = this._findCorridorZIntervals(room.polygon, x);
        for (const [zA, zB] of intervals) {
          const width = zB - zA;
          if (width < 2.2) continue;
          const zMid = (zA + zB) * 0.5;
          const fy = yAt(x);

          const rib = new THREE.Group();
          rib.position.set(x, fy, zMid);

          const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, Math.min(width - 0.15, 4.4)), this.mats.brass);
          beam.position.y = 3.88;
          rib.add(beam);

          const lanternChain = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 6), this.mats.darkIron);
          lanternChain.position.y = 3.56;
          rib.add(lanternChain);

          const lanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 6), this.mats.brass);
          lanternCage.position.y = 3.26;
          rib.add(lanternCage);

          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), this.mats.plasmaAmber);
          bulb.position.y = 3.26;
          rib.add(bulb);

          const ceilGear = new THREE.Mesh(this.geos.gearMed, rand() > 0.5 ? this.mats.brass : this.mats.copper);
          ceilGear.rotation.x = Math.PI / 2;
          ceilGear.position.set(0, 4.02, (rand() > 0.5 ? 1 : -1) * Math.min(1.0, width * 0.25));
          rib.add(ceilGear);

          const speed = (rand() > 0.5 ? 1 : -1) * (0.4 + rand() * 0.65);
          animators.push((t, dt, boost) => {
            ceilGear.rotation.z += dt * speed * boost;
          });

          group.add(rib);
        }
      }
    }

    // 2. Dense, unmistakable abandoned-ship corridor detritus hugging EVERY solid corridor wall!
    //    Always stays 0.62m from the wall, verifies >= 1.75m clear aisle in front, and checks BuildingEngine
    //    `wallFixtures` (corkboards, wall flyers, and sconces) so wall portraits & screens NEVER overlap corkboards!
    const placedPts = [];
    const wallFixtures = this.building.builtFloors?.get(floorId)?.wallFixtures || [];
    const spawnX = this.world.spawn.x;
    const spawnZ = this.world.spawn.z;
    let slot = Math.floor(rand() * 10);

    const TALL_FLOOR_KINDS = new Set([8, 10, 12, 13, 14, 16, 23, 24, 29, 38, 41]);

    for (const edge of room.edges) {
      if (edge.len < 2.6) continue;
      // Never place wall props along an open seam between two adjacent corridor or stairway polygons!
      if (edge.neighbor != null && flObj && flObj.rooms[edge.neighbor]) {
        const nbType = flObj.rooms[edge.neighbor].spaceType;
        if (nbType === 'corridor' || nbType === 'stairway') continue;
      }
      const dx = (edge.x2 - edge.x1) / edge.len;
      const dz = (edge.z2 - edge.z1) / edge.len;
      const inx = -edge.nx;
      const inz = -edge.nz;
      const faceYaw = Math.atan2(inx, inz);

      const isWallSpotClear = (wx, wz, halfW, checkFlyersAndSconces = true) => {
        for (const wf of wallFixtures) {
          // Check fixtures on the same wall face (or within 0.35m of the wall point at a corner)
          const sameFace = (wf.nx * inx + wf.nz * inz) > 0.35;
          const dist = Math.hypot(wx - wf.x, wz - wf.z);
          if (!sameFace && dist > 0.65) continue;
          if (!checkFlyersAndSconces && wf.kind !== 'corkboard') continue;
          if (dist < wf.halfSpan + halfW + 0.26) return false;
        }
        return true;
      };

      // Build solid wall intervals staying >= 1.35m clear of every doorway/archway opening
      const blocked = [];
      for (const op of (edge.openings || [])) {
        const half = Math.min(op.width * 0.5, edge.len * 0.46) + 1.35;
        blocked.push([op.t * edge.len - half, op.t * edge.len + half]);
      }
      blocked.sort((a, b) => a[0] - b[0]);

      const solidSpans = [];
      let cur = 0.85;
      for (const [b0, b1] of blocked) {
        if (b0 - cur >= 2.2) solidSpans.push([cur, b0]);
        if (b1 > cur) cur = b1;
      }
      if (edge.len - 0.85 - cur >= 2.2) {
        solidSpans.push([cur, edge.len - 0.85]);
      }

      for (const [s0, s1] of solidSpans) {
        const spanLen = s1 - s0;
        const count = Math.max(1, Math.floor(spanLen / 9.2));
        for (let k = 0; k < count; k++) {
          const sBase = s0 + ((k + 0.5) / count) * spanLen;
          let kind = slot % 43;
          const curSlot = slot;
          slot++;

          const isWallMounted = !edge.exterior && (kind === 21 || kind === 25 || kind === 42);
          const isTallFloor = TALL_FLOOR_KINDS.has(kind);
          const reqHalfW = isWallMounted ? (kind === 21 ? 0.54 : 0.92) : (isTallFloor ? 0.48 : 0);

          const isValidCorridorPos = (sCand) => {
            const cpx = edge.x1 + dx * sCand + inx * 0.60;
            const cpz = edge.z1 + dz * sCand + inz * 0.60;
            if (!this._pointInPoly(cpx, cpz, room.polygon)) return false;
            if (!this._pointInPoly(cpx + inx * 1.40, cpz + inz * 1.40, room.polygon)) return false;
            if (floorId === '1' && cpx > 125.0) return false;
            if (floorId === '2' && cpx > 135.2 && cpz > -6.2 && cpz < 2.4) return false;
            if (floorId === '1' && Math.hypot(cpx - spawnX, cpz - spawnZ) < 6.0) return false;
            if (reservedPts.some(([rx, rz]) => Math.hypot(cpx - rx, cpz - rz) < 3.2)) return false;
            if (placedPts.some(([qx, qz]) => Math.hypot(cpx - qx, cpz - qz) < 4.6)) return false;
            return true;
          };

          let chosenS = null;
          if (isWallMounted || isTallFloor) {
            const minMargin = Math.min(0.45, spanLen * 0.2);
            const offsets = [0, -1.15, 1.15, -1.55, 1.55, -1.95, 1.95, -2.55, 2.55, -3.20, 3.20, -3.85, 3.85];
            for (const off of offsets) {
              const sCand = sBase + off;
              if (sCand < s0 + minMargin || sCand > s1 - minMargin) continue;
              if (!isValidCorridorPos(sCand)) continue;
              const cwx = edge.x1 + dx * sCand + inx * 0.025;
              const cwz = edge.z1 + dz * sCand + inz * 0.025;
              if (isWallSpotClear(cwx, cwz, reqHalfW, true)) {
                chosenS = sCand;
                break;
              }
            }
            if (chosenS === null) {
              // No bare wall segment clear of corkboards/flyers on this span:
              // fall back to a low-profile floor stack (< 0.60m tall, well below corkboards!) at sBase if walkable.
              if (!isValidCorridorPos(sBase)) continue;
              chosenS = sBase;
              kind = 17; // Hollinger archive boxes (0.55m tall)
            }
          } else {
            if (!isValidCorridorPos(sBase)) continue;
            chosenS = sBase;
          }

          const s = chosenS;
          const px = edge.x1 + dx * s + inx * 0.60;
          const pz = edge.z1 + dz * s + inz * 0.60;
          placedPts.push([px, pz]);
          const py = yAt(px);
          const jitter = (rand() - 0.5) * 0.24;

          const wallX = edge.x1 + dx * s + inx * 0.025;
          const wallZ = edge.z1 + dz * s + inz * 0.025;

          if (kind === 0) {
            this._buildAbandonedBoxes(px, py, pz, faceYaw + jitter, group, rand);
          } else if (kind === 1) {
            this._buildEvacuationLuggage(px, py, pz, faceYaw + jitter, group, rand);
          } else if (kind === 2) {
            this._buildEvacuationLuggage(px, py, pz, faceYaw + jitter, group, rand);
          } else if (kind === 3) {
            this._buildAbandonedLabCart(px, py, pz, faceYaw + jitter, group);
          } else if (kind === 4) {
            this._buildTippedChairLantern(px, py, pz, faceYaw + jitter, group, animators, rand);
          } else if (kind === 5) {
            this._buildEvacuationBarrier(px, py, pz, faceYaw, group, animators, soundBeacons, curSlot % 24 === 6);
          } else if (kind === 6) {
            this._buildCableReelConduit(px, py, pz, faceYaw + jitter * 0.5, group);
          } else if (kind === 7) {
            this._buildSpilledBookCart(px, py, pz, faceYaw + jitter, group, rand);
          } else if (kind === 8) {
            this._buildCorridorWallMachine(px, py, pz, faceYaw, group, animators, interactables, rand);
          } else if (kind === 9) {
            this._buildRadioConsole(px, py, pz, faceYaw, group, animators, interactables, soundBeacons);
          } else if (kind === 10) {
            this._buildCardCatalogCabinet(px, py, pz, faceYaw, group, interactables, rand);
          } else if (kind === 11) {
            this._buildTeaSamovarCart(px, py, pz, faceYaw + jitter * 0.5, group, animators, interactables);
          } else if (kind === 12) {
            this._buildCoatUmbrellaRack(px, py, pz, faceYaw + jitter, group);
          } else if (kind === 13) {
            this._buildRollingChalkboard(px, py, pz, faceYaw + jitter * 0.4, curSlot % 3, group, animators, interactables);
          } else if (kind === 14) {
            this._buildBotanicalWardianCase(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 15) {
            this._buildHullSeismograph(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 16) {
            this._buildPunchedCardSorter(px, py, pz, faceYaw, group, animators, interactables, rand);
          } else if (kind === 17) {
            this.antiquities.buildArchiveBoxes(px, py, pz, faceYaw + jitter * 0.4, group, interactables, rand);
          } else if (kind === 18) {
            this.antiquities.buildOscilloscope(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 19) {
            this.antiquities.buildMacClassic(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 20) {
            this.antiquities.buildAppleIIe(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 21 && !edge.exterior) {
            const pKeys = Object.keys(HISTORICAL_PORTRAITS);
            const pKey = this._drawUniquePortrait(floorId, pKeys[curSlot % pKeys.length]);
            if (!pKey || !this.antiquities.buildHistoricalPortrait(wallX, py, wallZ, faceYaw, pKey, false, group, interactables)) {
              const entry = this._drawUniqueQuote('dietrich');
              if (entry) {
                const ceilH = this.world.bounds?.ceilingHeight || 4.2;
                this.antiquities.buildStandaloneScreen(wallX, py, wallZ, faceYaw, 'wall', entry, 'Baker–Porter Hallway Display', curSlot % 2 ? 'amber' : 'cyan', ceilH, group, animators, interactables);
              } else {
                this.antiquities.buildArchiveBoxes(px, py, pz, faceYaw, group, interactables, rand);
              }
            }
          } else if (kind === 22) {
            this.antiquities.buildVT100Terminal(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 23) {
            this.antiquities.buildPDP11Rack(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 24) {
            this.antiquities.buildMagneticTapeRack(px, py, pz, faceYaw, group, interactables, rand, animators);
          } else if (kind === 25 && !edge.exterior) {
            const ceilH = this.world.bounds?.ceilingHeight || 4.2;
            this.antiquities.buildDiagramScreen(wallX, py, wallZ, faceYaw, 'wall', curSlot % 15, ceilH, group, interactables);
          } else if (kind === 26) {
            this.antiquities.buildAndrewWorkstation(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 27) {
            this.antiquities.buildTektronix4014(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 28) {
            this.antiquities.buildTachistoscopeRig(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 29) {
            this.antiquities.buildPunchCardCabinet(px, py, pz, faceYaw, group, interactables, animators);
          } else if (kind === 30) {
            this.antiquities.buildCommodorePET(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 31) {
            this.antiquities.buildChladniPlateBench(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 32) {
            this.antiquities.buildWheatstoneBridge(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 33) {
            this.antiquities.buildBlueprintFlatFile(px, py, pz, faceYaw, group, interactables, animators);
          } else if (kind === 34) {
            this.antiquities.buildNeXTcube(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 35) {
            this.antiquities.buildCloudChamberBench(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 36) {
            this.antiquities.buildKeypunchDesk(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 37) {
            this.antiquities.buildVacuumBellJarRig(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 38) {
            this.antiquities.buildLispMachineConsole(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 39) {
            this.antiquities.buildCurtaCalculatorCase(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 40) {
            this.antiquities.buildSpectrophotometerBench(px, py, pz, faceYaw, group, animators, interactables);
          } else if (kind === 41) {
            this.antiquities.buildPaperTapeReader(px, py, pz, faceYaw, group, animators, interactables);
          } else if (!edge.exterior) {
            const entry = this._drawUniqueQuote('dietrich');
            if (entry) {
              const ceilH = this.world.bounds?.ceilingHeight || 4.2;
              this.antiquities.buildStandaloneScreen(wallX, py, wallZ, faceYaw, 'wall', entry, 'Baker–Porter Hallway Display', curSlot % 2 ? 'amber' : 'cyan', ceilH, group, animators, interactables);
            } else {
              this.antiquities.buildArchiveBoxes(px, py, pz, faceYaw, group, interactables, rand);
            }
          } else {
            this.antiquities.buildBBCMicro(px, py, pz, faceYaw, group, animators, interactables);
          }
        }

        // Low-profile (< 0.28m tall, walk-overable) baseboard floor detritus between major corridor stations:
        // spilled chalk, drifted bulletin flyers, overturned wire wastebaskets, dropped satchels & punch cards!
        if (spanLen >= 5.6) {
          const detCount = Math.min(2, Math.floor(spanLen / 6.8));
          for (let d = 0; d < detCount; d++) {
            const sd = s0 + ((d + 0.27) / detCount) * spanLen + (rand() - 0.5) * 0.65;
            if (sd < s0 + 0.55 || sd > s1 - 0.55) continue;
            const dpx = edge.x1 + dx * sd + inx * 0.42;
            const dpz = edge.z1 + dz * sd + inz * 0.42;
            if (!this._pointInPoly(dpx, dpz, room.polygon)) continue;
            if (!this._pointInPoly(dpx + inx * 1.15, dpz + inz * 1.15, room.polygon)) continue;
            if (floorId === '1' && dpx > 126.0) continue;
            if (floorId === '1' && Math.hypot(dpx - spawnX, dpz - spawnZ) < 6.0) continue;
            if (reservedPts.some(([rx, rz]) => Math.hypot(dpx - rx, dpz - rz) < 2.6)) continue;
            if (placedPts.some(([qx, qz]) => Math.hypot(dpx - qx, dpz - qz) < 2.25)) continue;
            this._buildCorridorBaseboardDetritus(dpx, yAt(dpx), dpz, faceYaw, (slot + d) % 5, group, rand);
          }
        }
      }
    }
  }

  _buildCorridorBaseboardDetritus(x, y, z, faceYaw, kindIdx, group, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = faceYaw;

    if (kindIdx === 0) {
      // Spilled chalk box, powdery chalk-dust smudge & loose seminar notes along the hallway baseboard
      this.setpieces.addSpilledChalkCluster(g, 0, 0, 0.06, rand, {
        spread: 0.30,
        count: 13,
        withBox: true,
        withEraser: true,
      });
      for (let i = 0; i < 3; i++) {
        const sh = new THREE.Mesh(this.setpieces._sheetGeo, this.mats.parchment);
        sh.rotation.x = -Math.PI * 0.5;
        sh.rotation.z = rand() * Math.PI * 2;
        sh.position.set((rand() - 0.5) * 0.56, 0.028 + i * 0.006, (rand() - 0.5) * 0.34);
        g.add(sh);
      }
    } else if (kindIdx === 1) {
      // Drifted bulletin-board flyers & mimeographed handouts + toppled ledger book
      for (let i = 0; i < 6; i++) {
        const sh = new THREE.Mesh(
          this.setpieces._sheetGeo,
          i % 3 === 0 ? this.setpieces._sharedManilaMat : this.mats.parchment
        );
        sh.rotation.x = -Math.PI * 0.5;
        sh.rotation.z = rand() * Math.PI * 2;
        sh.position.set(-0.42 + rand() * 0.84, 0.028 + i * 0.006, -0.14 + rand() * 0.38);
        g.add(sh);
      }
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.18), this.mats.bookBlue);
      bk.position.set(0.18, 0.032, 0.04);
      bk.rotation.y = 0.52;
      g.add(bk);
    } else if (kindIdx === 2) {
      // Overturned wire wastepaper basket with spilled crumpled paper balls
      const basket = new THREE.Mesh(this.setpieces._wireBasketGeo, this.setpieces._sharedWireMeshMat);
      basket.rotation.z = Math.PI * 0.45;
      basket.rotation.y = 0.35;
      basket.position.set(-0.12, 0.13, -0.04);
      const bBot = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.012, 10), this.mats.darkIron);
      bBot.rotation.z = Math.PI * 0.45;
      bBot.rotation.y = 0.35;
      bBot.position.set(-0.25, 0.11, -0.08);
      g.add(basket, bBot);
      for (let b = 0; b < 7; b++) {
        const ball = new THREE.Mesh(
          this.setpieces._crumpledPaperGeo,
          b % 3 === 0 ? this.setpieces._sharedManilaMat : this.mats.parchment
        );
        ball.position.set(-0.02 + rand() * 0.48, 0.038, -0.14 + rand() * 0.38);
        ball.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        g.add(ball);
      }
    } else if (kindIdx === 3) {
      // Dropped canvas student satchel with leather buckle straps, spilled books & chalk stubs
      const bag = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.28), this.mats.suitCanvas);
      bag.position.set(-0.10, 0.08, -0.02);
      bag.rotation.set(0.08, 0.28, -0.12);
      g.add(bag);
      for (const sx of [-0.11, 0.11]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.155, 0.295), this.mats.suitAccent);
        strap.position.set(-0.10 + sx, 0.082, -0.02);
        strap.rotation.set(0.08, 0.28, -0.12);
        g.add(strap);
      }
      const bk1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.044, 0.16), this.mats.bookRed);
      bk1.position.set(0.20, 0.030, 0.08);
      bk1.rotation.y = -0.45;
      const bk2 = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.040, 0.15), this.mats.bookGreen);
      bk2.position.set(0.28, 0.028, -0.08);
      bk2.rotation.y = 0.65;
      g.add(bk1, bk2);
      this.setpieces.addSpilledChalkCluster(g, 0.16, 0, 0.16, rand, {
        spread: 0.18,
        count: 6,
        withBox: false,
        withEraser: false,
      });
    } else {
      // Tied manila archive portfolio, scattered 80-column IBM punch cards & upright brass thermos
      const folder = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.032, 0.23), this.mats.cardboard);
      folder.position.set(-0.14, 0.028, -0.04);
      folder.rotation.y = 0.18;
      const notebook = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.036, 0.15), this.mats.bookBlue);
      notebook.position.set(-0.12, 0.062, -0.03);
      notebook.rotation.y = -0.14;
      g.add(folder, notebook);

      for (let c = 0; c < 8; c++) {
        const card = new THREE.Mesh(new THREE.PlaneGeometry(0.185, 0.082), this.setpieces._sharedManilaMat);
        card.rotation.x = -Math.PI * 0.5;
        card.rotation.z = rand() * Math.PI * 2;
        card.position.set(-0.28 + rand() * 0.68, 0.023 + c * 0.0015, 0.04 + rand() * 0.28);
        g.add(card);
      }

      // Upright stainless/brass vacuum thermos with copper cup lid standing beside the baseboard
      const thermos = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.22, 12), this.mats.mercury);
      thermos.position.set(0.28, 0.11, -0.06);
      const thermosCap = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.045, 0.055, 12), this.mats.copper);
      thermosCap.position.set(0.28, 0.245, -0.06);
      g.add(thermos, thermosCap);
    }

    group.add(g);
  }

  _buildCorridorWallMachine(x, y, z, yaw, group, animators, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.02, 0.40), this.mats.darkIron);
    base.position.y = 0.51;
    g.add(base);

    const brassTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.10, 0.46), this.mats.brass);
    brassTop.position.y = 1.05;
    g.add(brassTop);

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.82, 10), this.mats.glassTube);
    tube.position.set(-0.15, 1.52, 0);
    g.add(tube);
    const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.68, 8), rand() > 0.5 ? this.mats.plasmaCyan : this.mats.plasmaAmber);
    glow.position.set(-0.15, 1.52, 0);
    g.add(glow);

    const g1 = new THREE.Mesh(this.geos.gearSmall, this.mats.brass);
    g1.position.set(0.15, 1.46, 0.14);
    g.add(g1);
    const g2 = new THREE.Mesh(this.geos.gearSmall, this.mats.copper);
    g2.position.set(0.30, 1.72, 0.14);
    g2.scale.setScalar(0.72);
    g.add(g2);

    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 12), this.mats.gaugeFace);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.12, 0.70, 0.21);
    g.add(dial);

    let speedMult = 1.0;
    animators.push((t, dt, boost) => {
      g1.rotation.z += dt * 1.0 * speedMult * boost;
      g2.rotation.z -= dt * 1.45 * speedMult * boost;
      glow.scale.y = 0.88 + 0.12 * Math.sin(t * 2.8 + x);
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.5,
      label: 'Adjust Pressure Regulator',
      action: (sound) => {
        speedMult = speedMult > 1.5 ? 1.0 : 2.8;
        sound.playLeverClunk();
        return speedMult > 1.5 ? 'Regulator pressure raised.' : 'Regulator returned to steady pressure.';
      },
    });
    group.add(g);
  }

  _buildGearTower(x, y, z, yaw, group, animators, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const ped = new THREE.Mesh(this.geos.pedestal, this.mats.darkIron);
    ped.position.y = 0.425;
    g.add(ped);

    const frameL = new THREE.Mesh(this.geos.pipeTall, this.mats.brass);
    frameL.position.set(-0.40, 1.52, 0);
    g.add(frameL);
    const frameR = new THREE.Mesh(this.geos.pipeTall, this.mats.brass);
    frameR.position.set(0.40, 1.52, 0);
    g.add(frameR);

    const gBig = new THREE.Mesh(this.geos.gearBig, this.mats.brass);
    gBig.position.set(0, 1.52, 0.12);
    g.add(gBig);
    const gMed = new THREE.Mesh(this.geos.gearMed, this.mats.copper);
    gMed.position.set(0.36, 2.28, 0.12);
    g.add(gMed);
    const gSmall = new THREE.Mesh(this.geos.gearSmall, this.mats.brass);
    gSmall.position.set(-0.30, 2.22, -0.12);
    g.add(gSmall);

    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.88, 8), this.mats.copper);
    piston.position.set(0, 1.2, -0.24);
    g.add(piston);

    const dir = rand() > 0.5 ? 1 : -1;
    let overdrive = 1;
    animators.push((t, dt, boost) => {
      const s = overdrive * boost;
      gBig.rotation.z += dt * 0.65 * dir * s;
      gMed.rotation.z -= dt * 1.05 * dir * s;
      gSmall.rotation.z += dt * 1.65 * dir * s;
      piston.position.y = 1.24 + Math.sin(t * 2.4 * s + x) * 0.26;
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Engage Gear Assembly',
      action: (sound) => {
        overdrive = overdrive === 1 ? 2.8 : 1;
        sound.playLeverClunk();
        return overdrive > 1 ? 'Gear assembly engaged.' : 'Gear assembly slowed.';
      },
    });
    group.add(g);
  }

  _buildCondenserCoil(x, y, z, yaw, group, animators, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const base = new THREE.Mesh(this.geos.pedestal, this.mats.copper);
    base.position.y = 0.425;
    g.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.42, 0.26, 10), this.mats.brass);
    cap.position.y = 2.38;
    g.add(cap);
    const tube = new THREE.Mesh(this.geos.tubeGlass, this.mats.glassTube);
    tube.position.y = 1.56;
    g.add(tube);

    const core = new THREE.Mesh(this.geos.plasmaCore, rand() > 0.45 ? this.mats.plasmaCyan : this.mats.plasmaAmber);
    core.position.y = 1.56;
    g.add(core);

    const rings = [];
    for (let k = 0; k < 3; k++) {
      const r = new THREE.Mesh(this.geos.torusRing, this.mats.copper);
      r.scale.setScalar(0.66);
      r.rotation.x = Math.PI / 2;
      r.position.y = 1.15 + k * 0.40;
      g.add(r);
      rings.push(r);
    }

    let charge = 1;
    animators.push((t) => {
      const pulse = 0.86 + 0.18 * Math.sin(t * 3.2 * charge + z);
      core.scale.set(pulse, 1, pulse);
      rings.forEach((r, idx) => {
        r.position.y = 1.15 + idx * 0.40 + Math.sin(t * 2.0 + idx * 1.4) * 0.05;
      });
    });

    interactables.push({
      x, y: y + 1.4, z, radius: 2.6,
      label: 'Modulate Induction Column',
      action: (sound) => {
        charge = charge === 1 ? 2.4 : 1;
        sound.playLeverClunk();
        return charge > 1 ? 'Induction column output raised.' : 'Induction column stabilized.';
      },
    });
    group.add(g);
  }

  _buildCopperBoiler(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const tank = new THREE.Mesh(this.geos.boiler, this.mats.copper);
    tank.rotation.z = Math.PI / 2;
    tank.position.y = 1.05;
    g.add(tank);

    for (const lx of [-0.50, 0.50]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.85, 0.62), this.mats.darkIron);
      leg.position.set(lx, 0.425, 0);
      g.add(leg);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 18), this.mats.brass);
      band.rotation.y = Math.PI / 2;
      band.position.set(lx, 1.05, 0);
      g.add(band);
    }

    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 1.85, 10), this.mats.darkIron);
    stack.position.set(0.30, 2.25, 0);
    g.add(stack);

    const gov = new THREE.Group();
    gov.position.set(-0.28, 1.62, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.52, 8), this.mats.brass);
    gov.add(stem);
    for (const s of [-1, 1]) {
      const ball = new THREE.Mesh(this.geos.sphereNode, this.mats.brass);
      ball.position.set(s * 0.22, 0.14, 0);
      gov.add(ball);
    }
    g.add(gov);

    const grate = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), this.mats.plasmaRuby);
    grate.position.set(0, 1.05, 0.45);
    g.add(grate);

    let spin = 1;
    animators.push((t, dt, boost) => {
      gov.rotation.y += dt * 3.2 * spin * boost;
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.7,
      label: 'Vent Boiler Valve',
      action: (sound) => {
        spin = spin === 1 ? 2.5 : 1;
        sound.playSteamHiss(0.12);
        sound.playLeverClunk();
        return 'Steam vented through the manifold.';
      },
    });
    group.add(g);
  }

  _buildCelestialOrrery(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const ped = new THREE.Mesh(this.geos.pedestal, this.mats.mahogany);
    ped.position.y = 0.425;
    g.add(ped);

    const hub = new THREE.Group();
    hub.position.y = 1.60;
    g.add(hub);

    const sun = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 12), this.mats.plasmaAmber);
    hub.add(sun);

    const ring1 = new THREE.Mesh(this.geos.torusRing, this.mats.brass);
    ring1.rotation.x = Math.PI * 0.44;
    hub.add(ring1);

    const ring2 = new THREE.Mesh(this.geos.torusRing, this.mats.copper);
    ring2.scale.setScalar(1.30);
    ring2.rotation.x = Math.PI * 0.56;
    ring2.rotation.y = 0.4;
    hub.add(ring2);

    const planet1 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), this.mats.plasmaCyan);
    planet1.position.set(0.52, 0, 0);
    ring1.add(planet1);

    const planet2 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), this.mats.brass);
    planet2.position.set(-0.52, 0, 0);
    ring2.add(planet2);

    let speed = 1;
    animators.push((t, dt, boost) => {
      ring1.rotation.z += dt * 0.75 * speed * boost;
      ring2.rotation.z -= dt * 0.48 * speed * boost;
      hub.rotation.y += dt * 0.20 * speed * boost;
    });

    interactables.push({
      x, y: y + 1.5, z, radius: 2.6,
      label: 'Turn Brass Orrery',
      action: (sound) => {
        speed = speed === 1 ? 3.2 : 1;
        sound.playLeverClunk();
        return speed > 1 ? 'Orrery rings accelerated.' : 'Orrery returned to normal orbit.';
      },
    });
    group.add(g);
  }

  _buildEntranceChronometer(x, y, z, group, animators) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.15, 8), this.mats.mahogany);
    base.position.y = 0.575;
    g.add(base);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 10), this.mats.brass);
    collar.position.y = 1.20;
    g.add(collar);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 8, 24), this.mats.brass);
    ring.position.y = 1.72;
    g.add(ring);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), this.mats.plasmaAmber);
    orb.position.y = 1.72;
    g.add(orb);

    animators.push((t, dt) => {
      ring.rotation.y += dt * 0.75;
      ring.rotation.x = Math.sin(t * 0.7) * 0.42;
    });
    group.add(g);
  }

  _buildInteractiveLever(x, y, z, yaw, name, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.05, 0.36), this.mats.darkIron);
    stand.position.y = 0.525;
    g.add(stand);

    const armPivot = new THREE.Group();
    armPivot.position.set(0, 1.02, 0);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.62, 8), this.mats.brass);
    rod.position.y = 0.31;
    armPivot.add(rod);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), this.mats.plasmaRuby);
    knob.position.y = 0.62;
    armPivot.add(knob);
    g.add(armPivot);

    let pulled = false;
    let curAng = -0.55;
    animators.push((t, dt) => {
      const target = pulled ? 0.55 : -0.55;
      curAng += (target - curAng) * Math.min(1, dt * 8);
      armPivot.rotation.z = curAng;
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.7,
      label: `Pull ${name}`,
      action: (sound, game) => {
        pulled = !pulled;
        sound.playLeverClunk();
        if (game && game.toggleMachineryBoost) game.toggleMachineryBoost(pulled);
        return pulled ? 'Hall instruments accelerated.' : 'Hall instruments returned to steady cadence.';
      },
    });
    group.add(g);
  }

  _buildLiftStation(stop, floorId, lift, group, animators, interactables, yAt) {
    const nx = stop.outNx || 0;
    const nz = stop.outNz || (nx === 0 ? 1 : 0);
    // Unit tangent pointing RIGHT when standing inside cab facing outward along (nx, nz)
    const tx = -nz;
    const tz = nx;
    const outYaw = Math.atan2(nx, nz);
    const inYaw = Math.atan2(-nx, -nz);

    const doorX = stop.doorX != null ? stop.doorX : stop.x + nx * 1.1;
    const doorZ = stop.doorZ != null ? stop.doorZ : stop.z + nz * 1.1;
    const cab = stop.cab || [stop.x - 1.35, stop.x + 1.35, stop.z - 1.25, stop.z + 1.25];
    const [xMin, xMax, zMin, zMax] = cab;
    const cabMidX = (xMin + xMax) * 0.5;
    const cabMidZ = (zMin + zMax) * 0.5;
    const yCab = yAt(cabMidX);
    const yDoor = yAt(doorX);

    const g = new THREE.Group();

    // Locate matching bronze elevator door built by BuildingEngine to align corridor-side fixtures flush on the hall wall
    const builtFloor = this.building.builtFloors?.get(floorId);
    const elevDoor = builtFloor?.doors?.find(
      (d) => d.isElevator && Math.hypot(d.x - doorX, d.z - doorZ) < 1.6
    );
    if (elevDoor) {
      elevDoor.liftId = lift.id;
    }
    const halfTunnel = elevDoor
      ? Math.max(0.11, (elevDoor.x - doorX) * nx + (elevDoor.z - doorZ) * nz)
      : 0.16;
    const corrWallX = doorX + nx * (halfTunnel * 2.0 + 0.032);
    const corrWallZ = doorZ + nz * (halfTunnel * 2.0 + 0.032);
    const yCorr = yAt(corrWallX);

    // Current floor needle angle across semicircular indicator dial (+0.95 rad left -> -0.95 rad right)
    const denom = Math.max(1, lift.stops.length - 1);
    const getAngleForFloor = (fid) => {
      const idx = Math.max(0, lift.stops.findIndex((s) => s.floor === fid));
      return (0.5 - idx / denom) * 1.85;
    };
    const stopIdx = Math.max(0, lift.stops.findIndex((s) => s.floor === floorId));
    const needleAng = getAngleForFloor(this.getLiftFloor(lift.id));

    const makeFloorDial = (radius) => {
      const dg = new THREE.Group();
      const bezel = new THREE.Mesh(
        new THREE.CylinderGeometry(radius + 0.035, radius + 0.035, 0.042, 24, 1, false, 0, Math.PI),
        this.mats.brass
      );
      bezel.rotation.z = -Math.PI * 0.5;
      bezel.rotation.x = Math.PI * 0.5;
      dg.add(bezel);

      const face = new THREE.Mesh(new THREE.CircleGeometry(radius, 24, 0, Math.PI), this.mats.plasmaAmber);
      face.position.z = 0.024;
      dg.add(face);

      for (let si = 0; si < lift.stops.length; si++) {
        const a = Math.PI * 0.5 + (0.5 - si / denom) * 1.85;
        const pip = new THREE.Mesh(
          new THREE.BoxGeometry(0.022, 0.055, 0.014),
          si === stopIdx ? this.mats.copper : this.mats.darkIron
        );
        pip.position.set(Math.cos(a) * (radius * 0.78), Math.sin(a) * (radius * 0.78), 0.030);
        pip.rotation.z = a - Math.PI * 0.5;
        dg.add(pip);
      }

      const pivot = new THREE.Group();
      pivot.position.set(0, 0.02, 0.034);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.022, radius * 0.74, 0.012), this.mats.darkIron);
      needle.position.y = radius * 0.34;
      pivot.add(needle);
      const hub = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), this.mats.brass);
      pivot.add(hub);
      pivot.rotation.z = needleAng;
      dg.add(pivot);
      return { dg, pivot };
    };

    // 1. CORRIDOR EXTERIOR: Overhead semicircular floor-indicator dial & brushed-brass call button plate
    const extDial = makeFloorDial(0.30);
    extDial.dg.position.set(corrWallX, yCorr + 2.74, corrWallZ);
    extDial.dg.rotation.y = outYaw;
    g.add(extDial.dg);

    // Place corridor call button plate beside the bronze door frame (away from narrow corner if asymmetric)
    const spanRight = Math.abs(tx) > 0.5
      ? (tx > 0 ? xMax - doorX : doorX - xMin)
      : (tz > 0 ? zMax - doorZ : doorZ - zMin);
    const spanLeft = Math.abs(tx) > 0.5
      ? (tx > 0 ? doorX - xMin : xMax - doorX)
      : (tz > 0 ? doorZ - zMin : zMax - doorZ);
    const sideSign = spanRight >= spanLeft ? 1 : -1;
    const callOffset = 0.82 * sideSign;
    const callX = corrWallX + tx * callOffset;
    const callZ = corrWallZ + tz * callOffset;

    const callPlate = new THREE.Group();
    callPlate.position.set(callX, yCorr + 1.22, callZ);
    callPlate.rotation.y = outYaw;
    const cpBack = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.28, 0.024), this.mats.brass);
    callPlate.add(cpBack);
    const cpInset = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.22, 0.024), this.mats.darkIron);
    cpInset.position.z = 0.010;
    callPlate.add(cpInset);
    const callLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 12), this.mats.plasmaAmber);
    callLamp.rotation.x = Math.PI * 0.5;
    callLamp.position.set(0, 0.045, 0.026);
    callPlate.add(callLamp);
    const callBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 12), this.mats.copper);
    callBtn.rotation.x = Math.PI * 0.5;
    callBtn.position.set(0, -0.035, 0.026);
    callPlate.add(callBtn);
    g.add(callPlate);

    let curNeedleAng = needleAng;
    interactables.push({
      x: callX + nx * 0.16,
      y: yCorr + 1.22,
      z: callZ + nz * 0.16,
      radius: 2.15,
      corrOnly: true,
      cabRoomId: stop.roomId,
      label: `Call ${lift.name}`,
      getDynamicLabel: (game) => {
        const atFloor = game?.getLiftFloor ? game.getLiftFloor(lift.id) : this.getLiftFloor(lift.id);
        if (game?.isLiftSummoning?.(lift.id)) return `Calling ${lift.name} to Floor ${floorId}…`;
        return atFloor === floorId
          ? `Open ${lift.name}`
          : `Call ${lift.name} (Currently at Floor ${atFloor})`;
      },
      action: (sound, game) => {
        if (game?.callLift) {
          game.callLift(lift.id, floorId, elevDoor, true);
          return null;
        }
        this.setLiftFloor(lift.id, floorId);
        sound.playLiftBell();
        return null;
      },
    });

    // 2. WALK-IN CAB INTERIOR: 3-wall brass handrails, warm ceiling dome light, inlaid threshold & floor-selector panel
    const wallSpecs = [
      { sideNx: 0, sideNz: -1, x1: xMin + 0.08, z1: zMin + 0.055, x2: xMax - 0.08, z2: zMin + 0.055 }, // north
      { sideNx: 0, sideNz: 1,  x1: xMin + 0.08, z1: zMax - 0.055, x2: xMax - 0.08, z2: zMax - 0.055 }, // south
      { sideNx: -1, sideNz: 0, x1: xMin + 0.055, z1: zMin + 0.08, x2: xMin + 0.055, z2: zMax - 0.08 }, // west
      { sideNx: 1, sideNz: 0,  x1: xMax - 0.055, z1: zMin + 0.08, x2: xMax - 0.055, z2: zMax - 0.08 }, // east
    ];
    for (const ws of wallSpecs) {
      // Skip front doorway wall so handrail wraps the 3 solid cab walls cleanly
      if (ws.sideNx * nx + ws.sideNz * nz > 0.6) continue;
      const wLen = Math.hypot(ws.x2 - ws.x1, ws.z2 - ws.z1);
      if (wLen < 0.45) continue;
      const wmx = (ws.x1 + ws.x2) * 0.5;
      const wmz = (ws.z1 + ws.z2) * 0.5;
      const wAng = Math.atan2(-(ws.z2 - ws.z1), ws.x2 - ws.x1);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, wLen, 10), this.mats.brass);
      rail.rotation.z = Math.PI * 0.5;
      rail.rotation.y = wAng;
      rail.position.set(wmx, yCab + 0.94, wmz);
      g.add(rail);

      const dado = new THREE.Mesh(new THREE.BoxGeometry(wLen + 0.04, 0.045, 0.03), this.mats.brass);
      dado.rotation.y = wAng;
      dado.position.set(wmx + ws.sideNx * 0.025, yCab + 1.06, wmz + ws.sideNz * 0.025);
      g.add(dado);
    }

    // Inlaid brass cab floor border & center compass disc (stepped cleanly by >=8mm per tier so zero Z-fight)
    const cabW = Math.max(1.2, (xMax - xMin) - 0.34);
    const cabD = Math.max(1.2, (zMax - zMin) - 0.34);
    const matPlate = new THREE.Mesh(new THREE.BoxGeometry(cabW, 0.008, cabD), this.mats.darkIron);
    matPlate.position.set(cabMidX, yCab + 0.014, cabMidZ);
    g.add(matPlate);
    const medallion = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.008, 20), this.mats.brass);
    medallion.position.set(cabMidX, yCab + 0.024, cabMidZ);
    g.add(medallion);

    // Overhead cab ceiling: on Porter West Lift (all 3 stops: A49, 175, 279), build an open emergency roof escape hatch!
    const ceilH = 3.96;
    if (lift.id === 'porter_west') {
      const hatchX = stop.roomId === '175' ? -103.56 : (stop.roomId === 'A49' ? -103.66 : -103.71);
      const hatchZ = stop.roomId === '175' ? -7.34 : -7.39;
      const hSize = 0.94;
      for (const s of [-1, 1]) {
        const xBar = new THREE.Mesh(new THREE.BoxGeometry(hSize + 0.12, 0.08, 0.06), this.mats.brass);
        xBar.position.set(hatchX, yCab + ceilH + 0.04, hatchZ + s * (hSize * 0.5 + 0.03));
        const zBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, hSize + 0.12), this.mats.brass);
        zBar.position.set(hatchX + s * (hSize * 0.5 + 0.03), yCab + ceilH + 0.04, hatchZ);
        g.add(xBar, zBar);
      }
      // Visible upper hoistway shaft throat, hoisting cables & caged amber shaft lamp overhead (unreachable 4m up!)
      const shaftH = 3.40;
      const shaftMat = this.mats.darkIron;
      for (const [wx, wz, ww, wd] of [
        [hatchX, hatchZ - 0.52, 1.12, 0.05],
        [hatchX, hatchZ + 0.52, 1.12, 0.05],
        [hatchX - 0.52, hatchZ, 0.05, 1.12],
        [hatchX + 0.52, hatchZ, 0.05, 1.12],
      ]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(ww, shaftH, wd), shaftMat);
        w.position.set(wx, yCab + ceilH + shaftH * 0.5 + 0.08, wz);
        g.add(w);
      }
      // Propped-open hatch door leaf visible just above the coaming + hoisting cables
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.86, 0.04), this.mats.copper);
      lid.position.set(hatchX, yCab + ceilH + 0.52, hatchZ - 0.42);
      lid.rotation.x = -0.22;
      g.add(lid);
      for (const cxOff of [-0.18, -0.06, 0.06, 0.18]) {
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, shaftH, 6), this.mats.steel);
        cable.position.set(hatchX + cxOff, yCab + ceilH + shaftH * 0.5 + 0.10, hatchZ - 0.24);
        g.add(cable);
      }
      const upperBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), this.mats.plasmaAmber);
      upperBulb.position.set(hatchX + 0.34, yCab + ceilH + 1.35, hatchZ);
      g.add(upperBulb);
      const cabLight = new THREE.PointLight('#ffd796', 1.65, 7.2, 1.6);
      cabLight.position.set(cabMidX, yCab + 3.45, cabMidZ);
      g.add(cabLight);
    } else {
      const domeRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 8, 20), this.mats.brass);
      domeRim.rotation.x = Math.PI * 0.5;
      domeRim.position.set(cabMidX, yCab + ceilH, cabMidZ);
      g.add(domeRim);
      const domeGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
        this.mats.plasmaAmber
      );
      domeGlass.rotation.x = Math.PI;
      domeGlass.position.set(cabMidX, yCab + ceilH + 0.01, cabMidZ);
      g.add(domeGlass);
      const cabLight = new THREE.PointLight('#ffd796', 1.35, 5.8, 1.8);
      cabLight.position.set(cabMidX, yCab + 3.25, cabMidZ);
      g.add(cabLight);
    }

    // Interior floor-selector control panel mounted on the wider front return wall right beside the elevator door!
    const frontWallCoord = nx !== 0 ? (nx > 0 ? xMax : xMin) : (nz > 0 ? zMax : zMin);
    const frontWallX = nx !== 0 ? frontWallCoord - nx * 0.048 : doorX;
    const frontWallZ = nz !== 0 ? frontWallCoord - nz * 0.048 : doorZ;
    const panelLatDist = Math.min(Math.max(0.76, Math.max(spanRight, spanLeft) * 0.58), Math.max(spanRight, spanLeft) - 0.24);
    const panelX = frontWallX + tx * (sideSign * panelLatDist);
    const panelZ = frontWallZ + tz * (sideSign * panelLatDist);

    const panelGrp = new THREE.Group();
    panelGrp.position.set(panelX, yDoor + 1.30, panelZ);
    panelGrp.rotation.y = inYaw;

    const pBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.58, 0.036), this.mats.brass);
    panelGrp.add(pBox);
    const pFace = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.52, 0.036), this.mats.darkIron);
    pFace.position.z = 0.012;
    panelGrp.add(pFace);

    const nStops = lift.stops.length;
    for (let bi = 0; bi < nStops; bi++) {
      // Top-to-bottom button order: highest floor at top, lowest at bottom
      const revIdx = (nStops - 1) - bi;
      const by = 0.14 - bi * (0.28 / Math.max(1, nStops - 1));
      const isCur = revIdx === stopIdx;
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.024, 14), this.mats.brass);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(-0.03, by, 0.034);
      panelGrp.add(bezel);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.021, 0.021, 0.028, 14),
        isCur ? this.mats.plasmaAmber : this.mats.copper
      );
      cap.rotation.x = Math.PI * 0.5;
      cap.position.set(-0.03, by, 0.042);
      panelGrp.add(cap);
      const tag = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.024), this.mats.brass);
      tag.position.set(0.052, by, 0.030);
      panelGrp.add(tag);
    }
    // Framed inspection plate above pushbuttons
    const cert = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.024), this.mats.brass);
    cert.position.set(0, 0.215, 0.030);
    panelGrp.add(cert);
    g.add(panelGrp);

    // Interior overhead floor-position dial above cab doorway
    const intDial = makeFloorDial(0.24);
    intDial.dg.position.set(frontWallX, yDoor + 2.72, frontWallZ);
    intDial.dg.rotation.y = inYaw;
    g.add(intDial.dg);

    animators.push((t, dt) => {
      const targetFl = this._liftSummonTargets?.[lift.id] || this.getLiftFloor(lift.id);
      const isMoving = Boolean(this._liftSummonTargets?.[lift.id]);
      const goalAng = getAngleForFloor(targetFl);
      curNeedleAng += (goalAng - curNeedleAng) * Math.min(1, dt * (isMoving ? 2.4 : 6.5));
      const wob = Math.sin(t * 1.8) * 0.012;
      extDial.pivot.rotation.z = curNeedleAng + wob;
      intDial.pivot.rotation.z = curNeedleAng + wob;
    });

    // Cab floor-selector interactable (active whenever player stands inside the elevator cab!)
    interactables.push({
      x: stop.x,
      y: yCab + 1.32,
      z: stop.z,
      radius: 2.65,
      cabOnly: true,
      cabRoomId: stop.roomId,
      label: `Select Floor (${lift.name})`,
      isLift: true,
      lift,
      action: (sound, game) => {
        sound.playSwitchClick?.();
        if (game && game.openLiftModal) game.openLiftModal(lift, true);
        return null;
      },
    });

    group.add(g);
  }

  /**
   * Floor 3 Room 380 — Illuminated Open Elevator Hoistway & Parked Floor 2 Cab Roof with Open Escape Hatch!
   * In Baker–Porter Hall, the Porter West Lift stops at Floor 2 (279) and does not serve Floor 3.
   * Entering 380 from 319H puts you on an inspection sill overlooking the lit shaft, traction cables,
   * and the open emergency roof hatch of the Floor 2 cab below — step off or press E to drop safely inside!
   */
  getLiftFloor(liftId) {
    return this.liftFloors[liftId] || '1';
  }

  setLiftFloor(liftId, floorId) {
    if (!liftId || !floorId) return;
    this.liftFloors[liftId] = floorId;
  }

  _build380OpenHoistwayShaft(yAt, group, animators, interactables) {
    const cx = -103.51;
    const y3 = yAt(cx);
    const y2 = this.building.getFloorY('2', cx);
    const y1 = this.building.getFloorY('1', cx);
    const yA = this.building.getFloorY('A', cx);
    const localRoofY = 3.72; // Cab roof surface above cab floor (when lift is on Floor 1, y1 + 3.72 = y2 - 0.68m!)
    const podFloorY = y1 + localRoofY; // Exact elevation of Floor-1 cab roof -> flush walk-in to Pod Bay 4!
    const yTop = y3 + 0.005;
    const yBot = yA - 0.90; // full hoistway pit below Level A

    const g = new THREE.Group();

    // 1. Continuous 3-story hoistway shaft walls — WITH a crisp 1.18m × 1.96m airlock doorway cut into the
    // NORTH exterior shaft wall (z = -9.18) at podFloorY (Floor 2 height) leading out to the Kubrick 2001 EVA Pod!
    const shaftDepth = yTop - yBot;
    const shaftMidY = (yTop + yBot) * 0.5;
    for (const [wx, wy, wz, ww, wh, wd] of [
      [-103.51, shaftMidY, -6.18, 2.74, shaftDepth, 0.08], // south hoistway door-wall apron
      [-104.85, shaftMidY, -7.68, 0.08, shaftDepth, 3.04], // west shaft wall
      [-102.17, shaftMidY, -7.68, 0.08, shaftDepth, 3.04], // east shaft wall
    ]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wd), this.mats.darkIron);
      w.position.set(wx, wy, wz);
      g.add(w);
    }

    // Solid shaft pit floor & twin coiled steel hydraulic buffers below Level A
    const pitFloor = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.12, 3.04), this.mats.darkIron);
    pitFloor.position.set(-103.51, yBot, -7.68);
    g.add(pitFloor);
    for (const bx of [-104.02, -103.00]) {
      const buf = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.72, 12), this.mats.steel);
      buf.position.set(bx, yBot + 0.42, -7.68);
      g.add(buf);
    }

    // 4-piece non-overlapping north shaft wall around Pod Airlock Opening [-104.10..-102.92, podFloorY..podFloorY+1.96]
    const sx0 = -104.88, sx1 = -102.14;
    const px0 = -104.10, px1 = -102.92;
    const py0 = podFloorY, py1 = podFloorY + 1.96;
    const northPanels = [
      [(sx0 + sx1) * 0.5, (py1 + yTop) * 0.5, sx1 - sx0, yTop - py1], // above airlock
      [(sx0 + sx1) * 0.5, (yBot + py0) * 0.5, sx1 - sx0, py0 - yBot], // below airlock
      [(sx0 + px0) * 0.5, (py0 + py1) * 0.5, px0 - sx0, py1 - py0],   // west jamb wall
      [(px1 + sx1) * 0.5, (py0 + py1) * 0.5, sx1 - px1, py1 - py0],   // east jamb wall
    ];
    for (const [nx, ny, nw, nh] of northPanels) {
      if (nw <= 0.02 || nh <= 0.02) continue;
      const np = new THREE.Mesh(new THREE.BoxGeometry(nw, nh, 0.08), this.mats.darkIron);
      np.position.set(nx, ny, -9.155);
      g.add(np);
    }

    // Closed bronze rear hoistway doors + stenciled level markers on Floor 2, Floor 1, and Level A
    // so looking down from Floor 3 unmistakably shows shaft depth all the way to the parked elevator!
    for (const [fy, flLbl] of [[y2, 'FLOOR 2'], [y1, 'FLOOR 1'], [yA, 'LEVEL A']]) {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.12), this.mats.brass);
      sill.position.set(-103.64, fy + 0.04, -6.24);
      const rearDoors = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.48, 0.05), this.mats.copper);
      rearDoors.position.set(-103.64, fy + 1.28, -6.23);
      g.add(sill, rearDoors);

      const fc = document.createElement('canvas');
      fc.width = 256;
      fc.height = 96;
      const fctx = fc.getContext('2d');
      fctx.fillStyle = '#181410';
      fctx.fillRect(0, 0, 256, 96);
      fctx.strokeStyle = '#e5a922';
      fctx.lineWidth = 4;
      fctx.strokeRect(4, 4, 248, 88);
      fctx.fillStyle = '#fde68a';
      fctx.font = 'bold 42px "Courier New", monospace';
      fctx.textAlign = 'center';
      fctx.textBaseline = 'middle';
      fctx.fillText(flLbl, 128, 50);
      const fTex = new THREE.CanvasTexture(fc);
      fTex.colorSpace = THREE.SRGBColorSpace;
      const flSign = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.34),
        new THREE.MeshStandardMaterial({
          map: fTex,
          emissive: '#ffffff',
          emissiveMap: fTex,
          emissiveIntensity: 0.38,
          roughness: 0.45,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      flSign.position.set(-102.24, fy + 2.25, -7.65);
      flSign.rotation.y = -Math.PI * 0.5;
      g.add(flSign);
    }

    // Riveted brass-and-iron hazard toe-curb along the walkable z = -6.22 inspection sill edge
    const sillCurb = new THREE.Mesh(new THREE.BoxGeometry(2.56, 0.075, 0.09), this.mats.brass);
    sillCurb.position.set(-103.51, y3 + 0.038, -6.21);
    g.add(sillCurb);

    // Dual steel T-section vertical guide rails running all 3 stories down
    const railH = (y3 + 4.10) - yBot;
    const railMidY = (y3 + 4.10 + yBot) * 0.5;
    for (const rx of [-104.74, -102.28]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, railH, 0.11), this.mats.steel);
      rail.position.set(rx, railMidY, -7.55);
      g.add(rail);
    }
    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.35, 0.12), this.mats.castIron || this.mats.darkIron);
    counterWeight.position.set(-104.44, y3 + 1.35, -9.04);
    g.add(counterWeight);

    // 2. Overhead cast-iron traction sheave wheel + dynamic 4 steel hoisting cables
    const sheaveY = y3 + 3.68;
    const sheaveBeam = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.16, 0.24), this.mats.darkIron);
    sheaveBeam.position.set(-103.51, y3 + 3.92, -7.55);
    const sheaveWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 20), this.mats.brass);
    sheaveWheel.rotation.z = Math.PI * 0.5;
    sheaveWheel.position.set(-103.68, sheaveY, -7.82);
    g.add(sheaveBeam, sheaveWheel);

    const cables = [];
    for (const dx of [-0.18, -0.06, 0.06, 0.18]) {
      const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1.0, 8), this.mats.steel);
      cable.position.set(-103.68 + dx, y3, -7.82);
      g.add(cable);
      cables.push(cable);
    }

    // 3. Multi-story warm caged hoistway bulkhead lamps down the shaft
    for (const [lx, ly, lz] of [
      [-104.70, y3 + 2.05, -6.78],
      [-102.32, y3 - 1.35, -7.38],
      [-104.70, y3 - 4.35, -8.72], // illuminates the Pod Bay 4 shaft airlock door!
      [-102.32, y3 - 9.95, -7.38],
    ]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.14), this.mats.brass);
      bracket.position.set(lx, ly, lz);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), this.mats.plasmaAmber);
      globe.position.set(lx + (lx < -103.5 ? 0.09 : -0.09), ly, lz);
      g.add(bracket, globe);
    }
    const upperShaftLight = new THREE.PointLight('#ffd58c', 2.15, 14.0, 1.35);
    upperShaftLight.position.set(-103.51, y3 + 1.95, -7.15);
    const midShaftLight = new THREE.PointLight('#ffd58c', 1.95, 14.0, 1.35);
    midShaftLight.position.set(-103.51, podFloorY + 1.45, -8.35);
    const lowerShaftLight = new THREE.PointLight('#ffcf86', 1.85, 14.0, 1.35);
    lowerShaftLight.position.set(-103.51, y1 - 0.85, -7.55);
    g.add(upperShaftLight, midShaftLight, lowerShaftLight);

    // 4. Fixed Pod Bay 4 Umbilical Airlock Collar & Vacuum Safety Door on the North Shaft Wall!
    // (The spherical Kubrick 2001 EVA Pod 4 vehicle itself lives globally in scene via buildGlobalEvaPod4
    // so visitors on EVERY floor can watch it fly past outside the windows!)
    this._buildPodBay4ShaftCollar(cx, podFloorY, -9.18, g, animators, interactables);

    // 5. Movable Cab Assembly (anchored at local y = 0 = cab floor, positioned at y2, y1, or yA based on saved lift floor!)
    const cabGrp = new THREE.Group();
    g.add(cabGrp);
    const hx0 = -104.18, hx1 = -103.24, hz0 = -7.86, hz1 = -6.92;
    const rx0 = -104.70, rx1 = -102.32, rz0 = -9.06, rz1 = -6.26;
    const roofSlabs = [
      [(rx0 + rx1) * 0.5, (rz0 + hz0) * 0.5, rx1 - rx0, hz0 - rz0],
      [(rx0 + rx1) * 0.5, (hz1 + rz1) * 0.5, rx1 - rx0, rz1 - hz1],
      [(rx0 + hx0) * 0.5, (hz0 + hz1) * 0.5, hx0 - rx0, hz1 - hz0],
      [(hx1 + rx1) * 0.5, (hz0 + hz1) * 0.5, rx1 - hx1, hz1 - hz0],
    ];
    for (const [sx, sz, sw, sd] of roofSlabs) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.07, sd), this.mats.copper);
      slab.position.set(sx, localRoofY - 0.035, sz);
      cabGrp.add(slab);
    }

    // Low-profile side crosshead cheek beams (leaving the north walk-off path to Pod Bay 4 completely clear!)
    for (const bx of [-104.52, -102.50]) {
      const sideBeam = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 1.85), this.mats.darkIron);
      sideBeam.position.set(bx, localRoofY + 0.07, -7.62);
      cabGrp.add(sideBeam);
    }
    const crosshead = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.16), this.mats.darkIron);
    crosshead.position.set(-103.68, localRoofY + 0.06, -8.02);
    cabGrp.add(crosshead);

    const hatchMidX = (hx0 + hx1) * 0.5;
    const hatchMidZ = (hz0 + hz1) * 0.5;
    const hSpan = hx1 - hx0;
    for (const s of [-1, 1]) {
      const cX = new THREE.Mesh(new THREE.BoxGeometry(hSpan + 0.12, 0.075, 0.06), this.mats.brass);
      cX.position.set(hatchMidX, localRoofY + 0.04, hatchMidZ + s * (hSpan * 0.5 + 0.03));
      const cZ = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.075, hSpan + 0.12), this.mats.brass);
      cZ.position.set(hatchMidX + s * (hSpan * 0.5 + 0.03), localRoofY + 0.04, hatchMidZ);
      cabGrp.add(cX, cZ);
    }

    // Low-profile hinged emergency hatch cover folded back flat against the west cheek beam (zero camera clipping!)
    const hatchCover = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, 0.86), this.mats.brass);
    hatchCover.position.set(hx0 - 0.20, localRoofY + 0.17, hatchMidZ);
    hatchCover.rotation.z = 1.15;
    cabGrp.add(hatchCover);

    const cabWallH = localRoofY - 0.08;
    for (const [wx, wz, ww, wd] of [
      [-103.51, -9.02, 2.32, 0.05],
      [-103.51, -6.30, 2.32, 0.05],
      [-104.66, -7.66, 0.05, 2.72],
      [-102.36, -7.66, 0.05, 2.72],
    ]) {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(ww, cabWallH, wd), this.mats.mahogany);
      cw.position.set(wx, cabWallH * 0.5, wz);
      cabGrp.add(cw);
    }
    const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(2.30, 0.04, 2.72), this.mats.oak);
    cabFloor.position.set(-103.51, 0, -7.66);
    const cabMat = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.016, 2.20), this.mats.darkIron);
    cabMat.position.set(-103.51, 0.032, -7.66);
    const cabMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.016, 20), this.mats.brass);
    cabMedallion.position.set(-103.71, 0.052, -7.39);
    const cabHandrail = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.035, 0.035), this.mats.brass);
    cabHandrail.position.set(-103.51, 0.96, -8.96);
    const lowerCabGlow = new THREE.PointLight('#ffe0a3', 2.05, 9.5, 1.4);
    lowerCabGlow.position.set(-103.68, 2.65, -7.39);
    cabGrp.add(cabFloor, cabMat, cabMedallion, cabHandrail, lowerCabGlow);

    const hatchInteract = {
      x: hatchMidX,
      y: y3 - 0.4,
      z: hatchMidZ,
      radius: 2.35,
      isShaftDrop: true,
      label: 'Drop Through Cab Escape Hatch',
      getDynamicLabel: () => `Drop Through Escape Hatch Into Lift Cab (Floor ${this.getLiftFloor('porter_west')})`,
      action: (sound, game) => {
        if (game?.dropDown380ElevatorShaft) {
          game.dropDown380ElevatorShaft();
        }
        return '';
      },
    };
    interactables.push(hatchInteract);

    let curCabY = this.building.getFloorY(this.getLiftFloor('porter_west'), cx);
    const syncCabElevation = (dt = 0) => {
      const parkedFloor = this.getLiftFloor('porter_west');
      const goalCabY = this.building.getFloorY(parkedFloor, cx);
      if (dt > 0) {
        curCabY += (goalCabY - curCabY) * Math.min(1, dt * 4.5);
      } else {
        curCabY = goalCabY;
      }
      cabGrp.position.y = curCabY;
      hatchInteract.y = curCabY + localRoofY + 0.45;
      const crossTopY = curCabY + localRoofY + 0.12;
      const cLen = Math.max(0.4, sheaveY - crossTopY);
      const cMid = (sheaveY + crossTopY) * 0.5;
      for (const cb of cables) {
        cb.scale.y = cLen;
        cb.position.y = cMid;
      }
      const dropFrom2 = y2 - curCabY;
      counterWeight.position.y = (y3 - 6.80) + dropFrom2 * 0.72;
    };
    syncCabElevation(0);

    animators.push((t, dt) => {
      syncCabElevation(dt || 0.016);
      sheaveWheel.rotation.x = Math.sin(t * 0.7) * 0.05;
    });

    group.add(g);
  }

  /**
   * Fixed Shaft-Side Pod Bay 4 Umbilical Airlock Collar, Vacuum Bulkhead Door & Boarding Prompt
   * on the north wall of Porter West Hoistway (z = -9.18 .. -10.14 at Floor 2 height).
   * Automatically seals shut with a white Discovery pressure door whenever Pod 4 is detached!
   */
  _buildPodBay4ShaftCollar(cx, podFloorY, wallZ, parentGroup, animators, interactables) {
    const collarGrp = new THREE.Group();
    parentGroup.add(collarGrp);

    const podWhite = new THREE.MeshStandardMaterial({ color: '#f1f4f8', roughness: 0.22, metalness: 0.12 });
    const podSlate = new THREE.MeshStandardMaterial({ color: '#1e242d', roughness: 0.46, metalness: 0.28 });
    const podDeck = new THREE.MeshStandardMaterial({ color: '#323946', roughness: 0.52, metalness: 0.58 });

    const collarLen = 0.96;
    const collarMidZ = wallZ - collarLen * 0.5;
    const doorW = 1.18;
    const doorH = 1.96;

    // Beveled white Discovery pressure hatch frame on the shaft wall (+32 mm proud of z = -9.18)
    for (const s of [-1, 1]) {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.11, doorH + 0.16, 0.14), podWhite);
      jamb.position.set(cx + s * (doorW * 0.5 + 0.055), podFloorY + doorH * 0.5, wallZ + 0.02);
      collarGrp.add(jamb);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.26, 0.14, 0.15), podWhite);
    header.position.set(cx, podFloorY + doorH + 0.07, wallZ + 0.025);
    const threshold = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.20, 0.05, collarLen + 0.24), podDeck);
    threshold.position.set(cx, podFloorY - 0.015, collarMidZ + 0.06);
    collarGrp.add(header, threshold);

    // Dynamic NASA-style status plaque above the shaft airlock hatch (+36 mm proud of header)
    const hCanvas = document.createElement('canvas');
    hCanvas.width = 512;
    hCanvas.height = 96;
    const hCtx = hCanvas.getContext('2d');
    const drawHeaderPlaque = (status = 0, pilotName = '') => {
      hCtx.fillStyle = '#18202a';
      hCtx.fillRect(0, 0, 512, 96);
      hCtx.strokeStyle = '#f1f4f8';
      hCtx.lineWidth = 4;
      hCtx.strokeRect(4, 4, 504, 88);
      hCtx.fillStyle = status === 0 ? '#22c55e' : (status === 2 ? '#f59e0b' : '#ff453a');
      hCtx.fillRect(14, 14, 96, 68);
      hCtx.fillStyle = '#ffffff';
      hCtx.font = 'bold 22px "Trebuchet MS", Helvetica, sans-serif';
      hCtx.textAlign = 'center';
      hCtx.fillText('POD 4', 62, 56);
      hCtx.fillStyle = '#f1f4f8';
      hCtx.font = 'bold 19px "Trebuchet MS", Helvetica, sans-serif';
      hCtx.fillText('EVA LIFEBOAT · HULL BAY', 306, 38);
      hCtx.fillStyle = status === 0 ? '#86efac' : '#fde047';
      hCtx.font = 'bold 13px "Courier New", monospace';
      const sub = status === 0
        ? 'DOCKED & PRESSURIZED · WALK ABOARD'
        : (status === 2
          ? 'AUTOPILOT HOMING TO BAY 4…'
          : `AWAY ON EVA${pilotName ? ' · ' + pilotName.toUpperCase().slice(0, 14) : ''} · SEALED`);
      hCtx.fillText(sub, 306, 70);
    };
    drawHeaderPlaque(0, '');
    const hTex = new THREE.CanvasTexture(hCanvas);
    hTex.colorSpace = THREE.SRGBColorSpace;
    const hPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.145),
      new THREE.MeshStandardMaterial({ map: hTex, emissive: '#ffffff', emissiveMap: hTex, emissiveIntensity: 0.35, roughness: 0.32 })
    );
    hPlaque.position.set(cx, podFloorY + doorH + 0.22, wallZ + 0.072);
    collarGrp.add(hPlaque);

    // Sliding White Vacuum Safety Bulkhead Door at z = -9.32 (cleanly 40mm+ clear of jambs -> zero Z-fighting!)
    const sealLeafL = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.5, doorH - 0.02, 0.036), podWhite);
    const sealLeafR = new THREE.Mesh(new THREE.BoxGeometry(doorW * 0.5, doorH - 0.02, 0.036), podWhite);
    sealLeafL.position.set(cx - doorW * 0.48, podFloorY + doorH * 0.5, wallZ - 0.14);
    sealLeafR.position.set(cx + doorW * 0.48, podFloorY + doorH * 0.5, wallZ - 0.14);
    sealLeafL.scale.x = 0.04;
    sealLeafR.scale.x = 0.04;
    collarGrp.add(sealLeafL, sealLeafR);

    let sealClosed = 0;
    let lastPlaqueKey = '0:';
    animators.push((t, dt) => {
      const st = this.evaPodState;
      const wantClosed = st.status === 0 ? 0.0 : 1.0;
      sealClosed += (wantClosed - sealClosed) * Math.min(1, dt * 7.5);
      const sx = Math.max(0.04, sealClosed);
      sealLeafL.scale.x = sx;
      sealLeafR.scale.x = sx;
      sealLeafL.position.x = cx - doorW * 0.5 + (doorW * 0.25) * sx;
      sealLeafR.position.x = cx + doorW * 0.5 - (doorW * 0.25) * sx;

      const pk = `${st.status}:${st.pilotName || ''}`;
      if (pk !== lastPlaqueKey) {
        lastPlaqueKey = pk;
        drawHeaderPlaque(st.status, st.pilotName);
        hTex.needsUpdate = true;
      }
    });

    // Cockpit Helm Launch Interactable (positioned inside docked Pod 4 at z = -12.34)
    const podCenterZ = wallZ - collarLen - 1.32; // -11.46
    const launchInteract = {
      x: cx,
      y: podFloorY + 1.02,
      z: podCenterZ - 0.86,
      radius: 2.35,
      isShaftDrop: true, // Prevent generic Close-Up Inspect modal from hijacking helm launch!
      isPodHelm: true,
      label: 'Board EVA Pod 4 Helm & Detach from Hull',
      getDynamicLabel: () => {
        if (this.evaPodState.status !== 0) {
          return this.evaPodState.status === 2
            ? 'EVA Pod 4 Auto-Homing Back to Bay 4…'
            : 'EVA Pod 4 Currently Out on Exterior Flight';
        }
        return 'Board EVA Pod 4 Helm & Detach from Building';
      },
      action: (sound, game) => {
        if (this.evaPodState.status !== 0) {
          if (sound?.playEvaPodTelemetry) sound.playEvaPodTelemetry();
          return this.evaPodState.status === 2
            ? 'EVA Pod 4 is flying home automatically to Pod Bay 4…'
            : 'EVA Pod 4 is currently flying outside the station — watch for it through the windows!';
        }
        if (game?.enterAndUndockEvaPod) {
          game.enterAndUndockEvaPod();
          return '';
        }
        if (sound?.playEvaPodTelemetry) sound.playEvaPodTelemetry();
        return 'EVA Pod 4 telemetry nominal.';
      },
    };
    interactables.push(launchInteract);
  }

  /**
   * Builds the permanent global Kubrick 2001 Spherical EVA Pod 4 + Exterior Umbilical Docking Ring
   * directly into the root Three.js scene so:
   *  1) Any pilot can detach from Pod Bay 4 and fly freely around all 8 levels of Baker–Porter Hall, and
   *  2) Every other player inside the building can see EVA Pod 4 (headlamps, manipulator claws, strobes,
   *     and seated pilot silhouette) gliding past outside the windows on ANY floor!
   */
  buildGlobalEvaPod4(scene) {
    if (this.evaPodRig) return this.evaPodRig;

    const hx = this.evaPodHome.x;
    const hy = this.evaPodHome.y; // podCenterY = podFloorY + 1.16
    const hz = this.evaPodHome.z; // -11.46
    const podFloorY = this.evaPodHome.floorY;
    const wallZ = -9.18;
    const collarLen = 0.96;

    const root = new THREE.Group();
    root.name = 'GlobalEvaPod4System';
    scene.add(root);

    const podWhite = new THREE.MeshStandardMaterial({ color: '#f1f4f8', roughness: 0.22, metalness: 0.12 });
    const podWhiteInner = new THREE.MeshStandardMaterial({ color: '#dde3ec', roughness: 0.48, metalness: 0.06, side: THREE.BackSide });
    const podSlate = new THREE.MeshStandardMaterial({ color: '#1e242d', roughness: 0.46, metalness: 0.28 });
    const podDeck = new THREE.MeshStandardMaterial({ color: '#323946', roughness: 0.52, metalness: 0.58 });
    const podViewportGlass = new THREE.MeshStandardMaterial({
      color: '#bfe8ff',
      transparent: true,
      opacity: 0.15,
      roughness: 0.08,
      metalness: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    // A. Permanent Exterior Umbilical Collar, Brick Hoistway Facade Panel, Steel Struts & 4 Docking Beacons
    // Single authoritative collar geometry (zero duplicate coplanar faces with Floor 3 shaft collar -> zero flicker!)
    const dockBayGrp = new THREE.Group();
    root.add(dockBayGrp);

    // Permanent exterior brick north shaft wall (z = -9.24, -40mm clear of inner iron wall at -9.18) with Pod 4 cutout
    const extBrickMat = this.building?.materials?.exteriorBrickWall || this.mats.terracotta;
    const fyA = this.building.getFloorY('A', hx);
    const fy3Top = this.building.getFloorY('3', hx) + 4.39;
    const sx0 = -104.92, sx1 = -102.10;
    const px0 = hx - 0.59, px1 = hx + 0.59;
    const py0 = podFloorY, py1 = podFloorY + 1.96;
    for (const [bx, by, bw, bh] of [
      [(sx0 + sx1) * 0.5, (py1 + fy3Top) * 0.5, sx1 - sx0, fy3Top - py1],
      [(sx0 + sx1) * 0.5, (fyA + py0) * 0.5, sx1 - sx0, py0 - fyA],
      [(sx0 + px0) * 0.5, (py0 + py1) * 0.5, px0 - sx0, py1 - py0],
      [(px1 + sx1) * 0.5, (py0 + py1) * 0.5, sx1 - px1, py1 - py0],
    ]) {
      if (bw <= 0.02 || bh <= 0.02) continue;
      const fp = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), extBrickMat);
      fp.rotation.y = Math.PI; // face North (-Z) out into space
      fp.position.set(bx, by, wallZ - 0.06);
      dockBayGrp.add(fp);
    }

    // Single non-overlapping umbilical tunnel (walls + ceiling + floor deck from z = -9.24 to -10.14)
    const tunW = 1.18, tunH = 1.96, tunLen = 0.90, tunMidZ = wallZ - 0.06 - tunLen * 0.5;
    for (const s of [-1, 1]) {
      const tw = new THREE.Mesh(new THREE.BoxGeometry(0.08, tunH, tunLen), podWhite);
      tw.position.set(hx + s * (tunW * 0.5 + 0.04), podFloorY + tunH * 0.5, tunMidZ);
      dockBayGrp.add(tw);
    }
    const tCeil = new THREE.Mesh(new THREE.BoxGeometry(tunW + 0.16, 0.08, tunLen), podWhite);
    tCeil.position.set(hx, podFloorY + tunH + 0.04, tunMidZ);
    const tDeck = new THREE.Mesh(new THREE.BoxGeometry(tunW + 0.12, 0.06, tunLen), podDeck);
    tDeck.position.set(hx, podFloorY - 0.03, tunMidZ);
    const dockFlange = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.065, 8, 16), podSlate);
    dockFlange.position.set(hx, podFloorY + 0.98, wallZ - collarLen);
    dockBayGrp.add(tCeil, tDeck, dockFlange);

    for (const sx of [-0.92, 0.92]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.058, 1.45, 10), this.mats.steel);
      strut.rotation.x = Math.PI * 0.36;
      strut.position.set(hx + sx, podFloorY + 0.18, wallZ - 0.72);
      dockBayGrp.add(strut);
    }

    const dockBeaconMat = new THREE.MeshBasicMaterial({ color: '#34d399' });
    const dockBeacons = [];
    for (let b = 0; b < 4; b++) {
      const ba = (b * Math.PI) * 0.5 + Math.PI * 0.25;
      const bm = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), dockBeaconMat);
      bm.position.set(hx + Math.cos(ba) * 0.94, podFloorY + 0.98 + Math.sin(ba) * 0.94, wallZ - collarLen - 0.04);
      dockBayGrp.add(bm);
      dockBeacons.push(bm);
    }

    // B. Detachable 6-DOF Spherical Kubrick 2001 EVA Pod 4 Vehicle (local origin = sphere center!)
    const podGrp = new THREE.Group();
    podGrp.rotation.order = 'YXZ';
    podGrp.position.set(hx, hy, hz);
    root.add(podGrp);

    const podR = 1.50;
    const hullOrient = new THREE.Group();
    hullOrient.rotation.y = Math.PI; // local +Z faces -Z (forward viewport)
    podGrp.add(hullOrient);

    const outerShellGeo = new THREE.SphereGeometry(podR, 28, 20, 0, Math.PI * 2, 0.46, 2.16);
    outerShellGeo.rotateX(Math.PI * 0.5);
    hullOrient.add(new THREE.Mesh(outerShellGeo, podWhite));

    const innerShellGeo = new THREE.SphereGeometry(podR - 0.075, 24, 18, 0, Math.PI * 2, 0.48, 2.12);
    innerShellGeo.rotateX(Math.PI * 0.5);
    hullOrient.add(new THREE.Mesh(innerShellGeo, podWhiteInner));

    for (const ribAng of [-1.85, -1.05, 1.05, 1.85]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(podR - 0.10, 0.024, 8, 22, 1.95), podSlate);
      rib.rotation.z = ribAng;
      rib.rotation.y = Math.PI * 0.5;
      hullOrient.add(rib);
    }

    // Animated Rear Pressure Hatch Cap (seals local +Z rear airlock opening whenever undocked!)
    const rearCapGeo = new THREE.SphereGeometry(podR - 0.015, 20, 12, 0, Math.PI * 2, 0, 0.56);
    rearCapGeo.rotateX(Math.PI * 0.5);
    const rearHatch = new THREE.Mesh(rearCapGeo, podWhite);
    const rearHatchInnerGeo = new THREE.SphereGeometry(podR - 0.085, 18, 10, 0, Math.PI * 2, 0, 0.55);
    rearHatchInnerGeo.rotateX(Math.PI * 0.5);
    rearHatch.add(new THREE.Mesh(rearHatchInnerGeo, podWhiteInner));
    rearHatch.visible = false;
    podGrp.add(rearHatch);

    // Port & Starboard Exterior Hull Identification Stencil Badges ("04 · DISCOVERY EVA")
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 256;
    sCanvas.height = 128;
    const sCtx = sCanvas.getContext('2d');
    sCtx.fillStyle = '#f1f4f8';
    sCtx.fillRect(0, 0, 256, 128);
    sCtx.fillStyle = '#dc2626';
    sCtx.fillRect(10, 14, 78, 100);
    sCtx.fillStyle = '#ffffff';
    sCtx.font = 'bold 44px "Trebuchet MS", Helvetica, sans-serif';
    sCtx.textAlign = 'center';
    sCtx.fillText('04', 49, 79);
    sCtx.fillStyle = '#0f172a';
    sCtx.font = 'bold 21px "Trebuchet MS", Helvetica, sans-serif';
    sCtx.fillText('DISCOVERY', 168, 54);
    sCtx.font = 'bold 15px "Courier New", monospace';
    sCtx.fillText('EVA LIFEBOAT', 168, 86);
    const stencilTex = new THREE.CanvasTexture(sCanvas);
    stencilTex.colorSpace = THREE.SRGBColorSpace;
    const stencilMat = new THREE.MeshStandardMaterial({ map: stencilTex, roughness: 0.30, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    for (const side of [-1, 1]) {
      const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), stencilMat);
      badge.position.set(side * 1.495, 0.08, -0.05);
      badge.rotation.y = side * Math.PI * 0.5;
      podGrp.add(badge);
    }

    // Slotted aluminum cabin floor deck (local y = -1.19 -> world podFloorY - 0.03)
    const deckDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.02, 0.06, 20), podDeck);
    deckDisc.position.set(0, -1.19, 0);
    podGrp.add(deckDisc);

    // Forward Octagonal Kubrick Viewport Frame & Anti-Glare Space Window (local z = -1.33)
    const vpZ = -1.33;
    const vpR = 0.66;
    for (let k = 0; k < 8; k++) {
      const a = (k + 0.5) * (Math.PI / 4);
      const segLen = 2 * vpR * Math.tan(Math.PI / 8) + 0.06;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.09, 0.14), podWhite);
      bar.position.set(Math.cos(a) * vpR, 0.10 + Math.sin(a) * vpR, vpZ);
      bar.rotation.z = a + Math.PI * 0.5;
      podGrp.add(bar);
    }
    const vpPane = new THREE.Mesh(new THREE.CircleGeometry(vpR - 0.02, 8), podViewportGlass);
    vpPane.rotation.z = Math.PI / 8;
    vpPane.position.set(0, 0.10, vpZ - 0.02);
    podGrp.add(vpPane);

    // Forehead Twin Xenon EVA Work-Headlamps + Forward SpotLight + Subtle Volumetric Cones
    const lampMat = new THREE.MeshBasicMaterial({ color: '#eef8ff' });
    const beamConeMat = new THREE.MeshBasicMaterial({
      color: '#d8f0ff',
      transparent: true,
      opacity: 0.075,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamCones = [];
    for (const lxOff of [-0.36, 0.36]) {
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.18, 14), podWhite);
      shroud.rotation.x = Math.PI * 0.5;
      shroud.position.set(lxOff, 0.88, vpZ + 0.18);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.072, 14), lampMat);
      lens.rotation.y = Math.PI;
      lens.position.set(lxOff, 0.88, vpZ + 0.082);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.95, 5.6, 14, 1, true), beamConeMat);
      cone.rotation.x = Math.PI * 0.5;
      cone.position.set(lxOff, 0.88, vpZ - 2.88);
      podGrp.add(shroud, lens, cone);
      beamCones.push(cone);
    }

    const headSpot = new THREE.SpotLight('#eef8ff', 4.2, 46, 0.56, 0.45, 1.25);
    headSpot.position.set(0, 0.88, vpZ);
    headSpot.target.position.set(0, 0.55, vpZ - 12.0);
    podGrp.add(headSpot, headSpot.target);

    // Navigation Strobes (Port Red, Starboard Green, Dorsal Anti-Collision Beacon) + 4 RCS Plumes
    const portNav = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b30' }));
    portNav.position.set(-1.51, 0.36, -0.22);
    const stbdNav = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8), new THREE.MeshBasicMaterial({ color: '#34c759' }));
    stbdNav.position.set(1.51, 0.36, -0.22);
    const dorsalBeaconMat = new THREE.MeshBasicMaterial({ color: '#ff6b57' });
    const dorsalBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8), dorsalBeaconMat);
    dorsalBeacon.position.set(0, 1.53, 0.05);
    podGrp.add(portNav, stbdNav, dorsalBeacon);

    const rcsPlumeMat = new THREE.MeshBasicMaterial({
      color: '#9be7ff',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const rcsPlumes = [];
    for (const [rx, ry, rz, rotX, rotZ] of [
      [-1.08, -0.92, 0.62, -Math.PI * 0.35, 0.45],
      [1.08, -0.92, 0.62, -Math.PI * 0.35, -0.45],
      [-1.05, 0.92, 0.62, Math.PI * 0.35, 0.45],
      [1.05, 0.92, 0.62, Math.PI * 0.35, -0.45],
    ]) {
      const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 0.11, 8), podSlate);
      noz.position.set(rx, ry, rz);
      noz.rotation.set(rotX, 0, rotZ);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.62, 10), rcsPlumeMat);
      plume.position.set(0, -0.36, 0);
      plume.rotation.x = Math.PI;
      noz.add(plume);
      plume.visible = false;
      podGrp.add(noz);
      rcsPlumes.push(plume);
    }

    // Twin Articulated White 2001 Manipulator Arms & 3-Pronged Precision Claws
    const armPivots = [];
    const clawSets = [];
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Group();
      shoulder.position.set(side * 0.64, -0.60, -1.06);
      podGrp.add(shoulder);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.56, 12), podWhite);
      upperArm.rotation.x = Math.PI * 0.42;
      upperArm.rotation.z = -side * 0.22;
      upperArm.position.set(side * 0.06, -0.06, -0.26);
      shoulder.add(upperArm);

      const elbow = new THREE.Group();
      elbow.position.set(side * 0.12, -0.12, -0.52);
      shoulder.add(elbow);

      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.58, 12), podWhite);
      forearm.rotation.x = Math.PI * 0.52;
      forearm.rotation.z = side * 0.28;
      forearm.position.set(-side * 0.08, 0.04, -0.28);
      elbow.add(forearm);

      const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 12), podSlate);
      wrist.rotation.x = Math.PI * 0.5;
      wrist.position.set(-side * 0.16, 0.08, -0.58);
      elbow.add(wrist);

      const prongs = [];
      for (let p = 0; p < 3; p++) {
        const pa = (p * Math.PI * 2) / 3;
        const fingerPivot = new THREE.Group();
        fingerPivot.position.set(-side * 0.16 + Math.cos(pa) * 0.038, 0.08 + Math.sin(pa) * 0.038, -0.62);
        fingerPivot.rotation.z = pa;
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.022, 0.15), this.mats.steel);
        finger.position.set(0, 0.014, -0.07);
        finger.rotation.x = 0.24;
        fingerPivot.add(finger);
        elbow.add(fingerPivot);
        prongs.push(fingerPivot);
      }
      armPivots.push({ shoulder, elbow, side });
      clawSets.push(prongs);
    }

    // Seated Shadowy Pilot Silhouette (visible through windows to OTHER players when Pod 4 is piloted!)
    const pilotSilhouette = new THREE.Group();
    const pCloakMat = new THREE.MeshBasicMaterial({ color: '#090b16', transparent: true, opacity: 0.86 });
    const pTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.72, 12), pCloakMat);
    pTorso.position.set(0, -0.28, -0.18);
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), pCloakMat);
    pHead.position.set(0, 0.22, -0.18);
    const pWisp = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 6), new THREE.MeshBasicMaterial({ color: '#9be7ff' }));
    pWisp.position.set(0, 0.21, -0.32);
    pilotSilhouette.add(pTorso, pHead, pWisp);
    pilotSilhouette.visible = false;
    podGrp.add(pilotSilhouette);

    // Wraparound 1968 Kubrick Cockpit Console & Dual Live Telemetry / Homing-Radar CRTs!
    const consoleGrp = new THREE.Group();
    consoleGrp.position.set(0, -0.42, -0.96);
    podGrp.add(consoleGrp);

    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 0.36), podSlate);
    desk.rotation.x = 0.32;
    consoleGrp.add(desk);

    const btnColors = ['#ff3b30', '#ffcc00', '#38bdf8', '#34c759', '#f8fafc'];
    const keyMats = btnColors.map((hex) => new THREE.MeshBasicMaterial({ color: hex }));
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 8; col++) {
        const keyMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.022, 0.046), keyMats[(row * 3 + col) % keyMats.length]);
        const localZ = -0.06 + row * 0.075;
        keyMesh.position.set(-0.42 + col * 0.12, 0.062 - localZ * 0.33, localZ);
        keyMesh.rotation.x = 0.32;
        consoleGrp.add(keyMesh);
      }
    }

    const leftCanvas = document.createElement('canvas');
    leftCanvas.width = 384;
    leftCanvas.height = 160;
    const lCtx = leftCanvas.getContext('2d');
    const leftTex = new THREE.CanvasTexture(leftCanvas);
    leftTex.colorSpace = THREE.SRGBColorSpace;

    const rightCanvas = document.createElement('canvas');
    rightCanvas.width = 384;
    rightCanvas.height = 160;
    const rCtx = rightCanvas.getContext('2d');
    const rightTex = new THREE.CanvasTexture(rightCanvas);
    rightTex.colorSpace = THREE.SRGBColorSpace;

    const drawPodScreens = (st, distHome = 0, relBearing = 0, relElev = 0) => {
      // Left CRT: Flight Telemetry
      lCtx.fillStyle = '#060a10';
      lCtx.fillRect(0, 0, 384, 160);
      lCtx.strokeStyle = '#38bdf8';
      lCtx.lineWidth = 3;
      lCtx.strokeRect(4, 4, 376, 152);
      lCtx.fillStyle = st.status === 0 ? '#4ade80' : '#f87171';
      lCtx.font = 'bold 16px "Courier New", monospace';
      lCtx.fillText(st.status === 0 ? 'EVA POD 4 · MATED BAY 4' : 'EVA POD 4 · FREE FLIGHT', 16, 30, 352);
      lCtx.fillStyle = '#e0f2fe';
      lCtx.font = 'bold 14px "Courier New", monospace';
      if (st.status === 0) {
        lCtx.fillText('PRESS [E] AT HELM TO UNDOCK', 16, 66, 352);
        lCtx.fillText('LIFE SUPPORT: O2 99.4% SEALED', 16, 98, 352);
        lCtx.fillStyle = '#fde047';
        lCtx.fillText('UMBILICAL CLAMPS: ENGAGED', 16, 132, 352);
      } else {
        lCtx.fillText(`BAY 4 RANGE: ${distHome.toFixed(1)} m`, 16, 64, 352);
        lCtx.fillText(`THRUST VEL : ${(st.speed || 0).toFixed(1)} m/s`, 16, 96, 352);
        lCtx.fillStyle = distHome <= 3.8 ? '#4ade80' : '#fde047';
        lCtx.fillText(distHome <= 3.8 ? '★ DOCK READY: PRESS [E] ★' : '[H] AUTOPILOT HOME TO BAY 4', 16, 132, 352);
      }
      leftTex.needsUpdate = true;

      // Right CRT: Pod Bay 4 Homing Bullseye Scope
      rCtx.fillStyle = '#060a10';
      rCtx.fillRect(0, 0, 384, 160);
      rCtx.strokeStyle = '#38bdf8';
      rCtx.lineWidth = 3;
      rCtx.strokeRect(4, 4, 376, 152);
      rCtx.fillStyle = '#93c5fd';
      rCtx.font = 'bold 14px "Courier New", monospace';
      rCtx.fillText('BAY 4 HOMING DIRECTOR', 16, 26, 210);

      const cxR = 285, cyR = 84, rad = 52;
      rCtx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      rCtx.lineWidth = 2;
      rCtx.beginPath(); rCtx.arc(cxR, cyR, rad, 0, Math.PI * 2); rCtx.stroke();
      rCtx.beginPath(); rCtx.arc(cxR, cyR, rad * 0.45, 0, Math.PI * 2); rCtx.stroke();
      rCtx.beginPath();
      rCtx.moveTo(cxR - rad, cyR); rCtx.lineTo(cxR + rad, cyR);
      rCtx.moveTo(cxR, cyR - rad); rCtx.lineTo(cxR, cyR + rad);
      rCtx.stroke();

      const bx = cxR + Math.max(-1, Math.min(1, Math.sin(relBearing))) * (rad - 10);
      const by = cyR - Math.max(-1, Math.min(1, relElev / 18.0)) * (rad - 10);
      rCtx.fillStyle = distHome <= 3.8 ? '#4ade80' : '#fbbf24';
      rCtx.beginPath(); rCtx.arc(bx, by, 7, 0, Math.PI * 2); rCtx.fill();

      rCtx.fillStyle = '#cbd5e1';
      rCtx.font = '13px "Courier New", monospace';
      const dirTxt = Math.abs(relBearing) < 0.22 ? 'AHEAD' : (relBearing > 0 ? 'TURN RIGHT ->' : '<- TURN LEFT');
      rCtx.fillText(`BRG: ${dirTxt}`, 16, 66, 206);
      const elTxt = Math.abs(relElev) < 1.2 ? 'LEVEL' : (relElev > 0 ? 'CLIMB +' : 'DESCEND -');
      rCtx.fillText(`ALT: ${elTxt}`, 16, 96, 206);
      rCtx.fillStyle = '#67e8f9';
      rCtx.fillText(`Z-LOCK: ${st.z.toFixed(0)}m`, 16, 128, 206);
      rightTex.needsUpdate = true;
    };
    drawPodScreens(this.evaPodState, 0, 0, 0);

    const bezelL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 0.04), podSlate);
    bezelL.position.set(-0.34, 0.21, -0.14);
    bezelL.rotation.x = 0.16;
    const scrL = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshBasicMaterial({ map: leftTex }));
    scrL.position.set(-0.34, 0.214, -0.116);
    scrL.rotation.x = 0.16;

    const bezelR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.20, 0.04), podSlate);
    bezelR.position.set(0.34, 0.21, -0.14);
    bezelR.rotation.x = 0.16;
    const scrR = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.16), new THREE.MeshBasicMaterial({ map: rightTex }));
    scrR.position.set(0.34, 0.214, -0.116);
    scrR.rotation.x = 0.16;
    consoleGrp.add(bezelL, scrL, bezelR, scrR);

    // Central HAL-style Crimson Optical Lens
    const eyeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.062, 0.036, 20), this.mats.steel);
    eyeRing.rotation.x = Math.PI * 0.5 + 0.16;
    eyeRing.position.set(0, 0.21, -0.13);
    const eyeCore = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff1f1f' }));
    eyeCore.position.set(0, 0.215, -0.112);
    const eyeDot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffeeaa' }));
    eyeDot.position.set(0, 0.222, -0.074);
    consoleGrp.add(eyeRing, eyeCore, eyeDot);

    const podLight = new THREE.PointLight('#eef6ff', 1.75, 7.5, 1.4);
    podLight.position.set(0, 0.78, 0.12);
    podGrp.add(podLight);

    this.evaPodRig = {
      root,
      podGrp,
      rearHatch,
      headSpot,
      beamCones,
      lampMat,
      dorsalBeacon,
      dockBeacons,
      dockBeaconMat,
      rcsPlumes,
      armPivots,
      clawSets,
      pilotSilhouette,
      drawPodScreens,
      lastScreenDraw: -1,
    };
    return this.evaPodRig;
  }

  updateGlobalEvaPod4(t, dt) {
    const rig = this.evaPodRig;
    if (!rig) return;
    const st = this.evaPodState;

    if (!st.isLocalPilot) {
      if (st.status === 0) {
        st.tx = this.evaPodHome.x;
        st.ty = this.evaPodHome.y;
        st.tz = this.evaPodHome.z;
        st.tyaw = 0;
        st.tpitch = 0;
        st.troll = 0;
      }
      const lerp = Math.min(1, dt * 8.5);
      if (Math.hypot(st.tx - st.x, st.ty - st.y, st.tz - st.z) > 35.0) {
        st.x = st.tx;
        st.y = st.ty;
        st.z = st.tz;
      } else {
        st.x += (st.tx - st.x) * lerp;
        st.y += (st.ty - st.y) * lerp;
        st.z += (st.tz - st.z) * lerp;
      }
      let dyaw = st.tyaw - st.yaw;
      while (dyaw > Math.PI) dyaw -= Math.PI * 2;
      while (dyaw < -Math.PI) dyaw += Math.PI * 2;
      st.yaw += dyaw * lerp;
      st.pitch += (st.tpitch - st.pitch) * lerp;
      st.roll += (st.troll - st.roll) * lerp;
    }

    rig.podGrp.position.set(st.x, st.y, st.z);
    rig.podGrp.rotation.set(st.pitch, st.yaw, st.roll);

    // Seal rear pressure hatch whenever undocked; open when docked at Pod Bay 4!
    rig.rearHatch.visible = st.status !== 0;

    // Show seated shadow pilot to observers inside the building when another ghost is flying Pod 4!
    rig.pilotSilhouette.visible = st.status === 1 && !st.isLocalPilot;

    // Headlamps & SpotLight
    const lampsOn = (st.flags & 1) !== 0;
    rig.headSpot.intensity = lampsOn ? (st.status === 0 ? 1.8 : 4.6) : 0.0;
    rig.lampMat.color.setHex(lampsOn ? 0xeef8ff : 0x334155);
    for (const bc of rig.beamCones) bc.visible = lampsOn && st.status !== 0;

    // Anti-collision dorsal strobe + exterior Pod Bay 4 docking ring beacons
    const strobe = Math.sin(t * 6.2) > 0.55;
    rig.dorsalBeacon.scale.setScalar(strobe ? 1.38 : 0.85);
    rig.dockBeaconMat.color.setHex(st.status === 0 ? 0x34d399 : (strobe ? 0xfbbf24 : 0x10b981));

    // RCS Cold-Gas Thruster Plumes
    const thrusting = st.status !== 0 && (st.flags & 4) !== 0;
    for (let i = 0; i < rig.rcsPlumes.length; i++) {
      const pl = rig.rcsPlumes[i];
      pl.visible = thrusting;
      if (thrusting) {
        pl.scale.set(0.85 + 0.25 * Math.sin(t * 28.0 + i), 0.72 + 0.42 * Math.abs(Math.sin(t * 34.0 + i * 1.7)), 0.85);
      }
    }

    // Manipulator Arms & 3-Pronged Claws
    if (st.manualClawFlex > 0) st.manualClawFlex = Math.max(0, st.manualClawFlex - dt * 0.65);
    const flex = Math.max(st.manualClawFlex, (st.flags & 2) !== 0 ? 1.0 : 0.0);
    const wave = flex * Math.sin(t * 4.2);
    for (const ap of rig.armPivots) {
      ap.shoulder.rotation.y = ap.side * (0.10 + flex * 0.28 + wave * 0.14);
      ap.elbow.rotation.x = -flex * 0.36 + Math.sin(t * 1.4) * 0.03;
    }
    for (const prongs of rig.clawSets) {
      for (const fp of prongs) {
        fp.children[0].rotation.x = 0.22 + flex * (0.30 + 0.18 * Math.sin(t * 8.0));
      }
    }

    // Refresh cockpit CRTs at 5 Hz when flying or when state changes
    if (t - rig.lastScreenDraw > 0.20) {
      rig.lastScreenDraw = t;
      const dx = this.evaPodHome.x - st.x;
      const dy = this.evaPodHome.y - st.y;
      const dz = this.evaPodHome.z - st.z;
      const distHome = Math.hypot(dx, dy, dz);
      const goalYaw = Math.atan2(-dx, -dz);
      let relBrg = goalYaw - st.yaw;
      while (relBrg > Math.PI) relBrg -= Math.PI * 2;
      while (relBrg < -Math.PI) relBrg += Math.PI * 2;
      rig.drawPodScreens(st, distHome, relBrg, dy);
    }
  }

  // =========================================================================
  // THE 219 SUITE MASSIVE GLOWING ORB & FOUR-RELAY STANDING-WAVE APERTURE
  // =========================================================================
  _getOrb219ApertureTex() {
    if (this._orb219ApertureTex) return this._orb219ApertureTex;
    const canv = document.createElement('canvas');
    canv.width = 512;
    canv.height = 512;
    const ctx = canv.getContext('2d');
    if (ctx) {
      // Deep interferometric optical field
      const bg = ctx.createRadialGradient(256, 256, 28, 256, 256, 252);
      bg.addColorStop(0, '#10263a');
      bg.addColorStop(0.68, '#081523');
      bg.addColorStop(1, '#040911');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 512, 512);

      // BH 161D 3-bay dark-green North Mall window seen down the East-West standing-wave axis
      ctx.fillStyle = '#060c16';
      ctx.fillRect(116, 108, 280, 166);
      ctx.strokeStyle = '#2d4b3e';
      ctx.lineWidth = 6;
      ctx.strokeRect(116, 108, 280, 166);
      ctx.beginPath();
      ctx.moveTo(209, 108); ctx.lineTo(209, 274);
      ctx.moveTo(303, 108); ctx.lineTo(303, 274);
      ctx.moveTo(116, 194); ctx.lineTo(396, 194);
      ctx.stroke();

      // Saturn & tilted ring plane outside the 161D North Mall window + faint L4 crosshair
      ctx.save();
      ctx.translate(164, 152);
      ctx.rotate(-0.28);
      ctx.strokeStyle = 'rgba(246, 224, 166, 0.72)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ebd08e';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Tiny Saturn L4 Trojan coordinate reticle in the upper-right pane
      ctx.strokeStyle = 'rgba(123, 242, 255, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(348, 146, 7, 0, Math.PI * 2);
      ctx.moveTo(336, 146); ctx.lineTo(360, 146);
      ctx.moveTo(348, 134); ctx.lineTo(348, 158);
      ctx.stroke();
      ctx.fillStyle = '#7bf2ff';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('L4 (+60°)', 318, 172, 72);

      // Phase-displaced reflection in the dark windowpane ONLY: curled sleeper silhouette + interference fringes
      ctx.save();
      ctx.fillStyle = 'rgba(123, 242, 255, 0.34)';
      ctx.strokeStyle = 'rgba(186, 250, 255, 0.82)';
      ctx.lineWidth = 2;
      // Head & shoulders curled on the reflected couch plane
      ctx.beginPath();
      ctx.arc(228, 226, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(268, 234, 34, 14, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Vertical standing-wave interference comb across the window reflection
      ctx.strokeStyle = 'rgba(123, 242, 255, 0.22)';
      ctx.lineWidth = 1.5;
      for (let fx = 198; fx <= 316; fx += 9) {
        ctx.beginPath();
        ctx.moveTo(fx, 202);
        ctx.lineTo(fx, 264);
        ctx.stroke();
      }
      ctx.restore();

      // Warden Hornbostel-IX's 03:46 amber corridor-doorglass flashlight wedge sweeping EMPTY sofa cushions below!
      const beamGrad = ctx.createLinearGradient(420, 260, 150, 352);
      beamGrad.addColorStop(0, 'rgba(255, 204, 102, 0.44)');
      beamGrad.addColorStop(1, 'rgba(255, 204, 102, 0.04)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(418, 252);
      ctx.lineTo(148, 304);
      ctx.lineTo(164, 366);
      ctx.lineTo(418, 306);
      ctx.closePath();
      ctx.fill();

      // Empty Grad Lounge sofa cushions in the foreground (no sleeper in direct room space at 03:46)
      ctx.fillStyle = '#3b241b';
      ctx.strokeStyle = '#c89b4b';
      ctx.lineWidth = 2;
      ctx.fillRect(164, 306, 174, 46);
      ctx.strokeRect(164, 306, 174, 46);
      ctx.beginPath();
      ctx.moveTo(222, 306); ctx.lineTo(222, 352);
      ctx.moveTo(280, 306); ctx.lineTo(280, 352);
      ctx.stroke();

      // Walnut side table + steaming crimson CMU mug beside the empty sofa
      ctx.fillStyle = '#4a2e1b';
      ctx.fillRect(352, 322, 38, 32);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(363, 304, 16, 18);
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(368, 300);
      ctx.quadraticCurveTo(362, 290, 371, 282);
      ctx.quadraticCurveTo(378, 274, 372, 265);
      ctx.stroke();

      // Brass interferometric reticle rings & crosshairs
      ctx.strokeStyle = 'rgba(214, 173, 96, 0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(256, 256, 242, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(123, 242, 255, 0.36)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(256, 256, 214, 0, Math.PI * 2);
      ctx.moveTo(34, 256); ctx.lineTo(106, 256);
      ctx.moveTo(406, 256); ctx.lineTo(478, 256);
      ctx.moveTo(256, 34); ctx.lineTo(256, 86);
      ctx.stroke();

      // Crisp interferometer annotations (all maxWidth-guarded)
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText('AXIS: 219 ⇄ B50 ⇄ 161D · 1420.405 MHz', 256, 66, 332);
      ctx.fillStyle = '#7bf2ff';
      ctx.font = 'bold 12.5px "Courier New", monospace';
      ctx.fillText('STANDING-WAVE ECHO · 03:46 (−18m 47s)', 256, 88, 316);

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('DOORBEAM: SOFA EMPTY  |  PANE: REFLECTION PRESENT', 256, 388, 368);
      ctx.fillStyle = '#93c5fd';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('RIM TICKS:   ••   •••   •••••   •••••••   •••••••••••', 256, 414, 350);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11.5px "Courier New", monospace';
      ctx.fillText('RETICLE B-161D · COLLAR T0 = 04:00:02', 256, 438, 308);
      ctx.textAlign = 'left';
    }
    const tex = new THREE.CanvasTexture(canv);
    tex.colorSpace = THREE.SRGBColorSpace;
    this._orb219ApertureTex = tex;
    return tex;
  }

  _build219SuiteMassiveOrb(x, y, z, group, animators, interactables, isUpperFloor = false) {
    const sanctuary = new THREE.Group();
    sanctuary.position.set(x, y, z);
    group.add(sanctuary);

    if (this._orb219ModeIdx === undefined) this._orb219ModeIdx = 0;
    if (!this._orb219Updaters) this._orb219Updaters = [];

    // Lower Orb sits majestically in Floor 2's wide sanctuary (top cleanly below Floor 3's y2 + 4.16m soffit),
    // while the Upper Containment Spire & Secondary Harmonic Crown soar straight up through Floor 3's 319 Well to y2 + 8.52m!
    const orbCenterY = 2.12;
    const upperFocusY = 5.95; // y3 + 1.55m (exact eye height of Floor 3 319 windows & balustrade!)
    const vaultCrownY = 8.52; // y3 + 4.12m (anchored into Floor 3 Guastavino vault!)

    const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.2, 0.14, 32), this.mats.brass);
    dais1.position.y = 0.07;
    sanctuary.add(dais1);
    const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 0.22, 32), this.mats.mahogany);
    dais2.position.y = 0.14;
    sanctuary.add(dais2);

    const modes = [
      { name: 'Warm Gold', core: '#fff9e0', inner: '#76f2ff', outer: '#ffbe44', light1: '#ffd275', light2: '#66e8ff' },
      { name: 'Solar Amber', core: '#ffffff', inner: '#ffaa38', outer: '#ff5228', light1: '#ff9d3b', light2: '#ffe182' },
      { name: 'Indigo Violet', core: '#f6e8ff', inner: '#b56bff', outer: '#44c8ff', light1: '#c682ff', light2: '#5cd8ff' },
      { name: 'Pale Emerald', core: '#ebfff4', inner: '#42ffaa', outer: '#ffd55e', light1: '#55ffba', light2: '#ffe078' },
    ];
    const initMode = modes[this._orb219ModeIdx % modes.length];

    const coreMat = new THREE.MeshBasicMaterial({ color: initMode.core });
    const orbCore = new THREE.Mesh(new THREE.SphereGeometry(1.45, 40, 32), coreMat);
    orbCore.position.y = orbCenterY;
    sanctuary.add(orbCore);

    const innerShellMat = new THREE.MeshBasicMaterial({
      color: initMode.inner,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const innerShell = new THREE.Mesh(new THREE.SphereGeometry(1.76, 32, 24), innerShellMat);
    innerShell.position.y = orbCenterY;
    sanctuary.add(innerShell);

    const latticeMat = new THREE.MeshBasicMaterial({
      color: initMode.outer,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
    });
    const lattice = new THREE.Mesh(new THREE.IcosahedronGeometry(1.96, 2), latticeMat);
    lattice.position.y = orbCenterY;
    sanctuary.add(lattice);

    const haloMat1 = new THREE.SpriteMaterial({
      map: this.textures.orbGlowMap,
      color: initMode.inner,
      transparent: true,
      opacity: 0.86,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo1 = new THREE.Sprite(haloMat1);
    halo1.position.y = orbCenterY;
    halo1.scale.set(8.6, 8.6, 1);
    sanctuary.add(halo1);

    const haloMat2 = new THREE.SpriteMaterial({
      map: this.textures.sunGlowMap,
      color: initMode.outer,
      transparent: true,
      opacity: 0.50,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo2 = new THREE.Sprite(haloMat2);
    halo2.position.y = orbCenterY;
    halo2.scale.set(11.8, 11.8, 1);
    sanctuary.add(halo2);

    // Lower wide equatorial armillary rings (horizontal nutation <= 0.34 rad so they stay cleanly below Floor 3 soffit!)
    const armillaryRings = [];
    const ringSpecs = [
      { r: 2.32, tube: 0.058, mat: this.mats.brass, spin: 0.48, phase: 0.0, tilt: 0.32 },
      { r: 2.74, tube: 0.062, mat: this.mats.copper, spin: -0.36, phase: 1.4, tilt: 0.27 },
      { r: 3.16, tube: 0.054, mat: this.mats.brass, spin: 0.28, phase: 2.9, tilt: 0.23 },
      { r: 3.58, tube: 0.068, mat: this.mats.brass, spin: -0.20, phase: 4.3, tilt: 0.19 },
    ];
    ringSpecs.forEach((sp) => {
      const rg = new THREE.Group();
      rg.position.y = orbCenterY;
      const mesh = new THREE.Mesh(new THREE.TorusGeometry(sp.r, sp.tube, 10, 48), sp.mat);
      mesh.rotation.x = Math.PI * 0.5;
      rg.add(mesh);
      for (let k = 0; k < 4; k++) {
        const ang = (k / 4) * Math.PI * 2;
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), k % 2 === 0 ? this.mats.plasmaAmber : this.mats.brass);
        node.position.set(Math.cos(ang) * sp.r, 0, Math.sin(ang) * sp.r);
        rg.add(node);
      }
      sanctuary.add(rg);
      armillaryRings.push({ group: rg, spin: sp.spin, phase: sp.phase, tilt: sp.tilt });
    });

    // =======================================================================
    // TWO-STORY UPPER CONTAINMENT SPIRE & FLOOR-3 HARMONIC FOCUS CROWN
    // Pierces cleanly through the center of Floor 3's 319 Mezzanine Well!
    // =======================================================================
    const spireColH = vaultCrownY - orbCenterY;
    const plasmaSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, spireColH, 16), coreMat);
    plasmaSpire.position.y = orbCenterY + spireColH * 0.5;
    const magBottle = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.45, spireColH - 0.16, 20), innerShellMat);
    magBottle.position.y = orbCenterY + spireColH * 0.5;
    sanctuary.add(plasmaSpire, magBottle);

    // Upper Harmonic Focusing Sphere & 3 freely tumbling Upper Armillary Rings at Floor 3 eye height (y = 5.95m)
    const upperCore = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 18), coreMat);
    upperCore.position.y = upperFocusY;
    const upperLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), latticeMat);
    upperLattice.position.y = upperFocusY;
    const upperHalo = new THREE.Sprite(haloMat1);
    upperHalo.position.y = upperFocusY;
    upperHalo.scale.set(3.4, 3.4, 1);
    sanctuary.add(upperCore, upperLattice, upperHalo);

    const upperRings = [];
    for (const [idx, ur] of [[0, 0.51], [1, 0.56], [2, 0.61]]) {
      const urg = new THREE.Group();
      urg.position.y = upperFocusY;
      const uMesh = new THREE.Mesh(
        new THREE.TorusGeometry(ur, 0.024, 8, 32),
        idx === 1 ? this.mats.copper : this.mats.brass
      );
      urg.add(uMesh);
      urg.rotation.set(idx * 0.9, idx * 1.2, idx * 0.6);
      sanctuary.add(urg);
      upperRings.push({
        group: urg,
        speeds: [0.65 * (idx % 2 ? -1 : 1), 0.48 * (idx === 1 ? 1 : -1), 0.35],
      });
    }

    // Four vertical brass containment tension rods & copper induction coils rising to the Floor 3 vault rosette
    const upperStayH = vaultCrownY - 4.16;
    for (const sx of [-0.46, 0.46]) {
      for (const sz of [-0.46, 0.46]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, upperStayH, 8), this.mats.brass);
        rod.position.set(sx, 4.16 + upperStayH * 0.5, sz);
        sanctuary.add(rod);
      }
    }
    for (const coilY of [4.42, 4.95, 5.42, 6.48, 7.15, 7.85]) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.028, 8, 28), this.mats.copper);
      coil.rotation.x = Math.PI * 0.5;
      coil.position.y = coilY;
      sanctuary.add(coil);
    }
    const crownRosette = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.56, 0.14, 24), this.mats.brass);
    crownRosette.position.y = vaultCrownY;
    const crownHub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.18, 20), this.mats.mahogany);
    crownHub.position.y = vaultCrownY - 0.10;
    sanctuary.add(crownRosette, crownHub);

    const RELAY_SPECS = [
      { id: 'relay_phil', short: 'PHIL · D4', title: 'Philosophy Relay (D4 · Floor 1)' },
      { id: 'relay_stat', short: 'STAT · F#4', title: 'Statistics Relay (F#4 · Floor 1)' },
      { id: 'relay_eng', short: 'ENG · A4', title: 'Engineering Relay (A4 · Level A)' },
      { id: 'relay_hist', short: 'HIST · D5', title: 'Upper Archive Relay (D5 · Floor 2)' },
    ];

    // Standing-Wave Phase-Echo Sightline Apertures (Floor 2 main core + Floor 3 upper harmonic focus)
    // Lower bezel top = 2.12 + 1.40 + 0.036 = 3.556 m (60 cm safely below Floor 3's 4.16 m soffit!)
    const apertureTex = this._getOrb219ApertureTex();
    const apertureDiscMat = new THREE.MeshBasicMaterial({
      map: apertureTex,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const apertureBezelMat = new THREE.MeshStandardMaterial({
      color: '#d8ad56',
      metalness: 0.86,
      roughness: 0.24,
      emissive: '#3b2a0a',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0,
    });

    const lowerApertureGroup = new THREE.Group();
    lowerApertureGroup.name = 'orb219PhaseAperture';
    lowerApertureGroup.position.set(1.56, orbCenterY, 0);
    lowerApertureGroup.rotation.y = Math.PI * 0.5;
    lowerApertureGroup.visible = false;
    const lowerBezel = new THREE.Mesh(new THREE.TorusGeometry(1.40, 0.036, 10, 48), apertureBezelMat);
    const lowerDisc = new THREE.Mesh(new THREE.CircleGeometry(1.37, 48), apertureDiscMat);
    lowerDisc.position.z = 0.008;
    lowerApertureGroup.add(lowerBezel, lowerDisc);
    sanctuary.add(lowerApertureGroup);

    const upperApertureGroup = new THREE.Group();
    upperApertureGroup.name = 'orb319PhaseAperture';
    upperApertureGroup.position.set(0.41, upperFocusY, 0);
    upperApertureGroup.rotation.y = Math.PI * 0.5;
    upperApertureGroup.visible = false;
    const upperBezel = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.016, 8, 36), apertureBezelMat);
    const upperDisc = new THREE.Mesh(new THREE.CircleGeometry(0.325, 36), apertureDiscMat);
    upperDisc.position.z = 0.005;
    upperApertureGroup.add(upperBezel, upperDisc);
    sanctuary.add(upperApertureGroup);

    // Four Departmental Relay Induction Pylons — each responds individually to its departmental relay!
    const relayPylons = [];
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const px = Math.cos(ang) * 4.8;
      const pz = Math.sin(ang) * 4.8;

      const pylon = new THREE.Group();
      pylon.position.set(px, 0, pz);
      pylon.rotation.y = -ang + Math.PI / 2;

      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 3.0, 10), this.mats.darkIron);
      col.position.y = 1.5;
      pylon.add(col);
      for (let c = 0; c < 4; c++) {
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.32 - c * 0.03, 0.045, 8, 18), this.mats.copper);
        coil.rotation.x = Math.PI / 2;
        coil.position.y = 1.85 + c * 0.32;
        pylon.add(coil);
      }

      // Departmental brass nameplate mounted proud (18 mm) on inward-facing pylon collar
      const pCanv = document.createElement('canvas');
      pCanv.width = 192;
      pCanv.height = 64;
      const pCtx = pCanv.getContext('2d');
      if (pCtx) {
        pCtx.fillStyle = '#241a0d';
        pCtx.fillRect(0, 0, 192, 64);
        pCtx.strokeStyle = '#d4a84f';
        pCtx.lineWidth = 4;
        pCtx.strokeRect(3, 3, 186, 58);
        pCtx.fillStyle = '#fde68a';
        pCtx.font = 'bold 21px "Courier New", monospace';
        pCtx.textAlign = 'center';
        pCtx.fillText(RELAY_SPECS[k].short, 96, 40, 168);
      }
      const pTex = new THREE.CanvasTexture(pCanv);
      pTex.colorSpace = THREE.SRGBColorSpace;
      const plateMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.34, 0.115),
        new THREE.MeshStandardMaterial({
          map: pTex,
          roughness: 0.45,
          metalness: 0.55,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      plateMesh.position.set(-0.245, 1.42, 0);
      plateMesh.rotation.y = -Math.PI * 0.5;
      pylon.add(plateMesh);

      const emitterMat = new THREE.MeshBasicMaterial({ color: '#6b5335' });
      const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), emitterMat);
      emitter.position.y = 3.1;
      pylon.add(emitter);
      sanctuary.add(pylon);

      const pStart = new THREE.Vector3(px, 3.1, pz);
      const pEnd = new THREE.Vector3(0, orbCenterY, 0);
      const bLen = pStart.distanceTo(pEnd);
      const pylonBeamMat = new THREE.MeshBasicMaterial({
        color: initMode.inner,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
      });
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.065, bLen, 8), pylonBeamMat);
      beam.position.copy(pStart).add(pEnd).multiplyScalar(0.5);
      beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pEnd.clone().sub(pStart).normalize());
      sanctuary.add(beam);

      relayPylons.push({
        id: RELAY_SPECS[k].id,
        emitter,
        emitterMat,
        beamMat: pylonBeamMat,
      });
    }

    const moteCount = 260;
    const motePos = new Float32Array(moteCount * 3);
    const moteData = [];
    for (let i = 0; i < moteCount; i++) {
      const inSpire = i >= 140;
      const r = inSpire ? (0.14 + Math.random() * 0.40) : (2.0 + Math.random() * 3.8);
      const a = Math.random() * Math.PI * 2;
      const maxH = inSpire ? 8.35 : 3.95;
      const h = 0.4 + Math.random() * (maxH - 0.4);
      moteData.push({ r, a, h, maxH, speed: 0.24 + Math.random() * 0.52, rise: 0.20 + Math.random() * 0.42 });
      motePos[i * 3] = Math.cos(a) * r;
      motePos[i * 3 + 1] = h;
      motePos[i * 3 + 2] = Math.sin(a) * r;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: this.textures.orbGlowMap,
      color: '#ffefc2',
      size: 0.25,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    sanctuary.add(new THREE.Points(moteGeo, moteMat));

    const light1 = new THREE.PointLight(initMode.light1, isUpperFloor ? 7.5 : 10.5, 44, 1.3);
    light1.position.set(0, isUpperFloor ? upperFocusY : orbCenterY + 0.6, 0);
    sanctuary.add(light1);
    const light2 = new THREE.PointLight(initMode.light2, 6.2, 34, 1.35);
    light2.position.set(0, orbCenterY + 0.2, 0);
    sanctuary.add(light2);

    let currentInnerHex = initMode.inner;
    const applyMode = (m) => {
      currentInnerHex = m.inner;
      coreMat.color.set(m.core);
      innerShellMat.color.set(m.inner);
      latticeMat.color.set(m.outer);
      haloMat1.color.set(m.inner);
      haloMat2.color.set(m.outer);
      for (const rp of relayPylons) rp.beamMat.color.set(m.inner);
      light1.color.set(m.light1);
      light2.color.set(m.light2);
    };
    this._orb219Updaters.push(applyMode);

    const buildOrb219SightlineRecord = (game) => {
      const has321 = Boolean(game?.hasDiscovery?.('lt_321_l4_subgoal'));
      return {
        id: 'orb_219_standing_wave_sightline_record',
        from: 'Meridian Interferometer Ocular · Suite 219 / 319 Containment Axis',
        to: 'Station Harmonic Survey Log (Personal Observation Plate)',
        date: 'Orbit 41,208 · Four-Relay Phase Coincidence (D4 · F#4 · A4 · D5)',
        subject: 'EAST–WEST STANDING-WAVE CAUSTIC — Axis 219 ⇄ B50 ⇄ BH 161D (Δt = −18m 47s)',
        salutation: 'Optical Meridian Transit Survey Note (4/4 Departmental Relays Locked):',
        body: [
          '1. OBSERVED OPTICAL FIELD (03:46 ECHO): With Philosophy (D4), Statistics (F#4), Level A Engineering (A4), and Upper Archive History (D5) humming in unison, the four equatorial rings damp flat and hold a stationary 1420.405 MHz lens down the East–West spine into BH 161D.',
          '2. TIMELINE RECONCILIATION (03:38 → 03:46 → 04:00:02 → 04:02:08): In the resolved 03:46 frame, Warden Hornbostel-IX’s corridor-doorglass beam crosses empty leather cushions beside the steaming crimson mug—while five meters behind the sofa, the dark-green North Mall windowpane holds a phase-inverted reflection (Δφ = π) of a curled sleeper. That corroborates why both 03:38 and 03:46 room checks saw an empty couch before 04:00:02 umbilical collar severance triggered the 04:00:19 (−18m 47s) Doppler collapse and the sleeper’s 04:02:08 infrared reappearance.',
          has321
            ? '3. RIM TICKS & EASTERN BEARING: Etched along the lower caustic are grouped vernier ticks (2 · 3 · 5 · 7 · 11)—matching the prime-spaced IPL-V pointer cadence you recovered in Sky-Gallery 321. Past BH 161D’s window glass, a faint collimated ray continues outward toward a crosshaired coordinate at Saturn L4 (λ + 60.00°).'
            : '3. UNEXPLAINED RIM MARKINGS & EASTERN BEARING: Etched along the lower caustic are unfamiliar grouped vernier ticks (••  •••  •••••  •••••••  ••••••••••• — counts of 2, 3, 5, 7, 11). Past BH 161D’s window glass, a faint collimated ray continues outward toward an unlabeled crosshair at Saturn L4 (λ + 60.00°).',
        ],
        signoff: '— END OF MERIDIAN OCULAR SURVEY NOTE (AXIS LOCKED · 4 / 4 RELAYS) —',
        postscript: 'Permanently logged in your personal investigation record.',
        sourceTitle: 'Recorded at the Brass Meridian Sightline Ocular in Suite 219 / 319 with all four Departmental Harmonic Relays active.',
      };
    };

    const buildMeridianOcularStand = (pedH = 1.08) => {
      const st = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.10, 16), this.mats.mahogany);
      base.position.y = 0.05;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, pedH, 14), this.mats.brass);
      post.position.y = 0.10 + pedH * 0.5;
      const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 20, Math.PI), this.mats.brass);
      yoke.rotation.z = Math.PI;
      yoke.rotation.y = Math.PI * 0.5;
      yoke.position.y = 0.12 + pedH + 0.09;
      // Brass spyglass barrel aimed -X straight into the Suite 219 / 319 standing-wave aperture
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.46, 16), this.mats.copper);
      barrel.rotation.z = Math.PI * 0.5;
      barrel.position.set(-0.03, 0.12 + pedH + 0.09, 0);
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.058, 0.08, 16), this.mats.brass);
      hood.rotation.z = Math.PI * 0.5;
      hood.position.set(-0.26, 0.12 + pedH + 0.09, 0);
      const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.038, 0.07, 14), this.mats.brass);
      eyepiece.rotation.z = Math.PI * 0.5;
      eyepiece.position.set(0.22, 0.12 + pedH + 0.09, 0);
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), this.mats.plasmaCyan);
      lens.position.set(0.25, 0.12 + pedH + 0.09, 0);
      st.add(base, post, yoke, barrel, hood, eyepiece, lens);
      return st;
    };

    let ocularInteractItem = null;
    let defaultOcularObj = null;

    const inspectSightlineOcular = (sound, game) => {
      const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
      const lockedList = [];
      const missingList = [];
      for (const sp of RELAY_SPECS) {
        if (activeSet?.has?.(sp.id)) lockedList.push(`✓ ${sp.short}`);
        else missingList.push(`○ ${sp.title}`);
      }
      if (missingList.length > 0) {
        if (ocularInteractItem && defaultOcularObj) {
          ocularInteractItem.inspectObj = defaultOcularObj;
          ocularInteractItem.customInspect = {
            kicker: 'MERIDIAN INTERFEROMETER · SUITE 219 / 319',
            title: 'Standing-Wave Sightline Ocular (Unaligned)',
            operateLabel: 'Check Relay Lock [Space]',
          };
        }
        sound?.playClockTick?.();
        return `MERIDIAN SIGHTLINE OCULAR (${lockedList.length}/4 RELAYS ALIGNED) — Equatorial nutation still shears the 1420.405 MHz core image. Locked: ${lockedList.length ? lockedList.join(', ') : 'none'}. Unaligned: ${missingList.join(' · ')}.`;
      }

      // 4/4 Relays Locked: Frame the enlarged optical plate itself in Close-Up Inspection first so the traveler
      // recognizes BH 161D visually (and via plain-language observable details) BEFORE opening the survey note on [Space]!
      if (ocularInteractItem) {
        ocularInteractItem.inspectObj = isUpperFloor ? upperApertureGroup : lowerApertureGroup;
        ocularInteractItem.customInspect = {
          kicker: 'ENLARGED OPTICAL PLATE · AXIS 219 ⇄ B50 ⇄ 161D',
          title: 'Standing-Wave Phase-Echo Aperture (4/4 Relays Locked)',
          worldFy: y + (isUpperFloor ? upperFocusY : orbCenterY),
          pitch: -0.02,
          dist: isUpperFloor ? 0.78 : 2.35,
          operateLabel: 'Read Survey Note [Space]',
        };
      }
      const fresh = Boolean(game?.recordDiscovery?.('orb_219_aperture_witnessed'));
      const alreadyZoomed = Boolean(game?.inspectState?.active);
      if (game?.inspectState && !alreadyZoomed) {
        sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
        return `OBSERVED IN MERIDIAN LENS (4/4 RELAYS: D4 · F#4 · A4 · D5)${fresh ? ' [Discovery Logged]' : ''} — Through the circular brass reticle, a dark-green 3-bay window frames Saturn and an L4 (+60°) crosshair. An amber corridor flashlight beam from the right sweeps empty leather sofa cushions beside a steaming crimson mug, while cyan fringes in the dark windowpane behind the couch outline a curled sleeper’s reflection above grouped rim ticks (••  •••  •••••  •••••••  •••••••••••). Press [Space] to open the Meridian Survey Note.`;
      }
      sound?.playPageTurn?.() || sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
      game?.openLetterModal?.(buildOrb219SightlineRecord(game));
      return `STANDING-WAVE SIGHTLINE LOCKED (4/4 RELAYS: D4 · F#4 · A4 · D5)${fresh ? ' [Discovery Logged]' : ''} — Opened Meridian Ocular Survey Note.`;
    };

    let crystal = null;
    if (!isUpperFloor) {
      const consX = x + 4.3;
      const consZ = z;
      const cons = new THREE.Group();
      cons.position.set(4.3, 0, 0);
      const cPed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.88), this.mats.mahogany);
      cPed.position.y = 0.575;
      cons.add(cPed);
      const cTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.95), this.mats.brass);
      cTop.position.y = 1.18;
      cons.add(cTop);
      crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), this.mats.plasmaCyan);
      crystal.position.y = 1.52;
      cons.add(crystal);
      sanctuary.add(cons);

      interactables.push({
        x: consX,
        y: y + 1.3,
        z: consZ,
        radius: 2.6,
        label: 'Shift Orb Resonance',
        action: (sound) => {
          this._orb219ModeIdx = (this._orb219ModeIdx + 1) % modes.length;
          const m = modes[this._orb219ModeIdx];
          for (const fn of this._orb219Updaters) fn(m);
          sound.playLiftBell();
          return `219 Suite orb & upper 319 containment spire shifted to ${m.name}.`;
        },
      });

      // Brass Meridian Sightline Ocular alongside the East Dais Console (aimed -X into orb219PhaseAperture)
      const ocLocalX = 4.30;
      const ocLocalZ = 1.18;
      const ocularStand2 = buildMeridianOcularStand(1.12);
      ocularStand2.position.set(ocLocalX, 0, ocLocalZ);
      sanctuary.add(ocularStand2);

      defaultOcularObj = ocularStand2;
      ocularInteractItem = {
        x: x + ocLocalX,
        y: y + 1.34,
        z: z + ocLocalZ,
        radius: 2.3,
        isOrb219Ocular: true,
        inspectObj: ocularStand2,
        label: 'Peer Through Standing-Wave Sightline Ocular (219)',
        action: inspectSightlineOcular,
      };
      interactables.push(ocularInteractItem);
    } else {
      // Floor 3 Suite 319 East Overlook Pedestal right beside the brass balustrade!
      const overX = -109.72;
      const overZ = -2.69;
      const overY = this.building.getFloorY('3', overX);
      const overGroup = new THREE.Group();
      overGroup.position.set(overX - x, overY - y, overZ - z);
      const oPed = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.02, 0.62), this.mats.mahogany);
      oPed.position.y = 0.51;
      const oTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.68), this.mats.brass);
      oTop.position.y = 1.05;
      crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), this.mats.plasmaCyan);
      crystal.position.y = 1.32;
      overGroup.add(oPed, oTop, crystal);
      sanctuary.add(overGroup);

      interactables.push({
        x: overX,
        y: overY + 1.15,
        z: overZ,
        radius: 2.3,
        inspectObj: overGroup,
        label: 'Modulate Suite 219 Containment from 319 Overlook',
        action: (sound) => {
          this._orb219ModeIdx = (this._orb219ModeIdx + 1) % modes.length;
          const m = modes[this._orb219ModeIdx];
          for (const fn of this._orb219Updaters) fn(m);
          sound.playLiftBell();
          return `319 Upper Overlook Console — Suite 219 Orb & two-story containment spire shifted to ${m.name}.`;
        },
      });

      // Floor 3 Upper Meridian Sightline Ocular beside the 319 East Balustrade (aimed -X into orb319PhaseAperture)
      const overOcZ = -3.32;
      const ocularStand3 = buildMeridianOcularStand(1.02);
      ocularStand3.position.set(overX - x, overY - y, overOcZ - z);
      sanctuary.add(ocularStand3);

      defaultOcularObj = ocularStand3;
      ocularInteractItem = {
        x: overX,
        y: overY + 1.24,
        z: overOcZ,
        radius: 2.2,
        isOrb219Ocular: true,
        inspectObj: ocularStand3,
        label: 'Peer Through 319 Upper Meridian Sightline Ocular',
        action: inspectSightlineOcular,
      };
      interactables.push(ocularInteractItem);
    }

    const crystalBaseY = isUpperFloor ? 1.32 : 1.52;
    let apertureBlend = 0;
    const wrapAngle = (a) => {
      let r = a % (Math.PI * 2);
      if (r > Math.PI) r -= Math.PI * 2;
      if (r < -Math.PI) r += Math.PI * 2;
      return r;
    };

    animators.push((t, dt, boost) => {
      const activeSet = this.setpieces?.activeRelayIds;
      let lockedCount = 0;
      for (let k = 0; k < 4; k++) {
        const rp = relayPylons[k];
        const locked = Boolean(activeSet?.has?.(rp.id));
        if (locked) lockedCount++;
        rp.emitterMat.color.set(locked ? '#7bf2ff' : '#6b5335');
        rp.emitter.scale.setScalar(locked ? 1.14 + Math.sin(t * 4.2 + k) * 0.06 : 0.86);
        rp.beamMat.color.set(locked ? '#7bf2ff' : currentInnerHex);
        rp.beamMat.opacity = locked ? (0.76 + Math.sin(t * 3.6 + k) * 0.08) : 0.14;
      }
      const allFourLocked = lockedCount === 4;
      if (allFourLocked) {
        apertureBlend = dt >= 0.45 ? 1 : Math.min(1, apertureBlend + dt * 2.4);
      } else {
        apertureBlend = dt >= 0.45 ? 0 : Math.max(0, apertureBlend - dt * 3.0);
      }

      const hoverAmp = 0.08 * (1 - 0.72 * apertureBlend);
      const pulse = 1 + Math.sin(t * 1.9) * (0.045 * (1 - 0.55 * apertureBlend));
      const hoverY = orbCenterY + Math.sin(t * 1.0) * hoverAmp;
      const upperHoverY = upperFocusY + Math.cos(t * 1.3) * (0.09 * (1 - 0.72 * apertureBlend));

      orbCore.position.y = hoverY;
      orbCore.scale.setScalar(pulse);
      innerShell.position.y = hoverY;
      innerShell.scale.setScalar(1 + Math.cos(t * 1.6) * 0.06);
      innerShell.rotation.y = t * 0.32;

      lattice.position.y = hoverY;
      lattice.rotation.y = -t * 0.36 * (1 - 0.65 * apertureBlend);
      lattice.rotation.x = t * 0.18 * (1 - 0.65 * apertureBlend);

      halo1.position.y = hoverY;
      halo1.scale.set(8.6 * pulse, 8.6 * pulse, 1);
      halo2.position.y = hoverY;
      halo2.scale.set(11.8 * (1 + Math.cos(t * 1.2) * 0.07), 11.8 * (1 + Math.cos(t * 1.2) * 0.07), 1);

      upperCore.position.y = upperHoverY;
      upperCore.scale.setScalar(pulse);
      upperLattice.position.y = upperHoverY;
      upperLattice.rotation.y = t * 0.55 * (1 - 0.65 * apertureBlend);
      upperLattice.rotation.z = -t * 0.32 * (1 - 0.65 * apertureBlend);
      upperHalo.position.y = upperHoverY;

      lowerApertureGroup.position.y = hoverY;
      upperApertureGroup.position.y = upperHoverY;
      const showAp = apertureBlend > 0.02;
      lowerApertureGroup.visible = showAp;
      upperApertureGroup.visible = showAp;
      apertureDiscMat.opacity = 0.94 * apertureBlend;
      apertureBezelMat.opacity = apertureBlend;

      if (crystal) {
        crystal.rotation.y = t * 1.4;
        crystal.position.y = crystalBaseY + Math.sin(t * 2.2) * 0.04;
      }

      const ringDamp = dt >= 0.45 ? 1 : Math.min(1, dt * 4.5);
      armillaryRings.forEach((ar, idx) => {
        ar.group.position.y = hoverY;
        const ringLocked = Boolean(activeSet?.has?.(RELAY_SPECS[idx]?.id));
        if (ringLocked) {
          // Settle smoothly into a flat, stationary equatorial plane (safely well below Floor 3's 4.16m soffit!)
          ar.group.rotation.x = wrapAngle(ar.group.rotation.x) * (1 - ringDamp);
          ar.group.rotation.z = wrapAngle(ar.group.rotation.z) * (1 - ringDamp);
          ar.group.rotation.y = wrapAngle(ar.group.rotation.y) * (1 - ringDamp);
        } else {
          ar.group.rotation.y += dt * ar.spin * boost;
          ar.group.rotation.x = Math.sin(t * 0.45 + ar.phase) * ar.tilt;
          ar.group.rotation.z = Math.cos(t * 0.38 + ar.phase) * ar.tilt;
        }
      });
      upperRings.forEach((ur) => {
        ur.group.position.y = upperHoverY;
        if (allFourLocked) {
          // Align vertically perpendicular to the East-West sightline to frame orb319PhaseAperture!
          ur.group.rotation.x = wrapAngle(ur.group.rotation.x) * (1 - ringDamp);
          ur.group.rotation.z = wrapAngle(ur.group.rotation.z) * (1 - ringDamp);
          const dy = wrapAngle(Math.PI * 0.5 - ur.group.rotation.y);
          ur.group.rotation.y += dy * ringDamp;
        } else {
          ur.group.rotation.x += dt * ur.speeds[0] * boost;
          ur.group.rotation.y += dt * ur.speeds[1] * boost;
          ur.group.rotation.z += dt * ur.speeds[2] * boost;
        }
      });

      light1.intensity = (isUpperFloor ? 7.2 : 9.8) + apertureBlend * 1.6 + Math.sin(t * 2.3) * 1.2;
      light2.intensity = 5.8 + apertureBlend * 1.4 + Math.cos(t * 1.7) * 1.0;

      const posAttr = moteGeo.attributes.position;
      for (let i = 0; i < moteCount; i++) {
        const md = moteData[i];
        md.a += dt * md.speed * boost;
        md.h += dt * md.rise;
        if (md.h > md.maxH) md.h = 0.4;
        posAttr.setXYZ(i, Math.cos(md.a) * md.r, md.h, Math.sin(md.a) * md.r);
      }
      posAttr.needsUpdate = true;
    });
  }

  // =========================================================================
  // ABANDONED RIEMANN ZETA SCULPTURE
  // A brass tube tracing (Re ζ(½+it), Im ζ(½+it), t) for 0 ≤ t ≤ 38, toppled
  // off its limestone plinth. Glowing beads mark the first non-trivial zeros
  // where the curve passes through the origin.
  // =========================================================================
  _buildZetaSculpture(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const scaleXY = 0.42;   // |ζ| ≤ ~3 → ±1.3 m radius
    const scaleT = 0.11;    // 38 units of t → ~4.2 m long
    const tMax = 38;
    const pts = [];
    for (let i = 0; i <= 600; i++) {
      const t = (i / 600) * tMax;
      const [re, im] = zetaCritical(t);
      // Curve axis (t) runs along local +X; the complex plane is the local YZ plane.
      pts.push(new THREE.Vector3(t * scaleT, re * scaleXY, im * scaleXY));
    }
    const curve = new THREE.CatmullRomCurve3(pts);

    // The sculpture lies on its side: rotate so the complex plane's "up" tilts toward the floor.
    const body = new THREE.Group();
    body.rotation.x = 1.15;          // fallen over sideways
    body.rotation.z = -0.04;
    body.position.set(-2.1, 0.71, 0); // outer loop tangent on the terrazzo floor (y >= 0.001)
    g.add(body);

    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 900, 0.035, 8, false), this.mats.brass);
    body.add(tube);
    // Central spine (the critical-line axis) as a darker iron rod, snapped at one end
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, tMax * scaleT * 0.86, 8), this.mats.darkIron);
    spine.rotation.z = Math.PI / 2;
    spine.position.x = tMax * scaleT * 0.43;
    body.add(spine);

    // The six non-trivial zeros with 0 < t < 38
    const zeros = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178];
    const beads = [];
    zeros.forEach((tz) => {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), this.mats.plasmaCyan);
      bead.position.set(tz * scaleT, 0, 0);
      body.add(bead);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 20), this.mats.brass);
      ring.rotation.y = Math.PI / 2;
      ring.position.copy(bead.position);
      body.add(ring);
      beads.push(bead);
    });
    // Pole at s = 1 is off the critical line; mark ζ(½) = −1.46 start with a copper cap
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), this.mats.copper);
    cap.position.copy(pts[0]);
    body.add(cap);

    // Toppled carved limestone plinth (stepped base, paneled shaft, brass collar & chipped stone)
    const plinthGrp = new THREE.Group();
    plinthGrp.position.set(-2.55, 0.44, -0.35);
    plinthGrp.rotation.set(0.0, 0.3, Math.PI * 0.5 - 0.08);
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.86), this.mats.limestone);
    pBase.position.y = -0.34;
    plinthGrp.add(pBase);
    const pShaft = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.68), this.mats.limestone);
    plinthGrp.add(pShaft);
    const pCollar = new THREE.Mesh(new THREE.BoxGeometry(0.73, 0.05, 0.73), this.mats.brass);
    pCollar.position.y = 0.27;
    plinthGrp.add(pCollar);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 0.82), this.mats.limestone);
    pCap.position.y = 0.34;
    plinthGrp.add(pCap);
    g.add(plinthGrp);
    const chip = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), this.mats.limestone);
    chip.position.set(-1.9, 0.06, 0.55);
    g.add(chip);
    const chip2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07, 0), this.mats.limestone);
    chip2.position.set(-1.6, 0.04, 0.82);
    chip2.rotation.set(0.4, 0.9, 0.2);
    g.add(chip2);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.2),
      new THREE.MeshBasicMaterial({ map: makePlaqueTexture('ζ(½ + it)', 'Dietrich Mathematics Atrium') })
    );
    plaque.rotation.x = -Math.PI / 2;
    plaque.rotation.z = 0.5;
    plaque.position.set(-1.5, 0.012, -0.95);
    g.add(plaque);

    // Station Visitor Logbook tucked into the eastern brass coils of ζ(½ + it)
    const lbLocalX = 0.92;
    const lbLocalZ = 0.36;
    const logGrp = new THREE.Group();
    logGrp.position.set(lbLocalX, 0.0, lbLocalZ);
    logGrp.rotation.y = 0.42;

    // Angled brass book-cradle wedged snugly beneath the fallen critical-line loop
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.24), this.mats.mahogany);
    wedge.position.set(0, 0.045, -0.02);
    wedge.rotation.x = 0.22;
    logGrp.add(wedge);

    const brassLip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.022, 0.024), this.mats.brass);
    brassLip.position.set(0, 0.048, 0.115);
    logGrp.add(brassLip);

    // Quarto cordovan-leather Station Logbook + cream laid-paper block + brass corners
    const bookTilt = new THREE.Group();
    bookTilt.position.set(0, 0.095, 0.0);
    bookTilt.rotation.x = 0.28;
    bookTilt.rotation.z = -0.04;
    logGrp.add(bookTilt);

    const coverBack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.014, 0.25), this.mats.bookRed);
    coverBack.position.y = -0.024;
    const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(0.322, 0.042, 0.236), this.mats.parchment);
    pageBlock.position.set(0.004, 0.004, 0);
    const bookSpine = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.068, 0.252), this.mats.bookRed);
    bookSpine.position.set(-0.162, 0.004, 0);
    const coverTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.25), this.mats.bookRed);
    coverTop.position.set(0, 0.031, 0);
    bookTilt.add(coverBack, pageBlock, bookSpine, coverTop);

    // Embossed brass cover medallion ("STATION LOGBOOK") + corner bosses
    const coverPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.075),
      new THREE.MeshBasicMaterial({
        map: makePlaqueTexture('STATION LOGBOOK', 'Travelers & Watchers'),
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    coverPlate.rotation.x = -Math.PI * 0.5;
    coverPlate.position.set(0.01, 0.039, -0.01);
    bookTilt.add(coverPlate);

    for (const [cx, cz] of [[0.152, 0.108], [0.152, -0.108], [-0.152, 0.108], [-0.152, -0.108]]) {
      const boss = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.034), this.mats.brass);
      boss.position.set(cx, 0.032, cz);
      bookTilt.add(boss);
    }

    // Silk bookmark ribbon + brass fountain pen resting across the cover
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.004, 0.16), this.mats.plasmaRuby);
    ribbon.position.set(0.05, 0.016, 0.155);
    ribbon.rotation.x = 0.32;
    bookTilt.add(ribbon);

    const penGrp = new THREE.Group();
    penGrp.position.set(0.04, 0.046, 0.045);
    penGrp.rotation.y = -0.52;
    const penBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0055, 0.165, 8), this.mats.brass);
    penBarrel.rotation.z = Math.PI * 0.5;
    const penNib = new THREE.Mesh(new THREE.ConeGeometry(0.0055, 0.022, 6), this.mats.mercury);
    penNib.rotation.z = -Math.PI * 0.5;
    penNib.position.x = 0.092;
    penGrp.add(penBarrel, penNib);
    bookTilt.add(penGrp);

    const logGlow = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), this.mats.plasmaAmber);
    logGlow.position.set(-0.11, 0.052, 0.085);
    bookTilt.add(logGlow);
    g.add(logGrp);

    let pulse = 1;
    animators.push((t) => {
      beads.forEach((b, i) => b.scale.setScalar(0.8 + 0.3 * Math.max(0, Math.sin(t * 1.6 * pulse - i * 0.9))));
      logGlow.scale.setScalar(0.82 + 0.24 * Math.sin(t * 2.4));
    });

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const sculpWorldX = x + (-1.25) * cosY + (-0.15) * sinY;
    const sculpWorldZ = z - (-1.25) * sinY + (-0.15) * cosY;
    const logWorldX = x + lbLocalX * cosY + lbLocalZ * sinY;
    const logWorldZ = z - lbLocalX * sinY + lbLocalZ * cosY;

    interactables.push({
      x: sculpWorldX, y: y + 0.75, z: sculpWorldZ, radius: 2.65,
      inspectObj: g,
      label: 'Examine Toppled Zeta Sculpture',
      action: (sound) => {
        pulse = pulse === 1 ? 3 : 1;
        sound.playTuningFork(311);
        return 'ζ(½ + it), 0 ≤ t ≤ 38, in brass — knocked off its plinth during the evacuation. Six beads glow at the zeros; a leather Station Logbook is tucked into the eastern coils.';
      },
    });
    interactables.push({
      x: logWorldX, y: y + 0.26, z: logWorldZ, radius: 2.65,
      inspectObj: logGrp,
      label: 'Open Station Logbook (Tucked in ζ Sculpture)',
      action: (sound, game) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        if (game && game.openLogbookModal) {
          game.openLogbookModal();
        }
        return '';
      },
    });
    group.add(g);
  }

  // =========================================================================
  // ADDITIONAL ARCHIVAL & HALLWAY CURIOSITIES (7 NEW SCATTERED OBJECT TYPES)
  // =========================================================================

  // A. 20-Drawer Oak Library Card-Catalog Cabinet with pulled drawers & spilled index cards
  _buildCardCatalogCabinet(x, y, z, yaw, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Turned corner legs + solid oak cabinet chest
    for (const lx of [-0.46, 0.46]) {
      for (const lz of [-0.20, 0.20]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.42, 8), this.mats.mahogany);
        leg.position.set(lx, 0.21, lz);
        g.add(leg);
      }
    }
    const chest = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.88, 0.50), this.mats.oak);
    chest.position.set(0, 0.86, 0);
    g.add(chest);
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.045, 0.55), this.mats.mahogany);
    topCap.position.set(0, 1.32, 0);
    g.add(topCap);

    // 4 rows x 5 columns of index drawers, two pulled open mid-search!
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        const pulled = (r === 2 && c === 1) ? 0.20 : ((r === 1 && c === 3) ? 0.12 : 0.0);
        const dx = -0.38 + c * 0.19;
        const dy = 0.52 + r * 0.19;
        const face = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.155, 0.04 + pulled), this.mats.mahogany);
        face.position.set(dx, dy, 0.25 + pulled * 0.5);
        g.add(face);
        const pull = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.042, 0.018), this.mats.brass);
        pull.position.set(dx, dy, 0.275 + pulled);
        g.add(pull);
        if (pulled > 0.05) {
          const cards = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.09, pulled), this.mats.parchment);
          cards.position.set(dx, dy + 0.03, 0.25 + pulled * 0.45);
          g.add(cards);
        }
      }
    }

    // Open wooden sorting tray on top + spilled index cards on floor
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.34), this.mats.mahogany);
    tray.position.set(-0.24, 1.38, 0.02);
    tray.rotation.y = 0.24;
    g.add(tray);
    const trayCards = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.26), this.mats.parchment);
    trayCards.position.set(-0.24, 1.41, 0.02);
    trayCards.rotation.y = 0.24;
    g.add(trayCards);

    for (let i = 0; i < 6; i++) {
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.08), this.mats.parchment);
      card.rotation.x = -Math.PI / 2;
      card.rotation.z = rand() * Math.PI * 2;
      card.position.set(-0.35 + rand() * 0.75, 0.013 + i * 0.0015, 0.32 + rand() * 0.34);
      g.add(card);
    }

    interactables.push({
      x, y: y + 1.1, z, radius: 2.4,
      label: 'Search Library Card Catalog',
      action: (sound) => {
        sound.playPageTurn();
        return 'Drawer "RIE–RIV": cross-references to Riemann’s 1859 memoir have been pulled and penciled "moved to Suite 219".';
      },
    });
    group.add(g);
  }

  // B. Wheeled Departmental Tea & Espresso Samovar Trolley
  _buildTeaSamovarCart(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Brass caster wheels, tubular uprights & two walnut serving tiers
    for (const sx of [-0.38, 0.38]) {
      for (const sz of [-0.21, 0.21]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 6, 12), this.mats.brass);
        wheel.rotation.y = Math.PI / 2;
        wheel.position.set(sx, 0.065, sz);
        g.add(wheel);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.76, 8), this.mats.brass);
        post.position.set(sx, 0.44, sz);
        g.add(post);
      }
    }
    for (const sy of [0.22, 0.78]) {
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.04, 0.50), this.mats.mahogany);
      tray.position.y = sy;
      g.add(tray);
    }
    const pushBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.50, 8), this.mats.brass);
    pushBar.rotation.x = Math.PI / 2;
    pushBar.position.set(-0.46, 0.84, 0);
    g.add(pushBar);

    // Gleaming copper samovar urn with ruby heater ring, side handles, chimney & brass spigot
    const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.08, 12), this.mats.darkIron);
    burner.position.set(-0.14, 0.84, 0);
    g.add(burner);
    const ember = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.04, 10), this.mats.plasmaRuby);
    ember.position.set(-0.14, 0.89, 0);
    g.add(ember);
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.40, 14), this.mats.copper);
    urn.position.set(-0.14, 1.11, 0);
    g.add(urn);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.brass);
    dome.position.set(-0.14, 1.31, 0);
    g.add(dome);
    const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), this.mats.porcelain);
    teapot.position.set(-0.14, 1.48, 0);
    g.add(teapot);
    const spigot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.10, 6), this.mats.brass);
    spigot.rotation.x = Math.PI / 2;
    spigot.position.set(-0.14, 0.98, 0.16);
    g.add(spigot);

    // Porcelain teacups & biscuit tin on top tray
    for (const [cx, cz] of [[0.18, 0.08], [0.28, -0.10], [0.10, -0.13]]) {
      const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.014, 10), this.mats.porcelain);
      saucer.position.set(cx, 0.81, cz);
      g.add(saucer);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.034, 0.065, 10), this.mats.porcelain);
      cup.position.set(cx, 0.845, cz);
      g.add(cup);
    }
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 12), this.mats.suitAccent);
    tin.position.set(0.24, 0.29, 0.04);
    g.add(tin);

    let warm = 1;
    animators.push((t) => {
      ember.scale.setScalar(0.92 + 0.12 * Math.sin(t * 3.8 * warm + z));
    });

    interactables.push({
      x, y: y + 1.1, z, radius: 2.3,
      label: 'Check Departmental Samovar Cart',
      action: (sound) => {
        warm = warm === 1 ? 2.4 : 1;
        sound.playSteamHiss(0.07);
        return 'The copper samovar is still warm—someone brewed Earl Grey just before the evacuation bell.';
      },
    });
    group.add(g);
  }

  // C. Cast-Iron & Mahogany Coat & Umbrella Hall Stand
  _buildCoatUmbrellaRack(x, y, z, yaw, group) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Weighted cast-iron base, brass drip pan & turned mahogany column
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.06, 12), this.mats.darkIron);
    base.position.y = 0.03;
    g.add(base);
    const dripRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 18), this.mats.brass);
    dripRing.rotation.x = Math.PI / 2;
    dripRing.position.y = 0.46;
    g.add(dripRing);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 1.84, 10), this.mats.mahogany);
    pole.position.y = 0.94;
    g.add(pole);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), this.mats.brass);
    finial.position.y = 1.89;
    g.add(finial);

    // 4 curved brass coat hooks around the crown
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.4;
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 6, 12, Math.PI * 1.15), this.mats.brass);
      hook.position.set(Math.cos(a) * 0.11, 1.70, Math.sin(a) * 0.11);
      hook.rotation.y = -a;
      g.add(hook);
    }

    // Forgotten scholar's canvas coat draped from one hook + tilted felt hat atop finial
    const coat = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.92, 10), this.mats.suitCanvas);
    coat.position.set(0.13, 1.22, 0.06);
    coat.rotation.z = -0.10;
    g.add(coat);
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.05), this.mats.suitAccent);
    scarf.position.set(0.17, 1.34, 0.14);
    scarf.rotation.z = 0.08;
    g.add(scarf);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.018, 14), this.mats.darkIron);
    brim.position.set(-0.08, 1.82, -0.05);
    brim.rotation.z = 0.34;
    g.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.11, 12), this.mats.darkIron);
    crown.position.set(-0.10, 1.87, -0.05);
    crown.rotation.z = 0.34;
    g.add(crown);

    // Two rolled umbrellas leaning inside the brass drip ring
    for (const [ux, uz, tiltZ, col] of [[-0.14, 0.10, -0.12, this.mats.bookBlue], [-0.08, -0.14, 0.10, this.mats.bookRed]]) {
      const umb = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.78, 8), col);
      umb.position.set(ux, 0.44, uz);
      umb.rotation.x = Math.PI;
      umb.rotation.z = tiltZ;
      g.add(umb);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 6, 10, Math.PI), this.mats.brass);
      handle.position.set(ux - tiltZ * 0.35, 0.86, uz);
      g.add(handle);
    }
    group.add(g);
  }

  // D. Wheeled Double-Sided Revolving Slate Chalkboard
  _buildRollingChalkboard(x, y, z, yaw, variant, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Wheeled oak base runners, upright trunnion posts & chalk tray
    for (const sx of [-0.66, 0.66]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.56), this.mats.oak);
      foot.position.set(sx, 0.06, 0);
      g.add(foot);
      for (const sz of [-0.22, 0.22]) {
        const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 8), this.mats.brass);
        caster.rotation.z = Math.PI / 2;
        caster.position.set(sx, 0.032, sz);
        g.add(caster);
      }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.075, 1.74, 0.075), this.mats.oak);
      post.position.set(sx, 0.94, 0);
      g.add(post);
    }
    const tray = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.045, 0.14), this.mats.mahogany);
    tray.position.set(0, 0.72, 0);
    g.add(tray);
    const eraser = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.055), this.mats.darkIron);
    eraser.position.set(0.32, 0.76, 0.03);
    g.add(eraser);
    const chalk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 6), this.mats.porcelain);
    chalk.rotation.z = Math.PI / 2;
    chalk.position.set(-0.22, 0.75, 0.03);
    g.add(chalk);

    // Revolving double-sided slate board pivoted at y = 1.38m
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.38, 0);
    g.add(pivot);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.92, 0.05), this.mats.mahogany);
    pivot.add(frame);
    const cMats = this.setpieces.chalkMats;
    const frontSlate = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.82), cMats[variant % cMats.length]);
    frontSlate.position.z = 0.028;
    pivot.add(frontSlate);
    const backSlate = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.82), cMats[(variant + 1) % cMats.length]);
    backSlate.position.z = -0.028;
    backSlate.rotation.y = Math.PI;
    pivot.add(backSlate);

    // Spilled colored chalk sticks, chalk-dust smudge & tipped chalk box beneath the rolling frame!
    const rcSeed = Math.floor(Math.abs(x * 59 + z * 113)) + variant * 23 + 3;
    this.setpieces.addSpilledChalkCluster(g, 0.20, 0, 0.24, rcSeed, {
      spread: 0.28,
      count: 12,
      withBox: true,
      withEraser: false,
    });

    let targetRotX = 0.06;
    let curRotX = 0.06;
    animators.push((t, dt) => {
      curRotX += (targetRotX - curRotX) * Math.min(1, dt * 6.5);
      pivot.rotation.x = curRotX;
    });

    interactables.push({
      x, y: y + 1.35, z, radius: 2.5,
      label: 'Flip Revolving Slate Chalkboard',
      action: (sound) => {
        targetRotX += Math.PI;
        sound.playLeverClunk();
        return 'Revolved the double-sided seminar slate to reveal notes on the reverse.';
      },
    });
    group.add(g);
  }

  // E. Glass Botanical Terrarium Wardian Case (Living Pittsburgh Specimens)
  _buildBotanicalWardianCase(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Mahogany stand & soil tray
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.78, 0.56), this.mats.mahogany);
    stand.position.y = 0.39;
    g.add(stand);
    const soilBed = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.62), this.mats.brass);
    soilBed.position.y = 0.84;
    g.add(soilBed);

    // Brass-mullioned glass Wardian conservatory box + pitched glass roof
    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.56, 0.54), this.mats.glassTube);
    glassBox.position.y = 1.19;
    g.add(glassBox);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.94, 4, 1, false, Math.PI * 0.25), this.mats.glassTube);
    roof.rotation.z = Math.PI / 2;
    roof.scale.set(0.68, 1.0, 1.0);
    roof.position.y = 1.56;
    g.add(roof);
    for (const sx of [-0.47, 0.47]) {
      for (const sz of [-0.27, 0.27]) {
        const stile = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.03), this.mats.brass);
        stile.position.set(sx, 1.19, sz);
        g.add(stile);
      }
    }

    // Lush fern fronds & warm grow-filament inside the terrarium!
    const ferns = new THREE.Group();
    ferns.position.set(0, 0.92, 0);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.40, 5), this.mats.botanicalGreen);
      frond.position.set(Math.cos(a) * 0.15, 0.16, Math.sin(a) * 0.11);
      frond.rotation.z = -Math.cos(a) * 0.48;
      frond.rotation.x = Math.sin(a) * 0.42;
      ferns.add(frond);
    }
    g.add(ferns);

    const growBulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this.mats.plasmaAmber);
    growBulb.position.set(0, 1.48, 0);
    g.add(growBulb);

    let mist = 1;
    animators.push((t) => {
      ferns.rotation.y = Math.sin(t * 0.9 * mist + x) * 0.05;
      growBulb.scale.setScalar(0.92 + 0.10 * Math.sin(t * 2.6 * mist));
    });

    interactables.push({
      x, y: y + 1.2, z, radius: 2.4,
      label: 'Mist Botanical Wardian Case',
      action: (sound) => {
        mist = mist === 1 ? 2.6 : 1;
        sound.playSteamHiss(0.06);
        return 'Warm condensation pearls on the glass—Schenley Park ferns preserved for the Miami Gaiasphere.';
      },
    });
    group.add(g);
  }

  // F. Rotating Paper-Drum Hull Seismograph & Resonance Stylus
  _buildHullSeismograph(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.82, 0.58), this.mats.oak);
    table.position.y = 0.41;
    g.add(table);
    const bedplate = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.46), this.mats.darkIron);
    bedplate.position.y = 0.85;
    g.add(bedplate);

    // Rotating parchment-wrapped brass seismograph drum
    const drum = new THREE.Group();
    drum.position.set(-0.16, 1.08, 0);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.42, 16), this.mats.parchment);
    cyl.rotation.z = Math.PI / 2;
    drum.add(cyl);
    for (const dx of [-0.21, 0.21]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 16), this.mats.brass);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = dx;
      drum.add(cap);
    }
    g.add(drum);

    // Suspended brass inertial mass & oscillating stylus arm
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.56, 8), this.mats.brass);
    tower.position.set(0.28, 1.14, -0.06);
    g.add(tower);
    const mass = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), this.mats.copper);
    mass.position.set(0.16, 1.18, 0.04);
    g.add(mass);

    const stylusPivot = new THREE.Group();
    stylusPivot.position.set(0.26, 1.24, -0.04);
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.012, 0.44, 6), this.mats.brass);
    needle.rotation.z = Math.PI / 2;
    needle.position.set(-0.22, 0, 0.04);
    stylusPivot.add(needle);
    g.add(stylusPivot);

    let gain = 1;
    animators.push((t, dt, boost) => {
      drum.rotation.x += dt * 0.75 * gain * boost;
      stylusPivot.rotation.y = Math.sin(t * 9.5 * gain + z) * 0.11 * gain;
    });

    interactables.push({
      x, y: y + 1.15, z, radius: 2.4,
      label: 'Inspect Hull Seismograph Drum',
      action: (sound) => {
        gain = gain === 1 ? 2.4 : 1;
        sound.playClockTick();
        return 'The ink stylus scratches periodic harmonic bursts radiating from the second-floor rotunda.';
      },
    });
    group.add(g);
  }

  // G. IBM 083 13-Pocket High-Speed Electro-Mechanical Punched-Card Sorter
  _buildPunchedCardSorter(x, y, z, yaw, group, animators, interactables, rand = () => 0.5) {
    if (!this._sorterRailMats) {
      this._sorterRailMats = [0, 1, 2, 3].map(
        (m) => new THREE.MeshStandardMaterial({ map: makeCardSorterRailTexture(m), roughness: 0.38, metalness: 0.35 })
      );
    }

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Twin Pedestal Cast-Iron Stand + Horizontal 13-Pocket Sorting Table!
    for (const lx of [-0.46, 0.44]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.46), this.mats.darkIron);
      leg.position.set(lx, 0.39, 0);
      g.add(leg);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.52), this.mats.brass);
      foot.position.set(lx, 0.02, 0);
      g.add(foot);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 0.34), this.mats.darkIron);
    crossBeam.position.set(-0.01, 0.58, 0);
    g.add(crossBeam);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.10, 0.54), this.mats.darkIron);
    bed.position.set(0, 0.82, 0);
    g.add(bed);
    const brassDeck = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.024, 0.56), this.mats.brass);
    brassDeck.position.set(0, 0.875, 0);
    g.add(brassDeck);

    // Front 13-Pocket Legend Fascia + 5-Digit Veeder-Root Counter!
    const railFace = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 0.12), this._sorterRailMats[0]);
    railFace.position.set(0, 0.82, 0.272);
    g.add(railFace);

    // 2. 13 Authentic Radial/Vertical Sorting Pockets (R, 12, 11, 0, 1..9 from left -0.52 to right +0.26)
    const pocketStacks = [];
    for (let b = 0; b <= 13; b++) {
      const bx = -0.54 + b * 0.064;
      const divider = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.22, 0.30), this.mats.brass);
      divider.position.set(bx, 0.99, -0.01);
      g.add(divider);
      if (b < 13) {
        const cardMat = b === 0 ? this.mats.terracotta : this.mats.parchment;
        const stack = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.16, 0.24), cardMat);
        const initScale = 0.22 + ((b * 29) % 5) * 0.12;
        stack.scale.y = initScale;
        stack.position.set(bx + 0.032, 0.888 + (0.16 * initScale) * 0.5, -0.01);
        g.add(stack);
        pocketStacks.push({ mesh: stack, x: bx + 0.032, curScale: initScale, targetScale: initScale });
      }
    }

    // Upper Chute-Blade Transport Track, 5 Spinning Brass Feed Rollers & Clear Hinged Inspection Cover!
    const rollers = [];
    for (let r = 0; r < 5; r++) {
      const rx = -0.44 + r * 0.18;
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 12), this.mats.brass);
      roller.rotation.x = Math.PI * 0.5;
      roller.position.set(rx, 1.135, -0.01);
      g.add(roller);
      rollers.push(roller);
    }
    const chuteCover = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.045, 0.32), this.mats.glassTube);
    chuteCover.position.set(-0.12, 1.168, -0.01);
    g.add(chuteCover);

    // 3 Live Flying 80-Column Manila Punched Cards streaking down the chute blades into target pockets!
    const flyingCards = [];
    for (let fc = 0; fc < 3; fc++) {
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.004, 0.21),
        this.antiquities && this.antiquities.ibm029CardMats
          ? this.antiquities.ibm029CardMats[fc % this.antiquities.ibm029CardMats.length]
          : this.mats.parchment
      );
      card.position.set(0.32 - fc * 0.26, 1.148, -0.01);
      g.add(card);
      flyingCards.push({ mesh: card, phase: fc / 3 });
    }

    // 3. Right-End Feed Hopper (+X), Chromed Card Weight, Sliding Column-Brush Carriage & Handwheel!
    const hopper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.26, 0.32), this.mats.copper);
    hopper.position.set(0.47, 1.01, -0.01);
    g.add(hopper);
    const hopperDeck = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.24), this.mats.parchment);
    hopperDeck.position.set(0.47, 1.04, -0.01);
    g.add(hopperDeck);
    const cardWeight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.23), this.mats.mercury);
    cardWeight.position.set(0.47, 1.132, -0.01);
    g.add(cardWeight);

    // Commutator Sensing Brush Carriage (`brushGrp`) + Right Column-Selection Handwheel (`colWheel`)
    const brushGrp = new THREE.Group();
    brushGrp.position.set(0.33, 1.16, 0.02);
    const brushBlock = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.055, 0.065), this.mats.copper);
    brushGrp.add(brushBlock);
    const sparkLamp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), this.mats.plasmaCyan);
    sparkLamp.position.y = 0.036;
    brushGrp.add(sparkLamp);
    g.add(brushGrp);

    const colWheel = new THREE.Mesh(this.geos.gearSmall, this.mats.brass);
    colWheel.rotation.y = Math.PI * 0.5;
    colWheel.position.set(0.60, 1.05, 0.08);
    g.add(colWheel);

    // Operator START / STOP pushbutton box on right front corner
    const ctrlBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.10), this.mats.darkIron);
    ctrlBox.position.set(0.48, 0.91, 0.21);
    g.add(ctrlBox);
    const startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 10), this.mats.botanicalGreen);
    startBtn.position.set(0.45, 0.948, 0.22);
    g.add(startBtn);
    const stopBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.018, 10), this.mats.plasmaRuby);
    stopBtn.position.set(0.51, 0.948, 0.22);
    g.add(stopBtn);

    // Spilled punched cards on floor in front
    for (let i = 0; i < 6; i++) {
      const pc = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.08), this.mats.parchment);
      pc.rotation.x = -Math.PI / 2;
      pc.rotation.z = rand() * Math.PI * 2;
      pc.position.set(-0.4 + rand() * 0.85, 0.013 + i * 0.0015, 0.32 + rand() * 0.32);
      g.add(pc);
    }

    const sortModes = [
      {
        speed: 8.5,
        brushZ: 0.08,
        // Uniform radix distribution across numeric pockets 0..9 (indices 3..12)
        heights: [0.12, 0.14, 0.14, 0.58, 0.62, 0.55, 0.64, 0.60, 0.57, 0.63, 0.59, 0.61, 0.65],
        msg: 'IBM 083 Card Sorter [Col 80 Least-Significant Radix Pass · 650 cards/min]: Sensing brush locks onto Column 80 — re-sequencing 1,840 dropped FORTRAN IV cards across pockets `0–9`!',
      },
      {
        speed: 10.2,
        brushZ: -0.02,
        // Classic Gaussian bell curve peaking in central pockets 4 & 5!
        heights: [0.10, 0.12, 0.12, 0.18, 0.30, 0.52, 0.82, 1.00, 0.96, 0.74, 0.46, 0.26, 0.16],
        msg: 'IBM 083 Card Sorter [Col 44 GSIA Econometrics Census]: 4,219 punched survey cards cascade into a crisp Gaussian bell curve peaking in Pockets `4` and `5`!',
      },
      {
        speed: 9.4,
        brushZ: -0.09,
        // Alphabetic Zone Split into 12 (A-I), 11 (J-R), 0 (S-Z), plus R (Reject)!
        heights: [0.34, 0.95, 0.88, 0.78, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14, 0.14],
        msg: 'IBM 083 Card Sorter [Col 01 Alphabetic Zone Sort]: Zone-suppression switches split faculty roster cards cleanly into Pockets `12` (`A–I`), `11` (`J–R`), `0` (`S–Z`), and `R` (`Reject`)!',
      },
      {
        speed: 0.0,
        brushZ: 0.02,
        heights: [0.14, 0.16, 0.16, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18, 0.18],
        msg: 'IBM 083 Card Sorter [STOP / JOG DECK]: Transport rollers coast to standby, sorted pockets cleared to the joggle plate, and Veeder-Root counter zeroed to `00000`.',
      },
    ];

    let modeIdx = 3; // start calm; first press launches Col 80 650-cpm sort!
    let burstTimer = 0;

    animators.push((t, dt = 0.016, boost = 1) => {
      const m = sortModes[modeIdx];
      if (burstTimer > 0) burstTimer = Math.max(0, burstTimer - dt);
      const runRate = (m.speed > 0 ? (burstTimer > 0 ? m.speed * 1.25 : m.speed * 0.55) : 0) * boost;

      // Spin all 5 brass transport rollers + column wheel during brush slide
      for (const rl of rollers) {
        rl.rotation.z += dt * runRate * 2.2;
      }
      const prevBZ = brushGrp.position.z;
      brushGrp.position.z += (m.brushZ - brushGrp.position.z) * Math.min(1, dt * 8.0);
      colWheel.rotation.x += (brushGrp.position.z - prevBZ) * 24.0;

      // Animate 13 spring-mounted pocket card stacks into the active statistical distribution!
      for (const ps of pocketStacks) {
        ps.curScale += (ps.targetScale - ps.curScale) * Math.min(1, dt * 5.5);
        ps.mesh.scale.y = ps.curScale;
        ps.mesh.position.y = 0.888 + (0.16 * ps.curScale) * 0.5;
      }

      // Streak 3 live 80-column cards from right hopper (+0.40) along chute blades and dive into target pockets!
      for (let i = 0; i < flyingCards.length; i++) {
        const fc = flyingCards[i];
        if (runRate > 0.1) {
          fc.mesh.visible = true;
          fc.phase = (fc.phase + dt * runRate * 0.34) % 1.0;
          const targetPocketX = modeIdx === 2 ? -0.44 + i * 0.064 : -0.48 + ((i * 4 + modeIdx * 3) % 11) * 0.064;
          const span = 0.42 - targetPocketX;
          fc.mesh.position.x = 0.42 - fc.phase * span;
          const drop = fc.phase > 0.78 ? ((fc.phase - 0.78) / 0.22) : 0;
          fc.mesh.position.y = 1.148 - drop * 0.11;
          fc.mesh.rotation.z = drop * 0.28;
        } else {
          fc.mesh.visible = false;
        }
      }

      // Hopper card weight settles slightly during active feed; brush spark lamp pulses!
      const hopperFill = modeIdx === 3 ? 1.0 : 0.72 + 0.18 * Math.sin(t * 1.4);
      hopperDeck.scale.y = hopperFill;
      cardWeight.position.y = 0.96 + 0.16 * hopperFill + 0.012;
      sparkLamp.scale.setScalar(runRate > 0.1 && ((Math.floor(t * 28) & 1) === 0) ? 1.35 : 0.85);
    });

    interactables.push({
      x, y: y + 1.1, z, radius: 2.4,
      inspectObj: g,
      label: 'Run IBM 083 13-Pocket Punched-Card Sorter',
      customInspect: {
        fyOffset: 1.01,
        pitch: -0.22,
        dist: 1.02,
        kicker: 'UNIT-RECORD TABULATING ROOM · 650 CARDS/MIN RADIX & ZONE SORTER',
        title: 'IBM 083 13-Pocket Punched-Card Sorter',
        operateLabel: 'Select Column & Sort Deck [Space]',
      },
      action: (sound) => {
        modeIdx = (modeIdx + 1) % sortModes.length;
        const m = sortModes[modeIdx];
        railFace.material = this._sorterRailMats[modeIdx];
        m.heights.forEach((h, idx) => {
          pocketStacks[idx].targetScale = h;
        });
        startBtn.position.y = m.speed > 0 ? 0.942 : 0.948;
        stopBtn.position.y = m.speed === 0 ? 0.942 : 0.948;
        burstTimer = 1.35;

        if (sound && typeof sound.playCardSorterAction === 'function') {
          sound.playCardSorterAction(modeIdx);
        } else if (sound) {
          sound.playLeverClunk();
        }
        return m.msg;
      },
    });
    group.add(g);
  }

  /**
   * Wall-aligned public restroom architecture & broken plumbing:
   *   1) Primary wall span: bank of vitreous china washbasins (one hanging askew, one fractured),
   *      tarnished cracked mirror bank, burst overhead copper/cast-iron water main, and unspooled paper towels.
   *   2) Secondary wall span (restrooms >= 75 sf): Hornbostel marble & oak toilet partitions with unhinged/ajar
   *      doors, elevated pull-chain cisterns, bent copper flush pipes, and fractured porcelain bowls.
   *   3) Custodial corner clutter: overturned galvanized wringer mop bucket, wooden mop, coiled hose & mineral stains.
   */
  _decorateRestroomWalls(room, flObj, floorId, group, animators, interactables, yAt, rand) {
    if (!room.edges || room.edges.length === 0) return;

    const spans = [];
    for (const edge of room.edges) {
      if (edge.len < 1.15) continue;
      const dx = (edge.x2 - edge.x1) / edge.len;
      const dz = (edge.z2 - edge.z1) / edge.len;
      const inx = -edge.nx;
      const inz = -edge.nz;
      const faceYaw = Math.atan2(inx, inz);

      const blocked = [];
      for (const op of (edge.openings || [])) {
        const half = Math.min(op.width * 0.5, edge.len * 0.46) + 0.88;
        blocked.push([op.t * edge.len - half, op.t * edge.len + half]);
      }
      blocked.sort((a, b) => a[0] - b[0]);

      let cur = 0.24;
      const pushIfValid = (a, b) => {
        if (b - a < 1.12) return;
        const mid = (a + b) * 0.5;
        const mx = edge.x1 + dx * mid;
        const mz = edge.z1 + dz * mid;
        // Verify clear interior depth in front of this wall segment so we never crowd narrow passages
        if (!this._pointInPoly(mx + inx * 0.55, mz + inz * 0.55, room.polygon)) return;
        if (!this._pointInPoly(mx + inx * 1.05, mz + inz * 1.05, room.polygon)) return;
        spans.push({ edge, dx, dz, inx, inz, faceYaw, s0: a, s1: b, len: b - a });
      };

      for (const [b0, b1] of blocked) {
        pushIfValid(cur, b0);
        if (b1 > cur) cur = b1;
      }
      pushIfValid(cur, edge.len - 0.24);
    }

    if (spans.length === 0) return;
    spans.sort((a, b) => b.len - a.len);

    // --- 1. Primary wall span: Washbasin bank, cracked tarnished mirror, ruptured header pipe & towel dispenser ---
    const sinkSpan = spans[0];
    {
      const { edge, dx, dz, inx, inz, faceYaw, s0, s1, len } = sinkSpan;
      const mid = (s0 + s1) * 0.5;
      const wx = edge.x1 + dx * mid + inx * 0.025;
      const wz = edge.z1 + dz * mid + inz * 0.025;
      const wy = yAt(wx);

      const sg = new THREE.Group();
      sg.position.set(wx, wy, wz);
      sg.rotation.y = faceYaw;

      const sinkCount = Math.max(1, Math.min(4, Math.floor((len - 0.25) / 0.72)));
      const bankW = sinkCount * 0.68;

      // Overhead ruptured cast-iron & copper supply header pipe + 0-PSI brass pressure gauge
      const pipeW = Math.min(len - 0.16, bankW + 0.55);
      const headerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, pipeW, 10), this.mats.darkIron);
      headerPipe.rotation.z = Math.PI * 0.5;
      headerPipe.position.set(0, 2.62, 0.09);
      sg.add(headerPipe);

      // Burst copper branch pipe bent outward from the overhead header
      const burstBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.64, 8), this.mats.copper);
      burstBranch.position.set(-pipeW * 0.22, 2.34, 0.18);
      burstBranch.rotation.set(0.34, 0.12, -0.26);
      sg.add(burstBranch);

      const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.032, 12), this.mats.gaugeFace);
      gauge.rotation.x = Math.PI * 0.5;
      gauge.position.set(pipeW * 0.28, 2.62, 0.13);
      const gaugeRim = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.010, 6, 14), this.mats.brass);
      gaugeRim.position.set(pipeW * 0.28, 2.62, 0.145);
      sg.add(gauge, gaugeRim);

      // Oak-framed tarnished silver mirror bank with diagonal fracture lines (strictly staggered in +Z)
      const mirW = Math.max(0.58, bankW - 0.08);
      const mirH = 0.76;
      const mirY = 1.50;
      const mirFrame = new THREE.Mesh(new THREE.BoxGeometry(mirW + 0.08, mirH + 0.08, 0.024), this.mats.oak);
      mirFrame.position.set(0, mirY, 0.014);
      sg.add(mirFrame);

      const mirMat = this._restroomMirrorMat || (this._restroomMirrorMat = new THREE.MeshStandardMaterial({
        color: '#cfd8e4',
        roughness: 0.12,
        metalness: 0.95,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }));
      const mirCornerMat = this._restroomMirrorCornerMat || (this._restroomMirrorCornerMat = new THREE.MeshStandardMaterial({
        color: '#222428',
        roughness: 0.72,
        metalness: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
      }));
      const mirPlate = new THREE.Mesh(new THREE.PlaneGeometry(mirW, mirH), mirMat);
      mirPlate.position.set(0, mirY, 0.036);
      sg.add(mirPlate);

      // Missing dark-iron backing corner + 2 diagonal fracture lines across the silvered mirror
      const brokenCorner = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.22), mirCornerMat);
      brokenCorner.position.set(mirW * 0.5 - 0.09, mirY - mirH * 0.5 + 0.11, 0.044);
      sg.add(brokenCorner);

      for (let cr = 0; cr < 2; cr++) {
        const crack = new THREE.Mesh(new THREE.BoxGeometry(0.46 - cr * 0.12, 0.007, 0.004), this.mats.darkIron);
        crack.position.set((cr === 0 ? -0.14 : 0.22), mirY + (cr === 0 ? 0.08 : -0.12), 0.050);
        crack.rotation.z = cr === 0 ? 0.62 : -0.78;
        sg.add(crack);
      }

      // Row of wall-hung vitreous china washbasins
      for (let k = 0; k < sinkCount; k++) {
        const sx = (k - (sinkCount - 1) * 0.5) * 0.68;
        const isAskew = k === 0 && sinkCount >= 2;
        const isCracked = k === sinkCount - 1;

        const bg = new THREE.Group();
        bg.position.set(sx, 0.80, 0.23);
        if (isAskew) {
          bg.rotation.z = -0.15;
          bg.rotation.x = 0.08;
          bg.position.y = 0.74;
        }

        // Backsplash apron + basin rim + recessed drain bowl
        const apron = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.18, 0.05), this.mats.porcelain);
        apron.position.set(0, 0.08, -0.20);
        bg.add(apron);

        const arcSpan = isCracked ? Math.PI * 1.52 : Math.PI * 2;
        const bowl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.15, 0.15, 12, 1, true, isCracked ? 0.45 : 0, arcSpan),
          this.mats.porcelain
        );
        bg.add(bowl);

        const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.14, 0.025, 10), this.mats.porcelain);
        bot.position.y = -0.065;
        bg.add(bot);

        const drain = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.030, 8), this.mats.brass);
        drain.position.y = -0.062;
        bg.add(drain);

        // Dual brass taps + exposed copper P-trap & supply risers
        for (const tx of [-0.09, 0.09]) {
          const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.019, 0.075, 7), this.mats.brass);
          tap.position.set(tx, 0.11, -0.15);
          if (isAskew && tx > 0) tap.rotation.z = 0.45;
          bg.add(tap);
        }
        const ptrap = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 7, 11, Math.PI), this.mats.copper);
        ptrap.position.set(0.02, -0.22, -0.04);
        ptrap.rotation.z = Math.PI + (isAskew ? 0.32 : 0);
        bg.add(ptrap);

        const tailPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.22, 7), this.mats.copper);
        tailPipe.rotation.x = Math.PI * 0.5;
        tailPipe.position.set(0.09, -0.22, -0.13);
        bg.add(tailPipe);

        sg.add(bg);

        // Mineral stain decal & broken porcelain/mirror shards beneath damaged basins
        if (isAskew || isCracked) {
          const stain = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), this.mats.mineralStain);
          stain.rotation.x = -Math.PI * 0.5;
          stain.position.set(sx, 0.022, 0.30);
          sg.add(stain);
          for (let sh = 0; sh < 5; sh++) {
            const frag = new THREE.Mesh(
              new THREE.CylinderGeometry(0.038, 0.030, 0.014, 4),
              sh === 0 ? this.mats.mercury : this.mats.porcelain
            );
            frag.position.set(sx + (rand() - 0.5) * 0.36, 0.018 + sh * 0.001, 0.18 + rand() * 0.32);
            frag.rotation.y = rand() * Math.PI * 2;
            sg.add(frag);
          }
        }
      }

      // Popped-open brass & dark-iron paper-towel dispenser + unspooled paper ribbon on floor
      if (len >= 1.55) {
        const dispX = Math.min(len * 0.5 - 0.24, bankW * 0.5 + 0.26);
        const dispBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.13), this.mats.darkIron);
        dispBox.position.set(dispX, 1.24, 0.075);
        const dispDoor = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.32, 0.018), this.mats.brass);
        dispDoor.position.set(dispX, 1.12, 0.19);
        dispDoor.rotation.x = 0.68;
        sg.add(dispBox, dispDoor);

        for (let t = 0; t < 4; t++) {
          const tow = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.25), this.mats.parchment);
          tow.rotation.x = -Math.PI * 0.5;
          tow.rotation.z = rand() * Math.PI * 2;
          tow.position.set(dispX + (rand() - 0.5) * 0.28, 0.023 + t * 0.002, 0.22 + rand() * 0.28);
          sg.add(tow);
        }
      }

      interactables.push({
        x: wx + inx * 0.30,
        y: wy + 1.15,
        z: wz + inz * 0.30,
        radius: 2.35,
        inspectObj: sg,
        label: 'Inspect Ruptured Washroom Sinks',
        action: (sound) => {
          sound.playSteamHiss(0.08);
          return 'Vitreous china washbasins and silvered mirrors cracked along their wall brackets; the brass header gauge reads 0 PSI.';
        },
      });
      group.add(sg);
    }

    // --- 2. Secondary wall span: Marble & oak toilet stalls + vintage high-tank pull-chain cisterns ---
    const stallSpan = spans.length >= 2 ? spans[1] : (sinkSpan.len >= 3.6 ? {
      ...sinkSpan,
      s0: sinkSpan.s1 - 1.95,
      s1: sinkSpan.s1,
      len: 1.95,
    } : null);

    if (stallSpan && room.areaSqFt >= 75 && stallSpan.len >= 1.35) {
      const { edge, dx, dz, inx, inz, faceYaw, s0, s1, len } = stallSpan;
      // Extra depth check for 0.86m partition depth + walkable aisle
      const mid = (s0 + s1) * 0.5;
      const mx = edge.x1 + dx * mid;
      const mz = edge.z1 + dz * mid;
      if (this._pointInPoly(mx + inx * 1.38, mz + inz * 1.38, room.polygon)) {
        const wx = mx + inx * 0.025;
        const wz = mz + inz * 0.025;
        const wy = yAt(wx);

        const tg = new THREE.Group();
        tg.position.set(wx, wy, wz);
        tg.rotation.y = faceYaw;

        const stallCount = Math.max(1, Math.min(3, Math.floor((len - 0.12) / 0.92)));
        const stallW = 0.88;
        const stallD = 0.86;
        const partH = 1.62;
        const totalW = stallCount * stallW;

        // Top brass headrail tying the marble stall pilasters together
        const headRail = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.08, 0.04, 0.045), this.mats.brass);
        headRail.position.set(0, 1.84, stallD);
        tg.add(headRail);

        // Marble partition dividers + front pilasters (butt-jointed at z = stallD - 0.028)
        for (let p = 0; p <= stallCount; p++) {
          const px = -totalW * 0.5 + p * stallW;
          const divD = Math.max(0.30, stallD - 0.028);
          const divider = new THREE.Mesh(new THREE.BoxGeometry(0.038, partH, divD), this.mats.limestone);
          divider.position.set(px, 0.20 + partH * 0.5, divD * 0.5);
          tg.add(divider);

          const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.84, 0.055), this.mats.limestone);
          pilaster.position.set(px, 0.92, stallD);
          const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.07), this.mats.brass);
          shoe.position.set(px, 0.04, stallD);
          tg.add(pilaster, shoe);
        }

        // Commode bowls, high-tank pull-chain cisterns & unhinged/ajar oak stall doors
        for (let k = 0; k < stallCount; k++) {
          const cx = -totalW * 0.5 + (k + 0.5) * stallW;

          // Vitreous china pedestal & commode bowl
          const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.36, 10), this.mats.porcelain);
          ped.position.set(cx, 0.18, 0.38);
          const rim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.042, 8, 12), this.mats.porcelain);
          rim.rotation.x = Math.PI * 0.5;
          rim.position.set(cx, 0.38, 0.40);
          tg.add(ped, rim);

          // Tilted or propped dark-oak seat
          const seat = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.028, 7, 12), this.mats.mahogany);
          seat.rotation.x = k === 0 ? -0.35 : Math.PI * 0.5;
          seat.rotation.z = k === 0 ? 0.18 : 0.06;
          seat.position.set(cx, k === 0 ? 0.52 : 0.42, k === 0 ? 0.26 : 0.40);
          tg.add(seat);

          // Elevated oak & copper pull-chain cistern + bent vertical flush pipe
          const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.20), k % 2 === 0 ? this.mats.oak : this.mats.copper);
          tank.position.set(cx, 1.92, 0.12);
          if (k === 1) tank.rotation.z = 0.09;
          tg.add(tank);

          const flushPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 1.38, 8), this.mats.copper);
          flushPipe.position.set(cx + (k === 1 ? 0.05 : 0), 1.14, 0.14);
          if (k === 1) flushPipe.rotation.z = -0.11;
          tg.add(flushPipe);

          // Dangling brass pull-chain + porcelain pull handle
          const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.68, 5), this.mats.brass);
          chain.position.set(cx + 0.16, 1.46, 0.20);
          const pull = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.075, 8), this.mats.porcelain);
          pull.position.set(cx + 0.16, 1.10, 0.20);
          tg.add(chain, pull);

          // Paneled oak stall door: stall 0 unhinged & leaning, others swung ajar
          const doorW = stallW - 0.12;
          const doorH = 1.42;
          const doorPivot = new THREE.Group();
          if (k === 0) {
            // Unhinged stall door resting on the floor & leaning crookedly against the pilaster
            doorPivot.position.set(cx - 0.08, doorH * 0.5, stallD + 0.10);
            doorPivot.rotation.set(-0.11, 0.58, 0.09);
          } else {
            doorPivot.position.set(cx - stallW * 0.5 + 0.05, 0.24 + doorH * 0.5, stallD);
            doorPivot.rotation.y = k === 1 ? -0.92 : -0.48;
            doorPivot.rotation.z = k === 1 ? -0.04 : 0;
          }
          const doorMesh = new THREE.Mesh(
            new THREE.BoxGeometry(doorW, doorH, 0.032),
            this.mats.oak
          );
          if (k > 0) doorMesh.position.x = doorW * 0.5;
          const latch = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.035, 0.048), this.mats.brass);
          latch.position.set(k > 0 ? doorW - 0.06 : doorW * 0.38, 0.05, 0.012);
          doorPivot.add(doorMesh, latch);
          tg.add(doorPivot);

          // Fallen paper roll cylinder on the tile floor
          const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.11, 10), this.mats.parchment);
          if (k % 2 === 0) roll.rotation.z = Math.PI * 0.5;
          roll.position.set(cx + 0.18, k % 2 === 0 ? 0.054 : 0.056, 0.58 + (k % 2) * 0.14);
          tg.add(roll);
        }

        group.add(tg);
      }
    }

    // --- 3. Custodial corner clutter (overturned galvanized wringer mop bucket + wooden mop + coiled hose) ---
    if (spans.length >= 3 && room.areaSqFt >= 105) {
      const cSpan = spans[2];
      const cs = cSpan.s0 + Math.min(0.55, cSpan.len * 0.35);
      const cx = cSpan.edge.x1 + cSpan.dx * cs + cSpan.inx * 0.34;
      const cz = cSpan.edge.z1 + cSpan.dz * cs + cSpan.inz * 0.34;
      if (this._pointInPoly(cx, cz, room.polygon)) {
        const mg = new THREE.Group();
        mg.position.set(cx, yAt(cx), cz);
        mg.rotation.y = cSpan.faceYaw;

        // Overturned galvanized iron mop bucket + spilled mineral stain
        const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.32, 12, 1, true), this.mats.mercury);
        bucket.rotation.z = Math.PI * 0.46;
        bucket.position.set(-0.08, 0.15, 0.04);
        const bucketBot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.018, 12), this.mats.darkIron);
        bucketBot.rotation.z = Math.PI * 0.46;
        bucketBot.position.set(-0.23, 0.13, 0.04);
        mg.add(bucket, bucketBot);

        const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.34, 12), this.mats.mineralStain);
        puddle.rotation.x = -Math.PI * 0.5;
        puddle.position.set(0.12, 0.022, 0.08);
        mg.add(puddle);

        // Leaning wooden mop handle + cotton mop head
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.38, 7), this.mats.oak);
        handle.position.set(0.22, 0.66, -0.10);
        handle.rotation.set(0.22, 0, -0.14);
        const mopHead = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.20, 9), this.mats.suitCanvas);
        mopHead.position.set(0.31, 0.10, 0.04);
        mopHead.rotation.z = 0.35;
        mg.add(handle, mopHead);

        // Coiled drain hose beside bucket
        const hose = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 7, 16), this.mats.darkIron);
        hose.rotation.x = Math.PI * 0.5;
        hose.position.set(-0.18, 0.024, 0.32);
        mg.add(hose);

        group.add(mg);
      }
    }
  }

  // RESTROOM PLUMBING DETRITUS — fractured vitreous porcelain washbasin, copper cistern, detached P-trap, brass valves & pipe wrench
  _buildRestroomPlumbingDetritus(x, y, z, yaw, compact, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Fluted porcelain pedestal washbasin (tilted slightly askew, cracked rim + dual brass cross-taps)
    const pedX = compact ? 0.0 : -0.26;
    const pedZ = compact ? -0.06 : -0.14;
    const baseFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.23, 0.08, 12), this.mats.porcelain);
    baseFoot.position.set(pedX, 0.04, pedZ);
    g.add(baseFoot);

    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.68, 10), this.mats.porcelain);
    col.position.set(pedX, 0.40, pedZ);
    col.rotation.z = 0.06;
    g.add(col);

    // Scalloped washbasin bowl (3/4 intact arc + broken notch!)
    const bowlOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.30, 0.18, 0.16, 14, 1, true, 0.35, Math.PI * 1.68),
      this.mats.porcelain
    );
    bowlOuter.position.set(pedX + 0.02, 0.78, pedZ);
    bowlOuter.rotation.z = 0.06;
    g.add(bowlOuter);

    const bowlBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.03, 12), this.mats.porcelain);
    bowlBottom.position.set(pedX + 0.02, 0.71, pedZ);
    g.add(bowlBottom);

    // Dual brass cross-handle hot/cold faucets & curved spout
    for (const fx of [-0.11, 0.11]) {
      const tapStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.09, 8), this.mats.brass);
      tapStem.position.set(pedX + fx, 0.88, pedZ - 0.16);
      g.add(tapStem);
      const crossA = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.075, 6), this.mats.brass);
      crossA.rotation.z = Math.PI / 2;
      crossA.position.set(pedX + fx, 0.92, pedZ - 0.16);
      g.add(crossA);
    }
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 12, Math.PI), this.mats.copper);
    spout.position.set(pedX + 0.01, 0.87, pedZ - 0.13);
    spout.rotation.y = Math.PI / 2;
    g.add(spout);

    // Exposed curved copper P-trap drain pipe hanging below basin
    const ptrap = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.020, 8, 12, Math.PI), this.mats.copper);
    ptrap.position.set(pedX + 0.08, 0.54, pedZ + 0.04);
    ptrap.rotation.z = Math.PI;
    g.add(ptrap);

    // 2. Detached copper cistern / flanged cast-iron pipe sections & red/brass shutoff valve on floor
    if (!compact) {
      const cistern = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.30, 0.24), this.mats.copper);
      cistern.position.set(0.34, 0.15, -0.10);
      cistern.rotation.set(0.08, -0.42, 0.14);
      g.add(cistern);

      const cisternRim = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.04, 0.27), this.mats.brass);
      cisternRim.position.set(0.35, 0.29, -0.10);
      cisternRim.rotation.set(0.08, -0.42, 0.14);
      g.add(cisternRim);

      // Loose flanged iron & copper supply pipes on the floor
      const pipeA = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.78, 10), this.mats.darkIron);
      pipeA.rotation.z = Math.PI / 2;
      pipeA.rotation.y = 0.38;
      pipeA.position.set(0.06, 0.03, 0.28);
      g.add(pipeA);

      for (const endOff of [-0.36, 0.36]) {
        const flg = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.024, 10), this.mats.darkIron);
        flg.rotation.z = Math.PI / 2;
        flg.rotation.y = 0.38;
        flg.position.set(0.06 + Math.cos(0.38) * endOff, 0.032, 0.28 - Math.sin(0.38) * endOff);
        g.add(flg);
      }

      // Brass gate-valve handwheel + burst cast-iron T-coupling & mineral floor stain
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 14), this.mats.brass);
      wheel.rotation.x = Math.PI * 0.42;
      wheel.position.set(0.18, 0.09, 0.22);
      g.add(wheel);

      const stain = new THREE.Mesh(new THREE.CircleGeometry(0.38, 14), this.mats.mineralStain);
      stain.rotation.x = -Math.PI * 0.5;
      stain.position.set(0.04, 0.022, 0.08);
      g.add(stain);

      const copperCoil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 7, 14), this.mats.copper);
      copperCoil.rotation.x = Math.PI * 0.5;
      copperCoil.position.set(-0.34, 0.022, 0.26);
      g.add(copperCoil);
    }

    // Heavy dropped pipe wrench on the tile floor
    const wrenchHandle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.022, 0.034), this.mats.suitAccent);
    wrenchHandle.position.set(compact ? 0.14 : -0.22, 0.014, 0.20);
    wrenchHandle.rotation.y = -0.55;
    g.add(wrenchHandle);
    const wrenchJaw = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.032, 0.068), this.mats.darkIron);
    wrenchJaw.position.set((compact ? 0.14 : -0.22) + Math.cos(-0.55) * 0.18, 0.018, 0.20 - Math.sin(-0.55) * 0.18);
    wrenchJaw.rotation.y = -0.55;
    g.add(wrenchJaw);

    // Scattered cracked white porcelain shards & loose brass fittings on the floor
    const shardCount = compact ? 6 : 11;
    const spread = compact ? 0.28 : 0.56;
    for (let i = 0; i < shardCount; i++) {
      const ang = (i / shardCount) * Math.PI * 2 + rand() * 0.5;
      const dist = 0.14 + rand() * spread;
      const shard = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045 + rand() * 0.05, 0.035 + rand() * 0.04, 0.016, 4 + (i % 3)),
        i % 4 === 0 ? this.mats.brass : this.mats.porcelain
      );
      shard.position.set(Math.cos(ang) * dist, 0.010 + (i % 3) * 0.002, Math.sin(ang) * dist);
      shard.rotation.set((rand() - 0.5) * 0.18, rand() * Math.PI * 2, (rand() - 0.5) * 0.18);
      g.add(shard);
    }

    interactables.push({
      x, y: y + 0.85, z, radius: 2.3,
      label: 'Inspect Plumbing Detritus',
      action: (sound) => {
        sound.playSteamHiss(0.07);
        return 'Fractured vitreous china washbasin, detached copper P-trap, and brass shutoff valves—freeze-cracked when the water mains depressurized.';
      },
    });
    group.add(g);
  }

  // FOOD FACILITY DETRITUS — refreshment counter, overturned brass coffee urn, tipped mugs & scattered broken ceramic plates!
  _buildFoodFacilityDetritus(x, y, z, yaw, compact, group, animators, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Service counter / refreshment cart with zinc/limestone counter top
    const cw = compact ? 0.62 : 1.08;
    const cd = compact ? 0.42 : 0.56;
    const ch = 0.84;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), this.mats.oak);
    cab.position.set(0, ch * 0.5, compact ? -0.06 : -0.14);
    g.add(cab);

    const topSlab = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.06, 0.045, cd + 0.06), this.mats.limestone);
    topSlab.position.set(0, ch + 0.022, compact ? -0.06 : -0.14);
    g.add(topSlab);

    const brassRail = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.08, 0.028, 0.028), this.mats.brass);
    brassRail.position.set(0, ch + 0.08, (compact ? -0.06 : -0.14) + cd * 0.5 + 0.02);
    g.add(brassRail);

    // 2. Tipped / askew brass & copper coffee urn on the counter + short stack of intact saucers
    const urn = new THREE.Group();
    urn.position.set(-cw * 0.22, ch + 0.22, compact ? -0.06 : -0.14);
    urn.rotation.z = 0.28;
    const urnBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.34, 14), this.mats.copper);
    urn.add(urnBody);
    const urnDome = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.brass);
    urnDome.position.y = 0.17;
    urn.add(urnDome);
    const spigot = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 6), this.mats.brass);
    spigot.rotation.x = Math.PI / 2;
    spigot.position.set(0, -0.08, 0.12);
    urn.add(spigot);
    g.add(urn);

    // Small stack of surviving porcelain dinner plates on the counter
    for (let k = 0; k < 3; k++) {
      const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.095, 0.018, 14), this.mats.porcelain);
      pl.position.set(cw * 0.24, ch + 0.054 + k * 0.020, (compact ? -0.06 : -0.12) + (k - 1) * 0.01);
      g.add(pl);
    }

    // 3. Scattered BROKEN PLATES (pie-wedge ceramic fragments with cobalt-blue rims + overturned mugs) on the floor!
    const fragCount = compact ? 9 : 15;
    const maxSpread = compact ? 0.36 : 0.68;
    for (let i = 0; i < fragCount; i++) {
      const ang = (i / fragCount) * Math.PI * 2 + rand() * 0.45;
      const dist = 0.16 + rand() * maxSpread;
      const fx = Math.cos(ang) * dist;
      const fz = 0.18 + Math.sin(ang) * dist * 0.75;
      const arcSpan = 0.65 + rand() * 1.85; // broken wedge from ~40° to ~145° of a dinner plate!
      const rad = 0.105 + (i % 3) * 0.022;

      const wedge = new THREE.Group();
      wedge.position.set(fx, 0.009 + (i % 4) * 0.002, fz);
      wedge.rotation.y = rand() * Math.PI * 2;
      wedge.rotation.z = (rand() - 0.5) * 0.10;

      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(rad, rad * 0.78, 0.013, 8, 1, false, 0, arcSpan),
        this.mats.porcelain
      );
      wedge.add(body);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(rad + 0.006, rad + 0.002, 0.014, 8, 1, true, 0, arcSpan),
        i % 3 === 0 ? this.mats.brassDouble : this.mats.cobaltRim
      );
      wedge.add(rim);
      g.add(wedge);
    }

    // Two overturned ceramic coffee mugs rolled across the floor
    for (let m = 0; m < 2; m++) {
      const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.095, 10, 1, true), this.mats.porcelain);
      mug.rotation.z = Math.PI / 2;
      mug.rotation.y = 0.6 + m * 1.9;
      mug.position.set((m === 0 ? -0.18 : 0.22), 0.044, 0.26 + m * 0.10);
      g.add(mug);
    }

    interactables.push({
      x, y: y + 0.9, z, radius: 2.3,
      label: 'Inspect Broken Plates & Refreshment Counter',
      action: (sound) => {
        sound.playPageTurn();
        return 'Shattered dining china, cobalt-rimmed plate wedges, and an overturned copper coffee urn left behind in the rush to the Gaiasphere.';
      },
    });
    group.add(g);
  }

  // Loose "MAKING MATH" course flyers dropped on the floor (two print runs)
  _mathFlyerMat(variant) {
    this._mathFlyerMats = this._mathFlyerMats || [0, 1].map(
      (v) => new THREE.MeshStandardMaterial({
        map: makeMakingMathFlyerTexture(v),
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    return this._mathFlyerMats[variant % 2];
  }

  // Framed "MAKING MATH" course poster: compact wall-mounted poster (0.56 × 0.745m) or easel
  _buildMakingMathPoster(x, y, z, yaw, variant, standing, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;
    const W = standing ? 0.88 : 0.56;
    const H = standing ? 1.17 : 0.745; // preserves exact 512x680 poster aspect ratio
    const cy = standing ? 1.52 : 1.56;
    if (standing) {
      for (const sx of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 2.1, 8), this.mats.brass);
        leg.position.set(sx, 1.02, -0.06);
        leg.rotation.x = -0.1;
        g.add(leg);
      }
      const back = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 1.9, 8), this.mats.brass);
      back.position.set(0, 0.93, -0.40);
      back.rotation.x = 0.3;
      g.add(back);
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(W + 0.10, 0.045, 0.11), this.mats.brass);
      ledge.position.set(0, cy - H * 0.5 - 0.05, 0.0);
      g.add(ledge);
    }
    const tilt = standing ? -0.1 : 0;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.075, H + 0.075, 0.028), this.mats.mahogany);
    frame.position.set(0, cy, 0.018);
    frame.rotation.x = tilt;
    g.add(frame);
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(W, H), this._mathFlyerMat(variant));
    poster.position.set(0, cy, 0.036);
    poster.rotation.x = tilt;
    g.add(poster);
    if (standing) {
      const backPoster = new THREE.Mesh(new THREE.PlaneGeometry(W, H), this._mathFlyerMat((variant + 1) % 2));
      backPoster.position.set(0, cy, -0.002);
      backPoster.rotation.y = Math.PI;
      backPoster.rotation.x = -tilt;
      g.add(backPoster);
    }
    interactables.push({
      x, y: y + cy, z, radius: 2.35,
      inspectObj: g,
      label: 'Read Course Poster (Making Math)',
      action: (sound) => {
        sound.playPageTurn();
        return 'MAKING MATH: The Cognitive Science of Mathematics — "what do the Riemannians want?" 88-383 / 88-783 · Dr. Amritpal Singh · MW 11:00–12:20.';
      },
    });
    group.add(g);
  }

  /**
   * Floor 1 Ground Entrance Foyer (Room 176 North Wall, edge 183):
   * Vintage 1970s/1980s DEC/Tektronix green-phosphor CRT display showing live GPU cluster
   * queues (NCSA DeltaAI, ORCHARD, NRP Nautilus) and token throughput (tok/sec) from akdeniz,
   * auto-refreshing every 5 minutes!
   */
  _buildAkdenizClusterMonitor(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Brushed dark-iron / aluminum retro CRT chassis + brass wall-mount brackets
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.96, 0.22), this.mats.darkIron);
    chassis.position.set(0, 1.62, 0.11);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.88, 0.045), this.mats.brass);
    bezel.position.set(0, 1.62, 0.222);
    const recess = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.78, 0.024), this.mats.darkIron);
    recess.position.set(0, 1.62, 0.236);
    g.add(chassis, bezel, recess);

    // Lower rotary power/contrast knobs + green phosphor power LED
    for (const kx of [-0.52, -0.38]) {
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.028, 12), this.mats.brass);
      knob.rotation.x = Math.PI * 0.5;
      knob.position.set(kx, 1.19, 0.245);
      g.add(knob);
    }
    const pwrLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 8, 6),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    pwrLed.position.set(0.54, 1.19, 0.248);
    g.add(pwrLed);

    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    const scrMat = new THREE.MeshBasicMaterial({
      map: tex,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.75), scrMat);
    scrMesh.position.set(0, 1.62, 0.258);
    g.add(scrMesh);

    let lastData = null;
    let lastSummary = 'AKDENIZ GPU CLUSTER MONITOR — Connecting to CMU Laboratory for Social Minds telemetry feed…';

    const fmtTok = (v) => {
      if (v == null || !Number.isFinite(Number(v))) return '---';
      const n = Number(v);
      return n >= 1000 ? `${(n / 1000).toFixed(2)}k` : `${Math.round(n)}`;
    };

    const renderCrt = (data, statusNote = '') => {
      // Deep P31 phosphor green-black background + subtle CRT scanlines
      ctx.fillStyle = '#051008';
      ctx.fillRect(0, 0, 768, 480);
      ctx.fillStyle = 'rgba(20, 80, 36, 0.14)';
      for (let sy = 0; sy < 480; sy += 4) {
        ctx.fillRect(0, sy, 768, 1);
      }

      // Outer double-line vintage terminal border
      ctx.strokeStyle = '#38d968';
      ctx.lineWidth = 3;
      ctx.strokeRect(12, 12, 744, 456);
      ctx.strokeStyle = 'rgba(56, 217, 104, 0.42)';
      ctx.lineWidth = 1;
      ctx.strokeRect(18, 18, 732, 444);

      // Header bar
      ctx.fillStyle = '#10351b';
      ctx.fillRect(20, 20, 728, 42);
      ctx.fillStyle = '#86ff9e';
      ctx.font = 'bold 21px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('AKDENIZ // GPU CLUSTER & TOK/S MONITOR', 32, 48, 464);
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText('CMU LAB FOR SOCIAL MINDS', 736, 46, 232);

      // Token Throughput Banner (tok/sec)
      const tok = data?.tok || null;
      const tokTotal = tok ? fmtTok(tok.total) : '---';
      const tokAvg = tok ? fmtTok(tok.avg_24h) : '---';
      const tokMax = tok ? fmtTok(tok.max_24h) : '---';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#38d968';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('TOKEN THROUGHPUT (LIVE):', 32, 86, 360);
      ctx.fillStyle = '#b9ffca';
      ctx.font = 'bold 42px "Courier New", monospace';
      ctx.fillText(`${tokTotal} tok/s`, 32, 130, 366);

      ctx.fillStyle = '#fcd34d';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(`24H AVG: ${tokAvg}/s`, 420, 98, 316);
      ctx.fillText(`24H MAX: ${tokMax}/s`, 420, 124, 316);
      if (tok?.by && typeof tok.by === 'object') {
        const parts = Object.entries(tok.by)
          .filter(([, v]) => Number(v) > 0)
          .map(([k, v]) => `${k.toUpperCase()}:${fmtTok(v)}`)
          .slice(0, 4);
        if (parts.length > 0) {
          ctx.fillStyle = '#67e8f9';
          ctx.font = 'bold 14px "Courier New", monospace';
          ctx.fillText(`ACTIVE: ${parts.join(' · ')}`, 32, 156, 704);
        }
      }

      // Divider
      ctx.strokeStyle = 'rgba(56, 217, 104, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, 172); ctx.lineTo(740, 172); ctx.stroke();

      // Cluster Jobs Table
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText('CLUSTER       RUN(GPU)    WAIT(GPU)     GPU-HRS / BAL', 32, 198, 704);
      ctx.strokeStyle = 'rgba(56, 217, 104, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(28, 208); ctx.lineTo(740, 208); ctx.stroke();

      const clusters = Array.isArray(data?.clusters) ? data.clusters : [];
      if (clusters.length === 0) {
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '18px "Courier New", monospace';
        ctx.fillText(statusNote || 'AWAITING TELEMETRY LINK (proofsandreasons.io/akdeniz)…', 32, 254, 704);
      } else {
        clusters.slice(0, 4).forEach((cl, idx) => {
          const ry = 238 + idx * 36;
          const cname = (cl.label ? `${cl.name}/${cl.label}` : (cl.name || 'CLUST')).slice(0, 12).padEnd(12, ' ');
          const runJobs = (cl.jobs?.running?.gpu || 0) + (cl.jobs?.running?.cpu || 0);
          const runGpus = cl.gpus?.running || 0;
          const waitJobs = (cl.jobs?.waiting?.gpu || 0) + (cl.jobs?.waiting?.cpu || 0);
          const waitGpus = cl.gpus?.waiting || 0;
          const runStr = `${runJobs} (${runGpus}g)`.padEnd(11, ' ');
          const waitStr = `${waitJobs} (${waitGpus}g)`.padEnd(12, ' ');
          const balStr = cl.alloc?.balance != null
            ? `BAL ${Math.round(cl.alloc.balance).toLocaleString()}h`
            : `${Math.round(cl.hours?.gpu || 0).toLocaleString()} GPUh`;
          ctx.fillStyle = cl.ok === false ? '#f87171' : (runGpus > 0 ? '#a7ffbe' : '#58d67d');
          ctx.font = 'bold 17px "Courier New", monospace';
          ctx.fillText(`${cname}  ${runStr} ${waitStr}  ${balStr}`, 32, ry, 704);
        });
      }

      // Divider & Local Akdeniz Workstation GPU Line
      ctx.strokeStyle = 'rgba(56, 217, 104, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(28, 366); ctx.lineTo(740, 366); ctx.stroke();

      const gpu = data?.gpu || null;
      ctx.fillStyle = '#67e8f9';
      ctx.font = 'bold 16px "Courier New", monospace';
      if (gpu) {
        const gName = String(gpu.name || 'GPU').replace(/^NVIDIA GeForce /i, '').slice(0, 18);
        const util = Math.round(Number(gpu.util) || 0);
        const vUsed = ((Number(gpu.mem_used_mb) || 0) / 1024).toFixed(1);
        const vTot = ((Number(gpu.mem_total_mb) || 0) / 1024).toFixed(0);
        const temp = Math.round(Number(gpu.temp) || 0);
        const pwr = Math.round(Number(gpu.power) || 0);
        ctx.fillText(`AKDENIZ LOCAL: ${gName} · ${util}% · ${vUsed}/${vTot}GB · ${temp}C · ${pwr}W`, 32, 398, 704);
      } else {
        ctx.fillText('AKDENIZ LOCAL: WORKSTATION GPU STANDBY', 32, 398, 704);
      }

      // Footer timestamp & 5-minute refresh note
      const stamp = data?.jobsIso || data?.metricsIso || '';
      const shortStamp = stamp ? String(stamp).replace('T', ' ').slice(0, 19) : 'SYNCING';
      ctx.fillStyle = '#38d968';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText(`SRC: akdeniz.html · STAMP: ${shortStamp} · POLL: 5 MIN`, 32, 444, 704);

      tex.needsUpdate = true;
    };

    renderCrt(null, 'CONNECTING TO AKDENIZ CLUSTER FEED…');

    const refreshAkdeniz = async () => {
      if (typeof fetch !== 'function') return;
      let doc = null;
      try {
        const res = await fetch('akdeniz', { cache: 'no-store' });
        if (res.ok) doc = await res.json();
      } catch (_) {}
      if (!doc || !doc.ok) {
        // Fallback for local standalone preview without relay
        try {
          const [jr, mr] = await Promise.all([
            fetch('https://photos.proofsandreasons.io/akdeniz/jobs.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
            fetch('https://photos.proofsandreasons.io/akdeniz/metrics.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          ]);
          if (jr || mr) {
            doc = {
              ok: true,
              jobsIso: jr?.iso,
              clusters: jr?.clusters,
              metricsIso: mr?.iso,
              tok: mr?.tok,
              gpu: Array.isArray(mr?.gpu) ? mr.gpu[0] : null,
            };
          }
        } catch (_) {}
      }
      if (doc && doc.ok) {
        lastData = doc;
        renderCrt(doc);
        const totalRunGpus = (doc.clusters || []).reduce((s, c) => s + (c.gpus?.running || 0), 0);
        const totalWaitGpus = (doc.clusters || []).reduce((s, c) => s + (c.gpus?.waiting || 0), 0);
        const tokTxt = doc.tok ? `${fmtTok(doc.tok.total)} tok/s (24h avg ${fmtTok(doc.tok.avg_24h)}/s)` : 'offline';
        lastSummary = `AKDENIZ CLUSTER MONITOR (LIVE · 5-MIN POLL) — Throughput: ${tokTxt} · Clusters: ${totalRunGpus} GPUs running, ${totalWaitGpus} GPUs queued across NCSA DeltaAI, ORCHARD & NRP Nautilus.`;
      } else if (!lastData) {
        renderCrt(null, 'TELEMETRY LINK STANDBY · RETRYING EVERY 5 MIN');
      }
    };

    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      refreshAkdeniz();
      if (!this._akdenizTimer) {
        this._akdenizTimer = setInterval(refreshAkdeniz, 5 * 60 * 1000);
      }
    }

    animators.push((t) => {
      pwrLed.scale.setScalar(0.92 + 0.14 * Math.sin(t * 3.2));
    });

    interactables.push({
      x,
      y: y + 1.62,
      z: z + 0.25,
      radius: 2.8,
      inspectObj: g,
      label: 'Inspect Akdeniz GPU Cluster Monitor (Live)',
      customInspect: {
        fyOffset: 1.62,
        pitch: -0.02,
        dist: 1.15,
        kicker: 'LABORATORY FOR SOCIAL MINDS · LIVE TELEMETRY (5-MIN REFRESH)',
        title: 'Akdeniz GPU Cluster Jobs & Token Throughput CRT',
        operateLabel: 'Refresh Telemetry [Space]',
      },
      action: (sound) => {
        if (sound?.playEvaPodTelemetry) sound.playEvaPodTelemetry();
        else sound.playClockTick();
        refreshAkdeniz();
        return lastSummary;
      },
    });

    group.add(g);
  }

  /**
   * Floor 1 · BH 160 (Dietrich College Dean's Office — First Room on the Left):
   * Wide mahogany & brushed-brass Architectural Revision Log Panel displaying the most recent
   * GitHub commits for `simon-dedeo/baker-porter-station` (hash, timestamp, version number & message),
   * auto-refreshing every 5 minutes via `/baker-porter/commits`!
   */
  _buildGithubCommitsPanel(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Outer carved mahogany frame + proud brushed-brass inner bezel (strict >= 16mm depth separation)
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.14, 0.048), this.mats.mahogany);
    outerFrame.position.set(0, 1.62, 0.024);
    g.add(outerFrame);

    const brassBezel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 1.04, 0.024), this.mats.brass);
    brassBezel.position.set(0, 1.62, 0.052);
    g.add(brassBezel);

    // Overhead brass gallery hood lamp bar
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.036, 0.11), this.mats.brass);
    hood.position.set(0, 2.24, 0.085);
    g.add(hood);

    // Status sync indicator lamp on lower-right brass bezel
    const syncLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.011, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#fbbf24' })
    );
    syncLed.position.set(0.76, 1.13, 0.068);
    g.add(syncLed);

    const W = 1024;
    const H = 640;
    let c;
    let ctx = null;
    if (typeof document !== 'undefined') {
      c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      ctx = c.getContext('2d');
    } else {
      c = { width: W, height: H };
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const screenMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: '#ffffff',
      emissiveMap: tex,
      emissiveIntensity: 0.78,
      roughness: 0.24,
      metalness: 0.08,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.985), screenMat);
    screen.position.set(0, 1.62, 0.068);
    g.add(screen);

    const parseVerAndMsg = (rawVer, rawMsg) => {
      let msg = String(rawMsg || '').split('\n')[0].trim();
      let ver = String(rawVer || '').trim();
      if (!ver) {
        const m = msg.match(/\(\s*\?v=(\d+)\s*\)|\?v=(\d+)|\bv=(\d+)\b|\bv(\d{2,4})\b/i);
        if (m) ver = 'v' + (m[1] || m[2] || m[3] || m[4]);
      }
      msg = msg.replace(/\s*\(\s*\?v=\d+\s*\)\s*$/i, '').trim();
      return { ver: ver || '—', msg };
    };

    const fmtDateAge = (iso) => {
      if (!iso) return { stamp: '—', age: '' };
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return { stamp: String(iso).slice(0, 16), age: '' };
      const pad = (n) => String(n).padStart(2, '0');
      const stamp = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const diffMin = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
      let age = '';
      if (diffMin < 1) age = 'now';
      else if (diffMin < 60) age = `${diffMin}m`;
      else if (diffMin < 1440) age = `${Math.floor(diffMin / 60)}h`;
      else age = `${Math.floor(diffMin / 1440)}d`;
      return { stamp, age };
    };

    const wrapTwoLines = (text, maxChars) => {
      if (text.length <= maxChars) return [text];
      let cut = text.lastIndexOf(' ', maxChars);
      if (cut < Math.floor(maxChars * 0.55)) cut = maxChars;
      const line1 = text.slice(0, cut).trim();
      let rest = text.slice(cut).trim();
      if (rest.length > maxChars) rest = rest.slice(0, maxChars - 1).trimEnd() + '…';
      return [line1, rest];
    };

    let lastCommits = null;
    let lastSummary = 'BAKER–PORTER STATION GITHUB LOG — Syncing recent commits from simon-dedeo/baker-porter-station…';

    const renderBoard = (commits, statusNote = '') => {
      if (!ctx) return;
      ctx.fillStyle = '#0d1318';
      ctx.fillRect(0, 0, W, H);

      // Subtle CRT/ledger horizontal rules & warm brass border
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, W - 28, H - 28);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.10)';
      ctx.fillRect(16, 16, W - 32, 64);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 21px "Courier New", monospace';
      ctx.fillText('DIETRICH DEAN’S SUITE · STATION GITHUB COMMIT LOG', 32, 46, W - 64);

      const latestVer = (commits && commits.length > 0)
        ? parseVerAndMsg(commits[0].version, commits[0].message).ver
        : '—';
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillText(`REPO: simon-dedeo/baker-porter-station  ·  HEAD: ${latestVer}`, 32, 70, W - 64);

      // Column headers
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText('VER', 32, 104);
      ctx.fillText('HASH', 106, 104);
      ctx.fillText('TIMESTAMP', 206, 104);
      ctx.fillText('COMMIT MESSAGE', 426, 104);

      ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(28, 114);
      ctx.lineTo(W - 28, 114);
      ctx.stroke();

      if (!Array.isArray(commits) || commits.length === 0) {
        ctx.fillStyle = '#fde68a';
        ctx.font = '19px "Courier New", monospace';
        ctx.fillText(statusNote || 'FETCHING RECENT GITHUB COMMITS…', 32, 168, W - 64);
      } else {
        const rows = commits.slice(0, 8);
        rows.forEach((cm, idx) => {
          const ry = 142 + idx * 58;
          if (idx % 2 === 1) {
            ctx.fillStyle = 'rgba(148, 163, 184, 0.05)';
            ctx.fillRect(24, ry - 22, W - 48, 54);
          }
          const { ver, msg } = parseVerAndMsg(cm.version, cm.message);
          const sha = String(cm.sha || '').slice(0, 7) || '-------';
          const { stamp, age } = fmtDateAge(cm.iso);

          // Version pill
          ctx.fillStyle = ver !== '—' ? 'rgba(251, 191, 36, 0.18)' : 'rgba(148, 163, 184, 0.10)';
          ctx.fillRect(28, ry - 17, 64, 24);
          ctx.fillStyle = ver !== '—' ? '#fde047' : '#64748b';
          ctx.font = 'bold 15px "Courier New", monospace';
          ctx.fillText(ver.slice(0, 5), 35, ry);

          // Hash
          ctx.fillStyle = '#5eead4';
          ctx.font = 'bold 15px "Courier New", monospace';
          ctx.fillText(sha, 106, ry);

          // Timestamp + age
          ctx.fillStyle = '#cbd5e1';
          ctx.font = '14px "Courier New", monospace';
          ctx.fillText(stamp, 206, ry);
          if (age) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '12px "Courier New", monospace';
            ctx.fillText(`(${age} ago)`, 206, ry + 18);
          }

          // Commit message (up to 2 crisp lines)
          const lines = wrapTwoLines(msg, 56);
          ctx.fillStyle = idx === 0 ? '#ffffff' : '#e2e8f0';
          ctx.font = idx === 0 ? 'bold 14px "Courier New", monospace' : '14px "Courier New", monospace';
          ctx.fillText(lines[0] || '', 426, lines.length > 1 ? ry - 3 : ry + 2, W - 454);
          if (lines[1]) {
            ctx.fillStyle = '#cbd5e1';
            ctx.font = '13px "Courier New", monospace';
            ctx.fillText(lines[1], 426, ry + 16, W - 454);
          }
        });
      }

      // Footer
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(28, H - 44);
      ctx.lineTo(W - 28, H - 44);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 13px "Courier New", monospace';
      const nowStr = new Date().toTimeString().slice(0, 8);
      ctx.fillText(`LIVE FEED · /baker-porter/commits · LAST SYNC ${nowStr} · AUTO-POLL: 5 MIN`, 32, H - 24, W - 64);

      tex.needsUpdate = true;
    };

    renderBoard(null, 'CONNECTING TO GITHUB REVISION FEED…');

    const refreshCommits = async () => {
      if (typeof fetch !== 'function') return;
      let list = null;
      try {
        const res = await fetch('commits', { cache: 'no-store' });
        if (res.ok) {
          const doc = await res.json();
          if (Array.isArray(doc?.commits) && doc.commits.length > 0) list = doc.commits;
        }
      } catch (_) {}
      if (!list) {
        try {
          const res2 = await fetch('data/commits.json', { cache: 'no-store' });
          if (res2.ok) {
            const doc2 = await res2.json();
            if (Array.isArray(doc2?.commits) && doc2.commits.length > 0) list = doc2.commits;
          }
        } catch (_) {}
      }
      if (!list) {
        // Standalone local preview fallback
        try {
          const res3 = await fetch('https://api.github.com/repos/simon-dedeo/baker-porter-station/commits?per_page=8', { cache: 'no-store' });
          if (res3.ok) {
            const arr = await res3.json();
            if (Array.isArray(arr) && arr.length > 0) {
              list = arr.map((it) => ({
                sha: String(it.sha || '').slice(0, 7),
                iso: it.commit?.committer?.date || it.commit?.author?.date || '',
                message: it.commit?.message || '',
              }));
            }
          }
        } catch (_) {}
      }

      if (list && list.length > 0) {
        lastCommits = list;
        renderBoard(list);
        const top = list[0];
        const { ver, msg } = parseVerAndMsg(top.version, top.message);
        const { stamp } = fmtDateAge(top.iso);
        lastSummary = `LATEST COMMIT (${ver} · ${top.sha} · ${stamp}): "${msg}" — Showing ${Math.min(8, list.length)} most recent commits on main.`;
      } else if (!lastCommits) {
        renderBoard(null, 'REVISION LINK STANDBY · RETRYING EVERY 5 MIN');
      }
    };

    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      refreshCommits();
      if (!this._commitsTimer) {
        this._commitsTimer = setInterval(refreshCommits, 5 * 60 * 1000);
      }
    }

    animators.push((t) => {
      syncLed.scale.setScalar(0.92 + 0.14 * Math.sin(t * 2.8));
    });

    interactables.push({
      x, y: y + 1.62, z, radius: 2.8,
      inspectObj: g,
      label: 'Inspect GitHub Commit Revision Log (Live)',
      customInspect: {
        dist: 1.32,
        kicker: 'DIETRICH DEAN’S SUITE 160 · LIVE GITHUB FEED (5-MIN SYNC)',
        title: 'Baker–Porter Station Recent GitHub Commits',
        operateLabel: 'Refresh Commits [Space]',
      },
      action: (sound) => {
        if (sound?.playEvaPodTelemetry) sound.playEvaPodTelemetry();
        else sound.playClockTick?.();
        refreshCommits();
        return lastSummary;
      },
    });

    group.add(g);
  }

  /**
   * Floor 1 Main Corridor (South Wall edge 230, x = 90.60, z = 0.305):
   * Old-school dark phosphor / retro terminal diagnostic board displaying the live
   * `ganesha.html` SYSTEM health card (Kernel, Uptime, MCE, ECC, NIC watchdog, emerge,
   * OOM kills, Hardware/I/O errors, BMC event log, root SSD wear & CMOS battery),
   * auto-updating every 5 minutes!
   */
  _buildGaneshaSystemBoard(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Vintage dark cast-iron rack housing + riveted brass corner trim (strict >= 16mm depth steps)
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.22, 0.056), this.mats.darkIron);
    housing.position.set(0, 1.58, 0.028);
    g.add(housing);

    const brassRim = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.15, 0.022), this.mats.brass);
    brassRim.position.set(0, 1.58, 0.058);
    g.add(brassRim);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.81, 1.11, 0.016), this.mats.darkIron);
    bezel.position.set(0, 1.58, 0.070);
    g.add(bezel);

    const statusLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#4ade80' })
    );
    statusLed.position.set(0.36, 1.06, 0.082);
    g.add(statusLed);

    const W = 768;
    const H = 1024;
    let c;
    let ctx = null;
    if (typeof document !== 'undefined') {
      c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      ctx = c.getContext('2d');
    } else {
      c = { width: W, height: H };
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    const screenMat = new THREE.MeshStandardMaterial({
      map: tex,
      emissive: '#ffffff',
      emissiveMap: tex,
      emissiveIntensity: 0.80,
      roughness: 0.26,
      metalness: 0.10,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.013), screenMat);
    screen.position.set(0, 1.58, 0.082);
    g.add(screen);

    const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const fmtDur = (sec) => {
      const s = Math.max(0, Math.round(Number(sec) || 0));
      const d = Math.floor(s / 86400);
      const h = Math.floor((s % 86400) / 3600);
      const m = Math.floor((s % 3600) / 60);
      if (d > 0) return `${d}d ${h}h`;
      if (h > 0) return `${h}h ${m}m`;
      return `${m}m`;
    };
    const dateClock = (unixS) => {
      if (!unixS) return '';
      const dt = new Date(unixS * 1000);
      if (Number.isNaN(dt.getTime())) return '';
      const pad = (n) => String(n).padStart(2, '0');
      return `${dt.getDate()} ${MONTHS[dt.getMonth()]} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
    };
    const dayMonth = (unixS) => {
      if (!unixS) return '';
      const dt = new Date(unixS * 1000);
      if (Number.isNaN(dt.getTime())) return '';
      return `${dt.getDate()} ${MONTHS[dt.getMonth()]}`;
    };

    const drawPill = (px, py, text, tone) => {
      const palette = {
        ok:   { stroke: '#3f7d58', fill: 'rgba(34, 92, 58, 0.28)', text: '#6ee7a0' },
        warn: { stroke: '#926c2d', fill: 'rgba(120, 83, 24, 0.28)', text: '#fcd36d' },
        bad:  { stroke: '#9b3e45', fill: 'rgba(127, 38, 46, 0.30)', text: '#fda4af' },
        dim:  { stroke: '#475569', fill: 'rgba(51, 65, 85, 0.28)',   text: '#cbd5e1' },
      }[tone || 'dim'];
      ctx.font = 'bold 17px "Courier New", monospace';
      const tw = ctx.measureText(text).width;
      const pw = tw + 26;
      const ph = 28;
      const r = 13;
      const x0 = px;
      const y0 = py - 20;
      ctx.fillStyle = palette.fill;
      ctx.strokeStyle = palette.stroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x0 + r, y0);
      ctx.lineTo(x0 + pw - r, y0);
      ctx.quadraticCurveTo(x0 + pw, y0, x0 + pw, y0 + r);
      ctx.lineTo(x0 + pw, y0 + ph - r);
      ctx.quadraticCurveTo(x0 + pw, y0 + ph, x0 + pw - r, y0 + ph);
      ctx.lineTo(x0 + r, y0 + ph);
      ctx.quadraticCurveTo(x0, y0 + ph, x0, y0 + ph - r);
      ctx.lineTo(x0, y0 + r);
      ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = palette.text;
      ctx.textAlign = 'left';
      ctx.fillText(text, x0 + 13, py);
      return pw;
    };

    let lastDoc = null;
    let lastSummary = 'GANESHA SYSTEM HEALTH (LIVE) — Connecting to ganesha.lan.cmu.edu diagnostics…';

    const renderSystemCard = (d, statusNote = '') => {
      if (!ctx) return;
      // Old-school dark slate phosphor background + subtle horizontal CRT scanlines
      ctx.fillStyle = '#0c1016';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.016)';
      for (let sy = 0; sy < H; sy += 4) {
        ctx.fillRect(0, sy, W, 1);
      }

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 14, W - 28, H - 28);

      const h = d?.health || {};
      const mce = h.mce || {};
      const wd = h.watchdog || {};
      const em = h.emerge || {};
      const sv = h.services || {};
      const ev = d?.events || {};

      let sinceEm = '';
      if (em.world && em.world.t) {
        const d0 = new Date(em.world.t * 1000);
        const d1 = new Date();
        d0.setHours(0, 0, 0, 0);
        d1.setHours(0, 0, 0, 0);
        const days = Math.round((d1 - d0) / 86400000);
        sinceEm = days <= 0 ? 'today' : (days === 1 ? 'yesterday' : `${days} days ago`);
      }

      // Top header: SYSTEM ... 23 services up · updated yesterday
      ctx.fillStyle = '#7c8a9e';
      ctx.font = 'bold 19px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('S Y S T E M  ·  G A N E S H A', 30, 52, Math.floor(W * 0.46));

      const hdrRight = (sv.started !== undefined ? `${sv.started} services up` : '') +
        (sinceEm ? ` · updated ${sinceEm}` : '');
      ctx.fillStyle = '#8b9bb0';
      ctx.font = '17px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(hdrRight || 'ganesha.lan.cmu.edu', W - 30, 52, Math.floor(W * 0.46));
      ctx.textAlign = 'left';

      if (!d || !d.ok) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '20px "Courier New", monospace';
        ctx.fillText(statusNote || 'AWAITING GANESHA TELEMETRY…', 30, 128, W - 60);
        tex.needsUpdate = true;
        return;
      }

      let cy = 96;
      const drawRule = () => {
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(28, cy);
        ctx.lineTo(W - 28, cy);
        ctx.stroke();
      };

      const drawKey = (label, ry) => {
        ctx.fillStyle = '#9aa8bc';
        ctx.font = '19px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(label, 30, ry, Math.floor(W * 0.44));
      };

      // 1. Kernel
      drawKey('Kernel', cy);
      ctx.font = '18px "Courier New", monospace';
      ctx.fillStyle = '#7c8a9e';
      ctx.textAlign = 'right';
      ctx.fillText('Gentoo · OpenRC', W - 30, cy, 220);
      const goW = ctx.measureText('Gentoo · OpenRC  ').width;
      ctx.fillStyle = '#e6edf6';
      ctx.font = 'bold 19px "Courier New", monospace';
      ctx.fillText(String(d.kernel || '—'), W - 30 - goW, cy, Math.max(120, W - 180 - goW));
      ctx.textAlign = 'left';
      cy += 22; drawRule(); cy += 36;

      // 2. Uptime
      drawKey('Uptime', cy);
      ctx.fillStyle = '#e6edf6';
      ctx.font = 'bold 20px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(fmtDur(d.uptime_s), W - 30, cy, W - 180);
      ctx.textAlign = 'left';
      cy += 22; drawRule(); cy += 38;

      // 3. Machine-check exceptions
      drawKey('Machine-check exceptions', cy);
      const mTone = mce.n_7d ? 'bad' : (mce.n_30d ? 'warn' : 'ok');
      const mPillTxt = `${mce.n_30d || 0} in 30d`;
      const mSub1 = `${mce.total || 0} since boot`;
      const mSub2 = mce.last ? `last ${dateClock(mce.last)}` : '';
      ctx.font = '17px "Courier New", monospace';
      const mRightW = ctx.measureText('  ' + mSub1).width;
      const mPillW = ctx.measureText(mPillTxt).width + 26;
      drawPill(W - 30 - mRightW - mPillW, cy, mPillTxt, mTone);
      ctx.fillStyle = '#7c8a9e';
      ctx.font = '17px "Courier New", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(mSub1, W - 30, cy);
      if (mSub2) {
        cy += 28;
        ctx.fillText(mSub2, W - 30, cy);
      }
      ctx.textAlign = 'left';
      cy += 22; drawRule(); cy += 38;

      // 4. ECC memory
      drawKey('ECC memory', cy);
      const eccTxt = mce.memory_errors === true ? 'errors logged' : 'no errors';
      const eccTone = mce.memory_errors === true ? 'bad' : 'ok';
      const eccSub = h.ecc_sensors_ok ? `${h.ecc_sensors_ok} BMC sensors ok` : '';
      ctx.font = '17px "Courier New", monospace';
      const eccSubW = eccSub ? ctx.measureText('  ' + eccSub).width : 0;
      const eccPW = ctx.measureText(eccTxt).width + 26;
      drawPill(W - 30 - eccSubW - eccPW, cy, eccTxt, eccTone);
      if (eccSub) {
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(eccSub, W - 30, cy);
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 5. NIC watchdog
      drawKey('NIC watchdog', cy);
      const wdCnt = wd.recoveries_30d || 0;
      const wdTxt = `${wdCnt} ${wdCnt === 1 ? 'recovery' : 'recoveries'} / 30d`;
      const wdTone = wd.recoveries_7d ? 'warn' : 'ok';
      ctx.font = 'bold 17px "Courier New", monospace';
      const wdPW = ctx.measureText(wdTxt).width + 26;
      const wdEvt = wd.last_event ? `${String(wd.last_event.msg || '').split(':')[0].toLowerCase()} · ${dateClock(wd.last_event.t)}` : '';
      drawPill(W - 30 - wdPW, cy, wdTxt, wdTone);
      if (wdEvt) {
        cy += 28;
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(wdEvt, W - 30, cy);
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 6. Last emerge update
      drawKey('Last emerge update', cy);
      if (em.world) {
        const w = em.world;
        const emTone = w.ok === true ? 'ok' : (w.ok === false ? 'bad' : 'warn');
        const emBadge = w.ok === true ? 'ok' : (w.ok === false ? 'failed' : 'running');
        const pw = drawPill(W - 30 - (ctx.measureText(emBadge).width + 26), cy, emBadge, emTone);
        ctx.fillStyle = '#e6edf6';
        ctx.font = 'bold 19px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(sinceEm, W - 30 - pw - 12, cy);
        const emLine2 = `${dateClock(w.t)} · ${w.merged || 0} packages` + (w.done ? ` · took ${fmtDur(w.done - w.t)}` : '');
        cy += 28;
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.fillText(emLine2, W - 30, cy);
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 7. Out-of-memory kills
      const oom = ev.oom || {};
      const sinceDay = ev.since ? dayMonth(ev.since) : 'boot';
      drawKey('Out-of-memory kills', cy);
      const oomN = oom.n || 0;
      const oomTone = oom.n_24h ? 'bad' : (oomN > 0 ? 'warn' : 'ok');
      const oomTxt = `${oomN} since ${sinceDay}`;
      ctx.font = 'bold 17px "Courier New", monospace';
      const oomPW = ctx.measureText(oomTxt).width + 26;
      drawPill(W - 30 - oomPW, cy, oomTxt, oomTone);
      if (Array.isArray(oom.recent) && oom.recent[0]) {
        const r0 = oom.recent[0];
        const mb = r0.rss ? `${Math.round(r0.rss / 1048576)} MB` : '';
        const l1 = `last ${dateClock(r0.t)} · ${r0.comm || 'proc'}${mb ? ' at ' + mb : ''}`;
        const l2 = `${r0.where ? 'in ' + r0.where : ''}${r0.user ? ' · ' + r0.user : ''}`.trim();
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '16px "Courier New", monospace';
        ctx.textAlign = 'right';
        cy += 27; ctx.fillText(l1, W - 30, cy);
        if (l2) { cy += 24; ctx.fillText(l2, W - 30, cy); }
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 8. Hardware / I/O errors
      const ioErr = ev.err || {};
      drawKey('Hardware / I/O errors', cy);
      const errN = ioErr.n || 0;
      const errTone = ioErr.n_24h ? 'bad' : (errN > 0 ? 'warn' : 'ok');
      const errTxt = `${errN} since ${sinceDay}`;
      ctx.font = 'bold 17px "Courier New", monospace';
      const errPW = ctx.measureText(errTxt).width + 26;
      drawPill(W - 30 - errPW, cy, errTxt, errTone);
      if (Array.isArray(ioErr.recent) && ioErr.recent[0]) {
        cy += 27;
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(dateClock(ioErr.recent[0].t), W - 30, cy);
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 9. BMC event log
      const sel = h.sel || {};
      drawKey('BMC event log', cy);
      const selTxt = `${sel.entries ?? '—'} entries`;
      const selSub = sel.pct !== undefined ? `${sel.pct}% full` : '';
      ctx.font = '17px "Courier New", monospace';
      const selSubW = selSub ? ctx.measureText('  ' + selSub).width : 0;
      const selPW = ctx.measureText(selTxt).width + 26;
      drawPill(W - 30 - selSubW - selPW, cy, selTxt, sel.overflow ? 'bad' : 'dim');
      if (selSub) {
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(selSub, W - 30, cy);
        ctx.textAlign = 'left';
      }
      cy += 22; drawRule(); cy += 38;

      // 10. root SSD wear
      const ssd = (d.disk || []).find((k) => k.wear_pct !== null && k.wear_pct !== undefined);
      if (ssd) {
        const ssdLbl = `${String(ssd.label || 'root').split(' · ')[0]} SSD wear`;
        drawKey(ssdLbl, cy);
        const wTxt = `${ssd.wear_pct}% of rated life used`;
        const wTone = ssd.wear_pct >= 90 ? 'bad' : (ssd.wear_pct >= 70 ? 'warn' : 'dim');
        ctx.font = 'bold 17px "Courier New", monospace';
        const wPW = ctx.measureText(wTxt).width + 26;
        drawPill(W - 30 - wPW, cy, wTxt, wTone);
        if (ssd.hours) {
          cy += 27;
          ctx.fillStyle = '#7c8a9e';
          ctx.font = '17px "Courier New", monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`${(ssd.hours / 24 / 365.25).toFixed(1)} years powered on`, W - 30, cy);
          ctx.textAlign = 'left';
        }
        cy += 22; drawRule(); cy += 38;
      }

      // 11. CMOS battery
      const vbat = ((d.ipmi || {}).volts || []).find((v) => v.n === 'VBAT');
      if (vbat && typeof vbat.v === 'number') {
        drawKey('CMOS battery', cy);
        const vbTxt = `${vbat.v.toFixed(2)} V`;
        const vbTone = vbat.v < 2.5 ? 'bad' : (vbat.v < 2.8 ? 'warn' : 'ok');
        const vbSub = '3.0 V cell';
        ctx.font = '17px "Courier New", monospace';
        const vbSubW = ctx.measureText('  ' + vbSub).width;
        const vbPW = ctx.measureText(vbTxt).width + 26;
        drawPill(W - 30 - vbSubW - vbPW, cy, vbTxt, vbTone);
        ctx.fillStyle = '#7c8a9e';
        ctx.font = '17px "Courier New", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(vbSub, W - 30, cy);
        ctx.textAlign = 'left';
      }

      // Footer
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('SRC: proofsandreasons.io/ganesha.html · POLL: 5 MIN', 30, H - 26);

      tex.needsUpdate = true;
    };

    renderSystemCard(null, 'CONNECTING TO GANESHA SYSTEM MONITOR…');

    const refreshGanesha = async () => {
      if (typeof fetch !== 'function') return;
      let doc = null;
      try {
        const res = await fetch('ganesha', { cache: 'no-store' });
        if (res.ok) doc = await res.json();
      } catch (_) {}
      if (!doc || !doc.ok) {
        try {
          const res2 = await fetch('https://photos.proofsandreasons.io/ganesha/metrics.json', { cache: 'no-store' });
          if (res2.ok) {
            const raw = await res2.json();
            if (raw) doc = { ...raw, ok: true };
          }
        } catch (_) {}
      }
      if (doc && doc.ok) {
        lastDoc = doc;
        renderSystemCard(doc);
        const up = fmtDur(doc.uptime_s);
        const svUp = doc.health?.services?.started ?? '—';
        const vbat = ((doc.ipmi || {}).volts || []).find((v) => v.n === 'VBAT');
        lastSummary = `GANESHA SYSTEM HEALTH (LIVE · 5-MIN POLL) — Kernel ${doc.kernel || '—'} · Uptime ${up} · ${svUp} services up · ECC ok · CMOS ${vbat ? vbat.v.toFixed(2) + ' V' : 'ok'}.`;
      } else if (!lastDoc) {
        renderSystemCard(null, 'SYSTEM TELEMETRY STANDBY · RETRYING EVERY 5 MIN');
      }
    };

    if (typeof window !== 'undefined' && typeof fetch === 'function') {
      refreshGanesha();
      if (!this._ganeshaTimer) {
        this._ganeshaTimer = setInterval(refreshGanesha, 5 * 60 * 1000);
      }
    }

    animators.push((t) => {
      statusLed.scale.setScalar(0.92 + 0.14 * Math.sin(t * 2.4));
    });

    interactables.push({
      x, y: y + 1.58, z, radius: 2.6,
      inspectObj: g,
      label: 'Inspect Ganesha System Health Board (Live)',
      customInspect: {
        dist: 1.18,
        kicker: 'GANESHA.LAN.CMU.EDU · SYSTEM HEALTH (5-MIN REFRESH)',
        title: 'Ganesha Host Hardware & Kernel Diagnostics',
        operateLabel: 'Refresh Diagnostics [Space]',
      },
      action: (sound) => {
        if (sound?.playEvaPodTelemetry) sound.playEvaPodTelemetry();
        else sound.playClockTick?.();
        refreshGanesha();
        return lastSummary;
      },
    });

    group.add(g);
  }

  _scatterMakingMathFlyers(x, y, z, count, group, rand) {
    this._flyerGeo = this._flyerGeo || new THREE.PlaneGeometry(0.30, 0.40);
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this._flyerGeo, this._mathFlyerMat(rand() < 0.7 ? 0 : 1));
      m.rotation.x = -Math.PI / 2;
      m.rotation.z = rand() * Math.PI * 2;
      m.position.set(x + (rand() - 0.5) * 1.1, y + 0.016 + i * 0.002, z + (rand() - 0.5) * 1.1);
      group.add(m);
    }
  }

  _placeFloorCorrespondence(flObj, floorId, reservedPts, group, interactables, yAt, rand) {
    // Assign dropped letters to their historically appropriate floor & wing!
    const byFloor = {
      '1': [
        { id: 'letter_hornbostel_hamerschlag_1914', match: (r) => r.spaceType === 'corridor' && r.areaSqFt > 2000, fallbackX: 118.0 },
        { id: 'letter_warden_grad_lounge_evac', match: (r) => r.spaceType === 'corridor' && r.areaSqFt > 2000, fallbackX: 129.5 },
        { id: 'letter_glymour_scott_seidenfeld_1986', match: (r) => (r.dept || '').toLowerCase().includes('philosophy') && r.areaSqFt >= 140 },
        { id: 'letter_scott_glymour_1987', match: (r) => (r.dept || '').toLowerCase().includes('philosophy') && r.areaSqFt >= 125 },
        { id: 'letter_seidenfeld_kadane_glymour_1989', match: (r) => (r.dept || '').toLowerCase().includes('philosophy') || (r.dept || '').toLowerCase().includes('statistics') },
        { id: 'letter_blum_rudich_1988', match: (r) => (r.dept || '').toLowerCase().includes('philosophy') || r.areaSqFt >= 150 },
        { id: 'letter_cohen_scott_1963', match: (r) => (r.dept || '').toLowerCase().includes('philosophy') || (r.dept || '').toLowerCase().includes('statistics') || r.areaSqFt >= 155 },
        { id: 'letter_hamerschlag_carnegie_1904', match: (r) => (r.dept || '').toLowerCase().includes('dean') && r.areaSqFt >= 140 },
        { id: 'letter_teare_everard_1952', match: (r) => (r.dept || '').toLowerCase().includes('civil') || r.areaSqFt >= 165 },
        { id: 'letter_fenves_au_1966', match: (r) => (r.dept || '').toLowerCase().includes('civil') && r.areaSqFt >= 135 },
        { id: 'letter_hopper_perlis_1959', match: (r) => r.id === '100' || (r.spaceType === 'corridor' && r.areaSqFt > 2000), fallbackX: -54.0 },
      ],
      '2': [
        { id: 'letter_degroot_fienberg_kadane_1974', match: (r) => (r.dept || '').toLowerCase().includes('statistics') && r.areaSqFt >= 150 },
        { id: 'letter_fienberg_degroot_1980', match: (r) => (r.dept || '').toLowerCase().includes('statistics') && r.areaSqFt >= 130 },
        { id: 'letter_kadane_degroot_seidenfeld_1984', match: (r) => (r.dept || '').toLowerCase().includes('statistics') || (r.dept || '').toLowerCase().includes('philosophy') },
        { id: 'letter_march_simon_cyert_1958', match: (r) => (r.dept || '').toLowerCase().includes('social & decision') && r.areaSqFt >= 150 },
        { id: 'letter_modigliani_miller_simon_1958', match: (r) => (r.dept || '').toLowerCase().includes('social & decision') || r.areaSqFt >= 160 },
        { id: 'letter_cyert_simon_1972', match: (r) => (r.dept || '').toLowerCase().includes('dean') || (r.dept || '').toLowerCase().includes('social & decision') },
        { id: 'letter_borenstein_morris_1986', match: (r) => (r.dept || '').toLowerCase().includes('english') || (r.dept || '').toLowerCase().includes('cluster') || r.areaSqFt >= 180 },
        { id: 'letter_avie_rashid_1989', match: (r) => (r.dept || '').toLowerCase().includes('languages') || (r.dept || '').toLowerCase().includes('english') || r.areaSqFt >= 175 },
        { id: 'letter_fahlman_steele_1982', match: (r) => (r.dept || '').toLowerCase().includes('english') || (r.dept || '').toLowerCase().includes('history') || r.areaSqFt >= 165 },
        { id: 'letter_perlis_simon_cyert_1965', match: (r) => r.spaceType === 'corridor' && r.areaSqFt > 2000, fallbackX: 12.0 },
        { id: 'letter_perlis_epigrams_1981', match: (r) => (r.dept || '').toLowerCase().includes('history') || (r.dept || '').toLowerCase().includes('english') || r.areaSqFt >= 190 },
      ],
      '3': [
        { id: 'letter_simon_newell_1955', match: (r) => r.id === '339' || ((r.dept || '').toLowerCase().includes('psychology') && r.areaSqFt >= 160) },
        { id: 'letter_anderson_newell_1983', match: (r) => (r.dept || '').toLowerCase().includes('psychology') && r.areaSqFt >= 170 },
        { id: 'letter_chase_simon_1972', match: (r) => (r.dept || '').toLowerCase().includes('psychology') && r.areaSqFt >= 135 },
        { id: 'letter_berliner_newell_1985', match: (r) => (r.dept || '').toLowerCase().includes('psychology') || r.areaSqFt >= 155 },
        { id: 'letter_simon_dorothea_1969', match: (r) => (r.dept || '').toLowerCase().includes('psychology') || (r.dept || '').toLowerCase().includes('social & decision') || r.areaSqFt >= 145 },
        { id: 'letter_newell_unified_1990', match: (r) => (r.dept || '').toLowerCase().includes('psychology') || r.areaSqFt >= 140 },
      ],
      '4': [
        { id: 'letter_w3vc_sputnik_1957', match: (r) => r.areaSqFt >= 120 },
      ],
      'A': [
        { id: 'letter_zener_teare_1956', match: (r) => ((r.dept || '').toLowerCase().includes('civil') || (r.dept || '').toLowerCase().includes('mechanical')) && r.areaSqFt >= 160 },
        { id: 'letter_mullins_metallurgy_1963', match: (r) => ((r.dept || '').toLowerCase().includes('civil') || (r.dept || '').toLowerCase().includes('mechanical')) && r.areaSqFt >= 150 },
        { id: 'letter_rashid_satya_1984', match: (r) => (r.dept || '').toLowerCase().includes('cabling') || (r.dept || '').toLowerCase().includes('network') || (r.spaceType === 'corridor' && r.areaSqFt > 1000) },
        { id: 'letter_wulf_bell_1974', match: (r) => (r.dept || '').toLowerCase().includes('electrical') || r.areaSqFt >= 170 },
        { id: 'letter_reddy_newell_1975', match: (r) => (r.dept || '').toLowerCase().includes('electrical') || (r.dept || '').toLowerCase().includes('civil') || r.areaSqFt >= 180 },
        { id: 'letter_thorpe_kanade_1986', match: (r) => (r.dept || '').toLowerCase().includes('civil') || (r.dept || '').toLowerCase().includes('mechanical') || r.areaSqFt >= 165 },
      ],
      'B': [
        { id: 'letter_newell_perlis_1958', match: (r) => ((r.dept || '').toLowerCase().includes('electrical') || r.spaceType === 'corridor') && r.areaSqFt >= 140 },
        { id: 'letter_hornbostel_mason_1913', match: (r) => r.areaSqFt >= 120 },
        { id: 'letter_stern_estermann_1936', match: (r) => r.areaSqFt >= 125 },
      ],
    };

    const specs = byFloor[floorId] || [];
    const usedRooms = new Set();
    if (floorId === '1') usedRooms.add('161F'); // Sealed hard-vacuum asteroid room!
    for (const sp of specs) {
      const letter = DROPPED_LETTERS.find((l) => l.id === sp.id);
      if (!letter) continue;

      let chosenPt = null;
      if (sp.fallbackX !== undefined) {
        const corr = flObj.rooms.find((r) => sp.match(r));
        if (corr) {
          const ivs = this._findCorridorZIntervals(corr.polygon, sp.fallbackX);
          if (ivs.length > 0) {
            const [zA, zB] = ivs[0];
            const zMid = (zA + zB) * 0.5 + (zB - zA) * 0.22;
            if (this._pointInPoly(sp.fallbackX, zMid, corr.polygon)) {
              chosenPt = { x: sp.fallbackX, z: zMid };
            }
          }
        }
      }

      if (!chosenPt) {
        for (const r of flObj.rooms) {
          if (usedRooms.has(r.id) || !sp.match(r)) continue;
          const anc = this._bestRoomAnchor(r, 0.72, 1.05);
          if (!anc) continue;
          // Offset slightly from room center so dropped letter sits beside room furniture rather than underneath it
          const lx = anc.x + 0.62;
          const lz = anc.z + 0.38;
          const pt = this._pointInPoly(lx, lz, r.polygon) ? { x: lx, z: lz } : { x: anc.x, z: anc.z };
          if (reservedPts.some(([rx, rz]) => Math.hypot(pt.x - rx, pt.z - rz) < 2.2)) continue;
          usedRooms.add(r.id);
          chosenPt = pt;
          break;
        }
      }

      if (chosenPt) {
        this.antiquities.buildDroppedLetter(
          chosenPt.x,
          yAt(chosenPt.x),
          chosenPt.z,
          rand() * Math.PI * 2,
          letter,
          group,
          interactables
        );
      }
    }
  }

  /**
   * Dense perimeter & interior industrial junk for all mechanical, utility, and telecom spaces:
   *   - Slotted-steel spare-parts shelving racks, 55-gallon oil/coolant drums & hand pumps,
   *     chained compressed-gas cylinders & pipe-vise workbenches, open knife-switch breaker cabinets,
   *     skidded pump/HVAC duct pallets, custodial step-ladders & fluorescent-tube cartons,
   *     stacked flanged steam pipes, and telecom cross-connect frames!
   */
  _decorateMechanicalSpace(room, flObj, floorId, reservedPts, group, animators, interactables, yAt, rand) {
    if (!room.edges || room.edges.length === 0 || room.areaSqFt < 30) return;

    const placedPts = [];
    const doorPts = [];
    for (const e of room.edges) {
      if (!e.openings || e.len < 0.1) continue;
      for (const op of e.openings) {
        doorPts.push([
          e.x1 + (e.x2 - e.x1) * op.t,
          e.z1 + (e.z2 - e.z1) * op.t,
        ]);
      }
    }

    const isTelecom = room.spaceType === 'telecom' || String(room.dept || '').toLowerCase().includes('telecom');
    const isUtility = room.spaceType === 'utility';
    let baySlot = Math.floor(rand() * 8);

    // 1. Perimeter wall racks, drums, breaker boxes, pipe stacks & workbenches along solid wall spans
    for (const edge of room.edges) {
      if (edge.len < 1.35) continue;
      if (edge.neighbor != null && flObj && flObj.rooms[edge.neighbor]) {
        const nb = flObj.rooms[edge.neighbor];
        if ((nb.spaceType === 'corridor' || nb.spaceType === 'stairway') && (edge.openings || []).some((o) => o.kind !== 'door')) {
          continue;
        }
      }
      const dx = (edge.x2 - edge.x1) / edge.len;
      const dz = (edge.z2 - edge.z1) / edge.len;
      const inx = -edge.nx;
      const inz = -edge.nz;
      const faceYaw = Math.atan2(inx, inz);

      const blocked = [];
      for (const op of (edge.openings || [])) {
        const half = Math.min(op.width * 0.5, edge.len * 0.48) + 0.95;
        blocked.push([op.t * edge.len - half, op.t * edge.len + half]);
      }
      blocked.sort((a, b) => a[0] - b[0]);

      const spans = [];
      let cur = 0.30;
      for (const [b0, b1] of blocked) {
        if (b0 - cur >= 1.35) spans.push([cur, b0]);
        if (b1 > cur) cur = b1;
      }
      if (edge.len - 0.30 - cur >= 1.35) spans.push([cur, edge.len - 0.30]);

      for (const [s0, s1] of spans) {
        const spanLen = s1 - s0;
        const count = Math.max(1, Math.floor(spanLen / 4.2));
        for (let k = 0; k < count; k++) {
          const s = s0 + ((k + 0.5) / count) * spanLen;
          const px = edge.x1 + dx * s + inx * 0.38;
          const pz = edge.z1 + dz * s + inz * 0.38;
          if (!this._pointInPoly(px, pz, room.polygon)) continue;
          if (!this._pointInPoly(px + inx * 0.85, pz + inz * 0.85, room.polygon)) continue;
          if (reservedPts.some(([rx, rz]) => Math.hypot(px - rx, pz - rz) < 2.25)) continue;
          if (doorPts.some(([ox, oz]) => Math.hypot(px - ox, pz - oz) < 1.15)) continue;
          if (placedPts.some(([qx, qz]) => Math.hypot(px - qx, pz - qz) < 2.15)) continue;

          placedPts.push([px, pz]);
          let bayKind = baySlot % 8;
          baySlot++;
          if (isTelecom && baySlot % 2 === 0) bayKind = 7;
          else if (isUtility && baySlot % 2 === 0) bayKind = 5;

          this._buildMaintenanceWallBay(px, yAt(px), pz, faceYaw, bayKind, group, interactables, rand);
        }
      }
    }

    // 2. Extra interior pallet / crate / drum islands inside cavernous mechanical halls (>= 380 sf: C1, B1/B1A/B1B, B50, A14, 455J)
    if (room.areaSqFt >= 380) {
      let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const [vx, vz] of room.polygon) {
        if (vx < minX) minX = vx;
        if (vx > maxX) maxX = vx;
        if (vz < minZ) minZ = vz;
        if (vz > maxZ) maxZ = vz;
      }
      const targetIslands = Math.min(5, Math.floor(room.areaSqFt / 340));
      let builtIslands = 0;
      for (let att = 0; att < targetIslands * 9 && builtIslands < targetIslands; att++) {
        const ix = minX + 1.4 + rand() * Math.max(0.5, (maxX - minX) - 2.8);
        const iz = minZ + 1.4 + rand() * Math.max(0.5, (maxZ - minZ) - 2.8);
        const pad = 1.15;
        if (
          !this._pointInPoly(ix, iz, room.polygon) ||
          !this._pointInPoly(ix - pad, iz, room.polygon) ||
          !this._pointInPoly(ix + pad, iz, room.polygon) ||
          !this._pointInPoly(ix, iz - pad, room.polygon) ||
          !this._pointInPoly(ix, iz + pad, room.polygon)
        ) continue;
        if (reservedPts.some(([rx, rz]) => Math.hypot(ix - rx, iz - rz) < 2.85)) continue;
        if (doorPts.some(([ox, oz]) => Math.hypot(ix - ox, iz - oz) < 1.95)) continue;
        if (placedPts.some(([qx, qz]) => Math.hypot(ix - qx, iz - qz) < 3.10)) continue;

        placedPts.push([ix, iz]);
        const iyaw = rand() * Math.PI * 2;
        this._buildMaintenanceWallBay(ix, yAt(ix), iz, iyaw, (att % 2 === 0 ? 4 : 1), group, interactables, rand);
        builtIslands++;
      }
    }
  }

  _buildMaintenanceWallBay(x, y, z, yaw, bayKind, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    if (bayKind === 0) {
      // Bay 0: 4-tier slotted-steel industrial shelving rack crammed with spare valves, boxes, copper coils & carboys
      const rw = 1.14, rh = 1.84, rd = 0.42;
      for (const sx of [-rw * 0.48, rw * 0.48]) {
        for (const sz of [-rd * 0.46, rd * 0.46]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.036, rh, 0.036), this.mats.darkIron);
          post.position.set(sx, rh * 0.5, sz - 0.10);
          g.add(post);
        }
      }
      for (const sy of [0.16, 0.68, 1.22, 1.76]) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.028, rd), this.mats.darkIron);
        shelf.position.set(0, sy, -0.10);
        g.add(shelf);
      }
      // Spare parts clutter across the 4 shelves
      const boxA = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.30), this.mats.cardboard);
      boxA.position.set(-0.28, 0.30, -0.10);
      boxA.rotation.y = 0.14;
      const boxB = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.28), this.mats.crateWood);
      boxB.position.set(0.24, 0.81, -0.09);
      boxB.rotation.y = -0.18;
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 7, 14), this.mats.copper);
      coil.rotation.x = Math.PI * 0.5;
      coil.position.set(0.24, 0.20, -0.08);
      const can1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 9), this.mats.suitAccent);
      can1.position.set(-0.26, 0.81, -0.10);
      const can2 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.19, 9), this.mats.mercury);
      can2.position.set(-0.08, 0.79, -0.06);
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.28, 9), this.mats.amberFlask);
      jar.position.set(-0.18, 1.38, -0.10);
      const gear = new THREE.Mesh(this.geos.gearSmall, this.mats.brass);
      gear.rotation.x = Math.PI * 0.5;
      gear.position.set(0.26, 1.27, -0.08);
      const topBox = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.30), this.mats.cardboard);
      topBox.position.set(0.06, 1.90, -0.10);
      topBox.rotation.z = 0.08;
      g.add(boxA, boxB, coil, can1, can2, jar, gear, topBox);

      // Spilled bin of brass fittings on the floor in front of the rack
      for (let f = 0; f < 6; f++) {
        const fit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.048, 6), f % 2 ? this.mats.brass : this.mats.copper);
        fit.rotation.z = Math.PI * 0.5;
        fit.rotation.y = rand() * Math.PI * 2;
        fit.position.set(-0.25 + rand() * 0.55, 0.024, 0.18 + rand() * 0.24);
        g.add(fit);
      }
    } else if (bayKind === 1) {
      // Bay 1: Pair of 55-gallon oil/coolant drums (one upright with rotary transfer pump, one on its side) + oil stain
      const stain = new THREE.Mesh(new THREE.CircleGeometry(0.52, 14), this.mats.oilStain);
      stain.rotation.x = -Math.PI * 0.5;
      stain.position.set(0.06, 0.022, 0.08);
      g.add(stain);

      const drum1 = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.86, 14), this.mats.darkIron);
      drum1.position.set(-0.30, 0.43, -0.04);
      g.add(drum1);
      for (const ry of [0.28, 0.58]) {
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.014, 6, 16), this.mats.brass);
        rib.rotation.x = Math.PI * 0.5;
        rib.position.set(-0.30, ry, -0.04);
        g.add(rib);
      }
      // Hand-crank rotary drum pump & curved spout
      const pumpPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 7), this.mats.copper);
      pumpPipe.position.set(-0.22, 1.10, -0.04);
      const pumpBody = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.045, 10), this.mats.suitAccent);
      pumpBody.rotation.z = Math.PI * 0.5;
      pumpBody.position.set(-0.22, 1.24, -0.04);
      g.add(pumpPipe, pumpBody);

      // Second 55-gallon drum lying horizontally on wooden chocks + red metal Mechanic's tool chest
      const drum2 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.84, 14), this.mats.copper);
      drum2.rotation.z = Math.PI * 0.5;
      drum2.rotation.y = 0.22;
      drum2.position.set(0.32, 0.27, 0.02);
      const toolBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.22), this.mats.suitAccent);
      toolBox.position.set(0.18, 0.11, 0.36);
      toolBox.rotation.y = -0.35;
      g.add(drum2, toolBox);
    } else if (bayKind === 2) {
      // Bay 2: Pipefitter's scarred oak workbench + cast-iron pipe vise + chained compressed-gas cylinders
      const benchTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.065, 0.50), this.mats.oak);
      benchTop.position.set(-0.14, 0.82, -0.06);
      g.add(benchTop);
      for (const sx of [-0.60, 0.32]) {
        for (const sz of [-0.26, 0.14]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.80, 0.055), this.mats.darkIron);
          leg.position.set(sx, 0.40, sz);
          g.add(leg);
        }
      }
      // Yoke pipe vise clamping a length of iron pipe + heavy wrench
      const vise = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.14), this.mats.suitAccent);
      vise.position.set(0.24, 0.96, 0.10);
      const clampedPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.92, 8), this.mats.darkIron);
      clampedPipe.rotation.z = Math.PI * 0.5;
      clampedPipe.position.set(0.08, 0.96, 0.10);
      g.add(vise, clampedPipe);

      // Pair of tall compressed-gas welding cylinders beside the bench
      for (let c = 0; c < 2; c++) {
        const h = c === 0 ? 1.36 : 1.18;
        const cyl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.105, 0.105, h - 0.12, 12),
          c === 0 ? this.mats.darkIron : this.mats.copper
        );
        cyl.position.set(0.54 + c * 0.23, (h - 0.12) * 0.5, -0.08 + c * 0.05);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), c === 0 ? this.mats.darkIron : this.mats.copper);
        dome.position.set(0.54 + c * 0.23, h - 0.12, -0.08 + c * 0.05);
        const reg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.11, 8), this.mats.brass);
        reg.position.set(0.54 + c * 0.23, h + 0.01, -0.08 + c * 0.05);
        g.add(cyl, dome, reg);
      }
    } else if (bayKind === 3) {
      // Bay 3: Open dead electrical knife-switch / breaker cabinets + wooden cable spools & armored conduit loops
      const cab1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.84, 0.16), this.mats.darkIron);
      cab1.position.set(-0.26, 1.46, -0.22);
      const openDoor = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.80, 0.020), this.mats.darkIron);
      openDoor.position.set(-0.46, 1.46, 0.02);
      openDoor.rotation.y = -1.05;
      g.add(cab1, openDoor);

      // Exposed copper busbars inside open breaker box
      for (let b = 0; b < 3; b++) {
        const bus = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.58, 0.022), this.mats.copper);
        bus.position.set(-0.36 + b * 0.10, 1.46, -0.13);
        g.add(bus);
      }
      const cab2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.14), this.mats.darkIron);
      cab2.position.set(0.32, 1.54, -0.22);
      g.add(cab2);

      // Wooden cable drum + coiled BX conduit on the floor
      for (const fy of [-0.14, 0.14]) {
        const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.028, 12), this.mats.crateWood);
        flange.rotation.z = Math.PI * 0.5;
        flange.rotation.y = 0.4;
        flange.position.set(0.08 + Math.cos(0.4) * fy, 0.28, 0.06 - Math.sin(0.4) * fy);
        g.add(flange);
      }
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.25, 10), this.mats.copper);
      core.rotation.z = Math.PI * 0.5;
      core.rotation.y = 0.4;
      core.position.set(0.08, 0.28, 0.06);
      g.add(core);
    } else if (bayKind === 4) {
      // Bay 4: Skidded wooden pallet carrying a torn-down cast-iron volute pump, copper motor stator & sheet-metal HVAC ducting
      const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.11, 0.78), this.mats.crateWood);
      pallet.position.set(0, 0.055, 0.04);
      g.add(pallet);

      // Torn-down centrifugal pump volute + motor housing + detached brass impeller
      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.42, 12), this.mats.darkIron);
      motor.rotation.z = Math.PI * 0.5;
      motor.position.set(-0.20, 0.30, -0.04);
      const volute = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.075, 8, 14), this.mats.copper);
      volute.position.set(0.10, 0.31, -0.04);
      const impeller = new THREE.Mesh(this.geos.gearMed, this.mats.brass);
      impeller.rotation.x = Math.PI * 0.5;
      impeller.position.set(0.28, 0.15, 0.20);
      g.add(motor, volute, impeller);

      // Galvanized sheet-metal HVAC duct section stacked askew beside pallet
      const duct = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.64), this.mats.mercury);
      duct.position.set(0.32, 0.29, -0.06);
      duct.rotation.set(0.06, 0.28, 0.12);
      const ductHole = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.30, 0.66), this.mats.darkIron);
      ductHole.position.set(0.32, 0.29, -0.06);
      ductHole.rotation.set(0.06, 0.28, 0.12);
      g.add(duct, ductHole);
    } else if (bayKind === 5) {
      // Bay 5: Custodial & grounds stockpile — folded wooden step-ladder, spare fluorescent tubes carton, sacks & push-broom
      for (const lx of [-0.18, 0.18]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.72, 0.065), this.mats.oak);
        rail.position.set(-0.34 + lx, 0.84, -0.14);
        rail.rotation.x = 0.15;
        g.add(rail);
      }
      for (let r = 0; r < 5; r++) {
        const rung = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.055), this.mats.oak);
        rung.position.set(-0.34, 0.28 + r * 0.30, -0.04 - r * 0.045);
        rung.rotation.x = 0.15;
        g.add(rung);
      }
      // Carton of spare glass fluorescent tubes + burlap/canvas supply sacks + wide push-broom
      const tubeBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.22), this.mats.cardboard);
      tubeBox.position.set(0.18, 0.34, -0.06);
      tubeBox.rotation.z = -0.08;
      g.add(tubeBox);
      for (let t = 0; t < 4; t++) {
        const fTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.08, 7), this.mats.glassTube);
        fTube.position.set(0.14 + (t % 2) * 0.07, 0.58, -0.09 + Math.floor(t / 2) * 0.07);
        fTube.rotation.z = -0.08;
        g.add(fTube);
      }
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), this.mats.suitCanvas);
      sack.scale.set(1.15, 0.68, 0.92);
      sack.position.set(0.38, 0.14, 0.18);
      const broomStick = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.42, 7), this.mats.oak);
      broomStick.position.set(0.46, 0.70, -0.12);
      broomStick.rotation.set(0.18, 0, 0.10);
      const broomHead = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.095), this.mats.mahogany);
      broomHead.position.set(0.39, 0.042, 0.02);
      broomHead.rotation.y = 0.35;
      g.add(sack, broomStick, broomHead);
    } else if (bayKind === 6) {
      // Bay 6: Wall-mounted spare pipe rack + insulated steam manifold + red/brass gate-valve wheels
      for (const bx of [-0.46, 0.46]) {
        const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.65, 0.045), this.mats.darkIron);
        stanchion.position.set(bx, 0.82, -0.22);
        g.add(stanchion);
        for (const by of [0.48, 0.96, 1.44]) {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.28), this.mats.darkIron);
          arm.position.set(bx, by, -0.10);
          g.add(arm);
        }
      }
      for (const [py, pMat, pRad] of [[0.52, this.mats.darkIron, 0.038], [1.00, this.mats.copper, 0.028], [1.48, this.mats.suitCanvas, 0.046]]) {
        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(pRad, pRad, 1.32, 9), pMat);
        pipe.rotation.z = Math.PI * 0.5;
        pipe.position.set(0, py, -0.06);
        g.add(pipe);
      }
      for (let w = 0; w < 2; w++) {
        const wh = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.016, 7, 14), w === 0 ? this.mats.suitAccent : this.mats.brass);
        wh.rotation.x = Math.PI * 0.46;
        wh.position.set(-0.22 + w * 0.44, 0.032 + w * 0.015, 0.18);
        g.add(wh);
      }
    } else {
      // Bay 7: Telecom / relay cross-connect rack + tangled patch bundles, discarded chassis & schematic sheets
      for (const sx of [-0.36, 0.36]) {
        const upright = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.92, 0.12), this.mats.darkIron);
        upright.position.set(sx, 0.96, -0.12);
        g.add(upright);
      }
      for (let p = 0; p < 5; p++) {
        const panel = new THREE.Mesh(
          new THREE.BoxGeometry(0.68, 0.22, 0.16),
          p % 2 === 0 ? this.mats.darkIron : this.mats.brass
        );
        panel.position.set(0, 0.42 + p * 0.32, -0.12);
        g.add(panel);
      }
      // Tangled patch cable loops + discarded oscilloscope/terminal chassis on floor
      for (let c = 0; c < 3; c++) {
        const loop = new THREE.Mesh(
          new THREE.TorusGeometry(0.14 + c * 0.03, 0.011, 6, 14, Math.PI * 1.25),
          c === 0 ? this.mats.copper : (c === 1 ? this.mats.suitAccent : this.mats.blueprint)
        );
        loop.position.set(-0.18 + c * 0.18, 0.95 - c * 0.14, 0.02);
        loop.rotation.z = Math.PI * 0.85;
        g.add(loop);
      }
      const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.36), this.mats.suitCanvas);
      chassis.position.set(0.18, 0.13, 0.22);
      chassis.rotation.y = -0.32;
      g.add(chassis);
      for (let s = 0; s < 3; s++) {
        const sh = new THREE.Mesh(this.setpieces._sheetGeo, this.mats.parchment);
        sh.rotation.x = -Math.PI * 0.5;
        sh.rotation.z = rand() * Math.PI * 2;
        sh.position.set(-0.34 + rand() * 0.68, 0.028 + s * 0.006, 0.14 + rand() * 0.28);
        g.add(sh);
      }
    }

    if (rand() < 0.35) {
      interactables.push({
        x,
        y: y + 0.95,
        z,
        radius: 2.25,
        inspectObj: g,
        label: 'Inspect Maintenance Stockpile',
        action: (sound) => {
          sound.playLeverClunk();
          const msgs = [
            'Slotted-steel FMS shelving crammed with spare bronze gate valves, gaskets, copper coils, and 1960s boiler tags.',
            '55-gallon steam-cylinder oil drums, rotary hand pump, and a pipefitter’s toolbox coated in cold mineral grease.',
            'De-energized knife-switch distribution box, armored BX conduit spools, and spare steam-trap assemblies.',
          ];
          return msgs[bayKind % msgs.length];
        },
      });
    }

    group.add(g);
  }

  _buildMaintenanceClosetJunk(x, y, z, yaw, compact, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Stacked supply crates, galvanized bucket, coiled copper tubing, red tool chest & spare valves
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(compact ? 0.52 : 0.68, 0.44, compact ? 0.40 : 0.48),
      this.mats.crateWood
    );
    crate.position.set(compact ? 0 : -0.14, 0.22, -0.06);
    g.add(crate);

    const toolChest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.22), this.mats.suitAccent);
    toolChest.position.set(compact ? 0.02 : -0.12, 0.54, -0.04);
    toolChest.rotation.y = 0.24;
    g.add(toolChest);

    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 7, 14), this.mats.copper);
    coil.rotation.x = Math.PI * 0.5;
    coil.position.set(compact ? 0.12 : 0.32, 0.026, 0.18);
    g.add(coil);

    if (!compact) {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.68, 12), this.mats.darkIron);
      drum.position.set(0.36, 0.34, -0.10);
      const stain = new THREE.Mesh(new THREE.CircleGeometry(0.36, 12), this.mats.oilStain);
      stain.rotation.x = -Math.PI * 0.5;
      stain.position.set(0.18, 0.022, 0.06);
      g.add(drum, stain);
    }

    interactables.push({
      x,
      y: y + 0.65,
      z,
      radius: 2.1,
      inspectObj: g,
      label: 'Inspect Utility Closet Supplies',
      action: (sound) => {
        sound.playLeverClunk();
        return 'Facilities maintenance crate, machinist’s red tool chest, and coiled copper steam-line tubing.';
      },
    });
    group.add(g);
  }

  /**
   * Room C4 Landmark — Severed Hamerschlag Hall Steam-Tunnel Pressure Bulkhead:
   * Heavy riveted steel submarine-style bulkhead sealing the north Porter-to-Hamerschlag
   * underground steam tunnel, complete with a quartz deep-space viewport showing the sheared
   * tunnel mains outside the hull, capped 12-inch insulated steam headers, and an interactive
   * spoked brass dogging handwheel.
   */
  _buildHamerschlagTunnelBulkhead(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Stenciled brass tunnel-portal bulkhead plaque (CanvasTexture)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 128;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#1d1914';
    pCtx.fillRect(0, 0, 512, 128);
    pCtx.strokeStyle = '#c89e46';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(6, 6, 500, 116);
    pCtx.fillStyle = '#f2d488';
    pCtx.font = 'bold 20px "Courier New", monospace';
    pCtx.textAlign = 'center';
    pCtx.fillText('STEAM TUNNEL C-4 · TO HAMERSCHLAG HALL', 256, 44, 488);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'bold 15px "Courier New", monospace';
    pCtx.fillText('SEVERED AT ORBITAL LIFT · BULKHEAD SEALED', 256, 76, 488);
    pCtx.fillStyle = '#f87171';
    pCtx.font = 'bold 14px "Courier New", monospace';
    pCtx.fillText('EXTERIOR PRESSURE: 0.000 PSIA (HARD VACUUM)', 256, 104, 488);
    const plaqueTex = new THREE.CanvasTexture(pCanvas);
    plaqueTex.colorSpace = THREE.SRGBColorSpace;
    const plaqueMat = new THREE.MeshStandardMaterial({
      map: plaqueTex,
      roughness: 0.42,
      metalness: 0.35,
    });

    // Recessed starfield, guillotined brick tunnel arch, STA. 3+80 N flange & Saturn L4 sightline behind the quartz porthole
    const vCanvas = document.createElement('canvas');
    vCanvas.width = 384;
    vCanvas.height = 384;
    const vCtx = vCanvas.getContext('2d');
    const vGrd = vCtx.createRadialGradient(192, 192, 16, 192, 192, 186);
    vGrd.addColorStop(0, '#0b1222');
    vGrd.addColorStop(0.72, '#050811');
    vGrd.addColorStop(1, '#010205');
    vCtx.fillStyle = vGrd;
    vCtx.fillRect(0, 0, 384, 384);
    for (let s = 0; s < 58; s++) {
      const sx = (s * 97 + 29) % 352 + 16;
      const sy = (s * 151 + 43) % 352 + 16;
      vCtx.fillStyle = s % 7 === 0 ? '#fde68a' : (s % 5 === 0 ? '#bae6fd' : '#f8fafc');
      vCtx.beginPath();
      vCtx.arc(sx, sy, s % 6 === 0 ? 2.1 : 1.2, 0, Math.PI * 2);
      vCtx.fill();
    }
    // Distant Saturn ring plane & tiny L4 (+60°) Trojan star beyond the severed steam-tunnel vault
    vCtx.save();
    vCtx.translate(152, 146);
    vCtx.rotate(-0.24);
    vCtx.strokeStyle = 'rgba(245, 217, 142, 0.68)';
    vCtx.lineWidth = 3;
    vCtx.beginPath(); vCtx.ellipse(0, 0, 34, 10, 0, 0, Math.PI * 2); vCtx.stroke();
    vCtx.fillStyle = '#e8cb84';
    vCtx.beginPath(); vCtx.arc(0, 0, 12, 0, Math.PI * 2); vCtx.fill();
    vCtx.restore();
    vCtx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
    vCtx.lineWidth = 1.4;
    vCtx.beginPath(); vCtx.arc(248, 132, 6, 0, Math.PI * 2); vCtx.stroke();
    vCtx.fillStyle = '#67e8f9';
    vCtx.font = 'bold 10.5px "Courier New", monospace';
    vCtx.fillText('L4 (+60°)', 222, 152, 68);

    // Guillotined 1912 red-brick steam-tunnel masonry arch ring framing the vacuum void
    vCtx.strokeStyle = '#6b291a';
    vCtx.lineWidth = 26;
    vCtx.beginPath();
    vCtx.arc(192, 196, 156, -Math.PI * 0.92, -Math.PI * 0.08);
    vCtx.stroke();
    vCtx.strokeStyle = 'rgba(217, 155, 78, 0.36)';
    vCtx.lineWidth = 3;
    vCtx.beginPath();
    vCtx.arc(192, 196, 142, -Math.PI * 0.90, -Math.PI * 0.10);
    vCtx.stroke();

    // Twin sheared 12-inch cast-iron campus steam mains + riveted STA. 3+80 N survey plate
    vCtx.fillStyle = '#272b33';
    vCtx.strokeStyle = '#94a3b8';
    vCtx.lineWidth = 2;
    vCtx.fillRect(72, 232, 92, 26);
    vCtx.strokeRect(72, 232, 92, 26);
    vCtx.fillRect(220, 238, 92, 26);
    vCtx.strokeRect(220, 238, 92, 26);

    vCtx.fillStyle = '#241a0d';
    vCtx.strokeStyle = '#d4a64a';
    vCtx.lineWidth = 2;
    vCtx.fillRect(96, 276, 192, 34);
    vCtx.strokeRect(96, 276, 192, 34);
    vCtx.fillStyle = '#fde68a';
    vCtx.font = 'bold 11px "Courier New", monospace';
    vCtx.textAlign = 'center';
    vCtx.fillText('STA. 3+80 N · TO STATION B', 192, 297, 180);
    vCtx.textAlign = 'left';
    const voidTex = new THREE.CanvasTexture(vCanvas);
    voidTex.colorSpace = THREE.SRGBColorSpace;
    const voidMat = new THREE.MeshBasicMaterial({ map: voidTex });

    // 2. Arched cast-iron bulkhead frame & riveted steel pressure door (strictly staggered along +Z)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 24), this.mats.darkIron);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.set(0, 1.38, 0.05);
    g.add(collar);

    const rimTorus = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.045, 10, 28), this.mats.brass);
    rimTorus.position.set(0, 1.38, 0.10);
    g.add(rimTorus);

    // 16 perimeter brass rivets & 6 radial dogging clamps
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const riv = new THREE.Mesh(new THREE.SphereGeometry(0.018, 7, 6), this.mats.brass);
      riv.position.set(Math.cos(a) * 0.82, 1.38 + Math.sin(a) * 0.82, 0.14);
      g.add(riv);
    }
    for (let d = 0; d < 6; d++) {
      const a = (d / 6) * Math.PI * 2 + 0.25;
      const dog = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.038, 0.045), this.mats.copper);
      dog.position.set(Math.cos(a) * 0.76, 1.38 + Math.sin(a) * 0.76, 0.145);
      dog.rotation.z = a;
      g.add(dog);
    }

    // Thick convex hatch plate (+0.11m) + upper quartz deep-space viewport (+0.165m..+0.195m)
    const hatchPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 24), this.mats.darkIron);
    hatchPlate.rotation.x = Math.PI * 0.5;
    hatchPlate.position.set(0, 1.38, 0.11);
    g.add(hatchPlate);

    const portBezel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 22), this.mats.brass);
    portBezel.position.set(0, 1.66, 0.155);
    const voidDisc = new THREE.Mesh(new THREE.CircleGeometry(0.225, 22), voidMat);
    voidDisc.position.set(0, 1.66, 0.158);
    const portGlass = new THREE.Mesh(new THREE.CircleGeometry(0.225, 22), this.mats.glassTube);
    portGlass.position.set(0, 1.66, 0.180);
    g.add(portBezel, voidDisc, portGlass);

    // Sheared miniature pipe stub visible inside the porthole recess
    const shearedStub = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 8), this.mats.copper);
    shearedStub.position.set(-0.08, 1.56, 0.168);
    shearedStub.rotation.set(0.35, 0.2, -0.48);
    g.add(shearedStub);

    // 3. Interactive spoked brass dogging handwheel at chest height (y = 1.12m)
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(0, 1.12, 0.21);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 10), this.mats.brass);
    hub.rotation.x = Math.PI * 0.5;
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.020, 8, 20), this.mats.brass);
    wheelGroup.add(hub, wheelRim);
    for (let k = 0; k < 4; k++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.42, 6), this.mats.copper);
      spoke.rotation.z = (k * Math.PI) / 4;
      wheelGroup.add(spoke);
    }
    g.add(wheelGroup);

    // Stenciled brass plaque mounted above the bulkhead arch
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), plaqueMat);
    plaque.position.set(0, 2.46, 0.045);
    const plaqueBack = new THREE.Mesh(new THREE.BoxGeometry(1.00, 0.28, 0.024), this.mats.brass);
    plaqueBack.position.set(0, 2.46, 0.026);
    g.add(plaqueBack, plaque);

    // 4. Twin capped 10-inch insulated steam mains flanking the bulkhead with 0-PSIA gauges
    for (const sx of [-0.74, 0.74]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.38, 12), this.mats.suitCanvas);
      pipe.rotation.x = Math.PI * 0.5;
      pipe.position.set(sx, 0.56, 0.19);
      const blindFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.032, 12), this.mats.darkIron);
      blindFlange.rotation.x = Math.PI * 0.5;
      blindFlange.position.set(sx, 0.56, 0.39);
      const pGauge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.028, 10), this.mats.gaugeFace);
      pGauge.position.set(sx, 0.72, 0.30);
      pGauge.rotation.x = Math.PI * 0.5;
      g.add(pipe, blindFlange, pGauge);
    }

    // Status indicator beacon lamp above the porthole
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), this.mats.plasmaRuby);
    lamp.position.set(0.36, 1.92, 0.16);
    g.add(lamp);

    let targetWheelAng = 0;
    let curWheelAng = 0;
    let logIdx = 0;
    animators.push((t, dt) => {
      curWheelAng += (targetWheelAng - curWheelAng) * Math.min(1, dt * 6.0);
      wheelGroup.rotation.z = curWheelAng;
      const s = 0.88 + 0.16 * Math.sin(t * 2.4);
      lamp.scale.setScalar(s);
    });

    const logs = [
      'TUNNEL PORTAL C-4 — Heavy submarine bulkhead dogged shut across the old brick steam tunnel that once ran 380 feet north beneath Frew & Scaife to the Hamerschlag Hall boiler house.',
      'THROUGH THE QUARTZ VIEWPORT — Beyond the pressure glass, twin sheared 12-inch steam mains jut into starlit vacuum beside a riveted survey tag stamped “STA. 3+80 N · TO STATION B”, framing Saturn and an L4 (+60°) sky bearing.',
      'PRESSURE INTERLOCK ENGAGED — Differential: 14.7 PSIA cabin / 0.000 PSIA exterior. The brass dogging wheel turns a quarter-stop against the vacuum safety pawl and clunks fast.',
    ];

    interactables.push({
      x,
      y: y + 1.56,
      z: z + 0.28,
      radius: 2.35,
      inspectObj: g,
      label: 'Test Hamerschlag Steam-Tunnel Bulkhead',
      customInspect: {
        kicker: 'SUB-BASEMENT PORTAL C-4 · STA. 3+80 NORTH',
        title: 'Severed Hamerschlag Steam-Tunnel Pressure Bulkhead',
        fyOffset: 1.58,
        pitch: -0.04,
        dist: 1.05,
        operateLabel: 'Turn Dogging Wheel [Space]',
      },
      action: (sound) => {
        targetWheelAng += Math.PI * 0.35;
        sound.playLeverClunk();
        sound.playSteamHiss(0.06);
        const msg = logs[logIdx % logs.length];
        logIdx++;
        return msg;
      },
    });

    group.add(g);
  }

  /**
   * Room C1 Landmark — Orbital Separation Seismograph & Bedrock-Shear Strip-Chart Drum:
   * Monumental twin-drum seismographic recorder & gimbaled micro-gravity plumb-bob installed in
   * the deepest Porter sub-basement to log the moment Baker–Porter detached from Schenley bedrock.
   */
  _buildOrbitalSeparationSeismograph(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Cast-iron & limestone seismic isolation pier + mahogany instrument table
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.18, 0.92), this.mats.limestone);
    plinth.position.y = 0.09;
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.64, 0.78), this.mats.darkIron);
    pedestal.position.y = 0.50;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.06, 0.86), this.mats.mahogany);
    deck.position.y = 0.85;
    g.add(plinth, pedestal, deck);

    const PIERS = [
      { id: 'WEST', short: 'WEST BUTTRESS', code: 'CH-W · PORTER WEST PIER', pDiv: null, sDiv: null },
      { id: 'SOUTH', short: 'SOUTH CUT', code: 'CH-S · SCHENLEY FOOTING', pDiv: 1.0, sDiv: 2.0 },
      { id: 'NORTH', short: 'NORTH TUNNEL', code: 'CH-N · FREW/SCAIFE CONDUIT', pDiv: 1.0, sDiv: 5.0 },
    ];
    const SCALES = [
      { short: 'COARSE (1.00s/div)', micro: false },
      { short: 'MICRO (0.05s/div)', micro: true },
    ];
    const GATES = [95, 190, 380, 570];

    const sState = {
      pierIdx: 0,
      scaleIdx: 0,
      gateIdx: 1, // 190 ft default so player calculates 4.0 div * 0.05 s * 1900 ft/s = 380 ft!
      inspectedMicro: [false, false, false],
      solved: false,
      testedProgress: 0.18,
      verdict: 'SELECT PIER [1] & MICRO 0.05s/div [2] TO MEASURE P/S LAG',
      verdictCol: '#78350f',
      speedBoost: 1.0,
      gameRef: null,
    };

    const isSeismoUnlocked = (game) => Boolean(game?.hasDiscovery?.('seismo_c1_guillotine_trace'));

    // 2. Dynamic Illuminated Parchment Strip-Chart Drum (512 x 288, all fillText maxWidth-guarded)
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 512;
    cCanvas.height = 288;
    const chartTex = new THREE.CanvasTexture(cCanvas);
    chartTex.colorSpace = THREE.SRGBColorSpace;

    const drawSeismoChart = () => {
      const cCtx = cCanvas.getContext('2d');
      if (!cCtx) return;
      // Strict C09: drum shows verified deconvolution stamp ONLY for this traveler's personal evidence!
      const verified = isSeismoUnlocked(sState.gameRef) || sState.solved;
      const pier = PIERS[sState.pierIdx];
      const isMicro = SCALES[sState.scaleIdx].micro;

      cCtx.fillStyle = '#f4e7c8';
      cCtx.fillRect(0, 0, 512, 288);
      cCtx.strokeStyle = verified ? '#15803d' : '#854d0e';
      cCtx.lineWidth = 4;
      cCtx.strokeRect(4, 4, 504, 280);

      // 8 horizontal divisions (px = 32..480, 56 px per division!)
      const x0 = 32;
      const divW = 56;
      cCtx.strokeStyle = 'rgba(133, 77, 14, 0.26)';
      cCtx.lineWidth = 1;
      for (let d = 0; d <= 8; d++) {
        const gx = x0 + d * divW;
        cCtx.beginPath(); cCtx.moveTo(gx, 46); cCtx.lineTo(gx, 224); cCtx.stroke();
      }
      for (let gy = 54; gy <= 222; gy += 28) {
        cCtx.beginPath(); cCtx.moveTo(x0, gy); cCtx.lineTo(x0 + 8 * divW, gy); cCtx.stroke();
      }

      cCtx.fillStyle = '#1e293b';
      cCtx.font = 'bold 14px "Courier New", monospace';
      cCtx.fillText(`${pier.code} · ${SCALES[sState.scaleIdx].short}`, 18, 28, 476);

      // Red-ink recorded T=0 waveform for the selected pier face & drum timebase
      const midY = 136;
      cCtx.strokeStyle = '#991b1b';
      cCtx.lineWidth = 2.5;
      cCtx.beginPath();
      for (let px = x0; px <= x0 + 8 * divW; px++) {
        const div = (px - x0) / divW;
        let amp = 0;
        if (!isMicro) {
          // Coarse 1.00 s/div overview: P and S are compressed inside a single spike near div 2.0
          if (pier.pDiv === null) {
            amp = 16 * Math.sin(div * 1.9);
          } else {
            const burst = Math.exp(-Math.pow((div - 2.2) * 3.4, 2));
            amp = 2.5 * Math.sin(div * 8.0) + burst * (pier.id === 'NORTH' ? 68 : 44) * Math.sin(div * 32.0);
          }
        } else if (pier.pDiv === null) {
          // West Buttress micro view: smooth low-frequency hull attitude roll (no P or S fracture onset!)
          amp = 18 * Math.sin(div * 0.85);
        } else {
          // Brittle fracture channel on 0.05 s/div micro grid: sharp P arrival at pDiv, larger S shear arrival at sDiv!
          amp = 1.6 * Math.sin(div * 9.0);
          if (div >= pier.pDiv) {
            const dtP = div - pier.pDiv;
            amp += 22 * Math.exp(-dtP * 1.5) * Math.sin(dtP * 26.0);
          }
          if (div >= pier.sDiv) {
            const dtS = div - pier.sDiv;
            const sPeak = pier.id === 'NORTH' ? 64 : 46;
            amp += sPeak * Math.exp(-dtS * 0.85) * Math.sin(dtS * 17.0);
          }
        }
        const py = Math.max(52, Math.min(220, midY - amp));
        if (px === x0) cCtx.moveTo(px, py);
        else cCtx.lineTo(px, py);
      }
      cCtx.stroke();

      // Raw P and S onset markers ONLY on 0.05 s/div micro scale (no computed Δt or distance spoiler!)
      if (isMicro && pier.pDiv !== null) {
        for (const [tag, dPos, col] of [['P', pier.pDiv, '#1d4ed8'], ['S', pier.sDiv, '#7c2d12']]) {
          const mx = x0 + dPos * divW;
          cCtx.save();
          cCtx.setLineDash([4, 3]);
          cCtx.strokeStyle = col;
          cCtx.lineWidth = 2;
          cCtx.beginPath(); cCtx.moveTo(mx, 48); cCtx.lineTo(mx, 222); cCtx.stroke();
          cCtx.restore();
          cCtx.fillStyle = col;
          cCtx.font = 'bold 13px "Courier New", monospace';
          cCtx.fillText(`${tag}`, mx + 4, 62, 24);
        }
      }

      // Division ruler along bottom of grid (0..8 div)
      cCtx.fillStyle = '#334155';
      cCtx.font = 'bold 11.5px "Courier New", monospace';
      for (let d = 0; d <= 8; d++) {
        cCtx.fillText(`${d}`, x0 + d * divW - 4, 240, 18);
      }
      cCtx.fillText('div', 484, 240, 24);

      cCtx.fillStyle = verified ? '#15803d' : sState.verdictCol;
      cCtx.font = 'bold 12px "Courier New", monospace';
      cCtx.fillText(
        verified ? '★ 380 FT TUNNEL GUILLOTINE DECONVOLVED (TWIN RECOIL LOGGED)' : sState.verdict,
        18,
        266,
        476
      );
      chartTex.needsUpdate = true;
    };
    drawSeismoChart();

    const chartMat = new THREE.MeshStandardMaterial({
      map: chartTex,
      emissive: '#fff3d1',
      emissiveMap: chartTex,
      emissiveIntensity: 0.24,
      roughness: 0.68,
    });

    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.56, 24), chartMat);
    drum.rotation.z = Math.PI * 0.5;
    drum.position.set(-0.26, 1.14, -0.02);
    g.add(drum);

    // Angled flat strip-chart reading platen right in front of drum (+22 mm proud so P/S grid divisions are crystal-clear in Close-Up!)
    const platenBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.024, 0.30), this.mats.brass);
    platenBase.position.set(-0.26, 0.94, 0.22);
    platenBase.rotation.x = 0.46;
    const platenSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.27),
      new THREE.MeshStandardMaterial({
        map: chartTex,
        emissive: '#fff3d1',
        emissiveMap: chartTex,
        emissiveIntensity: 0.36,
        roughness: 0.58,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    platenSheet.position.set(-0.26, 0.958, 0.229);
    platenSheet.rotation.x = -Math.PI * 0.5 + 0.46;
    g.add(platenBase, platenSheet);

    for (const dx of [-0.55, 0.03]) {
      const trunnion = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.34, 0.08), this.mats.brass);
      trunnion.position.set(dx, 1.05, -0.02);
      g.add(trunnion);
    }

    // Delicate brass recording stylus arm poised against the drum
    const stylusPivot = new THREE.Group();
    stylusPivot.position.set(-0.26, 1.18, 0.28);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.24), this.mats.brass);
    arm.position.z = -0.10;
    stylusPivot.add(arm);
    g.add(stylusPivot);

    // 3-position brass geophone rotary switch + sliding brass Range-Gate Vernier Caliper on front mahogany apron
    const rotaryKnob = new THREE.Group();
    rotaryKnob.position.set(-0.60, 0.895, 0.32);
    const rDial = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.024, 14), this.mats.brass);
    const rPtr = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.075), this.mats.copper);
    rPtr.position.y = 0.02;
    rotaryKnob.add(rDial, rPtr);
    g.add(rotaryKnob);

    const scaleRail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.024), this.mats.brass);
    scaleRail.position.set(0.36, 0.892, 0.34);
    const gateSlider = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.036, 0.042), this.mats.copper);
    gateSlider.position.set(0.36, 0.904, 0.34);
    g.add(scaleRail, gateSlider);

    // 1912 Bureau of Mines Sandstone S-P Wave-Speed Brass Plate mounted proud (+20 mm) on front apron
    const wCanv = document.createElement('canvas');
    wCanv.width = 448;
    wCanv.height = 176;
    const wCtx = wCanv.getContext('2d');
    if (wCtx) {
      wCtx.fillStyle = '#22170d';
      wCtx.fillRect(0, 0, 448, 176);
      wCtx.strokeStyle = '#d4a64a';
      wCtx.lineWidth = 4;
      wCtx.strokeRect(4, 4, 440, 168);
      wCtx.fillStyle = '#f5d98e';
      wCtx.font = 'bold 14px "Courier New", monospace';
      wCtx.fillText('U.S. BUREAU OF MINES · SANDSTONE S–P TABLE (1912)', 14, 28, 420);
      wCtx.fillStyle = '#e2e8f0';
      wCtx.font = '13.5px Georgia, serif';
      wCtx.fillText('• Wave-lag factor  k = 1,900 ft / sec', 16, 58, 416);
      wCtx.fillText('• Fracture Range   D = 1,900 × (t_S − t_P)', 16, 84, 416);
      wCtx.fillText('  (On 0.05 s/div micro-grid: 1 div = 0.05 s)', 16, 110, 416);
      wCtx.fillStyle = '#fde68a';
      wCtx.font = 'bold 12.5px "Courier New", monospace';
      wCtx.fillText('GOAL: ISOLATE 380 FT NORTH STEAM-TUNNEL GUILLOTINE', 14, 146, 420);
    }
    const wTex = new THREE.CanvasTexture(wCanv);
    wTex.colorSpace = THREE.SRGBColorSpace;
    const wavePlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.22),
      new THREE.MeshStandardMaterial({
        map: wTex,
        roughness: 0.42,
        metalness: 0.48,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    wavePlate.position.set(0.36, 0.902, 0.19);
    wavePlate.rotation.x = -Math.PI * 0.5 + 0.18;
    g.add(wavePlate);

    // 3. Arched brass tripod & gimbaled micro-gravity plumb-bob on the rear-right half of the pier
    const archH = 0.76;
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, archH, 8), this.mats.brass);
      strut.position.set(0.38 + Math.cos(ang) * 0.14, 0.88 + archH * 0.48, -0.14 + Math.sin(ang) * 0.14);
      strut.rotation.z = Math.cos(ang) * 0.18;
      strut.rotation.x = -Math.sin(ang) * 0.18;
      g.add(strut);
    }
    const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.014, 8, 22), this.mats.copper);
    ringOuter.position.set(0.38, 1.32, -0.14);
    g.add(ringOuter);

    const bobPivot = new THREE.Group();
    bobPivot.position.set(0.38, 1.62, -0.14);
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.44, 6), this.mats.brass);
    wire.position.y = -0.22;
    const bob = new THREE.Mesh(this.setpieces.bobLatheGeo, this.mats.brass);
    bob.scale.setScalar(0.34);
    bob.position.y = -0.50;
    bobPivot.add(wire, bob);
    g.add(bobPivot);

    // Protective glass vitrine hood over the rear drum & plumb-bob (leaving front apron plate & controls accessible)
    const glassHood = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.84, 0.54), this.mats.glassTube);
    glassHood.position.set(0, 1.30, -0.12);
    g.add(glassHood);

    const seismoLight = new THREE.PointLight('#ffc078', 0.30, 7.5);
    seismoLight.position.set(0, 1.92, 0.26);
    g.add(seismoLight);

    const seismoGuillotineLetter = {
      id: 'seismo_c1_guillotine_recoil_record',
      from: 'Wiechert Foundation Seismograph Pier C-1 (-17.6 m Sub-Basement)',
      to: 'Departure Day Structural Separation Archive',
      date: 'T = 0 + 0.00 s → T = 0 + 9.60 s (Deconvolved 380 ft North Conduit)',
      subject: 'DECONVOLVED T=0 GUILLOTINE STRIP — Twin Lift-Off Recoil at 380 Feet North',
      salutation: 'High-Speed 0.05 s/div Bedrock Shear Reconstruction (CH-N · 380 ft Gate):',
      body: [
        '1. PRIMARY GUILLOTINE SHEAR (T = 0.00 s, RANGE 380 FT): Compressional P-wave (1.0 div) and transverse S-wave (5.0 div, Δt = 0.20 s) isolate the exact point beneath Frew & Scaife where the 12-inch cast-iron steam mains to the Hamerschlag Hall boiler house parted cleanly.',
        '2. UNEXPECTED SECOND RECOIL (T + 4.80 s): Four-point-eight seconds after Baker–Porter’s own sandstone footings lifted clear, the severed north bedrock stump transmitted a second upward unloading rebound (0.31 × Baker–Porter’s mass impulse) before planetary contact dropped to 0.0000 mm/s.',
        '3. MARGIN PENCIL NOTE (CUSTODIAN ENGINEER R. HORNBOSTEL): “We were told only Baker–Porter was winched out of Oakland ravine that night. Why does the north geophone show a second heavy masonry anchor lifting off the Hamerschlag cliff four seconds behind us?”',
      ],
      signoff: '— END OF PIER C-1 DECONVOLUTION STRIP (1.000 g TRIM / 0.0000 mm/s CRUST) —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] on the Pier C-1 Seismograph.',
      sourceTitle: 'Deconvolved from the Sub-Basement C-1 Separation Seismograph at the 380 ft North Steam-Tunnel range gate.',
    };

    let prevBedrockVis = false;
    animators.push((t, dt) => {
      sState.speedBoost = Math.max(1.0, sState.speedBoost - dt * 1.8);
      const fx = sState.gameRef?.collab?.getWorldEffect('seismo_c1_bedrock');
      const fxStr = fx?.active ? fx.strength : 0;
      const isBedrock = fxStr > 0.02;
      if (isBedrock !== prevBedrockVis) {
        prevBedrockVis = isBedrock;
        if (!isBedrock && sState.solved) {
          sState.solved = false;
        }
        drawSeismoChart();
      }

      const scaleMul = SCALES[sState.scaleIdx].micro ? 1.55 : 0.42;
      drum.rotation.x += dt * scaleMul * sState.speedBoost;
      ringOuter.rotation.y = t * 0.45;
      ringOuter.rotation.x = 0.22 * Math.sin(t * 0.7) * (1 - 0.65 * fxStr);
      bobPivot.rotation.z = 0.065 * Math.sin(t * 1.15) * (1 - 0.70 * fxStr);
      bobPivot.rotation.x = 0.055 * Math.cos(t * 0.92) * (1 - 0.70 * fxStr);
      stylusPivot.rotation.y = 0.05 * Math.sin(t * 7.5 * sState.speedBoost);

      const goalKnob = (sState.pierIdx - 1) * 0.65;
      rotaryKnob.rotation.y += (goalKnob - rotaryKnob.rotation.y) * Math.min(1, dt * 10.0);
      const goalGateX = 0.225 + (sState.gateIdx / 3) * 0.27;
      gateSlider.position.x += (goalGateX - gateSlider.position.x) * Math.min(1, dt * 10.0);
      seismoLight.intensity = 0.28 + fxStr * 1.45;
    });

    const recordMicroInspection = () => {
      if (SCALES[sState.scaleIdx].micro) {
        sState.inspectedMicro[sState.pierIdx] = true;
      }
      const cnt = sState.inspectedMicro.filter(Boolean).length;
      if (!sState.solved) {
        sState.testedProgress = 0.18 + cnt * 0.12;
      }
    };

    const describeRawPier = () => {
      const pier = PIERS[sState.pierIdx];
      if (!SCALES[sState.scaleIdx].micro) {
        return pier.pDiv === null
          ? '1.00 s/div coarse trace: smooth continuous 0.25 Hz sway.'
          : '1.00 s/div coarse trace: P and S arrivals compressed into one spike (switch [2] to MICRO 0.05 s/div to resolve grid divisions).';
      }
      if (pier.pDiv === null) {
        return '0.05 s/div micro-grid: smooth low-frequency sway; no impulsive P or S onset markers.';
      }
      return `0.05 s/div micro-grid: P-onset at ${pier.pDiv.toFixed(1)} div, S-onset at ${pier.sDiv.toFixed(1)} div.`;
    };

    const cyclePier = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sState.pierIdx = (sState.pierIdx + 1) % PIERS.length;
      sState.solved = false;
      sState.speedBoost = 2.6;
      recordMicroInspection();
      const pier = PIERS[sState.pierIdx];
      sState.verdict = SCALES[sState.scaleIdx].micro
        ? (pier.pDiv === null ? `${pier.short}: NO IMPULSIVE P/S ARRIVAL` : `${pier.short}: P @ ${pier.pDiv.toFixed(1)} div, S @ ${pier.sDiv.toFixed(1)} div`)
        : `${pier.short} (COARSE 1.00s/div — ZOOM [2] TO MEASURE)`;
      sState.verdictCol = '#78350f';
      drawSeismoChart();
      sound?.playClockTick?.();
      return `GEOPHONE CHANNEL [1]: ${pier.short} — ${describeRawPier()}`;
    };

    const toggleDrumScale = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sState.scaleIdx = (sState.scaleIdx + 1) % SCALES.length;
      sState.solved = false;
      sState.speedBoost = 3.2;
      recordMicroInspection();
      const pier = PIERS[sState.pierIdx];
      sState.verdict = SCALES[sState.scaleIdx].micro
        ? (pier.pDiv === null ? `${pier.short}: NO IMPULSIVE P/S ARRIVAL` : `${pier.short}: P @ ${pier.pDiv.toFixed(1)} div, S @ ${pier.sDiv.toFixed(1)} div`)
        : `${pier.short}: COARSE 1.00s/div OVERVIEW`;
      sState.verdictCol = '#78350f';
      drawSeismoChart();
      sound?.playClockTick?.();
      return `DRUM TIMEBASE [2]: ${SCALES[sState.scaleIdx].short} — ${describeRawPier()}`;
    };

    const cycleRangeGate = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sState.gateIdx = (sState.gateIdx + 1) % GATES.length;
      sState.solved = false;
      sState.verdict = `RANGE GATE SET TO ${GATES[sState.gateIdx]} FT (PRESS [4] TO TEST)`;
      sState.verdictCol = '#78350f';
      drawSeismoChart();
      sound?.playClockTick?.();
      return `VERNIER RANGE GATE [3]: ${GATES[sState.gateIdx]} ft armed on front caliper. Press [4] Reconstruct Fracture to test against the selected pier waveform.`;
    };

    const lockSeismoDeconv = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sState.speedBoost = 4.2;
      sound?.playLeverClunk?.();
      sound?.playClockTick?.();

      const pier = PIERS[sState.pierIdx];
      const gateFt = GATES[sState.gateIdx];

      if (pier.pDiv === null) {
        sState.testedProgress = 0.30;
        sState.verdict = 'WEST PIER: CONTINUOUS TRIM ROLL ONLY (NO FRACTURE)';
        sState.verdictCol = '#b91c1c';
        drawSeismoChart();
        return 'NO BRITTLE FRACTURE ON WEST PIER — Porter West Buttress carries only smooth 0.25 Hz orbital trim sway with no P or S shear arrivals. Switch [1] to another pier face!';
      }

      if (!sState.inspectedMicro[sState.pierIdx]) {
        sState.testedProgress = 0.42;
        sState.verdict = 'COARSE SCALE SMEAR: INSPECT MICRO 0.05s/div [2] FIRST!';
        sState.verdictCol = '#b45309';
        drawSeismoChart();
        return `TIMEBASE TOO COARSE ON ${pier.short} — Switch [2] Drum Scale to MICRO (0.05 s/div) on this channel so you can measure the P and S onset grid divisions before locking deconvolution!`;
      }

      const trueFt = Math.round((pier.sDiv - pier.pDiv) * 0.05 * 1900);
      if (gateFt !== trueFt) {
        sState.testedProgress = 0.56;
        sState.verdict = `DISPERSION SMEAR: ${gateFt} FT != k*(t_S - t_P) ON ${pier.id}`;
        sState.verdictCol = '#b91c1c';
        drawSeismoChart();
        return `DISPERSION MISMATCH (${gateFt} FT GATE ON ${pier.short}) — On the 0.05 s/div micro-grid, P is at ${pier.pDiv.toFixed(1)} div and S is at ${pier.sDiv.toFixed(1)} div; compute D = 1,900 ft/s × (t_S − t_P) from the Bureau of Mines brass table!`;
      }

      if (pier.id === 'SOUTH') {
        sState.testedProgress = 0.76;
        sState.verdict = '95 FT SCHENLEY WALL RESOLVED — TARGET IS 380 FT TUNNEL!';
        sState.verdictCol = '#b45309';
        drawSeismoChart();
        return 'LOCAL FOOTING SNAP RESOLVED (95 FT · SCHENLEY RETAINING WALL) — Clean 1.0-div (0.05 s) deconvolution of the south sandstone retaining wall! Valid local fracture, but the Sub-Basement target is the 380 ft North Steam-Tunnel Guillotine.';
      }

      // Solved! NORTH TUNNEL + MICRO inspected + 380 FT Gate
      sState.solved = true;
      sState.testedProgress = 1.0;
      sState.verdict = '★ 380 FT TUNNEL GUILLOTINE DECONVOLVED!';
      sState.verdictCol = '#15803d';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('seismo_c1_guillotine_trace'));
      drawSeismoChart();
      sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(2);
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('seismo_c1_bedrock', {
          preset: 'bedrock_copper',
          level: 0.94,
          durSec: 420,
          mode: 0,
          floor: 'C',
          room: 'C1',
          label: 'Pier C-1 Bedrock Deconvolution (380 ft)',
          toast: `Separation Seismograph in C-1${who} deconvolved the 380 ft T=0 shear trace — warm copper-sandstone stillness settles over the hull…`,
          by: game.travelerName || '',
        });
      }
      return `SEPARATION SEISMOGRAPH (CH-N · Δt = 0.20 s · 380 FT GUILLOTINE LOCKED) — Deconvolving the Frew & Scaife steam-main shear settles all 8 decks into warm burnished-copper stillness for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unlocks the T=0 Second-Recoil Strip [5]!`;
    };

    const openSeismoStrip = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isSeismoUnlocked(game)) {
        return 'T=0 Deconvolved Shear Strip is still smeared — measure P and S grid divisions on [2] MICRO (0.05 s/div), match D = 1,900 × (t_S − t_P) to the 380 ft steam-tunnel guillotine [3], and press [4]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(seismoGuillotineLetter);
      return 'Opened Pier C-1 Deconvolved T=0 Guillotine & Recoil Strip.';
    };

    const inspectSeismoIntro = (sound, game) => {
      sState.gameRef = game || sState.gameRef;
      sState.speedBoost = 2.5;
      sound?.playClockTick?.();
      return 'SEPARATION SEISMOGRAPH (PIER C-1 · −17.6 M) — Consult the 1912 Bureau of Mines S–P wave-speed plate on the front deck: inspect each pier [1] at MICRO 0.05 s/div [2], set [3] Range Gate to the 380 ft steam-tunnel guillotine, and press [4]!';
    };

    interactables.push({
      x,
      y: y + 1.15,
      z,
      radius: 2.6,
      inspectObj: g,
      label: 'Advance Separation Seismograph Drum',
      customInspect: {
        kicker: 'S–P WAVE DECONVOLUTION MINIGAME · SUB-BASEMENT C-1',
        title: 'Wiechert Orbital Separation Seismograph (−17.6 m Pier)',
        fyOffset: 1.04,
        pitch: -0.26,
        dist: 1.06,
        operateLabel: 'Reconstruct Fracture [Space]',
      },
      minigame: {
        id: 'seismo_c1',
        fxId: 'seismo_c1_bedrock',
        getControls: (game) => {
          sState.gameRef = game || sState.gameRef;
          const fx = game?.collab?.getWorldEffect('seismo_c1_bedrock');
          const myStrip = isSeismoUnlocked(game);
          const verifiedNow = (fx?.active && myStrip) || sState.solved;
          let status = `${PIERS[sState.pierIdx].short} · ${SCALES[sState.scaleIdx].short} · GATE ${GATES[sState.gateIdx]} FT`;
          if (fx?.active && myStrip) {
            status = `380 FT GUILLOTINE LOCKED (${fx.remainSec}s) · Copper stillness active & T=0 Recoil Strip unlocked [5]`;
          } else if (fx?.active && !myStrip) {
            status = `SHARED COPPER STILLNESS (${fx.remainSec}s) · Your T=0 Strip Still Unresolved — Measure 0.05s/div Lag & Press [4]!`;
          } else {
            status += ` · ${sState.verdict}`;
          }
          return {
            status,
            meter: {
              value: verifiedNow ? 1.0 : sState.testedProgress,
              zoneMin: 0.90,
              zoneMax: 1.00,
              color: verifiedNow
                ? 'linear-gradient(90deg, #f59e0b, #4ade80)'
                : 'linear-gradient(90deg, #b45309, #fbbf24)',
              label: `${PIERS[sState.pierIdx].id} · ${GATES[sState.gateIdx]}ft`,
            },
            buttons: [
              {
                key: '1',
                label: `Pier: ${PIERS[sState.pierIdx].short}`,
                onClick: cyclePier,
              },
              {
                key: '2',
                label: `Scale: ${SCALES[sState.scaleIdx].short}`,
                onClick: toggleDrumScale,
              },
              {
                key: '3',
                label: `Gate: ${GATES[sState.gateIdx]} ft`,
                onClick: cycleRangeGate,
              },
              {
                key: '4',
                label: 'Reconstruct Fracture',
                active: !sState.solved,
                onClick: lockSeismoDeconv,
              },
              {
                key: '5',
                label: myStrip ? '★ Read T=0 Recoil Strip' : 'T=0 Recoil Strip (Locked)',
                active: myStrip,
                onClick: openSeismoStrip,
              },
            ],
          };
        },
      },
      action: (sound, game) => (game?.inspectState?.active ? lockSeismoDeconv(sound, game) : inspectSeismoIntro(sound, game)),
    });

    group.add(g);
  }

  /**
   * Floor 4 Room 434 Landmark — John A. Brashear 9-Inch Equatorial Refractor Telescope:
   * Honors Pittsburgh astronomer & master optician John A. Brashear ("Uncle John", Acting President
   * of Carnegie Technical Schools 1901–1904), mounted in the 3-sided glass West Attic Pavilion with
   * a live centrifugal flyball clock-drive governor and interactive RA/Dec slewing across 4 deep-space targets.
   */
  _buildBrashearEquatorialRefractor(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Octagonal limestone & cast-iron observatory pier + brass dedication plaque
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.16, 8), this.mats.limestone);
    plinth.position.y = 0.08;
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 1.18, 12), this.mats.darkIron);
    pier.position.y = 0.75;
    const pierCap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.09, 12), this.mats.brass);
    pierCap.position.y = 1.38;
    g.add(plinth, pier, pierCap);

    // Glass-fronted centrifugal flyball clock-drive governor recessed on the south side of the pier
    const govBox = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.16), this.mats.glassTube);
    govBox.position.set(0, 0.86, 0.31);
    g.add(govBox);
    const govSpin = new THREE.Group();
    govSpin.position.set(0, 0.86, 0.31);
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.24, 7), this.mats.brass);
    govSpin.add(spindle);
    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.11, 6), this.mats.brass);
      arm.position.set(side * 0.042, 0.02, 0);
      arm.rotation.z = side * 0.52;
      const flyball = new THREE.Mesh(new THREE.SphereGeometry(0.024, 9, 8), this.mats.copper);
      flyball.position.set(side * 0.076, -0.02, 0);
      govSpin.add(arm, flyball);
    }
    g.add(govSpin);

    // Engraved Brashear brass plaque on the pier (+Z staggered clear of iron pier)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 160;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#241c12';
    pCtx.fillRect(0, 0, 512, 160);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(6, 6, 500, 148);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 19px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('JOHN A. BRASHEAR CO. · ALLEGHENY, PA. (1904)', 256, 42, 476);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 16px Georgia, serif';
    pCtx.fillText('“We have loved the stars too fondly', 256, 84, 476);
    pCtx.fillText('to be fearful of the night.”', 256, 110, 476);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('9-INCH ACHROMATIC EQUATORIAL · WEST PAVILION 434', 256, 138, 476);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.42, 0.13),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.38, metalness: 0.42 })
    );
    plaque.position.set(0, 0.50, 0.345);
    g.add(plaque);

    // 2. German Equatorial Head (Polar Axis tilted at Pittsburgh's 40.44° latitude for heritage calibration!)
    const raMount = new THREE.Group();
    raMount.position.set(0, 1.54, 0);
    g.add(raMount);

    const polarHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.42, 12), this.mats.darkIron);
    polarHousing.rotation.x = 0.706; // 40.44 deg N
    raMount.add(polarHousing);

    const raCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.018, 20), this.mats.brass);
    raCircle.rotation.x = 0.706;
    raCircle.position.set(0, 0.14, 0.12);
    raMount.add(raCircle);

    // Slewing Declination & Optical Tube Assembly
    const slewPivot = new THREE.Group();
    slewPivot.position.set(0, 0.22, 0);
    raMount.add(slewPivot);

    // Declination shaft + heavy cast-iron counterweight
    const decShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.86, 10), this.mats.mercury);
    decShaft.rotation.z = Math.PI * 0.5;
    const counterWt = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.16, 14), this.mats.darkIron);
    counterWt.rotation.z = Math.PI * 0.5;
    counterWt.position.x = -0.36;
    const decCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.018, 20), this.mats.brass);
    decCircle.rotation.z = Math.PI * 0.5;
    decCircle.position.x = 0.18;
    slewPivot.add(decShaft, counterWt, decCircle);

    // 1.92m Mahogany-and-Brass Refracting Optical Tube + Dew Shield + Objective Crown Lens + Eyepiece
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(0.28, 0.04, 0);
    slewPivot.add(tubeGroup);

    const mainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.102, 1.58, 18), this.mats.mahogany);
    mainTube.rotation.x = Math.PI * 0.5;
    mainTube.position.z = 0.18;
    const dewShield = new THREE.Mesh(new THREE.CylinderGeometry(0.126, 0.118, 0.34, 18), this.mats.brass);
    dewShield.rotation.x = Math.PI * 0.5;
    dewShield.position.z = 1.06;
    const crownLensMat = this.mats.leydenGlass.clone();
    const crownLens = new THREE.Mesh(new THREE.CircleGeometry(0.114, 20), crownLensMat);
    crownLens.position.z = 1.232;
    tubeGroup.add(mainTube, dewShield, crownLens);

    for (const bandZ of [-0.42, 0.06, 0.56, 0.89]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.011, 7, 20), this.mats.brass);
      band.position.z = bandZ;
      tubeGroup.add(band);
    }

    // Tailpiece, brass focuser drawtube & parallel finder scope
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.100, 0.058, 0.24, 14), this.mats.brass);
    tail.rotation.x = Math.PI * 0.5;
    tail.position.z = -0.72;
    const drawtube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.026, 0.22, 10), this.mats.brass);
    drawtube.rotation.x = Math.PI * 0.5;
    drawtube.position.z = -0.92;
    const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.56, 10), this.mats.brass);
    finder.rotation.x = Math.PI * 0.5;
    finder.position.set(0.14, 0.11, -0.38);
    tubeGroup.add(tail, drawtube, finder);

    // Brass-bound astronomer's observing step-stool beside the eyepiece
    const stool = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.34), this.mats.oak);
    stool.position.set(0.58, 0.16, -0.68);
    stool.rotation.y = -0.35;
    g.add(stool);

    // 3. 1904 Allegheny Camera-Lucida Ocular Projection Disc mounted beside the pier (+Z visible in Close-Up!)
    // Visually displays the live telescopic field for all 5 targets—including the dark vs. grazed L4 silhouette & static 13-bead reply!
    const ocStand = new THREE.Group();
    ocStand.position.set(0.50, 1.18, 0.30);
    ocStand.rotation.y = -0.16;
    const ocArm = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.44, 10), this.mats.brass);
    ocArm.rotation.z = Math.PI * 0.5;
    ocArm.position.set(-0.24, 0, -0.08);
    const ocBezel = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 10, 36), this.mats.brass);
    ocStand.add(ocArm, ocBezel);

    const fCanv = document.createElement('canvas');
    fCanv.width = 384;
    fCanv.height = 384;
    const fTex = new THREE.CanvasTexture(fCanv);
    fTex.colorSpace = THREE.SRGBColorSpace;

    const drawBrashearField = (idx, allRelays) => {
      const fCtx = fCanv.getContext('2d');
      if (!fCtx) return;
      fCtx.fillStyle = '#050b14';
      fCtx.fillRect(0, 0, 384, 384);

      // Subtle background starfield
      fCtx.fillStyle = '#cbd5e1';
      for (const [sx, sy, sr] of [[68, 94, 1.5], [308, 104, 1.7], [84, 276, 1.4], [298, 268, 1.8], [140, 74, 1.3], [254, 134, 1.6]]) {
        fCtx.beginPath(); fCtx.arc(sx, sy, sr, 0, Math.PI * 2); fCtx.fill();
      }

      if (idx === 0) {
        // Target 1: Saturn & A-ring Encke gap
        fCtx.save();
        fCtx.translate(192, 192);
        fCtx.rotate(-0.26);
        fCtx.strokeStyle = '#fde68a';
        fCtx.lineWidth = 10;
        fCtx.beginPath(); fCtx.ellipse(0, 0, 110, 32, 0, 0, Math.PI * 2); fCtx.stroke();
        fCtx.strokeStyle = '#050b14';
        fCtx.lineWidth = 2.4;
        fCtx.beginPath(); fCtx.ellipse(0, 0, 104, 30, 0, 0, Math.PI * 2); fCtx.stroke();
        fCtx.fillStyle = '#ebd08e';
        fCtx.beginPath(); fCtx.arc(0, 0, 42, 0, Math.PI * 2); fCtx.fill();
        fCtx.restore();
      } else if (idx === 1) {
        // Target 2: Miami Gaiasphere + twin solar mirror sails
        fCtx.fillStyle = '#34d399';
        fCtx.beginPath(); fCtx.arc(192, 192, 8, 0, Math.PI * 2); fCtx.fill();
        fCtx.fillStyle = '#fde68a';
        for (const dx of [-34, 34]) {
          fCtx.beginPath();
          fCtx.moveTo(192 + dx, 174); fCtx.lineTo(202 + dx, 192);
          fCtx.lineTo(192 + dx, 210); fCtx.lineTo(182 + dx, 192);
          fCtx.closePath(); fCtx.fill();
        }
      } else if (idx === 2) {
        // Target 3: Retrograde Sol & pale-cyan Earth-Moon double star
        fCtx.fillStyle = '#fde047';
        fCtx.beginPath(); fCtx.arc(128, 186, 11, 0, Math.PI * 2); fCtx.fill();
        fCtx.fillStyle = '#67e8f9';
        fCtx.beginPath(); fCtx.arc(248, 192, 4.5, 0, Math.PI * 2); fCtx.fill();
        fCtx.fillStyle = '#e2e8f0';
        fCtx.beginPath(); fCtx.arc(263, 185, 2.4, 0, Math.PI * 2); fCtx.fill();
      } else if (idx === 3) {
        // Target 4: Tumbling brick chimney fragment 42 km astern
        fCtx.save();
        fCtx.translate(192, 196);
        fCtx.rotate(0.38);
        fCtx.fillStyle = '#7c2d12';
        fCtx.strokeStyle = '#d6a85a';
        fCtx.lineWidth = 2;
        fCtx.fillRect(-26, -48, 52, 96);
        fCtx.strokeRect(-26, -48, 52, 96);
        fCtx.restore();
      } else {
        // Target 5: SATURN L4 (λ + 60.00°) — Dark occulting silhouette vs. 4-relay grazed brick-and-copper cupola!
        fCtx.fillStyle = '#94a3b8';
        fCtx.font = 'bold 11px "Courier New", monospace';
        fCtx.fillText('HELENE', 262, 128, 64);

        if (allRelays) {
          // Grazing golden-cyan standing-wave beam from left (Suite 219 -> BH 161D -> L4)
          const ray = fCtx.createLinearGradient(24, 192, 248, 192);
          ray.addColorStop(0, 'rgba(103, 232, 249, 0.30)');
          ray.addColorStop(1, 'rgba(253, 230, 138, 0.04)');
          fCtx.fillStyle = ray;
          fCtx.beginPath();
          fCtx.moveTo(20, 132); fCtx.lineTo(246, 152);
          fCtx.lineTo(246, 256); fCtx.lineTo(20, 266);
          fCtx.closePath(); fCtx.fill();
        }

        // Octagonal drum + cupola silhouette at center (192, 206)
        fCtx.beginPath();
        fCtx.moveTo(150, 256);
        fCtx.lineTo(150, 192);
        fCtx.lineTo(166, 168);
        fCtx.lineTo(178, 142);
        fCtx.lineTo(206, 142);
        fCtx.lineTo(218, 168);
        fCtx.lineTo(234, 192);
        fCtx.lineTo(234, 256);
        fCtx.closePath();

        if (!allRelays) {
          // Unaligned (< 4 relays): Pitch-black zero-albedo star-occulting cutout + static 2-3-5-7-11 dots
          fCtx.fillStyle = '#020409';
          fCtx.strokeStyle = 'rgba(148, 163, 184, 0.42)';
          fCtx.lineWidth = 1.6;
          fCtx.fill();
          fCtx.stroke();
          fCtx.fillStyle = '#fbbf24';
          fCtx.font = 'bold 12px "Courier New", monospace';
          fCtx.textAlign = 'center';
          fCtx.fillText('••  •••  •••••  •••••••  •••••••••••', 192, 126, 286);
        } else {
          // Aligned (4/4 relays): Grazed warm red-brick octagonal drum, arched corbel courses & verdigris copper cupola louvers!
          fCtx.fillStyle = '#6b291a';
          fCtx.strokeStyle = '#7bf2ff';
          fCtx.lineWidth = 2.2;
          fCtx.fill();
          fCtx.stroke();
          // Verdigris copper cupola upper stage & louver slits
          fCtx.fillStyle = '#2d6a5b';
          fCtx.fillRect(172, 146, 40, 24);
          // Three arched brick corbel bays across the octagonal drum
          fCtx.fillStyle = '#2a110b';
          for (const ax of [164, 186, 208]) {
            fCtx.fillRect(ax, 198, 12, 36);
          }
          // Static 13-bead lantern reply above cupola (grouped 5-5-3 with hairspaces so 13 is effortlessly readable!)
          fCtx.fillStyle = '#fef08a';
          fCtx.font = 'bold 13px "Courier New", monospace';
          fCtx.textAlign = 'center';
          fCtx.fillText('REPLY (13):  ••••• · ••••• · •••', 192, 118, 286);
        }
      }

      // Outer brass micrometer reticle ring & header/footer captions
      fCtx.strokeStyle = '#d4a64a';
      fCtx.lineWidth = 6;
      fCtx.beginPath(); fCtx.arc(192, 192, 180, 0, Math.PI * 2); fCtx.stroke();
      fCtx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
      fCtx.lineWidth = 1;
      fCtx.beginPath();
      fCtx.moveTo(28, 192); fCtx.lineTo(136, 192);
      fCtx.moveTo(248, 192); fCtx.lineTo(356, 192);
      fCtx.stroke();

      const titles = [
        'TARGET 1 · ENCKE GAP',
        'TARGET 2 · MIAMI GAIASPHERE',
        'TARGET 3 · SOL & TERRA-LUNA',
        'TARGET 4 · 42 KM ASTERN',
        allRelays ? 'TARGET 5 · L4 GRAZED MASONRY' : 'TARGET 5 · L4 DARK SILHOUETTE',
      ];
      fCtx.textAlign = 'center';
      fCtx.fillStyle = '#fde68a';
      fCtx.font = 'bold 13px "Courier New", monospace';
      fCtx.fillText(titles[idx] || titles[0], 192, 58, 256);
      fCtx.fillStyle = '#93c5fd';
      fCtx.font = '11.5px "Courier New", monospace';
      fCtx.fillText(
        idx === 4
          ? (allRelays ? 'BRICK DRUM & COPPER LOUVERS · 4/4 RAY' : 'ZERO ALBEDO · RIM: 2 · 3 · 5 · 7 · 11')
          : 'BRASHEAR 9-IN DOUBLET · OCULAR PLATE',
        192,
        334,
        268
      );
      fCtx.textAlign = 'left';
      fTex.needsUpdate = true;
    };
    drawBrashearField(0, false);

    const ocDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.18, 36),
      new THREE.MeshStandardMaterial({
        map: fTex,
        emissive: '#ffffff',
        emissiveMap: fTex,
        emissiveIntensity: 0.56,
        roughness: 0.30,
        side: THREE.DoubleSide,
      })
    );
    ocDisc.position.z = 0.008;
    ocStand.add(ocDisc);
    g.add(ocStand);

    const targets = [
      {
        yaw: -0.62,
        pitch: -0.36,
        msg: 'BRASHEAR 9-INCH REFRACTOR · TARGET 1 — Slewed toward Saturn’s A-ring Encke gap; ice-crystal shepherd moonlets glint sharply across the 1904 flint-crown doublet.',
      },
      {
        yaw: 0.85,
        pitch: -0.24,
        msg: 'TARGET 2 (MIAMI GAIASPHERE · 14.2 AU) — A faint emerald-gold pinprick paired with two solar mirror sails holding station along the ecliptic.',
      },
      {
        yaw: 2.18,
        pitch: -0.44,
        msg: 'TARGET 3 (RETROGRADE SOL & EARTH-MOON BARYCENTER) — Ten millennia out from Pittsburgh, Earth and Luna resolve as a close pale-cyan double star.',
      },
      {
        yaw: -1.95,
        pitch: -0.18,
        msg: 'TARGET 4 (HAMERSCHLAG DRIFT FRAGMENT) — Clockwork setting circles lock onto a tumbling brick chimney fragment 42 km astern, still dusted with Oakland soot.',
      },
      {
        yaw: -1.18,
        pitch: -0.29,
        isL4: true,
        msg: '',
      },
    ];
    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    let targetIdx = 0;
    let curYaw = targets[0].yaw;
    let curPitch = targets[0].pitch;
    let prevFieldTarget = 0;
    let prevFieldRelays = false;

    animators.push((t, dt) => {
      govSpin.rotation.y = t * 5.2;
      const goal = targets[targetIdx % targets.length];
      curYaw += (goal.yaw - curYaw) * Math.min(1, dt * 3.2);
      curPitch += (goal.pitch - curPitch) * Math.min(1, dt * 3.2);
      slewPivot.rotation.y = curYaw;
      tubeGroup.rotation.x = curPitch;

      const activeSet = this.setpieces?.activeRelayIds;
      const allRelays = RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
      if (prevFieldTarget !== targetIdx || prevFieldRelays !== allRelays) {
        prevFieldTarget = targetIdx;
        prevFieldRelays = allRelays;
        drawBrashearField(targetIdx % targets.length, allRelays);
      }
      if (goal.isL4 && allRelays) {
        crownLensMat.emissive = crownLensMat.emissive || new THREE.Color('#000000');
        crownLensMat.emissive.set('#67e8f9');
        crownLensMat.emissiveIntensity = 0.42 + 0.14 * Math.sin(t * 2.6);
      } else if (crownLensMat.emissive) {
        crownLensMat.emissiveIntensity = 0.0;
      }
    });

    interactables.push({
      x,
      y: y + 1.32,
      z,
      radius: 2.8,
      inspectObj: g,
      label: 'Slew Brashear Equatorial Refractor',
      action: (sound, game) => {
        targetIdx = (targetIdx + 1) % targets.length;
        sound.playLeverClunk();
        sound.playClockTick();
        const cur = targets[targetIdx];
        const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
        let lockedCount = 0;
        for (const id of RELAY_IDS) {
          if (activeSet?.has?.(id)) lockedCount++;
        }
        drawBrashearField(targetIdx, lockedCount === 4);
        prevFieldTarget = targetIdx;
        prevFieldRelays = lockedCount === 4;
        if (!cur.isL4) return cur.msg;

        if (lockedCount < 4) {
          return `TARGET 5 (SATURN L4 TROJAN POINT · λ + 60.00° · DARK OCCULTATION) — On the ocular projection disc, three 14th-magnitude background stars cut out behind an unlit 18-arcsec octagonal profile with static grouped rim beads (••  •••  •••••  •••••••  •••••••••••). Without Suite 219’s collimated standing-wave ray (${lockedCount}/4 departmental relays active), its shadowed surface remains dark.`;
        }
        const fresh = Boolean(game?.recordDiscovery?.('brashear_434_l4_silhouette'));
        sound?.playDiscoveryMotif?.();
        return `TARGET 5 (SATURN L4 · λ + 60.00° · GRAZED BY SUITE 219 RAY)${fresh ? ' [Discovery Logged]' : ''} — On the ocular projection disc, Baker–Porter’s eastward standing-wave ray grazes the L4 silhouette, revealing three arched red-brick corbel bays beneath a verdigris copper louvered cupola (matching Hornbostel’s 1912 Hamerschlag machinery tower) and a static thirteen-bead lantern group above the louvers (••••• · ••••• · ••• = 13).`;
      },
    });

    group.add(g);
  }

  /**
   * Floor 4 Room 434 Companion — 1904 Brashear Dual-Plate Blink Comparator & Allegheny Light-Table:
   * Holds Astronomer J. Keeler-IV's two inverted silver-halide glass negatives of Saturn L4 (λ + 60.00°),
   * comparing Orbit 41,190 (three background stars unobstructed) against 03:35 Departure Eve (three stars
   * occulted by an unlit octagonal cupola silhouette with 2-3-5-7-11 shutter dots).
   */
  _buildBrashearBlinkComparatorDesk(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Mahogany astronomer's plate table + turned legs & brass ferrules
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.78), this.mats.mahogany);
    top.position.y = 0.81;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.09, 0.68), this.mats.oak);
    apron.position.y = 0.74;
    g.add(top, apron);
    for (const sx of [-0.58, 0.58]) {
      for (const sz of [-0.31, 0.31]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.70, 10), this.mats.mahogany);
        leg.position.set(sx, 0.35, sz);
        const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.06, 10), this.mats.brass);
        ferrule.position.set(sx, 0.03, sz);
        g.add(leg, ferrule);
      }
    }

    // 2. Slanted brass lightbox stage on left-center of table (tilted 0.24 rad toward +Z viewer)
    const stagePivot = new THREE.Group();
    stagePivot.position.set(-0.16, 0.855, 0.02);
    stagePivot.rotation.x = 0.24;
    g.add(stagePivot);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.036, 0.48), this.mats.brass);
    stagePivot.add(frame);

    // Inverted astronomical silver-halide dual glass negatives (+20 mm proud above brass stage)
    const pCanv = document.createElement('canvas');
    pCanv.width = 512;
    pCanv.height = 288;
    const ctx = pCanv.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#1b1610';
      ctx.fillRect(0, 0, 512, 288);

      const stars = [
        [34, 46, 2.0], [72, 62, 1.6], [196, 48, 2.3], [52, 134, 1.8],
        [188, 124, 1.7], [44, 198, 2.2], [96, 212, 1.5], [178, 204, 2.0],
        [148, 76, 1.9], [86, 96, 1.4],
      ];
      // Three 14th-magnitude background stars right inside the L4 (+60.00°) reticle!
      const l4Stars = [
        [124, 134, 2.3],
        [139, 146, 2.1],
        [118, 154, 1.9],
      ];

      for (let side = 0; side < 2; side++) {
        const ox = side === 0 ? 12 : 264;
        // Backlit milk-glass negative emulsion
        ctx.fillStyle = '#f3ecda';
        ctx.fillRect(ox, 14, 236, 236);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.strokeRect(ox, 14, 236, 236);

        // Fine astrometric reseau grid
        ctx.strokeStyle = 'rgba(71, 85, 105, 0.20)';
        ctx.lineWidth = 1;
        for (let gStep = 40; gStep < 236; gStep += 40) {
          ctx.beginPath();
          ctx.moveTo(ox + gStep, 14); ctx.lineTo(ox + gStep, 250);
          ctx.moveTo(ox, 14 + gStep); ctx.lineTo(ox + 236, 14 + gStep);
          ctx.stroke();
        }

        // Unchanged field stars (black dots on white astronomical negative)
        ctx.fillStyle = '#0f172a';
        for (const [sx, sy, sr] of stars) {
          ctx.beginPath();
          ctx.arc(ox + sx, 14 + sy, sr, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = 'bold 10px "Courier New", monospace';
        ctx.fillText('HELENE', ox + 150, 14 + 72, 64);

        // Dashed L4 (+60.00°) fiducial ring centered at (ox + 128, 14 + 142)
        const cx = ox + 128;
        const cy = 14 + 142;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, 38, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#7c2d12';
        ctx.font = 'bold 10.5px "Courier New", monospace';
        ctx.fillText('L4 (+60.00°)', cx - 38, cy + 52, 86);

        if (side === 0) {
          // PLATE 434-A (18 orbits ago): All 3 background stars clearly exposed inside L4!
          ctx.fillStyle = '#0f172a';
          for (const [sx, sy, sr] of l4Stars) {
            ctx.beginPath();
            ctx.arc(ox + sx, 14 + sy, sr, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // PLATE 434-B (03:35 tonight): Unlit octagonal cupola tower silhouette occults all 3 L4 stars!
          // On an inverted negative, zero-light occultation leaves a crisp unexposed pale octagonal silhouette
          // outlined against faint sky fog, erasing the 3 background stars completely!
          ctx.fillStyle = 'rgba(15, 23, 42, 0.10)';
          ctx.beginPath();
          ctx.arc(cx, cy, 35, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#faf6ea';
          ctx.strokeStyle = '#475569';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          // Octagonal drum + cupola crown silhouette
          ctx.moveTo(cx - 18, cy + 20);
          ctx.lineTo(cx - 18, cy - 2);
          ctx.lineTo(cx - 11, cy - 12);
          ctx.lineTo(cx - 6, cy - 22);
          ctx.lineTo(cx + 6, cy - 22);
          ctx.lineTo(cx + 11, cy - 12);
          ctx.lineTo(cx + 18, cy - 2);
          ctx.lineTo(cx + 18, cy + 20);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Five grouped silver-halide shutter exposure pinpricks along the upper cupola rim (2, 3, 5, 7, 11)
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 9.5px "Courier New", monospace';
          ctx.fillText('•• ••• ••••• ••••••• •••••••••••', ox + 26, cy - 26, 194);
        }

        // Plate header & footer labels (all maxWidth-guarded)
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 11.5px "Courier New", monospace';
        ctx.fillText(
          side === 0 ? 'PLATE 434-A · ORBIT 41,190' : 'PLATE 434-B · 03:35 TONIGHT',
          ox + 10,
          32,
          216
        );
        ctx.fillStyle = '#fde68a';
        ctx.font = 'bold 11px "Courier New", monospace';
        ctx.fillText(
          side === 0 ? '3 BKG STARS VISIBLE IN L4' : '3 STARS OCCULTED IN L4',
          ox + 16,
          273,
          208
        );
      }
    }
    const platesTex = new THREE.CanvasTexture(pCanv);
    platesTex.colorSpace = THREE.SRGBColorSpace;
    const platesMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.43),
      new THREE.MeshStandardMaterial({
        map: platesTex,
        emissive: '#fff5dc',
        emissiveMap: platesTex,
        emissiveIntensity: 0.48,
        roughness: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    platesMesh.rotation.x = -Math.PI * 0.5;
    platesMesh.position.y = 0.024;
    stagePivot.add(platesMesh);

    // Twin brass guide rails + shuttling Blink Stereoscope Ocular Carriage (+92 mm above glass negatives)
    for (const rz of [-0.19, 0.19]) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.80, 8), this.mats.brass);
      rail.rotation.z = Math.PI * 0.5;
      rail.position.set(0, 0.068, rz);
      stagePivot.add(rail);
    }
    const blinkCarriage = new THREE.Group();
    blinkCarriage.position.set(-0.19, 0.075, 0);
    const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.40), this.mats.copper);
    const ocularTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.11, 12), this.mats.brass);
    ocularTube.position.y = 0.06;
    const ocularRim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 16), this.mats.darkIron);
    ocularRim.rotation.x = Math.PI * 0.5;
    ocularRim.position.y = 0.116;
    blinkCarriage.add(bridgeBar, ocularTube, ocularRim);
    stagePivot.add(blinkCarriage);

    // 3. Penciled Manila Glass-Plate Envelope on right side of desk (+20 mm proud of mahogany top)
    const envCanv = document.createElement('canvas');
    envCanv.width = 256;
    envCanv.height = 192;
    const eCtx = envCanv.getContext('2d');
    if (eCtx) {
      eCtx.fillStyle = '#e7d3a8';
      eCtx.fillRect(0, 0, 256, 192);
      eCtx.strokeStyle = '#78350f';
      eCtx.lineWidth = 3;
      eCtx.strokeRect(4, 4, 248, 184);
      eCtx.fillStyle = '#78350f';
      eCtx.font = 'bold 13px "Courier New", monospace';
      eCtx.fillText('PLATE ENV. #434-A/B', 14, 28, 228);
      eCtx.fillStyle = '#1e293b';
      eCtx.font = '13px Georgia, serif';
      eCtx.fillText('Sector: Saturn L4 (+60.00°)', 14, 58, 228);
      eCtx.fillText('Exp. 03:35 · J. Keeler-IV', 14, 84, 228);
      eCtx.fillText('“Plates: 3 m14 stars gone.', 14, 118, 228);
      eCtx.fillText('Ledger #9: 0.00 m/s drift.”', 14, 142, 228);
      eCtx.fillStyle = '#7c2d12';
      eCtx.font = 'bold 11.5px "Courier New", monospace';
      eCtx.fillText('TARGET 5 SET ON REFRACTOR', 14, 172, 228);
    }
    const envTex = new THREE.CanvasTexture(envCanv);
    envTex.colorSpace = THREE.SRGBColorSpace;
    const envMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.32, 0.24),
      new THREE.MeshStandardMaterial({
        map: envTex,
        roughness: 0.80,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    envMesh.rotation.x = -Math.PI * 0.5;
    envMesh.rotation.z = -0.08;
    envMesh.position.set(0.44, 0.860, 0.04);
    g.add(envMesh);

    const deskLight = new THREE.PointLight('#ffe7b0', 0.46, 4.6);
    deskLight.position.set(-0.16, 1.32, 0.18);
    g.add(deskLight);

    const keeler434PlateEnvelope = {
      id: 'brashear_434_keeler_plate_envelope',
      from: 'Astronomer J. Keeler-IV · West Attic Observatory Pavilion (Room 434)',
      to: 'Allegheny Deep-Sky Blink-Comparator Jacket #434-A/B',
      date: 'Orbit 41,208 · 03:41 Station Time (Penciled Before Attic Evacuation)',
      subject: 'SATURN L4 OCCULTATION PAIR — Zero-Albedo Silhouette at λ + 60.00°',
      salutation: 'Handwritten Jacket Notes on Backlit Glass Negatives 434-A & 434-B:',
      body: [
        '1. DIRECTLY VISIBLE ON PLATES 434-A & 434-B: Comparing Orbit 41,190 (Plate 434-A) against tonight’s 03:35 exposure (Plate 434-B) establishes one fact directly: three 14th-magnitude background stars two degrees ahead of Helene are newly cut off by an unlit octagonal silhouette with grouped upper-rim exposure marks (2 · 3 · 5 · 7 · 11).',
        '2. SEPARATE MICROMETER LEDGER CLAIM (18 TRANSITS): Downstairs wardens treated 1420.405 MHz lock from that bearing as an incoming intercept. However, in my separate filar-micrometer transit ledger (Book #9, Orbits 41,191–41,208), the occulting edge’s angular drift relative to Baker–Porter measured 0.00 arcsec/orbit—indicating co-orbital Trojan stationkeeping if my transit timings hold.',
        '3. SETTING-CIRCLE NOTE: I left Target 5 (λ + 60.00°) clamped on the 9-inch Brashear Equatorial Refractor and its ocular projection disc three paces west. Against dark sky alone the doublet projects only the black star-cutout; it would take Suite 219’s collimated four-relay standing-wave ray to graze that surface and project what structure is parked there.',
      ],
      signoff: '— J. KEELER-IV, ATTIC PAVILION 434 (03:41, CLEARED FOR EAST TUG #3) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Penciled on the manila glass-plate jacket beside the 1904 Brashear Blink Comparator (Floor 4 · Room 434).',
    };

    let blinkSide = 0;
    let blinkPulse = 0;
    animators.push((t, dt) => {
      blinkPulse = Math.max(0, blinkPulse - dt * 0.9);
      const autoSide = blinkPulse > 0 ? (Math.floor(t * 2.6) % 2) : blinkSide;
      const goalX = autoSide === 0 ? -0.19 : 0.19;
      blinkCarriage.position.x += (goalX - blinkCarriage.position.x) * Math.min(1, dt * 8.0);
    });

    interactables.push({
      x,
      y: y + 0.95,
      z,
      radius: 2.5,
      isBlink434: true,
      inspectObj: stagePivot,
      label: 'Blink L4 Glass Photographic Negatives (434)',
      customInspect: {
        kicker: 'ALLEGHENY ASTROMETRY · WEST PAVILION 434',
        title: '1904 Brashear Dual-Plate Blink Comparator (Saturn L4)',
        fyOffset: 0.90,
        pitch: -0.44,
        dist: 0.80,
        operateLabel: 'Read Plate Jacket [Space]',
      },
      action: (sound, game) => {
        blinkSide = (blinkSide + 1) % 2;
        blinkPulse = 2.4;
        const fresh = Boolean(game?.recordDiscovery?.('brashear_434_blink_plates'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON BACKLIT GLASS NEGATIVES (434-A vs. 434-B)${fresh ? ' [Discovery Logged]' : ''} — On left negative 434-A (Orbit 41,190), three black star dots appear cleanly inside the dashed L4 (+60.00°) ring. On right negative 434-B (03:35 tonight), all three stars vanish behind an unexposed octagonal cupola silhouette with five grouped exposure marks along its upper rim (••  •••  •••••  •••••••  •••••••••••). Press [Space] to read Astronomer Keeler-IV’s penciled plate jacket.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(keeler434PlateEnvelope);
        return `ALLEGHENY BLINK COMPARATOR (PLATES 434-A / 434-B)${fresh ? ' [Discovery Logged]' : ''} — Opened Astronomer Keeler-IV’s 03:41 Plate Jacket.`;
      },
    });

    group.add(g);
  }

  /**
   * Floor 4 Combined Room 446H + 446G Landmark — W3VC Carnegie Tech Radio Club (est. 1913)
   * Deep-Space CW Beacon, Glowing Eimac Triode Linear Amplifier, Waterfall Display & QSL Wall.
   */
  _buildW3VCDeepSpaceStation(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Wide oak operating bench + shelf riser
    const desk = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.06, 0.78), this.mats.oak);
    desk.position.y = 0.76;
    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.04, 0.30), this.mats.mahogany);
    riser.position.set(0, 1.18, -0.20);
    g.add(desk, riser);
    for (const sx of [-0.80, 0.80]) {
      for (const sz of [-0.32, 0.32]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), this.mats.oak);
        leg.position.set(sx, 0.37, sz);
        g.add(leg);
      }
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.045), this.mats.mahogany);
      post.position.set(sx, 0.97, -0.20);
      g.add(post);
    }

    // 2. Heavy Collins/Eimac CW Transceiver + Dual Glowing 3-500Z Vacuum Tubes
    const rigChassis = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.42), this.mats.darkIron);
    rigChassis.position.set(-0.38, 0.96, -0.06);
    g.add(rigChassis);

    // Fluted brass Pi-Network Plate & Load vernier dials (+22 mm proud of transceiver front panel z=+0.15)
    const makeVernierDial = (dx) => {
      const grp = new THREE.Group();
      grp.position.set(dx, 0.91, 0.172);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.022, 16), this.mats.brass);
      skirt.rotation.x = Math.PI * 0.5;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.036, 0.026, 14), this.mats.copper);
      knob.rotation.x = Math.PI * 0.5;
      knob.position.z = 0.020;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.026, 0.008), this.mats.parchment);
      tick.position.set(0, 0.018, 0.036);
      grp.add(skirt, knob, tick);
      g.add(grp);
      return grp;
    };
    const plateDial = makeVernierDial(-0.52);
    const loadDial = makeVernierDial(-0.24);

    // Illuminated SWR / Plate-Dip Bezel Gauge (+20 mm proud at y=1.045, z=+0.170)
    const swrBezel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.075, 0.020), this.mats.brass);
    swrBezel.position.set(-0.38, 1.048, 0.170);
    const swrFace = new THREE.Mesh(new THREE.PlaneGeometry(0.136, 0.054), this.mats.parchment);
    swrFace.position.set(-0.38, 1.048, 0.196);
    const swrNeedlePivot = new THREE.Group();
    swrNeedlePivot.position.set(-0.38, 1.028, 0.214);
    const swrNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.040, 0.004), this.mats.darkIron);
    swrNeedle.position.y = 0.018;
    swrNeedlePivot.add(swrNeedle);
    g.add(swrBezel, swrFace, swrNeedlePivot);

    const tubes = [];
    const tubeMat = this.mats.plasmaAmber.clone();
    for (const tx of [-0.50, -0.26]) {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.18, 12), this.mats.glassTube);
      glass.position.set(tx, 1.22, -0.06);
      const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 8), tubeMat);
      filament.position.set(tx, 1.21, -0.06);
      g.add(glass, filament);
      tubes.push(filament);
    }
    const w3vcLight = new THREE.PointLight('#7dd3fc', 0.20, 8.5, 1.6);
    w3vcLight.position.set(-0.08, 1.42, 0.18);
    g.add(w3vcLight);

    // Backlit W3VC Hydrogen-Line / HF CW Waterfall & Callsign Screen (staggered +Z)
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 512;
    sCanvas.height = 256;
    const sCtx = sCanvas.getContext('2d');
    const scrTex = new THREE.CanvasTexture(sCanvas);
    scrTex.colorSpace = THREE.SRGBColorSpace;
    const scrMat = new THREE.MeshStandardMaterial({
      map: scrTex,
      emissive: '#ffffff',
      emissiveMap: scrTex,
      emissiveIntensity: 0.62,
      roughness: 0.35,
    });

    // W3VC Pi-Network Plate-Dip & Miami Gaiasphere Carrier Lock Minigame State
    const wState = {
      plateTap: 1,
      loadTap: 6,
      targetPlate: 5,
      targetLoad: 3,
      locked: false,
      overloadFlash: 0,
      keyFlash: 0,
      gameRef: null,
    };

    const calcSwr = () => {
      const dP = Math.min(Math.abs(wState.plateTap - wState.targetPlate), 8 - Math.abs(wState.plateTap - wState.targetPlate));
      const dL = Math.min(Math.abs(wState.loadTap - wState.targetLoad), 8 - Math.abs(wState.loadTap - wState.targetLoad));
      const swr = 1.00 + 0.42 * dP + 0.36 * dL + 0.14 * dP * dL;
      const plateMa = Math.round(205 + (swr - 1.0) * 145);
      const match = Math.max(0, Math.min(1, 1.0 - (swr - 1.0) / 3.2));
      return { swr, plateMa, match, dP, dL };
    };

    const drawWaterfallScreen = (carrierActive = false) => {
      const { swr, plateMa } = calcSwr();
      sCtx.fillStyle = '#071118';
      sCtx.fillRect(0, 0, 512, 256);
      sCtx.strokeStyle = carrierActive ? '#7dd3fc' : '#c89e46';
      sCtx.lineWidth = 4;
      sCtx.strokeRect(4, 4, 504, 248);
      sCtx.fillStyle = '#4ade80';
      sCtx.font = 'bold 20px "Courier New", monospace';
      sCtx.fillText('W3VC · CARNEGIE TECH RADIO CLUB (1913)', 16, 34, 480);
      sCtx.fillStyle = swr <= 1.42 ? '#86efac' : '#fbbf24';
      sCtx.font = 'bold 15px "Courier New", monospace';
      sCtx.fillText(`1420.405 MHz · SWR ${swr.toFixed(2)}:1 · Ip ${plateMa}mA`, 16, 62, 480);

      const peakCol = 8 + wState.plateTap * 5;
      const targetCol = 8 + wState.targetPlate * 5;
      for (let row = 0; row < 17; row++) {
        const yRow = 78 + row * 8;
        for (let col = 0; col < 48; col++) {
          const isSignal = Math.abs(col - targetCol) <= 1 && (carrierActive || row % 2 === 0);
          const isTuner = col === peakCol && row < 4;
          if (isSignal && carrierActive) sCtx.fillStyle = '#fef08a';
          else if (isSignal) sCtx.fillStyle = swr <= 1.42 ? '#4ade80' : '#fb923c';
          else if (isTuner) sCtx.fillStyle = '#38bdf8';
          else sCtx.fillStyle = ((col * 7 + row * 3) % 11 === 0) ? 'rgba(56, 189, 248, 0.36)' : 'rgba(16, 185, 129, 0.14)';
          sCtx.fillRect(18 + col * 9.8, yRow, 7, 5);
        }
      }
      sCtx.fillStyle = carrierActive ? '#bae6fd' : (swr <= 1.42 ? '#bbf7d0' : '#fde68a');
      sCtx.font = 'bold 13.5px "Courier New", monospace';
      sCtx.fillText(
        carrierActive
          ? 'LINK LOCKED: K4MIA/GAIASPHERE · RST 599 · STATIC NULL'
          : (swr <= 1.42 ? 'PI-NETWORK DIPPED (<1.4:1) — READY TO KEY [3]!' : `TUNE PLATE [${wState.plateTap}/7] & LOAD [${wState.loadTap}/7] FOR DIP`),
        16,
        239,
        480
      );
      scrTex.needsUpdate = true;
    };
    drawWaterfallScreen(false);

    const monHousing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.32, 0.28), this.mats.darkIron);
    monHousing.position.set(0.32, 0.95, -0.06);
    const monFace = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.25), scrMat);
    monFace.position.set(0.32, 0.95, 0.088);
    g.add(monHousing, monFace);

    // 3. Polished brass Vibroplex "Bug" telegraph paddle key at front-right of desk
    const keyBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.22), this.mats.brass);
    keyBase.position.set(0.34, 0.802, 0.22);
    const keyPaddle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.032, 0.16), this.mats.copper);
    keyPaddle.position.set(0.34, 0.835, 0.24);
    g.add(keyBase, keyPaddle);

    // 4. QSL Postcards pinned along the upper mahogany riser + coiled headphones
    const qslColors = [this.mats.parchment, this.mats.suitAccent, this.mats.blueprint, this.mats.bookOchre];
    for (let q = 0; q < 5; q++) {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.008), qslColors[q % qslColors.length]);
      card.position.set(-0.62 + q * 0.31, 1.30, -0.20);
      card.rotation.z = ((q % 3) - 1) * 0.06;
      g.add(card);
    }

    // 5. Creed Model 75 Paper-Tape Intercept Teleprinter & Severance Buffer Stand
    //    Positioned 1.24m to the operator's left (world x = 92.91, z = 4.06 in 446G/H)
    wState.tapePrintTimer = 0;
    const txLocal = -1.24;
    const tzLocal = 0.04;
    const tpStand = new THREE.Group();
    tpStand.name = 'w3vcCreedTeleprinter';
    tpStand.position.set(txLocal, 0, tzLocal);

    const tpTop = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.48), this.mats.oak);
    tpTop.position.set(0, 0.74, 0);
    tpStand.add(tpTop);
    for (const [lx, lz] of [[-0.24, -0.20], [0.24, -0.20], [-0.24, 0.20], [0.24, 0.20]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.045), this.mats.oak);
      leg.position.set(lx, 0.36, lz);
      tpStand.add(leg);
    }
    // Braided shielded coax umbilical linking W3VC receiver chassis (-0.88) to Teleprinter (-1.00)
    const coaxRun = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 8), this.mats.copper);
    coaxRun.rotation.z = Math.PI * 0.5;
    coaxRun.position.set(0.22, 0.79, -0.08);
    tpStand.add(coaxRun);

    // Cast-iron Creed teleprinter body, sloped platen hood & chattering typehead
    const tpBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.34), this.mats.darkIron);
    tpBody.position.set(0, 0.86, -0.02);
    const tpPlaten = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 12), this.mats.brass);
    tpPlaten.rotation.z = Math.PI * 0.5;
    tpPlaten.position.set(0, 0.99, -0.04);
    const tpTypehead = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.055), this.mats.copper);
    tpTypehead.position.set(0, 0.99, 0.035);
    tpStand.add(tpBody, tpPlaten, tpTypehead);

    // Dual brass 5-hole punch-tape reels on side bracket
    const tpReelFeed = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.024, 18), this.mats.brass);
    tpReelFeed.rotation.z = Math.PI * 0.5;
    tpReelFeed.position.set(-0.24, 0.94, -0.06);
    const tpReelTake = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.024, 18), this.mats.brass);
    tpReelTake.rotation.z = Math.PI * 0.5;
    tpReelTake.position.set(0.24, 0.94, -0.06);
    tpStand.add(tpReelFeed, tpReelTake);

    // Printed ivory paper dispatch sheet emerging from platen (+24 mm proud of platen/body)
    const tapeCanv = document.createElement('canvas');
    tapeCanv.width = 256;
    tapeCanv.height = 320;
    const drawTapeSheet = (decoded) => {
      const tCtx = tapeCanv.getContext('2d');
      if (!tCtx) return;
      tCtx.fillStyle = '#f2e6c9';
      tCtx.fillRect(0, 0, 256, 320);
      tCtx.fillStyle = '#3b2e20';
      tCtx.font = 'bold 12px "Courier New", monospace';
      tCtx.fillText('CREED 75 · W3VC BUFFER', 18, 28, 220);
      tCtx.fillStyle = decoded ? '#065f46' : '#991b1b';
      tCtx.fillRect(18, 36, 220, 3);
      tCtx.font = 'bold 11px "Courier New", monospace';
      tCtx.fillText(decoded ? 'DECODED · 04:00 TUG-3 LOG' : 'HASH LOCK · 1420.405 MHZ', 18, 56, 220);
      tCtx.fillStyle = '#261e16';
      tCtx.font = '10px "Courier New", monospace';
      const lines = decoded
        ? [
            '04:00:02 COLLAR BOLTS FIRED',
            '04:00:19 NODE SLIP -18M 47S',
            '04:01:08 TUG-3 IR SCAN 161D:',
            '  "SOFA WAS COLD AT 03:46--',
            '   THERMAL FIGURE FADING IN',
            '   NOW, 2M AFTER LAUNCH?!"',
            '04:01:44 DO NOT TURN BACK.',
            '  HOLD 219 UNTIL 4 RELAYS',
            '  PHASE-LOCKED. -- K4MIA',
          ]
        : [
            '04:00:02 TUG-3 COLL//###//',
            '%% 1420.405 MHZ PRIME HASH',
            '..IR SCAN BH-161D: [////]',
            '..PHASE SLIP dT = -1#M ##S',
            '## CARRIER UNLOCKED ##',
            'TUNE W3VC < 1.40:1 SWR',
            'AND KEY [3] TO FILTER',
            'STORED SEVERANCE BUFFER.',
          ];
      lines.forEach((ln, idx) => {
        tCtx.fillText(ln, 18, 82 + idx * 24, 220);
      });
    };
    drawTapeSheet(false);
    const tapeTex = new THREE.CanvasTexture(tapeCanv);
    tapeTex.colorSpace = THREE.SRGBColorSpace;
    const tapeMat = new THREE.MeshStandardMaterial({
      map: tapeTex,
      roughness: 0.80,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    const tapeStrip = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.27), tapeMat);
    tapeStrip.position.set(0, 1.11, -0.075);
    tapeStrip.rotation.x = -0.28;
    tpStand.add(tapeStrip);

    // Status jewel on front bezel (amber when static-locked, emerald-cyan once decoded)
    const tpJewelMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const tpJewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), tpJewelMat);
    tpJewel.position.set(-0.15, 0.90, 0.172);
    tpStand.add(tpJewel);
    g.add(tpStand);

    const w3vcGarbledTape = {
      id: 'w3vc_severance_tape_garbled',
      from: 'W3VC Creed Model 75 Automatic Intercept Buffer (Attic 446G/H)',
      to: 'Station Duty Operator · 1420.405 MHz Guard Channel',
      date: 'Orbit 41,208 · 04:00:02 – 04:02:44 Station Time (UNFILTERED)',
      subject: 'GARBLED SEVERANCE TAPE — Prime-Harmonic Hash Overwhelms Discriminator',
      salutation: 'Punched Paper-Tape Buffer (91% Carrier Interference):',
      body: [
        '04:00:02  K4MIA/TUG-3 DE W3VC-AUTO · EXPLOSIVE COLLAR BOLTS FIRED · RANGE 1,410 M … [1420.405 MHZ ZETA-COMB INTERFERENCE] …',
        '04:00:19  TUG-3 DOPPLER LOG: HULL STRAIN ANOMALY ACROSS [#### CARRIER OVERFLOW ####] · Δt = [####] …',
        '04:02:08  VOICE/CW OVERRIDE (LINDQVIST, M. — TUG-3 AFT SCOPE): “—W3VC, LOG THIS! LOOK THROUGH THE 161D NORTH MALL GLASS ON INFRARED—AT 03:38 AND 03:46 THAT SOFA WAS [#### 1420.405 MHZ COMB SATURATION ####]—”',
      ],
      signoff: '[DISCRIMINATOR SATURATED BY 1420.405 MHZ STANDING WAVE]',
      postscript: 'Operator Note stenciled on teleprinter hood: “To strip Riemannian comb hash from a stored tape, dip W3VC’s [1] Plate Cap & [2] Load Coil below 1.40:1 SWR on the rig beside this stand and press [3] Key CQ GAIASPHERE.”',
      sourceTitle: 'Punched paper-tape spool on the Creed Model 75 teleprinter beside the W3VC transceiver (Floor 4 · Room 446G/H).',
    };

    const w3vcDecodedTape = {
      id: 'w3vc_severance_tape_decoded',
      from: 'Miami Gaiasphere Tug #3 (K4MIA/M) ↔ W3VC Auto-Relay (Attic 446G/H)',
      to: 'Permanent Severance Black-Box Record · Guard Band 1420.405 MHz',
      date: 'Orbit 41,208 · 04:00:02 – 04:02:44 Station Time (PHASE-CONJUGATE DECODED)',
      subject: 'DECODED 04:00 SEVERANCE TRANSCRIPT — Tug #3 Aft Infrared & Doppler Log',
      salutation: 'Creed Model 75 Clean Printout (1420.405 MHz Comb Null Applied):',
      body: [
        '04:00:02  [W3VC-AUTO]: Umbilical severance bolts fired cleanly. Tug #3 (Dietrich Philosophy & Statistics) clearing East Pavilion forecourt at 18.4 m/s.',
        '04:00:19  [TUG-3 NAV TELEMETRY]: Sudden 1,127-second (−18m 47s) Doppler phase discontinuity registered along the hull axis linking West Rotunda 219, Mezzanine B50, and East End-Bay 161D.',
        '04:02:08  [M. LINDQVIST · TUG-3 AFT SCOPE]: “W3VC, log this—look at the long-wave infrared scan through the 161D North Mall glass! Both Hornbostel and I looked straight at that cordovan sofa at 03:38 and 03:46 and saw nobody there, only a reflection in the windowpane. Two minutes after collar severance, a warm human figure is lying on those exact cushions!”',
        '04:02:44  [CHIEF ENG. VANCE · TUG-3 HELM]: “Negative on burn-back, Lindqvist—our delta-v margin to the Gaiasphere is zero. If that Doppler spike is real, my working guess is that 219’s standing wave held the east brick end-node nineteen minutes behind the hull clock until severance collapsed it. Transmit one blind advisory to the W3VC buffer: DO NOT touch the Suite 219 core unshielded until all four departmental tuning-fork relays are humming in phase.”',
      ],
      signoff: '— END OF RECORDED GUARD-BAND BURST · CARRIER LOST AT RANGE 42,800 KM —',
      postscript: 'Permanently logged in your personal station record — readable anytime at this teleprinter without re-tuning.',
      sourceTitle: 'Decoded via W3VC phase-conjugate carrier lock on the Creed Model 75 teleprinter (Floor 4 · Room 446G/H).',
    };

    const isTapeUnlocked = (game) => Boolean(game?.hasDiscovery?.('w3vc_severance_log'));

    const openTapeTranscript = (sound, game) => {
      wState.gameRef = game || wState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      const unlocked = isTapeUnlocked(game);
      if (unlocked) game?.recordDiscovery?.('w3vc_severance_log');
      if (game?.inspectState?.active) {
        game.closeObjectInspect?.();
      }
      if (game?.openLetterModal) {
        game.openLetterModal(unlocked ? w3vcDecodedTape : w3vcGarbledTape);
      }
      return unlocked
        ? 'Opened decoded 04:00 Tug-3 Severance Transcript.'
        : 'Intercept tape is 91% prime-harmonic hash — lock W3VC (< 1.40:1 SWR) to filter and decode.';
    };

    let prevTapeVisual = false;

    let prevCarrierVis = false;
    animators.push((t, dt) => {
      wState.keyFlash = Math.max(0, wState.keyFlash - dt * 0.65);
      wState.overloadFlash = Math.max(0, wState.overloadFlash - dt * 1.4);

      const fx = wState.gameRef?.collab?.getWorldEffect('w3vc_ion_clear');
      const fxStrength = fx?.active ? fx.strength : 0;
      const isCarrier = fxStrength > 0.02;
      if (isCarrier !== prevCarrierVis) {
        prevCarrierVis = isCarrier;
        if (!isCarrier && wState.locked) {
          // Ring-plane solar-wind plasma detuned the roof dipole back to baseline
          wState.locked = false;
          wState.targetPlate = (wState.targetPlate + 3) % 8;
          wState.targetLoad = (wState.targetLoad + 5) % 8;
        }
        drawWaterfallScreen(isCarrier);
      }

      const targetPlateRot = -((wState.plateTap / 8) * Math.PI * 1.6 - Math.PI * 0.8);
      const targetLoadRot = -((wState.loadTap / 8) * Math.PI * 1.6 - Math.PI * 0.8);
      plateDial.rotation.z += (targetPlateRot - plateDial.rotation.z) * Math.min(1, dt * 12);
      loadDial.rotation.z += (targetLoadRot - loadDial.rotation.z) * Math.min(1, dt * 12);

      const { swr } = calcSwr();
      const needleGoal = Math.max(-0.62, Math.min(0.62, (swr - 2.2) * 0.36));
      swrNeedlePivot.rotation.z += (-needleGoal - swrNeedlePivot.rotation.z) * Math.min(1, dt * 10);

      if (wState.overloadFlash > 0.05) {
        tubeMat.color.set('#ff3b28'); // Anode cherry-red overload!
      } else if (isCarrier) {
        tubeMat.color.set('#bae6fd');
      } else {
        tubeMat.color.set('#ffad42');
      }

      const pulse = 1.0 + wState.keyFlash * (0.42 + 0.30 * Math.sin(t * 28.0)) + fxStrength * 0.25;
      for (const tb of tubes) {
        tb.scale.set(pulse, 1.0, pulse);
      }
      keyPaddle.rotation.y = wState.keyFlash > 0 ? 0.14 * Math.sin(t * 32.0) : 0;
      w3vcLight.intensity = 0.20 + wState.keyFlash * 0.55 + fxStrength * 1.65;

      // Creed Model 75 teleprinter animation & decoded state sync
      wState.tapePrintTimer = Math.max(0, (wState.tapePrintTimer || 0) - dt);
      const tapeUnlocked = isTapeUnlocked(wState.gameRef);
      if (tapeUnlocked !== prevTapeVisual) {
        prevTapeVisual = tapeUnlocked;
        drawTapeSheet(tapeUnlocked);
        tapeTex.needsUpdate = true;
        tpJewelMat.color.set(tapeUnlocked ? '#34d399' : '#f59e0b');
      }
      if (wState.tapePrintTimer > 0) {
        tpTypehead.position.x = Math.sin(t * 42.0) * 0.11;
        tpReelFeed.rotation.x += dt * 4.5;
        tpReelTake.rotation.x += dt * 5.2;
      } else {
        tpTypehead.position.x *= 0.85;
      }
    });

    const stepPlate = (sound, game) => {
      wState.gameRef = game || wState.gameRef;
      wState.plateTap = (wState.plateTap + 1) % 8;
      const { swr, plateMa } = calcSwr();
      drawWaterfallScreen(Boolean(game?.collab?.getWorldEffect('w3vc_ion_clear')?.active));
      if (sound.playPiNetworkBeat) sound.playPiNetworkBeat(swr, false);
      else sound.playClockTick();
      return `PLATE TUNING CAPACITOR TAP ${wState.plateTap}/7 — Anode current ${plateMa} mA, SWR ${swr.toFixed(2)}:1. Dip plate current with [1], then peak antenna loading with [2] until SWR drops below 1.40:1!`;
    };

    const stepLoad = (sound, game) => {
      wState.gameRef = game || wState.gameRef;
      wState.loadTap = (wState.loadTap + 1) % 8;
      const { swr, plateMa } = calcSwr();
      drawWaterfallScreen(Boolean(game?.collab?.getWorldEffect('w3vc_ion_clear')?.active));
      if (sound.playPiNetworkBeat) sound.playPiNetworkBeat(swr, false);
      else sound.playClockTick();
      return `ROLLER INDUCTOR LOAD TAP ${wState.loadTap}/7 — Roof dipole impedance match at SWR ${swr.toFixed(2)}:1 (${plateMa} mA). ${swr <= 1.42 ? 'Resonance achieved — press [3] Key CQ GAIASPHERE!' : 'Adjust [1] Plate & [2] Load into the green <1.4:1 SWR zone.'}`;
    };

    const keyBeacon = (sound, game) => {
      wState.gameRef = game || wState.gameRef;
      const { swr, plateMa } = calcSwr();
      if (swr > 1.42) {
        wState.overloadFlash = 1.0;
        if (sound.playPiNetworkBeat) sound.playPiNetworkBeat(swr, true);
        return `HIGH SWR ANODE OVERLOAD (${swr.toFixed(2)}:1 · ${plateMa} mA) — Reflected RF arcs across the Eimac 3-500Z tank coil! Tune [1] Plate Cap & [2] Load Coil into the green resonance zone (<1.40:1 SWR) before keying.`;
      }

      wState.locked = true;
      wState.keyFlash = 2.6;
      wState.tapePrintTimer = 3.6;
      const newlyDecoded = Boolean(game?.recordDiscovery?.('w3vc_severance_log'));
      drawTapeSheet(true);
      tapeTex.needsUpdate = true;
      tpJewelMat.color.set('#34d399');
      prevTapeVisual = true;
      drawWaterfallScreen(true);
      if (sound.playMorseCallsign) sound.playMorseCallsign();
      if (sound.playHarmonicChord) sound.playHarmonicChord(3);

      const perfect = swr <= 1.05;
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('w3vc_ion_clear', {
          preset: 'ion_clear',
          level: perfect ? 1.0 : 0.84,
          durSec: 420,
          mode: perfect ? 2 : 1,
          floor: '4',
          room: '446H',
          label: 'W3VC Gaiasphere Carrier Lock (446H)',
          toast: `W3VC Attic Beacon${who} locked onto K4MIA/Gaiasphere — Riemannian static clears across the station…`,
          by: game.travelerName || '',
        });
      }
      return `W3VC DE K4MIA/GAIASPHERE · RST 599 (${swr.toFixed(2)}:1 SWR) — 1420.405 MHz phase-conjugate carrier clears static across all 8 decks AND${newlyDecoded ? ' newly' : ''} decodes the 04:00 Tug-3 Severance Transcript on the Creed Teleprinter ([5] or [E] beside desk)!`;
    };

    const retuneBand = (sound, game) => {
      wState.gameRef = game || wState.gameRef;
      wState.targetPlate = (wState.targetPlate + 3) % 8;
      wState.targetLoad = (wState.targetLoad + 5) % 8;
      if (wState.plateTap === wState.targetPlate && wState.loadTap === wState.targetLoad) {
        wState.targetPlate = (wState.targetPlate + 2) % 8;
      }
      wState.locked = false;
      drawWaterfallScreen(false);
      sound.playLeverClunk();
      const { swr } = calcSwr();
      return `RING-PLANE IONOSPHERIC SHIFT — Roof dipole reactance shifted (current SWR ${swr.toFixed(2)}:1). Dip [1] Plate Cap and peak [2] Load Coil to re-lock 1420.405 MHz!`;
    };

    interactables.push({
      x,
      y: y + 1.05,
      z,
      radius: 2.6,
      inspectObj: g,
      label: 'Key W3VC Deep-Space Beacon (CQ W3VC)',
      customInspect: {
        kicker: 'DEEP-SPACE CW MINIGAME · ATTIC LAB 446G/H',
        title: 'W3VC Carnegie Tech Radio Club (1913) Pi-Network Transceiver',
        operateLabel: 'Key CW Paddle [Space]',
      },
      minigame: {
        id: 'w3vc_446',
        fxId: 'w3vc_ion_clear',
        getControls: (game) => {
          wState.gameRef = game || wState.gameRef;
          const fx = game?.collab?.getWorldEffect('w3vc_ion_clear');
          const { swr, plateMa, match } = calcSwr();
          const ready = swr <= 1.42;
          let status = `Plate [${wState.plateTap}/7] · Load [${wState.loadTap}/7] · SWR ${swr.toFixed(2)}:1 · Ip ${plateMa} mA`;
          const myTapeDone = isTapeUnlocked(game);
          if (fx?.active && myTapeDone) {
            status = `CARRIER LOCKED TO K4MIA/GAIASPHERE (${fx.remainSec}s) · Static nulled & your 04:00 Creed Tape is decoded [5]`;
          } else if (fx?.active && !myTapeDone) {
            status = `SHARED SKY CLEAR (${fx.remainSec}s) · Your Creed Tape Still Undecoded — ${ready ? 'Press [3] Key CQ to Decode!' : `Tune < 1.40:1 SWR (now ${swr.toFixed(2)}:1)`}`;
          } else if (ready) {
            status += ' · ★ RESONANT DIP! Press [3] Key CQ GAIASPHERE!';
          } else {
            status += ' · Tune < 1.40:1 SWR';
          }
          return {
            status,
            meter: {
              value: match,
              zoneMin: 0.86,
              zoneMax: 1.00,
              color: ready
                ? 'linear-gradient(90deg, #38bdf8, #86efac)'
                : 'linear-gradient(90deg, #dc2626, #f59e0b)',
              label: `SWR ${swr.toFixed(2)}:1`,
            },
            buttons: [
              {
                key: '1',
                label: `Plate Cap: ${wState.plateTap}/7`,
                onClick: stepPlate,
              },
              {
                key: '2',
                label: `Load Coil: ${wState.loadTap}/7`,
                onClick: stepLoad,
              },
              {
                key: '3',
                label: 'Key CQ GAIASPHERE',
                active: ready,
                onClick: keyBeacon,
              },
              {
                key: '4',
                label: 'Shift Dipole Drift',
                onClick: retuneBand,
              },
              {
                key: '5',
                label: isTapeUnlocked(game) ? '★ Read 04:00 Tape' : 'Inspect Tape Buffer',
                active: isTapeUnlocked(game),
                onClick: openTapeTranscript,
              },
            ],
          };
        },
      },
      action: (sound, game) => keyBeacon(sound, game),
    });

    const tpWorldX = x + txLocal * Math.cos(yaw) + tzLocal * Math.sin(yaw);
    const tpWorldZ = z - txLocal * Math.sin(yaw) + tzLocal * Math.cos(yaw);
    interactables.push({
      x: tpWorldX,
      y: y + 0.98,
      z: tpWorldZ,
      radius: 2.15,
      noInspect: true,
      label: 'Read W3VC Severance Intercept Tape',
      getLabel: (game) =>
        isTapeUnlocked(game)
          ? 'Read Decoded 04:00 Severance Transcript ★ (Creed Teleprinter)'
          : 'Read W3VC Severance Intercept Tape (Garbled · Tune W3VC to Decode)',
      action: (sound, game) => openTapeTranscript(sound, game),
    });

    group.add(g);
  }

  /**
   * Basement Level B Room B6 Landmark — Otto Stern's 1933–1945 Carnegie Tech Molecular-Beam
   * & Fizeau Slotted-Disk Velocity-Selector Vacuum Bench (Nobel Prize in Physics, 1943).
   * Built in Porter Hall's vibration-isolated subterranean basement by Otto Stern,
   * Immanuel Estermann, and Oliver C. Simpson to measure free-atom Maxwell–Boltzmann
   * velocity distributions and atomic/nuclear magnetic spin deflections.
   */
  _buildOttoSternMolecularBeamBench(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Vibration-isolated limestone optical slab on four cast-iron spring pedestals
    for (const sx of [-1.06, 1.06]) {
      for (const sz of [-0.28, 0.28]) {
        const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.72, 10), this.mats.darkIron);
        ped.position.set(sx, 0.36, sz);
        const spring = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.018, 7, 14), this.mats.copper);
        spring.rotation.x = Math.PI * 0.5;
        spring.position.set(sx, 0.68, sz);
        g.add(ped, spring);
      }
    }
    const slab = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.12, 0.84), this.mats.limestone);
    slab.position.y = 0.78;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.15, 0.06), this.mats.darkIron);
    apron.position.set(0, 0.59, 0.34);
    g.add(slab, apron);

    // Engraved brass dedication plaque (+18 mm proud of iron apron face to prevent Z-fighting)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 128;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#231b11';
    pCtx.fillRect(0, 0, 640, 128);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(5, 5, 630, 118);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 17.5px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('OTTO STERN MOLECULAR-BEAM LAB · PORTER B6 (1933–1945)', 320, 42, 608);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 15px Georgia, serif';
    pCtx.fillText('Direct Maxwell–Boltzmann Velocity Selector & Spin-Deflection Vacuum Bench', 320, 76, 608);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('O. STERN (NOBEL 1943) · I. ESTERMANN · O. C. SIMPSON · CARNEGIE TECH', 320, 106, 608);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.135),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.38, metalness: 0.42 })
    );
    plaque.position.set(0, 0.59, 0.388);
    g.add(plaque);

    // 2. Evacuated 3-Stage Molecular-Beam Line along y = 1.18
    for (const saddleX of [-0.96, -0.34, 0.34, 0.96]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.14), this.mats.darkIron);
      post.position.set(saddleX, 0.98, 0);
      g.add(post);
    }

    // Stage A (x = -0.96): Cesium/Potassium Effusion Oven Chamber + glowing pyrometer viewport
    const ovenPot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.44, 14), this.mats.darkIron);
    ovenPot.position.set(-0.96, 1.18, 0);
    const ovenCap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.035, 14), this.mats.brass);
    ovenCap.position.set(-0.96, 1.418, 0);
    const ovenSlit = new THREE.Mesh(new THREE.CircleGeometry(0.048, 14), this.mats.plasmaAmber);
    ovenSlit.position.set(-0.96, 1.18, 0.168);
    g.add(ovenPot, ovenCap, ovenSlit);

    // Stage B (x = -0.34): Glass-Windowed Fizeau Toothed-Wheel Velocity Selector
    const glassSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.50, 16), this.mats.glassTube);
    glassSleeve.rotation.z = Math.PI * 0.5;
    glassSleeve.position.set(-0.34, 1.18, 0);
    g.add(glassSleeve);
    for (const fx of [-0.605, -0.075]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.028, 16), this.mats.brass);
      flange.rotation.z = Math.PI * 0.5;
      flange.position.set(fx, 1.18, 0);
      g.add(flange);
    }

    const selectorSpin = new THREE.Group();
    selectorSpin.position.set(-0.34, 1.18, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.46, 8), this.mats.mercury);
    shaft.rotation.z = Math.PI * 0.5;
    selectorSpin.add(shaft);
    for (const dx of [-0.15, 0.15]) {
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.010, 18), this.mats.brass);
      disk.rotation.z = Math.PI * 0.5;
      disk.position.x = dx;
      selectorSpin.add(disk);
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2;
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.23), this.mats.copper);
        spoke.position.x = dx;
        spoke.rotation.x = ang;
        selectorSpin.add(spoke);
      }
    }
    g.add(selectorSpin);

    // Collimated atomic-beam trace visible through the evacuated sight-glass
    const beamRay = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.78, 8), this.mats.plasmaCyan);
    beamRay.rotation.z = Math.PI * 0.5;
    beamRay.position.set(0.0, 1.18, 0);
    g.add(beamRay);

    // Connecting vacuum collars between stages
    for (const cx of [-0.74, 0.02, 0.66]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.24, 12), this.mats.brass);
      tube.rotation.z = Math.PI * 0.5;
      tube.position.set(cx, 1.18, 0);
      g.add(tube);
    }

    // Stage C (x = +0.34): Inhomogeneous Two-Wire Deflecting Magnet + Heavy Copper Field Coils
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.36), this.mats.darkIron);
    yoke.position.set(0.34, 1.18, 0);
    g.add(yoke);
    for (const cz of [-0.14, 0.14]) {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.20, 14), this.mats.copper);
      coil.position.set(0.34, 1.36, cz);
      g.add(coil);
    }

    // Stage D (x = +0.96): Langmuir–Taylor Hot-Tungsten Ionization Detector & Mirror-Galvanometer Scale
    const detBell = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.38, 14), this.mats.brass);
    detBell.position.set(0.96, 1.18, 0);
    g.add(detBell);

    const beamLamp = new THREE.PointLight('#c084fc', 0.42, 3.4);
    beamLamp.position.set(0.0, 1.38, 0.18);
    g.add(beamLamp);

    const gCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : { width: 512, height: 256 };
    gCanvas.width = 512;
    gCanvas.height = 256;
    const gCtx = typeof gCanvas.getContext === 'function' ? gCanvas.getContext('2d') : null;

    const galvTex = new THREE.CanvasTexture(gCanvas);
    galvTex.colorSpace = THREE.SRGBColorSpace;
    const galvMat = new THREE.MeshStandardMaterial({
      map: galvTex,
      emissive: '#ffffff',
      emissiveMap: galvTex,
      emissiveIntensity: 0.58,
      roughness: 0.32,
    });
    const galvBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.30, 0.16), this.mats.darkIron);
    galvBox.position.set(0.96, 1.56, -0.08);
    const galvFace = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.25), galvMat);
    galvFace.position.set(0.96, 1.56, 0.018);
    g.add(galvBox, galvFace);

    const needlePivot = new THREE.Group();
    needlePivot.position.set(0.96, 1.45, 0.035);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.18, 0.008), this.mats.plasmaRuby);
    needle.position.y = 0.08;
    needlePivot.add(needle);
    g.add(needlePivot);

    // 3. Twin Rear Glass Mercury-Vapor Diffusion Pumps & Liquid-Air Cold Traps
    for (const px of [-0.62, 0.62]) {
      const hgBulb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), this.mats.mercury);
      hgBulb.position.set(px, 0.93, -0.28);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.52, 12), this.mats.glassTube);
      col.position.set(px, 1.24, -0.28);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.03, 12), this.mats.copper);
      cap.position.set(px, 1.515, -0.28);
      g.add(hgBulb, col, cap);
    }

    const isotopes = [
      { sym: 'Cs-133', tempK: 460, vOpt: 292, targetRpm: 5, targetGrad: 4 },
      { sym: 'K-39',   tempK: 545, vOpt: 590, targetRpm: 7, targetGrad: 6 },
      { sym: 'Rb-85',  tempK: 495, vOpt: 378, targetRpm: 3, targetGrad: 2 },
    ];

    const sState = {
      rpmTap: 2,
      gradTap: 1,
      isoIdx: 0,
      pulseBoost: 0,
      curNeedle: -0.24,
      gameRef: null,
    };

    const calcDoublet = () => {
      const iso = isotopes[sState.isoIdx % isotopes.length];
      const dRpm = sState.rpmTap - iso.targetRpm;
      const dGrad = sState.gradTap - iso.targetGrad;
      const err = Math.hypot(dRpm, dGrad);
      const quality = Math.max(0.06, Math.min(1.0, 1 - err / 5.4));
      const resPower = +(2.5 + quality * 15.5).toFixed(1);
      const rpmVal = 1800 + sState.rpmTap * 600;
      const kGauss = 3 + sState.gradTap * 2;
      const ready = quality >= 0.86;
      return { iso, dRpm, dGrad, quality, resPower, rpmVal, kGauss, ready };
    };

    const renderGalvanometer = (lockedActive = false) => {
      if (!gCtx) return;
      const { iso, quality, resPower, rpmVal, kGauss, ready } = calcDoublet();
      gCtx.fillStyle = '#09121a';
      gCtx.fillRect(0, 0, 512, 256);
      gCtx.strokeStyle = (ready || lockedActive) ? '#c084fc' : '#c89e46';
      gCtx.lineWidth = 4;
      gCtx.strokeRect(4, 4, 504, 248);

      gCtx.fillStyle = '#f5d98e';
      gCtx.font = 'bold 16px "Courier New", monospace';
      gCtx.fillText(`HOT-WIRE IONIZATION GALVANOMETER · ${iso.sym}`, 18, 30, 476);

      gCtx.strokeStyle = 'rgba(192, 132, 252, 0.20)';
      gCtx.lineWidth = 1;
      for (let gx = 32; gx <= 480; gx += 56) {
        gCtx.beginPath(); gCtx.moveTo(gx, 46); gCtx.lineTo(gx, 208); gCtx.stroke();
      }
      for (let gy = 56; gy <= 204; gy += 37) {
        gCtx.beginPath(); gCtx.moveTo(28, gy); gCtx.lineTo(484, gy); gCtx.stroke();
      }

      // Dashed zero-field thermal Maxwell-Boltzmann envelope
      gCtx.strokeStyle = 'rgba(251, 191, 36, 0.50)';
      gCtx.lineWidth = 2;
      gCtx.beginPath();
      for (let px = 0; px <= 440; px += 6) {
        const u = (px - 220) / 72;
        const py = 204 - 114 * Math.exp(-u * u);
        if (px === 0) gCtx.moveTo(36 + px, py);
        else gCtx.lineTo(36 + px, py);
      }
      gCtx.stroke();

      // Dynamic Stern-Gerlach doublet curve: separation scales with magnet gradient, width narrows with Fizeau velocity match!
      const sep = 18 + sState.gradTap * 12.5;
      const width = 68 - quality * 38;
      const amp = 62 + quality * 62;
      gCtx.strokeStyle = (ready || lockedActive) ? '#e879f9' : '#38bdf8';
      gCtx.lineWidth = 3;
      gCtx.beginPath();
      for (let px = 0; px <= 440; px += 4) {
        const u1 = (px - (220 - sep)) / width;
        const u2 = (px - (220 + sep)) / width;
        const py = 204 - amp * (Math.exp(-u1 * u1) + Math.exp(-u2 * u2));
        if (px === 0) gCtx.moveTo(36 + px, py);
        else gCtx.lineTo(36 + px, py);
      }
      gCtx.stroke();

      gCtx.fillStyle = (ready || lockedActive) ? '#f0abfc' : '#67e8f9';
      gCtx.font = 'bold 13px "Courier New", monospace';
      gCtx.fillText(`R = ${resPower} ${ready || lockedActive ? '★ SPIN-1/2 DOUBLET RESOLVED' : '(TUNE R >= 15.8)'}`, 24, 64, 464);
      gCtx.fillStyle = '#fde68a';
      gCtx.fillText(`FIZEAU ${rpmVal} RPM · dB/dz ${kGauss} kG/cm · 2×10⁻⁷ mmHg`, 24, 236, 464);

      galvTex.needsUpdate = true;
    };
    renderGalvanometer(false);

    const stepChopper = (sound) => {
      sState.rpmTap = (sState.rpmTap + 1) % 8;
      sState.pulseBoost = Math.max(sState.pulseBoost, 0.7);
      sound?.playClockTick?.();
      renderGalvanometer(false);
      const { rpmVal, resPower } = calcDoublet();
      return `Set Fizeau Slotted-Disk Chopper to ${rpmVal} RPM (tap ${sState.rpmTap}/7) — doublet resolving power R = ${resPower}.`;
    };

    const stepGradient = (sound) => {
      sState.gradTap = (sState.gradTap + 1) % 8;
      sState.pulseBoost = Math.max(sState.pulseBoost, 0.7);
      sound?.playClockTick?.();
      renderGalvanometer(false);
      const { kGauss, resPower } = calcDoublet();
      return `Set Two-Wire Deflecting Magnet gradient to ${kGauss} kG/cm (tap ${sState.gradTap}/7) — doublet resolving power R = ${resPower}.`;
    };

    const cycleIsotope = (sound) => {
      sState.isoIdx = (sState.isoIdx + 1) % isotopes.length;
      sState.pulseBoost = 1.1;
      sound?.playSteamHiss?.(0.07);
      renderGalvanometer(false);
      const { iso } = calcDoublet();
      return `Loaded ${iso.sym} effusion ampoule (${iso.tempK} K, v_opt ≈ ${iso.vOpt} m/s) — match Fizeau RPM [1] and Magnet Gradient [2]!`;
    };

    const pulseBeam = (sound, game) => {
      const gm = game || sState.gameRef;
      const { iso, resPower, rpmVal, kGauss, ready } = calcDoublet();
      sState.pulseBoost = 2.0;
      if (sound?.playMolecularBeamPulse) sound.playMolecularBeamPulse();
      else sound?.playLeverClunk?.();
      if (!ready) {
        renderGalvanometer(false);
        return `THERMAL SMEAR (R = ${resPower} < 15.8) — Adjust [1] Fizeau Chopper RPM and [2] Magnet Gradient until ${iso.sym} splits into two crisp m_s = ±½ peaks!`;
      }
      renderGalvanometer(true);
      if (gm?.collab?.triggerWorldEffect) {
        const by = gm.playerName ? String(gm.playerName).trim() : '';
        const who = by ? ` (${by})` : '';
        gm.collab.triggerWorldEffect('stern_vacuum_violet', {
          preset: 'vacuum_violet',
          level: 1.0,
          durSec: 390,
          mode: 'doublet_locked',
          floor: 'B',
          room: 'B6',
          label: `Otto Stern ${iso.sym} Spin Doublet`,
          toast: `Porter B6 Molecular-Beam Bench${who} resolved the ${iso.sym} spin-½ doublet — mercury-vapor violet glow fills the station…`,
          by,
        });
      }
      return `NOBEL SPIN-½ DOUBLET LOCKED (${iso.sym} · ${rpmVal} RPM · ${kGauss} kG/cm · R = ${resPower}) — Mercury-vapor cold traps & alkali resonance bathe all 8 decks in luminous vacuum-violet light for 6.5 minutes!`;
    };

    animators.push((t, dt) => {
      sState.pulseBoost = Math.max(0, sState.pulseBoost - dt * 0.75);
      const fxActive = Boolean(this.collabStore?.getWorldEffect?.('stern_vacuum_violet')?.active);
      const { quality, ready } = calcDoublet();
      const spinSpd = 3.5 + sState.rpmTap * 2.1 + sState.pulseBoost * 9.0 + (fxActive ? 4.0 : 0);
      selectorSpin.rotation.x += dt * spinSpd;
      const targetAng = (ready || fxActive ? 0.36 : (quality - 0.5) * 0.65) + 0.03 * Math.sin(t * 3.4);
      sState.curNeedle += (targetAng - sState.curNeedle) * Math.min(1, dt * 4.8);
      needlePivot.rotation.z = sState.curNeedle;
      const glow = 0.85 + quality * 0.75 + sState.pulseBoost * 0.85;
      beamRay.scale.set(glow, 1.0, glow);
      ovenSlit.scale.setScalar(1.0 + 0.08 * Math.sin(t * 6.0) + sState.pulseBoost * 0.22);
      beamLamp.intensity = fxActive ? (1.05 + 0.22 * Math.sin(t * 4.2)) : (ready ? 0.72 : 0.36);
      beamLamp.color.set(fxActive || ready ? '#d946ef' : '#38bdf8');
    });

    interactables.push({
      x,
      y: y + 1.25,
      z,
      radius: 2.8,
      inspectObj: g,
      label: 'Pulse Otto Stern Molecular-Beam Oven',
      customInspect: {
        kicker: 'NOBEL MOLECULAR-BEAM MINIGAME · BASEMENT B6',
        title: 'Otto Stern Fizeau Velocity-Selector & Spin-Deflection Bench',
        operateLabel: 'Pulse Atomic Beam [Space]',
      },
      minigame: {
        id: 'stern_b6',
        fxId: 'stern_vacuum_violet',
        getControls: (game) => {
          sState.gameRef = game || sState.gameRef;
          const fx = game?.collab?.getWorldEffect?.('stern_vacuum_violet');
          const { iso, quality, resPower, rpmVal, kGauss, ready } = calcDoublet();
          let status = `${iso.sym} · Chopper ${rpmVal} RPM · dB/dz ${kGauss} kG/cm · R=${resPower}`;
          if (fx?.active) {
            status = `SPIN-½ DOUBLET LOCKED (${fx.remainSec}s) · Mercury-vapor vacuum violet active station-wide`;
          } else if (ready) {
            status += ' · ★ DOUBLET RESOLVED! Press [3] Pulse Atomic Beam!';
          } else {
            status += ' · Tune R >= 15.8';
          }
          return {
            status,
            meter: {
              value: quality,
              zoneMin: 0.86,
              zoneMax: 1.00,
              color: ready
                ? 'linear-gradient(90deg, #a855f7, #f0abfc)'
                : 'linear-gradient(90deg, #0284c7, #f59e0b)',
              label: `R = ${resPower}`,
            },
            buttons: [
              { key: '1', label: `Chopper: ${rpmVal} RPM`, onClick: stepChopper },
              { key: '2', label: `Magnet: ${kGauss} kG/cm`, onClick: stepGradient },
              { key: '3', label: 'Lock Spin Doublet', active: ready, onClick: pulseBeam },
              { key: '4', label: `Isotope: ${iso.sym}`, onClick: cycleIsotope },
            ],
          };
        },
      },
      action: (sound, game) => pulseBeam(sound, game),
    });

    group.add(g);
  }

  /**
   * Basement Level B Room B6 South Bench — 1944 Estermann–Simpson Dual-Chronometer
   * Ramsey Hyperfine Phase-Comparison Desk (comparing Porter B6 1420.405751 MHz Maser Datum
   * against Coaxial Tap B6-E in East End-Bay BH 161D, equalizing Δt -> 0.000 s at 4/4 relays).
   */
  _buildSternHyperfineChronometerDesk(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Vibration-damped soapstone slab & dark-iron pedestal legs (1.68 m x 0.72 m, top y = 0.80 m)
    for (const lx of [-0.74, 0.74]) {
      for (const lz of [-0.28, 0.28]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.76, 0.065), this.mats.darkIron);
        leg.position.set(lx, 0.38, lz);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.035, 10), this.mats.brass);
        pad.position.set(lx, 0.018, lz);
        g.add(leg, pad);
      }
    }
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.11, 0.60), this.mats.darkIron);
    apron.position.set(0, 0.71, 0);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.065, 0.72), this.mats.limestone);
    slab.position.set(0, 0.785, 0);
    g.add(apron, slab);

    // Engraved brass bench nameplate (+20 mm proud of front iron apron)
    const pCanv = document.createElement('canvas');
    pCanv.width = 512;
    pCanv.height = 96;
    const pCtx = pCanv.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#1e160d';
      pCtx.fillRect(0, 0, 512, 96);
      pCtx.strokeStyle = '#d4a64a';
      pCtx.lineWidth = 4;
      pCtx.strokeRect(4, 4, 504, 88);
      pCtx.fillStyle = '#f5d98e';
      pCtx.font = 'bold 16px Georgia, serif';
      pCtx.textAlign = 'center';
      pCtx.fillText('RAMSEY HYPERFINE PHASE-COMPARISON DESK · B6', 256, 38, 476);
      pCtx.fillStyle = '#bae6fd';
      pCtx.font = 'bold 13px "Courier New", monospace';
      pCtx.fillText('B6 MASER DATUM (1420.405751 MHz)  ⇄  TAP B6-E (BH 161D)', 256, 70, 476);
    }
    const pTex = new THREE.CanvasTexture(pCanv);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const benchPlaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.58, 0.105),
      new THREE.MeshStandardMaterial({
        map: pTex,
        roughness: 0.40,
        metalness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    benchPlaque.position.set(0, 0.71, 0.318);
    g.add(benchPlaque);

    // Helper to build a 3D brass master chronometer drum with live sweep-second hand & phase jewel
    const buildMasterClock = (cx, titleTop, subBot, handHex) => {
      const cg = new THREE.Group();
      cg.position.set(cx, 0.82, -0.02);

      const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.045, 0.18), this.mats.mahogany);
      cradle.position.y = 0.022;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.156, 0.11, 24), this.mats.brass);
      drum.rotation.x = Math.PI * 0.5;
      drum.position.set(0, 0.195, 0);
      cg.add(cradle, drum);

      const dc = document.createElement('canvas');
      dc.width = 256;
      dc.height = 256;
      const ctx = dc.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#f6efd9';
        ctx.beginPath();
        ctx.arc(128, 128, 120, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2d2113';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(128, 128, 114, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2 - Math.PI * 0.5;
          ctx.lineWidth = k % 3 === 0 ? 4 : 2;
          ctx.beginPath();
          ctx.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
          ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
          ctx.stroke();
        }
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(titleTop, 128, 86, 152);
        ctx.fillStyle = '#7c2d12';
        ctx.font = 'bold 12.5px "Courier New", monospace';
        ctx.fillText(subBot, 128, 178, 152);
      }
      const dTex = new THREE.CanvasTexture(dc);
      dTex.colorSpace = THREE.SRGBColorSpace;
      const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.132, 24),
        new THREE.MeshStandardMaterial({
          map: dTex,
          roughness: 0.44,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      face.position.set(0, 0.195, 0.060);
      cg.add(face);

      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.095, 0.005), this.mats.darkIron);
      minHand.position.set(-0.025, 0.222, 0.066);
      minHand.rotation.z = 0.65;
      const sweepPivot = new THREE.Group();
      sweepPivot.position.set(0, 0.195, 0.072);
      const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.005, 0.112, 0.004),
        new THREE.MeshBasicMaterial({ color: handHex })
      );
      needle.position.y = 0.038;
      sweepPivot.add(needle);

      const jewelMat = new THREE.MeshBasicMaterial({ color: '#34d399' });
      const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), jewelMat);
      jewel.position.set(0, 0.365, 0.02);
      cg.add(minHand, sweepPivot, jewel);
      g.add(cg);
      return { sweepPivot, jewelMat };
    };

    const leftClock = buildMasterClock(-0.52, 'HULL MASTER', 'PORTER B6', '#0284c7');
    const rightClock = buildMasterClock(0.52, 'EAST END-NODE', 'TAP B6-E · 161D', '#dc2626');

    // Copper coaxial bridge loops feeding both clocks from rear wall risers
    for (const cx of [-0.52, 0.52]) {
      const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 8), this.mats.copper);
      feed.rotation.x = Math.PI * 0.5;
      feed.position.set(cx, 0.96, -0.22);
      g.add(feed);
    }

    // 2. Central Green-Phosphor Lissajous Differential Phase Scope (x = 0, y = 1.00, z = -0.01)
    const scopeBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.32), this.mats.darkIron);
    scopeBox.position.set(0, 0.99, -0.03);
    const scopeBezel = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.014, 8, 24), this.mats.brass);
    scopeBezel.position.set(0, 1.01, 0.135);
    g.add(scopeBox, scopeBezel);

    const sCanv = document.createElement('canvas');
    sCanv.width = 256;
    sCanv.height = 256;
    const sTex = new THREE.CanvasTexture(sCanv);
    sTex.colorSpace = THREE.SRGBColorSpace;

    const drawLissajousScope = (lockedCount) => {
      const sc = sCanv.getContext('2d');
      if (!sc) return;
      const allFour = lockedCount === 4;
      sc.fillStyle = '#04140e';
      sc.fillRect(0, 0, 256, 256);

      // Graticule crosshairs
      sc.strokeStyle = 'rgba(74, 222, 128, 0.22)';
      sc.lineWidth = 1;
      for (let gLine = 32; gLine < 256; gLine += 32) {
        sc.beginPath(); sc.moveTo(gLine, 16); sc.lineTo(gLine, 240); sc.stroke();
        sc.beginPath(); sc.moveTo(16, gLine); sc.lineTo(240, gLine); sc.stroke();
      }

      if (allFour) {
        // Razor-sharp 1:1 45-degree phase-locked diagonal line!
        sc.strokeStyle = '#34d399';
        sc.lineWidth = 4.5;
        sc.beginPath();
        sc.moveTo(52, 200);
        sc.lineTo(204, 56);
        sc.stroke();
        sc.fillStyle = '#a7f3d0';
        sc.font = 'bold 13.5px "Courier New", monospace';
        sc.textAlign = 'center';
        sc.fillText('1:1 PHASE LOCK (4/4)', 128, 36, 212);
        sc.fillStyle = '#fde68a';
        sc.fillText('Δt = 0.000 s (161D)', 128, 232, 212);
      } else {
        // Sheared unclosed dispersion ellipse from residual Bragg group delay
        sc.strokeStyle = '#fbbf24';
        sc.lineWidth = 3.5;
        sc.beginPath();
        for (let k = 0; k <= 64; k++) {
          const th = (k / 64) * Math.PI * 2;
          const px = 128 + 68 * Math.cos(th);
          const py = 128 - 58 * Math.sin(th - 0.92);
          if (k === 0) sc.moveTo(px, py);
          else sc.lineTo(px, py);
        }
        sc.stroke();
        sc.fillStyle = '#fcd34d';
        sc.font = 'bold 13px "Courier New", monospace';
        sc.textAlign = 'center';
        sc.fillText(`DISPERSION (${lockedCount}/4 FORKS)`, 128, 36, 212);
        sc.fillStyle = '#fca5a5';
        sc.fillText('161D TAP LAGGING', 128, 232, 212);
      }
      sTex.needsUpdate = true;
    };
    drawLissajousScope(0);

    const scopeScreen = new THREE.Mesh(
      new THREE.CircleGeometry(0.118, 24),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissive: '#ffffff',
        emissiveMap: sTex,
        emissiveIntensity: 0.62,
        roughness: 0.28,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    scopeScreen.position.set(0, 1.01, 0.142);
    g.add(scopeScreen);

    // 3. Open Black Hardcover Lab Notebook on Front Soapstone Ledge (+18 mm proud of y = 0.818)
    const nbCover = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.016, 0.28), this.mats.darkIron);
    nbCover.position.set(0, 0.826, 0.21);
    nbCover.rotation.y = 0.05;
    g.add(nbCover);

    const nbCanv = document.createElement('canvas');
    nbCanv.width = 512;
    nbCanv.height = 320;
    const nCtx = nbCanv.getContext('2d');
    if (nCtx) {
      nCtx.fillStyle = '#f5ecd7';
      nCtx.fillRect(0, 0, 512, 320);
      nCtx.strokeStyle = '#94a3b8';
      nCtx.lineWidth = 2;
      nCtx.beginPath(); nCtx.moveTo(256, 12); nCtx.lineTo(256, 308); nCtx.stroke();
      nCtx.fillStyle = '#1e293b';
      nCtx.font = 'bold 14px "Courier New", monospace';
      nCtx.fillText('03:44 B6 WATCH · O. SIMPSON-VI', 18, 36, 224);
      nCtx.font = '13px Georgia, serif';
      nCtx.fillText('2 forks unlatched at 03:30 ->', 18, 68, 224);
      nCtx.fillText('219 waveguide fell into Bragg', 18, 92, 224);
      nCtx.fillText('mode p_137 = 773!', 18, 116, 224);
      nCtx.fillStyle = '#991b1b';
      nCtx.font = 'bold 13px "Courier New", monospace';
      nCtx.fillText('TAP B6-E (BH 161D):', 18, 156, 224);
      nCtx.fillText('Δt = -18m 47s (-1,127.4 s)', 18, 180, 224);
      nCtx.fillStyle = '#1e293b';
      nCtx.font = 'bold 14px "Courier New", monospace';
      nCtx.fillText('DAMPING CONDITION:', 272, 36, 222);
      nCtx.font = '13px Georgia, serif';
      nCtx.fillText('Latch all 4 dept. tuning forks', 272, 68, 222);
      nCtx.fillText('(D4 · F#4 · A4 · D5) -> Bragg', 272, 92, 222);
      nCtx.fillText('pocket clears & Δt -> 0.000 s.', 272, 116, 222);
      nCtx.fillStyle = '#0f766e';
      nCtx.font = 'italic 13px Georgia, serif';
      nCtx.fillText('See smoked-glass slate above', 272, 168, 222);
      nCtx.fillText('for 03:46 vs 03:27 sightline.', 272, 192, 222);
    }
    const nbTex = new THREE.CanvasTexture(nbCanv);
    nbTex.colorSpace = THREE.SRGBColorSpace;
    const nbPages = new THREE.Mesh(
      new THREE.PlaneGeometry(0.41, 0.25),
      new THREE.MeshStandardMaterial({
        map: nbTex,
        roughness: 0.80,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    nbPages.rotation.x = -Math.PI * 0.5;
    nbPages.rotation.z = 0.05;
    nbPages.position.set(0, 0.838, 0.21);
    g.add(nbPages);

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    let lastLockedCount = -1;

    animators.push((t) => {
      const activeSet = this.setpieces?.activeRelayIds;
      let lockedCount = 0;
      for (const id of RELAY_IDS) {
        if (activeSet?.has?.(id)) lockedCount++;
      }
      if (lockedCount !== lastLockedCount) {
        lastLockedCount = lockedCount;
        drawLissajousScope(lockedCount);
      }
      const allFour = lockedCount === 4;
      const baseAng = -(t * (Math.PI * 2 / 60));
      leftClock.sweepPivot.rotation.z = baseAng;
      leftClock.jewelMat.color.set('#38bdf8');
      rightClock.jewelMat.color.set(allFour ? '#34d399' : '#d97706');
      rightClock.sweepPivot.rotation.z = allFour
        ? baseAng
        : -(Math.floor(t * 1.4) / 1.4) * (Math.PI * 2 / 60) + 1.95 + 0.16 * Math.sin(t * 3.1);
    });

    interactables.push({
      x,
      y: y + 1.02,
      z: z + 0.15,
      radius: 2.6,
      inspectObj: g,
      label: 'Compare Dual Hyperfine Master Chronometers (B6 ↔ BH 161D)',
      customInspect: {
        kicker: 'RAMSEY HYPERFINE PHASE COMPARATOR · PORTER B6',
        title: '1944 Estermann–Simpson Dual-Dial Chronometer & Lissajous Scope',
        fyOffset: 0.98,
        pitch: -0.22,
        dist: 1.24,
      },
      action: (sound, game) => {
        sound?.playClockTick?.();
        const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
        let lockedCount = 0;
        for (const id of RELAY_IDS) {
          if (activeSet?.has?.(id)) lockedCount++;
        }
        if (lockedCount !== lastLockedCount) {
          lastLockedCount = lockedCount;
          drawLissajousScope(lockedCount);
        }
        if (lockedCount < 4) {
          return `RAMSEY HYPERFINE PHASE COMPARATOR (PORTER B6 · ${lockedCount}/4 RELAYS ACTIVE) — Left Master Clock (Porter B6, 1420.405751 MHz) sweeps steady datum time, while Right Coax Clock (Tap B6-E · BH 161D) lags and stutters with an open dispersion ellipse on the center Lissajous scope.`;
        }
        const fresh = Boolean(game?.recordDiscovery?.('b6_chronometer_equalized'));
        return `RAMSEY HYPERFINE PHASE COMPARATOR (4/4 RELAYS IN PHASE)${fresh ? ' [Discovery Logged]' : ''} — With all four departmental tuning-fork relays (D4 · F#4 · A4 · D5) damping the waveguide, both sweep hands tick in dead-even unison and the Lissajous CRT locks onto a stationary 1:1 diagonal (Δt = 0.000 s from Suite 219 through B6 to BH 161D)!`;
      },
    });

    group.add(g);
  }

  /**
   * Basement Level B Room B6 South Wall — 1944 Smoked-Slate Hyperfine Standing-Wave Diagram
   * ("1420.405751 MHz BRAGG GROUP-DELAY LOG · 03:46:00 HULL vs. 03:27:13 BH 161D") + Vacuum-Beam Log B6-41208.
   */
  _buildSternHyperfineWallSlate(x, y, z, yaw, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Walnut & riveted brass frame (+32 mm proud of south wall z = 9.704, well above y = 0.80 m desk)
    const brassBorder = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.96, 0.022), this.mats.brass);
    brassBorder.position.set(0, 1.72, -0.006);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.90, 0.030), this.mats.mahogany);
    backing.position.set(0, 1.72, 0);
    g.add(brassBorder, backing);

    // Twin vertical copper coaxial waveguide risers flanking the slate (WEST -> 219, EAST -> BH 161D)
    for (const sideX of [-0.90, 0.90]) {
      const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.55, 10), this.mats.copper);
      riser.position.set(sideX, 2.06, 0.005);
      const clamp1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.045), this.mats.brass);
      clamp1.position.set(sideX, 1.32, 0.005);
      const clamp2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.035, 0.045), this.mats.brass);
      clamp2.position.set(sideX, 2.18, 0.005);
      g.add(riser, clamp1, clamp2);
    }

    const sCanv = document.createElement('canvas');
    sCanv.width = 768;
    sCanv.height = 448;
    const ctx = sCanv.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#0d161e';
      ctx.fillRect(0, 0, 768, 448);
      ctx.strokeStyle = '#d4a64a';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, 740, 420);
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
      ctx.lineWidth = 1;
      ctx.strokeRect(22, 22, 724, 404);

      // Header block
      ctx.fillStyle = '#f8df95';
      ctx.font = 'bold 16.5px "Courier New", monospace';
      ctx.fillText('PORTER B6 H-I HYPERFINE MASER · f₀ = 1420.405751 MHz (21.106 cm)', 36, 48, 696);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '13px "Courier New", monospace';
      ctx.fillText('BRAGG STANDING-WAVE GROUP-DELAY RECORD · AXIS: SUITE 219 ⇄ B6/B50 ⇄ BH 161D', 36, 70, 696);

      // Upper Standing-Wave Cavity Schematic (y = 92 .. 232)
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 102, 138, 118);  // West Anti-Node: Suite 219
      ctx.strokeRect(276, 118, 156, 88);  // Center Feed: Porter B6
      ctx.strokeRect(524, 96, 202, 128);  // East Brick End-Node: BH 161D

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('WEST ANTI-NODE', 54, 124, 116);
      ctx.fillText('SUITE 219 ORB', 54, 142, 116);
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('B6 MASER FEED', 292, 142, 126);
      ctx.fillText('p_137 = 773 MODE', 292, 162, 126);
      ctx.fillStyle = '#fde68a';
      ctx.fillText('EAST BRICK END-NODE: BH 161D', 534, 118, 182);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11.5px "Courier New", monospace';
      ctx.fillText('[W: SAMOVAR]   [SOFA]   [DOOR]', 534, 210, 184);

      // Sinusoidal 21-cm standing-wave envelope: broad in 219/B6, densely compressed slow-light Bragg packet in BH 161D!
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let px = 62; px <= 524; px += 3) {
        const wy = 166 + 26 * Math.sin((px - 62) * 0.065);
        if (px === 62) ctx.moveTo(px, wy);
        else ctx.lineTo(px, wy);
      }
      ctx.stroke();

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let px = 528; px <= 714; px += 2) {
        const wy = 162 + 30 * Math.sin((px - 528) * 0.34);
        if (px === 528) ctx.moveTo(px, wy);
        else ctx.lineTo(px, wy);
      }
      ctx.stroke();
      ctx.fillStyle = '#fcd34d';
      ctx.font = 'bold 11.5px "Courier New", monospace';
      ctx.fillText('TRAPPED BRAGG POCKET (v_g << c)', 534, 138, 182);

      // Lower Dual-Chronometer Timestamp Comparison at Warden's 03:46 Check (y = 248 .. 366)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(42, 248, 320, 112);
      ctx.strokeStyle = '#f87171';
      ctx.strokeRect(394, 248, 332, 112);

      ctx.fillStyle = '#bae6fd';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('CLOCK A · HULL MASTER (B6 / 219)', 56, 274, 292);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillText('03:46:00', 56, 310, 180);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText('WARDEN PEERS IN 161D DOORGLASS', 56, 342, 292);

      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText('CLOCK B · TAP B6-E (BH 161D GLASS)', 408, 274, 304);
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillText('03:27:13  (Δt = -18m 47s)', 408, 310, 304);
      ctx.fillStyle = '#fde68a';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText('03:27 LIGHT EXITS: FELLOW AT SAMOVAR!', 408, 342, 304);

      // Bottom synthesis bar (observation of 04:00:02 severance quench)
      ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
      ctx.fillRect(42, 374, 684, 42);
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 12.5px "Courier New", monospace';
      ctx.fillText('04:00:02 COLLAR BOLTS FIRE -> BRAGG POCKET COLLAPSES (04:00:19 DOPPLER SPIKE: Δt -> 0.0 s)', 54, 400, 660);
    }
    const sTex = new THREE.CanvasTexture(sCanv);
    sTex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.50, 0.82),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissive: '#e0f2fe',
        emissiveMap: sTex,
        emissiveIntensity: 0.28,
        roughness: 0.48,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    plate.position.set(0, 1.72, 0.022);
    g.add(plate);

    const lamp = new THREE.PointLight('#bae6fd', 0.48, 5.0);
    lamp.position.set(0, 2.30, 0.44);
    g.add(lamp);

    const simpsonHyperfineLog = {
      id: 'b6_simpson_hyperfine_group_delay_log',
      from: 'Dr. O. C. Simpson-VI & I. Estermann-V · Molecular-Beam Metrology Vault (Porter B6)',
      to: 'Station Timekeeping & Interferometer Record (Open Bench Notebook B6-41208)',
      date: 'Orbit 41,208 · 03:47 Station Time (Thirteen Minutes Before Severance)',
      subject: 'LOG B6-41208 — Why Tap B6-E (BH 161D) Trails Hull Time by 18 Minutes 47 Seconds',
      salutation: 'Recorded Beside the Ramsey Dual-Chronometer Comparator in Room B6:',
      body: [
        '1. WHERE THE 1420.405751 MHz CARRIER COMES FROM: The 21-cm line humming through the masonry spine is not an external weapon—it is our own Hydrogen-I hyperfine reference beam here in Otto Stern’s basement vault, feeding the Suite 219 -> B50 -> BH 161D optical interferometer that ranges our L4 counter-anchor.',
        '2. THE −18m 47s BRAGG POCKET IN BH 161D: When two departmental tuning-fork dampers (A4 and D5) were unlatched for maintenance at 03:30, the unquenched 219 standing wave slipped into high-Q Bragg mode p_137 = 773 against BH 161D’s leaded North Mall window bay. Look at the twin clocks on this bench: at 03:46:00 Hull Time, coaxial tap B6-E inside BH 161D reads 03:27:13—a group-velocity retardation of 1,127.4 seconds (18m 47s). Anyone peering through the 161D corridor doorglass at 03:46 sees only the 03:27 wavefront leaving the lounge—when a fellow pouring tea at the west samovar corner is completely hidden from the sofa sightline!',
        '3. COLLAPSE & EQUALIZATION: Firing the 04:00:02 north-collar severance bolts will mechanically shock the hull out of the unlatched Bragg pocket (releasing a 1,127-second Doppler phase jump), but residual waveguide dispersion will keep stuttering Tap B6-E until all four departmental tuning-fork relays (D4 · F#4 · A4 · D5) are struck back into unison—locking both clocks on this desk to Δt = 0.000 s.',
      ],
      signoff: '— O. C. SIMPSON-VI · PORTER B6 HYPERFINE METROLOGY VAULT —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Recorded in Dr. O. C. Simpson-VI’s open notebook beneath the 1944 Hyperfine Standing-Wave Slate (Basement B · Room B6).',
    };

    interactables.push({
      x,
      y: y + 1.66,
      z: z + 0.25,
      radius: 2.7,
      isB6HyperfineSlate: true,
      inspectObj: g,
      label: 'Inspect 1420 MHz Hyperfine Standing-Wave & Group-Delay Slate (B6)',
      customInspect: {
        kicker: 'HYPERFINE GROUP-DELAY SLATE · PORTER B6',
        title: '1944 Stern–Estermann 1420.405 MHz Bragg Pocket & 161D Clock Record',
        fyOffset: 1.72,
        pitch: -0.02,
        dist: 1.18,
        operateLabel: 'Read Metrology Bench Log [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('b6_hyperfine_lag_plate'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON HYPERFINE CAVITY SLATE (PORTER B6)${fresh ? ' [Discovery Logged]' : ''} — Chalk-cyan waveforms trace a 1420.405751 MHz standing wave from Suite 219 through Porter B6 into a compressed Bragg pocket inside BH 161D ([W: SAMOVAR] · [SOFA] · [DOOR]). Below, paired chronometer faces compare Hull Master 03:46:00 (“WARDEN PEERS IN 161D DOORGLASS”) against Tap B6-E 03:27:13 (“Δt = −18m 47s · FELLOW AT SAMOVAR!”). Press [Space] to read Dr. Simpson-VI’s open bench log.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(simpsonHyperfineLog);
        return `HYPERFINE CAVITY SLATE (ROOM B6)${fresh ? ' [Discovery Logged]' : ''} — Opened Dr. O. C. Simpson-VI’s Vacuum-Beam Log B6-41208.`;
      },
    });

    group.add(g);
  }

  /**
   * Basement Level B Room B7 Landmark — Prof. Harold A. Thomas Sr. Glass-Walled Hydraulic
   * Tilting Flume & Monongahela Spillway Weir Tank (Carnegie Tech Civil & Hydraulics Lab, 1924).
   * Features a tilting tempered-glass open channel, miniature limestone Monongahela ogee dam,
   * sharp-crested brass V-notch weir, vernier hook-gauges, and interactive flood-wave routing.
   */
  _buildThomasHydraulicFlume(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Central cast-iron pivot trunnion, upstream jackscrew stand & downstream tailwater sump
    const centerPier = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.74, 0.62), this.mats.darkIron);
    centerPier.position.set(0, 0.37, 0);
    const jackPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.76, 10), this.mats.darkIron);
    jackPost.position.set(-1.26, 0.38, 0);
    const sumpTank = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.42, 0.76, 16), this.mats.darkIron);
    sumpTank.position.set(1.68, 0.38, 0);
    const sumpWater = new THREE.Mesh(new THREE.CircleGeometry(0.37, 16), this.mats.leydenGlass);
    sumpWater.rotation.x = -Math.PI * 0.5;
    sumpWater.position.set(1.68, 0.785, 0);
    const returnPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 2.90, 10), this.mats.copper);
    returnPipe.rotation.z = Math.PI * 0.5;
    returnPipe.position.set(0.20, 0.24, -0.22);
    g.add(centerPier, jackPost, sumpTank, sumpWater, returnPipe);

    // Brass slope-adjusting handwheel on upstream jackscrew
    const handwheel = new THREE.Group();
    handwheel.position.set(-1.26, 0.62, 0.26);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 18), this.mats.brass);
    handwheel.add(rim);
    for (let s = 0; s < 4; s++) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.27, 6), this.mats.brass);
      sp.rotation.z = (s / 4) * Math.PI;
      handwheel.add(sp);
    }
    g.add(handwheel);

    // Engraved brass dedication plaque (+18 mm proud of central iron trunnion face)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 128;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#1d1912';
    pCtx.fillRect(0, 0, 640, 128);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(5, 5, 630, 118);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 19px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('HAROLD A. THOMAS HYDRAULICS FLUME · PORTER B7', 320, 42, 608);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 15px Georgia, serif';
    pCtx.fillText('Stationary-Wave Flood Routing & Monongahela Spillway Model (1924)', 320, 76, 608);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('DEPT. OF CIVIL ENGINEERING · CLOSED-LOOP BALLAST RECIRCULATION', 320, 106, 608);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.128),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.38, metalness: 0.42 })
    );
    plaque.position.set(0, 0.46, 0.328);
    g.add(plaque);

    // 2. Tilting 3.08m Tempered-Glass Open Channel Assembly
    const flumePivot = new THREE.Group();
    flumePivot.position.set(0, 0.84, 0);
    g.add(flumePivot);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.05, 0.52), this.mats.darkIron);
    const headBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.50, 0.54), this.mats.copper);
    headBox.position.set(-1.38, 0.25, 0);
    flumePivot.add(bed, headBox);

    for (const sz of [-0.252, 0.252]) {
      const glassWall = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.42, 0.016), this.mats.glassTube);
      glassWall.position.set(0.16, 0.238, sz);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.022, 0.032), this.mats.brass);
      topRail.position.set(0.16, 0.46, sz);
      flumePivot.add(glassWall, topRail);
    }
    for (const mx of [-1.10, -0.45, 0.20, 0.85, 1.50]) {
      for (const sz of [-0.272, 0.272]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.46, 0.020), this.mats.brass);
        mullion.position.set(mx, 0.24, sz);
        flumePivot.add(mullion);
      }
    }

    // Miniature Limestone Monongahela Lock-and-Dam Ogee Spillway + Downstream Brass Weir Plate
    const ogeeDam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.19, 0.45), this.mats.limestone);
    ogeeDam.position.set(-0.42, 0.122, 0);
    const weirPlate = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.45), this.mats.brass);
    weirPlate.position.set(0.66, 0.098, 0);
    flumePivot.add(ogeeDam, weirPlate);

    // Overhead Vernier Point-Gauge Carriages
    const gauges = [];
    for (const gx of [-0.78, 0.22]) {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.58), this.mats.brass);
      bridge.position.set(gx, 0.495, 0);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), this.mats.mercury);
      rod.position.set(gx, 0.42, 0);
      flumePivot.add(bridge, rod);
      gauges.push(rod);
    }

    // 12 Segmented Translucent Open-Channel Water Slices & Standing Hydraulic Jump Crest
    const waterBars = [];
    for (let i = 0; i < 12; i++) {
      const wx = -1.06 + i * 0.225;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.16, 0.43), this.mats.leydenGlass);
      bar.position.set(wx, 0.12, 0);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.014, 0.41), this.mats.plasmaCyan);
      crest.position.set(wx, 0.215, 0);
      flumePivot.add(bar, crest);
      waterBars.push({ bar, crest, idx: i, wx });
    }

    // Brass Stilling-Apron Jump-Toe Datum Flag clamped on front glass rail (x = +0.08 m)
    const apronDatum = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.044, 0.016), this.mats.brass);
    apronDatum.position.set(0.08, 0.495, 0.278);
    flumePivot.add(apronDatum);
    const adCanv = document.createElement('canvas');
    adCanv.width = 192;
    adCanv.height = 64;
    const adCtx = adCanv.getContext('2d');
    if (adCtx) {
      adCtx.fillStyle = '#1f170d';
      adCtx.fillRect(0, 0, 192, 64);
      adCtx.strokeStyle = '#f4c85a';
      adCtx.lineWidth = 4;
      adCtx.strokeRect(3, 3, 186, 58);
      adCtx.fillStyle = '#ffe596';
      adCtx.font = 'bold 20px "Courier New", monospace';
      adCtx.textAlign = 'center';
      adCtx.fillText('APRON TOE', 96, 40, 168);
    }
    const adTex = new THREE.CanvasTexture(adCanv);
    adTex.colorSpace = THREE.SRGBColorSpace;
    const apronFlagFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.148, 0.036),
      new THREE.MeshBasicMaterial({
        map: adTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    apronFlagFace.position.set(0.08, 0.495, 0.290);
    flumePivot.add(apronFlagFace);

    const flumeLight = new THREE.PointLight('#38bdf8', 0.30, 8.0);
    flumeLight.position.set(0.10, 1.65, 0.35);
    g.add(flumeLight);

    // 3. 1936 Prof. Harold A. Thomas Stilling-Basin & Bélanger Sequent-Depth Minigame
    // Pell identity on Slope 3: Fr1 = 6.0 -> 1 + 8*(6^2) = 289 -> sqrt(289) = 17 exact -> y2 = 0.5*2.0*(17-1) = 16.0 cm!
    const CHUTE_GRADES = [
      { id: '0.8%', tilt: -0.010, y1Cm: 6.0, fr1: 1.0 },
      { id: '2.4%', tilt: -0.025, y1Cm: 3.0, fr1: 2.5 },
      { id: '5.2%', tilt: -0.048, y1Cm: 2.0, fr1: 6.0 },
    ];
    const WEIR_SILLS = [6.0, 9.2, 16.0, 20.0];

    const fState = {
      gameRef: null,
      slopeIdx: 0,
      weirIdx: 1, // starts at 9.2 cm
      probed: [false, false, false],
      solved: false,
      flowRegime: 'idle', // 'idle' | 'undular' | 'oscillating' | 'swept_out' | 'drowned' | 'locked'
      verdict: 'SET GRADE [1], DROP HOOK-GAUGE [2], SET WEIR [3], RELEASE [4]',
      verdictCol: '#fde68a',
    };

    const isFlumeNoteUnlocked = (game) => Boolean(game?.hasDiscovery?.('flume_b7_flood_commission_memo'));

    // Engraved 1936 Pittsburgh Flood Commission Brass Rule Plate (front-right pedestal x = +0.84)
    const ruleCanv = document.createElement('canvas');
    ruleCanv.width = 480;
    ruleCanv.height = 248;
    const rCtx = ruleCanv.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#1b150e';
      rCtx.fillRect(0, 0, 480, 248);
      rCtx.strokeStyle = '#d4a64a';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(5, 5, 470, 238);
      rCtx.fillStyle = '#f8df95';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('1936 THOMAS STILLING-BASIN DESIGN RULES', 16, 28, 448);
      rCtx.strokeStyle = 'rgba(212, 166, 74, 0.35)';
      rCtx.beginPath(); rCtx.moveTo(16, 40); rCtx.lineTo(464, 40); rCtx.stroke();

      rCtx.fillStyle = '#fef3c7';
      rCtx.font = 'bold 13px "Courier New", monospace';
      rCtx.fillText('1. STEADY ENERGY-DISSIPATING JUMP REGIME:', 16, 66, 448);
      rCtx.fillStyle = '#7dd3fc';
      rCtx.font = 'bold 14px "Courier New", monospace';
      rCtx.fillText('   Requires Supercritical Toe Fr_1 >= 4.5', 16, 90, 448);
      rCtx.fillStyle = '#cbd5e1';
      rCtx.font = '12px "Courier New", monospace';
      rCtx.fillText('   (Fr_1 < 4.5 produces undular or oscillating waves)', 16, 112, 448);

      rCtx.fillStyle = '#fef3c7';
      rCtx.font = 'bold 13px "Courier New", monospace';
      rCtx.fillText('2. BELANGER SEQUENT TAILWATER WEIR [3]:', 16, 146, 448);
      rCtx.fillStyle = '#fde68a';
      rCtx.font = 'bold 14px "Courier New", monospace';
      rCtx.fillText('   y_2 = 0.5 * y_1 * (sqrt(1 + 8*Fr_1^2) - 1)', 16, 172, 448);
      rCtx.fillStyle = '#cbd5e1';
      rCtx.font = '12px "Courier New", monospace';
      rCtx.fillText('   (y_weir < y_2 sweeps out; y_weir > y_2 drowns ogee)', 16, 196, 448);
      rCtx.fillStyle = '#94a3b8';
      rCtx.fillText('   Drop [2] Hook-Gauges to measure y_1 & Fr_1 at grade.', 16, 220, 448);
    }
    const ruleTex = new THREE.CanvasTexture(ruleCanv);
    ruleTex.colorSpace = THREE.SRGBColorSpace;
    const ruleStand = new THREE.Group();
    ruleStand.position.set(0.84, 0.56, 0.38);
    ruleStand.rotation.x = -0.32;
    const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 0.54, 10), this.mats.darkIron);
    rPost.position.set(0, -0.28, -0.08);
    rPost.rotation.x = 0.32;
    const rBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.27, 0.022), this.mats.brass);
    const rFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.49, 0.245),
      new THREE.MeshStandardMaterial({
        map: ruleTex,
        roughness: 0.42,
        metalness: 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    rFace.position.z = 0.015;
    ruleStand.add(rPost, rBack, rFace);
    g.add(ruleStand);

    // Backlit Vernier Hook-Gauge & Pitot Manometer Slate (front-left pedestal x = -0.68)
    const hCanv = document.createElement('canvas');
    hCanv.width = 512;
    hCanv.height = 288;
    const hTex = new THREE.CanvasTexture(hCanv);
    hTex.colorSpace = THREE.SRGBColorSpace;

    const drawHookGaugeSlate = () => {
      const hc = hCanv.getContext('2d');
      if (!hc) return;
      // Strict C09: physical 3D slate derives verified state ONLY from this traveler's personal record!
      const verified = isFlumeNoteUnlocked(fState.gameRef) || fState.solved;
      const gr = CHUTE_GRADES[fState.slopeIdx];
      const isProbed = fState.probed[fState.slopeIdx];
      const weirCm = WEIR_SILLS[fState.weirIdx];

      hc.fillStyle = '#07151c';
      hc.fillRect(0, 0, 512, 288);
      hc.strokeStyle = verified ? '#38bdf8' : '#d4a64a';
      hc.lineWidth = 4;
      hc.strokeRect(4, 4, 504, 280);

      hc.fillStyle = '#bae6fd';
      hc.font = 'bold 15.5px "Courier New", monospace';
      hc.fillText('VERNIER HOOK-GAUGE & PITOT LOG · PORTER B7', 18, 30, 476);
      hc.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      hc.beginPath(); hc.moveTo(18, 42); hc.lineTo(494, 42); hc.stroke();

      // Raw physical hook-gauge & Pitot measurements ONLY (zero right/wrong spoilers!)
      hc.font = 'bold 13.5px "Courier New", monospace';
      hc.fillStyle = '#e2e8f0';
      hc.fillText(`JACKSCREW GRADE [1] : S = ${gr.id} BED SLOPE`, 18, 72, 476);
      hc.fillStyle = isProbed ? '#86efac' : '#94a3b8';
      hc.fillText(
        `CHUTE TOE DEPTH y_1 : ${isProbed ? `${gr.y1Cm.toFixed(1)} cm (VERNIER HOOK #1)` : '—.- cm (DROP [2] HOOK-GAUGE)'}`,
        18,
        102,
        476
      );
      hc.fillStyle = isProbed ? '#7dd3fc' : '#94a3b8';
      hc.fillText(
        `TOE FROUDE NUMBER   : ${isProbed ? `Fr_1 = ${gr.fr1.toFixed(1)} (PITOT HEAD)` : 'Fr_1 = —.- (DROP [2] HOOK-GAUGE)'}`,
        18,
        132,
        476
      );
      hc.fillStyle = '#fde68a';
      hc.fillText(`TAILWATER WEIR [3]  : y_weir = ${weirCm.toFixed(1)} cm ARMED`, 18, 162, 476);

      hc.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      hc.beginPath(); hc.moveTo(18, 184); hc.lineTo(494, 184); hc.stroke();

      hc.fillStyle = verified ? '#7dd3fc' : fState.verdictCol;
      hc.font = 'bold 12.5px "Courier New", monospace';
      hc.fillText(
        verified ? '★ STATIONARY JUMP PINNED ON APRON (Fr_1=6.0 · y_2=16.0 cm)' : fState.verdict,
        18,
        212,
        476
      );

      hc.fillStyle = '#94a3b8';
      hc.font = 'italic 13px Georgia, serif';
      if (verified) {
        hc.fillText('1936 Prof. Thomas Flood-Commission memo ready [5].', 18, 250, 476);
      } else {
        hc.fillText('Measure y_1 & Fr_1 via [2]; apply 1936 rules on right plate.', 18, 250, 476);
      }
      hTex.needsUpdate = true;
    };
    drawHookGaugeSlate();

    const hookStand = new THREE.Group();
    hookStand.position.set(-0.68, 0.56, 0.38);
    hookStand.rotation.x = -0.32;
    const hPost = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 0.54, 10), this.mats.darkIron);
    hPost.position.set(0, -0.28, -0.08);
    hPost.rotation.x = 0.32;
    const hBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.31, 0.026), this.mats.darkIron);
    const hFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.275),
      new THREE.MeshStandardMaterial({
        map: hTex,
        emissive: '#ffffff',
        emissiveMap: hTex,
        emissiveIntensity: 0.54,
        roughness: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    hFace.position.z = 0.017;
    hookStand.add(hPost, hBack, hFace);
    g.add(hookStand);

    const thomasFloodMemo = {
      id: 'flume_b7_harold_thomas_flood_memo',
      from: 'Prof. Harold A. Thomas Sr. · Hydraulics Laboratory (Porter B7 · Civil Engineering)',
      to: 'Pittsburgh Flood Commission & Station Lower-Hull Ballast Watch',
      date: '1936 St. Patrick’s Day Model Calibration · Re-Certified Orbit 41,208',
      subject: 'REPORT B7-36 — Stationary-Wave Energy Dissipation & Stern Vault Vibration Isolation',
      salutation: 'Waterproof Field Card Unclipped from Downstream Sump Bracket:',
      body: [
        '1. PELL-EXACT BELANGER JUMP (Fr_1 = 6.0): Tilting the 3.08-meter glass channel to 5.2% accelerates the Monongahela ogee nappe to y_1 = 2.0 cm at Fr_1 = 6.0. Because 1 + 8(6.0)^2 = 289 = 17^2, the Belanger conjugate tailwater sill is exactly y_2 = 0.5 × 2.0 × (17 − 1) = 16.0 cm—pinning a steady roller dead on the brass apron datum and dissipating 58% of kinetic head into harmless eddy warmth.',
        '2. PROTECTING OTTO STERN’S SLAB NEXT DOOR (ROOM B6): Why keep a 1924 open-channel flume running in orbit? Porter B7’s tailwater sump is cross-connected as the free-surface surge suppressor between Floor 2’s MONIAC-IX return line and the Sub-Basement C-4 steam-condensate header. An oscillating jump (Fr_1 = 2.5) or swept-out jet hammers the bedrock wall we share with Room B6; pinning the 16.0 cm jump keeps Otto Stern’s molecular-beam interferometry quiet to sub-micron tolerances.',
      ],
      signoff: '— H. A. THOMAS SR. · CARNEGIE TECH HYDRAULICS LAB B7 —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] at the Thomas Hydraulic Flume.',
      sourceTitle: 'Unclipped from the tailwater sump after pinning the Fr_1 = 6.0 hydraulic jump at 16.0 cm weir head (Basement B · Room B7).',
    };

    let surgeWave = 0;
    let gaugeDipTimer = 0;
    let curSlope = CHUTE_GRADES[0].tilt;
    let curWeirY = 0.095;
    let prevRiverVis = false;

    animators.push((t, dt) => {
      const fx = fState.gameRef?.collab?.getWorldEffect('flume_b7_riverglass');
      const fxStr = fx?.active ? fx.strength : 0;
      const isRiver = fxStr > 0.02;
      if (isRiver !== prevRiverVis) {
        prevRiverVis = isRiver;
        if (!isRiver && fState.solved) {
          fState.solved = false;
        }
        drawHookGaugeSlate();
      }
      flumeLight.intensity = 0.30 + fxStr * 1.45;

      surgeWave = Math.max(0, surgeWave - dt * 0.55);
      gaugeDipTimer = Math.max(0, gaugeDipTimer - dt * 1.4);

      const goalSlope = CHUTE_GRADES[fState.slopeIdx].tilt;
      curSlope += (goalSlope - curSlope) * Math.min(1, dt * 3.5);
      flumePivot.rotation.z = curSlope;
      handwheel.rotation.z += dt * (surgeWave > 0 ? 4.2 : 0.25);

      const weirCm = WEIR_SILLS[fState.weirIdx];
      const goalWeirY = 0.068 + (weirCm / 20.0) * 0.078;
      curWeirY += (goalWeirY - curWeirY) * Math.min(1, dt * 6.0);
      weirPlate.position.y = curWeirY;

      const lockedJump = fState.solved || isFlumeNoteUnlocked(fState.gameRef) || fState.flowRegime === 'locked';

      for (const wb of waterBars) {
        let baseH = 0.14;
        if (wb.wx < -0.42) {
          baseH = fState.flowRegime === 'drowned' ? 0.26 : 0.22;
        } else if (lockedJump) {
          // Crisp supercritical sheet (0.065) snapping into stationary 16.0 cm subcritical pool right at x = +0.08!
          baseH = wb.wx < 0.06 ? 0.065 : (wb.wx < 0.68 ? 0.205 : 0.115);
        } else if (fState.flowRegime === 'swept_out') {
          baseH = wb.wx < 0.68 ? 0.068 : 0.14;
        } else if (fState.flowRegime === 'drowned') {
          baseH = wb.wx < 0.68 ? 0.245 : 0.13;
        } else if (fState.flowRegime === 'oscillating') {
          const oscX = 0.06 + 0.24 * Math.sin(t * 3.8);
          baseH = wb.wx < oscX ? 0.085 : (wb.wx < 0.68 ? 0.175 + 0.025 * Math.sin(t * 6.5 - wb.idx) : 0.11);
        } else {
          baseH = wb.wx < 0.08 ? 0.12 : (wb.wx < 0.68 ? 0.15 : 0.10);
        }
        const rippleAmp = lockedJump && wb.wx >= 0.08 && wb.wx < 0.68 ? 0.006 : 0.014;
        const ripple = rippleAmp * Math.sin(t * 5.6 - wb.idx * 0.75);
        const floodPulse = surgeWave * 0.075 * Math.exp(-Math.pow(wb.idx - (1.0 - surgeWave * 0.5) * 11, 2) / 6.5);
        const h = Math.max(0.055, baseH + ripple + floodPulse);
        wb.bar.scale.y = h / 0.16;
        wb.bar.position.y = 0.032 + h * 0.5;
        wb.crest.position.y = 0.032 + h + 0.012;
      }

      const dipOffset = Math.sin(gaugeDipTimer * Math.PI) * 0.075;
      gauges[0].position.y = 0.42 - dipOffset;
      gauges[1].position.y = 0.40 - dipOffset * 0.7;
    });

    const cycleChuteGrade = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      fState.slopeIdx = (fState.slopeIdx + 1) % CHUTE_GRADES.length;
      fState.solved = false;
      fState.flowRegime = 'idle';
      const gr = CHUTE_GRADES[fState.slopeIdx];
      const known = fState.probed[fState.slopeIdx];
      fState.verdict = known
        ? `GRADE ${gr.id}: y_1=${gr.y1Cm.toFixed(1)} cm · Fr_1=${gr.fr1.toFixed(1)} (SET WEIR [3])`
        : `JACKSCREW TILTED TO S = ${gr.id} — DROP [2] HOOK-GAUGE TO MEASURE!`;
      fState.verdictCol = '#bae6fd';
      drawHookGaugeSlate();
      sound?.playClockTick?.();
      return `JACKSCREW BED GRADE [1]: Tilted 3.08 m glass flume to S = ${gr.id}.${known ? ` Recorded toe: y_1 = ${gr.y1Cm.toFixed(1)} cm, Fr_1 = ${gr.fr1.toFixed(1)}.` : ' Drop [2] Vernier Hook-Gauge to measure chute toe y_1 and Fr_1.'}`;
    };

    const dropHookGauges = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      fState.probed[fState.slopeIdx] = true;
      gaugeDipTimer = 1.0;
      const gr = CHUTE_GRADES[fState.slopeIdx];
      fState.verdict = `MEASURED AT ${gr.id}: y_1 = ${gr.y1Cm.toFixed(1)} cm · Fr_1 = ${gr.fr1.toFixed(1)}`;
      fState.verdictCol = '#86efac';
      drawHookGaugeSlate();
      sound?.playClockTick?.();
      return `VERNIER POINT-GAUGES & PITOT TUBE [2] (S = ${gr.id}): Measured supercritical chute toe depth y_1 = ${gr.y1Cm.toFixed(1)} cm and Froude number Fr_1 = ${gr.fr1.toFixed(1)}.`;
    };

    const cycleTailwaterWeir = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      fState.weirIdx = (fState.weirIdx + 1) % WEIR_SILLS.length;
      fState.solved = false;
      fState.flowRegime = 'idle';
      const weirCm = WEIR_SILLS[fState.weirIdx];
      fState.verdict = `TAILWATER WEIR ARMED AT y_weir = ${weirCm.toFixed(1)} cm (PRESS [4])`;
      fState.verdictCol = '#fde68a';
      drawHookGaugeSlate();
      sound?.playClockTick?.();
      return `DOWNSTREAM BRASS WEIR [3]: Tailwater sill set to y_weir = ${weirCm.toFixed(1)} cm. Press [4] Release Flood Gate to test hydraulic jump.`;
    };

    const releaseFloodGate = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      const gr = CHUTE_GRADES[fState.slopeIdx];
      if (!fState.probed[fState.slopeIdx]) {
        fState.verdict = `INTERLOCK: DROP [2] HOOK-GAUGE AT S = ${gr.id} FIRST!`;
        fState.verdictCol = '#fb923c';
        drawHookGaugeSlate();
        sound?.playLeverClunk?.();
        return `UNMEASURED CHUTE TOE (S = ${gr.id}) — Drop [2] Vernier Point-Gauges at this bed grade to measure y_1 and Fr_1 before releasing the headbox flood gate!`;
      }

      surgeWave = 1.8;
      sound?.playLeverClunk?.();
      if (sound?.playHydraulicSurge) sound.playHydraulicSurge();

      const weirCm = WEIR_SILLS[fState.weirIdx];
      const reqY2 = 0.5 * gr.y1Cm * (Math.sqrt(1 + 8 * gr.fr1 * gr.fr1) - 1);

      if (gr.fr1 < 4.5) {
        fState.solved = false;
        const nearSeq = Math.abs(weirCm - reqY2) < 0.35;
        fState.flowRegime = gr.fr1 < 1.5 ? 'undular' : 'oscillating';
        fState.verdict = gr.fr1 < 1.5
          ? `CRITICAL UNDULAR SWELL (Fr_1 = ${gr.fr1.toFixed(1)} < 4.5) — NO ROLLER!`
          : `OSCILLATING JUMP (Fr_1 = ${gr.fr1.toFixed(1)} < 4.5) — SURGE WAVES LEAK!`;
        fState.verdictCol = '#f87171';
        drawHookGaugeSlate();
        return `UNSTEADY FROUDE REGIME (S = ${gr.id}, Fr_1 = ${gr.fr1.toFixed(1)} < 4.5${nearSeq ? `, even at conjugate y_2 = ${weirCm.toFixed(1)} cm` : ''}) — ${gr.fr1 < 1.5 ? 'Flow is critical (Fr_1 = 1.0), forming only gentle undular swells' : 'Fr_1 = 2.5 sits in the destructive oscillating-jet band that sends surge waves hammering into the B6/B7 wall'}! Check Rule 1: tilt [1] Chute Grade for Fr_1 >= 4.5.`;
      }

      if (weirCm < reqY2 - 0.3) {
        fState.solved = false;
        fState.flowRegime = 'swept_out';
        fState.verdict = `JUMP SWEPT OUT: y_weir=${weirCm.toFixed(1)} cm < BELANGER y_2!`;
        fState.verdictCol = '#fbbf24';
        drawHookGaugeSlate();
        return `HYDRAULIC JUMP SWEPT OFF APRON (y_weir = ${weirCm.toFixed(1)} cm < Belanger sequent depth) — Tailwater is too shallow to hold the Fr_1 = ${gr.fr1.toFixed(1)} jet! Compute y_2 = 0.5 × ${gr.y1Cm.toFixed(1)} × (sqrt(1 + 8×${gr.fr1.toFixed(0)}^2) − 1) from Rule 2.`;
      }

      if (weirCm > reqY2 + 0.3) {
        fState.solved = false;
        fState.flowRegime = 'drowned';
        fState.verdict = `DROWNED OGEE: y_weir=${weirCm.toFixed(1)} cm > BELANGER y_2!`;
        fState.verdictCol = '#fbbf24';
        drawHookGaugeSlate();
        return `SUBMERGED OGEE SPILLWAY (y_weir = ${weirCm.toFixed(1)} cm > Belanger sequent depth) — Excess tailwater backed the roller upstream over the limestone Monongahela crest! Compute exact y_2 from Rule 2.`;
      }

      // Unique dual-rule solution: S = 5.2% (y1 = 2.0 cm, Fr1 = 6.0) + y_weir = 16.0 cm!
      fState.solved = true;
      fState.flowRegime = 'locked';
      fState.verdict = '★ STATIONARY JUMP PINNED ON APRON (Fr_1=6.0 · y_2=16.0 cm)!';
      fState.verdictCol = '#7dd3fc';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('flume_b7_flood_commission_memo'));
      drawHookGaugeSlate();
      sound?.playDiscoveryMotif?.() || sound?.playLiftBell?.();

      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('flume_b7_riverglass', {
          preset: 'monongahela_riverglass',
          level: 0.92,
          durSec: 420,
          mode: 1,
          floor: 'B',
          room: 'B7',
          label: 'Thomas Flume Stationary Jump (B7)',
          toast: `Hydraulics Lab B7${who} pinned a Fr = 6.0 Belanger jump on the apron — cool Monongahela river-glass light shimmers across the station…`,
          by: game.travelerName || '',
        });
      }
      return `STATIONARY HYDRAULIC JUMP LOCKED (S = 5.2% · y_1 = 2.0 cm · Fr_1 = 6.0 · y_2 = 16.0 cm) — Foaming standing roller locks dead on the brass apron datum, bathing all 8 decks in cool Monongahela river-glass light for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unclipping Prof. Harold A. Thomas’s 1936 note [5]!`;
    };

    const openFlumeMemo = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isFlumeNoteUnlocked(game)) {
        return 'Sump field card is still clipped shut — survey [1] Chute Grades with [2] Hook-Gauges for Fr_1 >= 4.5, set [3] Tailwater Weir to Belanger sequent depth y_2, and release [4]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(thomasFloodMemo);
      return 'Opened Prof. Harold A. Thomas Sr.’s 1936 Stilling-Basin & Ballast Surge Note.';
    };

    const inspectFlumeIntro = (sound, game) => {
      fState.gameRef = game || fState.gameRef;
      sound?.playClockTick?.();
      return 'HAROLD A. THOMAS HYDRAULICS FLUME (PORTER B7 · 1924/1936) — Tilt [1] Jackscrew Chute Grade, drop [2] Vernier Point-Gauges to measure supercritical toe depth y_1 and Froude number Fr_1, then set [3] Tailwater Weir y_2 using the 1936 brass rule plate before releasing [4]!';
    };

    interactables.push({
      x,
      y: y + 1.08,
      z,
      radius: 2.9,
      inspectObj: g,
      label: 'Release Hydraulic Flood-Wave Gate',
      customInspect: {
        kicker: 'OPEN-CHANNEL STILLING-BASIN MINIGAME · PORTER B7 (CEE)',
        title: 'Harold A. Thomas Glass-Walled Tilting Flume & Monongahela Weir (1924)',
        fyOffset: 0.90,
        pitch: -0.14,
        dist: 1.96,
        operateLabel: 'Release Flood-Wave Gate [Space]',
      },
      minigame: {
        id: 'flume_b7',
        fxId: 'flume_b7_riverglass',
        getControls: (game) => {
          fState.gameRef = game || fState.gameRef;
          const fx = game?.collab?.getWorldEffect('flume_b7_riverglass');
          const myMemo = isFlumeNoteUnlocked(game);
          const verifiedNow = (fx?.active && myMemo) || fState.solved;
          const gr = CHUTE_GRADES[fState.slopeIdx];
          const weirCm = WEIR_SILLS[fState.weirIdx];
          const probedCnt = fState.probed.filter(Boolean).length;

          // Strict C05: pre-execution meter tracks ONLY hook-gauge survey count (max 0.70 before release, never >= 0.90!)
          const meterVal = verifiedNow ? 1.0 : (0.22 + probedCnt * 0.16);
          const btns = [
            {
              label: `[1] Grade: ${gr.id}`,
              active: false,
              onClick: (s, gm) => cycleChuteGrade(s, gm),
            },
            {
              label: `[2] Drop Hook-Gauge`,
              active: false,
              onClick: (s, gm) => dropHookGauges(s, gm),
            },
            {
              label: `[3] Weir: ${weirCm.toFixed(1)} cm`,
              active: false,
              onClick: (s, gm) => cycleTailwaterWeir(s, gm),
            },
            {
              label: verifiedNow ? '[4] Jump Locked' : '[4] Release Flood Gate',
              active: !verifiedNow,
              onClick: (s, gm) => releaseFloodGate(s, gm),
            },
          ];
          if (myMemo) {
            btns.push({
              label: '[5] Read 1936 Thomas Note',
              active: true,
              onClick: (s, gm) => openFlumeMemo(s, gm),
            });
          }
          return {
            kicker: '1936 CARNEGIE TECH OPEN-CHANNEL STILLING BASIN · BELANGER JUMP',
            status: verifiedNow
              ? `STATIONARY HYDRAULIC JUMP LOCKED${fx?.by ? ` (by ${fx.by})` : ''} — Fr_1 = 6.0, Sequent Sill y_2 = 16.0 cm`
              : `Grade S=${gr.id} (${fState.probed[fState.slopeIdx] ? `y_1=${gr.y1Cm.toFixed(1)} cm, Fr_1=${gr.fr1.toFixed(1)}` : 'unprobed'}) · Weir=${weirCm.toFixed(1)} cm`,
            hint: '1: Tilt Grade · 2: Drop Hook-Gauge · 3: Set Tailwater Weir · 4 / Space: Release Gate' + (myMemo ? ' · 5: Read Note' : ''),
            meter: {
              label: 'Apron Lock',
              value: meterVal,
              minTarget: 0.90,
              maxTarget: 1.0,
              text: verifiedNow ? '16.0 cm LOCK' : `${probedCnt}/3 SURVEYED`,
              good: verifiedNow,
            },
            buttons: btns,
          };
        },
      },
      action: (sound, game) =>
        game?.inspectState?.active ? releaseFloodGate(sound, game) : inspectFlumeIntro(sound, game),
    });

    group.add(g);
  }

  /**
   * Floor 3 Room 321 East Sky-Gallery Landmark — Herbert A. Simon, Allen Newell & Cliff Shaw's
   * 1955–1956 "Logic Theorist" (LT) Heuristic Proof-Tree & IPL-V Relay Console.
   * Celebrates the birth of artificial intelligence at Carnegie Tech, where LT proved 38 of the
   * first 52 theorems of Principia Mathematica and discovered the famous 3-step proof of *2.85.
   */
  _buildLogicTheoristConsole(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Dual-bay dark-iron 1956 relay rack + cantilevered oak operator writing shelf
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.10, 0.68), this.mats.darkIron);
    plinth.position.set(0, 0.05, 0);
    const leftRack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.82, 0.48), this.mats.darkIron);
    leftRack.position.set(-0.48, 1.01, -0.06);
    const rightRack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.82, 0.48), this.mats.darkIron);
    rightRack.position.set(0.48, 1.01, -0.06);
    const crownCornice = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.06, 0.54), this.mats.brass);
    crownCornice.position.set(0, 1.95, -0.06);
    const deskShelf = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.048, 0.42), this.mats.oak);
    deskShelf.position.set(0, 0.78, 0.36);
    g.add(plinth, leftRack, rightRack, crownCornice, deskShelf);

    for (const sx of [-0.84, 0.0, 0.84]) {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.34), this.mats.brass);
      bracket.position.set(sx, 0.64, 0.32);
      g.add(bracket);
    }

    // Engraved brass dedication plaque (+20 mm proud of rack fascia at z = +0.18)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 112;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#201810';
    pCtx.fillRect(0, 0, 640, 112);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(4, 4, 632, 104);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 19px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('SIMON · NEWELL · SHAW — “THE LOGIC THEORIST” (1956)', 320, 38, 608);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 15px Georgia, serif';
    pCtx.fillText('IPL-V Heuristic Subgoal Tree & Principia Mathematica Proof Engine', 320, 68, 608);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('SOCIAL & DECISION SCIENCES SKY-GALLERY 321 · CARNEGIE TECH', 320, 95, 608);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.84, 0.145),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.36, metalness: 0.44 })
    );
    plaque.position.set(-0.48, 0.42, 0.202);
    g.add(plaque);

    // 2. Left Bay (x = -0.48): Illuminated 4-Level Brass & Vacuum-Bulb Heuristic Proof-Search Tree
    const treeBack = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.78, 0.024), this.mats.mahogany);
    treeBack.position.set(-0.48, 1.38, 0.194);
    g.add(treeBack);

    const treeCoords = [
      // Level 0 (Root Theorem Goal)
      [-0.48, 1.68],
      // Level 1 (Substitution / Detachment / Forward Chaining)
      [-0.72, 1.50], [-0.48, 1.50], [-0.24, 1.50],
      // Level 2 (Subgoals)
      [-0.80, 1.30], [-0.64, 1.30], [-0.54, 1.30], [-0.42, 1.30], [-0.30, 1.30], [-0.16, 1.30],
      // Level 3 (Axiom Leaves *1.2..*1.6)
      [-0.76, 1.10], [-0.58, 1.10], [-0.44, 1.10], [-0.28, 1.10], [-0.14, 1.10],
    ];
    const treeEdges = [
      [0, 1], [0, 2], [0, 3],
      [1, 4], [1, 5], [2, 6], [2, 7], [3, 8], [3, 9],
      [4, 10], [4, 11], [4, 12],
      [5, 10], [5, 11], [5, 12],
      [6, 11], [6, 12], [6, 13],
      [7, 11], [7, 12], [7, 13],
      [8, 12], [8, 13], [8, 14],
      [9, 12], [9, 13], [9, 14],
    ];
    for (const [a, b] of treeEdges) {
      const [x1, y1] = treeCoords[a];
      const [x2, y2] = treeCoords[b];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, len, 6), this.mats.brass);
      bar.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, 0.218);
      bar.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI * 0.5;
      g.add(bar);
    }

    const treeBulbs = [];
    for (let i = 0; i < treeCoords.length; i++) {
      const [nx, ny] = treeCoords[i];
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.018, 10), this.mats.brass);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(nx, ny, 0.220);
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 10, 8),
        i % 3 === 0 ? this.mats.plasmaCyan : this.mats.plasmaAmber
      );
      bulb.position.set(nx, ny, 0.234);
      g.add(bezel, bulb);
      treeBulbs.push(bulb);
    }

    // 3. Right Bay (x = +0.48): Dynamic Green-Phosphor IPL-V Proof CRT + Punched-Paper Tape Reels
    const METHODS = [
      { short: 'SUBSTITUTION', code: 'M1 · SUBST', node: 1 },
      { short: 'CHAINING', code: 'M2 · CHAIN', node: 2 },
      { short: 'DETACHMENT', code: 'M3 · DETACH', node: 3 },
    ];
    const PIVOTS = [
      { short: 'DIRECT LEFT', code: 'SUBTREE L (Direct)' },
      { short: 'SYLLOGISM *2.06', code: 'SUBTREE R (*2.06)' },
    ];
    const AXIOMS = [
      { short: '*1.2 TAUTOLOGY', code: '*1.2 (p∨p ⊃ p)' },
      { short: '*1.3 ADDITION', code: '*1.3 (q ⊃ p∨q)' },
      { short: '*1.4 PERMUTE', code: '*1.4 (p∨q ⊃ q∨p)' },
    ];

    // Start detuned on Russell's brute-force Detachment + Direct Left + *1.2 so the player infers the 3-step shortcut!
    const ltState = {
      methodIdx: 2,
      pivotIdx: 0,
      axiomIdx: 0,
      solved: false,
      testedProgress: 0.22,
      lastVerdict: 'SELECT HEURISTIC BRANCH [1-3], THEN [4] EXECUTE PROOF',
      verdictColor: '#93c5fd',
      tapeSpin: 0,
      qedFlash: 0,
      gameRef: null,
    };

    const getActiveTreePath = () => {
      const mNode = 1 + ltState.methodIdx;
      const sNode = 4 + ltState.methodIdx * 2 + ltState.pivotIdx;
      // Every [3] Axiom option (0, 1, 2) maps to a distinct connected bottom leaf bulb (10..14)!
      // For sNode=7 (Chaining + *2.06): 0->11, 1->12 (*1.3 Q.E.D. path 0->2->7->12), 2->13.
      // For sNode=9 (Detachment + *2.06): 0->14 (Russell 1910 5-step path 0->3->9->14), 1->13, 2->12.
      const leafTriples = {
        4: [10, 11, 12],
        5: [10, 11, 12],
        6: [11, 12, 13],
        7: [11, 12, 13],
        8: [12, 13, 14],
        9: [14, 13, 12],
      };
      const lNode = (leafTriples[sNode] || [10, 11, 12])[ltState.axiomIdx] ?? 11;
      return [0, mNode, sNode, lNode];
    };

    const sCanvas = document.createElement('canvas');
    sCanvas.width = 512;
    sCanvas.height = 288;
    const crtTex = new THREE.CanvasTexture(sCanvas);
    crtTex.colorSpace = THREE.SRGBColorSpace;

    const drawLogicCrt = (_worldActive = false) => {
      const sCtx = sCanvas.getContext('2d');
      if (!sCtx) return;
      const verified = Boolean(ltState.gameRef?.hasDiscovery?.('lt_321_l4_subgoal')) || ltState.solved;
      sCtx.fillStyle = '#071512';
      sCtx.fillRect(0, 0, 512, 288);
      sCtx.strokeStyle = verified ? '#4ade80' : '#c89e46';
      sCtx.lineWidth = 4;
      sCtx.strokeRect(4, 4, 504, 280);

      sCtx.fillStyle = '#4ade80';
      sCtx.font = 'bold 17px "Courier New", monospace';
      sCtx.fillText('JOHNNIAC IPL-V · GOAL THEOREM *2.85', 18, 32, 476);
      sCtx.fillStyle = '#fef08a';
      sCtx.font = 'bold 16px "Courier New", monospace';
      sCtx.fillText('⊢ (p ∨ q ⊃ p ∨ r) ⊃ [p ∨ (q ⊃ r)]', 18, 60, 476);

      sCtx.strokeStyle = 'rgba(74, 222, 128, 0.30)';
      sCtx.beginPath(); sCtx.moveTo(18, 74); sCtx.lineTo(494, 74); sCtx.stroke();

      sCtx.font = 'bold 14px "Courier New", monospace';
      sCtx.fillStyle = verified ? '#86efac' : '#cbd5e1';
      sCtx.fillText(`[1] METHOD : ${METHODS[ltState.methodIdx].code}`, 20, 102, 472);
      sCtx.fillText(`[2] SUBGOAL: ${PIVOTS[ltState.pivotIdx].code}`, 20, 128, 472);
      sCtx.fillText(`[3] AXIOM  : ${AXIOMS[ltState.axiomIdx].code}`, 20, 154, 472);

      sCtx.strokeStyle = 'rgba(74, 222, 128, 0.30)';
      sCtx.beginPath(); sCtx.moveTo(18, 172); sCtx.lineTo(494, 172); sCtx.stroke();

      sCtx.fillStyle = ltState.verdictColor;
      sCtx.font = 'bold 13px "Courier New", monospace';
      sCtx.fillText(ltState.lastVerdict, 20, 198, 472);

      sCtx.fillStyle = '#e2e8f0';
      sCtx.font = 'italic 13.5px Georgia, serif';
      if (verified) {
        sCtx.fillText('“I am delighted to know that Principia Mathematica', 20, 228, 472);
        sCtx.fillText('can now be done by machinery.” — B. Russell, 1956', 20, 248, 472);
      } else {
        sCtx.fillText('Consult Dec. 1955 hand-sim card on left shelf;', 20, 228, 472);
        sCtx.fillText('configure [1–3], then press [4] to test deduction.', 20, 248, 472);
      }
      sCtx.fillStyle = '#fbbf24';
      sCtx.font = 'bold 11.5px "Courier New", monospace';
      sCtx.fillText('PATH NODES: ' + getActiveTreePath().join(' -> '), 20, 271, 472);
      crtTex.needsUpdate = true;
    };
    drawLogicCrt(false);

    const crtMat = new THREE.MeshStandardMaterial({
      map: crtTex,
      emissive: '#ffffff',
      emissiveMap: crtTex,
      emissiveIntensity: 0.55,
      roughness: 0.32,
    });
    const crtFace = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.43), crtMat);
    crtFace.position.set(0.48, 1.52, 0.202);
    g.add(crtFace);

    // Warm golden ambient glow lamp crowning the Sky-Gallery 321 proof rack
    const ltLight = new THREE.PointLight('#ffe08a', 0.30, 8.5);
    ltLight.position.set(0, 2.08, 0.45);
    g.add(ltLight);

    // Punched-paper tape reels & optical reader head at y = 1.04 on the right bay
    const reels = [];
    for (const rx of [0.24, 0.72]) {
      const reelGroup = new THREE.Group();
      reelGroup.position.set(rx, 1.04, 0.212);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.020, 18), this.mats.brass);
      hub.rotation.x = Math.PI * 0.5;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.028, 12), this.mats.darkIron);
      core.rotation.x = Math.PI * 0.5;
      reelGroup.add(hub, core);
      for (let s = 0; s < 3; s++) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.014, 0.026), this.mats.copper);
        slot.rotation.z = (s / 3) * Math.PI;
        reelGroup.add(slot);
      }
      g.add(reelGroup);
      reels.push(reelGroup);
    }
    const tapeStrip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.028, 0.006), this.mats.parchment);
    tapeStrip.position.set(0.48, 1.04, 0.228);
    const readHead = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.04), this.mats.copper);
    readHead.position.set(0.48, 1.04, 0.215);
    g.add(tapeStrip, readHead);

    // Stack of Christmas 1955 hand-simulation index cards on left of oak shelf + legible top heuristic clue card!
    for (let c = 0; c < 3; c++) {
      const cardDeck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.030, 0.16), this.mats.parchment);
      cardDeck.position.set(-0.56 + c * 0.24, 0.820, 0.36);
      cardDeck.rotation.y = (c - 1) * 0.10;
      g.add(cardDeck);
    }
    const cardCanv = document.createElement('canvas');
    cardCanv.width = 384;
    cardCanv.height = 256;
    const cCtx = cardCanv.getContext('2d');
    if (cCtx) {
      cCtx.fillStyle = '#f6ecd2';
      cCtx.fillRect(0, 0, 384, 256);
      cCtx.strokeStyle = '#b91c1c';
      cCtx.lineWidth = 2;
      cCtx.beginPath(); cCtx.moveTo(0, 44); cCtx.lineTo(384, 44); cCtx.stroke();
      cCtx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
      for (let ry = 76; ry < 244; ry += 32) {
        cCtx.beginPath(); cCtx.moveTo(0, ry); cCtx.lineTo(384, ry); cCtx.stroke();
      }
      cCtx.fillStyle = '#7f1d1d';
      cCtx.font = 'bold 15px "Courier New", monospace';
      cCtx.fillText('DEC 1955 · HAND-SIM CARD (*2.85)', 16, 30, 352);
      cCtx.fillStyle = '#1e293b';
      cCtx.font = '14.5px Georgia, serif';
      cCtx.fillText('1. Bridge (p∨q ⊃ p∨r) via transitive', 16, 70, 352);
      cCtx.fillText('   middle link (Detachment took 5 steps!).', 16, 102, 352);
      cCtx.fillText('2. Right *2.06 transform leaves X = (q⊃r).', 16, 134, 352);
      cCtx.fillText('3. Match the *1.x axiom of schema:', 16, 166, 352);
      cCtx.fillText('      X  ──►  [ p ∨ X ]', 16, 198, 352);
      cCtx.fillStyle = '#475569';
      cCtx.font = 'italic 13px Georgia, serif';
      cCtx.fillText('— H. A. Simon & A. Newell, Room 321', 16, 234, 352);
    }
    const cardTex = new THREE.CanvasTexture(cardCanv);
    cardTex.colorSpace = THREE.SRGBColorSpace;
    const topCard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.175),
      new THREE.MeshStandardMaterial({ map: cardTex, roughness: 0.78, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    topCard.rotation.x = -Math.PI * 0.5;
    topCard.rotation.z = 0.05;
    topCard.position.set(-0.32, 0.840, 0.36);
    g.add(topCard);

    // Three tactile brass JOHNNIAC toggle switches on right half of oak operator shelf (x = +0.18, +0.44, +0.70)
    const toggleLevers = [];
    for (const tx of [0.18, 0.44, 0.70]) {
      const swPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.018, 0.16), this.mats.brass);
      swPlate.position.set(tx, 0.815, 0.36);
      const swPivot = new THREE.Group();
      swPivot.position.set(tx, 0.828, 0.36);
      const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.085, 8), this.mats.copper);
      lever.position.y = 0.04;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), this.mats.brass);
      tip.position.y = 0.084;
      swPivot.add(lever, tip);
      g.add(swPlate, swPivot);
      toggleLevers.push(swPivot);
    }

    const iplSubgoalLetter = {
      id: 'lt_321_ipl_v_orbital_subgoal_trace',
      from: 'JOHNNIAC IPL-V Means–Ends Co-Processor (Sky-Gallery 321)',
      to: 'Social & Decision Sciences Navigation Desk · Floor 3',
      date: 'Orbit 41,208 · 03:19 Station Time (Auto-Saved List Memory Dump)',
      subject: 'IPL-V SUBGOAL TRACE — Why the 4 Departmental Relays Act Like List Cells',
      salutation: 'Punched Paper-Tape Printout (Unlocked on 3-Step *2.85 Resonance):',
      body: [
        'SUBGOAL 00 (MEANS–ENDS ANALYSIS): Maintain Baker–Porter Station at Saturn L4 Trojan equilibrium (Δv_drift -> 0.00 m/s) without firing chemical thrusters.',
        'ANOMALY LOGGED AT 03:19:14 — Whenever the four departmental brass tuning-fork relays (Philosophy, Statistics, Level A Engineering, Floor 2 History) are all humming together, the 1420.405 MHz bursts from Suite 219 stop behaving like external jamming.',
        'Instead, each prime-spaced pulse prunes dead orbital-trim branches across the hull in exact IPL-V pointer order—41% faster than Newell & Shaw’s 1956 heuristic. Note penciled in margin by J. H. Miller’s lab group: “Are the Riemannians bombarding the building, or did Dietrich’s four relays turn Suite 219 into a receiver that finishes their proofs?”',
      ],
      signoff: '— END OF IPL-V LIST MEMORY DUMP (CELLS L0 -> L2 -> L7 -> L12) —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] on the Logic Theorist console.',
      sourceTitle: 'Printed from JOHNNIAC IPL-V list memory after deriving Principia Theorem *2.85 in 3 steps (Floor 3 · Room 321).',
    };

    const isLtTraceUnlocked = (game) => Boolean(game?.hasDiscovery?.('lt_321_l4_subgoal'));

    let prevGoldVis = false;
    animators.push((t, dt) => {
      ltState.tapeSpin = Math.max(0, ltState.tapeSpin - dt * 0.75);
      ltState.qedFlash = Math.max(0, ltState.qedFlash - dt * 0.85);
      const fx = ltState.gameRef?.collab?.getWorldEffect('lt_321_harmonic_gold');
      const fxStr = fx?.active ? fx.strength : 0;
      const isGold = fxStr > 0.02;
      if (isGold !== prevGoldVis) {
        prevGoldVis = isGold;
        if (!isGold && ltState.solved) {
          ltState.solved = false;
        }
        drawLogicCrt(isGold);
      }

      const spd = 0.45 + ltState.tapeSpin * 6.5 + fxStr * 1.8;
      reels[0].rotation.z -= dt * spd;
      reels[1].rotation.z -= dt * spd * 1.18;

      // Smoothly animate physical toggle switch angles on the oak shelf
      const goalAngles = [
        (ltState.methodIdx - 1) * 0.36,
        (ltState.pivotIdx === 1 ? 0.32 : -0.32),
        (ltState.axiomIdx - 1) * 0.36,
      ];
      for (let s = 0; s < 3; s++) {
        toggleLevers[s].rotation.x += (goalAngles[s] - toggleLevers[s].rotation.x) * Math.min(1, dt * 12);
      }

      const active = getActiveTreePath();
      for (let i = 0; i < treeBulbs.length; i++) {
        const onPath = active.includes(i);
        const pulse = onPath
          ? (isGold || ltState.qedFlash > 0 ? 1.48 + 0.24 * Math.sin(t * 10.0 + i) : 1.24 + 0.14 * Math.sin(t * 6.5 + i))
          : 0.64;
        treeBulbs[i].scale.setScalar(pulse);
      }
      ltLight.intensity = 0.26 + ltState.qedFlash * 0.85 + fxStr * 1.55;
    });

    const stepMethod = (sound, game) => {
      ltState.gameRef = game || ltState.gameRef;
      ltState.methodIdx = (ltState.methodIdx + 1) % 3;
      ltState.solved = false;
      ltState.testedProgress = 0.22;
      ltState.lastVerdict = `CANDIDATE METHOD -> ${METHODS[ltState.methodIdx].short} (PRESS [4])`;
      ltState.verdictColor = '#93c5fd';
      drawLogicCrt(Boolean(game?.collab?.getWorldEffect('lt_321_harmonic_gold')?.active));
      sound?.playClockTick?.();
      const desc = [
        'Unifies variable patterns directly within a single clause.',
        'Links (A ⊃ B) and (B ⊃ C) across a transitive intermediate subgoal.',
        'Works backward from ⊢ B by searching for an unconditionally true ⊢ A.',
      ][ltState.methodIdx];
      return `IPL-V HEURISTIC METHOD [1]: ${METHODS[ltState.methodIdx].short} — ${desc}`;
    };

    const stepPivot = (sound, game) => {
      ltState.gameRef = game || ltState.gameRef;
      ltState.pivotIdx = (ltState.pivotIdx + 1) % 2;
      ltState.solved = false;
      ltState.testedProgress = 0.22;
      ltState.lastVerdict = `CANDIDATE SUBGOAL -> ${PIVOTS[ltState.pivotIdx].short} (PRESS [4])`;
      ltState.verdictColor = '#93c5fd';
      drawLogicCrt(Boolean(game?.collab?.getWorldEffect('lt_321_harmonic_gold')?.active));
      sound?.playClockTick?.();
      const desc = ltState.pivotIdx === 1
        ? 'Applies Principia *2.06 syllogistic transform on the right implication.'
        : 'Attempts direct reduction on the left disjunctive antecedent (p ∨ q).';
      return `SUBGOAL PIVOT [2]: ${PIVOTS[ltState.pivotIdx].short} — ${desc}`;
    };

    const stepAxiom = (sound, game) => {
      ltState.gameRef = game || ltState.gameRef;
      ltState.axiomIdx = (ltState.axiomIdx + 1) % 3;
      ltState.solved = false;
      ltState.testedProgress = 0.22;
      ltState.lastVerdict = `CANDIDATE AXIOM -> ${AXIOMS[ltState.axiomIdx].short} (PRESS [4])`;
      ltState.verdictColor = '#93c5fd';
      drawLogicCrt(Boolean(game?.collab?.getWorldEffect('lt_321_harmonic_gold')?.active));
      sound?.playClockTick?.();
      return `AXIOM LEAF [3]: ${AXIOMS[ltState.axiomIdx].code} — Path ${getActiveTreePath().join(' -> ')} armed; press [4] Execute Proof to test unification.`;
    };

    const executeProof = (sound, game) => {
      ltState.gameRef = game || ltState.gameRef;
      ltState.tapeSpin = 2.2;
      if (sound?.playRelayProofStep) sound.playRelayProofStep();
      else sound?.playClockTick?.();

      // Exact 3-step elegant proof that amazed Bertrand Russell: Chaining (1) + Syllogism *2.06 (1) + Addition *1.3 (1)!
      if (ltState.methodIdx === 1 && ltState.pivotIdx === 1 && ltState.axiomIdx === 1) {
        ltState.solved = true;
        ltState.testedProgress = 1.0;
        ltState.qedFlash = 2.4;
        ltState.lastVerdict = '★ Q.E.D. IN 3 STEPS! (RUSSELL NEEDED 5)';
        ltState.verdictColor = '#4ade80';
        const newlyUnlocked = Boolean(game?.recordDiscovery?.('lt_321_l4_subgoal'));
        drawLogicCrt(true);
        sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(3);
        if (game?.collab) {
          const who = game.travelerName ? ` (${game.travelerName})` : '';
          game.collab.triggerWorldEffect('lt_321_harmonic_gold', {
            preset: 'harmonic_gold',
            level: 0.95,
            durSec: 390,
            mode: 2,
            floor: '3',
            room: '321',
            label: 'Logic Theorist *2.85 Q.E.D. (321)',
            toast: `Logic Theorist in 321${who} proved Principia *2.85 in 3 steps — golden heuristic clarity warms the station…`,
            by: game.travelerName || '',
          });
        }
        return `THE LOGIC THEORIST (*2.85 · Q.E.D. IN 3 STEPS: 0 -> 2 -> 7 -> 12) — Chaining + Syllogism *2.06 + Axiom *1.3 (q ⊃ p ∨ q) prunes 9 dead branches, bathing all 8 decks in warm golden clarity for 6.5 minutes AND${newlyUnlocked ? ' newly' : ''} unlocking the IPL-V Orbital Subgoal Trace [5]!`;
      }

      // Meaningful diagnostic wrong results (including Whitehead & Russell's historical 5-step proof!)
      if (ltState.methodIdx === 2 && ltState.pivotIdx === 1 && ltState.axiomIdx === 0) {
        ltState.testedProgress = 0.84;
        ltState.lastVerdict = 'VALID IN 5 STEPS (1910) — CAN PRUNE TO 3!';
        ltState.verdictColor = '#fbbf24';
        drawLogicCrt(false);
        return 'WHITEHEAD & RUSSELL’S 1910 PROOF (5 STEPS · PATH 0 -> 3 -> 9 -> 14) — Valid, but Detachment + Tautology *1.2 wastes two steps! Check Simon’s Dec. 1955 card: bridge across a transitive middle link and match X ──► [p ∨ X].';
      }
      if (ltState.methodIdx !== 1) {
        ltState.testedProgress = 0.38;
        ltState.lastVerdict = `BRANCH PRUNED: ${METHODS[ltState.methodIdx].short} FAILS DEPTH 2`;
        ltState.verdictColor = '#f87171';
        drawLogicCrt(false);
        return `SUBGOAL FAILURE AT NODE ${1 + ltState.methodIdx} (${METHODS[ltState.methodIdx].short}) — Cannot bridge (p ∨ q ⊃ p ∨ r) in 3 steps without a transitive middle-term method [1].`;
      }
      if (ltState.pivotIdx !== 1) {
        ltState.testedProgress = 0.64;
        ltState.lastVerdict = 'BRANCH PRUNED: DIRECT LEFT LEAVES (p∨q) UNSPLIT';
        ltState.verdictColor = '#fb923c';
        drawLogicCrt(false);
        return 'DEAD SUBGOAL AT NODE 6 (Direct Left Subtree) — Transitive Chaining is right, but Direct Left leaves (p ∨ q) unreduced; test the Right Subtree transform [2]!';
      }
      ltState.testedProgress = 0.80;
      ltState.lastVerdict = `AXIOM MISMATCH: ${AXIOMS[ltState.axiomIdx].short} != [X ──► p∨X]`;
      ltState.verdictColor = '#fbbf24';
      drawLogicCrt(false);
      return `LEAF UNIFICATION FAILED (${AXIOMS[ltState.axiomIdx].code}) — Chaining + *2.06 reduced the subgoal to X = (q ⊃ r); select the [3] Axiom whose schema maps X ──► [p ∨ X]!`;
    };

    const openIplTrace = (sound, game) => {
      ltState.gameRef = game || ltState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isLtTraceUnlocked(game)) {
        return 'IPL-V Subgoal Trace is still locked in list memory — consult Simon & Newell’s Dec. 1955 hand-sim card on the shelf, derive Theorem *2.85 in 3 steps, and press [4] Execute Proof!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(iplSubgoalLetter);
      return 'Opened JOHNNIAC IPL-V Orbital Subgoal Trace.';
    };

    interactables.push({
      x,
      y: y + 1.25,
      z,
      radius: 2.8,
      inspectObj: g,
      label: 'Step Logic Theorist Proof Search (*2.85)',
      customInspect: {
        kicker: 'HEURISTIC PROOF MINIGAME · SKY-GALLERY 321',
        title: 'Simon · Newell · Shaw “Logic Theorist” (1956 JOHNNIAC IPL-V)',
        operateLabel: 'Execute Proof (*2.85) [Space]',
      },
      minigame: {
        id: 'lt_321',
        fxId: 'lt_321_harmonic_gold',
        getControls: (game) => {
          ltState.gameRef = game || ltState.gameRef;
          const fx = game?.collab?.getWorldEffect('lt_321_harmonic_gold');
          const myTrace = isLtTraceUnlocked(game);
          const verifiedNow = (fx?.active && myTrace) || ltState.solved;
          let status = `${METHODS[ltState.methodIdx].short} -> ${PIVOTS[ltState.pivotIdx].short} -> ${AXIOMS[ltState.axiomIdx].short}`;
          if (fx?.active && myTrace) {
            status = `*2.85 PROVED IN 3 STEPS (${fx.remainSec}s) · Golden clarity active & IPL-V Trace unlocked [5]`;
          } else if (fx?.active && !myTrace) {
            status = `SHARED CLARITY ACTIVE (${fx.remainSec}s) · Your IPL-V Trace Still Locked — Derive 3-Step *2.85 & Press [4]!`;
          } else {
            status += ` · ${ltState.lastVerdict}`;
          }
          return {
            status,
            meter: {
              value: verifiedNow ? 1.0 : ltState.testedProgress,
              zoneMin: 0.90,
              zoneMax: 1.00,
              color: verifiedNow
                ? 'linear-gradient(90deg, #fbbf24, #4ade80)'
                : 'linear-gradient(90deg, #3b82f6, #f59e0b)',
              label: `PATH ${getActiveTreePath().join('→')}`,
            },
            buttons: [
              {
                key: '1',
                label: `Method: ${METHODS[ltState.methodIdx].short}`,
                onClick: stepMethod,
              },
              {
                key: '2',
                label: `Subgoal: ${PIVOTS[ltState.pivotIdx].short}`,
                onClick: stepPivot,
              },
              {
                key: '3',
                label: `Axiom: ${AXIOMS[ltState.axiomIdx].short}`,
                onClick: stepAxiom,
              },
              {
                key: '4',
                label: 'Execute *2.85 Proof',
                active: !ltState.solved,
                onClick: executeProof,
              },
              {
                key: '5',
                label: myTrace ? '★ Read IPL-V Trace' : 'IPL-V Trace (Locked)',
                active: myTrace,
                onClick: openIplTrace,
              },
            ],
          };
        },
      },
      action: (sound, game) => executeProof(sound, game),
    });

    group.add(g);
  }

  /**
   * Floor 3 Room 332P South Glass Pavilion Landmark — Carnegie Tech Psychology Mirror
   * Tachistoscope, Gerbrands Revolving Memory Drum & Just–Carpenter Corneal Eye-Tracker.
   * Honors Walter Van Dyke Bingham's 1915 Applied Psychology lab, Feigenbaum & Simon's EPAM
   * nonsense-syllable drum experiments, and Marcel Just & Patricia Carpenter's eye-fixation studies.
   */
  _buildPsychologyTachistoscopeRig(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Wide oak experimental psychology bench + brass leg ferrules
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.06, 0.92), this.mats.oak);
    top.position.y = 0.78;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.13, 0.05), this.mats.mahogany);
    apron.position.set(0, 0.68, 0.40);
    g.add(top, apron);
    for (const sx of [-0.96, 0.96]) {
      for (const sz of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.75, 0.065), this.mats.oak);
        leg.position.set(sx, 0.375, sz);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.08, 0.078), this.mats.brass);
        foot.position.set(sx, 0.04, sz);
        g.add(leg, foot);
      }
    }

    // Engraved brass dedication plaque (+20 mm proud of front mahogany apron)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 112;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#221912';
    pCtx.fillRect(0, 0, 640, 112);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(4, 4, 632, 104);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 18px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('DODGE MIRROR TACHISTOSCOPE & EYE-FIXATION BENCH · 332P', 320, 38, 608);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 15px Georgia, serif';
    pCtx.fillText('Bingham (1915) · EPAM Memory Drum · Just & Carpenter Reading Lab (1980)', 320, 68, 608);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('DEPT. OF PSYCHOLOGY · 15-MS FOCAL SHUTTER & CORNEAL REFLECTION', 320, 95, 608);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.12),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.36, metalness: 0.44 })
    );
    plaque.position.set(0, 0.68, 0.445);
    g.add(plaque);

    // 2. Center: T-Shaped Dodge Two-Field Mirror Tachistoscope + Subject Brass Chin-Rest
    for (const cx of [-0.09, 0.09]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), this.mats.brass);
      post.position.set(cx, 1.02, 0.36);
      g.add(post);
    }
    const chinCup = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.08), this.mats.brass);
    chinCup.position.set(0, 0.98, 0.36);
    const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.020, 0.04), this.mats.copper);
    browBar.position.set(0, 1.21, 0.36);
    g.add(chinCup, browBar);

    // Central beam-splitter cube + 45-deg half-silvered glass mirror + orthogonal stimulus tunnels
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.30), this.mats.darkIron);
    hood.position.set(0, 1.12, 0.14);
    const splitterBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.30, 0.32), this.mats.glassTube);
    splitterBox.position.set(0, 1.13, -0.14);
    const halfMirror = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.010), this.mats.leydenGlass);
    halfMirror.position.set(0, 1.13, -0.14);
    halfMirror.rotation.y = Math.PI * 0.25;
    const rearArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.34), this.mats.mahogany);
    rearArm.position.set(0, 1.13, -0.44);
    const sideArm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.26), this.mats.mahogany);
    sideArm.position.set(-0.34, 1.13, -0.14);
    const flashLamp = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), this.mats.plasmaAmber);
    flashLamp.position.set(-0.56, 1.13, -0.14);
    const fixLamp = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), this.mats.plasmaCyan);
    fixLamp.position.set(0, 1.13, -0.63);
    g.add(hood, splitterBox, halfMirror, rearArm, sideArm, flashLamp, fixLamp);

    // 3. Left Wing (x = -0.78): Gerbrands Stepping Brass Memory Drum (Nonsense-Syllable Cylinder)
    const drumStand = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.30), this.mats.darkIron);
    drumStand.position.set(-0.78, 0.88, 0.08);
    const drumGroup = new THREE.Group();
    drumGroup.position.set(-0.78, 1.10, 0.08);
    const drumCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.26, 18), this.mats.parchment);
    drumCyl.rotation.z = Math.PI * 0.5;
    drumGroup.add(drumCyl);
    for (const dx of [-0.135, 0.135]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.018, 18), this.mats.brass);
      cap.rotation.z = Math.PI * 0.5;
      cap.position.x = dx;
      drumGroup.add(cap);
    }
    for (let r = 0; r < 8; r++) {
      const a = (r / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.008), this.mats.darkIron);
      tick.position.set(0, Math.sin(a) * 0.139, Math.cos(a) * 0.139);
      tick.rotation.x = -a;
      drumGroup.add(tick);
    }
    const drumShield = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.016), this.mats.brass);
    drumShield.position.set(-0.78, 1.10, 0.238);
    g.add(drumStand, drumGroup, drumShield);

    // 4. Right Wing (x = +0.66): Live Corneal-Reflection Mental-Rotation CRT,
    //    1976 Just–Carpenter Brass Rule Plate & Dodge Sector-Shutter Vernier Wheel
    const STIM_CARDS = [
      // Notice anti-decoy design: Card A (60° chiral mirror) & Card C (120° true isometric) BOTH have RT = 840 ms!
      { id: 'CARD A', theta: 60,  rtMs: 840, mirror: true,  drumAng: 0.00 },
      { id: 'CARD B', theta: 140, rtMs: 610, mirror: false, drumAng: Math.PI * 0.50 },
      { id: 'CARD C', theta: 120, rtMs: 840, mirror: false, drumAng: Math.PI * 1.00 },
      { id: 'CARD D', theta: 80,  rtMs: 910, mirror: true,  drumAng: Math.PI * 1.50 },
    ];
    const SHUTTER_GATES = [60, 80, 100, 160];

    const tState = {
      gameRef: null,
      cardIdx: 0,
      gateIdx: 3, // starts at 160 ms (multi-saccade smear!)
      seenCards: [true, false, false, false],
      solved: false,
      verdict: 'STEP DRUM [1], SET SHUTTER GATE [2], FLASH & CERTIFY [3]',
      verdictCol: '#fde68a',
    };

    const isPsychSlipUnlocked = (game) => Boolean(game?.hasDiscovery?.('tachisto_332p_chunking_slip'));

    // Turned-brass Dodge rotary sector-shutter wheel on front-left bench (x = -0.38, y = 0.86, z = 0.26)
    const shutterBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.028, 16), this.mats.darkIron);
    shutterBase.position.set(-0.38, 0.824, 0.26);
    const shutterWheel = new THREE.Group();
    shutterWheel.position.set(-0.38, 0.852, 0.26);
    const wheelDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.014, 24), this.mats.brass);
    const sectorBlade = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.018, 0.022), this.mats.copper);
    const wheelKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.028, 12), this.mats.darkIron);
    wheelKnob.position.y = 0.014;
    shutterWheel.add(wheelDisc, sectorBlade, wheelKnob);
    g.add(shutterBase, shutterWheel);

    const psychLight = new THREE.PointLight('#818cf8', 0.30, 7.5);
    psychLight.position.set(0, 1.55, 0.35);
    g.add(psychLight);

    // 1976 Just–Carpenter & Dodge Chronometric Protocol Plate on front-right bench easel
    const rCanv = document.createElement('canvas');
    rCanv.width = 480;
    rCanv.height = 240;
    const rCtx = rCanv.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#1d1610';
      rCtx.fillRect(0, 0, 480, 240);
      rCtx.strokeStyle = '#d4a64a';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(5, 5, 470, 230);
      rCtx.fillStyle = '#f8df95';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('1976 CMU MENTAL-ROTATION & SHUTTER PROTOCOL', 16, 28, 448);
      rCtx.strokeStyle = 'rgba(212, 166, 74, 0.35)';
      rCtx.beginPath(); rCtx.moveTo(16, 40); rCtx.lineTo(464, 40); rCtx.stroke();

      rCtx.fillStyle = '#fef3c7';
      rCtx.font = 'bold 13px "Courier New", monospace';
      rCtx.fillText('1. TRUE ISOMETRIC ROTATION LATENCY (SAME PAIR):', 16, 66, 448);
      rCtx.fillStyle = '#7dd3fc';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('   RT_iso = 420 ms + (3.5 ms/deg * theta)', 16, 90, 448);
      rCtx.fillStyle = '#cbd5e1';
      rCtx.font = '12px "Courier New", monospace';
      rCtx.fillText('   (Mirror chiral pairs add +210 ms; RT << RT_iso = guess)', 16, 112, 448);

      rCtx.fillStyle = '#fef3c7';
      rCtx.font = 'bold 13px "Courier New", monospace';
      rCtx.fillText('2. DODGE SINGLE-FIXATION SHUTTER GATE [2]:', 16, 146, 448);
      rCtx.fillStyle = '#fde68a';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('   tau_gate = 40 ms + (0.5 ms/deg * theta)', 16, 170, 448);
      rCtx.fillStyle = '#cbd5e1';
      rCtx.font = '12px "Courier New", monospace';
      rCtx.fillText('   (Locks crisp foveal afterimage prior to 150 ms saccade)', 16, 194, 448);
    }
    const rTex = new THREE.CanvasTexture(rCanv);
    rTex.colorSpace = THREE.SRGBColorSpace;
    const easelGrp = new THREE.Group();
    easelGrp.position.set(0.66, 0.875, 0.31);
    easelGrp.rotation.x = -0.58;
    const easelBack = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.24, 0.020), this.mats.brass);
    const easelFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.215),
      new THREE.MeshStandardMaterial({
        map: rTex,
        roughness: 0.42,
        metalness: 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    easelFace.position.z = 0.014;
    easelGrp.add(easelBack, easelFace);
    g.add(easelGrp);

    const eCanvas = document.createElement('canvas');
    eCanvas.width = 512;
    eCanvas.height = 288;
    const eyeTex = new THREE.CanvasTexture(eCanvas);
    eyeTex.colorSpace = THREE.SRGBColorSpace;

    // Helper to draw an isometric L-block stimulus figure rotated by angDeg (and optionally mirror-reflected)
    const drawLBlockStimulus = (ctx, cx, cy, angDeg, isMirrored, strokeHex) => {
      const pts = [
        [-22, -26], [-8, -26], [-8, 12], [22, 12], [22, 26], [-22, 26],
      ];
      const rad = (angDeg * Math.PI) / 180;
      const cosA = Math.cos(rad);
      const sinA = Math.sin(rad);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = strokeHex;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      pts.forEach(([px, py], idx) => {
        const mx = isMirrored ? -px : px;
        const rx = mx * cosA - py * sinA;
        const ry = mx * sinA + py * cosA;
        if (idx === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const drawTachistoScope = () => {
      const eCtx = eCanvas.getContext('2d');
      if (!eCtx) return;
      // Strict C09: physical 3D CRT reflects THIS traveler's personal discovery/solve state only!
      const verified = isPsychSlipUnlocked(tState.gameRef) || tState.solved;
      const card = STIM_CARDS[tState.cardIdx];
      const gateMs = SHUTTER_GATES[tState.gateIdx];

      eCtx.fillStyle = '#09111b';
      eCtx.fillRect(0, 0, 512, 288);
      eCtx.strokeStyle = verified ? '#818cf8' : '#c89e46';
      eCtx.lineWidth = 4;
      eCtx.strokeRect(4, 4, 504, 280);

      eCtx.fillStyle = '#a5b4fc';
      eCtx.font = 'bold 16px "Courier New", monospace';
      eCtx.fillText('JUST–CARPENTER CORNEAL TRACKER · 332P', 18, 30, 476);
      eCtx.strokeStyle = 'rgba(165, 180, 252, 0.25)';
      eCtx.beginPath(); eCtx.moveTo(18, 42); eCtx.lineTo(494, 42); eCtx.stroke();

      // Visual stimulus viewport on left half of CRT (x = 18..210, y = 52..176)
      eCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      eCtx.lineWidth = 1.5;
      eCtx.strokeRect(18, 54, 188, 122);
      drawLBlockStimulus(eCtx, 66, 114, 0, false, '#38bdf8');
      drawLBlockStimulus(eCtx, 154, 114, card.theta, card.mirror, '#fbbf24');
      // Corneal saccade comparison arc between standard & rotated block
      eCtx.strokeStyle = 'rgba(74, 222, 128, 0.65)';
      eCtx.lineWidth = 1.8;
      eCtx.beginPath();
      eCtx.moveTo(66, 94);
      eCtx.quadraticCurveTo(110, 62, 154, 94);
      eCtx.stroke();
      eCtx.fillStyle = '#94a3b8';
      eCtx.font = '11px "Courier New", monospace';
      eCtx.fillText('STD 0°', 44, 168, 56);
      eCtx.fillText(`TEST ${card.theta}°`, 124, 168, 72);

      // Raw physical chronoscope & shutter measurements on right half (ZERO SAME/MIRROR/CORRECT spoilers!)
      eCtx.fillStyle = '#e2e8f0';
      eCtx.font = 'bold 13.5px "Courier New", monospace';
      eCtx.fillText(`DRUM SLOT [1] : ${card.id}`, 222, 74, 272);
      eCtx.fillStyle = '#7dd3fc';
      eCtx.fillText(`DISPARITY     : theta = ${card.theta} deg`, 222, 104, 272);
      eCtx.fillStyle = '#fef08a';
      eCtx.fillText(`CHRONOSCOPE   : RT = ${card.rtMs} ms`, 222, 134, 272);
      eCtx.fillStyle = '#c4b5fd';
      eCtx.fillText(`SHUTTER [2]   : tau = ${gateMs} ms`, 222, 164, 272);

      eCtx.strokeStyle = 'rgba(165, 180, 252, 0.25)';
      eCtx.beginPath(); eCtx.moveTo(18, 192); eCtx.lineTo(494, 192); eCtx.stroke();

      eCtx.fillStyle = verified ? '#a5b4fc' : tState.verdictCol;
      eCtx.font = 'bold 12.5px "Courier New", monospace';
      eCtx.fillText(
        verified ? '★ ISOMETRIC 120° TRIAL CERTIFIED (RT=840 ms · GATE=100 ms)' : tState.verdict,
        18,
        218,
        476
      );

      eCtx.fillStyle = '#94a3b8';
      eCtx.font = 'italic 13px Georgia, serif';
      if (verified) {
        eCtx.fillText('1973 Chase–Simon & Just–Carpenter protocol slip ready [4].', 18, 254, 476);
      } else {
        eCtx.fillText('Check brass easel below screen for RT_iso & tau_gate laws.', 18, 254, 476);
      }
      eyeTex.needsUpdate = true;
    };
    drawTachistoScope();

    const eyeMat = new THREE.MeshStandardMaterial({
      map: eyeTex,
      emissive: '#ffffff',
      emissiveMap: eyeTex,
      emissiveIntensity: 0.54,
      roughness: 0.34,
    });
    const scopeBox = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.24), this.mats.darkIron);
    scopeBox.position.set(0.66, 1.05, 0.02);
    const scopeFace = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.32), eyeMat);
    scopeFace.position.set(0.66, 1.05, 0.158);
    g.add(scopeBox, scopeFace);

    const psychChunkingSlip = {
      id: 'tachisto_332p_perceptual_chunking_slip',
      from: 'W. G. Chase, H. A. Simon, M. A. Just & P. A. Carpenter · Psychology Pavilion 332P',
      to: 'Floor 3 Cognitive & Perceptual Watch Archive (Rooms 332P & 321)',
      date: '1973 / 1976 Calibration Protocol · Re-Logged Orbit 41,208',
      subject: 'PROTOCOL 332P-76 — Single-Fixation Chunking, Mental Rotation & Evacuation Tunnel Vision',
      salutation: 'Gerbrands Memory-Drum Calibration Slip Ejected Below Shutter:',
      body: [
        '1. CHRONOMETRIC SIGNATURE OF TRUE ROTATION: At theta = 120 deg, an authentic superposable isometric block pair requires RT_iso = 420 + (3.5 × 120) = 840 ms of continuous mental rotation, whereas a 60 deg mirror enantiomorph (Card A) reaches 840 ms only because parity rejection adds a +210 ms post-rotation check. Gating the Dodge half-silvered mirror at tau_gate = 100 ms locks the retinal image cleanly ahead of the 150 ms saccade threshold.',
        '2. WHY THE BRIDGE CREW MISREAD THE L4 SIGNAL (CHASE & SIMON, 1973): In a 100 ms tachistoscope flash, a chess master perceives an entire 24-piece middle-game as four familiar chunks, while a novice sees scattered wood. When Station B switched from its familiar 13-pulse confirmation beat to raw 1420.405 MHz acquisition combs at 03:32, fatigued watch officers outside SDS/Psychology experienced classic novice perceptual overload—reading a routine resynchronization query as hostile jamming.',
        '3. FLOOR 3 MARGIN NOTE: “Compare our 2 · 3 · 5 · 7 · 11 chunking cards against Newell & Simon’s Logic Theorist rack down the hall in 321—both apparatuses are testing the exact same prime-spaced tether vocabulary.”',
      ],
      signoff: '— DEPARTMENT OF PSYCHOLOGY · SOUTH GLASS PAVILION 332P —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [4] at the Mirror Tachistoscope.',
      sourceTitle: 'Unlatched from the Gerbrands drum tray after certifying Card C (120°, 840 ms) at 100 ms shutter gate (Floor 3 · Room 332P).',
    };

    let flashPulse = 0;
    let curDrum = STIM_CARDS[0].drumAng;
    let curShutterAng = tState.gateIdx * (Math.PI * 0.35);
    let prevIndigoVis = false;

    animators.push((t, dt) => {
      const fx = tState.gameRef?.collab?.getWorldEffect('tachisto_332p_indigo');
      const fxStr = fx?.active ? fx.strength : 0;
      const isIndigo = fxStr > 0.02;
      if (isIndigo !== prevIndigoVis) {
        prevIndigoVis = isIndigo;
        if (!isIndigo && tState.solved) {
          tState.solved = false;
        }
        drawTachistoScope();
      }
      psychLight.intensity = 0.30 + fxStr * 1.40;

      flashPulse = Math.max(0, flashPulse - dt * 2.4);
      const goalDrum = STIM_CARDS[tState.cardIdx].drumAng;
      curDrum += (goalDrum - curDrum) * Math.min(1, dt * 6.0);
      drumGroup.rotation.x = curDrum;

      const goalShut = tState.gateIdx * (Math.PI * 0.35);
      curShutterAng += (goalShut - curShutterAng) * Math.min(1, dt * 8.0);
      shutterWheel.rotation.y = curShutterAng;

      flashLamp.scale.setScalar(1.0 + flashPulse * 1.45);
      fixLamp.scale.setScalar(1.0 + 0.08 * Math.sin(t * 4.2));
    });

    const stepStimulusDrum = (sound, game) => {
      tState.gameRef = game || tState.gameRef;
      tState.cardIdx = (tState.cardIdx + 1) % STIM_CARDS.length;
      tState.seenCards[tState.cardIdx] = true;
      tState.solved = false;
      const card = STIM_CARDS[tState.cardIdx];
      tState.verdict = `${card.id} IN VIEWPORT: theta=${card.theta} deg · RT=${card.rtMs} ms`;
      tState.verdictCol = '#7dd3fc';
      drawTachistoScope();
      sound?.playClockTick?.();
      return `GERBRANDS MEMORY DRUM [1] (${card.id}): Stimulus angular disparity theta = ${card.theta} deg; Hipp chronoscope measured RT = ${card.rtMs} ms.`;
    };

    const cycleShutterGate = (sound, game) => {
      tState.gameRef = game || tState.gameRef;
      tState.gateIdx = (tState.gateIdx + 1) % SHUTTER_GATES.length;
      tState.solved = false;
      const gateMs = SHUTTER_GATES[tState.gateIdx];
      tState.verdict = `DODGE SHUTTER ARMED AT tau = ${gateMs} ms (PRESS [3] TO FLASH)`;
      tState.verdictCol = '#c4b5fd';
      drawTachistoScope();
      sound?.playClockTick?.();
      return `DODGE MIRROR SHUTTER [2]: Exposure gate armed at tau = ${gateMs} ms. Press [3] Flash & Certify to test foveal trial.`;
    };

    const flashAndCertify = (sound, game) => {
      tState.gameRef = game || tState.gameRef;
      flashPulse = 1.0;
      if (sound?.playTachistoscopeShutter) sound.playTachistoscopeShutter();
      else sound?.playClockTick?.();

      const card = STIM_CARDS[tState.cardIdx];
      const gateMs = SHUTTER_GATES[tState.gateIdx];
      const expectedRt = 420 + 3.5 * card.theta;
      const reqGate = 40 + 0.5 * card.theta;

      if (card.rtMs < expectedRt - 50) {
        tState.solved = false;
        tState.verdict = `ANTICIPATORY GUESS: RT=${card.rtMs} ms << ${expectedRt} ms AT ${card.theta} deg!`;
        tState.verdictCol = '#fb923c';
        drawTachistoScope();
        return `ANTICIPATORY MOTOR GUESS (${card.id}: theta = ${card.theta} deg, RT = ${card.rtMs} ms << ${expectedRt} ms required) — Subject pressed the telegraph key ${expectedRt - card.rtMs} ms before mental rotation could reach ${card.theta} deg! Step [1] Gerbrands Drum to find a valid isometric trial.`;
      }

      if (card.mirror || Math.abs(card.rtMs - expectedRt) > 25) {
        tState.solved = false;
        tState.verdict = `CHIRAL MIRROR PAIR: RT=${card.rtMs} ms != ${expectedRt} ms (+210 ms PARITY)!`;
        tState.verdictCol = '#f87171';
        drawTachistoScope();
        return `CHIRAL ENANTIOMORPH REJECTION (${card.id}: theta = ${card.theta} deg, RT = ${card.rtMs} ms vs. ${expectedRt} ms isometric) — Notice the +210 ms parity-rejection penalty and mirror-flipped block geometry! Step [1] Gerbrands Drum to find a superposable pair obeying RT_iso = 420 + 3.5 * theta.`;
      }

      if (Math.abs(gateMs - reqGate) > 1) {
        tState.solved = false;
        const why = gateMs > reqGate ? 'MULTI-SACCADE SMEAR (>FOVEAL WINDOW)' : 'UNDER-EXPOSED RETINAL AFTERIMAGE';
        tState.verdict = `SHUTTER MISMATCH (${gateMs} ms): ${why}!`;
        tState.verdictCol = '#fbbf24';
        drawTachistoScope();
        return `SHUTTER GATE MISMATCH (${card.id} IS VALID ISOMETRIC, BUT tau = ${gateMs} ms != tau_gate) — True 120 deg isometric trial found, but ${gateMs} ms caused ${gateMs > reqGate ? 'mid-flash saccadic smear' : 'sub-threshold mirror exposure'}! Compute tau_gate = 40 + (0.5 × ${card.theta}) ms from Rule 2.`;
      }

      // Solved! Card C (120 deg, RT = 840 ms) + Shutter Gate 100 ms
      tState.solved = true;
      tState.verdict = '★ ISOMETRIC 120° TRIAL CERTIFIED (RT=840 ms · GATE=100 ms)!';
      tState.verdictCol = '#a5b4fc';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('tachisto_332p_chunking_slip'));
      drawTachistoScope();
      sound?.playDiscoveryMotif?.() || sound?.playLiftBell?.();

      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('tachisto_332p_indigo', {
          preset: 'tachisto_indigo',
          level: 0.92,
          durSec: 420,
          mode: 1,
          floor: '3',
          room: '332P',
          label: 'Dodge Mirror Tachistoscope Lock (332P)',
          toast: `Psychology Pavilion 332P${who} locked a 100 ms foveal flash — twilight indigo & xenon-amber afterimage clarity settles across the halls…`,
          by: game.travelerName || '',
        });
      }
      return `DODGE TACHISTOSCOPE CERTIFIED (CARD C · theta = 120 deg · RT = 840 ms · tau = 100 ms) — Half-silvered xenon flash locks a crisp single-fixation afterimage, bathing all 8 decks in twilight indigo & warm xenon-amber clarity for 7 minutes AND${newlyUnlocked ? ' newly' : ''} ejecting the 1973 Chase–Simon / Just–Carpenter protocol slip [4]!`;
    };

    const openPsychSlip = (sound, game) => {
      tState.gameRef = game || tState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isPsychSlipUnlocked(game)) {
        return 'Gerbrands protocol tray is still latched — step [1] Drum to find the true isometric rotation trial (RT_iso = 420 + 3.5 * theta), set [2] Shutter Gate (tau_gate = 40 + 0.5 * theta), and flash [3]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(psychChunkingSlip);
      return 'Opened 1973/1976 CMU Perceptual Chunking & Mental-Rotation Protocol Slip.';
    };

    const inspectTachistoIntro = (sound, game) => {
      tState.gameRef = game || tState.gameRef;
      sound?.playClockTick?.();
      return 'DODGE MIRROR TACHISTOSCOPE & CORNEAL TRACKER (ROOM 332P · PSYCHOLOGY) — Step [1] Gerbrands Drum to inspect raw angular disparity theta and reaction time RT against the 1976 Just–Carpenter brass easel, arm [2] Single-Fixation Shutter Gate tau, and flash [3]!';
    };

    interactables.push({
      x,
      y: y + 1.15,
      z,
      radius: 2.8,
      inspectObj: g,
      label: 'Flash Tachistoscope & Log Saccade',
      customInspect: {
        kicker: 'CHRONOMETRIC ROTATION MINIGAME · PSYCHOLOGY PAVILION 332P',
        title: 'Dodge Two-Field Mirror Tachistoscope & Just–Carpenter Eye-Tracker',
        fyOffset: 1.00,
        pitch: -0.14,
        dist: 1.44,
        operateLabel: 'Flash & Certify Trial [Space]',
      },
      minigame: {
        id: 'tachisto_332p',
        fxId: 'tachisto_332p_indigo',
        getControls: (game) => {
          tState.gameRef = game || tState.gameRef;
          const fx = game?.collab?.getWorldEffect('tachisto_332p_indigo');
          const mySlip = isPsychSlipUnlocked(game);
          const verifiedNow = (fx?.active && mySlip) || tState.solved;
          const card = STIM_CARDS[tState.cardIdx];
          const gateMs = SHUTTER_GATES[tState.gateIdx];
          const seenCnt = tState.seenCards.filter(Boolean).length;

          // Strict C05: pre-execution meter tracks ONLY drum-slot survey count (max 0.68 before flash, never >= 0.90!)
          const meterVal = verifiedNow ? 1.0 : (0.20 + seenCnt * 0.12);
          const btns = [
            {
              label: `[1] Drum: ${card.id}`,
              active: false,
              onClick: (s, gm) => stepStimulusDrum(s, gm),
            },
            {
              label: `[2] Shutter: ${gateMs} ms`,
              active: false,
              onClick: (s, gm) => cycleShutterGate(s, gm),
            },
            {
              label: verifiedNow ? '[3] Trial Certified' : '[3] Flash & Certify',
              active: !verifiedNow,
              onClick: (s, gm) => flashAndCertify(s, gm),
            },
          ];
          if (mySlip) {
            btns.push({
              label: '[4] Read 1973 Slip',
              active: true,
              onClick: (s, gm) => openPsychSlip(s, gm),
            });
          }
          return {
            kicker: '1976 JUST–CARPENTER MENTAL ROTATION & DODGE SHUTTER BENCH',
            status: verifiedNow
              ? `120° ISOMETRIC TRIAL CERTIFIED${fx?.by ? ` (by ${fx.by})` : ''} — RT = 840 ms, Foveal Gate = 100 ms`
              : `${card.id}: theta=${card.theta} deg, RT=${card.rtMs} ms · Armed Shutter tau=${gateMs} ms (${seenCnt}/4 cards surveyed)`,
            hint: '1: Step Gerbrands Drum · 2: Set Shutter Gate · 3 / Space: Flash & Certify' + (mySlip ? ' · 4: Read Slip' : ''),
            meter: {
              label: 'Foveal Lock',
              value: meterVal,
              minTarget: 0.90,
              maxTarget: 1.0,
              text: verifiedNow ? '100 ms LOCK' : `${seenCnt}/4 CARDS`,
              good: verifiedNow,
            },
            buttons: btns,
          };
        },
      },
      action: (sound, game) =>
        game?.inspectState?.active ? flashAndCertify(sound, game) : inspectTachistoIntro(sound, game),
    });

    group.add(g);
  }

  /**
   * Mezzanine Level B.5 Room B50 Landmark — Baker–Porter Station 3-Axis Cardan-Gimballed
   * Attitude Gyrostat & 2.65° Hornbostel Longitudinal Grade Stabilizer.
   * Holds the detached 1914 masonry campus steady along Saturn's L4 ecliptic plane.
   */
  _buildStationAttitudeGyrostat(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Octagonal bolted cast-iron floor ring + 4 arched trunnion piers
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.16, 8), this.mats.darkIron);
    baseRing.position.y = 0.08;
    const brassCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.88, 0.06, 16), this.mats.brass);
    brassCollar.position.y = 0.19;
    g.add(baseRing, brassCollar);

    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2 + Math.PI * 0.25;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.24, 10), this.mats.darkIron);
      post.position.set(Math.cos(ang) * 0.78, 0.78, Math.sin(ang) * 0.78);
      g.add(post);
    }
    const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.036, 10, 28), this.mats.darkIron);
    eqRing.rotation.x = Math.PI * 0.5;
    eqRing.position.y = 1.38;
    g.add(eqRing);

    // 2. Nested 3-Axis Brass & Copper Cardan Gimbals + High-RPM Bronze Flywheel Rotor
    const outerGimbal = new THREE.Group();
    outerGimbal.position.y = 1.38;
    g.add(outerGimbal);
    const outerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.026, 10, 28), this.mats.brass);
    outerGimbal.add(outerTorus);

    const innerGimbal = new THREE.Group();
    outerGimbal.add(innerGimbal);
    const innerTorus = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 10, 24), this.mats.copper);
    innerTorus.rotation.y = Math.PI * 0.5;
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.94, 10), this.mats.mercury);
    innerGimbal.add(innerTorus, axle);

    const rotorGroup = new THREE.Group();
    innerGimbal.add(rotorGroup);
    const flywheel = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 24), this.mats.brass);
    const eqGlow = new THREE.Mesh(new THREE.TorusGeometry(0.348, 0.012, 8, 24), this.mats.plasmaCyan);
    eqGlow.rotation.x = Math.PI * 0.5;
    rotorGroup.add(flywheel, eqGlow);
    for (let s = 0; s < 6; s++) {
      const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), this.mats.copper);
      const a = (s / 6) * Math.PI * 2;
      bolt.position.set(Math.cos(a) * 0.24, 0.082, Math.sin(a) * 0.24);
      rotorGroup.add(bolt);
    }

    // 3. Front Clinometer Console Pedestal (+Z) with live CanvasTexture Bullseye Readout (+18 mm proud)
    const consolePost = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.92, 0.26), this.mats.darkIron);
    consolePost.position.set(0, 0.46, 0.96);
    g.add(consolePost);

    const statusLamp = new THREE.PointLight('#4ade80', 0.45, 3.6);
    statusLamp.position.set(0, 1.35, 0.25);
    g.add(statusLamp);

    const cCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : { width: 512, height: 256 };
    cCanvas.width = 512;
    cCanvas.height = 256;
    const cCtx = typeof cCanvas.getContext === 'function' ? cCanvas.getContext('2d') : null;

    const cTex = new THREE.CanvasTexture(cCanvas);
    cTex.colorSpace = THREE.SRGBColorSpace;
    const cMat = new THREE.MeshStandardMaterial({
      map: cTex,
      emissive: '#ffffff',
      emissiveMap: cTex,
      emissiveIntensity: 0.56,
      roughness: 0.32,
    });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.25), cMat);
    screen.position.set(0, 0.72, 1.108);
    g.add(screen);

    const gState = {
      pitchTap: 1,
      rollTap: 6,
      targetPitch: 4,
      targetRoll: 3,
      boost: 0,
      gameRef: null,
    };

    const calcTrim = () => {
      const dp = gState.pitchTap - gState.targetPitch;
      const dr = gState.rollTap - gState.targetRoll;
      const errSteps = Math.hypot(dp, dr);
      const driftDeg = +(errSteps * 0.095).toFixed(3);
      const align = Math.max(0.05, Math.min(1.0, 1 - errSteps / 5.5));
      return { dp, dr, driftDeg, align, ready: driftDeg <= 0.12 };
    };

    const renderClinometer = (lockedActive = false) => {
      if (!cCtx) return;
      const { dp, dr, driftDeg, ready } = calcTrim();
      cCtx.fillStyle = '#091418';
      cCtx.fillRect(0, 0, 512, 256);
      cCtx.strokeStyle = lockedActive ? '#4ade80' : '#d4a64a';
      cCtx.lineWidth = 5;
      cCtx.strokeRect(4, 4, 504, 248);

      cCtx.fillStyle = '#f5d98e';
      cCtx.font = 'bold 17px Georgia, serif';
      cCtx.textAlign = 'left';
      cCtx.fillText('SPERRY TWIN-GIMBAL HULL GYROSTAT · B50', 22, 34, 468);

      cCtx.fillStyle = (ready || lockedActive) ? '#4ade80' : '#fbbf24';
      cCtx.font = 'bold 15px "Courier New", monospace';
      const rpm = lockedActive ? '18,000' : (ready ? '16,200' : '14,400');
      cCtx.fillText(`ROTOR: ${rpm} RPM · ${lockedActive ? 'DATUM CAGED' : (ready ? 'IN DATUM WINDOW' : 'PRECESSION DRIFT')}`, 22, 68, 468);

      cCtx.fillStyle = '#67e8f9';
      cCtx.font = 'bold 13.5px "Courier New", monospace';
      cCtx.fillText(`PITCH TRIM: [${gState.pitchTap}/7] · ROLL TRIM: [${gState.rollTap}/7]`, 22, 102, 332);
      cCtx.fillText(`ANGULAR DRIFT: ${driftDeg.toFixed(2)}° (TARGET <= 0.12°)`, 22, 132, 332);

      cCtx.fillStyle = '#fde68a';
      cCtx.font = 'italic 13px Georgia, serif';
      cCtx.fillText('“Keeps the spilled chalk on the ledges and the', 22, 188, 332);
      cCtx.fillText('tea level in the Floor 1 samovar.” — Watch Log', 22, 212, 332);

      // Spirit-level bullseye reticle on right
      const bx = 424, by = 148, br = 58;
      cCtx.strokeStyle = 'rgba(103, 232, 249, 0.45)';
      cCtx.lineWidth = 2;
      cCtx.beginPath(); cCtx.arc(bx, by, br, 0, Math.PI * 2); cCtx.stroke();
      cCtx.beginPath(); cCtx.arc(bx, by, 16, 0, Math.PI * 2); cCtx.stroke();
      cCtx.beginPath(); cCtx.moveTo(bx - br, by); cCtx.lineTo(bx + br, by); cCtx.stroke();
      cCtx.beginPath(); cCtx.moveTo(bx, by - br); cCtx.lineTo(bx, by + br); cCtx.stroke();

      const dotX = bx + Math.max(-46, Math.min(46, dr * 11));
      const dotY = by + Math.max(-46, Math.min(46, -dp * 11));
      cCtx.fillStyle = (ready || lockedActive) ? '#4ade80' : '#f87171';
      cCtx.beginPath(); cCtx.arc(dotX, dotY, 8, 0, Math.PI * 2); cCtx.fill();

      cTex.needsUpdate = true;
    };
    renderClinometer(false);

    const stepPitch = (sound) => {
      gState.pitchTap = (gState.pitchTap + 1) % 8;
      gState.boost = Math.max(gState.boost, 0.8);
      sound?.playClockTick?.();
      renderClinometer(false);
      const { driftDeg } = calcTrim();
      return `Adjusted Cardan Pitch Counterweight to tap ${gState.pitchTap}/7 — hull angular drift now ${driftDeg.toFixed(2)}°.`;
    };

    const stepRoll = (sound) => {
      gState.rollTap = (gState.rollTap + 1) % 8;
      gState.boost = Math.max(gState.boost, 0.8);
      sound?.playClockTick?.();
      renderClinometer(false);
      const { driftDeg } = calcTrim();
      return `Adjusted Roll Gimbal Vernier to tap ${gState.rollTap}/7 — hull angular drift now ${driftDeg.toFixed(2)}°.`;
    };

    const induceShear = (sound) => {
      gState.targetPitch = (gState.targetPitch + 3) % 8;
      gState.targetRoll = (gState.targetRoll + 5) % 8;
      if (gState.pitchTap === gState.targetPitch && gState.rollTap === gState.targetRoll) {
        gState.targetPitch = (gState.targetPitch + 2) % 8;
      }
      gState.boost = 1.2;
      sound?.playSteamHiss?.(0.08);
      renderClinometer(false);
      return 'Simulated B-ring micro-meteoroid shear impulse — re-null Pitch [1] and Roll [2] into the bullseye!';
    };

    const cageGyrostat = (sound, game) => {
      const gm = game || gState.gameRef;
      const { driftDeg, ready } = calcTrim();
      sound?.playLeverClunk?.();
      if (sound?.playGyrostatSpinUp) sound.playGyrostatSpinUp();
      gState.boost = 2.2;
      if (!ready) {
        renderClinometer(false);
        return `PRECESSION UNBALANCED (${driftDeg.toFixed(2)}° drift > 0.12° limit) — Adjust [1] Pitch Counterweight and [2] Roll Vernier until the spirit bubble centers in the bullseye before caging!`;
      }
      renderClinometer(true);
      if (gm?.collab?.triggerWorldEffect) {
        const by = gm.playerName ? String(gm.playerName).trim() : '';
        const who = by ? ` (${by})` : '';
        gm.collab.triggerWorldEffect('gyrostat_trim_steady', {
          preset: 'trim_steady',
          level: 1.0,
          durSec: 390,
          mode: 'locked',
          floor: 'B.5',
          room: 'B50',
          label: 'Sperry Gyrostat Datum Lock',
          toast: `Mezzanine B50 Sperry Gyrostat${who} caged to Hornbostel datum — steady emerald trim settles across all 8 decks…`,
          by,
        });
      }
      return `HORNBOSTEL DATUM CAGED (${driftDeg.toFixed(2)}° drift · 18,000 RPM) — Nested bronze Cardan gimbals lock Baker–Porter Station’s 1914 corridor grade steady against Saturn’s B-ring shear for 6.5 minutes!`;
    };

    animators.push((t, dt) => {
      gState.boost = Math.max(0, gState.boost - dt * 0.65);
      const fxActive = Boolean(this.collabStore?.getWorldEffect?.('gyrostat_trim_steady')?.active);
      const { dp, dr, ready } = calcTrim();
      const spin = (fxActive ? 22.0 : (ready ? 15.0 : 9.5)) + gState.boost * 12.0;
      rotorGroup.rotation.y += dt * spin;
      const wobble = fxActive ? 0.025 : (ready ? 0.06 : 0.16);
      outerGimbal.rotation.x = dp * 0.075 + wobble * Math.sin(t * 0.95);
      outerGimbal.rotation.y = (fxActive ? 0.05 : 0.22) * Math.cos(t * 0.55);
      innerGimbal.rotation.z = dr * 0.075 + wobble * Math.cos(t * 1.15);
      statusLamp.intensity = fxActive ? (0.95 + 0.20 * Math.sin(t * 4.5)) : (ready ? 0.65 : 0.35);
      statusLamp.color.set(fxActive || ready ? '#4ade80' : '#f59e0b');
    });

    interactables.push({
      x,
      y: y + 1.25,
      z,
      radius: 2.9,
      inspectObj: g,
      label: 'Cage & Trim Station Attitude Gyrostat',
      customInspect: {
        kicker: 'HULL ATTITUDE MINIGAME · MEZZANINE B50',
        title: 'Sperry Twin-Gimbal Station Attitude Gyrostat',
        operateLabel: 'Cage Hornbostel Datum [Space]',
      },
      minigame: {
        id: 'gyrostat_b50',
        fxId: 'gyrostat_trim_steady',
        getControls: (game) => {
          gState.gameRef = game || gState.gameRef;
          const fx = game?.collab?.getWorldEffect?.('gyrostat_trim_steady');
          const { driftDeg, align, ready } = calcTrim();
          let status = `Pitch [${gState.pitchTap}/7] · Roll [${gState.rollTap}/7] · Drift ${driftDeg.toFixed(2)}°`;
          if (fx?.active) {
            status = `HORNBOSTEL DATUM CAGED (${fx.remainSec}s) · Tidal precession nulled across all 8 decks`;
          } else if (ready) {
            status += ' · ★ BULLSEYE CENTERED! Press [3] Cage Hornbostel Datum!';
          } else {
            status += ' · Null drift <= 0.12°';
          }
          return {
            status,
            meter: {
              value: align,
              zoneMin: 0.86,
              zoneMax: 1.00,
              color: ready
                ? 'linear-gradient(90deg, #34d399, #fde047)'
                : 'linear-gradient(90deg, #dc2626, #f59e0b)',
              label: `Drift ${driftDeg.toFixed(2)}°`,
            },
            buttons: [
              { key: '1', label: `Pitch Weight: ${gState.pitchTap}/7`, onClick: stepPitch },
              { key: '2', label: `Roll Vernier: ${gState.rollTap}/7`, onClick: stepRoll },
              { key: '3', label: 'Cage Datum Lock', active: ready, onClick: cageGyrostat },
              { key: '4', label: 'Induce Tidal Shear', onClick: induceShear },
            ],
          };
        },
      },
      action: (sound, game) => cageGyrostat(sound, game),
    });

    group.add(g);
  }

  /**
   * Mezzanine Level B.5 Room B48 Landmark — Chief Hull-Trim Engineer's Watch Desk,
   * 3-Deck Brass Pneumatic Speaking-Tube Manifold & U-Tube Mercury Slope Clinometer.
   */
  _buildChiefEngineerTrimDesk(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.055, 0.76), this.mats.mahogany);
    top.position.y = 0.76;
    const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.72, 0.68), this.mats.oak);
    pedL.position.set(-0.52, 0.36, 0);
    const pedR = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.72, 0.68), this.mats.oak);
    pedR.position.set(0.52, 0.36, 0);
    g.add(top, pedL, pedR);

    // 3-Horn Brass Ship's Pneumatic Speaking-Tube Manifold (Bridge 434 / Boiler C1 / Rotunda 219)
    const manifoldBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 14), this.mats.brass);
    manifoldBase.position.set(-0.42, 0.808, -0.14);
    g.add(manifoldBase);
    const horns = [];
    for (let h = 0; h < 3; h++) {
      const hx = -0.54 + h * 0.12;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34 + h * 0.05, 8), this.mats.copper);
      stem.position.set(hx, 0.98 + h * 0.025, -0.14);
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 12, 1, true), this.mats.brassDouble);
      bell.position.set(hx, 1.16 + h * 0.05, -0.09);
      bell.rotation.x = Math.PI * 0.65;
      g.add(stem, bell);
      horns.push(bell);
    }

    // Twin-Column Glass & Mercury Hornbostel 2.65° Slope Clinometer (equalizes live when all 4 departmental relays lock!)
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.03), this.mats.mahogany);
    board.position.set(0.44, 1.02, -0.18);
    g.add(board);
    // Brass 2.65° L4 datum crossbar (+18 mm proud of clinometer backing board)
    const datumBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.012, 0.012), this.mats.brass);
    datumBar.position.set(0.44, 1.08, -0.156);
    const datumJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
    const datumJewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), datumJewelMat);
    datumJewel.position.set(0.44, 1.15, -0.154);
    g.add(datumBar, datumJewel);

    const hgColumns = [];
    for (const [cx, initH] of [[0.37, 0.19], [0.51, 0.27]]) {
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 10), this.mats.glassTube);
      glass.position.set(cx, 1.02, -0.142);
      const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.0, 8), this.mats.mercury);
      hg.scale.y = initH;
      hg.position.set(cx, 0.85 + initH * 0.5, -0.142);
      g.add(glass, hg);
      hgColumns.push({ mesh: hg, baseH: initH });
    }

    // Open Chief Watch-Engineer's Ledger (+24 mm above desktop, with legible 2-page 03:51 handwritten spread)
    const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.31), this.mats.parchment);
    ledger.position.set(0.0, 0.804, 0.08);
    ledger.rotation.y = 0.08;
    g.add(ledger);

    const lCanv = document.createElement('canvas');
    lCanv.width = 512;
    lCanv.height = 320;
    const lCtx = lCanv.getContext('2d');
    if (lCtx) {
      lCtx.fillStyle = '#f3e8cf';
      lCtx.fillRect(0, 0, 512, 320);
      lCtx.strokeStyle = '#78350f';
      lCtx.lineWidth = 3;
      lCtx.strokeRect(4, 4, 504, 312);
      lCtx.beginPath(); lCtx.moveTo(256, 8); lCtx.lineTo(256, 312); lCtx.stroke();

      lCtx.fillStyle = '#7c2d12';
      lCtx.font = 'bold 13px "Courier New", monospace';
      lCtx.fillText('WATCH FOLIO · ROOM B48', 18, 30, 220);
      lCtx.fillText('03:51 CLINOMETER LOG', 272, 30, 220);

      lCtx.fillStyle = '#1e293b';
      lCtx.font = '13px Georgia, serif';
      lCtx.fillText('03:30 Quarterly maintenance:', 18, 64, 222);
      lCtx.fillText('• A4 (Level A) & D5 (Fl. 2)', 18, 90, 222);
      lCtx.fillText('  forks unlatched for polish.', 18, 114, 222);
      lCtx.fillText('03:32 Outbound 2·3·5·7·11', 18, 146, 222);
      lCtx.fillText('  comb dropped; Station B', 18, 170, 222);
      lCtx.fillText('  13-pulse reply went dark.', 18, 194, 222);
      lCtx.fillText('03:49 Bridge misread loss of', 18, 226, 222);
      lCtx.fillText('  13-reply as tether break!', 18, 250, 222);

      lCtx.fillText('2.65° Baker grade aims', 272, 64, 222);
      lCtx.fillText('219 -> B50 -> 161D straight', 272, 90, 222);
      lCtx.fillText('at Station B (L4 +60.00°).', 272, 114, 222);
      lCtx.fillText('If all 4 forks (D4·F#4·A4·D5)', 272, 150, 222);
      lCtx.fillText('are struck back in phase,', 272, 174, 222);
      lCtx.fillText('both Hg columns should', 272, 198, 222);
      lCtx.fillText('level on 2.65° & restore 13.', 272, 222, 222);
      lCtx.fillStyle = '#475569';
      lCtx.font = 'italic 12px Georgia, serif';
      lCtx.fillText('— M. K. Scaife-VII, B48', 272, 278, 222);
    }
    const lTex = new THREE.CanvasTexture(lCanv);
    lTex.colorSpace = THREE.SRGBColorSpace;
    const ledgerPages = new THREE.Mesh(
      new THREE.PlaneGeometry(0.43, 0.28),
      new THREE.MeshStandardMaterial({
        map: lTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    ledgerPages.rotation.x = -Math.PI * 0.5;
    ledgerPages.rotation.z = -0.08;
    ledgerPages.position.set(0.0, 0.822, 0.08);
    g.add(ledgerPages);

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    let whistlePulse = 0;
    let callIdx = 0;
    animators.push((t, dt) => {
      whistlePulse = Math.max(0, whistlePulse - dt * 1.6);
      for (let i = 0; i < horns.length; i++) {
        const s = i === callIdx % 3 ? 1.0 + whistlePulse * 0.24 * Math.sin(t * 28.0) : 1.0;
        horns[i].scale.setScalar(s);
      }
      const activeSet = this.setpieces?.activeRelayIds;
      const allFour = RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
      datumJewelMat.color.set(allFour ? '#34d399' : '#d97706');
      for (const col of hgColumns) {
        const goalH = allFour ? 0.23 : col.baseH;
        const curH = col.mesh.scale.y + (goalH - col.mesh.scale.y) * Math.min(1, dt * 4.5);
        col.mesh.scale.y = curH;
        col.mesh.position.y = 0.85 + curH * 0.5;
      }
    });

    interactables.push({
      x,
      y: y + 1.02,
      z,
      radius: 2.5,
      inspectObj: g,
      label: 'Blow Pneumatic Speaking-Tube Whistle',
      action: (sound, game) => {
        const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
        let lockedCount = 0;
        for (const id of RELAY_IDS) {
          if (activeSet?.has?.(id)) lockedCount++;
        }
        const allFour = lockedCount === 4;
        const idx = callIdx % 3;
        callIdx++;
        whistlePulse = 1.0;
        if (sound.playSpeakingTubeWhistle) sound.playSpeakingTubeWhistle();
        else sound.playClockTick();

        if (!allFour) {
          const unalignedReplies = [
            `SPEAKING TUBE #1 (TO ATTIC PAVILION 434) — Brass whistle pops; cold air whispers down four decks: “Target 5 clamped on Saturn L4 (+60.00°); Station B silhouette remains dark (${lockedCount}/4 relays active).”`,
            'SPEAKING TUBE #2 (TO SUB-BASEMENT C1 / C4) — Deep reverberation from 4.4 m below: the rhythmic 1.2 Hz throb of the STA. 3+80 N steam-tunnel bulkhead and Pier C-1 seismograph drum.',
            `SPEAKING TUBE #3 (TO SUITE 219 ROTUNDA) — Partial harmonic hum (${lockedCount}/4 departmental relays) drifts down the copper riser; on the B48 clinometer, the twin mercury columns still sag unequal off the 2.65° datum.`,
          ];
          return unalignedReplies[idx];
        }

        const fresh = Boolean(game?.recordDiscovery?.('b48_clinometer_equalized'));
        const alignedReplies = [
          `SPEAKING TUBE #1 (FROM ATTIC PAVILION 434 · 4/4 LOCK)${fresh ? ' [Discovery Logged]' : ''} — Clear metallic click ticks down four decks in steady groups of thirteen (••••• · ••••• · •••): Station B’s cupola shutter answering Baker–Porter along the 2.65° L4 sightline!`,
          `SPEAKING TUBE #2 (FROM SUB-BASEMENT C1 / C4 · 4/4 LOCK)${fresh ? ' [Discovery Logged]' : ''} — Quiet steady resonance from the STA. 3+80 N bulkhead below; zero differential shear across the foundation pier.`,
          `SPEAKING TUBE #3 (FROM SUITE 219 ROTUNDA · 4/4 LOCK)${fresh ? ' [Discovery Logged]' : ''} — Full D-major four-relay chord (D4 · F#4 · A4 · D5) sings through the copper horn; across the desk, both mercury columns stand dead equal on Hornbostel’s 2.65° L4 chord mark!`,
        ];
        return alignedReplies[idx];
      },
    });

    group.add(g);
  }

  /**
   * Mezzanine B.5 Room B48 East Wall — 1914 Henry Hornbostel Cyanotype Elevation Plate
   * ("DRAWING NO. 14-B · TWIN-ANCHOR 2.65° INCLINED-CHORD INTERFEROMETER") + Chief Watch-Engineer's Folio.
   */
  _buildHornbostelInclinedAxisBlueprint(x, y, z, yaw, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Mahogany & brass architectural blueprint frame (+30 mm proud of east wall x = -98.125)
    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.94, 0.032), this.mats.mahogany);
    backing.position.y = 1.54;
    const brassBorder = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.98, 0.022), this.mats.brass);
    brassBorder.position.set(0, 1.54, -0.006);
    g.add(brassBorder, backing);

    const bCanv = document.createElement('canvas');
    bCanv.width = 768;
    bCanv.height = 448;
    const ctx = bCanv.getContext('2d');
    if (ctx) {
      // Classic 1914 Prussian-blue cyanotype field & white drafting border
      ctx.fillStyle = '#0b2c4d';
      ctx.fillRect(0, 0, 768, 448);
      ctx.strokeStyle = '#e2f1ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(14, 14, 740, 420);
      ctx.lineWidth = 1;
      ctx.strokeRect(22, 22, 724, 404);

      // Fine cyanotype drafting grid
      ctx.strokeStyle = 'rgba(226, 241, 255, 0.12)';
      for (let gx = 64; gx < 740; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, 24); ctx.lineTo(gx, 424); ctx.stroke();
      }
      for (let gy = 64; gy < 420; gy += 48) {
        ctx.beginPath(); ctx.moveTo(24, gy); ctx.lineTo(744, gy); ctx.stroke();
      }

      // Title block
      ctx.fillStyle = '#f0f9ff';
      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.fillText('H. HORNBOSTEL, ARCH. (1914) · DWG NO. 14-B: 2.65° INCLINED-CHORD AXIS', 36, 48, 696);
      ctx.fillStyle = '#bae6fd';
      ctx.font = '13px "Courier New", monospace';
      ctx.fillText('STATION A (BAKER–PORTER 1.00 M₀)  ⇄  STATION B (HAMERSCHLAG REFLECTOR 0.31 M₀ @ L4)', 36, 70, 696);

      // Horizontal 0.00° reference datum (misses L4!)
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(56, 278); ctx.lineTo(698, 278); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.font = '11.5px "Courier New", monospace';
      ctx.fillText('0.00° LEVEL DATUM (MISSES L4 INTO E-RING SCATTER)', 308, 296, 368);

      // Baker-Porter Hall inclined +2.65° masonry ramp (x = 64..420, rising from y=274 to y=214)
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(64, 274);
      ctx.lineTo(420, 214);
      ctx.stroke();
      // Building roof & sub-basement C-1 / C-4 footing profile
      ctx.strokeRect(64, 188, 76, 86); // West Rotunda 219
      ctx.strokeRect(140, 182, 168, 72); // Porter/Baker Spine + B50/B48
      ctx.strokeRect(308, 162, 112, 62); // East Dietrich Wing 161D

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11.5px "Courier New", monospace';
      ctx.fillText('SUITE 219', 70, 208, 66);
      ctx.fillText('B50 / B48 (+2.65°)', 162, 208, 128);
      ctx.fillText('BH 161D GLASS', 316, 184, 98);
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('C-4 SHEAR (380 FT)', 152, 322, 142);

      // Collimated +2.65° standing-wave sightline continuing from BH 161D (420, 214) straight into Station B cupola (646, 176)!
      ctx.save();
      ctx.setLineDash([8, 4]);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(86, 270); ctx.lineTo(632, 178); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('+2.65° COLLIMATED CHORD -> L4 (+60.00°)', 428, 162, 266);

      // Station B at far right (x = 632..704): Octagonal 1912 Hamerschlag brick drum & louvered cupola!
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(638, 248);
      ctx.lineTo(638, 196);
      ctx.lineTo(650, 178);
      ctx.lineTo(658, 156);
      ctx.lineTo(682, 156);
      ctx.lineTo(690, 178);
      ctx.lineTo(702, 196);
      ctx.lineTo(702, 248);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11.5px "Courier New", monospace';
      ctx.fillText('STATION B (0.31 M₀)', 600, 268, 134);
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('COUNTER-REFLECTOR', 600, 285, 134);

      // Lower-left Acoustic Relay Handshake Box
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(36, 344, 384, 66);
      ctx.fillStyle = '#f0f9ff';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText('TETHER HANDSHAKE (D4 · F#4 · A4 · D5 LOCKED):', 48, 366, 360);
      ctx.fillStyle = '#fef08a';
      ctx.fillText('OUTBOUND: 2 · 3 · 5 · 7 · 11   ⇄   REPLY: 13', 48, 392, 360);

      // Lower-right Red Evacuation Watch Stamp (03:49)
      ctx.save();
      ctx.translate(582, 376);
      ctx.rotate(-0.05);
      ctx.strokeStyle = '#fca5a5';
      ctx.fillStyle = 'rgba(153, 27, 27, 0.34)';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-144, -28, 288, 56);
      ctx.strokeRect(-144, -28, 288, 56);
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 12.5px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('03:49 WATCH STAMP: NO “13” REPLY', 0, -4, 270);
      ctx.fillText('TETHER LOST? — EVACUATE TO MIAMI', 0, 16, 270);
      ctx.restore();
    }
    const bTex = new THREE.CanvasTexture(bCanv);
    bTex.colorSpace = THREE.SRGBColorSpace;
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.48, 0.86),
      new THREE.MeshStandardMaterial({
        map: bTex,
        emissive: '#dbeafe',
        emissiveMap: bTex,
        emissiveIntensity: 0.28,
        roughness: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    plate.position.set(0, 1.54, 0.022);
    g.add(plate);

    const sconce = new THREE.PointLight('#ffdca8', 0.52, 5.2);
    sconce.position.set(0, 2.16, 0.42);
    g.add(sconce);

    const b48WatchEngineerFolio = {
      id: 'b48_watch_engineer_inclined_chord_folio',
      from: 'Chief Watch-Engineer M. K. Scaife-VII · Trim Office B48 (Mezzanine B.5)',
      to: 'Hull Attitude & Tether Watch Log (Open Desk Spread)',
      date: 'Orbit 41,208 · 03:51 Station Time (Nine Minutes Before Severance)',
      subject: 'DRAWING 14-B & THE 03:32 FALSE ALARM — Why Station B Went Silent',
      salutation: 'Entry Written Beside the U-Tube Mercury Clinometer in Room B48:',
      body: [
        '1. WHY BAKER HALL SLOPES 2.65°: Hornbostel’s 1914 inclined corridor grade is not merely an Oakland hillside relic. Tilting the Suite 219 -> B50 -> BH 161D masonry spine by +2.65° aims our East–West standing-wave optical bench clear of E-ring scatter directly onto Station B—the 1912 Hamerschlag cupola drum (0.31 M₀) winched off the north steam-tunnel cliff four seconds behind us to anchor our L4 Trojan counter-phase tether.',
        '2. WHAT ACTUALLY HAPPENED AT 03:32: Check the maintenance docket on my left page—at 03:30, two junior technicians unlatched the Level A Engineering (A4) and Floor 2 Archive (D5) tuning-fork relays for quarterly polishing. Dropping below four active relays cut our outbound 2 · 3 · 5 · 7 · 11 standing-wave comb, so Station B stopped returning its 13-pulse cupola confirmation and switched to passive 1420.405 MHz acquisition pings.',
        '3. TESTABLE PREDICTION: Bridge wardens saw “NO 13-PULSE REPLY” alongside 1420.405 MHz hull resonance, assumed the Trojan tether had sheared, and ordered Directive 219-Omega evacuation. Tug #3 will not wait for me to run four decks—but if anyone ever strikes all four departmental forks (D4 · F#4 · A4 · D5) back into phase, both mercury columns on this desk should level onto the 2.65° mark and Station B’s 13-pulse reply should return immediately in Attic 434.',
      ],
      signoff: '— M. K. SCAIFE-VII, CHIEF WATCH-ENGINEER (ROOM B48, DEPARTING FOR EAST PAVILION) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Recorded in Chief Watch-Engineer M. K. Scaife-VII’s open desk folio beside Hornbostel Blueprint 14-B (Mezzanine B.5 · Room B48).',
    };

    interactables.push({
      x,
      y: y + 1.54,
      z,
      radius: 2.6,
      isB48Blueprint: true,
      inspectObj: g,
      label: 'Inspect Hornbostel 2.65° Inclined-Axis Blueprint (B48)',
      customInspect: {
        kicker: 'CYANOTYPE ELEVATION 14-B · TRIM OFFICE B48',
        title: 'Hornbostel 2.65° Inclined-Chord & Station B Tether Blueprint (1914)',
        fyOffset: 1.54,
        pitch: -0.02,
        dist: 1.18,
        operateLabel: 'Read Watch-Engineer Folio [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('b48_hornbostel_blueprint'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON 1914 CYANOTYPE (DRAWING NO. 14-B)${fresh ? ' [Discovery Logged]' : ''} — White drafting lines trace Baker–Porter’s +2.65° sloped corridor rising from Suite 219 through B50/B48 to BH 161D, projecting a dashed chord straight onto an octagonal cupola tower at L4 (+60.00°) labeled “STATION B · COUNTER-PHASE REFLECTOR (0.31 M₀)”. Below sit a handshake key (“OUTBOUND: 2 · 3 · 5 · 7 · 11 ⇄ REPLY: 13”) and a red 03:49 watch stamp (“NO 13 REPLY — EVACUATE”). Press [Space] to read Watch-Engineer Scaife-VII’s open desk folio.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(b48WatchEngineerFolio);
        return `HORNBOSTEL BLUEPRINT 14-B (ROOM B48)${fresh ? ' [Discovery Logged]' : ''} — Opened Chief Watch-Engineer Scaife-VII’s 03:51 Desk Folio.`;
      },
    });

    group.add(g);
  }

  /**
   * Level A Room A7C West High-Bay Landmark — Hans Moravec's 1983 CMU "Pluto" Autonomous
   * Rover (Mobile Robot Lab) on a Calibration Turntable with 12-Transducer Polaroid Sonar Ring,
   * Sliding Stereo Camera Mast, and 1985 Moravec–Elfes Bayesian Occupancy-Grid Console.
   */
  _buildCMUPlutoAutonomousRover(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Raised octagonal test-bay turntable platform (+45 mm thick, clear of floor bias)
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.20, 0.09, 16), this.mats.darkIron);
    pad.position.y = 0.045;
    const brassRim = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.018, 8, 32), this.mats.brass);
    brassRim.rotation.x = Math.PI * 0.5;
    brassRim.position.y = 0.095;
    g.add(pad, brassRim);

    // Three subtle brass sector tick-plates on the turntable rim (+22 mm proud: NORTH +28°, CENTER 0°, SOUTH -28°)
    for (const sa of [0.48, 0.0, -0.48]) {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.018, 0.14), this.mats.copper);
      marker.position.set(-0.18 + Math.sin(sa) * 0.90, 0.104, 0.06 + Math.cos(sa) * 0.90);
      marker.rotation.y = sa;
      g.add(marker);
    }

    // 2. Cylindrical 1983 CMU "Pluto" Rover Assembly
    const roverBaseX = -0.18;
    const roverBaseZ = 0.06;
    const rover = new THREE.Group();
    rover.position.set(roverBaseX, 0.09, roverBaseZ);
    g.add(rover);

    const wheels = [];
    for (let w = 0; w < 3; w++) {
      const wa = (w / 3) * Math.PI * 2;
      const wheelPivot = new THREE.Group();
      wheelPivot.position.set(Math.cos(wa) * 0.24, 0.085, Math.sin(wa) * 0.24);
      wheelPivot.rotation.y = -wa;
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.055, 14), this.mats.darkIron);
      wheel.rotation.z = Math.PI * 0.5;
      wheelPivot.add(wheel);
      rover.add(wheelPivot);
      wheels.push(wheel);
    }

    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.35, 0.22, 20), this.mats.darkIron);
    skirt.position.y = 0.24;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.54, 20), this.mats.mercury);
    body.position.y = 0.62;
    const sonarBelt = new THREE.Mesh(new THREE.CylinderGeometry(0.332, 0.332, 0.09, 20), this.mats.brass);
    sonarBelt.position.y = 0.68;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.04, 20), this.mats.copper);
    crown.position.y = 0.91;
    rover.add(skirt, body, sonarBelt, crown);

    // Ring of 12 Gold-Foil Polaroid Ultrasonic Rangefinder Transducers around waist
    const sonarPods = [];
    for (let s = 0; s < 12; s++) {
      const sa = (s / 12) * Math.PI * 2;
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.020, 10), this.mats.plasmaAmber);
      pod.position.set(Math.cos(sa) * 0.346, 0.68, Math.sin(sa) * 0.346);
      pod.rotation.z = Math.PI * 0.5;
      pod.rotation.y = -sa;
      rover.add(pod);
      sonarPods.push(pod);
    }

    // Panning & Sliding Binocular Stereo-Vision Camera Rail atop Pluto's Mast (Moravec 1983 34 cm baseline!)
    const camHead = new THREE.Group();
    camHead.position.y = 1.06;
    rover.add(camHead);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.26, 10), this.mats.darkIron);
    neck.position.y = -0.04;
    const stereoBar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.038, 0.045), this.mats.brass);
    camHead.add(neck, stereoBar);
    const stereoCams = [];
    for (const side of [-1, 1]) {
      const camUnit = new THREE.Group();
      camUnit.position.set(side * 0.075, 0.055, 0.03);
      const camBox = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.085, 0.15), this.mats.darkIron);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 0.05, 12), this.mats.leydenGlass);
      lens.rotation.x = Math.PI * 0.5;
      lens.position.z = 0.095;
      camUnit.add(camBox, lens);
      camHead.add(camUnit);
      stereoCams.push({ group: camUnit, side });
    }

    // Pale-cyan Polaroid/aurora telemetry lamp over the A7C rover test bay
    const plutoLight = new THREE.PointLight('#7dd3fc', 0.30, 8.0);
    plutoLight.position.set(0.15, 1.85, 0.25);
    g.add(plutoLight);

    // 3. Adjacent 1985 Moravec & Elfes Bayesian Sonar Occupancy-Grid Monitor Pedestal + Field Clipboard
    const monPed = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.04, 0.36), this.mats.darkIron);
    monPed.position.set(0.68, 0.52, -0.18);
    g.add(monPed);

    // Slanted brass clipboard lectern shelf attached to front of monitor pedestal (+24 mm clear of CRT face)
    const lectShelf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.28), this.mats.brass);
    lectShelf.position.set(0.68, 0.62, 0.12);
    lectShelf.rotation.x = 0.42;
    g.add(lectShelf);

    const noteCanv = document.createElement('canvas');
    noteCanv.width = 384;
    noteCanv.height = 256;
    const nCtx = noteCanv.getContext('2d');
    if (nCtx) {
      nCtx.fillStyle = '#f5ecd4';
      nCtx.fillRect(0, 0, 384, 256);
      nCtx.strokeStyle = '#0f766e';
      nCtx.lineWidth = 3;
      nCtx.strokeRect(5, 5, 374, 246);
      nCtx.fillStyle = '#115e59';
      nCtx.font = 'bold 14.5px "Courier New", monospace';
      nCtx.fillText('MORAVEC & ELFES · LAB NOTE (1985)', 16, 28, 352);
      nCtx.strokeStyle = 'rgba(15, 118, 110, 0.32)';
      nCtx.beginPath(); nCtx.moveTo(14, 38); nCtx.lineTo(370, 38); nCtx.stroke();
      nCtx.fillStyle = '#1e293b';
      nCtx.font = '13.5px Georgia, serif';
      nCtx.fillText('Compare 49 kHz Sonar vs. 34 cm Stereo Disparity:', 16, 62, 352);
      nCtx.fillText('• Disparity d > 0 px = real surface at range', 16, 92, 352);
      nCtx.fillText('  (even if 45° glass deflected sonar away!).', 16, 116, 352);
      nCtx.fillText('• Disparity d = 0 px = clear sightline > 8 m', 16, 146, 352);
      nCtx.fillText('  (any short sonar echo there is a pipe ghost!).', 16, 170, 352);
      nCtx.fillStyle = '#7c2d12';
      nCtx.font = 'bold 12.5px "Courier New", monospace';
      nCtx.fillText('Measure >= 2 sectors at 34 cm to calibrate VAX!', 16, 204, 352);
      nCtx.fillStyle = '#475569';
      nCtx.font = 'italic 12.5px Georgia, serif';
      nCtx.fillText('— Robotics Inst. Bay A7C · Porter Level A', 16, 234, 352);
    }
    const noteTex = new THREE.CanvasTexture(noteCanv);
    noteTex.colorSpace = THREE.SRGBColorSpace;
    const noteCard = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.22),
      new THREE.MeshStandardMaterial({
        map: noteTex,
        roughness: 0.76,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    noteCard.position.set(0.68, 0.638, 0.128);
    noteCard.rotation.x = -Math.PI * 0.5 + 0.42;
    g.add(noteCard);

    const SECTORS = [
      { id: 'N', name: 'NORTH GAP (+28°)', short: 'NORTH (+28°)', yaw: 0.48, sonarRange: '4.9m (weak)', sonarP: '0.12', stereoDisp: 'd=+14px (1.8m)', rawMeasure: 'SONAR 4.9m vs STEREO d=+14px (1.8m)' },
      { id: 'C', name: 'CENTER GAP (0°)', short: 'CENTER (0°)', yaw: 0.0, sonarRange: '1.8m (strong)', sonarP: '0.84', stereoDisp: 'd=0px (>8.0m)', rawMeasure: 'SONAR 1.8m vs STEREO d=0px (>8.0m)' },
      { id: 'S', name: 'SOUTH GAP (−28°)', short: 'SOUTH (−28°)', yaw: -0.48, sonarRange: '1.2m (strong)', sonarP: '0.91', stereoDisp: 'd=+23px (1.2m)', rawMeasure: 'SONAR 1.2m & STEREO d=+23px (1.2m)' },
    ];
    const STEREO_MODES = [
      { short: 'SONAR ONLY (0cm)', halfSpan: 0.075 },
      { short: 'HALF STEREO (17cm)', halfSpan: 0.130 },
      { short: 'FULL STEREO (34cm)', halfSpan: 0.195 },
    ];

    // Start aimed at NORTH in SONAR ONLY mode, where naive sonar falsely reports 4.9m weak echo!
    const pState = {
      sectorIdx: 0,
      stereoIdx: 0,
      fused: [false, false, false],
      halfCheckedSouth: false,
      solved: false,
      testedProgress: 0.18,
      verdict: 'COMPARE SONAR ECHO vs. STEREO DISPARITY [1-2], THEN DRIVE [3]',
      verdictCol: '#7dd3fc',
      pingWave: 0,
      driveAnim: 0,
      driveSuccess: false,
      driveYaw: 0,
      wheelSpin: 0,
      gameRef: null,
    };

    const mCanvas = document.createElement('canvas');
    mCanvas.width = 512;
    mCanvas.height = 320;
    const mTex = new THREE.CanvasTexture(mCanvas);
    mTex.colorSpace = THREE.SRGBColorSpace;

    const drawPlutoCrt = (_worldActive = false) => {
      const mCtx = mCanvas.getContext('2d');
      if (!mCtx) return;
      // Strict C09 separation: physical 3D CRT shows solved route conclusion ONLY for this traveler's personal evidence!
      const verified = Boolean(pState.gameRef?.hasDiscovery?.('pluto_a7c_sonar_log')) || pState.solved;
      mCtx.fillStyle = '#061119';
      mCtx.fillRect(0, 0, 512, 320);
      mCtx.strokeStyle = verified ? '#38bdf8' : '#d4a64a';
      mCtx.lineWidth = 4;
      mCtx.strokeRect(4, 4, 504, 312);

      mCtx.fillStyle = '#f5d98e';
      mCtx.font = 'bold 16px "Courier New", monospace';
      mCtx.fillText('CMU ROVER “PLUTO” · BAYESIAN GRID (ELFES 1985)', 16, 29, 480);
      mCtx.fillStyle = '#67e8f9';
      mCtx.font = 'bold 12.5px "Courier New", monospace';
      mCtx.fillText(`AIM: ${SECTORS[pState.sectorIdx].short}  |  MODE: ${STEREO_MODES[pState.stereoIdx].short}`, 16, 51, 480);

      // Draw 3 corridor rows (NORTH, CENTER, SOUTH) with neutral raw sensor measurements (no OPEN/BLOCKED spoilers!)
      const rowY = [72, 128, 184];
      for (let r = 0; r < 3; r++) {
        const y0 = rowY[r];
        const aimed = pState.sectorIdx === r;
        const isFused = pState.fused[r];
        const southHalf = r === 2 && pState.halfCheckedSouth;
        mCtx.fillStyle = aimed ? 'rgba(56, 189, 248, 0.16)' : 'rgba(15, 23, 42, 0.65)';
        mCtx.fillRect(16, y0, 480, 46);
        mCtx.strokeStyle = aimed ? '#38bdf8' : 'rgba(148, 163, 184, 0.28)';
        mCtx.lineWidth = aimed ? 2.5 : 1;
        mCtx.strokeRect(16, y0, 480, 46);

        mCtx.fillStyle = '#e2e8f0';
        mCtx.font = 'bold 13px "Courier New", monospace';
        mCtx.fillText(`${aimed ? '►' : ' '} ${SECTORS[r].id}`, 24, y0 + 28, 44);

        // Raw Sonar reading cell (x = 76..226) & neutral Stereo Disparity column (x = 232..486)
        const cellCol = isFused ? 'rgba(56, 189, 248, 0.22)' : 'rgba(245, 158, 11, 0.22)';
        const cellTxt = `SONAR ${SECTORS[r].sonarRange.split(' ')[0]} (P=${SECTORS[r].sonarP})`;
        let detailTxt = 'STEREO: unmeasured';
        if (isFused) {
          detailTxt = `34cm: ${SECTORS[r].stereoDisp}`;
        } else if (southHalf) {
          detailTxt = '17cm: d=+11px (1.2m)';
        }
        mCtx.fillStyle = cellCol;
        mCtx.fillRect(76, y0 + 6, 148, 34);
        mCtx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        mCtx.lineWidth = 1;
        mCtx.strokeRect(76, y0 + 6, 148, 34);

        mCtx.fillStyle = '#fef08a';
        mCtx.font = 'bold 11.5px "Courier New", monospace';
        mCtx.fillText(cellTxt, 82, y0 + 28, 136);

        mCtx.fillStyle = isFused ? '#bae6fd' : '#cbd5e1';
        mCtx.font = 'bold 12px "Courier New", monospace';
        mCtx.fillText(detailTxt, 234, y0 + 28, 252);
      }

      mCtx.fillStyle = pState.verdictCol;
      mCtx.font = 'bold 12.5px "Courier New", monospace';
      mCtx.fillText(pState.verdict, 16, 260, 480);

      mCtx.fillStyle = '#94a3b8';
      mCtx.font = 'italic 12.5px Georgia, serif';
      if (verified) {
        mCtx.fillText('Center multipath ghost cleared; VAX-11/780 route locked to ★.', 16, 292, 480);
      } else {
        mCtx.fillText('Compare sonar range vs. stereo disparity (d px) on clipboard.', 16, 292, 480);
      }
      mTex.needsUpdate = true;
    };
    drawPlutoCrt(false);

    const mMat = new THREE.MeshStandardMaterial({
      map: mTex,
      emissive: '#ffffff',
      emissiveMap: mTex,
      emissiveIntensity: 0.54,
      roughness: 0.34,
    });
    const monFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), mMat);
    monFace.position.set(0.68, 0.88, 0.018);
    g.add(monFace);

    const plutoCustodianLog = {
      id: 'pluto_a7c_custodian_occupancy_log',
      from: 'PLUTO-VAX Autonomous Custodian Daemon (Porter Level A · Bay A7C)',
      to: 'CMU Robotics Institute Night Telemetry Spool',
      date: 'Orbit 41,208 · 03:52 – 04:05 Station Time (2.0 Meters / Hour Patrol)',
      subject: 'BAYESIAN LEVEL-A PATROL DUMP — Post-Evacuation Corridor Sweep',
      salutation: 'VAX-11/780 Coax Occupancy Summary (Unlocked on Center-Gap Traverse):',
      body: [
        '03:52:10  [SONAR + 34CM STEREO FUSION]: Cleared multipath pipe echo in Bay A7C Center Gap (P_occ: 0.84 -> 0.06); verified 45° vitrine glass leaf across North Gap and overturned janitor bucket in South Gap.',
        '03:58:40  [LEVEL A OCCUPANCY CENSUS]: Swept Porter West Machine Hall at 2.04 m/hr. Moving bipedal obstacles detected: 0. Stationary acoustic source detected down Level A Engineering hall: 440.00 Hz brass tuning-fork relay (A4) awaiting manual strike.',
        '04:00:19  [OVERHEAD SLAB ACCELEROMETER]: Registered abrupt 1,127-second acoustic phase relaxation through the Floor 2 West Rotunda ceiling directly overhead—coincident with umbilical collar bolt signature from East Pavilion.',
      ],
      signoff: '— END OF PLUTO CUSTODIAN GRID DUMP · HOLDING STATION ON PAD A7C —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [4] on the Pluto Rover console.',
      sourceTitle: 'Recovered from the VAX-11/780 occupancy-grid buffer after navigating CMU Rover “Pluto” through the stereo-verified corridor (Level A · Room A7C).',
    };

    const isPlutoLogUnlocked = (game) => Boolean(game?.hasDiscovery?.('pluto_a7c_sonar_log'));

    const applySensorFusion = () => {
      if (pState.stereoIdx === 2) {
        pState.fused[pState.sectorIdx] = true;
      } else if (pState.stereoIdx === 1 && pState.sectorIdx === 2) {
        pState.halfCheckedSouth = true;
      }
      const fusedCount = pState.fused.filter(Boolean).length;
      if (!pState.solved) {
        pState.testedProgress = 0.18 + fusedCount * 0.18;
      }
    };

    let curRoverYaw = SECTORS[0].yaw;
    let prevAuroraVis = false;
    animators.push((t, dt) => {
      pState.pingWave = Math.max(0, pState.pingWave - dt * 1.15);
      pState.wheelSpin = Math.max(0, pState.wheelSpin - dt * 1.4);
      if (pState.driveAnim > 0) {
        pState.driveAnim = Math.max(0, pState.driveAnim - dt * (pState.driveSuccess ? 0.55 : 1.1));
      }

      const fx = pState.gameRef?.collab?.getWorldEffect('pluto_a7c_aurora');
      const fxStr = fx?.active ? fx.strength : 0;
      const isAurora = fxStr > 0.02;
      if (isAurora !== prevAuroraVis) {
        prevAuroraVis = isAurora;
        if (!isAurora && pState.solved) {
          pState.solved = false;
        }
        drawPlutoCrt(isAurora);
      }

      const goalYaw = SECTORS[pState.sectorIdx].yaw;
      curRoverYaw += (goalYaw - curRoverYaw) * Math.min(1, dt * 6.5);
      rover.rotation.y = curRoverYaw;

      // Translate rover smoothly forward & back along aimed corridor during drive execution
      const excursion = pState.driveAnim > 0
        ? Math.sin(pState.driveAnim * Math.PI) * (pState.driveSuccess ? 0.42 : 0.18)
        : 0;
      rover.position.x = roverBaseX + Math.sin(pState.driveYaw) * excursion;
      rover.position.z = roverBaseZ + Math.cos(pState.driveYaw) * excursion;

      for (const w of wheels) {
        w.rotation.x += dt * (pState.wheelSpin * 6.5 + fxStr * 0.9);
      }

      // Smoothly slide left & right stereo CCD cameras along brass mast rail (0 / 17 / 34 cm baseline!)
      const goalSpan = STEREO_MODES[pState.stereoIdx].halfSpan;
      for (const sc of stereoCams) {
        const targetX = sc.side * goalSpan;
        sc.group.position.x += (targetX - sc.group.position.x) * Math.min(1, dt * 10.0);
      }
      camHead.rotation.y = (pState.stereoIdx > 0 ? 0.18 : 0.06) * Math.sin(t * 2.2);

      const activePod = Math.floor((t * 14.0) % sonarPods.length);
      for (let i = 0; i < sonarPods.length; i++) {
        const hot = (pState.pingWave > 0 || isAurora) && i === activePod;
        sonarPods[i].scale.setScalar(hot ? 1.45 : 1.0);
      }
      plutoLight.intensity = 0.28 + pState.pingWave * 0.45 + fxStr * 1.45;
    });

    const cycleSector = (sound, game) => {
      pState.gameRef = game || pState.gameRef;
      pState.sectorIdx = (pState.sectorIdx + 1) % 3;
      pState.pingWave = 1.2;
      pState.wheelSpin = 0.6;
      applySensorFusion();
      const sec = SECTORS[pState.sectorIdx];
      if (pState.fused[pState.sectorIdx]) {
        pState.verdict = `${sec.id} MEASURED: ${sec.rawMeasure}`;
        pState.verdictCol = '#bae6fd';
      } else {
        pState.verdict = `${sec.id} SONAR: ${sec.sonarRange} (P=${sec.sonarP}) · STEREO UNMEASURED`;
        pState.verdictCol = '#fde68a';
      }
      drawPlutoCrt(false);
      if (sound?.playPolaroidSonarSweep) sound.playPolaroidSonarSweep();
      else sound?.playClockTick?.();
      return `PLUTO TURRET AIM [1]: ${sec.name} — ${pState.fused[pState.sectorIdx] ? `Recorded readings: ${sec.rawMeasure}.` : `49.4 kHz Polaroid sonar returns ${sec.sonarRange} (P_prior = ${sec.sonarP}); stereo disparity not yet measured at 34 cm.`}`;
    };

    const cycleStereo = (sound, game) => {
      pState.gameRef = game || pState.gameRef;
      pState.stereoIdx = (pState.stereoIdx + 1) % 3;
      pState.pingWave = 1.0;
      applySensorFusion();
      const sec = SECTORS[pState.sectorIdx];
      if (pState.stereoIdx === 2) {
        pState.verdict = `${sec.id} MEASURED: ${sec.rawMeasure}`;
        pState.verdictCol = '#bae6fd';
      } else if (pState.stereoIdx === 1) {
        pState.verdict = pState.sectorIdx === 2
          ? '17cm STEREO ON S: d=+11px @ 1.2m (matches 1.2m sonar)'
          : `17cm STEREO ON ${sec.id}: sub-pixel disparity beyond 1.6m`;
        pState.verdictCol = '#fbbf24';
      } else {
        pState.verdict = `SONAR ONLY ON ${sec.id}: ${sec.sonarRange} (P=${sec.sonarP})`;
        pState.verdictCol = '#7dd3fc';
      }
      drawPlutoCrt(false);
      sound?.playClockTick?.();
      if (pState.stereoIdx === 2) {
        return `SLIDING STEREO RAIL [2]: FULL 34 cm BASELINE ON ${sec.name} — ${sec.rawMeasure}. Compare both sensors against the pedestal lab note before driving!`;
      }
      if (pState.stereoIdx === 1) {
        return pState.sectorIdx === 2
          ? 'SLIDING STEREO RAIL [2]: HALF 17 cm BASELINE — Measures disparity d = +11 px (1.2 m) in South Gap, matching the 1.2 m sonar return.'
          : 'SLIDING STEREO RAIL [2]: HALF 17 cm BASELINE — Baseline too narrow to resolve sub-pixel disparity beyond 1.6 m.';
      }
      return `SLIDING STEREO RAIL [2]: SONAR ONLY (0 cm) — Measuring 30°-cone Polaroid ultrasonic range alone (${sec.sonarRange}).`;
    };

    const commitDrive = (sound, game) => {
      pState.gameRef = game || pState.gameRef;
      pState.pingWave = 1.5;
      pState.wheelSpin = 1.8;
      pState.driveYaw = SECTORS[pState.sectorIdx].yaw;

      if (pState.sectorIdx === 0) {
        pState.driveSuccess = false;
        pState.driveAnim = 1.0;
        pState.testedProgress = 0.36;
        pState.verdict = 'BUMPER HALT (NORTH): 45° GLASS DEFLECTED SONAR!';
        pState.verdictCol = '#f87171';
        drawPlutoCrt(false);
        sound?.playClockTick?.();
        return 'COLLISION HALT IN NORTH GAP — Specular Trap! Smooth 45° vitrine glass deflected the 49.4 kHz Polaroid pulse away (4.9 m weak sonar), whereas 34 cm stereo measures d = +14 px at 1.8 m.';
      }

      if (pState.sectorIdx === 2) {
        pState.driveSuccess = false;
        pState.driveAnim = 1.0;
        pState.testedProgress = 0.44;
        pState.verdict = 'OBSTACLE HALT (SOUTH): BUCKET & CHALK CRATE @ 1.2m';
        pState.verdictCol = '#fb923c';
        drawPlutoCrt(false);
        sound?.playClockTick?.();
        return 'OBSTACLE HALT IN SOUTH GAP — Overturned mop bucket & spilled chalk crate at 1.2 m block South Gap (both 1.2 m sonar and d = +23 px stereo agree).';
      }

      // Center Gap (sectorIdx === 1): require 34 cm stereo on Center AND at least one reference sector so the player compares sensor disagreements!
      const fusedCount = pState.fused.filter(Boolean).length;
      if (!pState.fused[1] || fusedCount < 2) {
        pState.driveSuccess = false;
        pState.driveAnim = 1.0;
        pState.testedProgress = 0.62;
        pState.verdict = !pState.fused[1]
          ? 'PLANNER VETO (CENTER 1.8m SONAR): MEASURE STEREO [2]!'
          : 'PLANNER VETO: MEASURE >= 2 SECTORS AT 34cm TO COMPARE!';
        pState.verdictCol = '#fbbf24';
        drawPlutoCrt(false);
        sound?.playClockTick?.();
        return !pState.fused[1]
          ? 'BAYESIAN PLANNER VETO (CENTER SONAR = 1.8 m, P = 0.84) — Measure 34 cm stereo disparity on Center first to test whether that 1.8 m sonar echo has real binocular parallax!'
          : 'BAYESIAN PLANNER CALIBRATION VETO — Measure at least one adjacent sector (North or South) at 34 cm stereo to compare a real surface disparity (d > 0 px) against Center’s d = 0 px reading before overriding the sonar prior!';
      }

      // Solved! Center Gap multipath ghost cleared via 34 cm stereo (P_occ = 0.06, disp = 0)
      pState.solved = true;
      pState.driveSuccess = true;
      pState.driveAnim = 1.0;
      pState.testedProgress = 1.0;
      pState.verdict = '★ WAYPOINT REACHED VIA CENTER GAP (MULTIPATH CLEARED)!';
      pState.verdictCol = '#4ade80';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('pluto_a7c_sonar_log'));
      drawPlutoCrt(true);
      sound?.playDiscoveryMotif?.() || sound?.playPolaroidSonarSweep?.() || sound?.playClockTick?.();
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('pluto_a7c_aurora', {
          preset: 'aurora_shield',
          level: 0.94,
          durSec: 420,
          mode: 1,
          floor: 'A',
          room: 'A7C',
          label: 'Pluto Bayesian Grid Lock (A7C)',
          toast: `CMU Pluto Rover in A7C${who} cleared a multipath sonar ghost via 34 cm stereo — pale aurora clarity sweeps the decks…`,
          by: game.travelerName || '',
        });
      }
      return `CMU ROVER “PLUTO” (WAYPOINT LOCKED · CENTER CORRIDOR P_occ 0.84 -> 0.06) — 34 cm sliding stereo disparity (disp = 0 px) disproves the corner multipath sonar ghost, bathing all 8 decks in pale-cyan aurora clarity for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unlocking the 03:52 Level-A Custodian Grid Dump [4]!`;
    };

    const openPlutoLog = (sound, game) => {
      pState.gameRef = game || pState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isPlutoLogUnlocked(game)) {
        return 'VAX-11/780 Custodian Grid Dump is locked — cross-check the three A7C gaps with [2] 34 cm Stereo and navigate Pluto cleanly through the true open corridor [3]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(plutoCustodianLog);
      return 'Opened Pluto VAX-11/780 Level-A Custodian Grid Dump.';
    };

    const inspectPlutoIntro = (sound, game) => {
      pState.gameRef = game || pState.gameRef;
      pState.pingWave = 1.2;
      if (sound?.playPolaroidSonarSweep) sound.playPolaroidSonarSweep();
      else sound?.playClockTick?.();
      return 'CMU ROVER “PLUTO” (MORAVEC & ELFES 1983–85) — Read the lab note on the pedestal shelf: cross-check North, Center, and South gaps [1] with the sliding 34 cm Stereo Rail [2], then commit Pluto’s drive corridor [3]!';
    };

    interactables.push({
      x,
      y: y + 1.05,
      z,
      radius: 2.9,
      inspectObj: g,
      label: 'Ping CMU Pluto Rover Sonar Ring (1983)',
      customInspect: {
        kicker: 'BAYESIAN SENSOR-FUSION MINIGAME · PORTER BAY A7C',
        title: 'CMU Rover “Pluto” — Moravec & Elfes Occupancy Grid (1983–85)',
        operateLabel: 'Commit Drive Corridor [Space]',
      },
      minigame: {
        id: 'pluto_a7c',
        fxId: 'pluto_a7c_aurora',
        getControls: (game) => {
          pState.gameRef = game || pState.gameRef;
          const fx = game?.collab?.getWorldEffect('pluto_a7c_aurora');
          const myLog = isPlutoLogUnlocked(game);
          const verifiedNow = (fx?.active && myLog) || pState.solved;
          let status = `${SECTORS[pState.sectorIdx].short} · ${STEREO_MODES[pState.stereoIdx].short}`;
          if (fx?.active && myLog) {
            status = `CENTER CORRIDOR TRAVERSED (${fx.remainSec}s) · Aurora clarity active & Custodian Dump unlocked [4]`;
          } else if (fx?.active && !myLog) {
            status = `SHARED AURORA CLARITY (${fx.remainSec}s) · Your VAX Custodian Dump Still Locked — Fuse 34 cm Stereo & Drive [3]!`;
          } else {
            status += ` · ${pState.verdict}`;
          }
          const fusedTag = SECTORS.map((s, idx) => `${s.id}:${pState.fused[idx] ? s.stereoDisp.split(' ')[0] : '?'}`).join(' ');
          return {
            status,
            meter: {
              value: verifiedNow ? 1.0 : pState.testedProgress,
              zoneMin: 0.90,
              zoneMax: 1.00,
              color: verifiedNow
                ? 'linear-gradient(90deg, #38bdf8, #4ade80)'
                : 'linear-gradient(90deg, #0ea5e9, #f59e0b)',
              label: `GRID ${fusedTag}`,
            },
            buttons: [
              {
                key: '1',
                label: `Aim: ${SECTORS[pState.sectorIdx].short}`,
                onClick: cycleSector,
              },
              {
                key: '2',
                label: `Rail: ${STEREO_MODES[pState.stereoIdx].short}`,
                onClick: cycleStereo,
              },
              {
                key: '3',
                label: `Drive ${SECTORS[pState.sectorIdx].id} Corridor`,
                active: !pState.solved,
                onClick: commitDrive,
              },
              {
                key: '4',
                label: myLog ? '★ Read 03:52 Patrol Dump' : '03:52 Patrol Dump (Locked)',
                active: myLog,
                onClick: openPlutoLog,
              },
            ],
          };
        },
      },
      action: (sound, game) => (game?.inspectState?.active ? commitDrive(sound, game) : inspectPlutoIntro(sound, game)),
    });

    group.add(g);
  }

  /**
   * Level A Room A27B (Beside Level A Engineering Relay A4 · 440.0 Hz) — Abandoned 03:30
   * Quarterly Tuning-Fork Polishing Trolley, Unhooked Tine-Deadening Clamp, Jeweler's Rouge,
   * König 440 Hz Helmholtz Sphere & Junior Tech K. V. Mestrovic's Work Order 41208-Q3.
   */
  _buildAcousticPolishingTrolley(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Two-tier brass & quartersawn walnut rolling technician cart (0.94 m x 0.56 m)
    for (const cx of [-0.41, 0.41]) {
      for (const cz of [-0.23, 0.23]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.016, 6, 12), this.mats.brass);
        wheel.rotation.y = Math.PI * 0.5;
        wheel.position.set(cx, 0.062, cz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.74, 8), this.mats.brass);
        leg.position.set(cx, 0.43, cz);
        g.add(wheel, leg);
      }
    }
    for (const ty of [0.22, 0.78]) {
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.036, 0.56), this.mats.mahogany);
      shelf.position.y = ty;
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.018, 0.58), this.mats.brass);
      rim.position.y = ty + 0.022;
      g.add(shelf, rim);
    }
    const pushHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.54, 8), this.mats.brass);
    pushHandle.rotation.x = Math.PI * 0.5;
    pushHandle.position.set(-0.52, 0.85, 0);
    g.add(pushHandle);

    // Green baize protective acoustic mat on upper tray (+18 mm clear of shelf top)
    const baizeMat = new THREE.MeshStandardMaterial({ color: '#1b4332', roughness: 0.92, metalness: 0.02 });
    const baizePad = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.010, 0.48), baizeMat);
    baizePad.position.set(0, 0.816, 0);
    g.add(baizePad);

    // 2. Physical 03:30 Maintenance Evidence on Top Tray:
    // a) Unfastened Rubber-Jawed Brass Tuning-Fork Deadening Clamp (left side)
    const clampGrp = new THREE.Group();
    clampGrp.position.set(-0.27, 0.838, -0.10);
    clampGrp.rotation.y = 0.38;
    const yokeBase = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.045), this.mats.brass);
    const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.12), this.mats.darkIron);
    jawL.position.set(-0.055, 0.006, 0.06);
    const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.12), this.mats.darkIron);
    jawR.position.set(0.055, 0.006, 0.06);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.18, 8), this.mats.brass);
    screw.rotation.z = Math.PI * 0.5;
    screw.position.set(0.02, 0.008, 0.07);
    clampGrp.add(yokeBase, jawL, jawR, screw);
    g.add(clampGrp);

    // b) Open brass tin of crimson Brashear Jeweler's Rouge + stained chamois buffing cloth
    const rougeMat = new THREE.MeshStandardMaterial({ color: '#8f1d1d', roughness: 0.78, metalness: 0.05 });
    const chamoisMat = new THREE.MeshStandardMaterial({ color: '#ead6a8', roughness: 0.88, metalness: 0.02 });
    const tinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.026, 16), this.mats.brass);
    tinBody.position.set(-0.28, 0.835, 0.11);
    const rougeCake = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.010, 16), rougeMat);
    rougeCake.position.set(-0.28, 0.846, 0.11);
    const tinLid = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.054, 0.010, 16), this.mats.brass);
    tinLid.position.set(-0.18, 0.828, 0.14);
    tinLid.rotation.z = 0.08;
    const chamoisRag = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.13), chamoisMat);
    chamoisRag.position.set(-0.10, 0.829, -0.11);
    chamoisRag.rotation.y = -0.34;
    const rougeStreak = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.006, 0.045), rougeMat);
    rougeStreak.position.set(-0.10, 0.838, -0.11);
    rougeStreak.rotation.y = -0.22;
    g.add(tinBody, rougeCake, tinLid, chamoisRag, rougeStreak);

    // c) König 440.0 Hz Spherical Brass Helmholtz Reference Resonator on lower/rear right
    const resStand = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.012, 8, 16), this.mats.mahogany);
    resStand.rotation.x = Math.PI * 0.5;
    resStand.position.set(0.28, 0.832, -0.11);
    const resSphere = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 12), this.mats.copper);
    resSphere.position.set(0.28, 0.91, -0.11);
    const resCone = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.055, 10), this.mats.brass);
    resCone.rotation.z = -Math.PI * 0.5;
    resCone.position.set(0.38, 0.91, -0.11);
    g.add(resStand, resSphere, resCone);

    // d) Half-Signed Quarterly Acoustic Maintenance Docket Clipboard (x = +0.13, z = +0.07)
    const clipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.014, 0.25), this.mats.woodDark);
    clipBoard.position.set(0.13, 0.829, 0.07);
    clipBoard.rotation.y = -0.10;
    const clipClamp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.032), this.mats.brass);
    clipClamp.position.set(0.12, 0.840, -0.04);
    clipClamp.rotation.y = -0.10;
    g.add(clipBoard, clipClamp);

    const dCanv = document.createElement('canvas');
    dCanv.width = 512;
    dCanv.height = 360;
    const dCtx = dCanv.getContext('2d');
    if (dCtx) {
      dCtx.fillStyle = '#f6eed8';
      dCtx.fillRect(0, 0, 512, 360);
      dCtx.strokeStyle = '#334155';
      dCtx.lineWidth = 3;
      dCtx.strokeRect(10, 10, 492, 340);

      dCtx.fillStyle = '#0f172a';
      dCtx.font = 'bold 16px "Courier New", monospace';
      dCtx.fillText('WORK ORDER 41208-Q3 · RELAY TINE CARE', 24, 38, 464);
      dCtx.fillStyle = '#475569';
      dCtx.font = '12.5px "Courier New", monospace';
      dCtx.fillText('SHIFT: 03:20–03:50 · TECHS: MESTROVIC / SATO', 24, 60, 464);

      dCtx.strokeStyle = '#94a3b8';
      dCtx.beginPath(); dCtx.moveTo(24, 74); dCtx.lineTo(488, 74); dCtx.stroke();

      const rows = [
        ['1. D4  (293.7 Hz)', 'FL 1 · BH 145C', 'RINGING [OK]', '#15803d'],
        ['2. F#4 (370.0 Hz)', 'FL 1 · PH 132',  'RINGING [OK]', '#15803d'],
        ['3. A4  (440.0 Hz)', 'LV A · PH A27B', '03:30 CLAMPED', '#b45309'],
        ['4. D5  (587.3 Hz)', 'FL 2 · BH 254',  '03:31 CLAMPED', '#b45309'],
      ];
      rows.forEach(([pitch, loc, st, col], idx) => {
        const ry = 106 + idx * 42;
        dCtx.fillStyle = '#1e293b';
        dCtx.font = 'bold 13.5px "Courier New", monospace';
        dCtx.fillText(pitch, 24, ry, 152);
        dCtx.fillStyle = '#0f172a';
        dCtx.fillText(loc, 184, ry, 140);
        dCtx.fillStyle = col;
        dCtx.fillText(st, 334, ry, 154);
      });

      dCtx.strokeStyle = '#94a3b8';
      dCtx.beginPath(); dCtx.moveTo(24, 256); dCtx.lineTo(488, 256); dCtx.stroke();

      // Hastily scrawled red grease-pencil evacuation note across bottom!
      dCtx.fillStyle = '#991b1b';
      dCtx.font = 'bold 14px Georgia, serif';
      dCtx.fillText('03:41 KLAXON — YANKED A4 CLAMP, NO TIME', 24, 286, 464);
      dCtx.fillText('TO RE-STRIKE A27B OR RUN UP TO BH 254!', 24, 310, 464);
      dCtx.fillStyle = '#475569';
      dCtx.font = 'italic 12.5px Georgia, serif';
      dCtx.fillText('Check Frahm reed board on north wall — K.V.M.', 24, 336, 464);
    }
    const dTex = new THREE.CanvasTexture(dCanv);
    dTex.colorSpace = THREE.SRGBColorSpace;
    const docketSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.31, 0.22),
      new THREE.MeshStandardMaterial({
        map: dTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    docketSheet.rotation.x = -Math.PI * 0.5;
    docketSheet.rotation.z = -0.10;
    docketSheet.position.set(0.13, 0.840, 0.07);
    g.add(docketSheet);

    const mestrovicWorkOrder = {
      id: 'a27b_mestrovic_quarterly_tine_docket',
      from: 'K. V. Mestrovic, Jr. & T. Sato · Acoustic Metrology Crew (Level A · Room A27B)',
      to: 'Chief Watch-Engineer M. K. Scaife-VII (Trim Office B48 Copy)',
      date: 'Orbit 41,208 · 03:30 – 03:42 Station Time',
      subject: 'WORK ORDER 41208-Q3 — Interrupted Quarterly Buffing of Relays A4 (A27B) & D5 (BH 254)',
      salutation: 'Penciled on Reverse of Acoustic Maintenance Sheet:',
      body: [
        '1. ROUTINE 03:30 TINE BUFFING: Per quarterly schedule, Philosophy D4 (Floor 1 · Room BH 145C) and Statistics F#4 (Floor 1 · Room PH 132) passed frequency check within ±0.01 Hz and were left ringing. At 03:30 I fitted the rubber deadening clamp onto Level A Engineering A4 right here in A27B to buff oxide off the upper tines with Brashear rouge, while Sato went upstairs to Floor 2 Room BH 254 to clamp Upper Archive D5 at 03:31.',
        '2. WHY WE COULD NOT RE-STRIKE BEFORE EVACUATION: At 03:39 the 21-cm hull carrier swelled through the floorboards and at 03:41 Directive 219-Omega sounded “ABANDON IN PLACE — DO NOT RETURN TO UPPER DECKS.” I yanked the rubber clamp off A4 before sprinting for Tug #2, and Sato pulled the clamp in BH 254 on the way down the east stair—so all four bronze forks are mechanically free.',
        '3. FOUR-ROOM RECOVERY CHECK: Look at the 1914 Frahm vibrating-reed trunk board on the north wall behind this cart. Whenever a tuning fork is struck in BH 145C, PH 132, PH A27B, or BH 254, its matching brass reed behind the glass oscillates immediately; once all four reeds blur together in D-major, the fifth sum-reed feeds Suite 219’s outbound comb again.',
      ],
      signoff: '— K. V. MESTROVIC, JR. · ACOUSTIC RELAY MAINTENANCE (DEPARTING FOR TUG #2) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Clipped to the abandoned tuning-fork polishing trolley beside Relay A4 (Level A · Room A27B).',
    };

    interactables.push({
      x,
      y: y + 0.88,
      z,
      radius: 2.5,
      isA27BPolishingCart: true,
      inspectObj: g,
      label: 'Inspect Abandoned Tuning-Fork Polishing Cart & 03:30 Docket (A27B)',
      customInspect: {
        kicker: 'QUARTERLY RELAY MAINTENANCE CART · ROOM A27B',
        title: '03:30 Tuning-Fork Polishing Trolley, Tine Clamp & Work Order 41208-Q3',
        fyOffset: 0.86,
        pitch: -0.46,
        dist: 0.96,
        operateLabel: 'Read Back of Work Order [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('a27b_polishing_docket'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON ACOUSTIC SERVICE TROLLEY (ROOM A27B)${fresh ? ' [Discovery Logged]' : ''} — On the green baize tray lie an unfastened rubber-jawed tuning-fork clamp, an open tin of crimson jeweler’s rouge beside a stained chamois rag, a 440 Hz Helmholtz resonator sphere, and Work Order 41208-Q3 listing four relay rooms: D4 (FL 1 · BH 145C), F#4 (FL 1 · PH 132), A4 (LV A · PH A27B — 03:30 CLAMPED), and D5 (FL 2 · BH 254 — 03:31 CLAMPED). Press [Space] to read Technician Mestrovic’s penciled note.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(mestrovicWorkOrder);
        return `ACOUSTIC SERVICE TROLLEY (ROOM A27B)${fresh ? ' [Discovery Logged]' : ''} — Opened Work Order 41208-Q3 (03:30 Quarterly Tine Polishing Log).`;
      },
    });

    group.add(g);
  }

  /**
   * Level A Room A27B North Wall — 1914 Frahm Four-Relay Vibrating-Reed Acoustic Trunk
   * Annunciator & Campus Conduit Schematic (live physical reed oscillation per personal relay!).
   */
  _buildFrahmRelayTrunkBoard(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Mahogany-and-brass trunk board cabinet (+35 mm proud into Room A27B from z = -6.259)
    const brassFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.98, 0.024), this.mats.brass);
    brassFrame.position.set(0, 1.60, -0.006);
    const cabinetBack = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.92, 0.032), this.mats.mahogany);
    cabinetBack.position.set(0, 1.60, 0);
    g.add(brassFrame, cabinetBack);

    // Four vertical copper acoustic voice-conduits dropping from ceiling into top of trunk cabinet
    for (const px of [-0.58, -0.22, 0.14, 0.50]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.48, 10), this.mats.copper);
      pipe.position.set(px, 2.82, 0.004);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 10), this.mats.brass);
      collar.position.set(px, 2.11, 0.004);
      g.add(pipe, collar);
    }

    // 2. Left Panel (x = -0.28): 1914 Four-Deck Acoustic Relay Conduit Map (640 x 448 canvas)
    const mCanv = document.createElement('canvas');
    mCanv.width = 640;
    mCanv.height = 448;
    const mc = mCanv.getContext('2d');
    if (mc) {
      mc.fillStyle = '#0e1722';
      mc.fillRect(0, 0, 640, 448);
      mc.strokeStyle = '#d4a64a';
      mc.lineWidth = 3;
      mc.strokeRect(10, 10, 620, 428);

      mc.fillStyle = '#f8df95';
      mc.font = 'bold 16.5px "Courier New", monospace';
      mc.fillText('1914 FRAHM VIBRATING-REED ACOUSTIC TRUNK', 24, 42, 592);
      mc.fillStyle = '#7dd3fc';
      mc.font = '13px "Courier New", monospace';
      mc.fillText('CAMPUS TUNING-FORK CHAMBERS -> SUITE 219 SUM HEADER', 24, 64, 592);

      mc.strokeStyle = 'rgba(212, 166, 74, 0.30)';
      mc.beginPath(); mc.moveTo(24, 78); mc.lineTo(616, 78); mc.stroke();

      const specs = [
        ['REED 1 · D4  (293.66 Hz)', 'FLOOR 1 EAST   · ROOM BH 145C (PHILOSOPHY)'],
        ['REED 2 · F#4 (369.99 Hz)', 'FLOOR 1 CENTER · ROOM PH 132  (STATISTICS)'],
        ['REED 3 · A4  (440.00 Hz)', 'LEVEL A WEST   · ROOM PH A27B (HERE · ENG)'],
        ['REED 4 · D5  (587.33 Hz)', 'FLOOR 2 EAST   · ROOM BH 254  (ARCHIVE)'],
      ];
      specs.forEach(([hd, loc], idx) => {
        const by = 96 + idx * 66;
        mc.strokeStyle = idx === 2 ? '#fde047' : '#475569';
        mc.lineWidth = idx === 2 ? 2.2 : 1.5;
        mc.strokeRect(24, by, 592, 54);
        mc.fillStyle = '#fde68a';
        mc.font = 'bold 14px "Courier New", monospace';
        mc.fillText(hd, 36, by + 22, 568);
        mc.fillStyle = '#e2e8f0';
        mc.font = '13px "Courier New", monospace';
        mc.fillText(loc, 36, by + 43, 568);
      });

      // Bottom Sum-Trunk Box -> Suite 219
      mc.fillStyle = 'rgba(56, 189, 248, 0.12)';
      mc.fillRect(24, 368, 592, 54);
      mc.strokeStyle = '#38bdf8';
      mc.lineWidth = 2;
      mc.strokeRect(24, 368, 592, 54);
      mc.fillStyle = '#bae6fd';
      mc.font = 'bold 13.5px "Courier New", monospace';
      mc.fillText('REED 5 · D-MAJOR SUM COMB -> SUITE 219 ROTUNDA', 36, 391, 568);
      mc.fillStyle = '#fef08a';
      mc.font = '12.5px "Courier New", monospace';
      mc.fillText('REQUIRES ALL 4 REEDS OSCILLATING (OUTBOUND 2 · 3 · 5 · 7 · 11)', 36, 412, 568);
    }
    const mTex = new THREE.CanvasTexture(mCanv);
    mTex.colorSpace = THREE.SRGBColorSpace;
    const mapFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.82),
      new THREE.MeshStandardMaterial({
        map: mTex,
        emissive: '#dbeafe',
        emissiveMap: mTex,
        emissiveIntensity: 0.28,
        roughness: 0.48,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    mapFace.position.set(-0.26, 1.60, 0.022);
    g.add(mapFace);

    // 3. Right Panel (x = +0.50): Recessed Frahm Vibrating-Reed Comb Behind Bevelled Glass!
    const reedBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.82, 0.036), this.mats.darkIron);
    reedBox.position.set(0.51, 1.60, 0.012);
    g.add(reedBox);

    const RELAY_META = [
      { id: 'relay_phil', label: 'D4 (FL 1 · BH 145C)', len: 0.23, ry: 1.88, freqVis: 31.0 },
      { id: 'relay_stat', label: 'F#4 (FL 1 · PH 132)', len: 0.20, ry: 1.73, freqVis: 37.0 },
      { id: 'relay_eng',  label: 'A4 (LV A · PH A27B)', len: 0.17, ry: 1.58, freqVis: 43.0 },
      { id: 'relay_hist', label: 'D5 (FL 2 · BH 254)',  len: 0.14, ry: 1.43, freqVis: 51.0 },
    ];

    const reeds = [];
    for (const rm of RELAY_META) {
      const anchorPost = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.036, 0.022), this.mats.copper);
      anchorPost.position.set(0.35, rm.ry, 0.034);
      g.add(anchorPost);

      const reedPivot = new THREE.Group();
      reedPivot.position.set(0.36, rm.ry, 0.036);
      const tongue = new THREE.Mesh(new THREE.BoxGeometry(rm.len, 0.014, 0.006), this.mats.brass);
      tongue.position.x = rm.len * 0.5;
      const tipFlag = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.022, 0.008),
        new THREE.MeshBasicMaterial({ color: '#fef3c7' })
      );
      tipFlag.position.x = rm.len;
      reedPivot.add(tongue, tipFlag);
      g.add(reedPivot);

      const jMat = new THREE.MeshBasicMaterial({ color: '#92400e' });
      const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), jMat);
      jewel.position.set(0.68, rm.ry, 0.036);
      g.add(jewel);

      reeds.push({ meta: rm, pivot: reedPivot, jewelMat: jMat });
    }

    // 5th Master Sum-Comb Reed at bottom (ry = 1.26) -> vibrates ONLY at 4/4 relays!
    const sumPost = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.040, 0.024), this.mats.brass);
    sumPost.position.set(0.35, 1.26, 0.034);
    const sumPivot = new THREE.Group();
    sumPivot.position.set(0.36, 1.26, 0.036);
    const sumTongue = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.018, 0.007), this.mats.copper);
    sumTongue.position.x = 0.105;
    const sumTip = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.026, 0.009),
      new THREE.MeshBasicMaterial({ color: '#67e8f9' })
    );
    sumTip.position.x = 0.21;
    sumPivot.add(sumTongue, sumTip);
    const sumJewelMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
    const sumJewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), sumJewelMat);
    sumJewel.position.set(0.68, 1.26, 0.038);
    g.add(sumPost, sumPivot, sumJewel);

    // Clear bevelled glass window shielding the vibrating reeds (+54 mm clear of cabinet back)
    const coverGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.43, 0.78), this.mats.glassTube);
    coverGlass.position.set(0.51, 1.60, 0.054);
    g.add(coverGlass);

    const sconce = new THREE.PointLight('#fde68a', 0.45, 5.2);
    sconce.position.set(0, 2.22, 0.45);
    g.add(sconce);

    animators.push((t) => {
      const activeSet = this.setpieces?.activeRelayIds;
      let lockedCnt = 0;
      for (const rd of reeds) {
        const on = Boolean(activeSet?.has?.(rd.meta.id));
        if (on) lockedCnt++;
        rd.jewelMat.color.set(on ? '#34d399' : '#92400e');
        rd.pivot.rotation.z = on ? 0.085 * Math.sin(t * rd.meta.freqVis) : 0.0;
      }
      const allFour = lockedCnt === 4;
      sumJewelMat.color.set(allFour ? '#38bdf8' : '#78350f');
      sumPivot.rotation.z = allFour ? 0.095 * Math.sin(t * 47.0) : 0.0;
    });

    interactables.push({
      x,
      y: y + 1.58,
      z: z - 0.25,
      radius: 2.7,
      isA27BFrahmBoard: true,
      inspectObj: g,
      label: 'Inspect 1914 Frahm Four-Relay Vibrating-Reed Trunk Board (A27B)',
      customInspect: {
        kicker: 'FRAHM VIBRATING-REED ACOUSTIC TRUNK · ROOM A27B',
        title: '1914 Four-Deck Tuning-Fork Conduit Map & Live Reed Comb',
        fyOffset: 1.60,
        pitch: -0.02,
        dist: 1.22,
      },
      action: (sound, game) => {
        sound?.playClockTick?.();
        const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
        const ringing = [];
        const silent = [];
        for (const rm of RELAY_META) {
          if (activeSet?.has?.(rm.id)) ringing.push(rm.label);
          else silent.push(rm.label);
        }
        if (ringing.length < 4) {
          const ringStr = ringing.length ? ringing.join(', ') : 'none yet';
          const silStr = silent.join(', ');
          return `FRAHM VIBRATING-REED TRUNK BOARD (${ringing.length}/4 REEDS OSCILLATING) — Vibrating behind bevelled glass: ${ringStr}. Still motionless: ${silStr}. Bottom Sum-Comb Reed (Suite 219) remains damped until all four tines sing together.`;
        }
        const fresh = Boolean(game?.recordDiscovery?.('a27b_reed_board_complete'));
        return `FRAHM VIBRATING-REED TRUNK BOARD (4/4 REEDS IN D-MAJOR PHASE)${fresh ? ' [Discovery Logged]' : ''} — All four brass reeds (BH 145C · D4, PH 132 · F#4, PH A27B · A4, BH 254 · D5) plus the fifth Suite 219 Sum-Comb Reed blur into golden resonance behind the glass!`;
      },
    });

    group.add(g);
  }

  /**
   * Floor 1 Room 140F Landmark — University Registrar's 1908 Lamson Brass Pneumatic-Tube
   * Transcript Dispatch Station & Revolving Kardex Matriculation Drum.
   */
  _buildRegistrarPneumaticVault(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Mahogany-and-brass teller dispatch counter + felt receiving basket
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.82, 0.80), this.mats.mahogany);
    base.position.y = 0.41;
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.055, 0.88), this.mats.oak);
    counterTop.position.y = 0.848;
    const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(2.20, 0.028, 0.90), this.mats.brass);
    brassTrim.position.y = 0.805;
    g.add(base, counterTop, brassTrim);

    // Engraved brass dedication plaque (+20 mm proud of mahogany front face, all fillText maxWidth-guarded)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 112;
    const pCtx = pCanvas.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#211810';
      pCtx.fillRect(0, 0, 640, 112);
      pCtx.strokeStyle = '#d4a64a';
      pCtx.lineWidth = 5;
      pCtx.strokeRect(4, 4, 632, 104);
      pCtx.fillStyle = '#f5d98e';
      pCtx.font = 'bold 18px Georgia, serif';
      pCtx.textAlign = 'center';
      pCtx.fillText('OFFICE OF THE REGISTRAR · LAMSON PNEUMATIC VAULT (1908)', 320, 38, 608);
      pCtx.fillStyle = '#e5e7eb';
      pCtx.font = 'italic 15px Georgia, serif';
      pCtx.fillText('“My heart is in the work.” — Charter Matriculation & Transcript Dispatch', 320, 68, 608);
      pCtx.fillStyle = '#c8a048';
      pCtx.font = 'bold 12px "Courier New", monospace';
      pCtx.fillText('CARNEGIE TECHNICAL SCHOOLS · ROOM 140F SOUTH PAVILION', 320, 95, 608);
    }
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.132),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.36, metalness: 0.44 })
    );
    plaque.position.set(0, 0.50, 0.422);
    g.add(plaque);

    // 2. Left Wing (x = -0.62): Twin Brass & Glass Pneumatic Carrier Riser Tubes + Flying Canister + Y-Diverter & Regulator
    for (const [tx, isSight] of [[-0.78, true], [-0.46, false]]) {
      const breech = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.22, 14), this.mats.brass);
      breech.position.set(tx, 0.98, -0.10);
      const lowerTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.064, 0.064, 1.08, 14),
        isSight ? this.mats.glassTube : this.mats.copper
      );
      lowerTube.position.set(tx, 1.63, -0.10);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.04, 14), this.mats.brass);
      collar.position.set(tx, 2.18, -0.10);
      const upperRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 1.05, 14), this.mats.brass);
      upperRiser.position.set(tx, 2.72, -0.10);
      g.add(breech, lowerTube, collar, upperRiser);
    }

    // Physical brass Y-diverter throw lever & spoked Boyle launch-pressure throttle handwheel on left counter
    const diverterPivot = new THREE.Group();
    diverterPivot.position.set(-0.62, 0.90, 0.18);
    const divBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.03, 12), this.mats.darkIron);
    const divArm = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.18, 8), this.mats.brass);
    divArm.position.y = 0.09;
    const divKnob = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), this.mats.copper);
    divKnob.position.y = 0.18;
    diverterPivot.add(divBase, divArm, divKnob);
    g.add(diverterPivot);

    const throttleWheel = new THREE.Group();
    throttleWheel.position.set(-0.88, 0.92, 0.22);
    const thStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.09, 10), this.mats.brass);
    const thRim = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 18), this.mats.copper);
    thRim.rotation.x = Math.PI * 0.5;
    thRim.position.y = 0.045;
    const thSpoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.010, 0.014), this.mats.brass);
    thSpoke.position.y = 0.045;
    throttleWheel.add(thStem, thRim, thSpoke);
    g.add(throttleWheel);

    // Brass-and-leather transcript carrier capsule visible inside left glass sight-tube
    const capsule = new THREE.Group();
    capsule.position.set(-0.78, 1.20, -0.10);
    const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.18, 12), this.mats.brass);
    const capFeltT = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 12), this.mats.suitAccent);
    capFeltT.position.y = 0.085;
    const capFeltB = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 12), this.mats.suitAccent);
    capFeltB.position.y = -0.085;
    capsule.add(capBody, capFeltT, capFeltB);
    g.add(capsule);

    // 3. Center (x = +0.10): Revolving 6-Sided Kardex Matriculation Card Drum + 1908 Lamson Brass Rule Plate
    const kardexWheel = new THREE.Group();
    kardexWheel.position.set(0.08, 1.20, -0.04);
    const drumHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 6), this.mats.mahogany);
    drumHub.rotation.z = Math.PI * 0.5;
    kardexWheel.add(drumHub);
    for (let k = 0; k < 6; k++) {
      const ka = (k / 6) * Math.PI * 2;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.022, 0.14), this.mats.parchment);
      tray.position.set(0, Math.sin(ka) * 0.21, Math.cos(ka) * 0.21);
      tray.rotation.x = -ka;
      kardexWheel.add(tray);
    }
    for (const sx of [-0.22, 0.22]) {
      const stanchion = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.36, 0.08), this.mats.darkIron);
      stanchion.position.set(0.08 + sx, 1.07, -0.04);
      g.add(stanchion);
    }
    g.add(kardexWheel);

    // 1908 Lamson Pneumatic Boyle-Head & Seal Rule Plate mounted proud (+20 mm) on front-center oak counter
    const ruleCanv = document.createElement('canvas');
    ruleCanv.width = 448;
    ruleCanv.height = 192;
    const uCtx = ruleCanv.getContext('2d');
    if (uCtx) {
      uCtx.fillStyle = '#20180e';
      uCtx.fillRect(0, 0, 448, 192);
      uCtx.strokeStyle = '#d4a64a';
      uCtx.lineWidth = 4;
      uCtx.strokeRect(4, 4, 440, 184);
      uCtx.fillStyle = '#f5d98e';
      uCtx.font = 'bold 14px "Courier New", monospace';
      uCtx.fillText('LAMSON PNEUMATIC DISPATCH RULES (1908)', 16, 28, 416);
      uCtx.fillStyle = '#e2e8f0';
      uCtx.font = '13.5px Georgia, serif';
      uCtx.fillText('1. Active Riser Seal: Static line draw must', 16, 58, 416);
      uCtx.fillText('   lie in 6.0 – 15.0 PSI (0 = vented; >18 = capped).', 16, 82, 416);
      uCtx.fillText('2. Boyle Lift Head from Floor 1 Vault:', 16, 114, 416);
      uCtx.fillStyle = '#fde68a';
      uCtx.font = 'bold 13px "Courier New", monospace';
      uCtx.fillText('   P_launch = 4.0 + (2.5 × Floors Climbed) PSI', 16, 140, 416);
      uCtx.fillStyle = '#cbd5e1';
      uCtx.font = 'italic 12px Georgia, serif';
      uCtx.fillText('   (Floor 1 = +0 · Floor 2 = +1 · Floor 3 = +2)', 16, 168, 416);
    }
    const ruleTex = new THREE.CanvasTexture(ruleCanv);
    ruleTex.colorSpace = THREE.SRGBColorSpace;
    const rulePlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.22),
      new THREE.MeshStandardMaterial({
        map: ruleTex,
        roughness: 0.42,
        metalness: 0.46,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    rulePlate.position.set(0.08, 0.896, 0.26);
    rulePlate.rotation.x = -Math.PI * 0.5 + 0.14;
    g.add(rulePlate);

    const regLight = new THREE.PointLight('#ffe9ba', 0.30, 8.0);
    regLight.position.set(0.10, 1.96, 0.30);
    g.add(regLight);

    const TRUNKS = [
      { id: 'T1', short: 'T1 · PHIL 161F (FL 1)', dest: 'BH 161F · PHILOSOPHY EAST', floorNum: 1, climb: 0, drawPsi: 0.0 },
      { id: 'T2', short: 'T2 · DEAN 160 (FL 1)', dest: 'BH 160 · DEAN ARCHIVE DROP', floorNum: 1, climb: 0, drawPsi: 21.4 },
      { id: 'T3', short: 'T3 · HIST 236 (FL 2)', dest: 'BH 236 · UPPER ARCHIVE VAULT', floorNum: 2, climb: 1, drawPsi: 19.8 },
      { id: 'T4', short: 'T4 · SDS 321 (FL 3)', dest: 'PH 321 · SKY-GALLERY BASKET', floorNum: 3, climb: 2, drawPsi: 11.5 },
    ];
    const PRESSURES = [4.0, 6.5, 9.0, 11.5];

    // Start on T2 (capped 21.4 PSI) and 6.5 PSI regulator so neither control starts on the solution!
    const rState = {
      trunkIdx: 1,
      pressIdx: 1,
      inspectedTrunks: [false, true, false, false],
      solved: false,
      testedProgress: 0.20,
      verdict: 'INDEX KARDEX TRUNKS [1] & SET LAUNCH REGULATOR [2]',
      verdictCol: '#fde68a',
      shotTimer: 0,
      shotMode: 'idle', // 'rebound' | 'stall' | 'bounce' | 'deliver'
      gameRef: null,
    };

    const isRegSlipUnlocked = (game) => Boolean(game?.hasDiscovery?.('registrar_140f_charter_slip'));

    // 4. Right Wing (x = +0.74): Dynamic Backlit Matriculation & Trunk Manometer Readout (+18 mm proud)
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 512;
    rCanvas.height = 288;
    const rTex = new THREE.CanvasTexture(rCanvas);
    rTex.colorSpace = THREE.SRGBColorSpace;

    const drawRegistrarScreen = () => {
      const rCtx = rCanvas.getContext('2d');
      if (!rCtx) return;
      // Strict C09: physical 3D screen displays solved custody stamp ONLY for this traveler's personal evidence!
      const verified = isRegSlipUnlocked(rState.gameRef) || rState.solved;
      const tr = TRUNKS[rState.trunkIdx];
      const pSet = PRESSURES[rState.pressIdx];

      rCtx.fillStyle = '#0c1618';
      rCtx.fillRect(0, 0, 512, 288);
      rCtx.strokeStyle = verified ? '#4ade80' : '#d4a64a';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(4, 4, 504, 280);

      rCtx.fillStyle = '#f5d98e';
      rCtx.font = 'bold 16px "Courier New", monospace';
      rCtx.fillText('LAMSON TRUNK MANOMETER · VAULT 140F', 18, 32, 476);

      rCtx.strokeStyle = 'rgba(212, 166, 74, 0.30)';
      rCtx.beginPath(); rCtx.moveTo(18, 46); rCtx.lineTo(494, 46); rCtx.stroke();

      // Raw physical instrument measurements ONLY (zero OPEN/BLOCKED or right-pressure spoilers!)
      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = 'bold 14px "Courier New", monospace';
      rCtx.fillText(`TRUNK [1]     : ${tr.id} -> ${tr.dest}`, 18, 76, 476);
      rCtx.fillStyle = '#bae6fd';
      rCtx.fillText(`DESTINATION   : FLOOR ${tr.floorNum} (+${tr.climb} FLOORS ABOVE 140F)`, 18, 106, 476);
      rCtx.fillStyle = '#fef08a';
      rCtx.fillText(`STATIC DRAW   : ${tr.drawPsi.toFixed(1)} PSI (MANOMETER READOUT)`, 18, 136, 476);
      rCtx.fillStyle = '#cbd5e1';
      rCtx.fillText(`REGULATOR [2] : ${pSet.toFixed(1)} PSI LAUNCH HEAD ARMED`, 18, 166, 476);

      rCtx.strokeStyle = 'rgba(212, 166, 74, 0.30)';
      rCtx.beginPath(); rCtx.moveTo(18, 186); rCtx.lineTo(494, 186); rCtx.stroke();

      rCtx.fillStyle = verified ? '#4ade80' : rState.verdictCol;
      rCtx.font = 'bold 12.5px "Courier New", monospace';
      rCtx.fillText(
        verified ? '★ CAPSULE #19 RECEIVED IN PH 321 · RETURN RECEIPT IN BASKET' : rState.verdict,
        18,
        214,
        476
      );

      rCtx.fillStyle = '#94a3b8';
      rCtx.font = 'italic 13px Georgia, serif';
      if (verified) {
        rCtx.fillText('Twin-Campus Asset Roll certified; press [4] for return slip.', 18, 252, 476);
      } else {
        rCtx.fillText('Check 1908 brass rule plate on counter for seal & lift formula.', 18, 252, 476);
      }
      rTex.needsUpdate = true;
    };
    drawRegistrarScreen();

    const rMat = new THREE.MeshStandardMaterial({
      map: rTex,
      emissive: '#ffffff',
      emissiveMap: rTex,
      emissiveIntensity: 0.52,
      roughness: 0.34,
    });
    const rBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 0.18), this.mats.darkIron);
    rBox.position.set(0.74, 1.07, 0.02);
    const rFace = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.28), rMat);
    rFace.position.set(0.74, 1.07, 0.128);
    g.add(rBox, rFace);

    const registrarReturnSlip = {
      id: 'registrar_140f_twin_campus_custody_slip',
      from: 'Mechanical Time-Stamp Basket · Sky-Gallery 321 -> Vault 140F Return',
      to: 'Office of the University Registrar (Charter Property & Enrolment Roll)',
      date: 'Orbit 41,208 · Auto-Stamped Return Capsule #19 (9.0 PSI Boyle Lock)',
      subject: 'FORM 140-R — Twin-Campus Orbital Property Roll & Enrolment Extension',
      salutation: 'Carbon-Ribbon Receipt Ejected into Felt Basket 140F:',
      body: [
        '1. ACTIVE REAL-PROPERTY CUSTODY (SATURN L4 SECTOR): Per Charter Statute 1912-B, two original Hornbostel masonry structures remain carried on the active Carnegie Mellon Federation endowment roll—Building 01: Baker–Porter Hall (1.00 M₀ Primary), and Building 02: Hamerschlag Rotunda Cupola & Boiler Drum (0.31 M₀ Counter-Phase Anchor, carried as “Extended Field Apparatus at λ + 60.00°”).',
        '2. ADMINISTRATIVE HOLD ON SCRAP WRITE-OFF: Evacuation Directive 219-Omega does NOT terminate custody of Building 02 so long as at least one matriculated graduate fellow remains physically resident on campus.',
        '3. MATRICULATION FOOTNOTE (COURSE 80-599 · DISSERTATION): “Resident Fellow detected in BH 161D / Vault 140F. Leave-of-absence cancelled; library & four-deck laboratory keys remain valid pending return to Oakland.”',
      ],
      signoff: '— STAMPED BY LAMSON TIME-CLOCK #4 (PH 321 / VAULT 140F) —',
      postscript: 'Permanently logged in your personal investigation record — readable anytime via [4] at the Registrar Pneumatic Vault.',
      sourceTitle: 'Returned via pneumatic carrier from Floor 3 after routing Capsule #19 at 9.0 PSI Boyle lift head (Floor 1 · Room 140F).',
    };

    let curDrum = rState.trunkIdx * (Math.PI / 3);
    let prevParchVis = false;
    animators.push((t, dt) => {
      const fx = rState.gameRef?.collab?.getWorldEffect('registrar_140f_parchment');
      const fxStr = fx?.active ? fx.strength : 0;
      const isParch = fxStr > 0.02;
      if (isParch !== prevParchVis) {
        prevParchVis = isParch;
        if (!isParch && rState.solved) {
          rState.solved = false;
        }
        drawRegistrarScreen();
      }

      if (rState.shotTimer > 0) {
        rState.shotTimer = Math.max(0, rState.shotTimer - dt * 1.25);
        const phase = 1.0 - rState.shotTimer;
        let lift = 0;
        if (rState.shotMode === 'deliver') {
          // Rockets cleanly all the way up the glass sight-tube into the upper brass trunk, then return capsule drops in!
          lift = phase < 0.62 ? (phase / 0.62) * 1.02 : (1.0 - (phase - 0.62) / 0.38) * 1.02;
        } else if (rState.shotMode === 'rebound') {
          // Clangs sharply off dead-headed gate at +0.34 m and drops back
          lift = phase < 0.25 ? (phase / 0.25) * 0.34 : Math.max(0, (1.0 - (phase - 0.25) / 0.45) * 0.34);
        } else if (rState.shotMode === 'stall') {
          // Climbs sluggishly to +0.52 m, stalls, and sighs back down
          lift = Math.sin(phase * Math.PI) * 0.52;
        } else if (rState.shotMode === 'bounce') {
          // Over-velocity bounce off upper arrestor spring!
          lift = phase < 0.35 ? (phase / 0.35) * 0.96 : Math.abs(Math.cos((phase - 0.35) * 7.0)) * (1.0 - phase) * 0.96;
        }
        capsule.position.y = 1.18 + Math.max(0, lift);
      } else {
        capsule.position.y = 1.18 + 0.012 * Math.sin(t * 2.4);
      }

      const goalDrum = rState.trunkIdx * (Math.PI / 3);
      curDrum += (goalDrum - curDrum) * Math.min(1, dt * 5.5);
      kardexWheel.rotation.x = curDrum;

      const goalDiv = (rState.trunkIdx - 1.5) * 0.26;
      diverterPivot.rotation.z += (goalDiv - diverterPivot.rotation.z) * Math.min(1, dt * 9.0);
      const goalWheel = rState.pressIdx * (Math.PI * 0.45);
      throttleWheel.rotation.y += (goalWheel - throttleWheel.rotation.y) * Math.min(1, dt * 9.0);
      regLight.intensity = 0.28 + fxStr * 1.40;
    });

    const cycleTrunk = (sound, game) => {
      rState.gameRef = game || rState.gameRef;
      rState.trunkIdx = (rState.trunkIdx + 1) % TRUNKS.length;
      rState.inspectedTrunks[rState.trunkIdx] = true;
      rState.solved = false;
      if (!rState.solved) {
        rState.testedProgress = 0.16 + rState.inspectedTrunks.filter(Boolean).length * 0.08;
      }
      const tr = TRUNKS[rState.trunkIdx];
      rState.verdict = `${tr.id} SELECTED: DRAW ${tr.drawPsi.toFixed(1)} PSI · DEST FLOOR ${tr.floorNum}`;
      rState.verdictCol = '#bae6fd';
      drawRegistrarScreen();
      sound?.playClockTick?.();
      return `KARDEX TRUNK [1]: ${tr.short} — Manometer reads ${tr.drawPsi.toFixed(1)} PSI static draw; destination is Floor ${tr.floorNum} (+${tr.climb} floors above Floor 1).`;
    };

    const cyclePressure = (sound, game) => {
      rState.gameRef = game || rState.gameRef;
      rState.pressIdx = (rState.pressIdx + 1) % PRESSURES.length;
      rState.solved = false;
      const pSet = PRESSURES[rState.pressIdx];
      rState.verdict = `LAUNCH REGULATOR ARMED AT ${pSet.toFixed(1)} PSI (PRESS [3] TO FIRE)`;
      rState.verdictCol = '#fde68a';
      drawRegistrarScreen();
      sound?.playClockTick?.();
      return `BOYLE LAUNCH REGULATOR [2]: ${pSet.toFixed(1)} PSI armed on breech throttle. Press [3] Fire Capsule to test dispatch.`;
    };

    const fireCapsule = (sound, game) => {
      rState.gameRef = game || rState.gameRef;
      const tr = TRUNKS[rState.trunkIdx];
      const pSet = PRESSURES[rState.pressIdx];

      if (tr.drawPsi <= 0.5) {
        rState.shotTimer = 0.35;
        rState.shotMode = 'rebound';
        rState.testedProgress = 0.32;
        rState.verdict = 'VACUUM INTERLOCK: TRUNK 1 VENTED (0.0 PSI AT BH 161F)!';
        rState.verdictCol = '#f87171';
        drawRegistrarScreen();
        sound?.playLeverClunk?.();
        return 'VACUUM SAFETY PAWL LOCKED (TRUNK 1 · BH 161F = 0.0 PSI) — Riser #1 is vented to hard vacuum (the asteroid-breached Philosophy office down the hall)! Check Rule 1 on the counter plate: select a trunk holding 6.0–15.0 PSI steady draw.';
      }

      if (sound?.playPneumaticDispatch) sound.playPneumaticDispatch();
      else sound?.playLeverClunk?.();

      if (tr.drawPsi > 18.0) {
        rState.shotTimer = 1.0;
        rState.shotMode = 'rebound';
        rState.testedProgress = 0.44;
        rState.verdict = `DEAD-HEAD REBOUND: ${tr.id} CAPPED AT ${tr.drawPsi.toFixed(1)} PSI (>18)!`;
        rState.verdictCol = '#fb923c';
        drawRegistrarScreen();
        return `DEAD-HEAD GATE REBOUND (${tr.short} · ${tr.drawPsi.toFixed(1)} PSI) — Capsule clanged off an evacuation-capped basket (> 18.0 PSI)! Index [1] Kardex Drum to find an uncapped trunk drawing 6.0–15.0 PSI.`;
      }

      const reqPsi = 4.0 + 2.5 * tr.climb;
      if (pSet < reqPsi - 0.1) {
        rState.shotTimer = 1.0;
        rState.shotMode = 'stall';
        rState.testedProgress = 0.68;
        rState.verdict = `STALLED MID-RISER: ${pSet.toFixed(1)} PSI INSUFFICIENT FOR +${tr.climb} FL!`;
        rState.verdictCol = '#fbbf24';
        drawRegistrarScreen();
        return `CAPSULE STALLED IN GLASS RISER (${pSet.toFixed(1)} PSI ON +${tr.climb}-FLOOR CLIMB) — Uncapped trunk found, but lift head dropped short of Floor ${tr.floorNum}! Compute P_launch = 4.0 + (2.5 × ${tr.climb}) PSI from Rule 2.`;
      }

      if (pSet > reqPsi + 0.1) {
        rState.shotTimer = 1.0;
        rState.shotMode = 'bounce';
        rState.testedProgress = 0.74;
        rState.verdict = `ARRESTOR BOUNCE: ${pSet.toFixed(1)} PSI EXCEEDS BOYLE HEAD!`;
        rState.verdictCol = '#fbbf24';
        drawRegistrarScreen();
        return `FELT ARRESTOR REBOUND (${pSet.toFixed(1)} PSI OVER-PRESSURE) — ${tr.drawPsi.toFixed(1)} PSI is the line’s static flow draw, not its Boyle lift head! Compute P_launch = 4.0 + (2.5 × ${tr.climb} floors) from Rule 2 on the counter plate.`;
      }

      // Solved! Trunk 4 (11.5 PSI steady draw, +2 floors) + 9.0 PSI Boyle Lift Head
      rState.solved = true;
      rState.shotTimer = 1.0;
      rState.shotMode = 'deliver';
      rState.testedProgress = 1.0;
      rState.verdict = '★ DELIVERED TO PH 321 AT 9.0 PSI · RETURN CAPSULE ARRIVED!';
      rState.verdictCol = '#4ade80';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('registrar_140f_charter_slip'));
      drawRegistrarScreen();
      sound?.playDiscoveryMotif?.() || sound?.playLiftBell?.();
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('registrar_140f_parchment', {
          preset: 'archival_parchment',
          level: 0.94,
          durSec: 420,
          mode: 1,
          floor: '1',
          room: '140F',
          label: 'Lamson Pneumatic Dispatch (140F)',
          toast: `Registrar Vault 140F${who} routed Capsule #19 up the 9.0 PSI riser — warm archival lamp-glow fills the halls…`,
          by: game.travelerName || '',
        });
      }
      return `LAMSON PNEUMATIC VAULT (TRUNK 4 · PH 321 · 9.0 PSI BOYLE HEAD) — Capsule #19 shoots cleanly two decks up to Sky-Gallery 321, bathing all 8 decks in warm archival parchment glow for 7 minutes AND${newlyUnlocked ? ' newly' : ''} returning Form 140-R into the counter basket [4]!`;
    };

    const openReturnSlip = (sound, game) => {
      rState.gameRef = game || rState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isRegSlipUnlocked(game)) {
        return 'Felt return basket is empty — inspect the Kardex trunks [1] against the 1908 Lamson brass rule plate, set Boyle launch head [2], and fire Capsule #19 [3]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(registrarReturnSlip);
      return 'Opened Registrar Return Capsule Receipt (Form 140-R).';
    };

    const inspectRegistrarIntro = (sound, game) => {
      rState.gameRef = game || rState.gameRef;
      sound?.playClockTick?.();
      return 'LAMSON PNEUMATIC VAULT (ROOM 140F · 1908) — Read the brass Lamson Dispatch Rules on the oak counter: index [1] Kardex Drum to find an uncapped trunk (6.0–15.0 PSI draw), set [2] Boyle Launch Head for its floor climb, and fire [3]!';
    };

    interactables.push({
      x,
      y: y + 1.18,
      z,
      radius: 2.9,
      inspectObj: g,
      label: 'Dispatch Registrar Pneumatic Carrier Capsule',
      customInspect: {
        kicker: 'PNEUMATIC ROUTING MINIGAME · REGISTRAR VAULT 140F',
        title: '1908 Lamson Brass Pneumatic-Tube & Kardex Vault',
        fyOffset: 1.10,
        pitch: -0.18,
        dist: 1.18,
        operateLabel: 'Fire Pneumatic Capsule [Space]',
      },
      minigame: {
        id: 'registrar_140f',
        fxId: 'registrar_140f_parchment',
        getControls: (game) => {
          rState.gameRef = game || rState.gameRef;
          const fx = game?.collab?.getWorldEffect('registrar_140f_parchment');
          const mySlip = isRegSlipUnlocked(game);
          const verifiedNow = (fx?.active && mySlip) || rState.solved;
          const tr = TRUNKS[rState.trunkIdx];
          const pSet = PRESSURES[rState.pressIdx];
          let status = `${tr.short} (Draw ${tr.drawPsi.toFixed(1)} PSI) · Reg ${pSet.toFixed(1)} PSI`;
          if (fx?.active && mySlip) {
            status = `CAPSULE #19 DELIVERED (${fx.remainSec}s) · Archival glow active & Form 140-R unlocked [4]`;
          } else if (fx?.active && !mySlip) {
            status = `SHARED ARCHIVAL GLOW (${fx.remainSec}s) · Your Return Basket Empty — Route Capsule #19 & Press [3]!`;
          } else {
            status += ` · ${rState.verdict}`;
          }
          return {
            status,
            meter: {
              value: verifiedNow ? 1.0 : rState.testedProgress,
              zoneMin: 0.90,
              zoneMax: 1.00,
              color: verifiedNow
                ? 'linear-gradient(90deg, #fbbf24, #4ade80)'
                : 'linear-gradient(90deg, #b45309, #fde68a)',
              label: `${tr.id} · ${pSet.toFixed(1)} PSI`,
            },
            buttons: [
              {
                key: '1',
                label: `Trunk: ${tr.short}`,
                onClick: cycleTrunk,
              },
              {
                key: '2',
                label: `Regulator: ${pSet.toFixed(1)} PSI`,
                onClick: cyclePressure,
              },
              {
                key: '3',
                label: 'Fire Pneumatic Capsule',
                active: !rState.solved,
                onClick: fireCapsule,
              },
              {
                key: '4',
                label: mySlip ? '★ Read Form 140-R Slip' : 'Return Basket (Empty)',
                active: mySlip,
                onClick: openReturnSlip,
              },
            ],
          };
        },
      },
      action: (sound, game) => (game?.inspectState?.active ? fireCapsule(sound, game) : inspectRegistrarIntro(sound, game)),
    });

    group.add(g);
  }

  /**
   * Floor 2 Room 233A Landmark — Porter Garnett's 1923 "Laboratory Press" Cast-Iron
   * Albion Hand Press, Hinged Rag-Paper Tympan & California Lead-Type Job Case (CMU Press).
   */
  _buildLaboratoryPressAlbion(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Cast-iron Albion staple frame + gilded brass Acorn counterweight finial
    for (const fx of [-0.42, 0.42]) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.72), this.mats.darkIron);
      foot.position.set(fx, 0.04, -0.08);
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.66, 0.16), this.mats.darkIron);
      cheek.position.set(fx, 0.91, -0.08);
      g.add(foot, cheek);
    }
    const crossHead = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.16, 0.22), this.mats.darkIron);
    crossHead.position.set(0, 1.78, -0.08);
    const acornFinial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), this.mats.brass);
    acornFinial.scale.set(1.0, 1.35, 1.0);
    acornFinial.position.set(0, 1.98, -0.08);
    g.add(crossHead, acornFinial);

    // Sliding Rounce rails + movable carriage + iron coffin bed + descending cast-iron platen
    for (const rx of [-0.26, 0.26]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 1.48), this.mats.darkIron);
      rail.position.set(rx, 0.80, 0.22);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.76, 8), this.mats.darkIron);
      leg.position.set(rx, 0.38, 0.84);
      g.add(rail, leg);
    }

    const carriageGroup = new THREE.Group();
    g.add(carriageGroup);
    const coffinBed = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.84), this.mats.mercury);
    coffinBed.position.set(0, 0.86, 0.18);
    carriageGroup.add(coffinBed);

    // Locked cast-iron type chase & inked lead-type columns inside the coffin bed (+16 mm proud of bed top y=0.89)
    const chaseRim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.024, 0.62), this.mats.darkIron);
    chaseRim.position.set(0, 0.902, 0.18);
    const leadTypeBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.030, 0.48),
      new THREE.MeshStandardMaterial({ color: '#2b2d34', roughness: 0.36, metalness: 0.78 })
    );
    leadTypeBlock.position.set(0, 0.906, 0.18);
    carriageGroup.add(chaseRim, leadTypeBlock);

    // Sliding Brass Type-High Bridge Micrometer & Rag Hygrometer Arch across the coffin bed
    const gaugeBridge = new THREE.Group();
    gaugeBridge.position.set(0, 0.92, 0.36);
    for (const sx of [-0.28, 0.28]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.11, 0.036), this.mats.brass);
      post.position.set(sx, 0.045, 0);
      gaugeBridge.add(post);
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.024, 0.032), this.mats.brass);
    crossBeam.position.set(0, 0.095, 0);
    const microSpindle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.008, 0.11, 10), this.mats.mercury);
    microSpindle.position.set(0, 0.068, 0);
    const microThimble = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.036, 12), this.mats.copper);
    microThimble.position.set(0, 0.128, 0);
    gaugeBridge.add(crossBeam, microSpindle, microThimble);
    carriageGroup.add(gaugeBridge);

    const platenGroup = new THREE.Group();
    platenGroup.position.set(0, 1.18, -0.08);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.52, 12), this.mats.mercury);
    piston.position.y = 0.28;
    const platen = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.055, 0.50), this.mats.darkIron);
    platenGroup.add(piston, platen);
    g.add(platenGroup);

    // Swinging Devil's-Tail Brass-Handled Toggle Lever Bar
    const barPivot = new THREE.Group();
    barPivot.position.set(0.42, 1.32, -0.08);
    const leverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.82, 10), this.mats.brass);
    leverArm.rotation.z = Math.PI * 0.5;
    leverArm.position.set(-0.32, 0, 0.24);
    leverArm.rotation.y = 0.58;
    const woodGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.22, 10), this.mats.mahogany);
    woodGrip.rotation.z = Math.PI * 0.5;
    woodGrip.position.set(-0.62, 0, 0.44);
    woodGrip.rotation.y = 0.58;
    barPivot.add(leverArm, woodGrip);
    g.add(barPivot);

    // Hinged Parchment Tympan Frame + Dynamic Proof Broadside (+18 mm proud, polygonOffset -2)
    const tympanPivot = new THREE.Group();
    tympanPivot.position.set(0, 0.90, 0.58);
    const tympanFrame = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.56, 0.022), this.mats.oak);
    tympanFrame.position.y = 0.28;
    tympanPivot.add(tympanFrame);

    const FORME_SPECS = [
      { id: '14-pt Caslon',  short: 'FORME I · 14-PT CASLON',   hMm: 23.22, ragMm: 0.38, rhPct: 38 },
      { id: '18-pt Goudy',   short: 'FORME II · 18-PT GOUDY',   hMm: 23.32, ragMm: 0.44, rhPct: 56 },
      { id: '24-pt Lutetia', short: 'FORME III · 24-PT LUTETIA', hMm: 23.46, ragMm: 0.50, rhPct: 68 },
    ];
    const PACKING_SPECS = [
      { id: '0.24 mm (2-ply)', mm: 0.24, desc: '2-ply Tissue' },
      { id: '0.40 mm (3-ply)', mm: 0.40, desc: '3-ply Newsprint' },
      { id: '0.56 mm (4-ply)', mm: 0.56, desc: '4-ply Silk & Bristol' },
      { id: '0.72 mm (6-ply)', mm: 0.72, desc: '6-ply Cambric' },
    ];
    const THROAT_MM = 24.20;
    const TARGET_TOTAL_MM = 24.32; // +0.12 mm crisp cotton-rag serif kiss-bite

    const aState = {
      formeIdx: 0,
      packIdx: 1,
      gauged: [false, false, false],
      solved: false,
      verdict: 'DROP [2] TYPE-HIGH MICROMETER BEFORE PULLING BAR',
      verdictCol: '#fde68a',
      pullAnim: 0,
      gaugeAnim: 0,
      gameRef: null,
    };

    const isAlbionColophonUnlocked = (game) => Boolean(game?.hasDiscovery?.('albion_233a_garnett_colophon'));

    const bCanvas = document.createElement('canvas');
    bCanvas.width = 384;
    bCanvas.height = 512;
    const bCtx = bCanvas.getContext('2d');
    const bTex = new THREE.CanvasTexture(bCanvas);
    bTex.colorSpace = THREE.SRGBColorSpace;

    const drawBroadsideProof = (crispLocked) => {
      if (!bCtx) return;
      bCtx.fillStyle = crispLocked ? '#f7f0e2' : '#ece3d0';
      bCtx.fillRect(0, 0, 384, 512);
      bCtx.strokeStyle = crispLocked ? '#8b261d' : 'rgba(139, 38, 29, 0.42)';
      bCtx.lineWidth = crispLocked ? 6 : 3;
      bCtx.strokeRect(18, 18, 348, 476);
      bCtx.textAlign = 'center';

      if (crispLocked) {
        bCtx.fillStyle = '#8b261d';
        bCtx.font = 'bold 22px Georgia, serif';
        bCtx.fillText('THE LABORATORY PRESS', 192, 68, 324);
        bCtx.fillStyle = '#181410';
        bCtx.font = 'italic 15.5px Georgia, serif';
        bCtx.fillText('Carnegie Institute of Technology · MCMXXIII', 192, 102, 324);
        bCtx.font = '15px Georgia, serif';
        bCtx.fillText('“That fine printing is an art disciplined', 192, 166, 324);
        bCtx.fillText('by proportion, sharp impression, and', 192, 194, 324);
        bCtx.fillText('the patience of the hand press.”', 192, 222, 324);
        bCtx.fillStyle = '#8b261d';
        bCtx.font = 'bold 13.5px Georgia, serif';
        bCtx.fillText('PORTER GARNETT, MASTER OF THE PRESS', 192, 282, 324);
        bCtx.fillStyle = '#1e293b';
        bCtx.font = 'bold 12px "Courier New", monospace';
        bCtx.fillText('SPECIMEN NO. 219 · +0.12 mm KISS-BITE', 192, 344, 324);
        bCtx.fillText('18-PT GOUDY GARAMOND · 56% RH WHATMAN RAG', 192, 372, 324);
        bCtx.fillStyle = '#8b261d';
        bCtx.fillText('WATERMARK: 2 · 3 · 5 · 7 · 11  :  13', 192, 404, 324);
      } else {
        bCtx.fillStyle = 'rgba(40, 36, 32, 0.48)';
        bCtx.font = 'bold 21px Georgia, serif';
        bCtx.fillText('THE LABORATORY PRESS', 192, 68, 324);
        bCtx.font = 'italic 14.5px Georgia, serif';
        bCtx.fillText('TRIAL PROOF — UNCALIBRATED TYMPAN', 192, 104, 324);
        bCtx.fillStyle = 'rgba(60, 54, 48, 0.44)';
        bCtx.font = '14.5px Georgia, serif';
        bCtx.fillText('“Serifs salted or bruised until forme', 192, 174, 324);
        bCtx.fillText('height, Whatman dampness, and silk', 192, 202, 324);
        bCtx.fillText('tympan packing match the chill stop.”', 192, 230, 324);
        bCtx.fillStyle = '#7f1d1d';
        bCtx.font = 'bold 12px "Courier New", monospace';
        bCtx.fillText('GAUGE FORME [2] & PACK TYMPAN [3]', 192, 336, 324);
        bCtx.fillText('SEE GARNETT RULE PLATE ON TYPE STAND ->', 192, 366, 324);
      }
      bTex.needsUpdate = true;
    };
    drawBroadsideProof(false);

    const broadside = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.44),
      new THREE.MeshStandardMaterial({
        map: bTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    broadside.position.set(0, 0.28, -0.029);
    broadside.rotation.y = Math.PI;
    tympanPivot.add(broadside);
    tympanPivot.rotation.x = -0.36;
    g.add(tympanPivot);

    // 2. Adjacent Slanted California Lead-Type Job Case Stand (x = +0.94) + Rule Plate & Live Micrometer Slate
    const caseStand = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.88, 0.54), this.mats.mahogany);
    caseStand.position.set(0.94, 0.44, 0.12);
    const typeCase = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.05, 0.58), this.mats.oak);
    typeCase.position.set(0.94, 0.94, 0.12);
    typeCase.rotation.x = 0.28;
    const brayer = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.24, 12), this.mats.copper);
    brayer.rotation.z = Math.PI * 0.5;
    brayer.position.set(0.94, 0.96, 0.34);
    g.add(caseStand, typeCase, brayer);

    // Upper Easel on Job Case: Engraved 1923 Porter Garnett Impression Rule Plate (+22 mm proud, polygonOffset -2)
    const rCanv = document.createElement('canvas');
    rCanv.width = 512;
    rCanv.height = 288;
    const rCtx = rCanv.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#201812';
      rCtx.fillRect(0, 0, 512, 288);
      rCtx.strokeStyle = '#d4a64a';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(8, 8, 496, 272);
      rCtx.fillStyle = '#f5d98e';
      rCtx.font = 'bold 16px Georgia, serif';
      rCtx.textAlign = 'center';
      rCtx.fillText('THE LABORATORY PRESS · IMPRESSION RULES (1923)', 256, 36, 472);
      rCtx.textAlign = 'left';
      rCtx.fillStyle = '#fef3c7';
      rCtx.font = 'bold 13.5px "Courier New", monospace';
      rCtx.fillText('RULE 1 — ALBION CHILL-TOGGLE KISS-BITE:', 24, 74, 464);
      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = '13px "Courier New", monospace';
      rCtx.fillText('• Platen dead-center throat = 24.20 mm', 28, 98, 456);
      rCtx.fillText('• Target serif bite = +0.12 mm -> Total 24.32 mm:', 28, 120, 456);
      rCtx.fillStyle = '#7dd3fc';
      rCtx.font = 'bold 13.5px "Courier New", monospace';
      rCtx.fillText('  H_forme + T_rag + T_packing = 24.32 mm', 28, 144, 456);
      rCtx.fillStyle = '#fef3c7';
      rCtx.fillText('RULE 2 — DAMPED WHATMAN COTTON RAG:', 24, 184, 464);
      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = '13px "Courier New", monospace';
      rCtx.fillText('• Sheet humidity must lie in 52% – 60% RH', 28, 208, 456);
      rCtx.fillText('• < 50% RH: stiff dry fiber rejects vermilion ink', 28, 230, 456);
      rCtx.fillText('• > 64% RH: over-soaked rag feathers & squashes', 28, 252, 456);
    }
    const rTex = new THREE.CanvasTexture(rCanv);
    rTex.colorSpace = THREE.SRGBColorSpace;
    const ruleBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.38, 0.022), this.mats.brass);
    ruleBack.position.set(0.94, 1.38, -0.06);
    const ruleFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.64, 0.35),
      new THREE.MeshStandardMaterial({
        map: rTex,
        roughness: 0.42,
        metalness: 0.36,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    ruleFace.position.set(0.94, 1.38, -0.042);
    g.add(ruleBack, ruleFace);

    // Lower Sloped Gauge Slate on Job Case: Live Raw Micrometer & Rag Hygrometer Readout (strict C05 & C09)
    const gCanv = document.createElement('canvas');
    gCanv.width = 512;
    gCanv.height = 288;
    const gCtx = gCanv.getContext('2d');
    const gTex = new THREE.CanvasTexture(gCanv);
    gTex.colorSpace = THREE.SRGBColorSpace;

    const drawGaugeSlate = () => {
      if (!gCtx) return;
      const personalDone = isAlbionColophonUnlocked(aState.gameRef) || aState.solved;
      const fm = FORME_SPECS[aState.formeIdx];
      const pk = PACKING_SPECS[aState.packIdx];
      const isProbed = aState.gauged[aState.formeIdx];

      gCtx.fillStyle = '#0c1518';
      gCtx.fillRect(0, 0, 512, 288);
      gCtx.strokeStyle = personalDone ? '#ef4444' : '#c89e4c';
      gCtx.lineWidth = 4;
      gCtx.strokeRect(8, 8, 496, 272);

      gCtx.fillStyle = '#fde68a';
      gCtx.font = 'bold 15px "Courier New", monospace';
      gCtx.textAlign = 'left';
      gCtx.fillText(`BED CHASE: ${fm.short}`, 22, 38, 468);

      gCtx.fillStyle = isProbed ? '#a7f3d0' : '#94a3b8';
      gCtx.font = 'bold 14.5px "Courier New", monospace';
      if (isProbed) {
        gCtx.fillText(`• Forme Height H_forme : ${fm.hMm.toFixed(2)} mm`, 24, 78, 464);
        gCtx.fillText(`• Whatman Rag  T_rag   : ${fm.ragMm.toFixed(2)} mm`, 24, 108, 464);
        gCtx.fillText(`• Sheet Hygrometer     : ${fm.rhPct}% RH`, 24, 138, 464);
      } else {
        gCtx.fillText('• Forme Height H_forme : [UNGAUGED — DROP [2]]', 24, 78, 464);
        gCtx.fillText('• Whatman Rag  T_rag   : [UNGAUGED — DROP [2]]', 24, 108, 464);
        gCtx.fillText('• Sheet Hygrometer     : [UNGAUGED — DROP [2]]', 24, 138, 464);
      }

      gCtx.fillStyle = '#7dd3fc';
      gCtx.fillText(`• Armed Tympan Packing : ${pk.mm.toFixed(2)} mm (${pk.desc})`, 24, 176, 464);

      gCtx.strokeStyle = 'rgba(200, 158, 76, 0.35)';
      gCtx.lineWidth = 1.5;
      gCtx.beginPath(); gCtx.moveTo(20, 198); gCtx.lineTo(492, 198); gCtx.stroke();

      gCtx.fillStyle = personalDone ? '#fca5a5' : aState.verdictCol;
      gCtx.font = 'bold 13px "Courier New", monospace';
      gCtx.fillText(
        personalDone ? '★ SPECIMEN NO. 219 PULLED (+0.12 mm · 56% RH) ★' : aState.verdict,
        22,
        232,
        468
      );
      gCtx.fillStyle = '#cbd5e1';
      gCtx.font = '12px "Courier New", monospace';
      gCtx.fillText('THROAT: 24.20 mm · TARGET STACK: 24.32 mm · 52–60% RH', 22, 260, 468);
      gTex.needsUpdate = true;
    };
    drawGaugeSlate();

    const gaugeSlate = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.38),
      new THREE.MeshStandardMaterial({
        map: gTex,
        emissive: '#ffffff',
        emissiveMap: gTex,
        emissiveIntensity: 0.24,
        roughness: 0.55,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    gaugeSlate.rotation.x = -Math.PI * 0.5 + 0.28;
    gaugeSlate.position.set(0.94, 0.985, 0.10);
    g.add(gaugeSlate);

    const garnettColophonDoc = {
      id: 'albion_233a_porter_garnett_colophon',
      from: 'Porter Garnett, Master of The Laboratory Press · Room 233A (CMU Press)',
      to: 'Colophon Proof No. 219 — Twin-Campus Cotton-Rag Indenture Archive',
      date: 'MCMXXIII / Orbit 41,208 · Hand-Pulled on Cast-Iron Albion Press',
      subject: 'SPECIMEN NO. 219 — On the Printing of the L4 Twin-Anchor Charter & Prime Watermark',
      salutation: 'Pressman’s Colophon Note (Clipped Under the Tympan Frisket):',
      body: [
        '1. WHY DAMP RAG & +0.12 MM KISS-BITE MATTER: Lead foundry type cast to 0.918 inch (23.32 mm) cannot be bullied into dry paper. Only Whatman rag conditioned to 56% relative humidity softens its cotton sizing enough for four plies of silk-and-bristol packing (0.56 mm) to bite the 18-pt Goudy Garamond serifs cleanly over the Albion’s 24.20 mm chill toggle without bruising the counterforms.',
        '2. THE TWIN-CAMPUS INDENTURE (233A <-> 140F): Before Baker–Porter and the 1912 Hamerschlag Cupola lifted out of Schenley Park, this press pulled the two-part rag indenture deposited in the Registrar’s Lamson vault downstairs in 140F. Look through our mould-made sheet against the lamp: woven into the wire dandy-roll is the prime harmonic watermark 2 · 3 · 5 · 7 · 11 : 13—five outbound intervals on the Baker–Porter half, answered by thirteen on the cupola half.',
        '3. COLOPHON FOR LATECOMERS: Whoever pulls a clean proof on this bed after the tugs depart has steadied hand and eye enough to keep the halls. Leave the tympan latched open so the linseed and Venetian vermilion cure evenly in the corridor draft.',
      ],
      signoff: '— FINIS · IMPRESSUM IN OFFICINA LABORATORII · ROOM 233A —',
      postscript: 'Permanently logged in your personal station record — readable anytime via [5] without re-packing the tympan.',
      sourceTitle: 'Hand-pulled on Porter Garnett’s 1923 Albion Hand Press in The Laboratory Press (Floor 2 · Room 233A).',
    };

    const cycleForme = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      aState.formeIdx = (aState.formeIdx + 1) % FORME_SPECS.length;
      const fm = FORME_SPECS[aState.formeIdx];
      aState.verdict = aState.gauged[aState.formeIdx]
        ? `LOADED ${fm.id.toUpperCase()} (H=${fm.hMm.toFixed(2)} mm · ${fm.rhPct}% RH)`
        : `LOADED ${fm.id.toUpperCase()} — DROP [2] MICROMETER TO GAUGE`;
      aState.verdictCol = '#fde68a';
      drawGaugeSlate();
      sound?.playClockTick?.();
      return `LOCKED CHASE IN COFFIN BED: ${fm.short} — ${aState.gauged[aState.formeIdx] ? `Previously gauged at H_forme = ${fm.hMm.toFixed(2)} mm, T_rag = ${fm.ragMm.toFixed(2)} mm, ${fm.rhPct}% RH.` : 'Ungauged; slide [2] Type-High Micrometer across the bed before pulling the bar.'}`;
    };

    const gaugeForme = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      aState.gauged[aState.formeIdx] = true;
      aState.gaugeAnim = 1.0;
      const fm = FORME_SPECS[aState.formeIdx];
      aState.verdict = `GAUGED: H=${fm.hMm.toFixed(2)} mm · T_rag=${fm.ragMm.toFixed(2)} mm · ${fm.rhPct}% RH`;
      aState.verdictCol = '#6ee7b7';
      drawGaugeSlate();
      sound?.playClockTick?.();
      return `MICROMETER & HYGROMETER READING (${fm.short}) — Forme Height H_forme = ${fm.hMm.toFixed(2)} mm · Whatman Rag T_rag = ${fm.ragMm.toFixed(2)} mm · Sheet Humidity = ${fm.rhPct}% RH.`;
    };

    const cyclePacking = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      aState.packIdx = (aState.packIdx + 1) % PACKING_SPECS.length;
      const pk = PACKING_SPECS[aState.packIdx];
      aState.verdict = `ARMED TYMPAN PACKING: ${pk.mm.toFixed(2)} mm (${pk.desc.toUpperCase()})`;
      aState.verdictCol = '#7dd3fc';
      drawGaugeSlate();
      sound?.playClockTick?.();
      return `INSERTED TYMPAN PACKING: ${pk.mm.toFixed(2)} mm (${pk.desc}).`;
    };

    const pullAlbionBar = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      const fm = FORME_SPECS[aState.formeIdx];
      const pk = PACKING_SPECS[aState.packIdx];

      if (!aState.gauged[aState.formeIdx]) {
        aState.verdict = 'PLATEN INTERLOCK: GAUGE FORME [2] BEFORE PULLING!';
        aState.verdictCol = '#fca5a5';
        drawGaugeSlate();
        sound?.playClockTick?.();
        return `ALBION PLATEN STOP INTERLOCK — ${fm.short} has not been gauged yet! Drop [2] Type-High Micrometer first so an unknown chase height cannot crack the chill toggle.`;
      }

      aState.pullAnim = 1.0;
      if (sound?.playLetterpressPull) sound.playLetterpressPull();
      else sound?.playLeverClunk?.();

      const totalMm = +(fm.hMm + fm.ragMm + pk.mm).toFixed(2);
      const biteMm = +(totalMm - THROAT_MM).toFixed(2);

      // Check Rule 1 first so under/over-packed pulls report physical impression mechanics,
      // while Forme I + 0.72 mm (+0.12 mm bite!) springs the Rule 2 dry-rag (38% RH) ink-rejection trap!
      if (totalMm < TARGET_TOTAL_MM - 0.03) {
        aState.solved = false;
        aState.verdict = `SALTED GRAY PROOF: STACK ${totalMm.toFixed(2)} mm < 24.32 mm!`;
        aState.verdictCol = '#fbbf24';
        drawGaugeSlate();
        drawBroadsideProof(false);
        return `FAINT SALTED IMPRESSION (Total stack ${totalMm.toFixed(2)} mm, bite ${biteMm >= 0 ? '+' : ''}${biteMm.toFixed(2)} mm vs +0.12 mm target) — Platen stopped at 24.20 mm before the serifs bit cleanly into the rag! Compute T_packing = 24.32 − (${fm.hMm.toFixed(2)} + ${fm.ragMm.toFixed(2)}).`;
      }

      if (totalMm > TARGET_TOTAL_MM + 0.03) {
        aState.solved = false;
        aState.verdict = `BRUISED SERIFS: STACK ${totalMm.toFixed(2)} mm > 24.32 mm!`;
        aState.verdictCol = '#fbbf24';
        drawGaugeSlate();
        drawBroadsideProof(false);
        return `PUNCH-THROUGH OVER-IMPRESSION (Total stack ${totalMm.toFixed(2)} mm, bite +${biteMm.toFixed(2)} mm > +0.12 mm target) — Excess tympan packing bruised the lead hairlines! Reduce [3] Tympan Packing to hit 24.32 mm.`;
      }

      // Stack height hit 24.32 mm (+0.12 mm bite)! Now check Rule 2 (52% - 60% RH Whatman rag moisture)!
      if (fm.rhPct < 52 || fm.rhPct > 60) {
        aState.solved = false;
        aState.verdict = fm.rhPct < 52
          ? `DRY-RAG INK REJECTION (${fm.rhPct}% RH < 52% RULE 2)!`
          : `OVER-SOAKED INK SQUASH (${fm.rhPct}% RH > 60% RULE 2)!`;
        aState.verdictCol = '#fca5a5';
        drawGaugeSlate();
        drawBroadsideProof(false);
        return fm.rhPct < 52
          ? `DRY-FIBER INK REJECTION (${fm.short} at ${fm.rhPct}% RH < 52%–60% RH window) — Although ${pk.mm.toFixed(2)} mm packing hit exact +0.12 mm bite (24.32 mm), bone-dry cotton sizing repelled the vermilion linseed ink! Gauge another [1] Chase Forme whose Whatman sheet satisfies Rule 2.`
          : `OVER-DAMPED INK FEATHERING (${fm.short} at ${fm.rhPct}% RH > 52%–60% RH window) — Excess moisture squashed the serifs under toggle load! Select a properly damped [1] Chase Forme.`;
      }

      // Unique dual-rule lock: Forme II (18-pt Goudy, 23.32 + 0.44 mm, 56% RH) + 0.56 mm (4-ply Silk & Bristol) = 24.32 mm!
      aState.solved = true;
      aState.verdict = '★ SPECIMEN NO. 219 PULLED (+0.12 mm · 56% RH)!';
      aState.verdictCol = '#fca5a5';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('albion_233a_garnett_colophon'));
      drawGaugeSlate();
      drawBroadsideProof(true);
      sound?.playDiscoveryMotif?.();

      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('albion_233a_vermilion', {
          preset: 'vermilion_broadside',
          level: 0.92,
          durSec: 420,
          mode: 1,
          floor: '2',
          room: '233A',
          label: 'Laboratory Press Broadside Pull (233A)',
          toast: `The Laboratory Press in 233A${who} pulled Specimen No. 219 in 18-pt Goudy Garamond — warm Venetian vermilion & rag-ivory light settles across all 8 decks…`,
          by: game.travelerName || '',
        });
      }
      return `SPECIMEN NO. 219 PULLED CLEANLY (18-pt Goudy Garamond · 23.32 + 0.44 + 0.56 = 24.32 mm [+0.12 mm bite] · 56% RH Whatman Rag) — Crisp crimson-and-lampblack serifs peel off the lead forme, bathing all 8 decks in warm Venetian vermilion & ivory library light for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unclipping Porter Garnett’s 1923 Colophon [5]!`;
    };

    const openGarnettColophon = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isAlbionColophonUnlocked(game)) {
        return 'Colophon proof is still locked under the frisket — gauge [1] Chase Formes with [2] Micrometer for 52%–60% RH rag, pack [3] Tympan to 24.32 mm total stack, and pull [4]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(garnettColophonDoc);
      return 'Opened Porter Garnett’s 1923 Laboratory Press Twin-Campus Colophon.';
    };

    const inspectAlbionIntro = (sound, game) => {
      aState.gameRef = game || aState.gameRef;
      sound?.playClockTick?.();
      return 'PORTER GARNETT’S LABORATORY PRESS (ROOM 233A · 1923 ALBION) — Select [1] Chase Forme, drop [2] Type-High Micrometer & Rag Hygrometer, and match [3] Tympan Packing to the 1923 brass rule plate (Total Stack = 24.32 mm AND 52%–60% RH) before pulling [4] Devil’s-Tail Bar!';
    };

    let prevPersonalProof = false;
    animators.push((t, dt) => {
      aState.pullAnim = Math.max(0, aState.pullAnim - dt * 1.25);
      aState.gaugeAnim = Math.max(0, aState.gaugeAnim - dt * 1.8);
      const pSin = Math.sin(aState.pullAnim * Math.PI);
      carriageGroup.position.z = -pSin * 0.26;
      barPivot.rotation.y = pSin * 0.68;
      platenGroup.position.y = 1.18 - pSin * 0.13;
      tympanPivot.rotation.x = -0.36 - 0.04 * Math.sin(t * 1.1) + pSin * 0.34;
      gaugeBridge.position.z = 0.36 - Math.sin(aState.gaugeAnim * Math.PI) * 0.18;
      microSpindle.position.y = 0.068 - Math.sin(aState.gaugeAnim * Math.PI) * 0.018;

      const personalNow = isAlbionColophonUnlocked(aState.gameRef) || aState.solved;
      if (personalNow !== prevPersonalProof) {
        prevPersonalProof = personalNow;
        drawBroadsideProof(personalNow);
        drawGaugeSlate();
      }
    });

    interactables.push({
      x,
      y: y + 1.18,
      z,
      radius: 2.75,
      inspectObj: g,
      label: 'Pull Broadside on Laboratory Hand Press (1923)',
      customInspect: {
        kicker: 'FINE-PRESS TYPOGRAPHY MINIGAME · ROOM 233A (CMU PRESS)',
        title: 'Porter Garnett’s 1923 “Laboratory Press” Cast-Iron Albion Hand Press',
        fyOffset: 1.08,
        pitch: -0.14,
        dist: 1.82,
        operateLabel: 'Pull Devil’s-Tail Bar [Space]',
      },
      minigame: {
        id: 'albion_233a',
        fxId: 'albion_233a_vermilion',
        getControls: (game) => {
          aState.gameRef = game || aState.gameRef;
          const fx = game?.collab?.getWorldEffect('albion_233a_vermilion');
          const myColophon = isAlbionColophonUnlocked(game);
          const verifiedNow = (fx?.active && myColophon) || aState.solved;
          const fm = FORME_SPECS[aState.formeIdx];
          const pk = PACKING_SPECS[aState.packIdx];
          const gaugedCnt = aState.gauged.filter(Boolean).length;

          // Strict C05: pre-execution meter reflects ONLY forme survey progress (max 0.70 before pull, never >= 0.90!)
          const meterVal = verifiedNow ? 1.0 : (0.22 + gaugedCnt * 0.16);
          const btns = [
            {
              label: `[1] Forme: ${fm.id}`,
              active: false,
              onClick: (s, gm) => cycleForme(s, gm),
            },
            {
              label: '[2] Gauge Forme & Rag',
              active: false,
              onClick: (s, gm) => gaugeForme(s, gm),
            },
            {
              label: `[3] Pack: ${pk.mm.toFixed(2)} mm`,
              active: false,
              onClick: (s, gm) => cyclePacking(s, gm),
            },
            {
              label: verifiedNow ? '[4] Specimen Pulled' : '[4] Pull Devil’s-Tail Bar',
              active: !verifiedNow,
              onClick: (s, gm) => pullAlbionBar(s, gm),
            },
          ];
          if (myColophon) {
            btns.push({
              label: '[5] Read 1923 Colophon',
              active: true,
              onClick: (s, gm) => openGarnettColophon(s, gm),
            });
          }
          return {
            kicker: '1923 CARNEGIE TECH LABORATORY PRESS · +0.12 MM SERIF KISS-BITE',
            status: verifiedNow
              ? `SPECIMEN NO. 219 LOCKED${fx?.by ? ` (by ${fx.by})` : ''} — 18-pt Goudy Garamond, 24.32 mm Stack, 56% RH Rag`
              : `${fm.id} (${aState.gauged[aState.formeIdx] ? `H=${fm.hMm.toFixed(2)} mm, T_rag=${fm.ragMm.toFixed(2)} mm, ${fm.rhPct}% RH` : 'ungauged'}) · Pack=${pk.mm.toFixed(2)} mm`,
            hint: '1: Select Forme · 2: Gauge Forme & Rag · 3: Tympan Packing · 4 / Space: Pull Bar' + (myColophon ? ' · 5: Read Colophon' : ''),
            meter: {
              label: 'Kiss-Bite',
              value: meterVal,
              minTarget: 0.90,
              maxTarget: 1.0,
              text: verifiedNow ? '+0.12 mm LOCK' : `${gaugedCnt}/3 GAUGED`,
              good: verifiedNow,
            },
            buttons: btns,
          };
        },
      },
      action: (sound, game) =>
        game?.inspectState?.active ? pullAlbionBar(sound, game) : inspectAlbionIntro(sound, game),
    });

    group.add(g);
  }

  /**
   * Floor 2 Room 225C Landmark — 1875 Edgar Thomson Steel Works & Monongahela Valley
   * Topographic Relief Table with Tilting Pear-Shaped Bessemer Converter Model (History Dept.).
   */
  _buildPittsburghBessemerDiorama(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Heavy museum-grade mahogany relief table + corner legs
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.14, 1.14), this.mats.mahogany);
    frame.position.y = 0.78;
    g.add(frame);
    for (const sx of [-1.02, 1.02]) {
      for (const sz of [-0.48, 0.48]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), this.mats.mahogany);
        leg.position.set(sx, 0.36, sz);
        const ferrule = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.08, 0.095), this.mats.brass);
        ferrule.position.set(sx, 0.04, sz);
        g.add(leg, ferrule);
      }
    }

    // Engraved brass dedication plaque (+20 mm proud of front mahogany frame)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 640;
    pCanvas.height = 112;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#1e1610';
    pCtx.fillRect(0, 0, 640, 112);
    pCtx.strokeStyle = '#d4a64a';
    pCtx.lineWidth = 5;
    pCtx.strokeRect(4, 4, 632, 104);
    pCtx.fillStyle = '#f5d98e';
    pCtx.font = 'bold 18px Georgia, serif';
    pCtx.textAlign = 'center';
    pCtx.fillText('EDGAR THOMSON BESSEMER WORKS · BRADDOCK, PA. (1875)', 320, 38);
    pCtx.fillStyle = '#e5e7eb';
    pCtx.font = 'italic 15px Georgia, serif';
    pCtx.fillText('Monongahela Oxbow Industrial Relief & Pneumatic Converter Cutaway', 320, 68);
    pCtx.fillStyle = '#c8a048';
    pCtx.font = 'bold 12px "Courier New", monospace';
    pCtx.fillText('DEPARTMENT OF HISTORY ARCHIVAL MODEL · GALLERY 225C', 320, 95);
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.74, 0.13),
      new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.36, metalness: 0.44 })
    );
    plaque.position.set(0, 0.78, 0.590);
    g.add(plaque);

    // 2. Stepped Non-Overlapping Monongahela River & Limestone Bluff Relief (+20 mm vertical steps)
    const riverPlane = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.024, 0.98), this.mats.mercury);
    riverPlane.position.y = 0.862;
    const northBank = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.048, 0.58), this.mats.limestone);
    northBank.position.set(0, 0.898, -0.20);
    const bluff = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.075, 0.34), this.mats.terracotta);
    bluff.position.set(-0.64, 0.960, -0.30);
    g.add(riverPlane, northBank, bluff);

    // Four miniature hot-blast Cowper brick stove towers & smokestacks on the east mill yard
    for (let s = 0; s < 4; s++) {
      const stove = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.34, 12), this.mats.copper);
      stove.position.set(0.42 + s * 0.14, 1.09, -0.24);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), this.mats.brass);
      dome.position.set(0.42 + s * 0.14, 1.26, -0.24);
      g.add(stove, dome);
    }

    // 3. Centerpiece Tilting Pear-Shaped Bessemer Converter on Cast-Iron Trunnion Stanchions
    for (const tx of [-0.22, 0.22]) {
      const trunnion = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.09), this.mats.darkIron);
      trunnion.position.set(tx, 1.11, -0.06);
      g.add(trunnion);
    }
    const converterPivot = new THREE.Group();
    converterPivot.position.set(0, 1.24, -0.06);
    g.add(converterPivot);

    const belly = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.125, 0.26, 16), this.mats.darkIron);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.145, 0.16, 16), this.mats.copper);
    nose.position.y = 0.21;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.150, 0.016, 8, 18), this.mats.brass);
    belt.rotation.x = Math.PI * 0.5;
    const plumeMat = this.mats.plasmaAmber.clone();
    const coreMat = this.mats.plasmaRuby.clone();
    const plume = new THREE.Mesh(new THREE.ConeGeometry(0.078, 0.30, 12), plumeMat);
    plume.position.y = 0.43;
    const coreFlame = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.20, 10), coreMat);
    coreFlame.position.y = 0.36;
    converterPivot.add(belly, nose, belt, plume, coreFlame);

    // Molten ingot ladle & radiant hearth point-light on the mill floor (+22 mm clear of relief)
    const ladle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.070, 0.11, 14), this.mats.darkIron);
    ladle.position.set(0, 0.978, 0.26);
    const moltenBathMat = new THREE.MeshBasicMaterial({ color: '#ff9a2e' });
    const moltenBath = new THREE.Mesh(new THREE.CircleGeometry(0.072, 14), moltenBathMat);
    moltenBath.rotation.x = -Math.PI * 0.5;
    moltenBath.position.set(0, 1.036, 0.26);
    const hearthLight = new THREE.PointLight('#ff9d42', 0.25, 9.5, 1.6);
    hearthLight.position.set(0, 1.52, 0.08);
    g.add(ladle, moltenBath, hearthLight);

    // Interactive Bessemer Spectroscope & Flame-Drop Refining Minigame State
    // Real 1875 Braddock steelmaking: oxidize carbon from 4.20% down into the green Fraunhofer
    // "Flame Drop" window (0.06% - 0.22% C), dose Spiegeleisen ferro-manganese, and pour before
    // tuyere oxygen burns the bath into brittle iron-oxide slag (< 0.03% C)!
    const state = {
      phase: 'charged', // 'charged' | 'blowing' | 'poured' | 'ruined'
      carbon: 4.20,
      blastLevel: 0,    // 0 = Off, 1 = Low (0.28% C/s), 2 = High Roar (0.68% C/s)
      spiegelDosed: false,
      arrestTimer: 0,
      blastHeat: 0,
      curTilt: 0.10,
      goalTilt: 0.10,
      gameRef: null,
    };

    const carbonToProgress = (c) => 1.0 - Math.pow(Math.max(0, Math.min(4.2, c)) / 4.2, 0.55);
    const ZONE_MIN = carbonToProgress(0.22); // ~0.802
    const ZONE_MAX = carbonToProgress(0.05); // ~0.913

    animators.push((t, dt) => {
      state.blastHeat = Math.max(0, state.blastHeat - dt * 0.75);
      if (state.arrestTimer > 0) state.arrestTimer = Math.max(0, state.arrestTimer - dt);

      if (state.phase === 'blowing' && state.blastLevel > 0) {
        const baseRate = state.blastLevel === 2 ? 0.68 : 0.26;
        const rate = state.arrestTimer > 0 ? baseRate * 0.18 : baseRate;
        state.carbon = Math.max(0, state.carbon - rate * dt);
        state.goalTilt = state.blastLevel === 2 ? 0.34 : 0.22;
        if (state.carbon <= 0.025) {
          state.phase = 'ruined';
          state.blastLevel = 0;
          state.goalTilt = 0.52;
        }
      } else if (state.phase === 'charged') {
        state.goalTilt = 0.10;
      }

      const fx = state.gameRef?.collab?.getWorldEffect('bessemer_hearth');
      const fxGlow = fx?.active ? fx.strength : 0;
      if (state.phase === 'poured' && fxGlow <= 0.01 && state.blastHeat <= 0.05) {
        // Once the 6-minute ingot cooling cycle completes, return converter upright to base state
        state.phase = 'charged';
        state.carbon = 4.20;
        state.spiegelDosed = false;
        state.goalTilt = 0.10;
      }

      state.curTilt += (state.goalTilt - state.curTilt) * Math.min(1, dt * 3.8);
      converterPivot.rotation.x = state.curTilt;

      // Spectroscopic flame color & height follow the metallurgical stage
      const inDropWindow = state.carbon >= 0.05 && state.carbon <= 0.22;
      if (state.phase === 'ruined') {
        plumeMat.color.set('#7a4332');
        coreMat.color.set('#4a241c');
      } else if (inDropWindow) {
        plumeMat.color.set('#7ef7a4'); // Emerald Fraunhofer carbon-drop fringe!
        coreMat.color.set('#fff6c4');
      } else if (state.carbon < 2.2 && state.blastLevel > 0) {
        plumeMat.color.set('#fff1a8'); // Blinding yellow-white carbon boil
        coreMat.color.set('#ffffff');
      } else {
        plumeMat.color.set('#ff9b38'); // Silicon spark orange
        coreMat.color.set('#ff4d2e');
      }

      const activeBlow = state.phase === 'blowing' ? (state.blastLevel === 2 ? 1.35 : 0.85) : 0;
      const flicker = 0.45 + activeBlow * (0.65 + 0.24 * Math.sin(t * 18.0)) + state.blastHeat * 0.7 + fxGlow * 0.55;
      plume.scale.set(0.85 + activeBlow * 0.35, Math.max(0.22, flicker), 0.85 + activeBlow * 0.35);
      coreFlame.scale.setScalar(0.65 + activeBlow * 0.45 + fxGlow * 0.35);

      const bathGlow = Math.max(fxGlow, state.phase === 'poured' ? 0.5 : 0.12);
      moltenBathMat.color.setRGB(0.28 + 0.72 * bathGlow, 0.10 + 0.52 * bathGlow, 0.05 + 0.16 * bathGlow);
      hearthLight.intensity = 0.22 + activeBlow * 0.95 + fxGlow * 2.15;
    });

    const cycleBlast = (sound, game) => {
      state.gameRef = game || state.gameRef;
      if (state.phase === 'poured' || state.phase === 'ruined') {
        state.phase = 'charged';
        state.carbon = 4.20;
        state.spiegelDosed = false;
      }
      state.blastLevel = (state.blastLevel + 1) % 3;
      state.phase = state.blastLevel > 0 ? 'blowing' : 'blowing';
      state.blastHeat = 1.0;
      sound.playLeverClunk();
      if (state.blastLevel > 0 && sound.playBessemerBlow) sound.playBessemerBlow();
      if (state.blastLevel === 0) {
        return `TUYERE BLAST VALVES SHUT — Carbon held at ${state.carbon.toFixed(2)}% C. Inspect the spectroscope and pour inside the 0.05%–0.22% C Flame-Drop window!`;
      }
      return state.blastLevel === 2
        ? 'HIGH-PRESSURE TUYERE ROAR (25 PSI) — Blinding carbon boil! Throttle down to Low [1] as the gauge nears the green Flame-Drop band (0.05%–0.22% C).'
        : 'LOW TRIMMING BLAST (9 PSI) — Fine-oxidizing residual carbon toward the Fraunhofer Flame Drop.';
    };

    const doseSpiegel = (sound, game) => {
      state.gameRef = game || state.gameRef;
      if (state.phase === 'ruined') {
        return 'Bath is already oxidized into slag — press [4] to dump & re-charge fresh cupola pig iron.';
      }
      if (state.carbon > 0.45) {
        sound.playLeverClunk();
        return `TOO EARLY FOR SPIEGELEISEN (${state.carbon.toFixed(2)}% C) — Blow carbon below 0.45% C before dosing ferro-manganese!`;
      }
      state.spiegelDosed = true;
      state.arrestTimer = 4.5;
      state.carbon = Math.min(0.18, Math.max(0.08, state.carbon + 0.02));
      sound.playLeverClunk();
      return `SPIEGELEISEN DOSED AT ${state.carbon.toFixed(2)}% C — Ferro-manganese deoxidizes the bath and steadies the Flame Drop! Pull [3] Pour Ingot Ladle now!`;
    };

    const pourHeat = (sound, game) => {
      state.gameRef = game || state.gameRef;
      sound.playLeverClunk();
      if (state.phase === 'ruined') {
        return 'OVERBLOWN OXIDE SLAG — Brittle burnt iron cannot be poured into rails. Press [4] to re-charge 15 tons of cupola pig iron.';
      }
      if (state.carbon > 0.22) {
        state.phase = 'ruined';
        state.blastLevel = 0;
        state.goalTilt = 0.62;
        return `UNDERBLOWN PIG IRON (${state.carbon.toFixed(2)}% C) — Poured too early! Unrefined high-carbon cast iron shatters under the rail drop-test. Press [4] to re-charge.`;
      }
      if (state.carbon < 0.04) {
        state.phase = 'ruined';
        state.blastLevel = 0;
        return 'OVERBLOWN HEAT — Oxygen burned the bath past the Flame Drop. Press [4] to re-charge.';
      }

      // SUCCESSFUL BESSEMER STEEL RAIL POUR -> Shared 6-minute decaying station Hearth-Glow!
      state.phase = 'poured';
      state.blastLevel = 0;
      state.goalTilt = 0.94;
      state.blastHeat = 1.6;
      if (sound.playBessemerBlow) sound.playBessemerBlow();
      if (sound.playHarmonicChord) sound.playHarmonicChord(2);

      const grade = state.spiegelDosed ? 'Carnegie Bessemer No. 1 Manganese Steel' : 'Braddock Standard Rail Steel';
      const level = state.spiegelDosed ? 1.0 : 0.80;
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('bessemer_hearth', {
          preset: 'amber_hearth',
          level,
          durSec: 360,
          mode: state.spiegelDosed ? 2 : 1,
          floor: '2',
          room: '225C',
          label: 'Monongahela Hearth-Glow (225C Bessemer Pour)',
          toast: `A fresh Bessemer steel pour in Gallery 225C${who} warms the station’s radiator mains with golden mill-light…`,
          by: game.travelerName || '',
        });
      }
      return `PERFECT FLAME-DROP POUR (${state.carbon.toFixed(2)}% C · ${grade.toUpperCase()}) — 15 tons of incandescent steel fill the Braddock ingot molds! Waste-heat recuperators bathe Baker–Porter Station in golden Monongahela mill-light for 6 minutes as the ingots cool back to dark iron.`;
    };

    const rechargeHeat = (sound, game) => {
      state.gameRef = game || state.gameRef;
      state.phase = 'charged';
      state.carbon = 4.20;
      state.blastLevel = 0;
      state.spiegelDosed = false;
      state.arrestTimer = 0;
      state.goalTilt = 0.10;
      sound.playLeverClunk();
      return 'CUPOLA CHARGE LOADED (15 TONS MOLTEN PIG IRON · 4.20% CARBON) — Open [1] Air Blast to oxidize silicon & carbon down into the green Fraunhofer Flame-Drop band (0.05%–0.22% C), dose [2] Spiegeleisen, then [3] Pour!';
    };

    interactables.push({
      x,
      y: y + 1.18,
      z,
      radius: 2.9,
      inspectObj: g,
      label: 'Operate 1875 Bessemer Converter Spectroscope (225C)',
      customInspect: {
        kicker: 'METALLURGICAL MINIGAME · GALLERY 225C',
        title: '1875 Edgar Thomson Bessemer Converter & Spectroscope',
        operateLabel: 'Cycle Air Blast [Space]',
      },
      minigame: {
        id: 'bessemer_225c',
        fxId: 'bessemer_hearth',
        getControls: (game) => {
          state.gameRef = game || state.gameRef;
          const fx = game?.collab?.getWorldEffect('bessemer_hearth');
          const blastNames = ['OFF', 'LOW (9 PSI)', 'HIGH (25 PSI)'];
          const inWindow = state.carbon >= 0.05 && state.carbon <= 0.22;
          let status = `Carbon: ${state.carbon.toFixed(2)}% C · Blast: ${blastNames[state.blastLevel]}`;
          if (state.phase === 'poured' || fx?.active) {
            const rem = fx?.active ? `${fx.remainSec}s` : 'cooling';
            status = `INGOTS POURING & COOLING (${rem}) · Station bathed in Monongahela Hearth-Glow`;
          } else if (state.phase === 'ruined') {
            status = `CHARGE RUINED (${state.carbon.toFixed(2)}% C) · Press [4] to dump slag & re-charge`;
          } else if (inWindow) {
            status += ' · ★ FLAME DROP! Dose [2] & Pour [3] NOW!';
          } else {
            status += ' · Target: 0.05%–0.22% C';
          }
          const prog = carbonToProgress(state.carbon);
          const meterCol = state.phase === 'ruined'
            ? '#9e4738'
            : (inWindow ? 'linear-gradient(90deg, #42d97c, #9effb8)' : 'linear-gradient(90deg, #d96b27, #ffcf68)');
          return {
            status,
            meter: {
              value: prog,
              zoneMin: ZONE_MIN,
              zoneMax: ZONE_MAX,
              color: meterCol,
              label: inWindow ? 'FLAME DROP' : `${state.carbon.toFixed(2)}% C`,
            },
            buttons: [
              {
                key: '1',
                label: `Blast: ${blastNames[state.blastLevel]}`,
                active: state.blastLevel > 0,
                onClick: cycleBlast,
              },
              {
                key: '2',
                label: state.spiegelDosed ? 'Spiegeleisen ✓' : 'Dose Spiegeleisen',
                active: state.spiegelDosed,
                disabled: state.spiegelDosed || state.phase === 'ruined' || state.phase === 'poured',
                onClick: doseSpiegel,
              },
              {
                key: '3',
                label: 'Pour Ingot Ladle',
                active: inWindow && state.phase !== 'poured' && state.phase !== 'ruined',
                disabled: state.phase === 'poured',
                onClick: pourHeat,
              },
              {
                key: '4',
                label: 'Re-Charge Iron',
                onClick: rechargeHeat,
              },
            ],
          };
        },
      },
      action: (sound, game) => cycleBlast(sound, game),
    });

    group.add(g);
  }

  /**
   * Floor 1 Wake-Up & Welcome Ensemble:
   *  1) BH 161D (Dietrich Graduate Lounge — panoramic North Mall windows looking straight at Saturn!):
   *     Napping Grad-Student Settee Nook + Side Table + Steaming Mug + Urgent Evacuation Note,
   *     Graduate Lounge Seminar Diorama & Tea Samovar, Shared Lounge Chalkboard ("1:161D"), and Atrium Exit Plaque.
   *  2) BH 176 (Grand Two-Story Guastavino East Entrance Foyer — revealed as you step out of Suite 161!):
   *     Illuminated Brass "Station Directory & Active Anomalies" Wall Board ([G]),
   *     Illuminated Brass Visitor Logbook Lectern, and Live Shared Foyer Chalkboard ("1:176").
   */
  _buildEastFoyerWelcomeEnsemble(yAt, group, animators, interactables) {
    const loungeY = yAt(146.6);
    const foyerY = yAt(151.5);
    const wallFixtures = this.building.builtFloors?.get('1')?.wallFixtures;

    // -----------------------------------------------------------------------
    // 1. DIETRICH GRADUATE LOUNGE (BH 161D) NAP SETTEE, SATURN VIEW & WAKE-UP NOTE
    //    Couch against South Lounge Wall z = -15.44, facing North (-Z) toward Saturn!
    // -----------------------------------------------------------------------
    const nook = new THREE.Group();
    nook.position.set(146.45, loungeY, -15.92);
    nook.rotation.y = Math.PI; // Faces due North (-Z) toward the 6.6m panoramic Saturn windows!
    group.add(nook);

    const cordovanMat = new THREE.MeshStandardMaterial({ color: '#581f1c', roughness: 0.56, metalness: 0.08 });
    const tartanMat = new THREE.MeshStandardMaterial({ color: '#284637', roughness: 0.88, metalness: 0.02 });
    const tartanStripeMat = new THREE.MeshStandardMaterial({ color: '#8f2822', roughness: 0.86, metalness: 0.02 });
    const linenMat = new THREE.MeshStandardMaterial({ color: '#eadcc3', roughness: 0.84, metalness: 0.02 });
    const shadeMat = new THREE.MeshStandardMaterial({
      color: '#f5d99b',
      emissive: '#ffab42',
      emissiveIntensity: 0.52,
      roughness: 0.48,
      metalness: 0.05,
    });

    // Warm ambient lounge reading light so the wake-up room glows softly against the starry Saturn view
    const loungeLight = new THREE.PointLight('#ffd28a', 0.85, 7.5);
    loungeLight.position.set(146.6, loungeY + 2.35, -17.6);
    group.add(loungeLight);

    // Woven runner rug beneath couch nook
    const rug = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.012, 1.48), tartanStripeMat);
    rug.position.set(0.0, 0.006, 0.52);
    const rugInner = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.014, 1.26), tartanMat);
    rugInner.position.set(0.0, 0.008, 0.52);
    nook.add(rug, rugInner);

    // Carved walnut settee frame & legs (1.46m wide x 0.72m deep)
    const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.14, 0.70), this.mats.woodDark);
    sofaBase.position.set(0, 0.23, 0);
    nook.add(sofaBase);
    for (const [lx, lz] of [[-0.66, -0.28], [0.66, -0.28], [-0.66, 0.28], [0.66, 0.28]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.024, 0.18, 8), this.mats.woodDark);
      leg.position.set(lx, 0.09, lz);
      nook.add(leg);
    }

    // Tufted cordovan leather seat cushions, arched backrest & rolled bolster arms
    const seatCush = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.15, 0.62), cordovanMat);
    seatCush.position.set(0, 0.36, 0.02);
    const backRest = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.56, 0.16), cordovanMat);
    backRest.position.set(0, 0.64, -0.26);
    const backCrest = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.07, 0.18), this.mats.woodDark);
    backCrest.position.set(0, 0.94, -0.26);
    nook.add(seatCush, backRest, backCrest);

    for (const sx of [-0.67, 0.67]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.68, 12), cordovanMat);
      arm.rotation.x = Math.PI * 0.5;
      arm.position.set(sx, 0.50, 0.01);
      nook.add(arm);
    }

    // Indented nap pillow + rumpled wool tartan blanket (just kicked off on waking!)
    const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.26), linenMat);
    pillow.position.set(0.38, 0.46, -0.04);
    pillow.rotation.set(0.14, -0.28, -0.18);
    const throwTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 0.54), tartanMat);
    throwTop.position.set(-0.28, 0.445, 0.08);
    throwTop.rotation.y = 0.22;
    const throwDrape = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.28, 0.05), tartanMat);
    throwDrape.position.set(-0.30, 0.30, 0.34);
    throwDrape.rotation.set(0.18, 0.12, -0.08);
    nook.add(pillow, throwTop, throwDrape);

    // Tall warm brass floor lamp beside the left bolster
    const lamp = new THREE.Group();
    lamp.position.set(0.84, 0, -0.06);
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.045, 16), this.mats.brass);
    lampBase.position.y = 0.022;
    const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.56, 10), this.mats.brass);
    lampStem.position.y = 0.80;
    const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, 0.24, 16, 1, false), shadeMat);
    lampShade.position.set(-0.06, 1.56, 0.05);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), this.mats.plasmaAmber);
    lampBulb.position.set(-0.06, 1.48, 0.05);
    lamp.add(lampBase, lampStem, lampShade, lampBulb);
    nook.add(lamp);

    // Cozy Graduate Lounge furnishings along West Wall: Miami Gaiasphere Linking Book + Bubbling Tea Samovar Cart (zero sofa/rug overlap!)
    this.setpieces.buildLinkingBookPedestal(144.75, loungeY, -19.85, -0.55, 'grad_lounge', group, animators, interactables);
    this._buildTeaSamovarCart(144.48, loungeY, -17.55, Math.PI * 0.5, group, animators, interactables);

    // Graduate Lounge Shared Seminar Chalkboard ("1:161D") on the South Wall (x = 148.85, z = -15.468, clear of couch & door!)
    const loungeBoardRoom = {
      id: '161D',
      dept: 'Philosophy · Graduate Lounge',
      spaceType: 'lounge',
      areaSqFt: 216,
    };
    this.setpieces.buildSharedClassroomChalkboard(
      148.85,
      loungeY,
      -15.468,
      Math.PI,
      1.52,
      '1',
      loungeBoardRoom,
      group,
      interactables,
      false
    );

    // Illuminated Brass Wayfinding Plaque right beside the East Exit Doorway (x = 150.34, z = -18.55)
    {
      const exitPlaqueGrp = new THREE.Group();
      exitPlaqueGrp.position.set(150.34, loungeY, -18.55);
      exitPlaqueGrp.rotation.y = -Math.PI * 0.5;
      const pCanv = document.createElement('canvas');
      pCanv.width = 512;
      pCanv.height = 256;
      const pCtx = pCanv.getContext('2d');
      if (pCtx) {
        pCtx.fillStyle = '#121824';
        pCtx.fillRect(0, 0, 512, 256);
        pCtx.strokeStyle = '#d6a84f';
        pCtx.lineWidth = 5;
        pCtx.strokeRect(10, 10, 492, 236);
        pCtx.fillStyle = '#f8dfa4';
        pCtx.font = 'bold 20px Georgia, serif';
        pCtx.textAlign = 'center';
        pCtx.fillText('DIETRICH GRADUATE LOUNGE · BH 161D', 256, 54, 456);
        pCtx.fillStyle = '#67e8f9';
        pCtx.font = 'bold 15px "Courier New", monospace';
        pCtx.fillText('EXIT DOOR -> SUITE 161 -> GRAND EAST ATRIUM', 256, 104, 456);
        pCtx.fillStyle = '#e2e8f0';
        pCtx.font = 'italic 16px Georgia, serif';
        pCtx.fillText('Step south through Suite 161 to emerge into', 256, 152, 456);
        pCtx.fillText('the double-height Guastavino Entrance Hall.', 256, 178, 456);
        pCtx.fillStyle = '#fde047';
        pCtx.font = 'bold 14px "Courier New", monospace';
        pCtx.fillText('PRESS [E] OR [G] FOR STATION DIRECTORY', 256, 220, 456);
      }
      const pTex = new THREE.CanvasTexture(pCanv);
      pTex.colorSpace = THREE.SRGBColorSpace;
      const pMat = new THREE.MeshStandardMaterial({
        map: pTex,
        emissive: '#ffffff',
        emissiveMap: pTex,
        emissiveIntensity: 0.42,
        roughness: 0.40,
      });
      const pBack = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 0.026), this.mats.brass);
      pBack.position.set(0, 1.58, 0.014);
      const pFace = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.34), pMat);
      pFace.position.set(0, 1.58, 0.030);
      exitPlaqueGrp.add(pBack, pFace);
      group.add(exitPlaqueGrp);

      interactables.push({
        x: 150.15,
        y: loungeY + 1.58,
        z: -18.55,
        radius: 2.35,
        inspectObj: exitPlaqueGrp,
        noInspect: true,
        label: 'Consult Lounge Exit Sign & Station Directory [G]',
        action: (sound, game) => {
          sound?.playClockTick?.();
          if (game && game.openGuideModal) game.openGuideModal();
          return '';
        },
      });
    }

    // 1914 Standard Electric Time Co. Secondary Brass Slave-Clock & Coax End-Node Tap ("TAP B6-E")
    // Mounted on East Wall of BH 161D (x = 150.34, z = -20.15), cross-tied to Porter B6 Hyperfine Maser!
    {
      const slaveGrp = new THREE.Group();
      slaveGrp.position.set(150.34, loungeY, -20.15);
      slaveGrp.rotation.y = -Math.PI * 0.5;

      // Copper coaxial riser ascending from floor baseboard into brass junction box
      const coaxPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.38, 10), this.mats.copper);
      coaxPipe.position.set(0, 0.69, 0.018);
      const juncBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.036), this.mats.brass);
      juncBox.position.set(0, 1.38, 0.020);
      slaveGrp.add(coaxPipe, juncBox);

      const tagCanv = document.createElement('canvas');
      tagCanv.width = 256;
      tagCanv.height = 112;
      const tCtx = tagCanv.getContext('2d');
      if (tCtx) {
        tCtx.fillStyle = '#1b140d';
        tCtx.fillRect(0, 0, 256, 112);
        tCtx.strokeStyle = '#d6a84f';
        tCtx.lineWidth = 4;
        tCtx.strokeRect(4, 4, 248, 104);
        tCtx.fillStyle = '#fde68a';
        tCtx.font = 'bold 16px "Courier New", monospace';
        tCtx.textAlign = 'center';
        tCtx.fillText('COAX TAP B6-E · 161D', 128, 38, 228);
        tCtx.fillStyle = '#7dd3fc';
        tCtx.font = '13.5px "Courier New", monospace';
        tCtx.fillText('1420.405 MHz <- PORTER B6', 128, 66, 228);
        tCtx.fillStyle = '#fca5a5';
        tCtx.font = 'bold 13px "Courier New", monospace';
        tCtx.fillText('03:46 ECHO: 3:27:13', 128, 92, 228);
      }
      const tagTex = new THREE.CanvasTexture(tagCanv);
      tagTex.colorSpace = THREE.SRGBColorSpace;
      const tagFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.25, 0.106),
        new THREE.MeshBasicMaterial({
          map: tagTex,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      tagFace.position.set(0, 1.38, 0.042);
      slaveGrp.add(tagFace);

      // Turned-brass wall-clock bezel & cracked 3:27 dial face at y = 1.76m
      const clkDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.052, 24), this.mats.brass);
      clkDrum.rotation.x = Math.PI * 0.5;
      clkDrum.position.set(0, 1.76, 0.028);
      slaveGrp.add(clkDrum);

      const dCanv = document.createElement('canvas');
      dCanv.width = 256;
      dCanv.height = 256;
      const dc = dCanv.getContext('2d');
      if (dc) {
        dc.fillStyle = '#f6eed8';
        dc.beginPath();
        dc.arc(128, 128, 120, 0, Math.PI * 2);
        dc.fill();
        dc.strokeStyle = '#332616';
        dc.lineWidth = 6;
        dc.beginPath();
        dc.arc(128, 128, 114, 0, Math.PI * 2);
        dc.stroke();
        for (let h = 1; h <= 12; h++) {
          const ang = (h / 12) * Math.PI * 2 - Math.PI * 0.5;
          const x1 = 128 + Math.cos(ang) * 92;
          const y1 = 128 + Math.sin(ang) * 92;
          const x2 = 128 + Math.cos(ang) * 106;
          const y2 = 128 + Math.sin(ang) * 106;
          dc.lineWidth = h % 3 === 0 ? 4 : 2;
          dc.beginPath();
          dc.moveTo(x1, y1);
          dc.lineTo(x2, y2);
          dc.stroke();
        }
        dc.fillStyle = '#1e293b';
        dc.font = 'bold 14px Georgia, serif';
        dc.textAlign = 'center';
        dc.fillText('STD. ELECTRIC TIME', 128, 86, 152);
        dc.font = 'bold 12px "Courier New", monospace';
        dc.fillStyle = '#7f1d1d';
        dc.fillText('SLAVE TAP B6-E', 128, 178, 144);
        // Hairline stress crack across 3:27 on the bevelled glass!
        dc.strokeStyle = 'rgba(30, 41, 59, 0.55)';
        dc.lineWidth = 1.8;
        dc.beginPath();
        dc.moveTo(154, 114);
        dc.lineTo(198, 142);
        dc.lineTo(226, 168);
        dc.stroke();
      }
      const dTex = new THREE.CanvasTexture(dCanv);
      dTex.colorSpace = THREE.SRGBColorSpace;
      const dialFace = new THREE.Mesh(
        new THREE.CircleGeometry(0.188, 24),
        new THREE.MeshStandardMaterial({
          map: dTex,
          roughness: 0.45,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      dialFace.position.set(0, 1.76, 0.057);
      slaveGrp.add(dialFace);

      // Fixed hour/minute hands near 3:46 + live 3D crimson sweep-second hand
      const hrHand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.095, 0.006), this.mats.darkIron);
      hrHand.position.set(0.036, 1.745, 0.064);
      hrHand.rotation.z = -1.96;
      const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.138, 0.006), this.mats.darkIron);
      minHand.position.set(-0.048, 1.786, 0.067);
      minHand.rotation.z = 1.42;
      const sweepPivot161D = new THREE.Group();
      sweepPivot161D.position.set(0, 1.76, 0.072);
      const sweepNeedle = new THREE.Mesh(
        new THREE.BoxGeometry(0.006, 0.155, 0.004),
        new THREE.MeshBasicMaterial({ color: '#dc2626' })
      );
      sweepNeedle.position.y = 0.055;
      sweepPivot161D.add(sweepNeedle);

      const tapJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const tapJewel = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), tapJewelMat);
      tapJewel.position.set(0.11, 1.38, 0.046);
      slaveGrp.add(hrHand, minHand, sweepPivot161D, tapJewel);
      group.add(slaveGrp);

      const RELAY_IDS_161D = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
      animators.push((t) => {
        const activeSet = this.setpieces?.activeRelayIds;
        const allFour = RELAY_IDS_161D.every((id) => Boolean(activeSet?.has?.(id)));
        tapJewelMat.color.set(allFour ? '#34d399' : '#d97706');
        // Unaligned: stutters with -1.95 rad phase lag; 4/4 aligned: sweeps smoothly in phase with Porter B6!
        const ang = allFour
          ? -(t * (Math.PI * 2 / 60))
          : -(Math.floor(t * 1.4) / 1.4) * (Math.PI * 2 / 60) + 1.95 + 0.16 * Math.sin(t * 3.1);
        sweepPivot161D.rotation.z = ang;
      });

      interactables.push({
        x: 150.16,
        y: loungeY + 1.62,
        z: -20.15,
        radius: 2.35,
        inspectObj: slaveGrp,
        label: 'Inspect Lounge Secondary Wall-Clock & Coax Tap (B6-E)',
        customInspect: {
          kicker: 'EAST END-NODE COAXIAL SLAVE CLOCK · BH 161D',
          title: '1914 Secondary Wall-Clock & Porter B6 Hyperfine Tap (B6-E)',
          fyOffset: 1.62,
          pitch: -0.02,
          dist: 0.92,
        },
        action: (sound, game) => {
          sound?.playClockTick?.();
          const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
          let lockedCount = 0;
          for (const id of RELAY_IDS_161D) {
            if (activeSet?.has?.(id)) lockedCount++;
          }
          const allFour = lockedCount === 4;
          const knowsB6 = Boolean(game?.hasDiscovery?.('b6_hyperfine_lag_plate'));
          if (knowsB6) {
            const fresh = Boolean(game?.recordDiscovery?.('b6_161d_clock_reconciled'));
            return `LOUNGE SLAVE CLOCK (TAP B6-E · MATCHED TO PORTER B6 LOG)${fresh ? ' [Discovery Logged]' : ''} — Sighting from this east wall across to the west tea samovar and the cordovan sofa confirms Estermann & Simpson’s −18m 47s Bragg-delay plate: when Hornbostel peered in at 03:46:00, the light leaving BH 161D was still at 03:27:13 while you were standing over by the samovar! (${allFour ? '4/4 relays aligned: sweep hand locked in phase with Porter B6.' : `${lockedCount}/4 relays active: sweep hand still stuttering against residual waveguide dispersion.`})`;
          }
          if (allFour) {
            return 'OBSERVED ON LOUNGE SLAVE CLOCK (TAP B6-E · 4/4 RELAYS IN PHASE) — Fed by a copper coaxial conduit stamped “1420.405 MHz <- PORTER B6”, the coax lamp glows steady emerald and the crimson sweep hand ticks without phase slip past a hairline crack across 3:27.';
          }
          return `OBSERVED ON LOUNGE SLAVE CLOCK (TAP B6-E) — A 1914 brass secondary clock wired into a copper coaxial riser stamped “1420.405 MHz <- PORTER B6” and “03:46 ECHO: 3:27:13”. A hairline stress crack crosses 3:27 on the glass, and the crimson sweep hand stutters beside an amber phase lamp (${lockedCount}/4 relays active).`;
        },
      });
    }

    // Octagonal walnut side table at (147.55, loungeY, -16.95) — 1.02m right of spawn, immediately in [E] range!
    const sideX = 147.55;
    const sideZ = -16.95;
    const tableGrp = new THREE.Group();
    tableGrp.position.set(sideX, loungeY, sideZ);
    const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.04, 8), this.mats.woodDark);
    tBase.position.y = 0.02;
    const tCol = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.64, 10), this.mats.woodDark);
    tCol.position.y = 0.34;
    const tBrassRing = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.035, 12), this.mats.brass);
    tBrassRing.position.y = 0.48;
    const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.33, 0.036, 8), this.mats.woodDark);
    tTop.position.y = 0.67;
    const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.010, 8, 24), this.mats.brass);
    tRim.rotation.x = Math.PI * 0.5;
    tRim.position.y = 0.682;
    tableGrp.add(tBase, tCol, tBrassRing, tTop, tRim);

    // Ceramic CMU coffee mug + rising steam wisps
    const mugMat = new THREE.MeshStandardMaterial({ color: '#7a1c1c', roughness: 0.34, metalness: 0.08 });
    const coffeeMat = new THREE.MeshStandardMaterial({ color: '#241409', roughness: 0.22, metalness: 0.1 });
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.092, 14), mugMat);
    mug.position.set(-0.13, 0.734, -0.08);
    const coffee = new THREE.Mesh(new THREE.CylinderGeometry(0.037, 0.037, 0.008, 12), coffeeMat);
    coffee.position.set(-0.13, 0.778, -0.08);
    const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.006, 6, 12, Math.PI), mugMat);
    mugHandle.rotation.z = -Math.PI * 0.5;
    mugHandle.position.set(-0.088, 0.735, -0.08);
    tableGrp.add(mug, coffee, mugHandle);

    const steamMat = new THREE.MeshBasicMaterial({ color: '#f6efe0', transparent: true, opacity: 0.22, depthWrite: false });
    const steamPuffs = [];
    for (let s = 0; s < 3; s++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.022 + s * 0.006, 8, 6), steamMat);
      puff.position.set(-0.13, 0.82 + s * 0.06, -0.08);
      tableGrp.add(puff);
      steamPuffs.push(puff);
    }

    // Urgent Evacuation Warden Note + brass paperweight + subtle amber halo
    const noteSheetMat = new THREE.MeshStandardMaterial({
      color: '#f6e7c4',
      emissive: '#ffb84d',
      emissiveIntensity: 0.24,
      roughness: 0.76,
      metalness: 0.02,
    });
    const noteSheet = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.28), noteSheetMat);
    noteSheet.position.set(0.07, 0.692, 0.05);
    noteSheet.rotation.y = 0.34;
    const sealWax = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.009, 12), tartanStripeMat);
    sealWax.position.set(0.11, 0.697, 0.13);
    const noteHaloMat = new THREE.MeshBasicMaterial({ color: '#ffd278', transparent: true, opacity: 0.20, depthWrite: false });
    const noteHalo = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.19, 24), noteHaloMat);
    noteHalo.rotation.x = -Math.PI * 0.5;
    noteHalo.position.set(0.07, 0.691, 0.05);
    tableGrp.add(noteSheet, sealWax, noteHalo);
    group.add(tableGrp);

    const wakeUpLetter = {
      id: 'evacuation_warden_wakeup_161d',
      from: 'Office of the Chief Warden & Dean’s Watch (Dietrich Habitat)',
      to: 'All Department Chairs & Floor Wardens — Suite 161 Distribution Copy',
      date: 'Orbit 41,208 · T − 00h 14m to Umbilical Severance',
      subject: 'DIRECTIVE 219-OMEGA — MANUAL SHUTDOWN ABORTED · ABANDON IN PLACE',
      salutation: 'IMMEDIATE EVACUATION ORDER:',
      body: [
        'Effective immediately, all manual shutdown checklists across Baker and Porter Halls are CANCELLED. At 03:41 Station Time, the Riemannians’ 21-cm prime-harmonic carrier coupled directly into the Suite 219 Containment Core, driving torsional phase shear down the sloped Baker spine faster than the main breakers can damp. Sending crews back into the sub-decks or upper rotunda to pull damper rods by hand now carries an unacceptable risk of phase-locking the docking collar and dragging the Miami Gaiasphere tugs into the resonance well with us.',
        'Explosive severance bolts are armed for 04:00 sharp. Every laboratory and stabilization plant is to be abandoned live under current load — DO NOT dispatch technicians to safe, drain, or spin down any of the following:',
        '• SUITE 219 CONTAINMENT ROTUNDA (Floor 2 West · Room 278): Primary Orb remains unquenched at harmonic lock; corridor shear inside the West Wing exceeds safe manual entry.\n• ATTITUDE & VACUUM SUB-DECKS (Rooms B50 & B6): The Sperry Twin-Gimbal Gyrostat is still spinning at full datum RPM and the Otto Stern molecular-beam manifold remains under high vacuum and live filament current.\n• METALLURGICAL, HYDRAULIC & ATTIC ARRAYS (Rooms 225C, 222D & 446H): The Bessemer vessel was left mid-blow, MONIAC-IX is still circulating live head, and the W3VC plate tank remains keyed to the emergency distress band.\n• UPPER HOISTWAY DOCK (Floor 3 · Shaft 380): Discovery EVA Pod 4 could not be craned aboard Tug #3 in time and has been left fuelled on its magnetic umbilical.',
        'Suite 161 personnel: leave loose seminar binders where they lie, proceed east out of 161D and south through the double glass doors into the Grand East Atrium (176), strike your name in the Foyer Logbook only if passing the lectern, and board Miami Gaiasphere Tug #3 at once.',
      ],
      signoff: 'By order of the Evacuation Watch,\nH. V. Hornbostel-IX, Chief Station Warden',
      postscript: 'Handwritten in red grease-pencil across bottom margin: “03:46 — 161D CHECKED BY SIGHT THROUGH DOORGLASS: SOFA EMPTY, MUG STILL STEAMING ON STAND. ASSUMED DEPARTED WITH PHIL. GROUP. SEALING EAST PAVILION. — H.V.H.”  (Press [G] anytime for the Station Directory & deck telemetry.)',
      sourceTitle: 'Stamped copy of Directive 219-Omega left beside the coffee mug on the BH 161D Graduate Lounge table.',
    };

    interactables.push({
      x: sideX,
      y: loungeY + 0.72,
      z: sideZ,
      radius: 2.40,
      noInspect: true,
      label: 'Read Emergency Evacuation & Shutdown Directive (Beside Couch)',
      action: (sound, game) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        if (game && game.openLetterModal) {
          game.openLetterModal(wakeUpLetter);
        }
        return '';
      },
    });

    // -----------------------------------------------------------------------
    // 2. BRASS "STATION DIRECTORY & ACTIVE ANOMALIES" ILLUMINATED WALL BOARD
    //    Mounted flush on west half of North East Pier z = -5.69 at x = 151.34 (55cm clear of Dietrich Plaque!)
    // -----------------------------------------------------------------------
    const dirX = 151.34;
    const dirZ = -5.662;
    const dirGrp = new THREE.Group();
    dirGrp.position.set(dirX, foyerY, dirZ);
    dirGrp.rotation.y = 0;

    const dirCanvas = document.createElement('canvas');
    dirCanvas.width = 768;
    dirCanvas.height = 512;
    const dCtx = dirCanvas.getContext('2d');
    if (dCtx) {
      dCtx.fillStyle = '#101622';
      dCtx.fillRect(0, 0, 768, 512);
      dCtx.strokeStyle = '#d6a84f';
      dCtx.lineWidth = 6;
      dCtx.strokeRect(14, 14, 740, 484);
      dCtx.strokeStyle = 'rgba(214, 168, 79, 0.42)';
      dCtx.lineWidth = 2;
      dCtx.strokeRect(24, 24, 720, 464);

      dCtx.fillStyle = '#f8dfa4';
      dCtx.font = 'bold 26px Georgia, serif';
      dCtx.textAlign = 'center';
      dCtx.fillText('BAKER–PORTER STATION DIRECTORY', 384, 62, 680);
      dCtx.fillStyle = '#8fd4f8';
      dCtx.font = '600 14px "Trebuchet MS", sans-serif';
      dCtx.fillText('ACTIVE APPARATUS, ANOMALIES & QUICK-JUMP DISPATCH  ·  PRESS [E] OR [G]', 384, 88, 680);

      const rows = [
        ['FL 3 · 380', 'EVA POD BAY 4 — Exterior 6-DOF Spacewalk Outside the Hull', '#67e8f9'],
        ['FL 2 · 278', 'SUITE 219 ROTUNDA — The Containment Orb & Harmonic Spire', '#fde047'],
        ['FL 2 · 222D', 'MONIAC-IX — Giant Water-Powered Economic Integrator', '#93c5fd'],
        ['FL 2 · 208D', 'JOHN MILLER WORKSHOP — Live Agent-Based Apparatus', '#fcd34d'],
        ['FL B.5 · B50', 'SPERRY GYROSTAT — 3-Axis Hull Attitude Datum Minigame', '#fda4af'],
        ['FL A · A7C', 'CMU PLUTO ROVER (1983) — Moravec Ultrasonic Sonar Bay', '#a7f3d0'],
        ['FL 4 · 446H', 'W3VC SHORTWAVE STUDIO — Deep-Space Gaiasphere CW Key', '#e9d5ff'],
      ];
      dCtx.textAlign = 'left';
      rows.forEach(([loc, desc, col], idx) => {
        const ry = 126 + idx * 48;
        dCtx.fillStyle = 'rgba(255, 255, 255, 0.045)';
        dCtx.fillRect(40, ry - 22, 688, 38);
        dCtx.fillStyle = col;
        dCtx.font = 'bold 15px "Courier New", monospace';
        dCtx.fillText(loc, 52, ry + 2, 128);
        dCtx.fillStyle = '#f3e5c3';
        dCtx.font = '15.5px Georgia, serif';
        dCtx.fillText(desc, 188, ry + 2, 522);
      });

      dCtx.textAlign = 'center';
      dCtx.fillStyle = '#ffd984';
      dCtx.font = 'italic 15px Georgia, serif';
      dCtx.fillText('Inspect [E] or press [G] anywhere to pin a compass breadcrumb or step directly there', 384, 474, 680);
    }
    const dirTex = new THREE.CanvasTexture(dirCanvas);
    dirTex.colorSpace = THREE.SRGBColorSpace;
    const dirFaceMat = new THREE.MeshStandardMaterial({
      map: dirTex,
      emissive: '#ffffff',
      emissiveMap: dirTex,
      emissiveIntensity: 0.38,
      roughness: 0.42,
      metalness: 0.12,
    });

    const dirBack = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.74, 0.038), this.mats.woodDark);
    dirBack.position.set(0, 1.66, 0.020);
    const dirTrim = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.80, 0.026), this.mats.brass);
    dirTrim.position.set(0, 1.66, 0.014);
    const dirFace = new THREE.Mesh(new THREE.PlaneGeometry(1.00, 0.66), dirFaceMat);
    dirFace.position.set(0, 1.66, 0.042);
    dirGrp.add(dirTrim, dirBack, dirFace);

    for (const lx of [-0.32, 0.32]) {
      const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.18, 10), this.mats.brass);
      hood.rotation.z = Math.PI * 0.5;
      hood.position.set(lx, 2.10, 0.09);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), this.mats.plasmaAmber);
      glow.position.set(lx, 2.08, 0.09);
      dirGrp.add(hood, glow);
    }
    group.add(dirGrp);

    if (Array.isArray(wallFixtures)) {
      wallFixtures.push({ x: dirX, z: -5.68, nx: 0, nz: 1, halfSpan: 0.65, kind: 'corkboard' });
    }

    interactables.push({
      x: dirX,
      y: foyerY + 1.62,
      z: dirZ + 0.25,
      radius: 2.85,
      inspectObj: dirGrp,
      noInspect: true,
      label: 'Consult Station Directory & Highlight Postcards [G]',
      action: (sound, game) => {
        sound?.playClockTick?.();
        if (game && game.openGuideModal) {
          game.openGuideModal();
        }
        return '';
      },
    });

    // -----------------------------------------------------------------------
    // 3. ILLUMINATED BRASS VISITOR LOGBOOK LECTERN (x = 149.55, z = -3.45)
    //    2.9m ahead-right of spawn — synced live with the Station Visitor Logbook!
    // -----------------------------------------------------------------------
    const lecX = 149.55;
    const lecZ = -3.45;
    const lecGrp = new THREE.Group();
    lecGrp.position.set(lecX, foyerY, lecZ);
    lecGrp.rotation.y = 1.16; // Angled toward spawn & main East Foyer sightline

    const lecPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.29, 0.07, 16), this.mats.brass);
    lecPlinth.position.y = 0.035;
    const lecPed = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.98, 14), this.mats.brass);
    lecPed.position.y = 0.54;
    const lecCollar = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.016, 8, 18), this.mats.copper);
    lecCollar.rotation.x = Math.PI * 0.5;
    lecCollar.position.y = 0.96;

    const deskSlope = new THREE.Group();
    deskSlope.position.set(0, 1.06, 0);
    deskSlope.rotation.x = 0.42;
    const deskBoard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.032, 0.44), this.mats.woodDark);
    const deskLip = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.036, 0.024), this.mats.brass);
    deskLip.position.set(0, 0.022, 0.21);
    const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.022, 0.32), cordovanMat);
    bookCover.position.set(0, 0.026, -0.01);
    const pageLeft = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.016, 0.285), linenMat);
    pageLeft.position.set(-0.106, 0.040, -0.01);
    const pageRight = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.016, 0.285), linenMat);
    pageRight.position.set(0.106, 0.040, -0.01);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.020, 0.31), tartanStripeMat);
    ribbon.position.set(0, 0.043, 0.01);
    deskSlope.add(deskBoard, deskLip, bookCover, pageLeft, pageRight, ribbon);

    // Emerald-glass banker's reading lamp crowning the lectern
    const emeraldMat = new THREE.MeshStandardMaterial({
      color: '#16794b',
      emissive: '#34d399',
      emissiveIntensity: 0.58,
      roughness: 0.25,
      metalness: 0.12,
    });
    const bankerArm = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.20, 8), this.mats.brass);
    bankerArm.position.set(0, 1.22, -0.16);
    const bankerShade = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.24, 12), emeraldMat);
    bankerShade.rotation.z = Math.PI * 0.5;
    bankerShade.position.set(0, 1.30, -0.11);
    const lecGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#ffdf8e', transparent: true, opacity: 0.38, depthWrite: false })
    );
    lecGlow.position.set(0, 1.24, -0.08);
    lecGrp.add(lecPlinth, lecPed, lecCollar, deskSlope, bankerArm, bankerShade, lecGlow);
    group.add(lecGrp);

    interactables.push({
      x: lecX,
      y: foyerY + 1.08,
      z: lecZ,
      radius: 2.65,
      inspectObj: lecGrp,
      noInspect: true,
      label: 'Open Station Visitor Logbook (Read & Sign Ledger)',
      getLabel: (game) => {
        const entries = game?.collab?.getLogbookEntries?.() || [];
        const last = entries.length > 0 ? entries[entries.length - 1] : null;
        if (last && last.author) {
          return `Open Station Visitor Logbook (${entries.length} entries · Latest by ${last.author})`;
        }
        return 'Open Station Visitor Logbook (Read & Sign Ledger)';
      },
      action: (sound, game) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        if (game && game.openLogbookModal) {
          game.openLogbookModal();
        }
        return '';
      },
    });

    // -----------------------------------------------------------------------
    // 4. EAST FOYER LIVE SHARED TRAVELERS' CHALKBOARD (boardId = "1:176")
    //    Centered cleanly on flat South Foyer Wall edge 206 (x = 149.86..152.03, z = 1.78),
    //    84cm clear west of the Bas-Relief Plaque (x = 153.02) and clear of benches/stands!
    // -----------------------------------------------------------------------
    const foyerBoardRoom = {
      id: '176',
      dept: "Travelers' Foyer",
      spaceType: 'corridor',
      areaSqFt: 420,
    };
    const boardRes = this.setpieces.buildSharedClassroomChalkboard(
      150.95,
      foyerY,
      1.748,
      Math.PI,
      1.74,
      '1',
      foyerBoardRoom,
      group,
      interactables,
      false
    );
    if (Array.isArray(wallFixtures) && boardRes) {
      wallFixtures.push({ x: 150.95, z: 1.748, nx: 0, nz: -1, halfSpan: boardRes.halfSpan, kind: 'corkboard' });
    }

    // -----------------------------------------------------------------------
    // 5. DROPPED EVACUATION PAPERS TRAIL (BH 161D -> SUITE 161 -> BH 176 MAIN HALL)
    //    Organic breadcrumb trail of seminar proofs, 21-cm graph plots & a spilled
    //    manila dossier leading from the 161D Grad Lounge out into the Grand Atrium!
    // -----------------------------------------------------------------------
    {
      const paperTrailGrp = new THREE.Group();
      paperTrailGrp.name = 'gradLoungePaperTrail';

      const makeSheetMat = (variant) => {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 332;
        const ctx = c.getContext('2d');
        if (ctx) {
          const bgPalette = ['#f4ebd4', '#e8f1ea', '#efe3c6', '#dfc394'];
          ctx.fillStyle = bgPalette[variant % 4];
          ctx.fillRect(0, 0, 256, 332);
          ctx.strokeStyle = 'rgba(72, 56, 38, 0.28)';
          ctx.lineWidth = 3;
          ctx.strokeRect(6, 6, 244, 320);

          if (variant === 0) {
            // Cream Seminar Proof Sheet with causal graph diagram
            ctx.fillStyle = '#3b2c1e';
            ctx.font = 'bold 12px Georgia, serif';
            ctx.fillText('PHILOSOPHY · BH 161 SEMINAR', 20, 30, 216);
            ctx.fillStyle = '#7f1d1d';
            ctx.fillRect(20, 38, 216, 2);
            ctx.strokeStyle = '#2c3e50';
            ctx.lineWidth = 2;
            ctx.strokeRect(42, 62, 54, 30);
            ctx.strokeRect(156, 62, 54, 30);
            ctx.strokeRect(99, 114, 58, 30);
            ctx.beginPath();
            ctx.moveTo(96, 77);
            ctx.lineTo(156, 77);
            ctx.moveTo(72, 92);
            ctx.lineTo(114, 114);
            ctx.moveTo(180, 92);
            ctx.lineTo(142, 114);
            ctx.stroke();
            ctx.fillStyle = 'rgba(42, 34, 26, 0.68)';
            for (let r = 0; r < 8; r++) {
              ctx.fillRect(22, 166 + r * 17, r % 3 === 2 ? 154 : 208, 2.5);
            }
            ctx.save();
            ctx.translate(178, 294);
            ctx.rotate(-0.16);
            ctx.strokeStyle = 'rgba(158, 34, 28, 0.78)';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(-54, -14, 108, 24);
            ctx.fillStyle = 'rgba(158, 34, 28, 0.82)';
            ctx.font = 'bold 11px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('EVAC · BOX B', 0, 2, 98);
            ctx.restore();
          } else if (variant === 1) {
            // Pale-green quadrille graph plot (21-cm drift curve)
            ctx.strokeStyle = 'rgba(46, 125, 107, 0.22)';
            ctx.lineWidth = 1;
            for (let gx = 16; gx < 244; gx += 16) {
              ctx.beginPath();
              ctx.moveTo(gx, 16);
              ctx.lineTo(gx, 316);
              ctx.stroke();
            }
            for (let gy = 16; gy < 318; gy += 16) {
              ctx.beginPath();
              ctx.moveTo(16, gy);
              ctx.lineTo(240, gy);
              ctx.stroke();
            }
            ctx.fillStyle = '#1b4332';
            ctx.font = 'bold 11px "Courier New", monospace';
            ctx.fillText('21-CM HARMONIC · LOG 137', 22, 32, 210);
            ctx.strokeStyle = '#1d3557';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let px = 22; px <= 234; px += 4) {
              const tNorm = (px - 22) / 212;
              const py = 148 + Math.sin(tNorm * Math.PI * 5.5) * (42 * Math.exp(-tNorm * 0.7));
              if (px === 22) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.fillStyle = 'rgba(29, 53, 87, 0.62)';
            for (let r = 0; r < 4; r++) {
              ctx.fillRect(24, 232 + r * 18, r === 3 ? 136 : 196, 2.5);
            }
          } else if (variant === 2) {
            // Buff mimeographed evacuation manifest
            ctx.fillStyle = '#2d241b';
            ctx.font = 'bold 12px "Courier New", monospace';
            ctx.fillText('DIETRICH TUG MANIFEST #3', 20, 32, 216);
            ctx.fillStyle = '#4a3b2c';
            ctx.fillRect(20, 40, 216, 2);
            for (let r = 0; r < 10; r++) {
              const ry = 64 + r * 24;
              ctx.strokeStyle = 'rgba(64, 52, 38, 0.55)';
              ctx.strokeRect(22, ry - 10, 12, 12);
              if (r < 8) {
                ctx.fillStyle = '#7f1d1d';
                ctx.font = 'bold 13px sans-serif';
                ctx.fillText('✓', 23, ry, 14);
              }
              ctx.fillStyle = 'rgba(48, 38, 28, 0.65)';
              ctx.fillRect(44, ry - 5, r % 2 === 0 ? 182 : 154, 2.5);
            }
          } else {
            // Manila field dossier jacket with crimson band
            ctx.fillStyle = '#991b1b';
            ctx.fillRect(16, 26, 224, 22);
            ctx.fillStyle = '#fef3c7';
            ctx.font = 'bold 12px "Courier New", monospace';
            ctx.textAlign = 'center';
            ctx.fillText('SUITE 161 -> ATRIUM -> 219', 128, 42, 210);
            ctx.textAlign = 'left';
            ctx.strokeStyle = 'rgba(78, 52, 28, 0.48)';
            ctx.lineWidth = 2;
            ctx.strokeRect(26, 70, 204, 198);
            ctx.fillStyle = 'rgba(78, 52, 28, 0.58)';
            for (let r = 0; r < 6; r++) {
              ctx.fillRect(40, 96 + r * 24, r === 5 ? 120 : 172, 3);
            }
          }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.84,
          metalness: 0.02,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
      };

      const sheetMats = [0, 1, 2, 3].map(makeSheetMat);
      const sheetGeo = new THREE.PlaneGeometry(0.24, 0.31);
      const folderGeo = new THREE.PlaneGeometry(0.30, 0.37);

      // 16 verified walkable breadcrumbs: 161D couch -> east doorway -> north up 161 ->
      // west along 161 cross-hall -> south out double glass doors -> 176 Grand East Atrium!
      const trailClusters = [
        { x: 147.85, z: -16.62, yaw: 0.42, v: 0, fan: false },
        { x: 149.10, z: -16.36, yaw: -0.28, v: 1, fan: true },
        { x: 150.22, z: -16.24, yaw: 0.16, v: 2, fan: false },
        { x: 151.06, z: -15.65, yaw: 1.24, v: 0, fan: false },
        { x: 151.18, z: -14.35, yaw: 1.68, v: 1, fan: true },
        { x: 151.10, z: -12.95, yaw: 1.42, v: 2, fan: false },
        { x: 151.16, z: -11.55, yaw: 1.85, v: 0, fan: false },
        { x: 150.48, z: -10.78, yaw: 2.68, v: 1, fan: true },
        { x: 149.25, z: -10.72, yaw: 2.95, v: 3, fan: true, isDossier: true },
        { x: 148.02, z: -10.68, yaw: -2.72, v: 0, fan: false },
        { x: 147.46, z: -9.55, yaw: -1.78, v: 2, fan: false },
        { x: 147.36, z: -8.25, yaw: -1.46, v: 1, fan: true },
        { x: 147.26, z: -7.05, yaw: -1.62, v: 0, fan: false },
        { x: 147.18, z: -5.92, yaw: -1.35, v: 2, fan: true },
        { x: 147.52, z: -4.82, yaw: -0.94, v: 1, fan: false },
        { x: 148.18, z: -3.98, yaw: -0.68, v: 0, fan: true },
      ];

      for (let i = 0; i < trailClusters.length; i++) {
        const cl = trailClusters[i];
        const baseY = yAt(cl.x) + 0.027; // >= +10mm proud above parquet, quarry tile, and wood doorway thresholds!
        if (cl.isDossier) {
          const folderMesh = new THREE.Mesh(folderGeo, sheetMats[3]);
          folderMesh.rotation.x = -Math.PI * 0.5;
          folderMesh.rotation.z = cl.yaw;
          folderMesh.position.set(cl.x, baseY, cl.z);
          paperTrailGrp.add(folderMesh);

          const s1 = new THREE.Mesh(sheetGeo, sheetMats[1]);
          s1.rotation.x = -Math.PI * 0.5;
          s1.rotation.z = cl.yaw + 0.36;
          s1.position.set(cl.x - 0.14, baseY + 0.006, cl.z + 0.08);
          const s2 = new THREE.Mesh(sheetGeo, sheetMats[0]);
          s2.rotation.x = -Math.PI * 0.5;
          s2.rotation.z = cl.yaw - 0.44;
          s2.position.set(cl.x + 0.15, baseY + 0.012, cl.z - 0.06);
          const brassClip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.008, 0.018), this.mats.brass);
          brassClip.position.set(cl.x - 0.04, baseY + 0.016, cl.z - 0.12);
          brassClip.rotation.y = cl.yaw;
          paperTrailGrp.add(s1, s2, brassClip);
        } else {
          const primary = new THREE.Mesh(sheetGeo, sheetMats[cl.v % 3]);
          primary.rotation.x = -Math.PI * 0.5;
          primary.rotation.z = cl.yaw;
          primary.position.set(cl.x, baseY, cl.z);
          paperTrailGrp.add(primary);

          if (cl.fan) {
            const second = new THREE.Mesh(sheetGeo, sheetMats[(cl.v + 1) % 3]);
            second.rotation.x = -Math.PI * 0.5;
            second.rotation.z = cl.yaw + (i % 2 === 0 ? 0.48 : -0.52);
            second.position.set(
              cl.x + (i % 2 === 0 ? 0.11 : -0.10),
              baseY + 0.006,
              cl.z + (i % 2 === 0 ? -0.08 : 0.09)
            );
            paperTrailGrp.add(second);
          }
        }
      }

      group.add(paperTrailGrp);

      const spilledDossierNote = {
        id: 'spilled_dossier_suite_161_trail',
        from: 'Modal Epistemology Working Group (BH 161)',
        to: 'Containment Review Desk · Suite 219 (Floor 2 West)',
        date: 'Orbit 41,208 · 11m Before Collar Severance',
        subject: 'FOLDER 4 — Unquenched Harmonic Drift & Aborted Safing Notes',
        salutation: 'Scrawled across inside flap of Manila Folder 4:',
        body: [
          'The crate strap snapped outside 161J just as Hornbostel’s Abort-Safing bell came over the intercom. Leave the loose proofs on the parquet — nobody is going up to Suite 219 to pull the damper rods by hand with the West Wing already ringing at 1420 MHz.',
          'Keep moving south through the glass doors into the Main Hall. Even from the Atrium steps you can feel the floor grade humming against the unbraked gyrostat down in B50.',
        ],
        signoff: '— K. K. & S. R. (BH 161)',
        postscript: 'penciled at bottom edge: "p_137 = 773 — if the Sperry gimbal in B50 and the Stern beam in B6 stay unquenched, the whole hull becomes an interferometer."',
        sourceTitle: 'Spilled from an evacuation crate mid-corridor in Suite 161 between the Grad Lounge and the Main Hall.',
      };

      interactables.push({
        x: 149.25,
        y: loungeY + 0.08,
        z: -10.72,
        radius: 1.95,
        noInspect: true,
        label: 'Read Spilled Seminar Dossier (Dropped in Evacuation)',
        action: (sound, game) => {
          sound?.playPageTurn?.() || sound?.playClockTick?.();
          if (game && game.openLetterModal) {
            game.openLetterModal(spilledDossierNote);
          }
          return '';
        },
      });
    }

    // Gentle living animations for mug steam, note halo & lectern lamp
    animators.push((t) => {
      for (let s = 0; s < steamPuffs.length; s++) {
        const ph = (t * 0.55 + s * 0.33) % 1;
        const puff = steamPuffs[s];
        puff.position.y = 0.80 + ph * 0.20;
        puff.position.x = -0.13 + Math.sin(t * 1.9 + s * 2.1) * 0.016;
        puff.scale.setScalar(0.75 + ph * 0.85);
      }
      noteHalo.scale.setScalar(0.92 + 0.12 * Math.sin(t * 2.8));
      lecGlow.scale.setScalar(0.88 + 0.16 * Math.sin(t * 2.2 + 0.8));
    });
  }

  /**
   * Floor 1 · Room 161F (Philosophy Suite) — Sealed Asteroid-Breached & Vented Office Vignette:
   * - Bolted brass/oxide emergency bulkhead lock-bars, frost-rimmed door gasket, 0.00 kPa Bourdon gauge,
   *   and Clark Glymour causal-discovery quarantine notice on the Suite 161 corridor side (x = 152.395, z = -13.252).
   * - Inside 161F (viewed through the sealed glass door & from EVA Pod 4): a fusion-crusted carbonaceous chondrite
   *   asteroid lodged in a splintered oak desk, scorched floor gouge, chairs/curtains/papers violently sucked
   *   eastward out the shattered exterior window (x = 157.94, z = -13.76) into hard vacuum!
   */
  _buildPhilosophy161FAsteroidBreach(yAt, group, animators, interactables) {
    const vigGrp = new THREE.Group();
    vigGrp.name = 'philosophy161FAsteroidBreach';
    const doorX = 152.395;
    const doorZ = -13.252;
    const doorY = yAt(doorX);
    const winX = 157.939;
    const winZ = -13.763;
    const roomY = yAt(155.0);

    const frostMat = new THREE.MeshStandardMaterial({
      color: '#e8f4fc',
      emissive: '#bae6fd',
      emissiveIntensity: 0.18,
      roughness: 0.42,
      metalness: 0.08,
    });
    const hazardRedMat = new THREE.MeshStandardMaterial({
      color: '#991b1b',
      roughness: 0.46,
      metalness: 0.35,
    });
    const hazardGoldMat = new THREE.MeshStandardMaterial({
      color: '#eab308',
      roughness: 0.42,
      metalness: 0.28,
    });
    const scorchMat = new THREE.MeshStandardMaterial({
      color: '#1b1613',
      roughness: 0.94,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const chondriteMat = new THREE.MeshStandardMaterial({
      color: '#2a2523',
      roughness: 0.86,
      metalness: 0.34,
    });
    const olivineVeinMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const curtainMat = new THREE.MeshStandardMaterial({
      color: '#6e2620',
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    // -----------------------------------------------------------------------
    // 1. CORRIDOR BULKHEAD CLAMPS, FROST GASKET, 0.00 kPa GAUGE & GLYMOUR NOTICE
    // -----------------------------------------------------------------------
    const clampX = doorX - 0.135; // Proud on Suite 161 corridor (-X) side of door casing
    for (const barH of [0.68, 2.02]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.085, 1.48), hazardRedMat);
      bar.position.set(clampX, doorY + barH, doorZ);
      vigGrp.add(bar);
      // Diagonal hazard stripes & heavy brass dogging bolts at both jambs
      for (const sgn of [-1, 1]) {
        const dog = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.14), this.mats.brass);
        dog.position.set(clampX - 0.01, doorY + barH, doorZ + sgn * 0.66);
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 6), this.mats.darkIron);
        bolt.rotation.z = Math.PI * 0.5;
        bolt.position.set(clampX - 0.03, doorY + barH, doorZ + sgn * 0.66);
        vigGrp.add(dog, bolt);
      }
      for (let k = -2; k <= 2; k++) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.078, 0.09), hazardGoldMat);
        stripe.position.set(clampX, doorY + barH, doorZ + k * 0.24);
        vigGrp.add(stripe);
      }
    }

    // Flash-frozen hoarfrost rime crystals condensed along the cold vacuum door seam & threshold
    for (let f = 0; f < 9; f++) {
      const fz = doorZ - 0.56 + f * 0.14;
      const rimeBot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026 + (f % 3) * 0.008, 0), frostMat);
      rimeBot.position.set(doorX - 0.055, doorY + 0.03, fz);
      rimeBot.scale.set(0.6, 0.5, 1.3);
      vigGrp.add(rimeBot);
    }

    // Bourdon Differential Vacuum Gauge ("0.00 kPa · HARD VACUUM") + Crimson Strobe on North Jamb (z = -12.42)
    const gaugeZ = doorZ + 0.83;
    const gaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.048, 20), this.mats.brass);
    gaugeCase.rotation.z = Math.PI * 0.5;
    gaugeCase.position.set(doorX - 0.10, doorY + 1.62, gaugeZ);
    const gaugeCanv = document.createElement('canvas');
    gaugeCanv.width = 192;
    gaugeCanv.height = 192;
    const gCtx = gaugeCanv.getContext('2d');
    if (gCtx) {
      gCtx.fillStyle = '#f8f1dc';
      gCtx.beginPath();
      gCtx.arc(96, 96, 90, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.strokeStyle = '#7f1d1d';
      gCtx.lineWidth = 8;
      gCtx.beginPath();
      gCtx.arc(96, 96, 76, Math.PI * 0.75, Math.PI * 1.15);
      gCtx.stroke();
      gCtx.fillStyle = '#1f2937';
      gCtx.font = 'bold 18px "Courier New", monospace';
      gCtx.textAlign = 'center';
      gCtx.fillText('0.00 kPa', 96, 126, 140);
      gCtx.fillStyle = '#991b1b';
      gCtx.font = 'bold 14px sans-serif';
      gCtx.fillText('HARD VACUUM', 96, 148, 136);
      // Needle pinned hard against 0.00 kPa stop!
      gCtx.strokeStyle = '#dc2626';
      gCtx.lineWidth = 5;
      gCtx.beginPath();
      gCtx.moveTo(96, 96);
      gCtx.lineTo(38, 128);
      gCtx.stroke();
    }
    const gaugeTex = new THREE.CanvasTexture(gaugeCanv);
    gaugeTex.colorSpace = THREE.SRGBColorSpace;
    const gaugeFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.092, 20),
      new THREE.MeshBasicMaterial({
        map: gaugeTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    gaugeFace.rotation.y = -Math.PI * 0.5;
    gaugeFace.position.set(doorX - 0.132, doorY + 1.62, gaugeZ);
    const gaugePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.24, 8), this.mats.copper);
    gaugePipe.rotation.x = Math.PI * 0.5;
    gaugePipe.position.set(doorX - 0.07, doorY + 1.50, gaugeZ - 0.12);
    const vacBeaconMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const vacBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), vacBeaconMat);
    vacBeacon.position.set(doorX - 0.11, doorY + 1.82, gaugeZ);
    vigGrp.add(gaugeCase, gaugeFace, gaugePipe, vacBeacon);

    // Clark Glymour Causal Quarantine Clipboard & DAG Sheet on South Jamb (z = -14.112, where Room 161 plaster wall steps out to x = 152.313!)
    const noteZ = doorZ - 0.86;
    const southJambWallX = 152.313;
    const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.48, 0.36), this.mats.woodDark);
    boardBack.position.set(southJambWallX - 0.022, doorY + 1.46, noteZ);
    const boardClip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.045, 0.14), this.mats.brass);
    boardClip.position.set(southJambWallX - 0.046, doorY + 1.68, noteZ);

    const nCanv = document.createElement('canvas');
    nCanv.width = 384;
    nCanv.height = 512;
    const nCtx = nCanv.getContext('2d');
    if (nCtx) {
      nCtx.fillStyle = '#f5ecd5';
      nCtx.fillRect(0, 0, 384, 512);
      nCtx.fillStyle = '#991b1b';
      nCtx.fillRect(18, 18, 348, 44);
      nCtx.fillStyle = '#fef3c7';
      nCtx.font = 'bold 17px "Courier New", monospace';
      nCtx.textAlign = 'center';
      nCtx.fillText('SEALED · BH 161F · 0.00 kPa', 192, 46, 332);

      nCtx.fillStyle = '#1e293b';
      nCtx.font = 'bold 14px Georgia, serif';
      nCtx.fillText('EMPIRICAL INTERVENTION NOTICE', 192, 86, 336);
      nCtx.font = 'italic 13px Georgia, serif';
      nCtx.fillText('do(East_Window = SHATTERED)', 192, 108, 336);

      // Causal DAG 1: Bolide -> Window -> Pressure
      nCtx.strokeStyle = '#1e3a8a';
      nCtx.lineWidth = 2.5;
      for (const [bx, lbl] of [[24, 'Bolide'], [148, 'Window'], [272, '0 kPa']]) {
        nCtx.strokeRect(bx, 128, 88, 34);
        nCtx.fillStyle = '#0f172a';
        nCtx.font = 'bold 13px "Courier New", monospace';
        nCtx.fillText(lbl, bx + 44, 150, 80);
      }
      nCtx.beginPath();
      nCtx.moveTo(112, 145); nCtx.lineTo(146, 145);
      nCtx.moveTo(236, 145); nCtx.lineTo(270, 145);
      nCtx.stroke();

      // Causal DAG 2: Collider warning! Vacuum -> Clamps <- Sane_Warden
      nCtx.fillStyle = '#7f1d1d';
      nCtx.font = 'bold 12px "Courier New", monospace';
      nCtx.fillText('COLLIDER WARNING (TETRAD VII):', 192, 198, 336);
      nCtx.strokeStyle = '#7f1d1d';
      for (const [bx, lbl] of [[20, 'Vacuum'], [144, 'Clamps'], [268, 'Sane']]) {
        nCtx.strokeRect(bx, 212, 94, 34);
        nCtx.fillStyle = '#1e293b';
        nCtx.fillText(lbl, bx + 47, 234, 86);
      }
      nCtx.beginPath();
      nCtx.moveTo(114, 229); nCtx.lineTo(142, 229);
      nCtx.moveTo(268, 229); nCtx.lineTo(240, 229);
      nCtx.stroke();

      nCtx.textAlign = 'left';
      nCtx.fillStyle = '#334155';
      nCtx.font = '13px Georgia, serif';
      const blurb = [
        'No “closest possible world” needed:',
        'look through the glass. Unbolting',
        'clamps will NOT restore pressure.',
        '— Prof. C. Glymour-IV (BH 161)',
      ];
      blurb.forEach((ln, idx) => nCtx.fillText(ln, 26, 286 + idx * 24, 332));

      nCtx.fillStyle = '#991b1b';
      nCtx.font = 'bold 13px "Courier New", monospace';
      nCtx.fillText('PRESS [E] TO READ FULL NOTICE', 26, 476, 332);
    }
    const nTex = new THREE.CanvasTexture(nCanv);
    nTex.colorSpace = THREE.SRGBColorSpace;
    const boardSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.33, 0.44),
      new THREE.MeshStandardMaterial({
        map: nTex,
        emissive: '#ffffff',
        emissiveMap: nTex,
        emissiveIntensity: 0.24,
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    boardSheet.rotation.y = -Math.PI * 0.5;
    boardSheet.position.set(southJambWallX - 0.040, doorY + 1.45, noteZ);
    vigGrp.add(boardBack, boardClip, boardSheet);

    // -----------------------------------------------------------------------
    // 2. INSIDE DEPRESSURIZED ROOM 161F — ASTEROID, SPLINTERED DESK & VENTING TO SPACE!
    // -----------------------------------------------------------------------
    // Cold blue-white deep-space starlight pouring inward through the smashed east window
    const breachLight = new THREE.PointLight('#a5d8ff', 1.45, 9.5);
    breachLight.position.set(winX - 0.55, roomY + 2.05, winZ);
    vigGrp.add(breachLight);

    // Scorched bolide skid trench across the parquet floor from window (157.4, -13.72) -> desk impact (154.55, -13.48)
    const skidMark = new THREE.Mesh(new THREE.PlaneGeometry(2.95, 0.52), scorchMat);
    skidMark.rotation.x = -Math.PI * 0.5;
    skidMark.rotation.z = -0.085;
    skidMark.position.set(155.95, roomY + 0.018, -13.60);
    vigGrp.add(skidMark);

    // Splintered, overturned Philosophy Professor's oak desk & scattered drawer at (154.68, -13.48)
    const deskWreck = new THREE.Group();
    deskWreck.position.set(154.68, roomY, -13.48);
    deskWreck.rotation.set(0.34, -0.22, 0.42); // Canted violently up & back from bolide strike!
    const dSlabL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.74), this.mats.oak);
    dSlabL.position.set(-0.36, 0.52, -0.24);
    dSlabL.rotation.z = 0.26;
    const dSlabR = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.055, 0.74), this.mats.oak);
    dSlabR.position.set(0.34, 0.48, 0.28);
    dSlabR.rotation.z = -0.32;
    const dPed = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.68, 0.46), this.mats.woodDark);
    dPed.position.set(0.05, 0.34, 0.42);
    deskWreck.add(dSlabL, dSlabR, dPed);
    vigGrp.add(deskWreck);

    // Pitted Carbonaceous Chondrite Asteroid (0.76m x 0.60m) embedded right in the smashed desk!
    const astGrp = new THREE.Group();
    astGrp.position.set(154.48, roomY + 0.54, -13.46);
    const astGeo = new THREE.IcosahedronGeometry(0.39, 1);
    const aPos = astGeo.attributes.position;
    for (let i = 0; i < aPos.count; i++) {
      const vx = aPos.getX(i), vy = aPos.getY(i), vz = aPos.getZ(i);
      const crag = 0.82 + 0.28 * Math.sin(vx * 9.1 + vy * 5.7) * Math.cos(vz * 8.3 - vx * 4.2);
      aPos.setXYZ(i, vx * crag * 1.18, vy * crag * 0.86, vz * crag * 1.02);
    }
    astGeo.computeVertexNormals();
    const astRock = new THREE.Mesh(astGeo, chondriteMat);
    astGrp.add(astRock);
    // Glowing shock-heated amber olivine/troilite veins & impact fragments around the desk
    for (const [vx, vy, vz, r] of [[0.22, 0.10, 0.18, 0.065], [-0.18, 0.16, -0.14, 0.052], [0.06, -0.15, -0.24, 0.048]]) {
      const vein = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), olivineVeinMat);
      vein.position.set(vx, vy, vz);
      astGrp.add(vein);
    }
    for (const [fx, fz, fr] of [[154.05, -13.12, 0.09], [154.92, -14.08, 0.11], [155.35, -13.18, 0.08], [153.78, -13.75, 0.07]]) {
      const frag = new THREE.Mesh(new THREE.DodecahedronGeometry(fr, 0), chondriteMat);
      frag.position.set(fx, roomY + fr * 0.72, fz);
      frag.rotation.set(fx, fz, fx + fz);
      vigGrp.add(frag);
    }
    vigGrp.add(astGrp);

    // Evidence of Explosive Venting Outward to Space (+X toward x = 157.94, z = -13.76):
    // a) Swivel chair & brass wastebasket sucked eastward and jammed crookedly into the shattered window breach!
    const wedgedChair = new THREE.Group();
    wedgedChair.position.set(winX - 0.34, roomY + 1.18, winZ + 0.42);
    wedgedChair.rotation.set(0.68, 0.52, -0.95);
    const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), this.mats.woodDark);
    const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.48, 0.05), this.mats.oak);
    chBack.position.set(0, 0.26, -0.21);
    const chStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), this.mats.brass);
    chStem.position.set(0, -0.22, 0);
    wedgedChair.add(chSeat, chBack, chStem);
    vigGrp.add(wedgedChair);

    // b) Torn crimson drapery / window blind strips whipped OUTWARD through the smashed window into vacuum!
    const tornCurtains = [];
    for (const [cz, cy, lenC, pitchC] of [
      [winZ - 1.18, 2.35, 1.35, -0.18],
      [winZ - 1.10, 1.55, 1.12, 0.24],
      [winZ + 1.16, 2.15, 1.28, 0.14],
    ]) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(lenC, 0.28), curtainMat);
      strip.position.set(winX + lenC * 0.42, roomY + cy, cz);
      strip.rotation.set(pitchC, 0.08, 0.12);
      vigGrp.add(strip);
      tornCurtains.push({ mesh: strip, baseRotY: 0.08, baseRotZ: 0.12 });
    }

    // c) Toppled bookcase along south wall (155.3, -12.32) with books spilled eastward toward the hull breach
    const bookcase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.95, 0.34), this.mats.oak);
    bookcase.position.set(155.35, roomY + 0.96, -12.30);
    bookcase.rotation.z = -0.16; // Leaning eastward toward the decompression suction!
    vigGrp.add(bookcase);

    // d) Zero-G Floating Plume of TETRAD Seminar Papers, Books, Mug & Flash-Frozen Ice Crystals
    //    spanning from inside 161F (x = 153.6) straight out through the smashed window into space (x = 160.4)!
    const paperGeo = new THREE.PlaneGeometry(0.23, 0.30);
    const paperMat = new THREE.MeshStandardMaterial({
      color: '#f4ebd4',
      roughness: 0.80,
      side: THREE.DoubleSide,
    });
    const bookGeo = new THREE.BoxGeometry(0.24, 0.045, 0.17);
    const floaters = [];
    const floaterSpecs = [
      // Inside 161F (clearly visible through the sealed glass door!)
      { x: 153.55, y: 1.58, z: -13.15, kind: 'paper' },
      { x: 153.92, y: 1.92, z: -13.68, kind: 'book' },
      { x: 154.35, y: 1.74, z: -12.88, kind: 'paper' },
      { x: 155.10, y: 1.44, z: -13.95, kind: 'ice' },
      { x: 155.65, y: 2.12, z: -13.42, kind: 'paper' },
      { x: 156.25, y: 1.66, z: -13.65, kind: 'book' },
      { x: 156.85, y: 1.95, z: -13.88, kind: 'paper' },
      { x: 157.35, y: 1.52, z: -13.52, kind: 'ice' },
      // Ejected right through the smashed window (x = 157.94) out into open space!
      { x: 158.35, y: 1.84, z: -13.72, kind: 'paper' },
      { x: 158.85, y: 2.18, z: -14.05, kind: 'ice' },
      { x: 159.35, y: 1.62, z: -13.40, kind: 'book' },
      { x: 159.95, y: 2.34, z: -13.85, kind: 'paper' },
      { x: 160.55, y: 1.90, z: -13.55, kind: 'ice' },
    ];
    floaterSpecs.forEach((sp, idx) => {
      let m;
      if (sp.kind === 'book') {
        m = new THREE.Mesh(bookGeo, idx % 2 === 0 ? this.mats.suitAccent : this.mats.bookOchre);
      } else if (sp.kind === 'ice') {
        m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), frostMat);
      } else {
        m = new THREE.Mesh(paperGeo, paperMat);
      }
      m.position.set(sp.x, roomY + sp.y, sp.z);
      m.rotation.set(idx * 0.7, idx * 1.1, idx * 0.5);
      vigGrp.add(m);
      floaters.push({ mesh: m, baseY: roomY + sp.y, phase: idx * 0.85 });
    });

    group.add(vigGrp);

    animators.push((t) => {
      const pulse = 0.45 + 0.55 * Math.max(0, Math.sin(t * 3.4));
      vacBeaconMat.color.setRGB(0.35 + 0.65 * pulse, 0.06 * pulse, 0.06 * pulse);
      for (let i = 0; i < floaters.length; i++) {
        const fl = floaters[i];
        fl.mesh.position.y = fl.baseY + Math.sin(t * 0.65 + fl.phase) * 0.045;
        fl.mesh.rotation.x += 0.0025 * ((i % 3) - 1 || 1);
        fl.mesh.rotation.y += 0.0032;
      }
      for (let c = 0; c < tornCurtains.length; c++) {
        const tc = tornCurtains[c];
        tc.mesh.rotation.z = tc.baseRotZ + Math.sin(t * 0.5 + c * 1.7) * 0.025;
      }
    });

    const glymourVacuumLetter = {
      id: 'glymour_161f_asteroid_causal_notice',
      from: 'Prof. C. Glymour-IV & Facilities Pressure Watch (Dept. of Philosophy, BH 161)',
      to: 'All Faculty, Graduate Fellows & Counterfactual Metaphysicians',
      date: 'Orbit 41,207 · 19h Prior to Station Abandonment',
      subject: 'SEALED OFFICE BH 161F — HARD VACUUM (0.00 kPa) · DO NOT PRY CLAMPS',
      salutation: 'NOTICE OF UNSCHEDULED EMPIRICAL INTERVENTION:',
      body: [
        'At 14:12 yesterday, a 410-kilogram carbonaceous chondrite executed an exogenous surgical intervention do(East_Window = SHATTERED) on Office 161F, followed within 0.4 seconds by P(Cabin_Pressure = 0 | do(East_Window = SHATTERED)) = 1 and the rapid relocation of three seminar chairs, one drapery rod, and the draft galleys of Causation, Prediction, and Search into Saturn’s ring plane.',
        'Before another visiting metaphysician raises their hand at colloquium: NO, we do not need to intuit the “closest possible world” in which the rock missed Baker Hall by four inches in order to know what broke the desk. Look through the door glass. The directed acyclic graph has three vertices—\n\n      Bolide_Momentum  ──►  Window_Integrity  ──►  Cabin_Pressure\n\n—it satisfies the Causal Markov and Faithfulness conditions without heroic assumptions, and TETRAD VII recovered the unique equivalence class from the hallway barometer trace in four milliseconds.',
        'Please also respect the collider wired into this bulkhead:\n\n      Interior_Vacuum  ──►  Clamps_Bolted_Shut  ◄──  Warden_Still_Sane\n\nConditioning on the brass lock-bars being bolted does NOT mean unbolting them will restore atmosphere; mistaking an observation for an intervention here will merely add your lungs to the exterior debris plume as a downstream descendant.',
      ],
      signoff: '— C. Glymour-IV\nAlumni Chair of Causal Discovery & Methodology, BH 161\n(Countersigned: H. V. Hornbostel-IX, Emergency Bulkhead Watch)',
      postscript: 'Penciled across bottom corner at 03:42: “Hull patch crew evacuated aboard Miami Gaiasphere Tug #3. By departmental seniority rules, the chondrite now holds Acting Chair of 161F.”',
      sourceTitle: 'Clipped to the bolted vacuum bulkhead of Office BH 161F (Floor 1 · Philosophy Suite).',
    };

    interactables.push({
      x: doorX - 0.14,
      y: doorY + 1.46,
      z: doorZ - 0.25,
      radius: 2.55,
      noInspect: true,
      label: 'Read Sealed Bulkhead Notice — BH 161F (Clark Glymour Causal Advisory)',
      action: (sound, game) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        if (game && game.openLetterModal) {
          game.openLetterModal(glymourVacuumLetter);
        }
        return '';
      },
    });
  }

  /**
   * Mode A Narrative Chapter 8 (Part 1) — Floor 3 · Suite 319 East Mezzanine Overlook:
   * 1928 Leeds & Northrup Six-Pen Harmonic Strip-Chart Chronograph (Channels p1..p5 : 2·3·5·7·11 ⇄ p6 : 13).
   * Left running after the Evacuation Quorum tore off the 03:25–03:49 sheet at 03:49:12 and carried it into 319H.
   * Pens 1–4 oscillate strictly from the player's personal activeRelayIds (C09); once all 4/4 departmental forks
   * sing in phase, Sum Pen 5 (p5 = 11) and Crimson Pen 6 (p6 = 13 · L4 Counter-Phase Reply) spring alive in 3D!
   */
  _build319HarmonicChronographRecorder(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.name = 'suite319HarmonicChronograph';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const RELAY_DEFS = [
      { id: 'relay_phil', code: '2:D4',  room: 'BH 145C', freq: 3.1, hex: '#fbbf24' },
      { id: 'relay_stat', code: '3:F#4', room: 'PH 132',  freq: 3.9, hex: '#f59e0b' },
      { id: 'relay_eng',  code: '5:A4',  room: 'PH A27B', freq: 4.7, hex: '#fbbf24' },
      { id: 'relay_hist', code: '7:D5',  room: 'BH 254',  freq: 6.1, hex: '#f59e0b' },
    ];

    // 1. Compact quartersawn mahogany & brass pedestal (0.38m × 0.36m footprint, clears z=-1.46 catwalk & center dais)
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.08, 0.36), this.mats.mahogany);
    base.position.y = 0.04;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.78, 0.28), this.mats.mahogany);
    shaft.position.y = 0.47;
    const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.38), this.mats.brass);
    plinthCap.position.y = 0.885;
    g.add(base, shaft, plinthCap);

    // Braided copper telemetry conduit dropping into the 319 mezzanine well fascia
    const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.88, 10), this.mats.copper);
    conduit.position.set(0, 0.44, -0.17);
    g.add(conduit);

    // 2. Sloped cast-iron & bevelled-brass 6-pen chart recorder case
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.34), this.mats.darkIron);
    body.position.set(0, 1.02, -0.01);
    g.add(body);

    // Engraved brass front nameplate (+22 mm proud of body front face z=0.16, polygonOffset -2)
    const npCanv = document.createElement('canvas');
    npCanv.width = 512;
    npCanv.height = 96;
    const npCtx = npCanv.getContext('2d');
    if (npCtx) {
      npCtx.fillStyle = '#211910';
      npCtx.fillRect(0, 0, 512, 96);
      npCtx.strokeStyle = '#d4a64a';
      npCtx.lineWidth = 4;
      npCtx.strokeRect(5, 5, 502, 86);
      npCtx.fillStyle = '#f5d98e';
      npCtx.font = 'bold 16px Georgia, serif';
      npCtx.textAlign = 'center';
      npCtx.fillText('LEEDS & NORTHRUP · 6-PEN HARMONIC CHRONOGRAPH', 256, 36, 476);
      npCtx.fillStyle = '#cbd5e1';
      npCtx.font = 'bold 12.5px "Courier New", monospace';
      npCtx.fillText('CH 1–5: 2 · 3 · 5 · 7 · 11 (OUT)  ⇄  CH 6: 13 (L4 ECHO)', 256, 68, 476);
    }
    const npTex = new THREE.CanvasTexture(npCanv);
    npTex.colorSpace = THREE.SRGBColorSpace;
    const npMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 0.072),
      new THREE.MeshStandardMaterial({
        map: npTex,
        roughness: 0.36,
        metalness: 0.44,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    npMesh.position.set(0, 0.99, 0.182);
    g.add(npMesh);

    // 3. Sloped Chart Platen Group (tilted toward viewer for clean Close-Up Inspection)
    const platenGrp = new THREE.Group();
    platenGrp.position.set(0, 1.155, 0.0);
    platenGrp.rotation.x = 0.46;
    g.add(platenGrp);

    const platenBed = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, 0.30), this.mats.brass);
    platenGrp.add(platenBed);

    // Revolving knurled brass feed roller at top & serrated 03:49:12 tear-off bar across upper third
    const feedDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.36, 16), this.mats.copper);
    feedDrum.rotation.z = Math.PI * 0.5;
    feedDrum.position.set(0, 0.026, -0.125);
    platenGrp.add(feedDrum);

    const tearBar = new THREE.Mesh(new THREE.BoxGeometry(0.386, 0.012, 0.018), this.mats.darkIron);
    tearBar.position.set(0, 0.032, -0.058);
    platenGrp.add(tearBar);

    // Live 6-lane chart paper canvas (+18 mm proud of platenBed top face y=0.012 -> y=0.020 + polygonOffset -2)
    const chartCanv = document.createElement('canvas');
    chartCanv.width = 512;
    chartCanv.height = 512;
    const chartCtx = chartCanv.getContext('2d');
    const chartTex = new THREE.CanvasTexture(chartCanv);
    chartTex.colorSpace = THREE.SRGBColorSpace;

    const drawChartMask = (mask) => {
      if (!chartCtx) return;
      const allFour = mask === 15;
      chartCtx.fillStyle = '#f6eed9';
      chartCtx.fillRect(0, 0, 512, 512);

      // Millimeter amber instrumentation grid
      chartCtx.strokeStyle = 'rgba(180, 120, 48, 0.22)';
      chartCtx.lineWidth = 1;
      for (let gx = 48; gx <= 488; gx += 22) {
        chartCtx.beginPath(); chartCtx.moveTo(gx, 14); chartCtx.lineTo(gx, 498); chartCtx.stroke();
      }
      for (let gy = 20; gy <= 496; gy += 24) {
        chartCtx.beginPath(); chartCtx.moveTo(16, gy); chartCtx.lineTo(496, gy); chartCtx.stroke();
      }
      chartCtx.strokeStyle = '#8b5e2b';
      chartCtx.lineWidth = 3;
      chartCtx.strokeRect(10, 10, 492, 492);

      // Top column headers (6 prime harmonic pens)
      const cols = [
        { x: 84,  lbl: 'p1=2',  sub: 'D4',   col: '#92400e' },
        { x: 152, lbl: 'p2=3',  sub: 'F#4',  col: '#92400e' },
        { x: 220, lbl: 'p3=5',  sub: 'A4',   col: '#92400e' },
        { x: 288, lbl: 'p4=7',  sub: 'D5',   col: '#92400e' },
        { x: 358, lbl: 'p5=11', sub: 'SUM',  col: '#0e7490' },
        { x: 436, lbl: 'p6=13', sub: 'L4',   col: '#991b1b' },
      ];
      chartCtx.textAlign = 'center';
      for (const c of cols) {
        chartCtx.fillStyle = c.col;
        chartCtx.font = 'bold 13px "Courier New", monospace';
        chartCtx.fillText(c.lbl, c.x, 32, 62);
        chartCtx.font = 'bold 11px "Courier New", monospace';
        chartCtx.fillText(c.sub, c.x, 48, 62);
      }

      // Upper 03:49:12 serrated tear stub (shows tail of what the Quorum tore off and took to 319H!)
      chartCtx.fillStyle = 'rgba(153, 27, 27, 0.10)';
      chartCtx.fillRect(14, 58, 484, 86);
      chartCtx.textAlign = 'left';
      chartCtx.fillStyle = '#7f1d1d';
      chartCtx.font = 'bold 11.5px "Courier New", monospace';
      chartCtx.fillText('03:49', 18, 86, 44);
      chartCtx.fillText('TEAR -> 319H QUORUM (A4/D5 FLAT; NO 13)', 68, 74, 418);

      // Stub traces at 03:48..03:49 above tear bar (Pens 1,2 active; 3,4,5 flat; 6 search blips)
      for (let ci = 0; ci < 6; ci++) {
        const cx = cols[ci].x;
        chartCtx.strokeStyle = cols[ci].col;
        chartCtx.lineWidth = 2;
        chartCtx.beginPath();
        for (let py = 84; py <= 136; py += 3) {
          let dx = 0;
          if (ci === 0 || ci === 1) dx = Math.sin(py * (0.22 + ci * 0.07)) * 13;
          else if (ci === 5) dx = (py % 18 < 4) ? 11 : -2;
          const px = cx + dx;
          if (py === 84) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
        }
        chartCtx.stroke();
      }

      // Jagged serrated tear line at y = 144
      chartCtx.strokeStyle = '#334155';
      chartCtx.lineWidth = 2.2;
      chartCtx.beginPath();
      for (let tx = 14; tx <= 496; tx += 10) {
        const ty = 144 + ((tx / 10) % 2 === 0 ? -4 : 4);
        if (tx === 14) chartCtx.moveTo(tx, ty); else chartCtx.lineTo(tx, ty);
      }
      chartCtx.stroke();

      // Live Post-04:00 Platen Trace (y = 166 .. 432) driven strictly by personal activeRelays!
      chartCtx.fillStyle = '#1e293b';
      chartCtx.font = 'bold 11.5px "Courier New", monospace';
      chartCtx.textAlign = 'left';
      chartCtx.fillText('LIVE', 18, 178, 44);
      chartCtx.fillText('NOW', 18, 418, 44);

      for (let ci = 0; ci < 6; ci++) {
        const cx = cols[ci].x;
        const penOn =
          ci < 4 ? Boolean(mask & (1 << ci)) : allFour;
        chartCtx.strokeStyle = ci === 5 ? (allFour ? '#b91c1c' : '#94a3b8') : (penOn ? cols[ci].col : '#94a3b8');
        chartCtx.lineWidth = (ci === 5 && allFour) ? 3.0 : (penOn ? 2.3 : 1.5);
        chartCtx.beginPath();
        for (let py = 166; py <= 426; py += 3) {
          let dx = 0;
          if (ci < 4) {
            dx = penOn ? Math.sin(py * (0.16 + ci * 0.055)) * 15 : 0;
          } else if (ci === 4) {
            dx = allFour ? (Math.sin(py * 0.24) * 11 + Math.sin(py * 0.41) * 6) : 0;
          } else {
            // Pen 6: p6 = 13 L4 Counter-Phase Echo!
            dx = allFour ? -Math.sin(py * 0.285) * 18 : ((py % 24 < 4) ? 9 : 0);
          }
          const px = cx + dx;
          if (py === 166) chartCtx.moveTo(px, py); else chartCtx.lineTo(px, py);
        }
        chartCtx.stroke();
      }

      // Bottom Live Status Banner
      chartCtx.fillStyle = allFour ? '#7f1d1d' : '#1e293b';
      chartCtx.fillRect(18, 442, 476, 48);
      chartCtx.textAlign = 'center';
      chartCtx.fillStyle = allFour ? '#fef08a' : '#f8fafc';
      chartCtx.font = 'bold 13.5px "Courier New", monospace';
      if (allFour) {
        chartCtx.fillText('★ PEN 6 ACTIVE: p6 = 13 L4 COUNTER-PHASE LOCK ★', 256, 463, 456);
        chartCtx.fillStyle = '#bbf7d0';
        chartCtx.font = 'bold 11.5px "Courier New", monospace';
        chartCtx.fillText('STATION B (L4) REPLY VERIFIED · DRIFT 0.000 mm/s', 256, 482, 456);
      } else {
        const cnt = ((mask & 1) ? 1 : 0) + ((mask & 2) ? 1 : 0) + ((mask & 4) ? 1 : 0) + ((mask & 8) ? 1 : 0);
        chartCtx.fillText(`OUTBOUND RELAYS: ${cnt}/4 ACTIVE · PEN 5 (11) IDLE`, 256, 463, 456);
        chartCtx.fillStyle = '#fca5a5';
        chartCtx.font = 'bold 11.5px "Courier New", monospace';
        chartCtx.fillText('PEN 6 (p6 = 13 · L4 ECHO): AWAITING 2·3·5·7·11', 256, 482, 456);
      }
      chartTex.needsUpdate = true;
    };

    let drawnMask = -1;
    drawChartMask(0);
    drawnMask = 0;

    const chartSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.26),
      new THREE.MeshStandardMaterial({
        map: chartTex,
        emissive: '#ffffff',
        emissiveMap: chartTex,
        emissiveIntensity: 0.16,
        roughness: 0.76,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    chartSheet.rotation.x = -Math.PI * 0.5;
    chartSheet.position.set(0, 0.022, 0.005);
    platenGrp.add(chartSheet);

    // Six articulated 3D brass capillary stylus arms & glass ink wells across the bridge bar
    const bridgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.022), this.mats.brass);
    bridgeBar.position.set(0, 0.052, 0.015);
    platenGrp.add(bridgeBar);

    const penPivots = [];
    const penMatCrimson = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#7f1d1d', emissiveIntensity: 0.45, roughness: 0.32 });
    const penMatCyan = new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0e7490', emissiveIntensity: 0.35, roughness: 0.32 });
    const penMatAmber = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#92400e', emissiveIntensity: 0.30, roughness: 0.32 });
    for (let i = 0; i < 6; i++) {
      const px = -0.125 + i * 0.050;
      const wellMat = i === 5 ? penMatCrimson : (i === 4 ? penMatCyan : penMatAmber);
      const well = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.022, 10), wellMat);
      well.position.set(px, 0.068, 0.015);
      platenGrp.add(well);

      const piv = new THREE.Group();
      piv.position.set(px, 0.044, 0.015);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.085), this.mats.brass);
      arm.position.set(0, -0.008, 0.040);
      const nib = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.016, 8), wellMat);
      nib.rotation.x = Math.PI;
      nib.position.set(0, -0.015, 0.080);
      piv.add(arm, nib);
      platenGrp.add(piv);
      penPivots.push(piv);
    }

    // Top L4 p6=13 Transponder Lock Jewel
    const lockJewelMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
    const lockJewel = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), lockJewelMat);
    lockJewel.position.set(0.145, 0.068, -0.105);
    platenGrp.add(lockJewel);

    const getRelayMask = (game) => {
      const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
      let m = 0;
      for (let i = 0; i < 4; i++) {
        if (activeSet?.has?.(RELAY_DEFS[i].id)) m |= (1 << i);
      }
      return m;
    };

    animators.push((t, dt = 0.016) => {
      feedDrum.rotation.x += dt * 0.35;
      const mask = getRelayMask(null);
      if (mask !== drawnMask) {
        drawnMask = mask;
        drawChartMask(mask);
      }
      const allFour = mask === 15;
      lockJewelMat.color.set(allFour ? '#ef4444' : '#78350f');
      for (let i = 0; i < 4; i++) {
        const on = Boolean(mask & (1 << i));
        penPivots[i].rotation.y = on ? Math.sin(t * RELAY_DEFS[i].freq + i * 1.1) * 0.16 : 0;
      }
      penPivots[4].rotation.y = allFour ? (Math.sin(t * 5.3) * 0.12 + Math.sin(t * 8.1) * 0.06) : 0;
      penPivots[5].rotation.y = allFour
        ? -Math.sin(t * 6.24) * 0.19
        : (Math.sin(t * 1.8) > 0.94 ? 0.09 : 0);
    });

    const chronographLedger = {
      id: 'chronograph_319_l4_reply_ledger',
      from: 'Leeds & Northrup Six-Pen Harmonic Chronograph · Log 319-E (Suite 319 Overlook)',
      to: 'Station Harmonic Governance & Orbital Trim Record',
      date: 'Orbit 41,208 · Post-Evacuation Live Verification (4/4 Relays Locked)',
      subject: 'CRIMSON PEN 6 (p6 = 13) RESTORED — Station B Counter-Phase Reply Confirmed',
      salutation: 'Calibration & Strip-Chart Continuity Note (Inside Recorder Lid):',
      body: [
        '1. CHANNEL ASSIGNMENT: Pens 1–4 record the four departmental bronze tuning-fork trunks (D4 = 2, F#4 = 3, A4 = 5, D5 = 7); Pen 5 records the Suite 219 / 319 summed optical-spine carrier (p5 = 11); Crimson Pen 6 records the narrowband counter-phase reply (p6 = 13) returned from Station B (the 1912 Hamerschlag machinery cupola anchored at Saturn L4, λ + 60.00°).',
        '2. WHAT HAPPENED AT 03:49: Above the serrated tear bar, the chart stub shows Pens 3 and 4 dropping to zero on the 03:30 and 03:31 minute marks, extinguishing Pen 5’s outbound carrier. Without the 2·3·5·7·11 chord, Pen 6 ceased drawing p6 = 13 and registered only periodic acquisition pips. At 03:49:12 the Emergency Quorum tore off the upper sheet and carried it into Lounge 319H—leaving the chart drive energized.',
        '3. LIVE POST-04:00 CONFIRMATION: With all four departmental relays once again ringing in D-major phase, Pen 5 has resumed the p5 = 11 carrier and Crimson Pen 6 has locked back onto Station B’s p6 = 13 counter-phase reply (Δφ = 180.0°, longitudinal hull drift 0.000 mm/s). Neither anchor was damaged; the L4 tether simply waited for its partner chord.',
      ],
      signoff: '— SUITE 319 HARMONIC CHRONOGRAPH (CHANNELS 2 · 3 · 5 · 7 · 11 ⇄ 13 LOCKED) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Recorded from the live six-pen Leeds & Northrup strip-chart chronograph on the Suite 319 East Overlook (Floor 3).',
    };

    const chronoItem = {
      x,
      y: y + 1.18,
      z,
      radius: 2.15,
      is319Chronograph: true,
      inspectObj: g,
      label: 'Inspect Six-Pen Harmonic Strip-Chart Chronograph (319)',
      customInspect: {
        kicker: 'SIX-PEN HARMONIC CHRONOGRAPH · SUITE 319 OVERLOOK',
        title: 'Leeds & Northrup Prime-Channel Strip-Chart (2·3·5·7·11 ⇄ 13)',
        fyOffset: 1.14,
        pitch: -0.44,
        dist: 0.72,
        operateLabel: 'Check Pen 6 Status [Space]',
      },
      action: (sound, game) => {
        const mask = getRelayMask(game);
        if (mask !== drawnMask) {
          drawnMask = mask;
          drawChartMask(mask);
        }
        const allFour = mask === 15;
        if (!allFour) {
          chronoItem.customInspect.operateLabel = 'Check Pen 6 Status [Space]';
          const freshObs = Boolean(game?.recordDiscovery?.('chronograph_319_observed'));
          const activeLabels = [];
          const flatLabels = [];
          for (let i = 0; i < 4; i++) {
            if (mask & (1 << i)) activeLabels.push(`${RELAY_DEFS[i].code} (${RELAY_DEFS[i].room})`);
            else flatLabels.push(`${RELAY_DEFS[i].code} (${RELAY_DEFS[i].room})`);
          }
          sound?.playClockTick?.();
          return `OBSERVED ON SIX-PEN STRIP-CHART (${activeLabels.length}/4 RELAY PENS MOVING)${freshObs ? ' [Discovery Logged]' : ''} — Below a jagged 03:49 tear bar stamped “TEAR -> 319H QUORUM”, the paper roll is still advancing. Oscillating: ${activeLabels.length ? activeLabels.join(', ') : 'none'}. Resting flat on zero stop: ${flatLabels.join(', ')}. Sum Pen 5 (p5 = 11) is idle and Crimson Pen 6 (p6 = 13 · L4 Echo) ticks only empty search pips.`;
        }

        chronoItem.customInspect.operateLabel = 'Read Recorder Calibration Ledger [Space]';
        game?.recordDiscovery?.('chronograph_319_observed');
        const freshLock = Boolean(game?.recordDiscovery?.('chronograph_319_p13_locked'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
          return `OBSERVED ON SIX-PEN STRIP-CHART (ALL 6 PENS IN PHASE LOCK)${freshLock ? ' [Discovery Logged]' : ''} — Below the jagged 03:49 tear bar, Pens 1–4 (2 · 3 · 5 · 7) and Cyan Pen 5 (11 · SUM) hum in unison—and Crimson Pen 6 (p6 = 13 · L4 ECHO) has sprung alive, inking a steady counter-phase wave stamped “STATION B (L4) REPLY VERIFIED · DRIFT 0.000 mm/s”. Press [Space] to read the calibration ledger inside the lid.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(chronographLedger);
        return `SIX-PEN HARMONIC CHRONOGRAPH (p6 = 13 L4 REPLY VERIFIED)${freshLock ? ' [Discovery Logged]' : ''} — Opened Recorder Calibration Ledger 319-E.`;
      },
    };
    interactables.push(chronoItem);
    group.add(g);
  }

  /**
   * Mode A Narrative Chapter 8 (Part 2) — Floor 3 · Room 319H (SDS Hoistway Threshold Lounge):
   * Abandoned 03:49 Emergency Quorum Table (Torn 03:25–03:49 Strip-Chart Roll, 4–1 Vote Ballot &
   * 5–0 Shaft 380 EVA Pod 4 Rider) beneath a framed 1785 Marquis de Condorcet Correlated-Jury Slate.
   */
  _build319HQuorumTable(x, y, z, yaw, group, interactables) {
    const g = new THREE.Group();
    g.name = 'room319HEmergencyQuorum';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. South-Wall Framed 1785 Condorcet Jury-Theorem Seminar Slate
    //    Room 319H's south plaster wall sits at world z = -0.097 -> local z = +1.483 when y-group is at z = -1.58!
    //    Keep oak frame back at local z = +1.445 (>= 38 mm proud of south wall) and slate plane at +1.418 (+65 mm proud, polygonOffset -2).
    const wallLocalZ = -0.097 - z; // +1.483
    const slateFrame = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.92, 0.036), this.mats.oak);
    slateFrame.position.set(0, 1.72, wallLocalZ - 0.048);
    g.add(slateFrame);

    const sCanv = document.createElement('canvas');
    sCanv.width = 768;
    sCanv.height = 432;
    const sCtx = sCanv.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#1b2822';
      sCtx.fillRect(0, 0, 768, 432);
      sCtx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
      sCtx.lineWidth = 3;
      sCtx.strokeRect(14, 14, 740, 404);

      sCtx.fillStyle = 'rgba(248, 250, 252, 0.55)';
      sCtx.font = 'bold 15px "Trebuchet MS", sans-serif';
      sCtx.textAlign = 'left';
      sCtx.fillText('RM 319H · SOCIAL & DECISION SCIENCES · MARQUIS DE CONDORCET (1785)', 30, 44, 708);

      sCtx.fillStyle = 'rgba(245, 235, 200, 0.88)';
      sCtx.font = 'italic 21px Georgia, serif';
      sCtx.fillText('“Plurality converges to truth ONLY when voters observe', 34, 92, 700);
      sCtx.fillText('conditionally independent signals (p > 1/2).” — Essai (1785)', 34, 122, 700);

      sCtx.strokeStyle = 'rgba(248, 250, 252, 0.22)';
      sCtx.lineWidth = 1.5;
      sCtx.beginPath(); sCtx.moveTo(30, 148); sCtx.lineTo(738, 148); sCtx.stroke();

      // Hurried 03:46 chalk derivation by J. H. Miller during the Quorum debate!
      sCtx.fillStyle = '#fde68a';
      sCtx.font = 'bold 18px "Courier New", monospace';
      sCtx.fillText('03:46 CHALK NOTE (J.H.M.):', 34, 186, 700);
      sCtx.fillStyle = '#e0f2fe';
      sCtx.font = 'bold 17px "Courier New", monospace';
      sCtx.fillText('• Independent signals:  P(4 of 5 err) -> 0', 42, 224, 690);
      sCtx.fillStyle = '#fda4af';
      sCtx.fillText('• Correlated symptom (all 4 read Pen 6 = nil!):', 42, 262, 690);
      sCtx.fillText('  P(4 votes err | 1 shared cause) = P(1 err) !!', 42, 296, 690);

      sCtx.fillStyle = '#bbf7d0';
      sCtx.font = 'italic 18px Georgia, serif';
      sCtx.fillText('Check WHO clamped Pens 3 & 4 at 03:30 before firing Tug bolts!', 34, 356, 700);
      sCtx.fillStyle = 'rgba(226, 232, 240, 0.62)';
      sCtx.font = 'bold 13px "Courier New", monospace';
      sCtx.fillText('NORTH DOORS -> SHAFT 380 / EVA POD BAY 4   ·   WEST DOOR -> SUITE 319', 34, 398, 700);
    }
    const sTex = new THREE.CanvasTexture(sCanv);
    sTex.colorSpace = THREE.SRGBColorSpace;
    const slateFace = new THREE.Mesh(
      new THREE.PlaneGeometry(1.54, 0.84),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissive: '#ffffff',
        emissiveMap: sTex,
        emissiveIntensity: 0.14,
        roughness: 0.86,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    slateFace.rotation.y = Math.PI;
    slateFace.position.set(0, 1.72, wallLocalZ - 0.074);
    g.add(slateFace);

    // 2. Mahogany SDS Seminar / Emergency Quorum Table (1.68m × 0.84m, y = 0.76m)
    const tblTop = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.05, 0.84), this.mats.mahogany);
    tblTop.position.y = 0.745;
    const tblApron = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.68), this.mats.woodDark);
    tblApron.position.y = 0.68;
    g.add(tblTop, tblApron);
    for (const [lx, lz] of [[-0.72, -0.32], [0.72, -0.32], [-0.72, 0.32], [0.72, 0.32]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 0.66, 10), this.mats.mahogany);
      leg.position.set(lx, 0.33, lz);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, 0.05, 10), this.mats.brass);
      ferrule.position.set(lx, 0.025, lz);
      g.add(leg, ferrule);
    }

    // Five seminar chairs around the table (Miller's south-west chair pushed back & angled 26 deg mid-dissent!)
    const chairSpots = [
      [-0.48, -0.54, 0.04],   // North-West (Hornbostel-IX)
      [0.48,  -0.54, -0.05],  // North-East (Scaife-VII)
      [0.96,   0.0,  -Math.PI * 0.5 + 0.08], // East head (Dean's Proxy)
      [0.46,   0.54, Math.PI - 0.06],        // South-East (Simpson-VI)
      [-0.56,  0.58, Math.PI + 0.44],        // South-West (J. H. Miller — pushed back & angled!)
    ];
    for (const [cx, cz, cyaw] of chairSpots) {
      const ch = new THREE.Group();
      ch.position.set(cx, 0, cz);
      ch.rotation.y = cyaw;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.036, 0.38), this.mats.oak);
      seat.position.y = 0.45;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.40, 0.032), this.mats.mahogany);
      back.position.set(0, 0.67, -0.17);
      ch.add(seat, back);
      for (const [px, pz] of [[-0.16, -0.15], [0.16, -0.15], [-0.16, 0.15], [0.16, 0.15]]) {
        const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.44, 8), this.mats.woodDark);
        cLeg.position.set(px, 0.22, pz);
        ch.add(cLeg);
      }
      g.add(ch);
    }

    // Stopped 5-minute brass quorum sandglass timer & coffee mugs around the perimeter
    const timerBase = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.018, 14), this.mats.brass);
    timerBase.position.set(0.56, 0.779, -0.18);
    const timerTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.016, 14), this.mats.brass);
    timerTop.position.set(0.56, 0.925, -0.18);
    const bulbLo = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.064, 12), this.mats.glassTube);
    bulbLo.position.set(0.56, 0.820, -0.18);
    const bulbHi = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.064, 12), this.mats.glassTube);
    bulbHi.rotation.x = Math.PI;
    bulbHi.position.set(0.56, 0.884, -0.18);
    g.add(timerBase, timerTop, bulbLo, bulbHi);

    const crimsonMugMat = new THREE.MeshStandardMaterial({ color: '#8b1e24', roughness: 0.34 });
    for (const [mx, mz, isMiller] of [[-0.58, -0.24, false], [0.46, -0.26, false], [0.64, 0.14, false], [-0.54, 0.24, true]]) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.032, 0.075, 12),
        isMiller ? crimsonMugMat : this.mats.limestone
      );
      cup.position.set(mx, 0.808, mz);
      g.add(cup);
    }

    // 3. Centerpiece Oak Folio Board (+16mm above tabletop y=0.770) + Torn 03:25–03:49 Strip-Chart & 4–1 Quorum Ballot (+27mm, polygonOffset -2)
    const folioBoard = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.016, 0.54), this.mats.woodDark);
    folioBoard.position.set(-0.04, 0.778, -0.02);
    const brassWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.022, 14), this.mats.brass);
    brassWeight.position.set(-0.38, 0.798, -0.21);
    g.add(folioBoard, brassWeight);

    const bCanv = document.createElement('canvas');
    bCanv.width = 768;
    bCanv.height = 512;
    const bCtx = bCanv.getContext('2d');
    if (bCtx) {
      // Dark walnut blotter backing
      bCtx.fillStyle = '#261c14';
      bCtx.fillRect(0, 0, 768, 512);

      // LEFT SHEET (x = 18..366): Torn 03:25–03:49:12 Upper Strip-Chart Fragment from Suite 319!
      bCtx.fillStyle = '#f5ecd4';
      bCtx.fillRect(18, 18, 348, 456);
      bCtx.strokeStyle = '#8b5e2b';
      bCtx.lineWidth = 2.5;
      bCtx.strokeRect(22, 22, 340, 448);

      bCtx.fillStyle = '#78350f';
      bCtx.font = 'bold 13px "Courier New", monospace';
      bCtx.textAlign = 'center';
      bCtx.fillText('TORN FROM SUITE 319 RECORDER (03:49)', 192, 44, 324);
      bCtx.font = 'bold 11px "Courier New", monospace';
      bCtx.fillText('TIME    2   3   5(A4) 7(D5) 11   13(L4)', 192, 66, 324);

      // Horizontal minute gridlines: 03:25, 03:30, 03:31, 03:41, 03:49
      const marks = [
        [96,  '03:25'],
        [182, '03:30'],
        [218, '03:31'],
        [326, '03:41'],
        [434, '03:49'],
      ];
      bCtx.textAlign = 'left';
      for (const [my, lbl] of marks) {
        bCtx.strokeStyle = (lbl === '03:30' || lbl === '03:31') ? 'rgba(185, 28, 28, 0.45)' : 'rgba(146, 64, 14, 0.22)';
        bCtx.lineWidth = (lbl === '03:30' || lbl === '03:31') ? 1.8 : 1;
        bCtx.beginPath(); bCtx.moveTo(72, my); bCtx.lineTo(354, my); bCtx.stroke();
        bCtx.fillStyle = '#451a03';
        bCtx.font = 'bold 11px "Courier New", monospace';
        bCtx.fillText(lbl, 26, my + 4, 42);
      }

      // Six historical traces from 03:25 -> 03:49 showing exact :30 & :31 maintenance drops!
      const laneX = [94, 134, 178, 226, 276, 328];
      const laneCol = ['#92400e', '#92400e', '#92400e', '#92400e', '#0e7490', '#b91c1c'];
      for (let li = 0; li < 6; li++) {
        bCtx.strokeStyle = laneCol[li];
        bCtx.lineWidth = li === 5 ? 2.4 : 2.0;
        bCtx.beginPath();
        for (let py = 82; py <= 446; py += 3) {
          let dx = 0;
          if (li === 0 || li === 1) dx = Math.sin(py * (0.24 + li * 0.06)) * 10;
          else if (li === 2) dx = py < 182 ? Math.sin(py * 0.29) * 10 : 0; // A4 clamped 03:30!
          else if (li === 3) dx = py < 218 ? Math.sin(py * 0.34) * 10 : 0; // D5 clamped 03:31!
          else if (li === 4) dx = py < 182 ? Math.sin(py * 0.38) * 11 : 0; // p5=11 carrier drops at 03:30!
          else dx = py < 182 ? -Math.sin(py * 0.42) * 12 : ((py % 22 < 4) ? 8 : 0); // p6=13 switches to search pips!
          const px = laneX[li] + dx;
          if (py === 82) bCtx.moveTo(px, py); else bCtx.lineTo(px, py);
        }
        bCtx.stroke();
      }

      // Red circled margin callout on 03:30 / 03:31 drops + jagged bottom tear matching Suite 319!
      bCtx.fillStyle = '#991b1b';
      bCtx.font = 'bold 11px "Courier New", monospace';
      bCtx.fillText('<- STEP DROP ON :30 & :31 SHARP!', 116, 204, 234);
      bCtx.fillStyle = '#261c14';
      bCtx.beginPath();
      bCtx.moveTo(18, 476);
      for (let tx = 18; tx <= 366; tx += 12) {
        bCtx.lineTo(tx, 468 + ((tx / 12) % 2 === 0 ? -6 : 6));
      }
      bCtx.lineTo(366, 476);
      bCtx.closePath();
      bCtx.fill();

      // RIGHT SHEET (x = 384..750): Emergency Quorum Ballot 219-Omega (Vote 4–1 + Pod 4 Rider!)
      bCtx.fillStyle = '#faf5e8';
      bCtx.fillRect(384, 18, 366, 476);
      bCtx.strokeStyle = '#7f1d1d';
      bCtx.lineWidth = 3;
      bCtx.strokeRect(390, 24, 354, 464);

      bCtx.fillStyle = '#7f1d1d';
      bCtx.fillRect(396, 30, 342, 40);
      bCtx.fillStyle = '#fef3c7';
      bCtx.font = 'bold 15px "Courier New", monospace';
      bCtx.textAlign = 'center';
      bCtx.fillText('QUORUM BALLOT 219-Ω · 03:49', 567, 56, 326);

      bCtx.textAlign = 'left';
      bCtx.fillStyle = '#1e293b';
      bCtx.font = 'bold 13px Georgia, serif';
      bCtx.fillText('MOTION: IMMEDIATE TUG #1–3 EVACUATION', 404, 96, 328);

      const votes = [
        ['[AYE]', 'H. Hornbostel-IX (Warden)', '#7f1d1d'],
        ['[AYE]', 'M. Scaife-VII (Trim B48)',  '#7f1d1d'],
        ['[AYE]', 'O. Simpson-VI (Beam B6)',   '#7f1d1d'],
        ['[AYE]', 'E. Vance (Tug-3 / Ops)',    '#7f1d1d'],
        ['[NAY]', 'J. H. Miller (SDS 208D)',   '#1d4ed8'],
      ];
      bCtx.font = 'bold 12.5px "Courier New", monospace';
      votes.forEach(([tag, who, col], idx) => {
        const vy = 128 + idx * 28;
        bCtx.fillStyle = col;
        bCtx.fillText(tag, 404, vy, 52);
        bCtx.fillStyle = '#0f172a';
        bCtx.fillText(who, 462, vy, 272);
      });

      bCtx.strokeStyle = '#cbd5e1';
      bCtx.lineWidth = 1.5;
      bCtx.beginPath(); bCtx.moveTo(404, 258); bCtx.lineTo(732, 258); bCtx.stroke();

      bCtx.fillStyle = '#1e3a8a';
      bCtx.font = 'italic 12.5px Georgia, serif';
      bCtx.fillText('Dissent (Miller): “Pens 3 & 4 stepped off cleanly', 404, 282, 328);
      bCtx.fillText('on :30 and :31! That is a technician’s clamp, NOT', 404, 302, 328);
      bCtx.fillText('an attack. Give me 10 min to check Level A!”', 404, 322, 328);

      bCtx.fillStyle = '#7f1d1d';
      bCtx.font = 'bold 13px "Courier New", monospace';
      bCtx.fillText('TALLY: 4–1 CARRIED (LAUNCH WINDOW 04:00)', 404, 358, 328);

      // Unanimous 5–0 Shaft 380 EVA Pod 4 Rider box at bottom
      bCtx.strokeStyle = '#065f46';
      bCtx.lineWidth = 2.5;
      bCtx.strokeRect(402, 376, 330, 98);
      bCtx.fillStyle = '#065f46';
      bCtx.font = 'bold 12.5px "Courier New", monospace';
      bCtx.fillText('RIDER CARRIED 5–0 (SHAFT 380 NORTH):', 412, 398, 310);
      bCtx.fillStyle = '#0f172a';
      bCtx.font = 'bold 12px "Courier New", monospace';
      bCtx.fillText('LEAVE DISCOVERY EVA POD 4 FUELLED', 412, 420, 310);
      bCtx.fillText('& UNLOCKED ON BAY 4 UMBILICAL IN', 412, 440, 310);
      bCtx.fillText('CASE ANY FELLOW MISSED SWEEP.', 412, 460, 310);
    }
    const bTex = new THREE.CanvasTexture(bCanv);
    bTex.colorSpace = THREE.SRGBColorSpace;
    const ballotSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.78, 0.50),
      new THREE.MeshStandardMaterial({
        map: bTex,
        emissive: '#ffffff',
        emissiveMap: bTex,
        emissiveIntensity: 0.16,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    ballotSheet.rotation.x = -Math.PI * 0.5;
    ballotSheet.position.set(-0.04, 0.793, -0.02);
    g.add(ballotSheet);

    const quorumMinutesDoc = {
      id: 'quorum_319h_evacuation_minutes',
      from: 'Emergency Quorum 219-Omega · SDS Hoistway Lounge 319H (Floor 3 West)',
      to: 'Station Permanent Governance Archive',
      date: 'Orbit 41,208 · 03:44 – 03:49 Station Time (Eleven Minutes Prior to Severance)',
      subject: 'MINUTES OF VOTE 4–1 (DIRECTIVE 219-Ω) & UNANIMOUS EVA POD 4 RIDER',
      salutation: 'Recorded on Torn Suite 319 Strip-Chart Backing Sheet:',
      body: [
        '1. EVIDENCE BEFORE THE QUORUM (03:44): Chief Trim Engineer Scaife-VII laid the torn 03:25–03:49 strip-chart from Suite 319 across the seminar table. Prior to 03:30, all five outbound prime pens (2 · 3 · 5 · 7 · 11) and Crimson Pen 6 (p6 = 13 from L4) held steady lock. At 03:30 and 03:31 Pens 3 and 4 dropped flat, Pen 5 cut out, and Pen 6 reverted to 1420.405 MHz search pulses.',
        '2. THE CONDORCET CORRELATION DEBATE (03:46): Pointing up at the 1785 Condorcet slate on the south wall, Prof. J. H. Miller objected that four departmental alarms did not constitute four independent votes: every instrument was conditioning on the same missing chord, and sharp on-the-minute drops at :30 and :31 looked like scheduled Facilities clamping rather than structural failure. Ops Chief Vance countered that Tugs #1–3 lost their Saturn-shadow transfer trajectory to the Miami Gaiasphere at 04:01 sharp—leaving zero margin if the L4 tether sheared.',
        '3. RESOLUTION (03:49:12): Motion to evacuate carried 4–1 (Miller dissenting and returning downstairs to Porter 208D). On Miller and Warden Hornbostel’s joint motion, the Quorum voted 5–0 to leave the Suite 319 chronograph energized and to leave Discovery EVA Pod 4 fuelled, pressurized, and unlatched on its magnetic umbilical three steps north in Upper Hoistway 380.',
      ],
      signoff: '— ADJOURNED 03:49:20 · TUGS #1–3 BOARDING AT EAST & WEST COLLARS —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Pinned beside the torn 03:25–03:49 strip-chart on the seminar table in SDS Lounge 319H (Floor 3).',
    };

    interactables.push({
      x: x - 0.04,
      y: y + 0.84,
      z: z - 0.02,
      radius: 2.35,
      is319HQuorumTable: true,
      inspectObj: g,
      label: 'Inspect 03:49 Quorum Ballot & Torn Strip-Chart (319H)',
      customInspect: {
        kicker: 'EMERGENCY QUORUM 219-Ω · SDS LOUNGE 319H',
        title: 'Torn 03:25–03:49 Strip-Chart & 4–1 Evacuation Ballot',
        fyOffset: 0.80,
        pitch: -0.56,
        dist: 0.84,
        operateLabel: 'Read Quorum Minutes [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('quorum_319h_ballot_plate'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON 319H QUORUM TABLE${fresh ? ' [Discovery Logged]' : ''} — Beneath a 1785 Condorcet slate (“P(4 votes err | 1 shared cause) = P(1 err)!”), a torn 03:25–03:49 strip-chart matches the jagged tear bar next door in Suite 319: Pens 3 (A4) and 4 (D5) step dead flat on 03:30 and 03:31 sharp, extinguishing Pen 5 (11) and Crimson Pen 6 (13). Beside it sits a 4–1 evacuation ballot (J. H. Miller sole NAY) and a unanimous 5–0 rider: “LEAVE DISCOVERY EVA POD 4 FUELLED & UNLOCKED IN SHAFT 380”. Press [Space] to read the Quorum Minutes.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(quorumMinutesDoc);
        return `EMERGENCY QUORUM 219-Ω (ROOM 319H)${fresh ? ' [Discovery Logged]' : ''} — Opened 03:49 Quorum Minutes & Pod-4 Rider.`;
      },
    });

    group.add(g);
  }

  /**
   * Mode A Narrative Chapter 9 (Part 1) — Sub-Basement C · Room C2 (Steam-Tunnel Watchman's Vault Office):
   * 1) East-Wall Cutaway Cyanotype of Station B (1912 Hamerschlag Cupola Unmanned Passive Helmholtz Transponder)
   * 2) Soapstone Bench with Evacuated Glass Bell-Jar 11 ⇄ 13 Sympathetic Overtone Demonstrator & 1923 Dandy-Roll Mold
   */
  _buildC2TunnelMasterDraftingDesk(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.name = 'roomC2SympatheticVaultBench';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    const isAllFourPersonal = (game) => {
      const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
      return RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
    };

    // 1. East-Wall Cutaway Cyanotype Blueprint (Room C2 east brick wall sits at world x = -85.312 -> local x = +1.108)
    //    Oak frame sits 26 mm proud of east wall; blueprint plane sits 18 mm proud of oak frame (+68 mm from wall, polygonOffset -2)
    const eastWallLocalX = -85.312 - x; // +1.108
    const bpFrame = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.84, 1.24), this.mats.oak);
    bpFrame.position.set(eastWallLocalX - 0.038, 1.58, -0.68);
    g.add(bpFrame);

    const bpCanv = document.createElement('canvas');
    bpCanv.width = 768;
    bpCanv.height = 512;
    const bpCtx = bpCanv.getContext('2d');
    if (bpCtx) {
      bpCtx.fillStyle = '#0f2d4a';
      bpCtx.fillRect(0, 0, 768, 512);
      bpCtx.strokeStyle = 'rgba(224, 242, 254, 0.20)';
      bpCtx.lineWidth = 1;
      for (let gx = 32; gx < 740; gx += 32) {
        bpCtx.beginPath(); bpCtx.moveTo(gx, 18); bpCtx.lineTo(gx, 494); bpCtx.stroke();
      }
      for (let gy = 32; gy < 490; gy += 32) {
        bpCtx.beginPath(); bpCtx.moveTo(18, gy); bpCtx.lineTo(750, gy); bpCtx.stroke();
      }
      bpCtx.strokeStyle = '#e0f2fe';
      bpCtx.lineWidth = 4;
      bpCtx.strokeRect(14, 14, 740, 484);

      bpCtx.fillStyle = '#f8fafc';
      bpCtx.font = 'bold 17px "Courier New", monospace';
      bpCtx.textAlign = 'left';
      bpCtx.fillText('DWG C2-1912/23 · STATION B (L4 HAMERSCHLAG CUPOLA) — UNMANNED!', 28, 44, 712);

      // Cutaway octagonal 1912 brick & copper cupola dome on left (x = 70..350, y = 90..390)
      bpCtx.strokeStyle = '#e0f2fe';
      bpCtx.lineWidth = 2.6;
      bpCtx.beginPath();
      bpCtx.arc(210, 186, 98, Math.PI, 0);
      bpCtx.lineTo(308, 344);
      bpCtx.lineTo(112, 344);
      bpCtx.closePath();
      bpCtx.stroke();

      // Internal passive twin bronze Helmholtz tines (11 -> 13) & cross-coupling bar (NO ENGINE / NO CREW!)
      bpCtx.strokeStyle = '#fde047';
      bpCtx.lineWidth = 3;
      bpCtx.beginPath();
      bpCtx.moveTo(176, 322); bpCtx.lineTo(176, 198);
      bpCtx.moveTo(244, 322); bpCtx.lineTo(244, 182);
      bpCtx.stroke();
      bpCtx.strokeStyle = '#67e8f9';
      bpCtx.setLineDash([6, 5]);
      bpCtx.beginPath();
      bpCtx.moveTo(182, 232); bpCtx.lineTo(238, 232);
      bpCtx.stroke();
      bpCtx.setLineDash([]);

      bpCtx.fillStyle = '#fde047';
      bpCtx.font = 'bold 13px "Courier New", monospace';
      bpCtx.textAlign = 'center';
      bpCtx.fillText('TINE 11', 176, 184, 66);
      bpCtx.fillText('TINE 13', 244, 168, 66);
      bpCtx.fillStyle = '#bae6fd';
      bpCtx.fillText('STA. 3+80 N SHEAR FLANGE', 210, 370, 228);

      // Right-hand engineering callouts proving Station B is 100% passive & uncrewed
      bpCtx.textAlign = 'left';
      bpCtx.fillStyle = '#fef08a';
      bpCtx.font = 'bold 15px "Courier New", monospace';
      bpCtx.fillText('SPECIFICATION — ZERO CREW / ZERO POWER:', 344, 108, 392);
      const specs = [
        '• CREW COMPLEMENT : 0 (EVACUATED HARD VACUUM)',
        '• BOILER / BATTERY: NONE (PASSIVE Q = 48,000)',
        '• INPUT EXCITATION: p5 = 11 FROM SUITE 219',
        '• COUPLED OVERTONE: p6 = 13 RETURNED TO 319',
        '• CHIROGRAPH KEY  : EAST RAG HALF (13-RIB)',
      ];
      bpCtx.fillStyle = '#f8fafc';
      bpCtx.font = 'bold 13.5px "Courier New", monospace';
      specs.forEach((ln, idx) => bpCtx.fillText(ln, 344, 144 + idx * 32, 392));

      bpCtx.strokeStyle = '#fca5a5';
      bpCtx.lineWidth = 2.5;
      bpCtx.strokeRect(344, 316, 388, 96);
      bpCtx.fillStyle = '#fecaca';
      bpCtx.font = 'bold 13.5px "Courier New", monospace';
      bpCtx.fillText('NOTE TO FUTURE WATCH-ENGINEERS:', 356, 342, 364);
      bpCtx.fillStyle = '#ffffff';
      bpCtx.font = '13px "Courier New", monospace';
      bpCtx.fillText('If p6 = 13 stops, DO NOT fear an L4 mutiny.', 356, 368, 364);
      bpCtx.fillText('A mirror cannot shine in a dark room!', 356, 392, 364);

      bpCtx.fillStyle = '#bae6fd';
      bpCtx.font = 'bold 12.5px "Courier New", monospace';
      bpCtx.fillText('BENCH PROOF: SEE EVACUATED BELL-JAR PROTOTYPE ON C2 DESK', 28, 468, 712);
    }
    const bpTex = new THREE.CanvasTexture(bpCanv);
    bpTex.colorSpace = THREE.SRGBColorSpace;
    const bpPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.16, 0.76),
      new THREE.MeshStandardMaterial({
        map: bpTex,
        emissive: '#ffffff',
        emissiveMap: bpTex,
        emissiveIntensity: 0.16,
        roughness: 0.72,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    bpPlane.rotation.y = -Math.PI * 0.5;
    bpPlane.position.set(eastWallLocalX - 0.068, 1.58, -0.68);
    g.add(bpPlane);

    // 2. Heavy Soapstone & Cast-Iron Steam-Tunnel Watchman's Bench (1.34m × 0.72m)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.72), this.mats.limestone);
    slab.position.y = 0.77;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.10, 0.58), this.mats.darkIron);
    apron.position.y = 0.69;
    g.add(slab, apron);
    for (const [lx, lz] of [[-0.56, -0.26], [0.56, -0.26], [-0.56, 0.26], [0.56, 0.26]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.64, 0.065), this.mats.darkIron);
      leg.position.set(lx, 0.32, lz);
      g.add(leg);
    }

    // 3. Left Bench Apparatus (x = -0.34): Evacuated Glass Bell-Jar 11 ⇄ 13 Sympathetic Overtone Demonstrator!
    const jarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.04, 20), this.mats.brass);
    jarBase.position.set(-0.34, 0.82, 0.0);
    const stoneMount = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.10), this.mats.terracotta);
    stoneMount.position.set(-0.34, 0.862, 0.0);
    g.add(jarBase, stoneMount);

    const driverPivot = new THREE.Group();
    driverPivot.position.set(-0.40, 0.885, 0.0);
    const driverTine = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.23, 0.022), this.mats.brass);
    driverTine.position.y = 0.115;
    driverPivot.add(driverTine);

    const passivePivot = new THREE.Group();
    passivePivot.position.set(-0.28, 0.885, 0.0);
    const passiveTine = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.20, 0.022),
      new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.30, metalness: 0.65 })
    );
    passiveTine.position.y = 0.10;
    passivePivot.add(passiveTine);
    g.add(driverPivot, passivePivot);

    const bellJar = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.32, 20), this.mats.glassTube);
    bellJar.position.set(-0.34, 1.00, 0.0);
    const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.glassTube);
    bellDome.position.set(-0.34, 1.16, 0.0);
    const bellKnob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), this.mats.brass);
    bellKnob.position.set(-0.34, 1.335, 0.0);
    g.add(bellJar, bellDome, bellKnob);

    // Sympathetic Q-lock jewel on front of bell-jar base
    const symJewelMat = new THREE.MeshBasicMaterial({ color: '#475569' });
    const symJewel = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), symJewelMat);
    symJewel.position.set(-0.34, 0.825, 0.202);
    g.add(symJewel);

    // 4. Right Bench Case (x = +0.28): 1923 Brass Dandy-Roll Watermark Wire Mold (2·3·5·7·11 | 13)
    const moldBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.028, 0.38), this.mats.mahogany);
    moldBox.position.set(0.28, 0.814, 0.02);
    g.add(moldBox);

    const mCanv = document.createElement('canvas');
    mCanv.width = 512;
    mCanv.height = 384;
    const mCtx = mCanv.getContext('2d');
    if (mCtx) {
      mCtx.fillStyle = '#18201c';
      mCtx.fillRect(0, 0, 512, 384);
      mCtx.strokeStyle = '#d4a64a';
      mCtx.lineWidth = 4;
      mCtx.strokeRect(8, 8, 496, 368);

      mCtx.fillStyle = '#f5d98e';
      mCtx.font = 'bold 15px Georgia, serif';
      mCtx.textAlign = 'center';
      mCtx.fillText('1923 DANDY-ROLL WATERMARK WIRE MOLD', 256, 36, 472);
      mCtx.fillStyle = '#cbd5e1';
      mCtx.font = 'bold 12px "Courier New", monospace';
      mCtx.fillText('USED BY P. GARNETT (RM 233A) FOR L4 / L5 INDENTURE', 256, 58, 472);

      // Brass woven wire screen with 5 left prime rib clusters (2,3,5,7,11) + jagged shear + 1 right cluster (13)
      mCtx.strokeStyle = 'rgba(212, 166, 74, 0.25)';
      mCtx.lineWidth = 1;
      for (let wy = 84; wy <= 284; wy += 12) {
        mCtx.beginPath(); mCtx.moveTo(28, wy); mCtx.lineTo(484, wy); mCtx.stroke();
      }
      const groups = [
        [52, 2, '#fbbf24', '2'],
        [98, 3, '#fbbf24', '3'],
        [154, 5, '#fbbf24', '5'],
        [224, 7, '#fbbf24', '7'],
        [310, 11, '#38bdf8', '11'],
        [418, 13, '#f87171', '13'],
      ];
      for (const [gx, cnt, col, tag] of groups) {
        mCtx.strokeStyle = col;
        mCtx.lineWidth = 2;
        for (let r = 0; r < cnt; r++) {
          const rx = gx + (r - (cnt - 1) * 0.5) * 4.5;
          mCtx.beginPath(); mCtx.moveTo(rx, 96); mCtx.lineTo(rx, 268); mCtx.stroke();
        }
        mCtx.fillStyle = col;
        mCtx.font = 'bold 13px "Courier New", monospace';
        mCtx.fillText(tag, gx, 294, 48);
      }

      // Dashed deckle shear seam between 11 and 13
      mCtx.strokeStyle = '#f8fafc';
      mCtx.lineWidth = 2.2;
      mCtx.setLineDash([7, 5]);
      mCtx.beginPath(); mCtx.moveTo(366, 80); mCtx.lineTo(366, 304); mCtx.stroke();
      mCtx.setLineDash([]);

      mCtx.fillStyle = '#fde68a';
      mCtx.font = 'bold 12px "Courier New", monospace';
      mCtx.textAlign = 'left';
      mCtx.fillText('WEST HALF (2..11): VAULT 140F', 28, 332, 320);
      mCtx.fillStyle = '#fca5a5';
      mCtx.fillText('EAST HALF (13): SEALED IN CUPOLA @ C-4', 28, 356, 456);
    }
    const mTex = new THREE.CanvasTexture(mCanv);
    mTex.colorSpace = THREE.SRGBColorSpace;
    const moldFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, 0.34),
      new THREE.MeshStandardMaterial({
        map: mTex,
        emissive: '#ffffff',
        emissiveMap: mTex,
        emissiveIntensity: 0.16,
        roughness: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    moldFace.rotation.x = -Math.PI * 0.5;
    moldFace.position.set(0.28, 0.846, 0.02);
    g.add(moldFace);

    animators.push((t) => {
      const locked = isAllFourPersonal(null);
      symJewelMat.color.set(locked ? '#ef4444' : '#475569');
      if (locked) {
        driverPivot.rotation.z = Math.sin(t * 26.0) * 0.065;
        passivePivot.rotation.z = -Math.sin(t * 30.7) * 0.072;
      } else {
        driverPivot.rotation.z = 0;
        passivePivot.rotation.z = 0;
      }
    });

    const c2SeparationDossier = {
      id: 'c2_hamerschlag_passive_cupola_dossier',
      from: 'A. K. Hamerschlag-III, Chief Steam-Tunnel Winch-Master · Vault Office C2',
      to: 'Sub-Basement C Separation & Counter-Anchor Permanent Ledger',
      date: 'Separation Day + 00h 04m · Sealed Prior to Tunnel C-4 Guillotine Drop',
      subject: 'STATION B (1912 HAMERSCHLAG CUPOLA) — Unmanned Passive Sympathetic Mirror',
      salutation: 'Engineering Certification Left Beside the Evacuated Bell-Jar Prototype:',
      body: [
        '1. ZERO CREW LEFT ABOARD STATION B: Before dropping the STA. 3+80 N guillotine blade in Tunnel C-4, my crew evacuated every stoker and machinist out of the Hamerschlag boiler cupola into Porter C1. We stripped the dynamo, sealed the eastern 13-rib half of Porter Garnett’s Whatman rag indenture inside the dry nitrogen drum, and bolted the twin high-Q bronze Helmholtz tines directly to the bedrock shear flange.',
        '2. HOW AN UNPOWERED BUILDING ANSWERS “13”: Look at the evacuated bell jar on this bench. Tine 13 has no battery, no vacuum tube, and no watchman—only a mechanical cross-coupling bar tuned to the 13 : 11 overtone of Tine 11. Whenever Baker–Porter’s four departmental forks feed the 2 · 3 · 5 · 7 · 11 chord down the +2.65° spine, Tine 13 rings back in passive 180° counter-phase across the L4 chord.',
        '3. RULE OF THUMB FOR DESCENDANTS: If the thirteen-pulse reply ever vanishes from the upper decks, remember that an unmanned mirror cannot initiate silence on its own. Look inside our own halls for whichever tuning fork stopped singing.',
      ],
      signoff: '— A. K. HAMERSCHLAG-III · SUB-BASEMENT C VAULT OFFICE C2 —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Filed beside the evacuated 11 ⇄ 13 bell-jar prototype and 1923 dandy-roll wire mold in Vault Office C2 (Sub-Basement C).',
    };

    const c2Item = {
      x,
      y: y + 0.96,
      z,
      radius: 2.35,
      isC2SympatheticBench: true,
      inspectObj: g,
      label: 'Inspect Passive L4 Bell-Jar Prototype & Dandy-Roll Mold (C2)',
      customInspect: {
        kicker: 'STEAM-TUNNEL WATCHMAN’S VAULT · SUB-BASEMENT C2',
        title: 'Evacuated 11 ⇄ 13 Sympathetic Bell-Jar & 1912 Cupola Blueprint',
        fyOffset: 0.96,
        pitch: -0.28,
        dist: 1.08,
        operateLabel: 'Read Winch-Master Dossier [Space]',
      },
      action: (sound, game) => {
        const locked = isAllFourPersonal(game);
        const freshBp = Boolean(game?.recordDiscovery?.('c2_cupola_blueprint_observed'));
        const freshJar = locked ? Boolean(game?.recordDiscovery?.('c2_sympathetic_jar_verified')) : false;
        const anyFresh = freshBp || freshJar;
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          if (locked) sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
          else sound?.playClockTick?.();
          return locked
            ? `OBSERVED IN VAULT OFFICE C2 (SYMPATHETIC BELL-JAR RINGING!)${anyFresh ? ' [Discovery Logged]' : ''} — Beneath an east-wall cyanotype (“STATION B — CREW: 0 · BOILER: NONE · PASSIVE Q = 48,000”) and a 1923 brass dandy-roll wire mold sheared between 11 and 13, BOTH miniature bronze tines inside the unpowered vacuum bell jar are blurred in live 11 ⇄ 13 counter-phase resonance! Press [Space] to read Winch-Master Hamerschlag-III’s separation dossier.`
            : `OBSERVED IN VAULT OFFICE C2 (BELL-JAR TINES MOTIONLESS)${anyFresh ? ' [Discovery Logged]' : ''} — On the east brick wall hangs a cutaway cyanotype of the 1912 Hamerschlag cupola stamped “CREW COMPLEMENT: 0 · PASSIVE Q = 48,000 — A MIRROR CANNOT SHINE IN A DARK ROOM”. On the soapstone bench sit Porter Garnett’s sheared 1923 dandy-roll wire mold (2·3·5·7·11 | 13) and an unpowered vacuum bell jar whose miniature Tine 11 and Crimson Tine 13 hang completely still. Press [Space] to read the separation dossier.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(c2SeparationDossier);
        return `VAULT OFFICE C2 SEPARATION DOSSIER${anyFresh ? ' [Discovery Logged]' : ''} — Opened Winch-Master Hamerschlag-III’s Unmanned Cupola Ledger.`;
      },
    };
    interactables.push(c2Item);
    group.add(g);
  }

  /**
   * Mode A Narrative Chapter 9 (Part 2) — Attic Floor 4 · Room 446G East Window Bench:
   * 1957 Collins / Hewlett-Packard 1420.405 MHz Guard-Band Ephemeris Plotter tracking Miami Gaiasphere
   * Tug #3 (K4MIA/M). Once the traveler restores all 4/4 personal relays (strict C09), logs Tug #3's
   * automated CW acknowledgment at 184,200 km and Ring-Mail Skiff #7's diversion for 161D & 208D!
   */
  _build446GTugTelemetryPlotter(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.name = 'w3vc446GEphemerisPlotter';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    const isAllFourPersonal = (game) => {
      const activeSet = game?.activeRelays || this.setpieces?.activeRelayIds;
      return RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
    };

    // 1. Oak & dark-iron observatory telemetry bench (1.08m × 0.56m)
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.045, 0.56), this.mats.oak);
    top.position.y = 0.76;
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.34, 0.40), this.mats.darkIron);
    rack.position.set(0, 0.95, -0.04);
    g.add(top, rack);
    for (const [lx, lz] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.74, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.37, lz);
      g.add(leg);
    }

    // Revolving brass RDF loop antenna atop the guard-band receiver
    const loopPivot = new THREE.Group();
    loopPivot.position.set(-0.30, 1.24, -0.04);
    const loopPost = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.22, 10), this.mats.brass);
    loopPost.position.y = -0.02;
    const loopRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.010, 8, 22), this.mats.copper);
    loopRing.position.y = 0.10;
    loopPivot.add(loopPost, loopRing);
    g.add(loopPivot);

    const ackBeaconMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const ackBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), ackBeaconMat);
    ackBeacon.position.set(0.36, 1.07, 0.178);
    g.add(ackBeacon);

    // Backlit Cassini-Gap Transfer Ephemeris CRT (+20 mm proud of rack front z=0.16 -> z=0.18, polygonOffset -2)
    const eCanv = document.createElement('canvas');
    eCanv.width = 512;
    eCanv.height = 384;
    const eCtx = eCanv.getContext('2d');
    const eTex = new THREE.CanvasTexture(eCanv);
    eTex.colorSpace = THREE.SRGBColorSpace;

    const drawEphemeris = (allFour) => {
      if (!eCtx) return;
      eCtx.fillStyle = '#06110d';
      eCtx.fillRect(0, 0, 512, 384);
      eCtx.strokeStyle = allFour ? '#34d399' : '#d97706';
      eCtx.lineWidth = 4;
      eCtx.strokeRect(8, 8, 496, 368);

      eCtx.fillStyle = '#a7f3d0';
      eCtx.font = 'bold 15px "Courier New", monospace';
      eCtx.textAlign = 'left';
      eCtx.fillText('W3VC GUARD-BAND EPHEMERIS · 1420.405 MHz', 22, 34, 468);
      eCtx.fillStyle = allFour ? '#6ee7b7' : '#fbbf24';
      eCtx.font = 'bold 12.5px "Courier New", monospace';
      eCtx.fillText(
        allFour
          ? 'BEACON: 4/4 LOCK & L4 p6=13 ALL-CLEAR BROADCAST'
          : 'BEACON: QUARANTINE WARNING (<4/4 RELAYS ACTIVE)',
        22,
        56,
        468
      );

      // Orbital transfer plot box (x = 22..490, y = 72..268)
      eCtx.strokeStyle = 'rgba(52, 211, 153, 0.24)';
      eCtx.lineWidth = 1;
      eCtx.strokeRect(22, 72, 468, 196);
      for (let gx = 80; gx < 480; gx += 68) {
        eCtx.beginPath(); eCtx.moveTo(gx, 72); eCtx.lineTo(gx, 268); eCtx.stroke();
      }

      // Baker-Porter Station node (lower-left) + L4 Station B node (upper-left) + Tug #3 transfer curve (right)
      eCtx.fillStyle = '#fef08a';
      eCtx.beginPath(); eCtx.arc(74, 218, 6, 0, Math.PI * 2); eCtx.fill();
      eCtx.font = 'bold 11px "Courier New", monospace';
      eCtx.fillText('BAKER-PORTER', 34, 240, 110);

      eCtx.fillStyle = allFour ? '#f87171' : '#94a3b8';
      eCtx.beginPath(); eCtx.arc(118, 108, 5, 0, Math.PI * 2); eCtx.fill();
      eCtx.fillText(allFour ? 'L4 (p6=13 LOCK)' : 'L4 (SEARCH)', 82, 94, 124);

      if (allFour) {
        eCtx.strokeStyle = '#f87171';
        eCtx.lineWidth = 2;
        eCtx.beginPath(); eCtx.moveTo(74, 218); eCtx.lineTo(118, 108); eCtx.stroke();
      }

      // Outbound Tug #3 Hohmann coast arc to Miami Gaiasphere
      eCtx.strokeStyle = '#fbbf24';
      eCtx.lineWidth = 2;
      eCtx.setLineDash([6, 4]);
      eCtx.beginPath();
      eCtx.moveTo(74, 218);
      eCtx.quadraticCurveTo(230, 198, 412, 122);
      eCtx.stroke();
      eCtx.setLineDash([]);

      eCtx.fillStyle = '#fbbf24';
      eCtx.beginPath(); eCtx.arc(346, 148, 5.5, 0, Math.PI * 2); eCtx.fill();
      eCtx.fillText('TUG #3 (184,200 km)', 282, 170, 152);
      eCtx.fillStyle = '#94a3b8';
      eCtx.fillText('MIAMI GAIASPHERE ->', 346, 104, 138);

      // Inbound diverted Ring-Mail Skiff #7 arc ONLY when 4/4 relays locked!
      if (allFour) {
        eCtx.strokeStyle = '#38bdf8';
        eCtx.lineWidth = 2.4;
        eCtx.beginPath();
        eCtx.moveTo(346, 148);
        eCtx.quadraticCurveTo(234, 246, 84, 222);
        eCtx.stroke();
        eCtx.fillStyle = '#67e8f9';
        eCtx.beginPath(); eCtx.arc(224, 224, 5, 0, Math.PI * 2); eCtx.fill();
        eCtx.fillText('SKIFF #7 (SANTA FE RUN) -> ETA 06h 15m', 148, 254, 296);
      }

      // Bottom decoded CW status strip
      eCtx.fillStyle = allFour ? '#064e3b' : '#1e293b';
      eCtx.fillRect(18, 282, 476, 82);
      eCtx.fillStyle = allFour ? '#fef08a' : '#cbd5e1';
      eCtx.font = 'bold 12px "Courier New", monospace';
      if (allFour) {
        eCtx.fillText('CW ACK DE K4MIA/TUG-3 (184,200 KM):', 28, 304, 456);
        eCtx.fillStyle = '#ecfdf5';
        eCtx.fillText('“COPIED 4/4 LOCK & L4 p6=13! ZERO dV TO TURN', 28, 326, 456);
        eCtx.fillText('BACK — DIVERTED MAIL SKIFF #7 FOR 161D & 208D!”', 28, 348, 456);
      } else {
        eCtx.fillText('LAST TUG-3 PACKET (04:02:44 · 42,800 KM):', 28, 306, 456);
        eCtx.fillStyle = '#fca5a5';
        eCtx.fillText('AWAITING 4/4 RELAY PHASE-LOCK BEACON BEFORE', 28, 328, 456);
        eCtx.fillText('CLEARING QUARANTINE OR REQUESTING PICKUP SKIFF.', 28, 350, 456);
      }
      eTex.needsUpdate = true;
    };

    let prevPlotLock = null;
    drawEphemeris(false);
    prevPlotLock = false;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.68, 0.28),
      new THREE.MeshStandardMaterial({
        map: eTex,
        emissive: '#ffffff',
        emissiveMap: eTex,
        emissiveIntensity: 0.36,
        roughness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    screenMesh.position.set(-0.04, 0.95, 0.180);
    g.add(screenMesh);

    animators.push((t) => {
      const locked = isAllFourPersonal(null);
      if (locked !== prevPlotLock) {
        prevPlotLock = locked;
        drawEphemeris(locked);
      }
      ackBeaconMat.color.set(locked ? '#34d399' : '#f59e0b');
      loopPivot.rotation.y = locked ? -0.42 + Math.sin(t * 0.8) * 0.06 : t * 0.45;
    });

    const skiffAckSlip = {
      id: 'w3vc_446g_tug3_all_clear_ack',
      from: 'M. Lindqvist & Chief Eng. E. Vance · Miami Gaiasphere Tug #3 (K4MIA/M, 184,200 km)',
      to: 'W3VC Automatic Guard-Band Plotter · Attic Observatory 446G (Baker–Porter Station)',
      date: 'Orbit 41,208 · Post-Lock Telemetry Burst (Light-Time Delay 0.61 s)',
      subject: 'ALL-CLEAR COPIED (4/4 FORKS & p6 = 13) — Ring-Mail Skiff #7 Diverted',
      salutation: 'Automatic CW Burst Logged on 1420.405 MHz Guard Receiver:',
      body: [
        '1. TELEMETRY CONFIRMATION (VANCE · TUG-3 HELM): “Baker–Porter W3VC, we just copied your automatic all-clear beacon across the Cassini gap! All four departmental tuning-fork trunks are back in D-major phase and Station B out at L4 has resumed its p6 = 13 counter-phase hold (hull drift 0.000 mm/s). Whatever knocked A4 and D5 offline at 03:30, you fixed it from the inside.”',
        '2. TRANSFER TRAJECTORY & SKIFF #7 DIVERSION: “Tugs #1–3 are already committed to our Hohmann coast into the Miami Gaiasphere (zero propellant margin to reverse course, arrival in eleven hours). We have relayed your green quarantine clearance to Ring-Mail Packet Skiff #7—inbound on the Enceladus -> New Santa Fe postal circuit—to dock at the Dietrich East Forecourt in 06h 15m for the sleeper in BH 161D and Prof. Miller in PH 208D.”',
        '3. POSTSCRIPT (M. LINDQVIST · PHILOSOPHY): “Keep the samovar warm in 161D until Skiff #7 ties up—and tell Miller he owes the entire Philosophy department coffee in New Santa Fe for being the only soul in 319H who read the strip-chart timestamps instead of panicking. — 73 de K4MIA/M.”',
      ],
      signoff: '— K4MIA/TUG-3 SIGNED OFF · SKIFF #7 INBOUND ON GREEN BEACON —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Logged on the 1420.405 MHz Guard-Band Ephemeris Plotter on the east bench of Observatory Lab 446G (Floor 4).',
    };

    const plotItem = {
      x,
      y: y + 0.98,
      z,
      radius: 2.35,
      is446GEphemerisPlotter: true,
      inspectObj: g,
      label: 'Inspect Tug #3 Guard-Band Ephemeris Plotter (446G)',
      customInspect: {
        kicker: 'CASSINI-GAP GUARD TELEMETRY · ATTIC 446G',
        title: '1420.405 MHz Transfer Ephemeris & Return-Skiff Plotter',
        fyOffset: 0.96,
        pitch: -0.18,
        dist: 0.92,
        operateLabel: 'Check Guard-Band Status [Space]',
      },
      action: (sound, game) => {
        const locked = isAllFourPersonal(game);
        if (locked !== prevPlotLock) {
          prevPlotLock = locked;
          drawEphemeris(locked);
        }
        if (!locked) {
          plotItem.customInspect.operateLabel = 'Check Guard-Band Status [Space]';
          const freshObs = Boolean(game?.recordDiscovery?.('w3vc_446g_ephemeris_observed'));
          sound?.playClockTick?.();
          return `OBSERVED ON 446G EPHEMERIS PLOTTER (QUARANTINE BEACON ACTIVE)${freshObs ? ' [Discovery Logged]' : ''} — An amber dashed trajectory tracks Evacuation Tug #3 coasting outward at 184,200 km toward the Miami Gaiasphere while the brass RDF loop sweeps continuously. The bottom guard strip reads: “BEACON: QUARANTINE WARNING (<4/4 RELAYS ACTIVE) — AWAITING 4/4 RELAY PHASE-LOCK BEFORE CLEARING QUARANTINE OR REQUESTING PICKUP SKIFF.”`;
        }

        plotItem.customInspect.operateLabel = 'Read Tug #3 CW Acknowledgment [Space]';
        game?.recordDiscovery?.('w3vc_446g_ephemeris_observed');
        const freshAck = Boolean(game?.recordDiscovery?.('w3vc_446g_skiff_ack_logged'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
          return `OBSERVED ON 446G EPHEMERIS PLOTTER (INBOUND SKIFF ARC PLOTTED!)${freshAck ? ' [Discovery Logged]' : ''} — The brass RDF loop has locked steady toward 184,200 km, a crimson tether line links Baker–Porter to L4 (p6 = 13 LOCK), and a new cyan inbound trajectory (“SKIFF #7 · SANTA FE RUN -> ETA 06h 15m”) curves back toward the station above a green CW burst from K4MIA/Tug-3! Press [Space] to read Lindqvist and Vance’s message.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(skiffAckSlip);
        return `446G GUARD-BAND EPHEMERIS (K4MIA/TUG-3 ALL-CLEAR & SKIFF #7 ACK)${freshAck ? ' [Discovery Logged]' : ''} — Opened Tug #3 CW Return Slip 446G-09.`;
      },
    };
    interactables.push(plotItem);
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // NARRATIVE CHAPTER 10 (PART 1 — FLOOR 2 · ROOM BH 254 UPPER ARCHIVE):
  // Apprentice T. Sato's Abandoned 03:31 Oak Library Step-Stool, Unbuckled
  // 587.33 Hz Tine Clamp, 12-Slot Pocket Stroboscope & East-Stairwell Pass
  // -------------------------------------------------------------------------
  _build254SatoArchiveStepStool(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Two-tread quartersawn oak library step-stool (butt-jointed treads between ±0.255m stringers)
    for (const sx of [-0.255, 0.255]) {
      const stringer = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.48, 0.44), this.mats.woodDark);
      stringer.position.set(sx, 0.24, 0.0);
      g.add(stringer);
    }
    const lowerTread = new THREE.Mesh(new THREE.BoxGeometry(0.476, 0.026, 0.21), this.mats.wood);
    lowerTread.position.set(0, 0.22, 0.11);
    const upperTread = new THREE.Mesh(new THREE.BoxGeometry(0.476, 0.028, 0.23), this.mats.wood);
    upperTread.position.set(0, 0.46, -0.07);
    const backRiser = new THREE.Mesh(new THREE.BoxGeometry(0.476, 0.20, 0.022), this.mats.woodDark);
    backRiser.position.set(0, 0.34, -0.174);
    const brassBrace = new THREE.Mesh(new THREE.BoxGeometry(0.474, 0.018, 0.024), this.mats.brass);
    brassBrace.position.set(0, 0.428, 0.03);
    g.add(lowerTread, upperTread, backRiser, brassBrace);

    // 1. Upper Tread (y = 0.474m): Unbuckled brass & vulcanite tuning-fork clamp ("CLAMP #4 · D5")
    const vulcaniteMat = new THREE.MeshStandardMaterial({ color: '#1e1b18', roughness: 0.86, metalness: 0.06 });
    const rougeFeltMat = new THREE.MeshStandardMaterial({ color: '#8f2424', roughness: 0.90, metalness: 0.02 });
    const clampHub = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.036, 12), this.mats.brass);
    clampHub.position.set(-0.135, 0.492, -0.09);
    g.add(clampHub);
    for (const [ang, dz] of [[-0.40, -0.032], [0.40, 0.032]]) {
      const jawGrp = new THREE.Group();
      jawGrp.position.set(-0.135, 0.492, -0.09);
      jawGrp.rotation.y = ang;
      const jawArm = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.016, 0.020), this.mats.brass);
      jawArm.position.set(0.058, 0, dz * 0.35);
      const jawPad = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.014, 0.010), vulcaniteMat);
      jawPad.position.set(0.066, 0, dz * 0.35 + (ang < 0 ? 0.016 : -0.016));
      jawGrp.add(jawArm, jawPad);
      g.add(jawGrp);
    }

    // Brashear jeweler's-rouge buffing paddle beside the unbuckled clamp
    const paddleStick = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.010, 0.024), this.mats.wood);
    paddleStick.position.set(-0.125, 0.480, 0.015);
    paddleStick.rotation.y = 0.22;
    const paddleFelt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.008, 0.022), rougeFeltMat);
    paddleFelt.position.set(-0.102, 0.490, 0.020);
    paddleFelt.rotation.y = 0.22;
    g.add(paddleStick, paddleFelt);

    // 12-Slot Brass Pocket Stroboscope Disc & Sloped Calibration Card (+18 mm proud, polygonOffset -2)
    const stroboDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.010, 20), this.mats.brass);
    stroboDisc.position.set(-0.015, 0.484, -0.115);
    const stroboKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 10), this.mats.copper);
    stroboKnob.position.set(-0.015, 0.501, -0.115);
    g.add(stroboDisc, stroboKnob);

    const cardGrp = new THREE.Group();
    cardGrp.position.set(0.118, 0.494, -0.065);
    cardGrp.rotation.x = 0.22;
    const cardPlate = new THREE.Mesh(new THREE.BoxGeometry(0.214, 0.012, 0.146), this.mats.brass);
    cardGrp.add(cardPlate);

    const sCanv = document.createElement('canvas');
    sCanv.width = 384;
    sCanv.height = 256;
    const sCtx = sCanv.getContext('2d');
    if (sCtx) {
      sCtx.fillStyle = '#151922';
      sCtx.fillRect(0, 0, 384, 256);
      sCtx.strokeStyle = '#d6a84f';
      sCtx.lineWidth = 5;
      sCtx.strokeRect(10, 10, 364, 236);
      sCtx.fillStyle = '#f8dfa4';
      sCtx.font = 'bold 17px Georgia, serif';
      sCtx.textAlign = 'center';
      sCtx.fillText('BH 254 · RELAY D5 STROBOSCOPE', 192, 44, 330);
      sCtx.fillStyle = '#7dd3fc';
      sCtx.font = 'bold 13.5px "Courier New", monospace';
      sCtx.fillText('DATUM: 587.33 Hz · 12-SLOT DISC', 192, 74, 330);

      sCtx.textAlign = 'left';
      sCtx.fillStyle = '#fde68a';
      sCtx.font = 'bold 14px "Courier New", monospace';
      sCtx.fillText('03:31 READ: 587.31 Hz (-0.02 Hz)', 26, 116, 330);
      sCtx.fillStyle = '#cbd5e1';
      sCtx.font = '13.5px "Courier New", monospace';
      sCtx.fillText('Q-FACTOR: 45,200 (WINTER OXIDE)', 26, 148, 330);
      sCtx.fillStyle = '#34d399';
      sCtx.font = 'bold 14px "Courier New", monospace';
      sCtx.fillText('03:41 CLAMP #4: UNBUCKLED FREE', 26, 184, 330);
      sCtx.fillStyle = '#fca5a5';
      sCtx.font = 'bold 13px "Courier New", monospace';
      sCtx.fillText('MALLET HELD — A27B STILL CLAMPED', 26, 218, 330);
    }
    const sTex = new THREE.CanvasTexture(sCanv);
    sTex.colorSpace = THREE.SRGBColorSpace;
    const sFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.194, 0.128),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissive: '#ffffff',
        emissiveMap: sTex,
        emissiveIntensity: 0.28,
        roughness: 0.52,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    sFace.rotation.x = -Math.PI * 0.5;
    sFace.position.set(0, 0.024, 0);
    cardGrp.add(sFace);
    g.add(cardGrp);

    // 2. Lower Tread (y = 0.233m): Olive-canvas satchel, stowed rawhide mallet & East-Stairwell Pass
    const canvasBagMat = new THREE.MeshStandardMaterial({ color: '#4a523c', roughness: 0.88, metalness: 0.03 });
    const rawhideMat = new THREE.MeshStandardMaterial({ color: '#d6bc90', roughness: 0.72, metalness: 0.04 });
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.092, 0.128), canvasBagMat);
    bag.position.set(-0.095, 0.279, 0.11);
    const malletShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.009, 0.19, 8), this.mats.wood);
    malletShaft.rotation.z = -1.22;
    malletShaft.position.set(-0.02, 0.328, 0.11);
    const malletHead = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.064, 12), rawhideMat);
    malletHead.rotation.x = Math.PI * 0.5;
    malletHead.position.set(0.055, 0.358, 0.11);
    g.add(bag, malletShaft, malletHead);

    const passGrp = new THREE.Group();
    passGrp.position.set(0.122, 0.244, 0.112);
    passGrp.rotation.y = -0.14;
    const passBack = new THREE.Mesh(new THREE.BoxGeometry(0.176, 0.010, 0.112), this.mats.brass);
    passGrp.add(passBack);

    const pCanv = document.createElement('canvas');
    pCanv.width = 320;
    pCanv.height = 196;
    const pCtx = pCanv.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#f3e7c9';
      pCtx.fillRect(0, 0, 320, 196);
      pCtx.strokeStyle = '#5c4326';
      pCtx.lineWidth = 5;
      pCtx.strokeRect(8, 8, 304, 180);
      pCtx.textAlign = 'center';
      pCtx.fillStyle = '#7c2d12';
      pCtx.font = 'bold 15px "Courier New", monospace';
      pCtx.fillText('PASS E-2 -> E-1 -> FOYER 176', 160, 40, 276);
      pCtx.fillStyle = '#1e293b';
      pCtx.font = 'bold 14px Georgia, serif';
      pCtx.fillText('TAG 41208-Q3B · T. SATO', 160, 78, 276);
      pCtx.fillStyle = '#334155';
      pCtx.font = '13.5px "Courier New", monospace';
      pCtx.fillText('03:42: 161D TRANSOM QUIET', 160, 116, 276);
      pCtx.fillStyle = '#0f766e';
      pCtx.font = 'bold 13.5px "Courier New", monospace';
      pCtx.fillText('176 HARBOR BEACON -> AUTO', 160, 152, 276);
    }
    const pTex = new THREE.CanvasTexture(pCanv);
    pTex.colorSpace = THREE.SRGBColorSpace;
    const pFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.158, 0.096),
      new THREE.MeshBasicMaterial({
        map: pTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    pFace.rotation.x = -Math.PI * 0.5;
    pFace.position.set(0, 0.023, 0);
    passGrp.add(pFace);
    g.add(passGrp);

    const satoSlip = {
      id: 'bh254_sato_east_stair_slip',
      from: 'Apprentice T. Sato · Acoustic Maintenance Watch (Tag 41208-Q3B)',
      to: 'K. V. Mestrovic (Level A Trunk Lead) & East Portico Harbor Desk (Room 176)',
      date: 'Orbit 41,208 · 03:41–03:43 Station Time',
      subject: 'RELAY D5 (BH 254) UNCLAMPED FREE · EAST FOYER HARBOR BEACON ARMED',
      salutation: 'Carbon-Copy Apprentice Slip Clipped to East-Stairwell Keytag:',
      body: [
        '1. 03:31 STROBOSCOPE CHECK (UPPER ARCHIVE BH 254): Measured Upper Archive D5 at 587.31 Hz on the 12-slot disc (−0.02 Hz winter oxide drift, Q = 45,200—well inside Clarence Zener’s adiabatic bronze spec). Fitted vulcanite Clamp #4 at 03:31 sharp to buff the upper tines with Brashear rouge while Mestrovic buffed A4 down in PH A27B.',
        '2. 03:41 DIRECTIVE 219-OMEGA (“ABANDON UPPER DECKS”): Unbuckled Clamp #4 immediately so the D5 tines stand mechanically free, but kept my rawhide mallet stowed—striking D5 alone while A4 was still clamped on Level A would have driven an asymmetric beat down the Baker spine.',
        '3. 03:42 DESCENT VIA EAST STAIR E-2 -> E-1 -> FOYER 176: Cut down the Baker East stairwell toward Tug #3. Paused two seconds outside Suite 161 / BH 161D at 03:42: warm lamp glowing behind the frosted glass, quiet inside, no movement. Before crossing the Grand East Portico (176), I latched the Forecourt Harbor-Lantern Pedestal onto AUTO-CLEAR so the moment all 4/4 forks ring in phase again, the East Collar beacon turns green for the return skiff.',
      ],
      signoff: '— T. SATO, APPRENTICE ACOUSTICIAN (BOARDING MIAMI TUG #3 VIA EAST COLLAR) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Clipped to the brass East-Stairwell shortcut pass on the oak library step-stool beside Relay D5 (Floor 2 · Room BH 254).',
    };

    const stoolItem = {
      x,
      y: y + 0.46,
      z,
      radius: 2.35,
      is254SatoStepStool: true,
      inspectObj: g,
      label: 'Inspect Apprentice’s Step-Stool & Unbuckled D5 Clamp (BH 254)',
      customInspect: {
        kicker: 'UPPER ARCHIVE RELAY MAINTENANCE · ROOM BH 254',
        title: 'Oak Library Step-Stool, Unbuckled 587.33 Hz Clamp & Stroboscope',
        fyOffset: 0.42,
        pitch: -0.44,
        dist: 0.84,
        operateLabel: 'Read Apprentice Sato’s 03:41 Slip [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('bh254_sato_clamp_stool'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON OAK STEP-STOOL BESIDE RELAY D5 (ROOM BH 254)${fresh ? ' [Discovery Logged]' : ''} — On the upper tread lie a wide-open rubber-lined brass tuning-fork clamp (“CLAMP #4 · D5”), a rouge-stained buffing stick, and a 12-slot brass stroboscope card reading “03:31 READ: 587.31 Hz (-0.02 Hz) · 03:41 CLAMP #4: UNBUCKLED FREE”. On the lower tread, a rawhide mallet rests inside an open canvas satchel beside a brass pass stamped “E-2 -> E-1 -> FOYER 176”. Press [Space] to read Apprentice Sato’s carbon slip.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(satoSlip);
        return `APPRENTICE SATO’S 03:41 EAST-STAIR SLIP (ROOM BH 254)${fresh ? ' [Discovery Logged]' : ''} — Opened Maintenance Tag 41208-Q3B.`;
      },
    };
    interactables.push(stoolItem);
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // NARRATIVE CHAPTER 10 (PART 2 — FLOOR 1 · ROOM BH 176 BAKER EAST PORTICO):
  // 1914 Hornbostel Caged Fresnel Harbor-Lantern & Dietrich East Forecourt
  // Skiff Berth Pedestal (strict C09 personal 4/4 relay payoff at East Portal)
  // -------------------------------------------------------------------------
  _build176EastPorticoHarborPedestal(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    const countPersonalRelays = (game) => {
      const set = game?.activeRelays || this.setpieces?.activeRelayIds;
      let n = 0;
      for (const id of RELAY_IDS) {
        if (set?.has?.(id)) n++;
      }
      return n;
    };

    // Octagonal cast-bronze & turned-brass portico pedestal
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.065, 8), this.mats.brass);
    plinth.position.y = 0.0325;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.070, 0.90, 12), this.mats.brass);
    shaft.position.y = 0.515;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.015, 8, 18), this.mats.copper);
    collar.rotation.x = Math.PI * 0.5;
    collar.position.y = 0.94;
    g.add(plinth, shaft, collar);

    // 1. Sloped Walnut-and-Brass East Forecourt Berth Telegraph Desk (faces West into Grand Foyer 176)
    const deskGrp = new THREE.Group();
    deskGrp.position.set(0, 1.02, 0.04);
    deskGrp.rotation.x = 0.36;
    const deskBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.040, 0.40), this.mats.woodDark);
    const deskLip = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.026, 0.022), this.mats.brass);
    deskLip.position.set(0, 0.024, 0.212);
    deskGrp.add(deskBody, deskLip);

    const bCanv = document.createElement('canvas');
    bCanv.width = 512;
    bCanv.height = 352;
    const bCtx = bCanv.getContext('2d');
    const bTex = new THREE.CanvasTexture(bCanv);
    bTex.colorSpace = THREE.SRGBColorSpace;

    let prevRelayCount = -1;
    const drawBerthSlate = (lockedCount) => {
      if (!bCtx) return;
      const allFour = lockedCount === 4;
      bCtx.fillStyle = '#0d1520';
      bCtx.fillRect(0, 0, 512, 352);
      bCtx.strokeStyle = allFour ? '#34d399' : '#d6a84f';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(10, 10, 492, 332);
      bCtx.strokeStyle = 'rgba(214, 168, 79, 0.34)';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(18, 18, 476, 316);

      bCtx.textAlign = 'center';
      bCtx.fillStyle = '#f8dfa4';
      bCtx.font = 'bold 18px Georgia, serif';
      bCtx.fillText('DIETRICH EAST FORECOURT · BERTH #1', 256, 46, 444);
      bCtx.fillStyle = '#7dd3fc';
      bCtx.font = 'bold 12px "Courier New", monospace';
      bCtx.fillText('1914 HORNBOSTEL PORTICO HOMING & SKIFF TELEGRAPH', 256, 72, 444);

      // Left telemetry column (x = 30, maxWidth = 286 — clear of right azimuth ring at cx = 408)
      bCtx.textAlign = 'left';
      if (!allFour) {
        bCtx.fillStyle = '#fbbf24';
        bCtx.font = 'bold 14.5px "Courier New", monospace';
        bCtx.fillText('STATUS: QUARANTINE HOLD', 30, 114, 286);
        bCtx.fillStyle = '#fde68a';
        bCtx.font = 'bold 14px "Courier New", monospace';
        bCtx.fillText(`FORK INTERLOCK: ${lockedCount}/4 ACTIVE`, 30, 144, 286);
        bCtx.fillStyle = '#cbd5e1';
        bCtx.font = '13px "Courier New", monospace';
        bCtx.fillText('L4 COUNTER-ECHO: AWAITING p6', 30, 174, 286);
        bCtx.fillStyle = '#fdba74';
        bCtx.fillText('COLLAR LANTERN: AMBER STBY', 30, 204, 286);
        bCtx.fillStyle = '#94a3b8';
        bCtx.font = '12.5px "Courier New", monospace';
        bCtx.fillText('ARMED 03:43 BY T. SATO (E-1)', 30, 232, 286);
      } else {
        bCtx.fillStyle = '#34d399';
        bCtx.font = 'bold 14.5px "Courier New", monospace';
        bCtx.fillText('STATUS: GREEN HARBOR LOCK', 30, 114, 286);
        bCtx.fillStyle = '#a7f3d0';
        bCtx.font = 'bold 13.5px "Courier New", monospace';
        bCtx.fillText('INTERLOCK: 4/4 FORKS + p6=13', 30, 144, 286);
        bCtx.fillStyle = '#67e8f9';
        bCtx.font = 'bold 14px "Courier New", monospace';
        bCtx.fillText('VESSEL: PACKET SKIFF #7', 30, 174, 286);
        bCtx.fillStyle = '#e0f2fe';
        bCtx.font = '13px "Courier New", monospace';
        bCtx.fillText('CIRCUIT: ENCELADUS->SANTA FE', 30, 204, 286);
        bCtx.fillStyle = '#fde047';
        bCtx.font = 'bold 13px "Courier New", monospace';
        bCtx.fillText('ETA 06h 15m · 2 BERTHS LOGGED', 30, 232, 286);
      }

      // Right forecourt range-azimuth dial (cx = 408, cy = 160, r = 50)
      const cx = 408;
      const cy = 160;
      bCtx.strokeStyle = allFour ? '#34d399' : '#d97706';
      bCtx.lineWidth = 2.5;
      bCtx.beginPath();
      bCtx.arc(cx, cy, 48, 0, Math.PI * 2);
      bCtx.stroke();
      bCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.arc(cx, cy, 28, 0, Math.PI * 2);
      bCtx.stroke();
      if (allFour) {
        bCtx.strokeStyle = '#67e8f9';
        bCtx.lineWidth = 2.5;
        bCtx.beginPath();
        bCtx.moveTo(cx + 44, cy - 8);
        bCtx.quadraticCurveTo(cx + 22, cy - 2, cx, cy);
        bCtx.stroke();
      }
      bCtx.textAlign = 'center';
      bCtx.fillStyle = allFour ? '#67e8f9' : '#fbbf24';
      bCtx.font = 'bold 12.5px "Courier New", monospace';
      bCtx.fillText(allFour ? 'AZ 088° EAST' : 'COLLAR STBY', cx, 232, 118);

      // Bottom full-width manifest box
      bCtx.strokeStyle = allFour ? 'rgba(52, 211, 153, 0.65)' : 'rgba(217, 119, 6, 0.55)';
      bCtx.lineWidth = 2;
      bCtx.strokeRect(28, 256, 456, 62);
      bCtx.fillStyle = allFour ? '#a7f3d0' : '#fde68a';
      bCtx.font = 'bold 13px "Courier New", monospace';
      bCtx.fillText(
        allFour
          ? 'MANIFEST CLEARED: SLEEPER (BH 161D) & PROF. MILLER (208D)'
          : 'FORECOURT BERTH UNLIT — RESTORE ALL 4 HARMONIC RELAYS',
        256,
        282,
        432
      );
      bCtx.fillStyle = '#cbd5e1';
      bCtx.font = '12.5px "Courier New", monospace';
      bCtx.fillText(
        allFour
          ? 'EAST PORTICO BEACON LIT — FREE ROAM UNTIL DOCKING BELL'
          : 'TO CLEAR QUARANTINE & LIGHT EAST PORTICO HOMING LENS',
        256,
        304,
        432
      );
      bTex.needsUpdate = true;
    };
    drawBerthSlate(countPersonalRelays(null));
    prevRelayCount = countPersonalRelays(null);

    const slateMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.50, 0.34),
      new THREE.MeshStandardMaterial({
        map: bTex,
        emissive: '#ffffff',
        emissiveMap: bTex,
        emissiveIntensity: 0.38,
        roughness: 0.44,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    slateMesh.rotation.x = -Math.PI * 0.5;
    slateMesh.position.set(0, 0.042, 0);
    deskGrp.add(slateMesh);

    // 3D Raised Brass Azimuth Bezel & Rotating Pointer (+16 mm and +28 mm proud of slate!)
    const azRing = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.006, 8, 24), this.mats.brass);
    azRing.rotation.x = Math.PI * 0.5;
    azRing.position.set(0.148, 0.058, -0.015);
    const bearingPivot = new THREE.Group();
    bearingPivot.position.set(0.148, 0.070, -0.015);
    const needleBar = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.006, 0.092), this.mats.copper);
    const needleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.012, 10), this.mats.brass);
    bearingPivot.add(needleBar, needleCap);
    deskGrp.add(azRing, bearingPivot);
    g.add(deskGrp);

    // 2. 1914 Hornbostel Caged Dioptric Fresnel Harbor Lantern (shining through East Portico glass!)
    for (const sx of [-0.115, 0.115]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.36, 8), this.mats.brass);
      strut.position.set(sx, 1.12, -0.18);
      g.add(strut);
    }
    const lanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.128, 0.040, 16), this.mats.brass);
    lanBase.position.set(0, 1.29, -0.18);
    const fresnelGlassMat = new THREE.MeshStandardMaterial({
      color: '#d97706',
      emissive: '#d97706',
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.10,
      transparent: true,
      opacity: 0.82,
    });
    const fresnelDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.19, 16), fresnelGlassMat);
    fresnelDrum.position.set(0, 1.405, -0.18);
    for (const ry of [1.34, 1.405, 1.47]) {
      const guardRing = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.0055, 6, 20), this.mats.brass);
      guardRing.rotation.x = Math.PI * 0.5;
      guardRing.position.set(0, ry, -0.18);
      g.add(guardRing);
    }
    const lanRoof = new THREE.Mesh(new THREE.ConeGeometry(0.136, 0.088, 16), this.mats.copper);
    lanRoof.position.set(0, 1.544, -0.18);
    const lanFinial = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), this.mats.brass);
    lanFinial.position.set(0, 1.60, -0.18);

    const beaconCoreMat = new THREE.MeshBasicMaterial({ color: '#f59e0b' });
    const beaconCore = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), beaconCoreMat);
    beaconCore.position.set(0, 1.405, -0.18);
    const harborLight = new THREE.PointLight('#f59e0b', 0.28, 5.5);
    harborLight.position.set(0, 1.42, -0.18);
    g.add(lanBase, fresnelDrum, lanRoof, lanFinial, beaconCore, harborLight);

    animators.push((t) => {
      const n = countPersonalRelays(null);
      if (n !== prevRelayCount) {
        prevRelayCount = n;
        drawBerthSlate(n);
      }
      const allFour = n === 4;
      const hex = allFour ? '#34d399' : '#d97706';
      beaconCoreMat.color.set(allFour ? '#6ee7b7' : '#f59e0b');
      fresnelGlassMat.color.set(hex);
      fresnelGlassMat.emissive.set(hex);
      fresnelGlassMat.emissiveIntensity = allFour ? 0.68 + 0.10 * Math.sin(t * 2.2) : 0.34;
      harborLight.color.set(hex);
      harborLight.intensity = allFour ? 0.64 + 0.08 * Math.sin(t * 2.2) : 0.24;
      bearingPivot.rotation.y = allFour ? 0.035 + Math.sin(t * 1.1) * 0.025 : -1.12;
    });

    const berthCard = {
      id: 'foyer_176_east_forecourt_berth_card',
      from: 'Dietrich East Portico Automatic Harbor Desk & Ring-Mail Packet Skiff #7 (Callsign W5SFE/7)',
      to: 'Baker Hall Grand Entrance Foyer (Room 176 · Collar Berth #1)',
      date: 'Orbit 41,208 · Automatic Harbor Lock Logged upon 4/4 Harmonic Phase',
      subject: 'COLLAR BERTH #1 GREEN — Packet Skiff #7 Inbound (New Santa Fe Circuit)',
      salutation: 'Automatic Harbor-Master Berth Slip Stamped at the East Portico Threshold:',
      body: [
        '1. EAST FORECOURT QUARANTINE CLEARED: With Philosophy D4 (BH 145C), Statistics F#4 (PH 132), Engineering A4 (PH A27B), and Upper Archive D5 (BH 254) locked back in D-major phase—and passive Counter-Anchor B out at Saturn L4 returning p6 = 13 with 0.000 mm/s hull drift—Apprentice T. Sato’s 03:43 auto-clear latch has shifted the East Portico Fresnel beacon from Amber Quarantine to Green Harbor Lock.',
        '2. INBOUND BERTH ASSIGNMENT (AZIMUTH 088° EAST · ETA 06h 15m): Ring-Mail Packet Skiff #7 (Enceladus -> Baker–Porter -> New Santa Fe postal circuit, diverted by Tug #3 at 184,200 km) has locked onto the East Portico Fresnel lens. Two outbound passenger berths are reserved on the manifest: Resident #1 (Dietrich Graduate Lounge BH 161D) and Prof. John H. Miller (Porter Hall Room 208D).',
        '3. STATION CUSTODY NOTE: Per University Registrar Charter 140F-09, Baker–Porter Station remains in certified self-stabilizing equilibrium at Saturn L5. Until Skiff #7 sounds her docking bell outside these east glass doors, all eight decks, laboratories, chalkboards, and observatories remain open under your watch.',
      ],
      signoff: '— DIETRICH EAST PORTICO HARBOR DESK · GREEN FRESNEL BEACON ACTIVE —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Printed at the 1914 Hornbostel East Portico Harbor-Lantern Pedestal inside the Grand East Entrance (Floor 1 · Room 176).',
    };

    const harborItem = {
      x,
      y: y + 1.18,
      z,
      radius: 2.55,
      is176HarborPedestal: true,
      inspectObj: g,
      label: 'Inspect East Portico Harbor Lantern & Skiff Berth Telegraph (176)',
      customInspect: {
        kicker: 'DIETRICH EAST FORECOURT THRESHOLD · FOYER 176',
        title: '1914 Hornbostel Fresnel Harbor Lantern & Collar Berth Telegraph',
        fyOffset: 1.16,
        pitch: -0.16,
        dist: 0.96,
        operateLabel: 'Check Forecourt Berth Status [Space]',
      },
      action: (sound, game) => {
        const n = countPersonalRelays(game);
        if (n !== prevRelayCount) {
          prevRelayCount = n;
          drawBerthSlate(n);
        }
        if (n < 4) {
          harborItem.customInspect.operateLabel = 'Check Forecourt Berth Status [Space]';
          const freshObs = Boolean(game?.recordDiscovery?.('foyer_176_berth_observed'));
          sound?.playClockTick?.();
          return `OBSERVED AT EAST PORTICO HARBOR PEDESTAL (AMBER QUARANTINE STANDBY)${freshObs ? ' [Discovery Logged]' : ''} — Standing just inside the East Entrance glass looking out toward Saturn’s rings, the caged dioptric Fresnel lantern glows dim amber while the brass azimuth pointer rests on COLLAR STBY. The telegraph slate reads “FORK INTERLOCK: ${n}/4 ACTIVE — ARMED 03:43 BY T. SATO (E-1) — RESTORE ALL 4 HARMONIC RELAYS TO CLEAR QUARANTINE & LIGHT EAST PORTICO HOMING LENS.”`;
        }

        harborItem.customInspect.operateLabel = 'Read East Forecourt Berth Card [Space]';
        game?.recordDiscovery?.('foyer_176_berth_observed');
        const freshLit = Boolean(game?.recordDiscovery?.('foyer_176_skiff_beacon_lit'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playDiscoveryMotif?.() || sound?.playHarmonicChord?.(4);
          return `OBSERVED AT EAST PORTICO HARBOR PEDESTAL (GREEN HARBOR LOCK!)${freshLit ? ' [Discovery Logged]' : ''} — The caged Fresnel harbor lantern shines steady cyan-emerald out through the East Portico glass toward Saturn’s rings! On the walnut telegraph desk, the 3D brass pointer locks onto AZ 088° EAST beside “VESSEL: PACKET SKIFF #7 (ENCELADUS->SANTA FE) · ETA 06h 15m · MANIFEST CLEARED: SLEEPER (BH 161D) & PROF. MILLER (208D)”. Press [Space] to read the East Forecourt Berth Card.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(berthCard);
        return `EAST PORTICO HARBOR TELEGRAPH (COLLAR BERTH #1 GREEN · SKIFF #7 INBOUND)${freshLit ? ' [Discovery Logged]' : ''} — Opened East Forecourt Berth Card 176-10.`;
      },
    };
    interactables.push(harborItem);
    group.add(g);
  }

  _pointInPoly(x, z, pts) {
    return this.building.pointInPoly(x, z, pts);
  }
}
