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

function wrapText(ctx, text, x, y, maxWidth, lineHeight, align = 'left') {
  ctx.textAlign = align;
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = words[i];
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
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
      tearText: 'CHEESE CLUB THU 6PM',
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
      tearText: 'CMU LEAN CLUB WED 5:30',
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
    let y = 68;

    if (p.style === 'newspaper') {
      // Classic Tartan broadsheet front-page layout
      ctx.fillStyle = p.ink;
      ctx.fillRect(pad, 48, W - pad * 2, 4);
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 14px "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.kicker, W / 2, 74);
      ctx.fillStyle = p.ink;
      ctx.font = 'bold 64px Georgia, "Times New Roman", serif';
      ctx.fillText(p.headline, W / 2, 146);
      ctx.fillRect(pad, 162, W - pad * 2, 3);
      ctx.fillRect(pad, 169, W - pad * 2, 1.5);
      ctx.font = 'bold 24px Georgia, serif';
      y = wrapText(ctx, p.subhead, pad, 214, W - pad * 2, 30, 'left');
      ctx.fillStyle = p.ink;
      ctx.fillRect(pad, y + 4, 160, 2);
      ctx.font = '21px Georgia, serif';
      y = wrapText(ctx, p.body, pad, y + 42, W - pad * 2, 31, 'left');
    } else if (p.style === 'playbill') {
      // Crisp double-rule dark theatrical / astronomy poster
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 15px "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.kicker, W / 2, 84);
      ctx.fillStyle = p.ink;
      ctx.font = 'bold 54px Georgia, serif';
      ctx.fillText(p.headline, W / 2, 156);
      if (p.icon !== 'none') drawIcon(ctx, p.icon, W / 2, 232, 42, p.accent);
      ctx.fillStyle = p.accent;
      ctx.font = 'bold 20px "Helvetica Neue", Arial, sans-serif';
      y = wrapText(ctx, p.subhead, W / 2, 316, W - 104, 28, 'center');
      ctx.fillStyle = p.ink;
      ctx.font = '20px Georgia, serif';
      y = wrapText(ctx, p.body, W / 2, y + 26, W - 104, 30, 'center');
    } else {
      // Modern Swiss / Photocopy left-aligned campus poster (notice, grid, zine, tearoff)
      // Bold top color slash bar
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad, 46, W - pad * 2, 10);
      ctx.fillStyle = p.ink;
      ctx.font = 'bold 15px "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(p.kicker, pad, 84);

      // Oversized crisp grotesque headline
      ctx.fillStyle = p.ink;
      ctx.font = '900 62px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(p.headline, pad, 158);

      // Subhead ribbon
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad, 178, W - pad * 2, 44);
      ctx.fillStyle = p.paper;
      ctx.font = 'bold 21px "Helvetica Neue", Arial, sans-serif';
      ctx.fillText(p.subhead, pad + 14, 207);

      // Optional graphic emblem tucked to the right
      const hasIcon = p.icon !== 'none';
      if (hasIcon) {
        drawIcon(ctx, p.icon, W - pad - 56, 300, 44, p.accent);
      }

      ctx.fillStyle = p.ink;
      ctx.font = '22px "Helvetica Neue", Arial, sans-serif';
      const bodyMaxW = hasIcon ? W - pad * 2 - 128 : W - pad * 2;
      y = wrapText(ctx, p.body, pad, 268, bodyMaxW, 32, 'left');
    }

    // Footer bar
    const footerY = p.style === 'tearoff' ? H - 148 : H - 62;
    ctx.fillStyle = p.accent;
    ctx.fillRect(pad, footerY - 26, W - pad * 2, 2);
    ctx.fillStyle = p.ink;
    ctx.font = 'bold 17px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = p.style === 'playbill' ? 'center' : 'left';
    ctx.fillText(p.footer, p.style === 'playbill' ? W / 2 : pad, footerY);

    // Realistic tear-off strips at the bottom (with 1-2 tabs already torn away!)
    if (p.style === 'tearoff') {
      const tabTop = H - 118;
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
        ctx.translate(i * tw + tw * 0.54, H - 12);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = p.ink;
        ctx.font = 'bold 13px "Helvetica Neue", Arial, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(p.tearText || p.headline, 0, 0);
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
  ctx.fillStyle = dim;
  ctx.font = 'bold 14px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`ARCHIVE PROJECTION · ${deptLabel.toUpperCase()}`, 38, 52);

  ctx.fillStyle = glow;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(entry.work, 38, 88);

  ctx.fillStyle = dim;
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(entry.author, 38, 116);

  ctx.fillStyle = dim;
  ctx.fillRect(38, 132, W - 76, 1.5);

  // Main readable public-domain excerpt
  ctx.fillStyle = theme === 'cyan' ? '#d8f4ff' : '#f7e6bf';
  ctx.font = '22px Georgia, serif';
  wrapText(ctx, `“${entry.excerpt}”`, 38, 174, W - 76, 33, 'left');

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

  const pad = 40;
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 40, W - pad * 2, 9);

  ctx.textAlign = 'left';
  ctx.fillStyle = sub;
  ctx.font = 'bold 15px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('DIETRICH COLLEGE · DEPT. OF SOCIAL & DECISION SCIENCES', pad, 76);

  ctx.fillStyle = ink;
  ctx.font = '900 76px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('MAKING', pad, 156);
  ctx.fillText('MATH', pad, 230);

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('THE COGNITIVE SCIENCE', pad, 272);
  ctx.fillText('OF MATHEMATICS', pad, 302);

  ctx.fillStyle = ink;
  ctx.font = 'italic 31px Georgia, "Times New Roman", serif';
  ctx.fillText('what do the Riemannians want?', pad, 362);

  // Big ζ glyph at right
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.9;
  ctx.font = 'italic bold 150px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('ζ', W - pad + 4, 238);
  ctx.globalAlpha = 1;

  // Course details block
  ctx.textAlign = 'left';
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 400, W - pad * 2, 3);
  ctx.fillStyle = ink;
  ctx.font = 'bold 38px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('88-383 / 88-783', pad, 452);
  ctx.font = '26px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Taught by Dr. Amritpal Singh', pad, 498);
  ctx.font = 'bold 30px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('MW 11:00 – 12:20', pad, 544);
  ctx.fillStyle = accent;
  ctx.fillRect(pad, 572, W - pad * 2, 3);
  ctx.fillStyle = sub;
  ctx.font = '18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Number sense · proof · intuition · alien signal structure', pad, 606);
  ctx.fillText('Undergraduate & graduate sections · open to all majors', pad, 634);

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
  ctx.fillStyle = '#e0ba68';
  ctx.font = 'bold 16px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CARNEGIE MELLON UNIVERSITY · BAKER HALL', W / 2, 68);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 50px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('CMU LEAN CLUB', W / 2, 128);

  ctx.fillStyle = '#6bb8ff';
  ctx.fillRect(46, 146, W - 92, 4);

  ctx.fillStyle = '#c8e4ff';
  ctx.font = 'bold 21px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(
    variant === 0 ? 'LEAN 4 FORMALIZATION & PROOF NIGHT' : 'HOSKINSON CENTER · TACTIC WORKSHOP',
    W / 2,
    186
  );

  // Authentic Lean 4 code snippet block
  ctx.fillStyle = 'rgba(8, 12, 20, 0.72)';
  ctx.fillRect(44, 212, W - 88, 224);
  ctx.strokeStyle = 'rgba(107, 184, 255, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(44, 212, W - 88, 224);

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

  ctx.textAlign = 'left';
  ctx.font = '17px "SF Mono", Menlo, Consolas, monospace';
  lines.forEach(([kw, kwCol, rest, restCol], idx) => {
    const ly = 248 + idx * 30;
    ctx.fillStyle = kwCol;
    ctx.fillText(kw, 60, ly);
    const kwW = ctx.measureText(kw).width;
    ctx.fillStyle = restCol;
    ctx.fillText(rest, 60 + kwW, ly);
  });

  // Footer details & directional arrow
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2dca8';
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(
    variant === 0 ? 'WEDNESDAYS · 5:30 PM · BAKER 150' : 'THIS WAY TO PHILOSOPHY WING →',
    W / 2,
    492
  );
  ctx.fillStyle = '#b9c8d8';
  ctx.font = '19px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('Beginners & experienced provers welcome.', W / 2, 532);
  ctx.fillStyle = '#6bb8ff';
  ctx.font = 'bold 18px "SF Mono", Menlo, monospace';
  ctx.fillText('∀ P : Prop, Lean4 → Verified  ·  No sorry!', W / 2, 580);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
