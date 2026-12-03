// Realistic CMU Campus Posters (512x680 varied photocopy/Risograph/tabloid layouts)
// & Pre-20th-Century Public-Domain Archival Text Screen/Projector Textures by Department!
import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawFittedLine(ctx, text, x, y, maxWidth, styleWeight, basePx, family, align = 'left', minPx = 9) {
  ctx.textAlign = align;
  const prefix = styleWeight ? `${styleWeight} ` : '';
  let px = basePx;
  while (px > minPx) {
    ctx.font = `${prefix}${px}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    px -= 0.5;
  }
  ctx.font = `${prefix}${px}px ${family}`;
  ctx.fillText(text, x, y, maxWidth);
  return px;
}

function wrapLinesForWidth(ctx, text, widthFn) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i++) {
    const maxW = typeof widthFn === 'function' ? widthFn(lines.length) : widthFn;
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      lines.push({ text: line, maxW });
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) {
    const maxW = typeof widthFn === 'function' ? widthFn(lines.length) : widthFn;
    lines.push({ text: line, maxW });
  }
  return lines;
}

function drawFittedParagraph(ctx, text, x, topY, widthFn, maxBottomY, styleWeight, basePx, family, lineRatio = 1.38, align = 'left', minPx = 12) {
  ctx.textAlign = align;
  const prefix = styleWeight ? `${styleWeight} ` : '';
  let px = basePx;
  let lines = [];
  let lh = Math.round(px * lineRatio);
  while (px >= minPx) {
    ctx.font = `${prefix}${px}px ${family}`;
    lh = Math.round(px * lineRatio);
    lines = wrapLinesForWidth(ctx, text, widthFn);
    const fitsHeight = topY + Math.max(0, lines.length - 1) * lh <= maxBottomY;
    const fitsWords = lines.every((l) => ctx.measureText(l.text).width <= l.maxW + 1);
    if (fitsHeight && fitsWords) break;
    px -= 1;
  }
  ctx.font = `${prefix}${Math.max(minPx, px)}px ${family}`;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i].text, x, topY + i * lh, lines[i].maxW);
  }
  return topY + lines.length * lh;
}

// =========================================================================
// 1. REALISTIC CMU CAMPUS POSTERS (varied photocopy, tabloid, tear-off & zine styles)
// =========================================================================
export function createCampusFlyerTextures() {
  const rand = seededRand(1988);

  const posters = [
    {
      style: 'tearoff',
      paper: '#efe3a2',
      ink: '#171614',
      accent: '#8f1d1d',
      kicker: 'CARNEGIE MELLON UNIVERSITY · EST. 1988',
      headline: 'CMU KGB',
      subhead: 'CAPTURE THE FLAG WITH STUFF',
      body: 'Fridays 9:00 PM · Meet outside Baker 136 or Deck 2 spine. Avoid Suite 219 until further notice. Geeks, artists, scientists & silly people welcome.',
      footer: 'cmukgb.org · Room 150 / Deck 2',
      tearText: 'CMU KGB FRI 9PM',
      icon: 'star',
    },
    {
      style: 'grid',
      paper: '#eae6dc',
      ink: '#15181c',
      accent: '#1b3a5c',
      kicker: 'WEEKLY MEETINGS · ALL LEVELS',
      headline: 'CMU GO CLUB',
      subhead: 'TUESDAYS 7:00 – 10:00 PM',
      body: 'Boards, bowls, and stones provided. Beginners (30k) through Dan players welcome. Quiet games, teaching reviews, and tea in Porter lounge.',
      footer: 'Baker–Porter Hall · Bring a friend',
      icon: 'goboard',
    },
    {
      style: 'zine',
      paper: '#f0b8a8',
      ink: '#1a1110',
      accent: '#591616',
      kicker: '88.3 FM PITTSBURGH / DEEP SPACE',
      headline: 'WRCT 88.3',
      subhead: 'FREEFORM STUDENT RADIO',
      body: 'Still broadcasting from the lower hull. Seeking late-night DJs, vinyl librarians, and signal engineers. Currently audible past Saturn.',
      footer: 'WRCT STUDIO · REQUEST LINE EXT. 883',
      icon: 'waves',
    },
    {
      style: 'newspaper',
      paper: '#e6e2d5',
      ink: '#161616',
      accent: '#8c1724',
      kicker: 'VOL. MXIV · CARNEGIE MELLON STUDENT NEWSPAPER',
      headline: 'THE TARTAN',
      subhead: 'DIETRICH EVACUATION COMPLETE; REMAINDER TO MIAMI GAIASPHERE',
      body: 'Writers, editors, photographers & layout staff wanted. Meetings Sundays 4:30 PM. Drop tips under the door of the editorial office.',
      footer: 'EST. 1906 · READ ONLINE OR IN PRINT',
      icon: 'none',
    },
    {
      style: 'playbill',
      paper: '#231c2e',
      ink: '#f1e5c8',
      accent: '#d8a64e',
      kicker: 'STUDENT-RUN THEATRE SINCE 1906',
      headline: "SCOTCH'N'SODA",
      subhead: 'OPEN AUDITIONS & TECH CREW CALL',
      body: 'Actors, pit musicians, set carpenters, and lighting designers needed for this semester’s original production. No prior experience required.',
      footer: 'AUDITIONS FRI & SAT · ADAMSON WING',
      icon: 'masks',
    },
    {
      style: 'notice',
      paper: '#d5e4ec',
      ink: '#11212e',
      accent: '#164d73',
      kicker: 'SWEEPSTAKES COMMITTEE BULLETIN',
      headline: 'BUGGY ROLLS',
      subhead: 'PRACTICE SUSPENDED — ZERO-G DRIFT',
      body: 'Hill 1 and Hill 2 weekend rolls are postponed until station spin gravity is calibrated. Drivers and pushers please inspect harnesses and chutes.',
      footer: 'cmubuggy.org · Check shed lockups',
      icon: 'wheel',
    },
    {
      style: 'tearoff',
      paper: '#d7e6cc',
      ink: '#152214',
      accent: '#235927',
      kicker: 'FOUNDED 1984 · STUDENT MAKERSPACE',
      headline: 'ROBOCLUB',
      subhead: 'BUILD NIGHT & ROBOBUGGY LAB',
      body: 'Open lathe, soldering benches, oscilloscopes, and autonomous rover chassis. Come prototype, repair station actuators, or start a project.',
      footer: 'roboclub.org · Wed & Sat 6 PM',
      tearText: 'ROBOCLUB WED 6PM',
      icon: 'gear',
    },
    {
      style: 'zine',
      paper: '#1b1d22',
      ink: '#d9e8dd',
      accent: '#63d89f',
      kicker: 'PLAID PARLIAMENT OF PWNING',
      headline: 'PPP // CTF',
      subhead: 'REVERSE ENGINEERING & CRYPTO',
      body: 'Weekly capture-the-flag training. Current seminar: spectral analysis of unintelligible Riemannian signal bursts. Beginners welcome.',
      footer: 'pwning.net · Bring a terminal',
      icon: 'waves',
    },
    {
      style: 'notice',
      paper: '#e3e6ee',
      ink: '#171f30',
      accent: '#294885',
      kicker: 'CARNEGIE MELLON AMATEUR RADIO CLUB',
      headline: 'W3VC RADIO',
      subhead: 'HF / VHF / ORBITAL LISTENING NET',
      body: 'Licensed & unlicensed operators welcome. Weekly antenna sweep at 21:00 UTC. Monitoring legacy Earth beacons and deep-space carrier bands.',
      footer: 'W3VC · 146.52 MHz · HAM SHACK',
      icon: 'waves',
    },
    {
      style: 'playbill',
      paper: '#141c2c',
      ink: '#ebe3cc',
      accent: '#e8c468',
      kicker: 'CMU ASTRONOMY CLUB',
      headline: 'STAR GAZING',
      subhead: 'PERIMETER WINDOW OBSERVATION',
      body: 'Refractors set up along the North Mall windows for Saturn ring division sketches, and South windows for Jupiter’s Galilean transits.',
      footer: 'Clear skies guaranteed · Bring notebooks',
      icon: 'star',
    },
    {
      style: 'grid',
      paper: '#e6dfd0',
      ink: '#1c1814',
      accent: '#6e3b1f',
      kicker: 'CMU CHESS CLUB · USCF AFFILIATE',
      headline: 'BLITZ CHESS',
      subhead: 'THURSDAY 6:30 PM · PORTER LOUNGE',
      body: '5+0 unrated & rated Swiss rounds. Analog clocks and weighted sets provided. Casual bughouse and endgame studies after round five.',
      footer: 'All strengths welcome · Free entry',
      icon: 'goboard',
    },
    {
      style: 'tearoff',
      paper: '#f0dfbe',
      ink: '#22180e',
      accent: '#7a4512',
      kicker: 'GRADUATE & UNDERGRADUATE TASTING',
      headline: 'CHEESE CLUB',
      subhead: 'AGED GRUYÈRE & ALPINE FLIGHT',
      body: 'Thursdays 6 PM in the Grad Lounge. Crackers, cider, and cellar reserves while supplies last. Please do not wake anyone napping on the sofa.',
      footer: 'CMU CHEESE CLUB · GRAD LOUNGE',
      tearText: 'CHEESE THU 6PM',
      icon: 'none',
    },
    {
      style: 'notice',
      paper: '#e6d8c0',
      ink: '#211512',
      accent: '#7d1e18',
      kicker: 'DIETRICH COLLEGE OFFICE OF THE DEAN',
      headline: 'EVACUATION',
      subhead: 'NOTICE TO ALL DEPARTMENTS & FELLOWS',
      body: 'Alchemists, Alienists, and Theosophists must extinguish braziers, seal alembics, and report to the Miami Gaiasphere shuttle dock immediately.',
      footer: 'ORDER 003-D · BAKER–PORTER STATION',
      icon: 'none',
    },
    {
      style: 'grid',
      paper: '#e9dce4',
      ink: '#241420',
      accent: '#6b2048',
      kicker: 'CMU ORIGAMI & POLYHEDRA CLUB',
      headline: 'FOLD NIGHT',
      subhead: 'MODULAR SOLIDS & TESSELLATIONS',
      body: 'Folding Keplerian star polyhedra and hyperbolic paper models. Washi and kami sheets supplied. No experience needed—just drop in.',
      footer: 'Thursdays 5:30 PM · Baker 2nd Floor',
      icon: 'star',
    },
    {
      style: 'zine',
      paper: '#d8e3da',
      ink: '#142118',
      accent: '#1e5232',
      kicker: 'CMU EXPLORERS & OUTING CLUB',
      headline: 'TUNNEL WALK',
      subhead: 'LOWER DECKS & OBSERVATION SPARS',
      body: 'Mapping the steam conduits below Floor A and the Baker–Porter slope. Wear sturdy boots and bring a spare brass lantern.',
      footer: 'Meet at Baker Ground Entrance',
      icon: 'wheel',
    },
    {
      style: 'tearoff',
      paper: '#e8eef5',
      ink: '#121b2b',
      accent: '#1d4c8c',
      kicker: 'CARNEGIE MELLON · HOSKINSON CENTER · BAKER HALL',
      headline: 'CMU LEAN CLUB',
      subhead: 'FORMALIZING MATHEMATICS IN LEAN 4',
      body: 'Wednesdays 5:30 PM · Baker Hall 150. Prove theorems in Lean 4, explore Mathlib, play tactic golf, and work on formalizing the Riemann Hypothesis (eventually). All majors & beginners welcome.',
      footer: 'leanprover-community · Baker 150 · Pizza provided',
      tearText: 'LEAN CLUB WED 5:30',
      icon: 'lean',
    },
    {
      style: 'zine',
      paper: '#161d2b',
      ink: '#e6eef8',
      accent: '#6bb8ff',
      kicker: 'CMU LEAN CLUB · WEEKLY PROOF NIGHT',
      headline: 'IMPORT MATHLIB',
      subhead: 'LEAN 4 TACTIC GOLF & FORMAL PROOFS',
      body: 'From Natural Number Game to algebraic topology. Current sprint: formalizing the non-trivial zeros of ζ(s) from intercepted Riemannian bursts. Bring a laptop & lakefile.toml.',
      footer: 'BAKER HALL · NO SORRY ALLOWED',
      icon: 'lean',
    },
    {
      style: 'notice',
      paper: '#f2ead4',
      ink: '#191b22',
      accent: '#7a2228',
      kicker: 'CARNEGIE MELLON LEAN CLUB · OPEN SESSION',
      headline: 'PROVE IT IN LEAN',
      subhead: 'THEOREM PROVING IN BAKER–PORTER HALL',
      body: 'Got a proof you suspect has a subtle gap? Feed it to the Lean 4 kernel. Weekly office hours, Mathlib PR reviews, and formal verification of station hull telemetry.',
      footer: 'CMU LEAN CLUB · WED 5:30 PM · BAKER 150',
      icon: 'lean',
    },
    {
      style: 'notice',
      paper: '#e2e0d8',
      ink: '#181818',
      accent: '#303846',
      kicker: 'CMU COMPUTER CLUB · EST. 1974',
      headline: 'MACHINE ROOM',
      subhead: 'OPEN HOURS & ARCHIVE TERMINALS',
      body: 'Shell accounts, tape drives, PDP/UNIX preservation, and late-night systems hacking. Open to all students regardless of college.',
      footer: 'club.cc.cmu.edu · Ask a maintainer',
      icon: 'gear',
    },
  ];

  function drawIcon(ctx, icon, x, y, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    if (icon === 'goboard') {
      const s = r * 1.6;
      const x0 = x - s / 2, y0 = y - s / 2;
      for (let i = 0; i < 5; i++) {
        const p = (i / 4) * s;
        ctx.beginPath(); ctx.moveTo(x0 + p, y0); ctx.lineTo(x0 + p, y0 + s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x0, y0 + p); ctx.lineTo(x0 + s, y0 + p); ctx.stroke();
      }
      // Go stones
      [[1, 1, true], [2, 1, false], [2, 2, true], [1, 3, false], [3, 2, true]].forEach(([gx, gy, blk]) => {
        ctx.beginPath();
        ctx.arc(x0 + (gx / 4) * s, y0 + (gy / 4) * s, s * 0.11, 0, Math.PI * 2);
        ctx.fillStyle = blk ? color : '#f4f0e4';
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    } else if (icon === 'waves') {
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath();
        ctx.arc(x, y + r * 0.25, r * 0.34 * k, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y + r * 0.25, 6, 0, Math.PI * 2); ctx.fill();
    } else if (icon === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.42;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
        else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (icon === 'gear' || icon === 'wheel') {
      ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r * 0.28, y + Math.sin(a) * r * 0.28);
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        ctx.stroke();
      }
    } else if (icon === 'masks') {
      ctx.beginPath(); ctx.arc(x - r * 0.3, y, r * 0.45, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.1, r * 0.45, 0, Math.PI * 2); ctx.stroke();
    } else if (icon === 'lean') {
      // Crisp geometric Lean 4 turnstile & lambda emblem (∀ ⊢ λ)
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = `bold ${Math.round(r * 1.05)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('∀⊢', x, y + 2);
    }
    ctx.restore();
  }

  const textures = posters.map((p) => {
    const W = 512, H = 680;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d');

    // Paper stock + subtle paper grain & fold crease
    ctx.fillStyle = p.paper;
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.025)' : 'rgba(255,255,255,0.03)';
      ctx.fillRect(rand() * W, rand() * H, 2 + rand() * 10, 2 + rand() * 4);
    }
    // Subtle horizontal fold shadow across middle
    ctx.fillStyle = 'rgba(0,0,0,0.045)';
    ctx.fillRect(0, H * 0.49, W, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, H * 0.49 + 3, W, 2);

    // Subtle Scotch tape strips at top corners
    ctx.save();
    ctx.fillStyle = 'rgba(245, 240, 222, 0.48)';
    ctx.translate(42, 24); ctx.rotate(-0.42); ctx.fillRect(-38, -11, 76, 22);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = 'rgba(245, 240, 222, 0.48)';
    ctx.translate(W - 42, 24); ctx.rotate(0.38); ctx.fillRect(-38, -11, 76, 22);
    ctx.restore();

    const pad = 42;
    const contentW = W - pad * 2;
    const footerY = p.style === 'tearoff' ? H - 154 : H - 62;
    const bodyBottomLimit = footerY - 40;
    const sans = '"Helvetica Neue", Arial, sans-serif';
    const serif = 'Georgia, "Times New Roman", serif';
    let y = 68;

    if (p.style === 'newspaper') {
      // Classic Tartan broadsheet front-page layout
      ctx.fillStyle = p.ink;
      ctx.fillRect(pad, 48, contentW, 4);
      ctx.fillStyle = p.accent;
      drawFittedLine(ctx, p.kicker, W / 2, 74, contentW, 'bold', 14, sans, 'center', 10);
      ctx.fillStyle = p.ink;
      drawFittedLine(ctx, p.headline, W / 2, 144, contentW, 'bold', 60, serif, 'center', 34);
      ctx.fillRect(pad, 160, contentW, 3);
      ctx.fillRect(pad, 167, contentW, 1.5);
      y = drawFittedParagraph(ctx, p.subhead, pad, 208, contentW, 290, 'bold', 22, serif, 1.32, 'left', 15);
      ctx.fillStyle = p.ink;
      ctx.fillRect(pad, y + 2, 160, 2);
      y = drawFittedParagraph(ctx, p.body, pad, y + 36, contentW, bodyBottomLimit, '', 21, serif, 1.44, 'left', 14);
    } else if (p.style === 'playbill') {
      // Crisp double-rule dark theatrical / astronomy poster
      const pbW = W - 104;
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.fillStyle = p.accent;
      drawFittedLine(ctx, p.kicker, W / 2, 84, pbW, 'bold', 15, sans, 'center', 10);
      ctx.fillStyle = p.ink;
      drawFittedLine(ctx, p.headline, W / 2, 152, pbW, 'bold', 52, serif, 'center', 30);
      if (p.icon !== 'none') drawIcon(ctx, p.icon, W / 2, 228, 40, p.accent);
      ctx.fillStyle = p.accent;
      y = drawFittedParagraph(ctx, p.subhead, W / 2, 310, pbW, 368, 'bold', 19, sans, 1.35, 'center', 14);
      ctx.fillStyle = p.ink;
      y = drawFittedParagraph(ctx, p.body, W / 2, y + 22, pbW, bodyBottomLimit, '', 20, serif, 1.45, 'center', 14);
    } else {
      // Modern Swiss / Photocopy left-aligned campus poster (notice, grid, zine, tearoff)
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad, 46, contentW, 10);
      ctx.fillStyle = p.ink;
      drawFittedLine(ctx, p.kicker, pad, 84, contentW, 'bold', 15, sans, 'left', 10);

      // Oversized crisp grotesque headline (auto-fitted cleanly within margins)
      ctx.fillStyle = p.ink;
      drawFittedLine(ctx, p.headline, pad, 154, contentW, '900', 58, sans, 'left', 32);

      // Subhead ribbon
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad, 174, contentW, 44);
      ctx.fillStyle = p.paper;
      drawFittedLine(ctx, p.subhead, pad + 14, 203, contentW - 28, 'bold', 20, sans, 'left', 12);

      // Optional graphic emblem tucked to the right (lines below the icon use full poster width)
      const hasIcon = p.icon !== 'none';
      if (hasIcon) {
        drawIcon(ctx, p.icon, W - pad - 52, 294, 42, p.accent);
      }

      ctx.fillStyle = p.ink;
      const widthForLine = (lineIdx) => (hasIcon && lineIdx < 4 ? contentW - 120 : contentW);
      y = drawFittedParagraph(ctx, p.body, pad, 260, widthForLine, bodyBottomLimit, '', 21, sans, 1.42, 'left', 14);
    }

    // Footer bar
    ctx.fillStyle = p.accent;
    ctx.fillRect(pad, footerY - 26, contentW, 2);
    ctx.fillStyle = p.ink;
    const footAlign = p.style === 'playbill' ? 'center' : 'left';
    const footX = p.style === 'playbill' ? W / 2 : pad;
    const footMaxW = p.style === 'playbill' ? W - 104 : contentW;
    drawFittedLine(ctx, p.footer, footX, footerY, footMaxW, 'bold', 16.5, sans, footAlign, 11);

    // Realistic tear-off strips at the bottom (with 1-2 tabs already torn away!)
    if (p.style === 'tearoff') {
      const tabTop = H - 126;
      const maxTabTextW = H - tabTop - 18;
      ctx.strokeStyle = p.ink;
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, tabTop); ctx.lineTo(W, tabTop); ctx.stroke();
      ctx.setLineDash([]);
      const tabs = 7;
      const tw = W / tabs;
      for (let i = 0; i < tabs; i++) {
        // Tear off 2 random tabs for authentic lived-in campus detail!
        if (i === 2 || i === 5) {
          ctx.fillStyle = '#3b2e22'; // wall/cork showing behind missing tab
          ctx.fillRect(i * tw + 1, tabTop + 2, tw - 2, H - tabTop);
          continue;
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(i * tw, tabTop); ctx.lineTo(i * tw, H); ctx.stroke();
        ctx.save();
        ctx.translate(i * tw + tw * 0.55, H - 10);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = p.ink;
        drawFittedLine(ctx, p.tearText || p.headline, 0, 0, maxTabTextW, 'bold', 12.5, sans, 'left', 8.5);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });
  // Interleave the Making Math course ads among the club notices
  textures.splice(3, 0, makeMakingMathFlyerTexture(0));
  textures.splice(12, 0, makeMakingMathFlyerTexture(1));
  return textures;
}

// =========================================================================
// 2. PRE-20TH-CENTURY PUBLIC-DOMAIN TEXT EXCERPTS BY CMU DEPARTMENT
// Rendered onto luminous magic-lantern projection screens & archival readers!
// =========================================================================
export const ARCHIVAL_TEXTS = {
  philosophy: [
    {
      author: 'René Descartes (1641)',
      work: 'Meditations on First Philosophy',
      excerpt: 'I will suppose then, not that Deity, who is sovereignly good and the fountain of truth, but that some malignant demon, who is at once exceedingly potent and deceitful, has employed all his artifice to deceive me; I will suppose that the sky, the air, the earth, colours, figures, sounds, and all external things, are nothing better than the illusions of dreams.',
    },
    {
      author: 'Immanuel Kant (1781)',
      work: 'Critique of Pure Reason',
      excerpt: 'Two things fill the mind with ever new and increasing admiration and awe, the more often and steadily we reflect upon them: the starry heavens above me and the moral law within me. I do not seek or conjecture either of them as if they were veiled obscurities or extravagances beyond the horizon of my vision.',
    },
    {
      author: 'Baruch Spinoza (1677)',
      work: 'Ethics, Demonstrated in Geometric Order',
      excerpt: 'By substance I understand what is in itself and is conceived through itself, that is, that whose concept does not require the concept of another thing, from which it must be formed. All things that are, are in God, and must be conceived through God.',
    },
    {
      author: 'Gottfried Wilhelm Leibniz (1714)',
      work: 'La Monadologie',
      excerpt: 'Each simple substance is a perpetual living mirror of the universe: though windowless, it expresses the whole cosmos from its own point of view, clearer where things stand near and dimmer toward infinity.',
    },
    {
      author: 'Gottlob Frege (1884)',
      work: 'Die Grundlagen der Arithmetik',
      excerpt: 'Never ask for the meaning of a symbol in isolation, but only within the context of a proposition; and separate sharply the psychological origin of an idea from the logical ground of its proof.',
    },
    {
      author: 'George Boole (1854)',
      work: 'An Investigation of the Laws of Thought',
      excerpt: 'The operations of human reasoning may be represented by an algebra whose variables admit only two values, zero and unity, reducing the validity of complex inference to exact symbolic calculation.',
    },
    {
      author: 'Charles Sanders Peirce (1878)',
      work: 'Illustrations of the Logic of Science',
      excerpt: 'Consider what conceivable bearings of a practical or observable kind the object of your conception may carry; then your whole conception of these bearings is the entirety of your conception of the object.',
    },
    {
      author: 'Plato (c. 360 BCE)',
      work: 'Timaeus',
      excerpt: 'Time was framed as a moving likeness of eternity, marching according to number along the revolutions of the celestial spheres so that the cosmos might resemble its intelligible pattern as closely as possible.',
    },
    {
      author: 'Aristotle (c. 340 BCE)',
      work: 'Metaphysics, Book I',
      excerpt: 'It was through wonder that human beings first began to philosophize: wondering first at perplexities close at hand, and advancing little by little to the phases of the Moon, the courses of the Sun, and the origin of the universe.',
    },
    {
      author: 'Titus Lucretius Carus (c. 55 BCE)',
      work: 'De Rerum Natura',
      excerpt: 'Through the measureless void, primary bodies fall downward; yet at uncertain times and places they swerve ever so slightly from the plumb line, without which swerve nature would never have brought anything into collision or form.',
    },
    {
      author: 'Anicius Manlius Severinus Boethius (524)',
      work: 'De Consolatione Philosophiae',
      excerpt: 'Why do you seek outside yourselves for a felicity placed within? When the mind casts off earthly cloud and looks upward, it remembers the harmonic law by which the stars keep their ancient peace.',
    },
    {
      author: 'David Hume (1739)',
      work: 'A Treatise of Human Nature',
      excerpt: 'When we observe two species of objects constantly conjoined, custom leads the mind from the appearance of one to the expectation of the other; yet no sensory impression ever reveals a secret tie of necessity between them.',
    },
    {
      author: 'Arthur Schopenhauer (1819)',
      work: 'Die Welt als Wille und Vorstellung',
      excerpt: 'Music differs from every other art in that it is not a copy of appearances, but an immediate likeness of the striving inner principle itself—would still subsist, in a sense, even if no world of bodies remained.',
    },
  ],
  history: [
    {
      author: 'Edward Gibbon (1776)',
      work: 'The Decline and Fall of the Roman Empire',
      excerpt: 'History is indeed little more than the register of the crimes, follies, and misfortunes of mankind. Yet the ruins of great empires remain, standing as silent monuments to the ingenuity, ambition, and fragility of every age that imagined itself eternal.',
    },
    {
      author: 'Thucydides (trans. Thomas Hobbes, 1629)',
      work: 'History of the Peloponnesian War',
      excerpt: 'I have written my work, not as an essay which is to win the applause of the moment, but as a possession for all time. For the events of the future, in the course of human things, will resemble if not reflect the events of the past.',
    },
    {
      author: 'Ibn Khaldun (1377)',
      work: 'Al-Muqaddimah (Prolegomena)',
      excerpt: 'Civilizations, like living organisms, possess natural spans of vigor, maturity, and senescence: solidarity builds the city out of austerity, and luxury quietly unravels the very cohesion that raised its walls.',
    },
    {
      author: 'Giambattista Vico (1725)',
      work: 'Principi di Scienza Nuova',
      excerpt: 'The civil world has certainly been made by human beings, and its principles are therefore to be recovered within the modifications of our own human mind—verum et factum convertuntur, the true and the made are convertible.',
    },
    {
      author: 'Herodotus of Halicarnassus (c. 430 BCE)',
      work: 'The Histories, Book I',
      excerpt: 'These inquiries are set down so that the deeds of human beings may not be erased by time, and so that great and marvelous works—together with the causes that brought peoples into conflict—may not go unremembered.',
    },
    {
      author: 'Publius Cornelius Tacitus (c. 116)',
      work: 'Annales',
      excerpt: 'My purpose is to recount events without bitterness and without partiality, the motives for either lying far removed from me; for the chief duty of annals is to preserve virtue from oblivion and attach lasting shame to baseness.',
    },
    {
      author: 'Polybius of Megalopolis (c. 150 BCE)',
      work: 'Histories, Book VI',
      excerpt: 'Whoever removes from history the questions of why, how, and to what end an act was done, and whether the outcome answered calculation, leaves behind a prize composition for the moment rather than instruction for posterity.',
    },
    {
      author: 'Leopold von Ranke (1824)',
      work: 'Geschichten der romanischen und germanischen Völker',
      excerpt: 'History has often been assigned the office of judging the past in order to instruct the present for the benefit of future ages; this inquiry attempts something humbler—merely to show how things actually stood in the primary record.',
    },
    {
      author: 'Alexis de Tocqueville (1835)',
      work: 'De la démocratie en Amérique',
      excerpt: 'Among democratic peoples, new associations are formed every day to pursue enterprises of science, commerce, and letters that elsewhere would wait upon the decree of a prince or an ancient aristocracy.',
    },
    {
      author: 'Jules Michelet (1833)',
      work: 'Histoire de France',
      excerpt: 'Walking through silent archives, one hears a faint murmur rising from the parchment: epochs long vanished ask not to be flattered, but to have their scattered fragments reassembled into living breath.',
    },
    {
      author: 'Jacob Burckhardt (1860)',
      work: 'Die Cultur der Renaissance in Italien',
      excerpt: 'When the medieval veil of collective custom lifted, both the external state and the inward life of the scholar came to be treated as deliberate works of craft, calculation, and perspective.',
    },
    {
      author: 'Venerable Bede (731)',
      work: 'Historia Ecclesiastica Gentis Anglorum',
      excerpt: 'Human life on Earth resembles the swift flight of a lone sparrow through a warm hall in winter: entering by one door out of the dark storm, lingering a moment by the hearth, and vanishing straightway into the winter night again.',
    },
  ],
  english: [
    {
      author: 'Mary Shelley (1818)',
      work: 'Frankenstein; or, The Modern Prometheus',
      excerpt: 'It was on a dreary night of November that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet.',
    },
    {
      author: 'John Milton (1667)',
      work: 'Paradise Lost, Book II',
      excerpt: 'Before their eyes in sudden view appear the secrets of the hoary deep, a dark illimitable ocean without bound, without dimension, where length, breadth, and highth, and time and place are lost.',
    },
    {
      author: 'William Blake (1790)',
      work: 'The Marriage of Heaven and Hell',
      excerpt: 'If the doors of perception were cleansed every thing would appear to man as it is, Infinite. For man has closed himself up, till he sees all things thro’ narrow chinks of his cavern.',
    },
    {
      author: 'Jonathan Swift (1726)',
      work: 'Travels into Several Remote Nations (Voyage to Laputa)',
      excerpt: 'On the flying island of Laputa, the astronomers kept one eye turned inward and the other fixed toward the zenith, forever anxious lest some tail of a comet or secular drift of the Sun disturb their precarious equilibrium.',
    },
    {
      author: 'Edgar Allan Poe (1848)',
      work: 'Eureka: A Prose Poem',
      excerpt: 'So intimate is the reciprocity of adaptation throughout the stellar universe that we cannot displace a single grain of dust upon a distant world without altering, in some measure, the balance of every nebula in space.',
    },
    {
      author: 'Sir Thomas Browne (1658)',
      work: 'Hydriotaphia, Urne-Buriall',
      excerpt: 'Time, which antiquates antiquities and hath an art to make dust of all things, hath yet spared minor monuments—fragile vessels outlasting brass pyramids while the names of their builders are clean forgotten.',
    },
    {
      author: 'Robert Burton (1621)',
      work: 'The Anatomy of Melancholy',
      excerpt: 'Why do scholars sit poring night and day among dusty folios, astrolabes, and retorts? Because in a solitary study the mind ranges freely beyond Saturn, measuring worlds it shall never tread.',
    },
    {
      author: 'Margaret Cavendish (1666)',
      work: 'The Description of a New World, Called The Blazing-World',
      excerpt: 'Though a single frame of matter encloses all things, yet may there hang innumerable worlds joined pole to pole like links of a celestial chain, each lit by suns whose rays our glasses barely discern.',
    },
  ],
  languages: [
    {
      author: 'Jean-François Champollion (1822)',
      work: 'Lettre à M. Dacier (On the Rosetta Stone)',
      excerpt: 'It is a complex system, writing figurative, symbolic, and phonetic all at once, in the same text, the same phrase, I would almost say in the same word. Thus the silent inscriptions of antiquity yield their voices to patient comparison.',
    },
    {
      author: 'Wilhelm von Humboldt (1836)',
      work: 'On the Diversity of Human Language Construction',
      excerpt: 'Language is the formative organ of thought. Intellectual activity, entirely mental, entirely internal, and to some extent passing without trace, becomes through sound externalized in speech and perceptible to the senses.',
    },
    {
      author: 'Sir William Jones (1786)',
      work: 'Third Anniversary Discourse to the Asiatick Society',
      excerpt: 'Comparing the verbal roots and grammatical inflections of Sanskrit, Greek, and Latin reveals affinities far too regular to have arisen by accident—pointing back to some common ancestral tongue that may itself no longer survive.',
    },
    {
      author: 'Ferdinand de Saussure (1879)',
      work: 'Mémoire sur le système primitif des voyelles',
      excerpt: 'Even before a lost phoneme is attested on stone, its former presence can be deduced algebraically from the systematic alternations it left behind in every daughter vowel system.',
    },
    {
      author: 'Gottfried Wilhelm Leibniz (1677)',
      work: 'Dialogus de Connexione inter Res et Verba',
      excerpt: 'Although characters are chosen arbitrarily, their use and connection carry something non-arbitrary: a steady proportion between relations among signs and relations among the things signified.',
    },
    {
      author: 'Jacob Grimm (1822)',
      work: 'Deutsche Grammatik (Second Edition)',
      excerpt: 'Consonants do not drift at random across the centuries; they rotate in concerted cycles—voiceless stops yielding to aspirates, aspirates to voiced stops—like wheels geared to a single hidden axle.',
    },
    {
      author: 'John Wilkins (1668)',
      work: 'An Essay towards a Real Character, and a Philosophical Language',
      excerpt: 'If concepts themselves were arranged by genus and difference and assigned systematic marks, travelers of wholly different nations—or worlds—might read one another’s treatises without sharing a single spoken word.',
    },
  ],
  statistics: [
    {
      author: 'Pierre-Simon Laplace (1814)',
      work: 'A Philosophical Essay on Probabilities',
      excerpt: 'We may regard the present state of the universe as the effect of its past and the cause of its future. An intellect which at a certain moment would know all forces that set nature in motion would embrace in a single formula the movements of the greatest bodies and those of the lightest atom.',
    },
    {
      author: 'Thomas Bayes (1763)',
      work: 'An Essay towards solving a Problem in the Doctrine of Chances',
      excerpt: 'Given the number of times in which an unknown event has happened and failed: Required the chance that the probability of its happening in a single trial lies somewhere between any two degrees of probability that can be named.',
    },
    {
      author: 'Francis Galton (1889)',
      work: 'Natural Inheritance',
      excerpt: 'I know of scarcely anything so apt to impress the imagination as the wonderful form of cosmic order expressed by the Law of Frequency of Error. Whenever a large sample of chaotic elements are taken in hand and marshalled in order of magnitude, an unsuspected regularity emerges.',
    },
    {
      author: 'Bernhard Riemann (1859)',
      work: 'Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse',
      excerpt: 'One finds it very probable that all complex roots of the function ξ(t) are real—that is, that every non-trivial zero of ζ(s) lies upon the critical line where the real part equals one half; though after fleeting attempts I have set aside the strict proof for now.',
    },
    {
      author: 'Bernhard Riemann (1854)',
      work: 'Ueber die Hypothesen, welche der Geometrie zu Grunde liegen',
      excerpt: 'In a continuous manifold, the metric relations of space are not given a priori by flatness alone, but must be sought in the binding forces that act upon matter—allowing curvature to vary from place to place.',
    },
    {
      author: 'Leonhard Euler (1748)',
      work: 'Introductio in Analysin Infinitorum',
      excerpt: 'When the sum of the reciprocals of all natural powers n⁻ˢ is transformed into an infinite product taken solely over the prime numbers, the irregular distribution of primes is bound directly to continuous analysis.',
    },
    {
      author: 'Carl Friedrich Gauss (1809)',
      work: 'Theoria Motus Corporum Coelestium',
      excerpt: 'From a handful of imperfect telescopic sightings of a newly glimpsed body, the method of least squares extracts the single Keplerian orbit in which discordant errors of observation neutralize one another most plausibly.',
    },
    {
      author: 'Jakob Bernoulli (1713)',
      work: 'Ars Conjectandi, Part IV',
      excerpt: 'Even the simplest observer learns that the more observations are gathered, the less danger remains of straying from the true ratio—until by multiplying trials sufficiently we approach moral certainty.',
    },
    {
      author: 'Abraham de Moivre (1733)',
      work: 'Approximatio ad Summam Terminorum Binomii',
      excerpt: 'As the exponent of repeated independent trials grows very large, the jagged steps of binomial terms smooth out around their mean according to the exponential of the negative squared deviation.',
    },
    {
      author: 'Siméon Denis Poisson (1837)',
      work: 'Recherches sur la probabilité des jugements',
      excerpt: 'When an event has an exceedingly small chance at each separate instant, yet trials are repeated a vast number of times, the count of rare arrivals follows its own distinct exponential law.',
    },
    {
      author: 'Adolphe Quetelet (1835)',
      work: 'Sur l’homme et le développement de ses facultés',
      excerpt: 'What appears capricious and unpredictable in the single individual becomes remarkably steady in the aggregate, clustering year after year around average quantities as though governed by physical law.',
    },
    {
      author: 'Georg Cantor (1883)',
      work: 'Grundlagen einer allgemeinen Mannigfaltigkeitslehre',
      excerpt: 'The infinite is not merely an indefinite growing beyond bounds, but admits determinate transfinite cardinalities whose arithmetic is rigorous—and the very essence of mathematics lies in its freedom.',
    },
    {
      author: 'Richard Dedekind (1888)',
      work: 'Was sind und was sollen die Zahlen?',
      excerpt: 'Numbers are free creations of the human mind; they serve as a sharper instrument for apprehending the diversity of things, and a set is infinite precisely when it maps bijectively onto a proper part of itself.',
    },
    {
      author: 'Henri Poincaré (1890)',
      work: 'Sur le problème des trois corps et les équations de la dynamique',
      excerpt: 'Even under completely deterministic equations of celestial motion, homoclinic intersections weave an intricate trellis in phase space such that minute differences in initial state diverge beyond calculation.',
    },
    {
      author: 'Augusta Ada King, Countess of Lovelace (1843)',
      work: 'Notes on Sketch of the Analytical Engine',
      excerpt: 'The Analytical Engine weaves algebraic patterns just as the Jacquard loom weaves flowers and leaves; its province extends beyond mere arithmetic to any symbolic relation whose mutual laws can be expressed.',
    },
    {
      author: 'Sofía Kovalevskaya (1889)',
      work: 'Sur le problème de la rotation d’un corps solide autour d’un point fixe',
      excerpt: 'When symmetry seems lost in the differential equations of a spinning asymmetrical body, extending time into the complex plane reveals movable poles whose Laurent series unlock a hidden fourth algebraic integral.',
    },
  ],
  civil: [
    {
      author: 'Galileo Galilei (1638)',
      work: 'Dialogues Concerning Two New Sciences',
      excerpt: 'You can plainly see the impossibility of increasing the size of structures to vast dimensions either in art or in nature; likewise the impossibility of building ships, palaces, or temples of enormous size in such a way that their oars, yards, beams, and iron bolts hold together.',
    },
    {
      author: 'Vitruvius (trans. Joseph Gwilt, 1826)',
      work: 'De Architectura, Book I',
      excerpt: 'All buildings must be executed in such a manner as to take account of durability, convenience, and beauty. Durability will be assured when foundations are carried down to solid ground and materials are wisely selected without parsimony.',
    },
    {
      author: 'Sextus Julius Frontinus (c. 97)',
      work: 'De Aquaeductu Urbis Romae',
      excerpt: 'To maintain the steady flow of nine aqueducts across valleys and tunnels requires unceasing inspection of gradients, settling basins, and bronze gauges—useful infrastructure outshining idle monuments.',
    },
    {
      author: 'Leonardo da Vinci (c. 1508)',
      work: 'Codex Leicester (On the Nature of Water)',
      excerpt: 'Observe the motion of the surface of water, how it resembles curl upon curl of hair: one part follows the principal current while another turns back upon itself in sustained spiral eddies.',
    },
    {
      author: 'Daniel Bernoulli (1738)',
      work: 'Hydrodynamica',
      excerpt: 'Wherever an incompressible fluid accelerates through a constricted conduit, the lateral pressure it exerts against the pipe walls diminishes in exact proportion to the gain in vis viva.',
    },
    {
      author: 'Leonhard Euler (1757)',
      work: 'Sur la force des colonnes',
      excerpt: 'A slender elastic column loaded axially remains straight up to a critical threshold inverse to the square of its length, beyond which the slightest perturbation bends it into a sinusoidal curve.',
    },
    {
      author: 'Charles-Augustin de Coulomb (1773)',
      work: 'Essai sur une application des règles de maximis et minimis',
      excerpt: 'Retaining walls, masonry vaults, and earthworks fail along determinate slip planes where shear overcomes both internal cohesion and friction proportional to normal pressure.',
    },
    {
      author: 'Claude-Louis Navier (1822)',
      work: 'Mémoire sur les lois du mouvement des fluides',
      excerpt: 'Adding internal viscous resistance between neighboring layers of a moving fluid yields a single set of partial differential equations governing both tranquil laminar flow and incipient eddying.',
    },
    {
      author: 'John Smeaton (1791)',
      work: 'A Narrative of the Building of the Eddystone Lighthouse',
      excerpt: 'On a wave-swept reef, courses of granite cut with dovetailed joints and set in hydraulic lime interlock into a single curved trunk modeled on the bole of an oak tree.',
    },
    {
      author: 'John Augustus Roebling (1869)',
      work: 'Long and Short Span Railway Bridges',
      excerpt: 'When parallel wire cables are spun high across a river gorge and stiffened by diagonal stays and trusses, tension and triangulation achieve clear spans unreachable by solid masonry arches.',
    },
    {
      author: 'Alexander von Humboldt (1845)',
      work: 'Kosmos — Entwurf einer physischen Weltbeschreibung',
      excerpt: 'In contemplating nature at large, no phenomenon stands isolated: winds, ocean currents, magnetic declinations, and living habitats form one interconnected web of reciprocal forces.',
    },
    {
      author: 'George Perkins Marsh (1864)',
      work: 'Man and Nature; or, Physical Geography as Modified by Human Action',
      excerpt: 'Clearing a mountain watershed alters springs, siltation, and microclimate miles downstream; human engineering reshapes the terrestrial household on a geological scale and bears responsibility for its balance.',
    },
    {
      author: 'Gustave Eiffel (1887)',
      work: 'Lettre sur la Tour de trois cents mètres',
      excerpt: 'Why should curves traced strictly to resist wind shear not possess their own severe beauty? When iron latticework aligns directly with lines of force, structure and form become indistinguishable.',
    },
  ],
  psychology: [
    {
      author: 'William James (1890)',
      work: 'The Principles of Psychology',
      excerpt: 'Consciousness, then, does not appear to itself chopped up in bits. A "river" or a "stream" are the metaphors by which it is most naturally described. In talking of it hereafter, let us call it the stream of thought, of consciousness, or of subjective life.',
    },
    {
      author: 'Hermann von Helmholtz (1867)',
      work: 'Treatise on Physiological Optics',
      excerpt: 'Our sensations are simply signs of external objects, and not copies of them. A sign need have no kind of similarity with what it signifies; the only requirement is that the same object acting under the same conditions produce the same sign.',
    },
    {
      author: 'Gustav Theodor Fechner (1860)',
      work: 'Elemente der Psychophysik',
      excerpt: 'While an external physical stimulus grows in geometric progression, the intensity of inward sensation rises only in arithmetic steps—binding outer energy to inner awareness by a logarithmic law.',
    },
    {
      author: 'Ernst Heinrich Weber (1834)',
      work: 'De Pulsu, Resorptione, Auditu et Tactu',
      excerpt: 'In comparing two weights or two tones, we perceive not the absolute difference between them, but the ratio that the increment bears to the magnitude already present.',
    },
    {
      author: 'Wilhelm Wundt (1874)',
      work: 'Grundzüge der physiologischen Psychologie',
      excerpt: 'By timing the fraction of a second between the flash of an instrument and the press of a telegraph key, mental apperception itself submits to chronometric measurement.',
    },
    {
      author: 'Hermann Ebbinghaus (1885)',
      work: 'Über das Gedächtnis',
      excerpt: 'Forgotten syllables leave behind an invisible trace in the nervous system, measurable by the exact saving of repetitions required to relearn them days or months afterward.',
    },
    {
      author: 'Santiago Ramón y Cajal (1894)',
      work: 'Croonian Lecture on the Fine Structure of the Nervous System',
      excerpt: 'Nerve cells are not fused into a continuous syncytial net, but stand as distinct arborized units touching across minute clefts, directing currents from dendrites to axonal terminals.',
    },
    {
      author: 'Philippe Pinel (1801)',
      work: 'Traité médico-philosophique sur l’aliénation mentale',
      excerpt: 'Those whom the world calls alienated have rarely lost all reason; strike off the iron chains of the asylum and converse with them patiently, and lucid intervals emerge from the storm.',
    },
    {
      author: 'Pierre Janet (1889)',
      work: 'L’Automatisme psychologique',
      excerpt: 'Beneath the narrow beam of waking attention, whole constellations of memory and habit continue to calculate, write, and answer signals without the conscious self knowing their source.',
    },
    {
      author: 'Franz Brentano (1874)',
      work: 'Psychologie vom empirischen Standpunkte',
      excerpt: 'Every mental phenomenon is distinguished by intentionality—its directedness toward an object within itself: in presentation something is presented, in judgment something is affirmed or denied.',
    },
    {
      author: 'Thomas Willis (1664)',
      work: 'Cerebri Anatome',
      excerpt: 'Within the convoluted vaults and arterial ring at the base of the brain, subtle animal spirits are distilled and distributed along the nerves like light reflected through chambered lenses.',
    },
    {
      author: 'Johannes Peter Müller (1838)',
      work: 'Handbuch der Physiologie des Menschen',
      excerpt: 'Whether the optic nerve is stirred by starlight, mechanical pressure, or galvanic current, it answers solely with sensations of light; each sensory pathway speaks its own native modality.',
    },
    {
      author: 'Franciscus Cornelis Donders (1868)',
      work: 'Over de snelheid van psychische processen',
      excerpt: 'Subtracting the simple reaction time from the time needed to discriminate between two signals isolates the pure duration required by the mind to make a single choice.',
    },
    {
      author: 'Emil Kraepelin (1883)',
      work: 'Compendium der Psychiatrie',
      excerpt: 'Only by following the long-term course and outcome of mental disturbances across years—rather than cataloging isolated moments of delirium—do true clinical natural kinds come into focus.',
    },
    {
      author: 'Hippocrates of Kos (c. 400 BCE)',
      work: 'De Morbo Sacro (On the Sacred Disease)',
      excerpt: 'From the brain, and from the brain alone, arise our pleasures, joys, laughter, and jests, as well as our sorrows, pains, griefs, and tears; through it we think, see, hear, and judge.',
    },
    {
      author: 'Julien Offray de La Mettrie (1747)',
      work: 'L’Homme Machine',
      excerpt: 'The human body is a timepiece wound by its own vital springs; if the balance wheel of the brain is quickened or slowed by a grain of fever, the whole dial of thought shifts pace.',
    },
    {
      author: 'Alexander Bain (1855)',
      work: 'The Senses and the Intellect',
      excerpt: 'Memory and habit depend upon shifting the relative strengths of junctions where nervous currents divide—anticipating in living tissue a calculus of weighted connections.',
    },
  ],
  sds: [
    {
      author: 'Marquis de Condorcet (1785)',
      work: 'Essay on the Application of Analysis to Majority Decisions',
      excerpt: 'One may observe that the majority preference among three alternatives can form a cycle, wherein A is preferred to B, B to C, and C to A; thus collective judgment obeys laws stranger than individual reason.',
    },
    {
      author: 'Adam Smith (1759)',
      work: 'The Theory of Moral Sentiments',
      excerpt: 'How selfish soever man may be supposed, there are evidently some principles in his nature, which interest him in the fortune of others, and render their happiness necessary to him, though he derives nothing from it except the pleasure of seeing it.',
    },
    {
      author: 'Daniel Bernoulli (1738)',
      work: 'Specimen Theoriae Novae de Mensura Sortis',
      excerpt: 'The moral value of a small gain in wealth is inversely proportional to the fortune one already holds; rational choice weighs expected utility rather than raw mathematical expectation.',
    },
    {
      author: 'Charles-Louis de Secondat, Baron de Montesquieu (1748)',
      work: 'De l’esprit des lois',
      excerpt: 'Laws are the necessary relations arising from the nature of things; to prevent the abuse of authority, institutional design must arrange matters so that power checks power.',
    },
    {
      author: 'Antoine Augustin Cournot (1838)',
      work: 'Recherches sur les principes mathématiques de la théorie des richesses',
      excerpt: 'When two independent producers supply the same market, each adjusts output to the anticipated response of the other until both settle at a determinate equilibrium neither wishes unilaterally to leave.',
    },
    {
      author: 'Francis Ysidro Edgeworth (1881)',
      work: 'Mathematical Psychics',
      excerpt: 'Between two isolated bargainers lies a contract curve of allocations where neither can be made better off without diminishing the satisfaction of the other; as traders multiply, indeterminacy narrows.',
    },
    {
      author: 'William Stanley Jevons (1871)',
      work: 'The Theory of Political Economy',
      excerpt: 'Value depends entirely upon final degree of utility: not the total usefulness of water or iron in the abstract, but the marginal increment added or lost at the boundary of choice.',
    },
    {
      author: 'John Stuart Mill (1843)',
      work: 'A System of Logic, Ratiocinative and Inductive',
      excerpt: 'Where controlled experiment is impracticable in human affairs, the joint methods of agreement, difference, and concomitant variations must untangle compound social causes.',
    },
    {
      author: 'Émile Durkheim (1895)',
      work: 'Les Règles de la méthode sociologique',
      excerpt: 'Whenever individuals combine into a society, shared norms, languages, and obligations crystallize that exist outside any single consciousness and must be studied as objective social facts.',
    },
    {
      author: 'Vilfredo Pareto (1896)',
      work: 'Cours d’économie politique',
      excerpt: 'Across diverse eras and nations, distributions of resources and influence rarely follow a symmetric bell curve, exhibiting instead a persistent power-law tail stretching across scales.',
    },
    {
      author: 'Jean-Jacques Rousseau (1762)',
      work: 'Du contrat social',
      excerpt: 'Suppose a band of hunters must encircle a stag together while a hare darts past within reach of one: collective coordination falters the instant short-sighted certainty tempts defection.',
    },
  ],
  architecture: [
    {
      author: 'Leon Battista Alberti (1452)',
      work: 'De Re Aedificatoria',
      excerpt: 'Beauty is a form of sympathy and consonance of the parts within a body, according to definite number, outline, and position, as dictated by concinnitas, the absolute and fundamental rule in Nature.',
    },
    {
      author: 'John Ruskin (1849)',
      work: 'The Seven Lamps of Architecture',
      excerpt: 'When we build, let us think that we build for ever. Let it not be for present delight, nor for present use alone; let it be such work as our descendants will thank us for, and let us think, as we lay stone on stone, that a time is to come when those stones will be held sacred.',
    },
    {
      author: 'Étienne-Louis Boullée (c. 1793)',
      work: 'Architecture, essai sur l’art (Cenotaph for Newton)',
      excerpt: 'Imagine a vast hollow sphere pierced by slender apertures through which exterior daylight pricks out the exact constellations—immersing the visitor inside the geometry of the heavens.',
    },
    {
      author: 'Andrea Palladio (1570)',
      work: 'I Quattro Libri dell’Architettura',
      excerpt: 'Just as musical intervals of the diapason, diapente, and diatessaron delight the ear by simple integer ratios, so rooms proportioned in length, breadth, and height bring quiet harmony to the eye.',
    },
    {
      author: 'Eugène Viollet-le-Duc (1863)',
      work: 'Entretiens sur l’architecture',
      excerpt: 'Every architectural member should declare honestly the load it carries and the material from which it is wrought—iron ribs and masonry vaults working together without disguise.',
    },
    {
      author: 'Gottfried Semper (1851)',
      work: 'Die vier Elemente der Baukunst',
      excerpt: 'Around the central hearth gather mounded foundation, timber roof-frame, and woven enclosure: even stone walls retain in their polychrome ornament the memory of knotted textiles.',
    },
    {
      author: 'Rafael Guastavino (1893)',
      work: 'Essay on the Theory and History of Cohesive Construction',
      excerpt: 'Thin terracotta tiles laid flat in overlapping herringbone courses with quick-setting mortar bind into a monolithic shell—light, fireproof, and self-supporting across wide halls.',
    },
  ],
  dietrich: [
    {
      author: 'Francis Bacon (1627)',
      work: 'New Atlantis — Salomon’s House',
      excerpt: 'The End of our Foundation is the knowledge of Causes, and secret motions of things; and the enlarging of the bounds of Human Empire, to the effecting of all things possible. We have also sound-houses, perspective-houses, and engines of swift motion.',
    },
    {
      author: 'Paracelsus (1569)',
      work: 'Archidoxis of Alchemy',
      excerpt: 'Nature brings nothing to light that is at once completed in itself; rather, man must bring it to perfection. This perfection is called Alchemy: separating the pure quintessence from the coarse husk of matter.',
    },
    {
      author: 'Helena Blavatsky (1888)',
      work: 'The Secret Doctrine',
      excerpt: 'An Omnipresent, Eternal, Boundless, and Immutable Principle on which all speculation is impossible, since it transcends the power of human conception and could only be dwarfed by any human expression or similitude.',
    },
    {
      author: 'Christiaan Huygens (1698)',
      work: 'Cosmotheoros (Conjectures Concerning the Planetary Worlds)',
      excerpt: 'Who that beholds the vast globes of Jupiter and Saturn, attended by their retinues of moons, can persuade himself that all those worlds were hung in space merely to twinkle faintly for Earth?',
    },
    {
      author: 'Giordano Bruno (1584)',
      work: 'De l’infinito, universo et mondi',
      excerpt: 'There is no outer crystal rim to the cosmos, nor any privileged center: innumerable suns burn across boundless ether, and around them circle earths inhabited according to their own natures.',
    },
    {
      author: 'Johannes Kepler (1619)',
      work: 'Harmonices Mundi, Book V',
      excerpt: 'Comparing the extreme angular velocities of the planets at perihelion and aphelion reveals a silent polyphony—Saturn, Jupiter, and Mars tracing intervals perceptible not to the ear, but to intellect.',
    },
    {
      author: 'Athanasius Kircher (1665)',
      work: 'Mundus Subterraneus',
      excerpt: 'Deep beneath mountain chains run branching galleries of fire and water, linked like alchemical retorts and siphons in a single planetary laboratory that never ceases distilling.',
    },
    {
      author: 'Robert Fludd (1617)',
      work: 'Utriusque Cosmi Maioris Scilicet et Minoris Metaphysica',
      excerpt: 'Stretch a single celestial monochord from the dense earth up through the spheres of water, air, and empyrean light, and every octave divides matter and spirit in harmonic proportion.',
    },
    {
      author: 'Isaac Newton (1704)',
      work: 'Opticks, Book III, Query 31',
      excerpt: 'Have not the small Particles of Bodies certain Powers, Virtues, or Forces, by which they act at a distance—producing not only the attractions of gravity and magnetism, but all chymical operations?',
    },
    {
      author: 'Robert Boyle (1661)',
      work: 'The Sceptical Chymist',
      excerpt: 'Let us not take the three principles of salt, sulphur, and mercury upon trust from smoky furnaces, until balance and air-pump resolve mixed bodies into truly simple corpuscles.',
    },
    {
      author: 'Antoine-Laurent de Lavoisier (1789)',
      work: 'Traité élémentaire de chimie',
      excerpt: 'In every artificial or natural transmutation nothing is created and nothing lost: an exact equation always subsists between the weights of the elements before and after the reaction.',
    },
    {
      author: 'Dmitri Ivanovich Mendeleev (1869)',
      work: 'On the Correlation of the Properties and Atomic Weights of the Elements',
      excerpt: 'Arranged in order of increasing atomic weight, the elements display an unmistakable periodicity of chemical character—leaving vacant cells whose undiscovered occupants can be predicted beforehand.',
    },
    {
      author: 'Bernard le Bovier de Fontenelle (1686)',
      work: 'Entretiens sur la pluralité des mondes',
      excerpt: 'All philosophy rests on two things only—curious minds and nearsighted eyes: we wish to know more than we see, and behind the painted curtain of the night sky turn pulleys and counterweights.',
    },
    {
      author: 'Camille Flammarion (1862)',
      work: 'La Pluralité des mondes habités',
      excerpt: 'Across the gulfs separating star from star, light and electromagnetic undulations travel as patient messengers, carrying the history of worlds long after their oceans have cooled.',
    },
    {
      author: 'Lucius Annaeus Seneca (c. 65)',
      work: 'Naturales Quaestiones, Book VII',
      excerpt: 'A day will come when things now hidden will be brought forth by the long diligence of centuries, and our descendants will marvel that truths so plain escaped us.',
    },
    {
      author: 'Galileo Galilei (1610)',
      work: 'Sidereus Nuncius (The Starry Messenger)',
      excerpt: 'Directing the perspicillum toward Jupiter on the seventh of January, I perceived three little stars beside him aligned parallel to the ecliptic, shifting night by night in unmistakable orbits.',
    },
    {
      author: 'Nicolaus Copernicus (1543)',
      work: 'De Revolutionibus Orbium Coelestium',
      excerpt: 'Seated as upon a royal throne at the center of the temple, the Sun governs the family of planets wheeling around it, each completing its circuit in a period proportioned to its distance.',
    },
    {
      author: 'Emanuel Swedenborg (1734)',
      work: 'Principia Rerum Naturalium',
      excerpt: 'From a first mathematical point of pure motion arise spiral vortices, magnetic filaments, and planetary shells—each smaller tourbillon mirroring the geometry of the starry heaven.',
    },
    {
      author: 'Jakob Böhme (1612)',
      work: 'Aurora, oder Morgenröte im Aufgang',
      excerpt: 'Without contrast and resistance nothing could become manifest to itself; light knows its own clarity only by kindling through dark astringency and rotary fire.',
    },
    {
      author: 'Heinrich Cornelius Agrippa (1531)',
      work: 'De Occulta Philosophia Libri Tres',
      excerpt: 'Threefold is the fabric of the world—elemental, celestial, and intellectual—and every inferior figure resonates like a sympathetic string when its superior number is sounded.',
    },
    {
      author: 'Giovanni Pico della Mirandola (1486)',
      work: 'Oratio de Hominis Dignitate',
      excerpt: 'Assigned no fixed seat at the margin or center, the human inquirer was placed midmost in the world to survey whatever it contains and fashion a nature by free inquiry.',
    },
    {
      author: 'Plotinus (c. 270)',
      work: 'The Enneads, Tractate V.8 (On Intelligible Beauty)',
      excerpt: 'In the intelligible sphere each part is transparent to every other: light meets light, and every star holds within itself the reflection of the entire firmament.',
    },
    {
      author: 'Pliny the Elder (c. 77)',
      work: 'Naturalis Historia, Book II',
      excerpt: 'Even amidst tempests and eclipses, nature rewards those who prefer measuring the shadow of the gnomon to trembling before portents.',
    },
    {
      author: 'Marsilio Ficino (1489)',
      work: 'De Vita Libri Tres',
      excerpt: 'Whoever tempers brass instruments, musical proportions, and nocturnal study must guard the subtle spirit of the scholar lest solitary contemplation consume its own lamp.',
    },
    {
      author: 'Johannes Trithemius (1499)',
      work: 'Steganographia',
      excerpt: 'Beneath an ordinary epistle of numbers or planetary hours may lie a second message wholly invisible to the uninitiated reader, unlocked only by the proper key of transposition.',
    },
  ],
  engineering: [
    {
      author: 'Michael Faraday (1839)',
      work: 'Experimental Researches in Electricity',
      excerpt: 'Nothing is too wonderful to be true, if it be consistent with the laws of nature; and in such things as these, experiment is the best test of such consistency. Lines of magnetic force permeate the seemingly empty space around every conductor.',
    },
    {
      author: 'Sadi Carnot (1824)',
      work: 'Reflections on the Motive Power of Fire',
      excerpt: 'Wherever there exists a difference of temperature, motive power can be produced. The production of motive power is then due in steam-engines not to an actual consumption of caloric, but to its transportation from a warm body to a cold body.',
    },
    {
      author: 'Charles Babbage (1832)',
      work: 'On the Economy of Machinery and Manufactures',
      excerpt: 'The whole of arithmetic now appeared within the grasp of mechanism. A table of logarithms or planetary positions might be computed and stereotyped directly by brass wheels, free from human fatigue or transcription error.',
    },
    {
      author: 'James Clerk Maxwell (1873)',
      work: 'A Treatise on Electricity and Magnetism',
      excerpt: 'The velocity of transverse electromagnetic disturbances calculated purely from electrical and magnetic measurements agrees so closely with the speed of light that light itself must be an electromagnetic wave.',
    },
    {
      author: 'James Clerk Maxwell (1871)',
      work: 'Theory of Heat (Limitation of the Second Law)',
      excerpt: 'Conceive a minute being stationed at a frictionless shutter between two vessels of gas, admitting swift molecules to one side and slow ones to the other—sorting thermal chaos by sheer information.',
    },
    {
      author: 'Rudolf Clausius (1865)',
      work: 'Über verschiedene für die Anwendung bequeme Formen der Hauptgleichungen',
      excerpt: 'Two fundamental principles govern the cosmos in concise form: the total energy of the universe remains constant, while its total entropy strives continually toward a maximum.',
    },
    {
      author: 'Ludwig Boltzmann (1877)',
      work: 'Über die Beziehung zwischen dem zweiten Hauptsatze und der Wahrscheinlichkeitsrechnung',
      excerpt: 'Irreversible thermal equilibration is no mysterious decree, but the passage of countless molecules from improbable ordered arrangements toward overwhelmingly more numerous macrostates.',
    },
    {
      author: 'Heinrich Rudolf Hertz (1888)',
      work: 'Über Strahlen elektrischer Kraft',
      excerpt: 'Sparks leaping across a brass oscillator launch invisible waves across the dark lecture hall—reflecting from zinc mirrors, refracting through pitch prisms, and forming standing nodes along the walls.',
    },
    {
      author: 'Nikola Tesla (1892)',
      work: 'Experiments with Alternate Currents of High Potential and High Frequency',
      excerpt: 'At rapid oscillations, evacuated glass bulbs held free in the hand burst into cool luminescence without a single connecting wire, fed solely by the alternating electrostatic field filling the room.',
    },
    {
      author: 'Jean-Baptiste Joseph Fourier (1822)',
      work: 'Théorie analytique de la chaleur',
      excerpt: 'Any arbitrary temperature profile or periodic signal, however jagged in outline, resolves into an infinite sum of simple harmonic sines and cosines.',
    },
    {
      author: 'Joseph-Louis Lagrange (1788)',
      work: 'Mécanique analytique',
      excerpt: 'No diagrams will be found in this treatise: all problems of statics and dynamics are reduced to general algebraic formulas whose variational unfolding yields every equation of motion.',
    },
    {
      author: 'Josiah Willard Gibbs (1876)',
      work: 'On the Equilibrium of Heterogeneous Substances',
      excerpt: 'Where solid, liquid, and vapor phases meet across a boundary, equilibrium requires equality not only of temperature and pressure, but of the chemical potential of every constituent.',
    },
    {
      author: 'William Thomson, Lord Kelvin (1852)',
      work: 'On a Universal Tendency in Nature to the Dissipation of Mechanical Energy',
      excerpt: 'Though mechanical energy is never destroyed, friction and conduction continually degrade directed motion into uniform warmth unavailable to drive any engine without a colder sink.',
    },
    {
      author: 'Otto von Guericke (1672)',
      work: 'Experimenta Nova (ut vocantur) Magdeburgica de Vacuo Spatio',
      excerpt: 'Once the air is pumped out from between two fitted copper hemispheres, sixteen horses pulling in opposite teams cannot wrench apart a seal held solely by the weight of the surrounding atmosphere.',
    },
    {
      author: 'Hero of Alexandria (c. 60)',
      work: 'Pneumatica',
      excerpt: 'By combining heated cauldrons, siphons, and balanced vessels, invisible steam and compressed air turn spheres upon trunnions and open temple doors silently before the observer.',
    },
    {
      author: 'Archimedes of Syracuse (c. 240 BCE)',
      work: 'Arenarius (The Sand Reckoner)',
      excerpt: 'Even if the entire sphere of the fixed stars were packed solid with fine grains of sand, a systematic notation of myriad-myriads of higher orders names a number far exceeding their count.',
    },
  ],
};

export function makeProjectionScreenTexture(entry, deptLabel, theme = 'amber') {
  const W = 640, H = 480;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Luminous magic-lantern / archival CRT glass plate look
  const bg = theme === 'cyan' ? '#0e1d26' : '#1b140c';
  const glow = theme === 'cyan' ? '#8ce8ff' : '#ffd98a';
  const dim = theme === 'cyan' ? '#4fa2bd' : '#b88f4c';

  const rad = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.62);
  rad.addColorStop(0, theme === 'cyan' ? '#173445' : '#2f2213');
  rad.addColorStop(1, bg);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, W, H);

  // Subtle glass-plate scanlines / grain
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);

  // Border rule & corner ticks
  ctx.strokeStyle = dim;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  // Department & archive header
  const innerW = W - 76;
  const sans = '"Helvetica Neue", Arial, sans-serif';
  const serif = 'Georgia, serif';
  ctx.fillStyle = dim;
  drawFittedLine(ctx, `ARCHIVE PROJECTION · ${deptLabel.toUpperCase()}`, 38, 50, innerW, 'bold', 14, sans, 'left', 10);

  ctx.fillStyle = glow;
  const workNextY = drawFittedParagraph(ctx, entry.work, 38, 84, innerW, 118, 'bold', 24, serif, 1.24, 'left', 16);

  const authorY = workNextY + 4;
  ctx.fillStyle = dim;
  drawFittedLine(ctx, entry.author, 38, authorY, innerW, 'italic', 18, serif, 'left', 13);

  const ruleY = authorY + 14;
  ctx.fillStyle = dim;
  ctx.fillRect(38, ruleY, innerW, 1.5);

  // Main readable public-domain excerpt (auto-fitted vertically & horizontally within glass frame)
  ctx.fillStyle = theme === 'cyan' ? '#d8f4ff' : '#f7e6bf';
  drawFittedParagraph(ctx, `“${entry.excerpt}”`, 38, ruleY + 38, innerW, H - 36, '', 22, serif, 1.46, 'left', 14);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =========================================================================
// 4. "MAKING MATH" COURSE ADVERTISEMENT (wall posters + sheets scattered on floors)
// =========================================================================
export function makeMakingMathFlyerTexture(variant = 0) {
  const W = 512, H = 680;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const rand = seededRand(8838 + variant * 31);
  const dark = variant === 1;

  const paper = dark ? '#14161f' : '#f3efe3';
  const ink = dark ? '#ece6d4' : '#16171c';
  const accent = dark ? '#e8b654' : '#a51c24';
  const sub = dark ? '#8fc7ff' : '#1f4f86';

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  // Photocopier toner speckle + slight uneven exposure band
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = dark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.045)';
    ctx.fillRect(rand() * W, rand() * H, 1 + rand() * 2, 1 + rand() * 2);
  }
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.035)';
  ctx.fillRect(0, H * (0.2 + rand() * 0.5), W, 22);

  // Faint background plot of |ζ(½+it)| zeros as a graphic motif
  ctx.save();
  ctx.globalAlpha = dark ? 0.22 : 0.12;
  ctx.strokeStyle = sub;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 480; i++) {
    const t = i / 480 * 40;
    const y = 470 - Math.abs(Math.cos(t * 0.92) * Math.sin(t * 0.37 + 0.6)) * 120;
    const x = 16 + i;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  const pad = 38;
  const maxW = W - pad * 2;
  const sans = '"Helvetica Neue", Arial, sans-serif';
  const serif = 'Georgia, "Times New Roman", serif';
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 40, maxW, 9);

  ctx.fillStyle = sub;
  drawFittedLine(ctx, 'DIETRICH COLLEGE · DEPT. OF SOCIAL & DECISION SCIENCES', pad, 74, maxW, 'bold', 14, sans, 'left', 10);

  // Keep MAKING / MATH clear of the large right-aligned ζ glyph
  ctx.fillStyle = ink;
  drawFittedLine(ctx, 'MAKING', pad, 154, maxW - 108, '900', 74, sans, 'left', 48);
  drawFittedLine(ctx, 'MATH', pad, 226, maxW - 108, '900', 74, sans, 'left', 48);

  ctx.fillStyle = accent;
  drawFittedLine(ctx, 'THE COGNITIVE SCIENCE', pad, 270, maxW, 'bold', 24, sans, 'left', 16);
  drawFittedLine(ctx, 'OF MATHEMATICS', pad, 300, maxW, 'bold', 24, sans, 'left', 16);

  ctx.fillStyle = ink;
  drawFittedLine(ctx, 'what do the Riemannians want?', pad, 360, maxW, 'italic', 29, serif, 'left', 18);

  // Big ζ glyph at right
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.9;
  ctx.font = 'italic bold 144px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('ζ', W - pad, 234);
  ctx.globalAlpha = 1;

  // Course details block
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 398, maxW, 3);
  ctx.fillStyle = ink;
  drawFittedLine(ctx, '88-383 / 88-783', pad, 450, maxW, 'bold', 38, sans, 'left', 22);
  drawFittedLine(ctx, 'Taught by Dr. Amritpal Singh', pad, 496, maxW, '', 26, sans, 'left', 16);
  drawFittedLine(ctx, 'MW 11:00 – 12:20', pad, 542, maxW, 'bold', 30, sans, 'left', 18);
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 570, maxW, 3);
  ctx.fillStyle = sub;
  drawFittedLine(ctx, 'Number sense · proof · intuition · alien signal structure', pad, 604, maxW, '', 17, sans, 'left', 11);
  drawFittedLine(ctx, 'Undergraduate & graduate sections · open to all majors', pad, 632, maxW, '', 17, sans, 'left', 11);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// =========================================================================
// 3. STANDING CORRIDOR A-FRAME / EASEL SIGN FOR CMU LEAN CLUB
// =========================================================================
export function makeLeanClubSignTexture(variant = 0) {
  const W = 512, H = 640;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Deep matte slate chalkboard / enamel sign background
  ctx.fillStyle = variant === 0 ? '#151c28' : '#1b2220';
  ctx.fillRect(0, 0, W, H);
  // Subtle chalk/enamel scuffing
  const rand = seededRand(4040 + variant * 137);
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(rand() * W, rand() * H, 4 + rand() * 24, 2 + rand() * 8);
  }

  // Crisp double brass/sky border
  ctx.strokeStyle = '#6bb8ff';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, W - 36, H - 36);
  ctx.strokeStyle = 'rgba(224,186,104,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  // Header badge
  const innerW = W - 84;
  const sans = '"Helvetica Neue", Arial, sans-serif';
  const mono = '"SF Mono", Menlo, Consolas, monospace';
  ctx.fillStyle = '#e0ba68';
  drawFittedLine(ctx, 'CARNEGIE MELLON UNIVERSITY · BAKER HALL', W / 2, 68, innerW, 'bold', 15.5, sans, 'center', 10);

  ctx.fillStyle = '#ffffff';
  drawFittedLine(ctx, 'CMU LEAN CLUB', W / 2, 126, innerW, '900', 48, sans, 'center', 28);

  ctx.fillStyle = '#6bb8ff';
  ctx.fillRect(42, 145, W - 84, 4);

  ctx.fillStyle = '#c8e4ff';
  drawFittedLine(
    ctx,
    variant === 0 ? 'LEAN 4 FORMALIZATION & PROOF NIGHT' : 'HOSKINSON CENTER · TACTIC WORKSHOP',
    W / 2,
    184,
    innerW,
    'bold',
    20,
    sans,
    'center',
    12
  );

  // Authentic Lean 4 code snippet block (auto-fitted to box width)
  const boxX = 38, boxW = W - 76;
  const codePadX = 50, codeMaxW = W - 100;
  ctx.fillStyle = 'rgba(8, 12, 20, 0.74)';
  ctx.fillRect(boxX, 210, boxW, 224);
  ctx.strokeStyle = 'rgba(107, 184, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(boxX, 210, boxW, 224);

  const lines = variant === 0
    ? [
        ['import ', '#82aaff', 'Mathlib.NumberTheory.LSeries.RiemannZeta', '#dce7f5'],
        ['', '#fff', '', '#fff'],
        ['theorem ', '#c792ea', 'critical_strip_signal (s : ℂ) :', '#dce7f5'],
        ['  ', '#fff', 'riemannZeta s = 0 → s.re = 1/2 := by', '#addb67'],
        ['  ', '#fff', '-- TODO: finish before evacuation', '#7f8fa6'],
        ['  ', '#fff', 'sorry', '#ff6b6b'],
      ]
    : [
        ['import ', '#82aaff', 'Mathlib.Topology.Basic', '#dce7f5'],
        ['', '#fff', '', '#fff'],
        ['theorem ', '#c792ea', 'baker_porter_connected :', '#dce7f5'],
        ['  ', '#fff', '∀ x ∈ Hall, ∃ p, Path x Suite219 := by', '#addb67'],
        ['  ', '#fff', 'intro x hx; exact ⟨walkWest, by simp⟩', '#f0d07a'],
        ['  ', '#fff', '-- #check @riemannZeta', '#7f8fa6'],
      ];

  // Pick one crisp monospace font size so all 6 code lines fit cleanly inside codeMaxW
  let codePx = 16;
  while (codePx > 10.5) {
    ctx.font = `${codePx}px ${mono}`;
    const widest = Math.max(...lines.map(([kw, , rest]) => ctx.measureText(kw + rest).width));
    if (widest <= codeMaxW) break;
    codePx -= 0.5;
  }
  ctx.font = `${codePx}px ${mono}`;
  ctx.textAlign = 'left';
  lines.forEach(([kw, kwCol, rest, restCol], idx) => {
    const ly = 246 + idx * 30;
    ctx.fillStyle = kwCol;
    ctx.fillText(kw, codePadX, ly);
    const kwW = ctx.measureText(kw).width;
    ctx.fillStyle = restCol;
    ctx.fillText(rest, codePadX + kwW, ly, Math.max(20, codeMaxW - kwW));
  });

  // Footer details & directional arrow
  ctx.fillStyle = '#f2dca8';
  drawFittedLine(
    ctx,
    variant === 0 ? 'WEDNESDAYS · 5:30 PM · BAKER 150' : 'THIS WAY TO PHILOSOPHY WING →',
    W / 2,
    488,
    innerW,
    'bold',
    22,
    'Georgia, serif',
    'center',
    13
  );
  ctx.fillStyle = '#b9c8d8';
  drawFittedLine(ctx, 'Beginners & experienced provers welcome.', W / 2, 530, innerW, '', 18.5, sans, 'center', 12);
  ctx.fillStyle = '#6bb8ff';
  drawFittedLine(ctx, '∀ P : Prop, Lean4 → Verified  ·  No sorry!', W / 2, 578, innerW, 'bold', 16, mono, 'center', 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
