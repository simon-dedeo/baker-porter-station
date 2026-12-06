// Realistic CMU Campus Posters (512x680 varied photocopy/Risograph/tabloid layouts)
// & Pre-20th-Century Public-Domain Archival Text Screen/Projector Textures by Department!
import * as THREE from '../vendor/three.module.min.js';

const IS_SAFARI_MEDIA =
  typeof navigator !== 'undefined' &&
  /safari/i.test(navigator.userAgent || '') &&
  !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
const LOW_MEM_MEDIA =
  typeof window !== 'undefined' &&
  (IS_SAFARI_MEDIA ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520);

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  const scale = LOW_MEM_MEDIA ? 0.5 : 1.0;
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
    {
      style: 'poster_bold',
      paper: '#f4ead5',
      ink: '#1a1412',
      accent: '#9e2a2b',
      kicker: 'BLACK STUDENT UNION · SPIRIT HOUSE',
      headline: 'CMU SPIRIT',
      subhead: 'GENERAL BODY & FRIDAY SOUL DINNER',
      body: 'Weekly community forum, music, and home-cooked plates, followed by SPIRIT Dance rehearsal and SPIRIT Racing Systems buggy shell prep.',
      footer: 'All students & allies welcome · Fridays 6:00 PM',
      icon: 'star',
    },
    {
      style: 'literary',
      paper: '#f2ece0',
      ink: '#1d1a16',
      accent: '#6e2c1b',
      kicker: 'UNDERGRADUATE LITERARY & ARTS JOURNAL · EST. 1975',
      headline: 'OAKLAND REVIEW',
      subhead: 'CALL FOR POETRY, PROSE & PRINTS',
      body: 'Reading submissions for the Orbital Folio: short fiction, lyric essays, translations, woodcuts, and darkroom silver prints. Blind peer review.',
      footer: 'oakland-review.com · Drop manuscripts in Baker 259',
      icon: 'book',
    },
    {
      style: 'playbill',
      paper: '#16131d',
      ink: '#f3ece0',
      accent: '#d96b43',
      kicker: 'AVANT-GARDE STUDENT FASHION SHOW · EST. 1996',
      headline: 'LUNAR GALA',
      subhead: 'DESIGNER, MODEL & DANCER CALL',
      body: 'Seeking wearable sculpture, experimental textiles, choreographers, and lighting riggers for the annual runway show. All colleges welcome.',
      footer: 'lunargala.org · Pitch portfolios due Sunday',
      icon: 'diamond',
    },
    {
      style: 'poster_bold',
      paper: '#f8e2a6',
      ink: '#22130e',
      accent: '#b52b1d',
      kicker: 'PUNJABI FOLK DANCE & CHARITY SHOWCASE',
      headline: 'BHANGRA',
      subhead: 'BHANGRA IN THE BURGH WORKSHOPS',
      body: 'High-energy dhol rhythms, beginner footwork sessions, and open tryouts for CMU’s national showcase team. Bring water and sneakers.',
      footer: 'Tuesdays 8:30 PM · Studio & Atrium Deck',
      icon: 'music',
    },
    {
      style: 'tearoff',
      paper: '#ece4ce',
      ink: '#171c18',
      accent: '#1d4d30',
      kicker: 'THE BAND WITHOUT PANTS · FULL CARNEGIE TARTAN',
      headline: 'KILTIE BAND',
      subhead: 'BRASS, WOODWINDS, SNARE & PIPES',
      body: 'No audition required! Kilts, sporrans, and sheet music supplied. Rehearsing promenade marches with the CMU Pipe Band along Deck 1.',
      footer: 'Rehearsals Tue & Thu 5:00 PM · All majors',
      tearText: 'KILTIE TUE 5PM',
      icon: 'music',
    },
    {
      style: 'poster_bold',
      paper: '#f5ded8',
      ink: '#211210',
      accent: '#a61c1c',
      kicker: 'CHINESE STUDENTS ASSOCIATION (CSA)',
      headline: 'MOON FESTIVAL',
      subhead: 'DUMPLING NIGHT & LANTERN RIDDLES',
      body: 'Hand-folded pork and chive dumplings, lotus-seed mooncakes, brush calligraphy tables, and oolong tea. Co-hosted with ASA.',
      footer: 'Saturday 7:00 PM · Porter Hall Lounge',
      icon: 'lantern',
    },
    {
      style: 'zine',
      paper: '#f6d8ae',
      ink: '#24140e',
      accent: '#9c3316',
      kicker: 'SPANISH & LATINE STUDENT ASSOC. · TARTAN SALSA',
      headline: 'NOCHE LATINA',
      subhead: 'SALSA, BACHATA & EMPANADAS',
      body: 'Beginner partner-work lesson at 7:30 PM, open social dance floor until midnight, café con leche, and warm guava pastries. No partner needed.',
      footer: 'SALSA × Tartan Salsa · Friday 7:30 PM',
      icon: 'music',
    },
    {
      style: 'tearoff',
      paper: '#dcd6ea',
      ink: '#171424',
      accent: '#462673',
      kicker: 'INDEPENDENT MUSICIANS ORGANIZATION',
      headline: 'CMU IMO JAM',
      subhead: 'OPEN MIC & BAND MATCHMAKING',
      body: 'Shared drum kit, Rhodes electric piano, vocal mics, and tube amps in the lower rehearsal vault. Bring an instrument, a song, or just listen.',
      footer: 'IMO · Fridays 8:00 PM · Basement Studio',
      tearText: 'IMO OPEN MIC 8PM',
      icon: 'music',
    },
    {
      style: 'literary',
      paper: '#e7ecf2',
      ink: '#15202e',
      accent: '#234975',
      kicker: 'COUNTERPOINT × CMU SAANS × ORIGINALS',
      headline: 'ACAPITTSBURGH',
      subhead: 'UNAMPLIFIED GUASTAVINO VAULT CONCERT',
      body: 'Treble, contemporary, and South Asian fusion a cappella sung live beneath Baker Hall’s herringbone tile whispering arch.',
      footer: 'Friday 8:00 PM · Baker East Rotunda · Free',
      icon: 'music',
    },
    {
      style: 'literary',
      paper: '#ece7db',
      ink: '#1a1815',
      accent: '#782222',
      kicker: 'CMU PARLIAMENTARY DEBATE · APDA CIRCUIT',
      headline: 'PUBLIC DEBATE',
      subhead: 'MOTION: THIS HOUSE WOULD RETURN TO EARTH',
      body: 'Exhibition round followed by floor speeches from the gallery and beginner case-writing workshop. No prior debate experience necessary.',
      footer: 'Tuesdays 7:00 PM · Baker Hall 136A',
      icon: 'book',
    },
    {
      style: 'grid',
      paper: '#d6e5ee',
      ink: '#121e28',
      accent: '#185478',
      kicker: 'GAME CREATION SOCIETY · EST. 2004',
      headline: 'GCS RELEASE',
      subhead: 'SEMESTER INDIE GAME SHOWCASE',
      body: 'Playtest a dozen student-built games—puzzle worlds, chiptune scores, shaders, and branching mysteries. Team pitches for next term at 6 PM.',
      footer: 'gamecreation.org · Playtests Open All Evening',
      icon: 'diamond',
    },
    {
      style: 'playbill',
      paper: '#1b1716',
      ink: '#efe6d2',
      accent: '#c93b2b',
      kicker: 'ACTIVITIES BOARD · AB FILMS ARCHIVE',
      headline: '35MM CINEMA',
      subhead: 'WEEKEND MIDNIGHT DOUBLE FEATURE',
      body: 'Projected from archival 35mm carbon-arc reels in Porter 100: Metropolis (1927) & Le Voyage dans la Lune (1902) with live organ score.',
      footer: 'Fri & Sat 11:30 PM · Porter Hall 100 · Free w/ ID',
      icon: 'film',
    },
    {
      style: 'poster_bold',
      paper: '#efe0ec',
      ink: '#221324',
      accent: '#7a2568',
      kicker: 'CMU QUEER & ALLY ALLIANCE · SOHO LOUNGE',
      headline: 'CMU PRISM',
      subhead: 'ZINE NIGHT, TEA & BOOK SWAP',
      body: 'Risograph zine stapling, button press, herbal tea, and queer sci-fi lending library. Drop in to study, chat, or hang out between classes.',
      footer: 'PRISM · Open Lounge Hours Wed 6:00 PM',
      icon: 'diamond',
    },
    {
      style: 'notice',
      paper: '#dfe7f2',
      ink: '#132036',
      accent: '#1d4380',
      kicker: 'ALPHA PHI OMEGA · KAPPA CHAPTER (EST. 1929)',
      headline: 'APhiO SERVICE',
      subhead: 'CAMPUS BOOK DRIVE & FUNNEL CAKES',
      body: 'Leadership, Friendship & Service. Donate used textbooks outside Baker 160 all week—plus hot powdered-sugar funnel cakes Friday night!',
      footer: 'apo.org · Co-ed Service Fraternity · Open Rush',
      icon: 'book',
    },
    {
      style: 'tearoff',
      paper: '#d8ead2',
      ink: '#132416',
      accent: '#236634',
      kicker: 'CAMPUS ECOLOGY & ZERO-WASTE COLLECTIVE',
      headline: 'SUSTAINABLE EARTH',
      subhead: 'CLOTHING SWAP & HERB CUTTINGS',
      body: 'Bring clean sweaters or lab coats to trade, mend torn seams at the sewing table, and pot hydroponic basil and mint cuttings for your desk.',
      footer: 'CMU Sustainable Earth · Thursdays 4:30 PM',
      tearText: 'PLANT SWAP THU',
      icon: 'leaf',
    },
    {
      style: 'playbill',
      paper: '#221824',
      ink: '#f2e6dc',
      accent: '#d49a54',
      kicker: 'INFRA DANCE CO. × CMU BALLROOM CLUB',
      headline: 'SWING & WALTZ',
      subhead: 'OPEN SOCIAL DANCE & IMPROVISATION',
      body: 'Beginner East Coast Swing and Viennese Waltz lesson at 7 PM, followed by contemporary floorwork jam. Smooth-soled shoes recommended.',
      footer: 'Wednesdays 7:00 PM · Porter 208 Colonnade',
      icon: 'masks',
    },
    {
      style: 'literary',
      paper: '#efe9dc',
      ink: '#1b1814',
      accent: '#5c3418',
      kicker: 'ALL UNIVERSITY ORCHESTRA & FLUTONIUM',
      headline: 'CHAMBER NIGHT',
      subhead: 'SYMPHONIC & WOODWIND ENSEMBLES',
      body: 'Undergraduate, graduate, staff, and faculty musicians welcome. Sight-reading Brahms, Dvořák, and arrangements for flute choir.',
      footer: 'AUO · Sundays 7:00 PM · Bring a music stand',
      icon: 'music',
    },
    {
      style: 'poster_bold',
      paper: '#f7e6c4',
      ink: '#20150e',
      accent: '#b0411b',
      kicker: 'TARTAN CULTURAL LEAGUE × ASIAN STUDENTS ASSOC.',
      headline: 'NIGHT MARKET',
      subhead: 'STREET FOOD, MAHJONG & LANTERNS',
      body: 'Scallion pancakes, takoyaki, Thai iced tea, origami booths, and four-player Riichi & Hong Kong mahjong tables down the main corridor.',
      footer: 'TCL × ASA · Saturday 6:30 – 10:30 PM',
      icon: 'lantern',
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
    } else if (icon === 'music') {
      const nx1 = x - r * 0.38, nx2 = x + r * 0.32;
      const ny1 = y + r * 0.38, ny2 = y + r * 0.24;
      ctx.beginPath(); ctx.arc(nx1, ny1, r * 0.20, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(nx2, ny2, r * 0.20, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(nx1 + r * 0.17, ny1);
      ctx.lineTo(nx1 + r * 0.17, y - r * 0.55);
      ctx.lineTo(nx2 + r * 0.17, y - r * 0.68);
      ctx.lineTo(nx2 + r * 0.17, ny2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(nx1 + r * 0.17, y - r * 0.36);
      ctx.lineTo(nx2 + r * 0.17, y - r * 0.49);
      ctx.stroke();
    } else if (icon === 'book') {
      const bw = r * 0.78, bh = r * 0.62;
      ctx.beginPath();
      ctx.moveTo(x, y - bh * 0.45);
      ctx.lineTo(x - bw, y - bh * 0.62);
      ctx.lineTo(x - bw, y + bh * 0.48);
      ctx.lineTo(x, y + bh * 0.65);
      ctx.lineTo(x + bw, y + bh * 0.48);
      ctx.lineTo(x + bw, y - bh * 0.62);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - bh * 0.45); ctx.lineTo(x, y + bh * 0.65); ctx.stroke();
    } else if (icon === 'film') {
      const fw = r * 1.45, fh = r * 1.1;
      ctx.strokeRect(x - fw / 2, y - fh / 2, fw, fh);
      ctx.strokeRect(x - fw * 0.30, y - fh * 0.36, fw * 0.60, fh * 0.72);
      for (let k = -1; k <= 1; k++) {
        ctx.fillRect(x - fw * 0.44, y + k * fh * 0.30 - 3, 6, 6);
        ctx.fillRect(x + fw * 0.44 - 6, y + k * fh * 0.30 - 3, 6, 6);
      }
    } else if (icon === 'leaf') {
      ctx.beginPath();
      ctx.arc(x - r * 0.22, y + r * 0.18, r * 0.68, -Math.PI * 0.48, Math.PI * 0.08);
      ctx.arc(x + r * 0.22, y - r * 0.18, r * 0.68, Math.PI * 0.52, Math.PI * 1.08);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r * 0.42, y + r * 0.52); ctx.lineTo(x + r * 0.35, y - r * 0.38); ctx.stroke();
    } else if (icon === 'lantern') {
      ctx.strokeRect(x - r * 0.26, y - r * 0.76, r * 0.52, r * 0.14);
      ctx.beginPath(); ctx.arc(x, y - r * 0.06, r * 0.56, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r * 0.54, y - r * 0.06); ctx.lineTo(x + r * 0.54, y - r * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - r * 0.62); ctx.lineTo(x, y + r * 0.82); ctx.stroke();
      ctx.strokeRect(x - r * 0.22, y + r * 0.50, r * 0.44, r * 0.12);
    } else if (icon === 'diamond') {
      for (const sc of [1.0, 0.56]) {
        ctx.beginPath();
        ctx.moveTo(x, y - r * sc);
        ctx.lineTo(x + r * 0.78 * sc, y);
        ctx.lineTo(x, y + r * sc);
        ctx.lineTo(x - r * 0.78 * sc, y);
        ctx.closePath();
        ctx.stroke();
      }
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
    } else if (p.style === 'literary') {
      // Letterpress broadside / chapbook layout for literary, debate & concert handbills
      const lbW = W - 108;
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, W - 60, H - 60);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1;
      ctx.strokeRect(38, 38, W - 76, H - 76);
      ctx.fillStyle = p.accent;
      drawFittedLine(ctx, p.kicker, W / 2, 82, lbW, 'bold', 13.5, sans, 'center', 9.5);
      ctx.fillStyle = p.ink;
      drawFittedLine(ctx, p.headline, W / 2, 148, lbW, 'bold', 50, serif, 'center', 28);
      ctx.fillStyle = p.accent;
      ctx.fillRect(W / 2 - 95, 168, 190, 2.5);
      if (p.icon !== 'none') drawIcon(ctx, p.icon, W / 2, 224, 34, p.accent);
      ctx.fillStyle = p.accent;
      y = drawFittedParagraph(ctx, p.subhead, W / 2, p.icon !== 'none' ? 286 : 210, lbW, 352, 'italic bold', 20, serif, 1.34, 'center', 14);
      ctx.fillStyle = p.ink;
      y = drawFittedParagraph(ctx, p.body, W / 2, y + 24, lbW, bodyBottomLimit, '', 20.5, serif, 1.46, 'center', 14);
    } else if (p.style === 'poster_bold') {
      // Bold Risograph color-block banner poster for cultural festivals & showcases
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad - 8, 42, contentW + 16, 152);
      ctx.fillStyle = p.paper;
      drawFittedLine(ctx, p.kicker, W / 2, 76, contentW - 16, 'bold', 14, sans, 'center', 9.5);
      drawFittedLine(ctx, p.headline, W / 2, 156, contentW - 16, '900', 58, sans, 'center', 30);
      ctx.fillStyle = p.ink;
      ctx.fillRect(pad - 8, 202, contentW + 16, 4);
      drawFittedLine(ctx, p.subhead, pad, 240, contentW, 'bold', 20.5, sans, 'left', 12);
      ctx.fillStyle = p.accent;
      ctx.fillRect(pad, 254, 140, 3);
      const hasIcon = p.icon !== 'none';
      if (hasIcon) drawIcon(ctx, p.icon, W - pad - 48, 326, 40, p.accent);
      ctx.fillStyle = p.ink;
      const widthForLine = (lineIdx) => (hasIcon && lineIdx < 4 ? contentW - 114 : contentW);
      y = drawFittedParagraph(ctx, p.body, pad, 292, widthForLine, bodyBottomLimit, '', 21, sans, 1.42, 'left', 14);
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
      const missA = Math.floor(rand() * 3);
      const missB = 4 + Math.floor(rand() * 3);
      for (let i = 0; i < tabs; i++) {
        // Tear off 2 varied tabs per poster for authentic lived-in campus detail!
        if (i === missA || i === missB) {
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
  return textures;
}

// =========================================================================
// 2. PRE-20TH-CENTURY PUBLIC-DOMAIN TEXT EXCERPTS BY CMU DEPARTMENT
// Rendered onto luminous magic-lantern projection screens & archival readers!
// =========================================================================
export const ARCHIVAL_TEXTS = {
  "philosophy": [
    {
      "author": "René Descartes (1641)",
      "work": "Meditations on First Philosophy, Meditation I",
      "excerpt": "I will suppose, then, not that Deity… but that some malignant demon, who is at once exceedingly potent and deceitful, has employed all his artifice to deceive me; I will suppose that the sky, the air, the earth, colors, figures, sounds, and all external things, are nothing better than the illusions of dreams…",
      "sourceNote": "Verbatim (trans. John Veitch, 1853, Meditation I, §12)",
      "sourceUrl": "https://en.wikisource.org/wiki/Meditations_on_First_Philosophy/Meditation_I"
    },
    {
      "author": "Immanuel Kant (1788)",
      "work": "Critique of Practical Reason, Conclusion",
      "excerpt": "Two things fill the mind with ever new and increasing admiration and awe, the oftener and the more steadily we reflect on them: the starry heavens above and the moral law within.",
      "sourceNote": "Verbatim (trans. Thomas Kingsmill Abbott, 1873, Conclusion)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/5683"
    },
    {
      "author": "Baruch Spinoza (1677)",
      "work": "Ethics, Part I, Definition III",
      "excerpt": "By substance, I mean that which is in itself, and is conceived through itself: in other words, that of which a conception can be formed independently of any other conception.",
      "sourceNote": "Verbatim (trans. R. H. M. Elwes, 1883, Part I, Def. III)",
      "sourceUrl": "https://en.wikisource.org/wiki/Ethics_(Spinoza)/Part_1"
    },
    {
      "author": "Gottfried Wilhelm Leibniz (1714)",
      "work": "The Monadology, §56",
      "excerpt": "Now this connexion or adaptation of all created things to each and of each to all, means that each simple substance has relations which express all the others, and, consequently, that it is a perpetual living mirror of the universe.",
      "sourceNote": "Verbatim (trans. Robert Latta, 1898, §56)",
      "sourceUrl": "https://archive.org/details/themonadology00leibuoft"
    },
    {
      "author": "Gottlob Frege (1884)",
      "work": "Die Grundlagen der Arithmetik, Vorrede",
      "excerpt": "In this inquiry I have adhered to the following fundamental principles: to separate sharply the psychological from the logical, the subjective from the objective; to ask for the meaning of words in the context of a proposition, not in isolation; to keep in view the distinction between concept and object.",
      "sourceNote": "Translated from the verbatim German original (1884 ed., Vorrede, p. X)",
      "sourceUrl": "https://archive.org/details/11650895"
    },
    {
      "author": "George Boole (1854)",
      "work": "An Investigation of the Laws of Thought, Ch. I",
      "excerpt": "The design of the following treatise is to investigate the fundamental laws of those operations of the mind by which reasoning is performed; to give expression to them in the symbolical language of a Calculus, and upon this foundation to establish the science of Logic and construct its method…",
      "sourceNote": "Verbatim original English (1854 ed., Ch. I, §1)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/15114"
    },
    {
      "author": "Charles Sanders Peirce (1878)",
      "work": "How to Make Our Ideas Clear (Illustrations of the Logic of Science II)",
      "excerpt": "Consider what effects, which might conceivably have practical bearings, we conceive the object of our conception to have. Then, our conception of these effects is the whole of our conception of the object.",
      "sourceNote": "Verbatim original English (Popular Science Monthly, Jan. 1878, §II)",
      "sourceUrl": "https://en.wikisource.org/wiki/Popular_Science_Monthly/Volume_12/January_1878/Illustrations_of_the_Logic_of_Science_II"
    },
    {
      "author": "Plato (c. 360 BCE)",
      "work": "Timaeus (37d)",
      "excerpt": "Wherefore he resolved to have a moving image of eternity, and when he set in order the heaven, he made this image eternal but moving according to number, while eternity itself rests in unity; and this image we call time.",
      "sourceNote": "Verbatim (trans. Benjamin Jowett, 1892, 37d)",
      "sourceUrl": "https://en.wikisource.org/wiki/Timaeus_(Jowett)"
    },
    {
      "author": "Aristotle (c. 340 BCE)",
      "work": "Metaphysics, Book I, Ch. II",
      "excerpt": "For from wonder men, both now and at the first, began to philosophize, having felt astonishment originally at the things which were more obvious… then, by degrees, in this way having advanced onwards… respecting the passive conditions of the moon, and those brought to pass about the sun and stars, and respecting the generation of the universe.",
      "sourceNote": "Verbatim (trans. John H. M'Mahon, 1857, Book I, Ch. II)",
      "sourceUrl": "https://archive.org/details/metaphysicsaris00arisgoog"
    },
    {
      "author": "Titus Lucretius Carus (c. 55 BCE)",
      "work": "De Rerum Natura, Book II",
      "excerpt": "If they were not used to swerve, they all would fall down, like drops of rain, through the deep void, and no clashing would have been begotten, nor blow produced among the first-beginnings: thus nature never would have produced aught.",
      "sourceNote": "Verbatim (trans. H. A. J. Munro, 1864, Book II)",
      "sourceUrl": "https://en.wikisource.org/wiki/On_the_Nature_of_Things_(Munro)/Book_2"
    },
    {
      "author": "Anicius Manlius Severinus Boethius (524)",
      "work": "De Consolatione Philosophiae, Book II, Ch. IV",
      "excerpt": "Why, then, ye children of mortality, seek ye from without that happiness whose seat is only within us? Error and ignorance bewilder you. I will show thee, in brief, the hinge on which perfect happiness turns.",
      "sourceNote": "Verbatim (trans. H. R. James, 1897, Book II, Ch. IV)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/14328"
    },
    {
      "author": "David Hume (1739)",
      "work": "A Treatise of Human Nature, Book I, Part III, Sect. XIV",
      "excerpt": "When any object is presented to us, it immediately conveys to the mind a lively idea of that object, which is usually found to attend it; and this determination of the mind forms the necessary connexion of these objects.",
      "sourceNote": "Verbatim original English (1739 ed., Book I, Part III, Sect. XIV)",
      "sourceUrl": "https://en.wikisource.org/wiki/Treatise_of_Human_Nature/Book_1:_Of_the_understanding/Part_3/Section_14"
    },
    {
      "author": "Arthur Schopenhauer (1819)",
      "work": "The World as Will and Idea, Book III, §52",
      "excerpt": "Music is thus by no means like the other arts, the copy of the Ideas, but the copy of the will itself, whose objectivity the Ideas are. This is why the effect of music is so much more powerful and penetrating than that of the other arts, for they speak only of shadows, but it speaks of the thing itself.",
      "sourceNote": "Verbatim (trans. R. B. Haldane & J. Kemp, 1883, Vol. I, §52)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/38427"
    }
  ],
  "history": [
    {
      "author": "Edward Gibbon (1776)",
      "work": "The History of the Decline and Fall of the Roman Empire, Ch. III",
      "excerpt": "His reign is marked by the rare advantage of furnishing very few materials for history; which is, indeed, little more than the register of the crimes, follies, and misfortunes of mankind.",
      "sourceNote": "Verbatim original English (1776 ed., Vol. I, Ch. III)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_History_of_the_Decline_and_Fall_of_the_Roman_Empire_(Bury)/III"
    },
    {
      "author": "Thucydides (c. 411 BCE)",
      "work": "History of the Peloponnesian War, Book I, Ch. 22",
      "excerpt": "…if it be judged useful by those inquirers who desire an exact knowledge of the past as an aid to the interpretation of the future… I shall be content. In fine, I have written my work, not as an essay which is to win the applause of the moment, but as a possession for all time.",
      "sourceNote": "Verbatim (trans. Richard Crawley, 1874, Book I, Ch. 22)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/7142"
    },
    {
      "author": "Ibn Khaldun (1377)",
      "work": "Al-Muqaddimah (Prolegomena), Part I, Sect. III",
      "excerpt": "Empires, like human beings, have a life of their own… The lifespan of an empire does not ordinarily exceed three generations: the first preserves the hardy austerity and tribal solidarity of the desert, whereas the third, plunged by luxury into all the delights of settled life, forgets that solidarity altogether.",
      "sourceNote": "Translated from the verified French edition of W. MacGuckin de Slane (Les Prolégomènes, Vol. I, pp. 346–349, 1863)",
      "sourceUrl": "https://archive.org/details/lesprolgomne01abdauoft"
    },
    {
      "author": "Giambattista Vico (1744)",
      "work": "Principi di Scienza Nuova, Book I, Sect. III",
      "excerpt": "In that dense night of darkness enveloping earliest antiquity, so remote from ourselves, there shines the eternal and never-failing light of a truth beyond all question: that this world of civil society has certainly been made by men, and that its principles are therefore to be found within the modifications of our own human mind.",
      "sourceNote": "Translated from the verbatim Italian original (La scienza nuova seconda, 1744, Libro I, Sez. III)",
      "sourceUrl": "https://it.wikisource.org/wiki/La_scienza_nuova_seconda/Libro_primo/Sezione_terza"
    },
    {
      "author": "Herodotus of Halicarnassus (c. 430 BCE)",
      "work": "The Histories, Book I (Clio)",
      "excerpt": "These are the researches of Herodotus of Halicarnassus, which he publishes, in the hope of thereby preserving from decay the remembrance of what men have done, and of preventing the great and wonderful actions of the Greeks and the Barbarians from losing their due meed of glory; and withal to put on record what were their grounds of feud.",
      "sourceNote": "Verbatim (trans. George Rawlinson, 1858, Book I, Proem)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_History_of_Herodotus_(Rawlinson)/Book_1"
    },
    {
      "author": "Publius Cornelius Tacitus (c. 116)",
      "work": "The Annals, Book III, Ch. 65",
      "excerpt": "My purpose is not to relate at length every motion, but only such as were conspicuous for excellence or notorious for infamy. This I regard as history's highest function, to let no worthy action be uncommemorated, and to hold out the reprobation of posterity as a terror to evil words and deeds.",
      "sourceNote": "Verbatim (trans. Alfred John Church & William Jackson Brodribb, 1876, Book III, Ch. 65)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_3"
    },
    {
      "author": "Polybius of Megalopolis (c. 150 BCE)",
      "work": "The Histories, Book III, Ch. 31",
      "excerpt": "For if you take from history all explanation of cause, principle, and motive, and of the adaptation of the means to the end, what is left is a mere panorama without being instructive; and, though it may please for the moment, has no abiding value.",
      "sourceNote": "Verbatim (trans. Evelyn S. Shuckburgh, 1889, Book III, Ch. 31)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/44125"
    },
    {
      "author": "Leopold von Ranke (1824)",
      "work": "Geschichten der romanischen und germanischen Völker, Vorrede",
      "excerpt": "To history has been assigned the office of judging the past, of instructing the present for the benefit of future ages; to such high offices this present attempt does not aspire: it wants only to state how things actually were.",
      "sourceNote": "Translated from the verbatim German original (1824 ed., Vorrede, p. VI)",
      "sourceUrl": "https://archive.org/details/10716982bsb"
    },
    {
      "author": "Alexis de Tocqueville (1840)",
      "work": "Democracy in America, Vol. II, Book II, Ch. V",
      "excerpt": "Americans of all ages, all conditions, and all dispositions, constantly form associations. They have not only commercial and manufacturing companies, in which all take part, but associations of a thousand other kinds—religious, moral, serious, futile, extensive or restricted, enormous or diminutive.",
      "sourceNote": "Verbatim (trans. Henry Reeve, 1840, Vol. II, Part II, Ch. V)",
      "sourceUrl": "https://en.wikisource.org/wiki/Democracy_in_America_(Reeve)/Part_2/Book_2/Chapter_05"
    },
    {
      "author": "Jules Michelet (1869)",
      "work": "Histoire de France, Préface de 1869",
      "excerpt": "There takes place something that has never been described and that we must reveal: history, in the progress of time, makes the historian far more than it is made by him. My book created me. It was I who was its work.",
      "sourceNote": "Translated from the verbatim French original (Préface de 1869)",
      "sourceUrl": "https://fr.wikisource.org/wiki/Histoire_de_France_(Jules_Michelet)/%C3%A9dition_1893/Pr%C3%A9face_de_1869"
    },
    {
      "author": "Jacob Burckhardt (1860)",
      "work": "The Civilisation of the Renaissance in Italy, Part II, Ch. I",
      "excerpt": "In the Middle Ages both sides of human consciousness—that which was turned within as that which was turned without—lay dreaming or half awake beneath a common veil. The veil was woven of faith, illusion, and childish prepossession, through which the world and history were seen clad in strange hues.",
      "sourceNote": "Verbatim (trans. S. G. C. Middlemore, 1878, Part II, Ch. I)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/2074"
    },
    {
      "author": "Venerable Bede (731)",
      "work": "Ecclesiastical History of the English Nation, Book II, Ch. XIII",
      "excerpt": "The present life of man, O king, seems to me, in comparison of that time which is unknown to us, like to the swift flight of a sparrow through the room wherein you sit at supper in winter… after a short space of fair weather, he immediately vanishes out of your sight, into the dark winter from which he had emerged.",
      "sourceNote": "Verbatim (trans. John Stevens, 1723, rev. J. A. Giles, 1840, Book II, Ch. XIII)",
      "sourceUrl": "https://en.wikisource.org/wiki/Ecclesiastical_History_of_the_English_Nation_(Scudder)/Book_2"
    }
  ],
  "english": [
    {
      "author": "Mary Shelley (1818)",
      "work": "Frankenstein; or, The Modern Prometheus, Vol. I, Ch. IV",
      "excerpt": "It was on a dreary night of November, that I beheld the accomplishment of my toils. With an anxiety that almost amounted to agony, I collected the instruments of life around me, that I might infuse a spark of being into the lifeless thing that lay at my feet.",
      "sourceNote": "Verbatim original English (1818 first ed., Vol. I, Ch. IV)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/41445"
    },
    {
      "author": "John Milton (1674)",
      "work": "Paradise Lost, Book II, lines 890–894",
      "excerpt": "Before their eyes in sudden view appear / The secrets of the hoary Deep—a dark / Illimitable ocean, without bound, / Without dimension; where length, breadth, and height, / And time, and place, are lost;",
      "sourceNote": "Verbatim original English (1674 second ed., Book II, ll. 890–894)",
      "sourceUrl": "https://en.wikisource.org/wiki/Paradise_Lost_(1674)/Book_II"
    },
    {
      "author": "William Blake (1790)",
      "work": "The Marriage of Heaven and Hell, Plate 14",
      "excerpt": "If the doors of perception were cleansed every thing would appear to man as it is, infinite. For man has closed himself up, til he sees all things thro' narrow chinks of his cavern.",
      "sourceNote": "Verbatim original English (c. 1790 illuminated printing, Plate 14)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_Marriage_of_Heaven_and_Hell"
    },
    {
      "author": "Jonathan Swift (1726)",
      "work": "Travels into Several Remote Nations of the World, Part III, Ch. II",
      "excerpt": "They beheld me with all the marks and circumstances of wonder; neither indeed was I much in their debt, having never till then seen a race of mortals so singular in their shapes, habits, and countenances. Their heads were all reclined, either to the right, or the left; one of their eyes turned inward, and the other directly up to the zenith.",
      "sourceNote": "Verbatim original English (Gulliver's Travels, Part III, Ch. II)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/829"
    },
    {
      "author": "Edgar Allan Poe (1848)",
      "work": "Eureka: A Prose Poem",
      "excerpt": "If I venture to displace… the microscopical speck of dust which lies now upon the point of my finger… I have done a deed which shakes the Moon in her path, which causes the Sun to be no longer the Sun, and which alters forever the destiny of the multitudinous myriads of stars that roll and glow in the majestic presence of their Creator.",
      "sourceNote": "Verbatim original English (1848 ed.)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/32037"
    },
    {
      "author": "Sir Thomas Browne (1658)",
      "work": "Hydriotaphia, Urne-Buriall, Ch. V",
      "excerpt": "Time, which antiquates antiquities, and hath an art to make dust of all things, hath yet spared these minor monuments. In vain we hope to be known by open and visible conservatories, when to be unknown was the means of their continuation, and obscurity their protection.",
      "sourceNote": "Verbatim original English (Wilkin ed., 1835, Ch. V)",
      "sourceUrl": "https://en.wikisource.org/wiki/Sir_Thomas_Browne%27s_works,_volume_3_(1835)/Hydriotaphia"
    },
    {
      "author": "Robert Burton (1621)",
      "work": "The Anatomy of Melancholy, Part II, Sect. 2, Memb. 4",
      "excerpt": "But in all nature what is there so stupendous as to examine and calculate the motion of the planets, their magnitudes, apogees, perigees, eccentricities, how far distant from the earth, the bigness, thickness, compass of the firmament, each star… by those curious helps of glasses, astrolabes, sextants, quadrants…",
      "sourceNote": "Verbatim original English (Part II, Sect. 2, Memb. 4: Exercise Rectified)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/10800"
    },
    {
      "author": "Margaret Cavendish (1666)",
      "work": "The Description of a New World, Called The Blazing-World, To the Reader",
      "excerpt": "…though I cannot be Henry the Fifth, or Charles the Second; yet, I will endeavour to be, Margaret the First: and, though I have neither Power, Time nor Occasion, to be a great Conqueror, like Alexander, or Cesar; yet, rather than not be Mistress of a World, since Fortune and the Fates would give me none, I have made One of my own.",
      "sourceNote": "Verbatim original English (1668 ed., To the Reader)",
      "sourceUrl": "https://www.gutenberg.org/ebooks/51783"
    }
  ],
  "languages": [
    {
      "author": "Jean-François Champollion (1824)",
      "work": "Précis du système hiéroglyphique des anciens Égyptiens",
      "excerpt": "Hieroglyphic writing is a complex system, a script at once figurative, symbolic, and phonetic, in one and the same text, one and the same phrase, I would almost say in the same word.",
      "sourceNote": "Direct translation of verified French original (Précis du système hiéroglyphique, 1824, Conclusions générales, § 9)",
      "sourceUrl": "https://archive.org/details/b29348754_0001"
    },
    {
      "author": "Wilhelm von Humboldt (1836)",
      "work": "Über die Verschiedenheit des menschlichen Sprachbaues",
      "excerpt": "Language is the formative organ of thought. Intellectual activity, entirely mental, entirely internal, and to some extent passing without trace, becomes through sound in speech external and perceptible to the senses.",
      "sourceNote": "Direct translation of verified German original (Einleitung über die Verschiedenheit des menschlichen Sprachbaues, 1836)",
      "sourceUrl": "https://archive.org/details/berdiekawisprac00buscgoog"
    },
    {
      "author": "Sir William Jones (1786)",
      "work": "Third Anniversary Discourse, on the Hindus",
      "excerpt": "The Sanscrit language … is of a wonderful structure; more perfect than the Greek, more copious than the Latin, … yet bearing to both of them a stronger affinity … than could possibly have been produced by accident; so strong indeed, that no philologer could examine them all three, without believing them to have sprung from some common source…",
      "sourceNote": "Verbatim original English, long-s modernized (Third Anniversary Discourse, 1786; Works of Sir William Jones, Vol. 3, p. 34)",
      "sourceUrl": "https://archive.org/details/b33486967_0003"
    },
    {
      "author": "Ferdinand de Saussure (1879)",
      "work": "Mémoire sur le système primitif des voyelles dans les langues indo-européennes",
      "excerpt": "But if, on reaching the end of the field thus circumscribed, the picture of Indo-European vocalism has been modified little by little before our eyes and we see it group itself entirely around a, … it is clear that in fact it is the vowel system as a whole that will have entered the radius of our observation…",
      "sourceNote": "Direct translation of verified French original (Mémoire sur le système primitif des voyelles, 1879, Ch. I, p. 1)",
      "sourceUrl": "https://archive.org/details/memoiresurlesyst00saus"
    },
    {
      "author": "Gottfried Wilhelm Leibniz (1677)",
      "work": "Dialogus de connexione inter res et verba",
      "excerpt": "For although characters are arbitrary, their use and connection nevertheless have something that is not arbitrary, namely a certain proportion between characters and things, and the relations among different characters expressing the same things. And this proportion or relation is the foundation of truth.",
      "sourceNote": "Direct translation of verified Latin original (Dialogus, Aug. 1677; Die philosophischen Schriften, Vol. 7, 1890, p. 192)",
      "sourceUrl": "https://archive.org/details/11172348bsb"
    },
    {
      "author": "Jacob Grimm (1848)",
      "work": "Geschichte der deutschen Sprache",
      "excerpt": "The law runs simply thus: the media of each of the three organs passes into tenuis, the tenuis into aspirata, and the aspirata back again into media. With that the cycle is completed, and would have to begin anew in the same manner.",
      "sourceNote": "Direct translation of verified German original (Geschichte der deutschen Sprache, Vol. 1, Ch. XVI: Die Lautverschiebung)",
      "sourceUrl": "https://archive.org/details/10703843bsb"
    },
    {
      "author": "John Wilkins (1668)",
      "work": "An Essay towards a Real Character, and a Philosophical Language",
      "excerpt": "The reducing of all things and notions, to such kind of Tables, as are here proposed (were it as compleatly done as it might be) would prove the shortest and plainest way for the attainment of real Knowledge, that hath been yet offered to the World.",
      "sourceNote": "Verbatim original English (Epistle Dedicatory to the Royal Society, 1668)",
      "sourceUrl": "https://en.wikisource.org/wiki/An_Essay_towards_a_Real_Character,_and_a_Philosophical_Language/Epistle"
    }
  ],
  "statistics": [
    {
      "author": "Pierre-Simon Laplace (1814)",
      "work": "A Philosophical Essay on Probabilities",
      "excerpt": "Given for one instant an intelligence which could comprehend all the forces by which nature is animated … it would embrace in the same formula the movements of the greatest bodies of the universe and those of the lightest atom; for it, nothing would be uncertain and the future, as the past, would be present to its eyes.",
      "sourceNote": "Verbatim public-domain translation by F. W. Truscott & F. L. Emory (1902), verified against 1814 French original",
      "sourceUrl": "https://archive.org/details/philosophicaless00lapluoft"
    },
    {
      "author": "Thomas Bayes (1763)",
      "work": "An Essay towards solving a Problem in the Doctrine of Chances",
      "excerpt": "Given the number of times in which an unknown event has happened and failed: Required the chance that the probability of its happening in a single trial lies somewhere between any two degrees of probability that can be named.",
      "sourceNote": "Verbatim original English, long-s modernized (Philosophical Transactions of the Royal Society, Vol. 53, 1763, p. 376)",
      "sourceUrl": "https://archive.org/details/philtrans09948070"
    },
    {
      "author": "Francis Galton (1889)",
      "work": "Natural Inheritance",
      "excerpt": "I know of scarcely anything so apt to impress the imagination as the wonderful form of cosmic order expressed by the “Law of Frequency of Error.” The law would have been personified by the Greeks and deified, if they had known of it. It reigns with serenity and in complete self-effacement amidst the wildest confusion.",
      "sourceNote": "Verbatim original English (Natural Inheritance, 1889, Ch. V, p. 66)",
      "sourceUrl": "https://archive.org/details/naturalinherita00galtgoog"
    },
    {
      "author": "Bernhard Riemann (1859)",
      "work": "Ueber die Anzahl der Primzahlen unter einer gegebenen Grösse",
      "excerpt": "It is very probable that all the roots are real. One would of course wish for a rigorous proof of this; I have, however, after some fleeting futile attempts, provisionally put aside the search for such a proof, since it appeared unnecessary for the immediate objective of my investigation.",
      "sourceNote": "Direct translation of verified German original (Monatsberichte der Königlich Preußischen Akademie zu Berlin, Nov. 1859)",
      "sourceUrl": "https://de.wikisource.org/wiki/%C3%9Cber_die_Anzahl_der_Primzahlen_unter_einer_gegebenen_Gr%C3%B6%C3%9Fe"
    },
    {
      "author": "Bernhard Riemann (1854)",
      "work": "Ueber die Hypothesen, welche der Geometrie zu Grunde liegen",
      "excerpt": "Now it seems that the empirical notions on which the metrical determinations of space are founded … cease to be valid for the infinitely small. We are therefore quite at liberty to suppose that the metric relations of space in the infinitely small do not conform to the hypotheses of geometry…",
      "sourceNote": "Verbatim translation by William Kingdon Clifford (Nature, Vol. 8, 1873; Mathematical Papers, 1882)",
      "sourceUrl": "https://archive.org/details/mathematicalpap00clifgoog"
    },
    {
      "author": "Leonhard Euler (1748)",
      "work": "Introductio in Analysin Infinitorum",
      "excerpt": "A variable quantity therefore encompasses within itself absolutely all numbers, both affirmative and negative, both integers and fractions, both rational and irrational and transcendental. Nay, even zero and imaginary numbers are not excluded from the meaning of a variable quantity.",
      "sourceNote": "Direct translation of verified Latin original (Introductio in Analysin Infinitorum, Vol. 1, 1748, Ch. I, § 2)",
      "sourceUrl": "https://archive.org/details/bub_gb_jQ1bAAAAQAAJ"
    },
    {
      "author": "Carl Friedrich Gauss (1809)",
      "work": "Theoria Motus Corporum Coelestium",
      "excerpt": "Wherefore, the most probable system of values of the quantities … will be that in which … the sum of the squares of the differences between the actually observed and computed values multiplied by numbers that measure the degree of precision, is a minimum.",
      "sourceNote": "Verbatim translation by Charles Henry Davis (Theory of the Motion of the Heavenly Bodies, 1857, Book II, § 3, Art. 179)",
      "sourceUrl": "https://archive.org/details/theoryofmotionof00gaus"
    },
    {
      "author": "Jakob Bernoulli (1713)",
      "work": "Ars Conjectandi, Part IV",
      "excerpt": "That is morally certain whose probability nearly equals complete certainty, so that the deficiency cannot be perceived; conversely, that is morally impossible which has only so much probability as the morally certain lacks for absolute certainty.",
      "sourceNote": "Direct translation of verified Latin original (Ars Conjectandi, 1713, Pars Quarta, Ch. I)",
      "sourceUrl": "https://archive.org/details/jacobibernoulli00bern"
    },
    {
      "author": "Abraham de Moivre (1733)",
      "work": "Approximatio ad Summam Terminorum Binomii (The Doctrine of Chances)",
      "excerpt": "Altho’ the Solution of Problems of Chance often require that several Terms of the Binomial … be added together, nevertheless in very high Powers the thing appears so laborious, and of so great difficulty, that few people have undertaken that Task…",
      "sourceNote": "Verbatim authorial English translation of 1733 Latin tract (The Doctrine of Chances, 3rd ed., 1756, p. 243)",
      "sourceUrl": "https://archive.org/details/bim_eighteenth-century_the-doctrine-of-chances_moivre-abraham-de_1756"
    },
    {
      "author": "Siméon Denis Poisson (1837)",
      "work": "Recherches sur la probabilité des jugements",
      "excerpt": "Things of every kind are subject to a universal law that we may call the law of large numbers. It consists in this: if one observes very considerable numbers of events of the same nature, depending on constant causes and on causes that vary irregularly, … one will find between these numbers ratios that are very nearly constant.",
      "sourceNote": "Direct translation of verified French original (Recherches sur la probabilité des jugements, 1837, Préambule, p. 7)",
      "sourceUrl": "https://archive.org/details/recherchessurlap00pois"
    },
    {
      "author": "Adolphe Quetelet (1835)",
      "work": "A Treatise on Man and the Development of his Faculties",
      "excerpt": "The social man, whom I here consider, resembles the centre of gravity in bodies: he is the centre around which oscillate the social elements—in fact, so to speak, he is a fictitious being, for whom every thing proceeds conformably to the medium results obtained for society in general.",
      "sourceNote": "Verbatim translation by Robert Knox (1842) of Sur l’homme et le développement de ses facultés (1835)",
      "sourceUrl": "https://archive.org/details/treatiseonmandev00quet"
    },
    {
      "author": "Georg Cantor (1883)",
      "work": "Grundlagen einer allgemeinen Mannigfaltigkeitslehre",
      "excerpt": "Every superfluous restriction of the impulse toward mathematical inquiry seems to me to bring with it a far greater danger, all the greater inasmuch as no justification whatever can be drawn for it from the nature of the science; for the very essence of mathematics lies precisely in its freedom.",
      "sourceNote": "Direct translation of verified German original (Mathematische Annalen, Vol. 21, 1883, § 8, p. 564)",
      "sourceUrl": "https://doi.org/10.1007/BF01446819"
    },
    {
      "author": "Richard Dedekind (1888)",
      "work": "Was sind und was sollen die Zahlen?",
      "excerpt": "My principal answer to the question posed in the title of this work reads: numbers are free creations of the human mind; they serve as a means of apprehending more easily and more sharply the diversity of things.",
      "sourceNote": "Direct translation of verified German original (Was sind und was sollen die Zahlen?, Vorwort, 1888)",
      "sourceUrl": "https://archive.org/details/wassindundwasso00dedegoog"
    },
    {
      "author": "Henri Poincaré (1899)",
      "work": "Les méthodes nouvelles de la mécanique céleste, Vol. III",
      "excerpt": "One may try to picture the figure formed by these two curves and their infinitely many intersections, each corresponding to a doubly asymptotic solution; these intersections form a kind of trellis, tissue, or mesh with infinitely tight loops; neither curve may ever intersect itself, yet it must fold back upon itself in a very complex manner…",
      "sourceNote": "Direct translation of verified French original (Les méthodes nouvelles de la mécanique céleste, Vol. 3, 1899, § 397)",
      "sourceUrl": "https://archive.org/details/lesmthodesnouv03poin"
    },
    {
      "author": "Augusta Ada King, Countess of Lovelace (1843)",
      "work": "Notes on Sketch of the Analytical Engine",
      "excerpt": "Nothing of the sort exists in the Difference Engine. We may say most aptly that the Analytical Engine weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves. Here, it seems to us, resides much more of originality than the Difference Engine can be fairly entitled to claim.",
      "sourceNote": "Verbatim original English (Note A to Menabrea’s Sketch of the Analytical Engine, Scientific Memoirs, Vol. 3, 1843)",
      "sourceUrl": "https://en.wikisource.org/wiki/Scientific_Memoirs/3/Sketch_of_the_Analytical_Engine_invented_by_Charles_Babbage,_Esq./Notes_by_the_Translator"
    },
    {
      "author": "Sofía Kovalevskaya (1889)",
      "work": "Sur le problème de la rotation d’un corps solide autour d’un point fixe",
      "excerpt": "Hitherto one had succeeded in integrating these equations in only two special cases: … the case of Poisson (or Euler) … and the case of Lagrange… The six quantities … are in these two cases single-valued functions of time, having no singularities other than poles for all finite values of the variable.",
      "sourceNote": "Direct translation of verified French original (Acta Mathematica, Vol. 12, 1889, pp. 177–178)",
      "sourceUrl": "https://archive.org/details/actamathematica14lefgoog"
    }
  ],
  "civil": [
    {
      "author": "Galileo Galilei (1638)",
      "work": "Dialogues Concerning Two New Sciences",
      "excerpt": "From what has already been demonstrated, you can plainly see the impossibility of increasing the size of structures to vast dimensions either in art or in nature; likewise the impossibility of building ships, palaces, or temples of enormous size in such a way that their oars, yards, beams, iron-bolts, … will hold together…",
      "sourceNote": "Verbatim public-domain translation by Henry Crew & Alfonso de Salvio (1914) of Discorsi (1638), First Day",
      "sourceUrl": "https://archive.org/details/dialoguesconcern00galiuoft"
    },
    {
      "author": "Vitruvius (trans. Joseph Gwilt, 1826)",
      "work": "De Architectura, Book I",
      "excerpt": "All these should possess strength, utility, and beauty. Strength arises from carrying down the foundations to a good solid bottom, and from making a proper choice of materials without parsimony. Utility arises from a judicious distribution of the parts, so that their purposes be duly answered…",
      "sourceNote": "Verbatim translation by Joseph Gwilt (The Architecture of Marcus Vitruvius Pollio, 1826, Book I, Ch. III)",
      "sourceUrl": "https://archive.org/details/architectureofma00vitruoft"
    },
    {
      "author": "Sextus Julius Frontinus (c. 97)",
      "work": "De Aquaeductu Urbis Romae",
      "excerpt": "Will anybody compare the idle Pyramids, or those other useless though much renowned works of the Greeks with these aqueducts, with these many indispensable structures?",
      "sourceNote": "Verbatim translation by Clemens Herschel (The Two Books on the Water Supply of the City of Rome, 1899, Book I, § 16)",
      "sourceUrl": "https://archive.org/details/twobooksonwater00frongoog"
    },
    {
      "author": "Leonardo da Vinci (c. 1508)",
      "work": "The Literary Works of Leonardo da Vinci (On Water)",
      "excerpt": "Observe the motion of the surface of the water which resembles that of hair, … of which one goes on with the flow of the surface, the other forms the lines of the eddies; thus the water forms eddying whirlpools one part of which are due to the impetus of the principal current and the other to the incidental motion and return flow.",
      "sourceNote": "Verbatim translation by Jean Paul Richter (The Literary Works of Leonardo da Vinci, Vol. 1, 1883, No. 389)",
      "sourceUrl": "https://archive.org/details/literaryworksofl01leonuoft"
    },
    {
      "author": "Daniel Bernoulli (1738)",
      "work": "Hydrodynamica",
      "excerpt": "As I was the first to reflect upon these matters, so with the most wished-for success I added a new branch to the theory of waters, which, because it considers at once both the motion and the pressure of fluids, seemed most aptly to be called hydraulico-statics.",
      "sourceNote": "Direct translation of verified Latin original (Hydrodynamica, 1738, Sectio I, § 14)",
      "sourceUrl": "https://archive.org/details/bub_gb_VP5xrx373N4C"
    },
    {
      "author": "Leonhard Euler (1757)",
      "work": "Sur la force des colonnes",
      "excerpt": "The question is to determine the weight that a column can support without being subject to bending. The rule I have found concerns columns that are equally strong throughout their length; … whence one sees that this weight follows the inverse ratio of the square of the height of the column.",
      "sourceNote": "Direct translation of verified French original (Sur la force des colonnes, Berlin Academy Memoirs, E238, § I)",
      "sourceUrl": "https://archive.org/details/euler-e238"
    },
    {
      "author": "Charles-Augustin de Coulomb (1773)",
      "work": "Essai sur une application des règles de maximis et minimis",
      "excerpt": "Finally, this Essay concludes by seeking the dimensions of vaults, their points of rupture, and the limits that circumscribe their state of rest, when cohesion and friction contribute to their stability.",
      "sourceNote": "Direct translation of verified French original (Essai sur une application des règles de maximis et minimis, 1773/1821)",
      "sourceUrl": "https://archive.org/details/thoriedesmachin00coulgoog"
    },
    {
      "author": "Claude-Louis Navier (1822)",
      "work": "Mémoire sur les lois du mouvement des fluides",
      "excerpt": "According to the notions set forth above, it is necessary to admit the existence of new molecular forces, which are developed by the state of motion of the fluid. The search for the analytical expressions of these forces is the principal object proposed in the composition of this memoir.",
      "sourceNote": "Direct translation of verified French original (Mémoire sur les lois du mouvement des fluides, read 1822, pub. 1827, § III)",
      "sourceUrl": "https://fr.wikisource.org/wiki/M%C3%A9moire_sur_les_lois_du_mouvement_des_fluides/III"
    },
    {
      "author": "John Smeaton (1791)",
      "work": "A Narrative of the Building of the Edystone Lighthouse",
      "excerpt": "On this occasion, the natural figure of the waist or bole of a large spreading Oak, presented itself to my imagination. … Connected with its roots, which lie hid below ground, it rises from the surface thereof with a large swelling base, which at the height of one diameter is generally reduced by an elegant curve, concave to the eye…",
      "sourceNote": "Verbatim original English, long-s modernized (Narrative of the Building of the Edystone Lighthouse, 1791, Book I, § 65, p. 42)",
      "sourceUrl": "https://archive.org/details/narrativeofbuild0000smea"
    },
    {
      "author": "John Augustus Roebling (1855)",
      "work": "Final Report on the Niagara Railway Suspension Bridge",
      "excerpt": "The means employed are: Weight, girders, trusses, and stays. With these any degree of stiffness can be insured, to resist either the action of trains or the violence of storms, or even hurricanes; … And I will here observe, that no suspension bridge is safe without some of these appliances.",
      "sourceNote": "Verbatim original English (Final Report on the Niagara Bridge, 1855; Papers and Practical Illustrations, 1856)",
      "sourceUrl": "https://archive.org/details/paperspracticali00roeb"
    },
    {
      "author": "Alexander von Humboldt (1845)",
      "work": "Cosmos: A Sketch of a Physical Description of the Universe",
      "excerpt": "In considering the study of physical phenomena, … we find its noblest and most important result to be a knowledge of the chain of connection, by which all natural forces are linked together, and made mutually dependent upon each other; and it is the perception of these relations that exalts our views and ennobles our enjoyments.",
      "sourceNote": "Verbatim translation by E. C. Otté (1849) of Kosmos, Vol. 1 (1845), Introduction",
      "sourceUrl": "https://archive.org/details/b29328895_0001"
    },
    {
      "author": "George Perkins Marsh (1864)",
      "work": "Man and Nature; or, Physical Geography as Modified by Human Action",
      "excerpt": "Man is everywhere a disturbing agent. Wherever he plants his foot, the harmonies of nature are turned to discords. The proportions and accommodations which insured the stability of existing arrangements are overthrown.",
      "sourceNote": "Verbatim original English (Man and Nature, 1864, Ch. I, p. 36)",
      "sourceUrl": "https://archive.org/details/manandnatureorp01marsgoog"
    },
    {
      "author": "Gustave Eiffel (1887)",
      "work": "Réponse à la protestation des artistes (Le Temps, 14 février 1887)",
      "excerpt": "Are not the true conditions of strength always in conformity with the secret conditions of harmony? The first principle of architectural aesthetics is that the essential lines of a monument be determined by its perfect adaptation to its purpose.",
      "sourceNote": "Direct translation of verified French original (Le Temps, 14 February 1887)",
      "sourceUrl": "https://fr.wikisource.org/wiki/R%C3%A9ponse_de_Gustave_Eiffel_%C3%A0_la_protestation_des_artistes_du_14_f%C3%A9vrier_1887"
    }
  ],
  "psychology": [
    {
      "author": "William James (1890)",
      "work": "The Principles of Psychology",
      "excerpt": "Consciousness, then, does not appear to itself chopped up in bits. Such words as 'chain' or 'train' do not describe it fitly as it presents itself in the first instance. It is nothing jointed; it flows. A 'river' or a 'stream' are the metaphors by which it is most naturally described.",
      "sourceNote": "The Principles of Psychology, Vol. I, Ch. IX ('The Stream of Thought'), p. 239 (New York: Henry Holt and Co., 1890)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_Principles_of_Psychology_(James)/Chapter_9"
    },
    {
      "author": "Hermann von Helmholtz (1857)",
      "work": "On the Physiological Causes of Harmony in Music",
      "excerpt": "The sensations of our nerves of sense are mere symbols indicating certain external objects, and it is usually only after considerable practice that we acquire the power of drawing correct conclusions from our sensations respecting the corresponding objects.",
      "sourceNote": "Popular Lectures on Scientific Subjects, Lecture III (delivered 1857), trans. E. Atkinson (London: Longmans, Green, and Co., 1873), p. 81",
      "sourceUrl": "https://archive.org/details/popularlectureso00helm"
    },
    {
      "author": "Gustav Theodor Fechner (1860)",
      "work": "Elemente der Psychophysik",
      "excerpt": "This result—the belonging together of the arithmetical series of sensations and the geometrical series of stimuli—is not bound to the particular units chosen here; rather, in general, to every arithmetical series of sensations, even with other units and another difference, there corresponds a geometrical series of stimulus values.",
      "sourceNote": "Translated from the verbatim German original (Elemente der Psychophysik, Vol. II, Ch. XVII, p. 57, Leipzig: Breitkopf und Härtel, 1860)",
      "sourceUrl": "https://archive.org/details/10255089"
    },
    {
      "author": "Ernst Heinrich Weber (1846)",
      "work": "Der Tastsinn und das Gemeingefühl",
      "excerpt": "The apprehension of the ratios of whole magnitudes, without having measured the magnitudes by a smaller scale and learned the absolute difference between the two, is an exceedingly interesting psychological phenomenon. In music we apprehend tone ratios… and just so do we apprehend magnitudes of sensation or force in comparing weights.",
      "sourceNote": "Translated from the verbatim German original (Der Tastsinn und das Gemeingefühl, 1846; Ostwald’s Klassiker ed., Leipzig: Wilhelm Engelmann, p. 147)",
      "sourceUrl": "https://archive.org/details/tastsinnundgemei00webe"
    },
    {
      "author": "Wilhelm Wundt (1874)",
      "work": "Grundzüge der physiologischen Psychologie",
      "excerpt": "In traversing the paths between inner and outer life, physiological psychology takes first of all those that lead from without inward. It begins with physiological processes and seeks to demonstrate how these influence the domain of inner observation; only in the second place stand for it the reactions which outer being receives from inner being.",
      "sourceNote": "Translated from the verbatim German original (Grundzüge der physiologischen Psychologie, Einleitung, p. 2, Leipzig: Wilhelm Engelmann, 1874)",
      "sourceUrl": "https://archive.org/details/grundzgederphy00wund"
    },
    {
      "author": "Hermann Ebbinghaus (1885)",
      "work": "Über das Gedächtnis (Memory: A Contribution to Experimental Psychology)",
      "excerpt": "Mental states of every kind,—sensations, feelings, ideas,—which were at one time present in consciousness and then have disappeared from it, have not with their disappearance absolutely ceased to exist. … in a certain manner they continue to exist, stored up, so to speak, in the memory.",
      "sourceNote": "Memory: A Contribution to Experimental Psychology, Ch. I, §1, trans. Henry A. Ruger and Clara E. Bussenius (New York: Teachers College, Columbia University, 1913; German original 1885)",
      "sourceUrl": "https://en.wikisource.org/wiki/Memory:_A_Contribution_to_Experimental_Psychology/Chapter_1"
    },
    {
      "author": "Santiago Ramón y Cajal (1894)",
      "work": "The Croonian Lecture: La fine structure des centres nerveux",
      "excerpt": "The nerve cells constitute units, the neurons of Waldeyer, whose reciprocal relations consist in true articulations. … The cells are polarized, that is to say, the nervous current always enters through the protoplasmic apparatus or the cell body, and exits through the axis-cylinder, which transmits it to a new protoplasmic apparatus.",
      "sourceNote": "Translated from the verbatim French original (Proceedings of the Royal Society of London, Vol. 55, March 8, 1894, p. 465)",
      "sourceUrl": "https://archive.org/details/per_proceedings-of-the-royal-society-of-london_proceedings-of-the-_january-18-april-26-1894_55"
    },
    {
      "author": "Philippe Pinel (1801)",
      "work": "Traité médico-philosophique sur l’aliénation mentale (A Treatise on Insanity)",
      "excerpt": "…men of little knowledge and less humanity… have been permitted to exercise towards their innocent prisoners a most arbitrary system of cruelty and violence; while experience affords ample and daily proofs of the happier effects of a mild, conciliating treatment, rendered effective by steady and dispassionate firmness.",
      "sourceNote": "A Treatise on Insanity, Section II, trans. D. D. Davis, M.D. (Sheffield/London: Cadell and Davies, 1806, p. 66; French original 1801)",
      "sourceUrl": "https://archive.org/details/treatiseoninsani00pine"
    },
    {
      "author": "Pierre Janet (1893)",
      "work": "État mental des hystériques",
      "excerpt": "They were for us simply the manifestation of a great distraction, of a narrowing of the field of consciousness incapable of containing all psychological phenomena. … It is quite evident, even in the normal man, that a mind absorbed by an obsessive thought is less able to perceive new sensations and images.",
      "sourceNote": "Translated from the verbatim French original (État mental des hystériques: les stigmates mentaux, Part II, Ch. I, Paris: Rueff et Cie, 1893–1894)",
      "sourceUrl": "https://archive.org/details/etatmentaldeshy00janegoog"
    },
    {
      "author": "Franz Brentano (1874)",
      "work": "Psychologie vom empirischen Standpunkte",
      "excerpt": "Every mental phenomenon is characterized by what the Scholastics of the Middle Ages called the intentional (or mental) inexistence of an object… In presentation something is presented, in judgment something is affirmed or denied, in love loved, in hate hated, in desire desired.",
      "sourceNote": "Translated from the verbatim German original (Psychologie vom empirischen Standpunkte, Vol. I, Book II, Ch. 1, §5, p. 115, Leipzig: Duncker & Humblot, 1874)",
      "sourceUrl": "https://archive.org/details/11170901"
    },
    {
      "author": "Thomas Willis (1664)",
      "work": "Cerebri Anatome (The Anatomy of the Brain)",
      "excerpt": "The reason of this difference seems to be; because placed in a more perfect brain, such as is in Man and four-footed Beasts, the animal Spirits have both their birth and exercise; viz. they are procreated in its Cortical or shelly part, and in its medullary… they are circulated and variously expanded for the acting of their faculties.",
      "sourceNote": "Dr. Willis’s Practice of Physick, Treatise VI: Of the Anatomy of the Brain, trans. Samuel Pordage (London: T. Dring, C. Harper, and J. Leigh, 1684; Latin original 1664)",
      "sourceUrl": "https://archive.org/details/b30324105_0003"
    },
    {
      "author": "Johannes Peter Müller (1838)",
      "work": "Handbuch der Physiologie des Menschen (Elements of Physiology)",
      "excerpt": "The same external cause also gives rise to different sensations in each sense, according to the special endowments of its nerve. The mechanical influence of a blow, concussion, or pressure excites, for example, in the eye the sensation of light and colours.",
      "sourceNote": "Elements of Physiology, Vol. II, Book V ('Of the Senses', Preliminary Considerations, Law III), trans. William Baly (London: Taylor and Walton, 1838–1842)",
      "sourceUrl": "https://archive.org/details/b21307039_0002"
    },
    {
      "author": "Franciscus Cornelis Donders (1868)",
      "work": "Die Schnelligkeit psychischer Processe",
      "excerpt": "Here the physiological time was determined for simple reaction to light and for differential reaction to red and to white light. … The decision of a dilemma and of the corresponding signal required more time here than in the preceding experiments: on average for five persons it amounted to 0.154 seconds.",
      "sourceNote": "Translated from the verbatim German original (Archiv für Anatomie, Physiologie und wissenschaftliche Medicin, 1868, p. 666)",
      "sourceUrl": "https://archive.org/details/archivfranatom1868leip"
    },
    {
      "author": "Emil Kraepelin (1899)",
      "work": "Psychiatrie: Ein Lehrbuch für Studirende und Aerzte",
      "excerpt": "Today, indeed, the example of dementia paralytica alone should teach that there are simply no isolated infallible signs in the domain of insanity, but that only the total clinical picture of a case in its development from beginning to end can justify uniting it with other observations of the same kind.",
      "sourceNote": "Translated from the verbatim German original (Psychiatrie: Ein Lehrbuch für Studirende und Aerzte, 6th ed., Vol. II, 'Die Eintheilung der Seelenstörungen', p. 4, Leipzig: J. A. Barth, 1899)",
      "sourceUrl": "https://archive.org/details/psychiatrieeinle02krae"
    },
    {
      "author": "Hippocrates of Kos (c. 400 BCE)",
      "work": "De Morbo Sacro (On the Sacred Disease)",
      "excerpt": "And men ought to know that from nothing else but thence… come joys, delights, laughter and sports, and sorrows, griefs, despondency, and lamentations. And by this, in an especial manner, we acquire wisdom and knowledge, and see and hear, and know what are foul and what are fair, what are bad and what are good…",
      "sourceNote": "The Genuine Works of Hippocrates, Vol. II, On the Sacred Disease, trans. Francis Adams (London: Sydenham Society, 1849), p. 853 ('thence' referring to the brain)",
      "sourceUrl": "https://archive.org/details/b33291408_0004"
    },
    {
      "author": "Julien Offray de La Mettrie (1747)",
      "work": "L’Homme Machine",
      "excerpt": "The human body is a machine which winds its own springs: the living image of perpetual motion. Nourishment keeps up what fever excites. Without it, the soul languishes, falls into fury, and dies dejected. It is a taper whose light flares up at the very moment it goes out.",
      "sourceNote": "Translated from the verbatim French original (L’Homme Machine, Leyde: Élie Luzac, 1748 [composed 1747])",
      "sourceUrl": "https://fr.wikisource.org/wiki/L%E2%80%99Homme_machine_(1748)/L%E2%80%99Homme_machine"
    },
    {
      "author": "Alexander Bain (1873)",
      "work": "Mind and Body: The Theories of Their Relation",
      "excerpt": "For every act of memory, every exercise of bodily aptitude, every habit, recollection, train of ideas, there is a specific grouping, or co-ordination, of sensations and movements, by virtue of specific growths in the cell junctions.",
      "sourceNote": "Mind and Body: The Theories of Their Relation, Ch. V ('The Intellect'), p. 91 (New York: D. Appleton and Co., 1873)",
      "sourceUrl": "https://archive.org/details/bub_gb_gzGisoh8KRoC"
    }
  ],
  "sds": [
    {
      "author": "Marquis de Condorcet (1785)",
      "work": "Essai sur l’application de l’analyse à la probabilité des décisions rendues à la pluralité des voix",
      "excerpt": "It remains for us to give one final example: the case of an election among three candidates, whom we shall call A, B, C. … The third, formed of the three propositions A is better than B, C is better than A, B is better than C, is evidently such that from any two of the three propositions… results a conclusion contrary to the third.",
      "sourceNote": "Translated from the verbatim French original (Essai sur l’application de l’analyse…, Discours préliminaire, pp. lvi–lvii, Paris: Imprimerie Royale, 1785)",
      "sourceUrl": "https://archive.org/details/essaisurlapplica00cond"
    },
    {
      "author": "Adam Smith (1759)",
      "work": "The Theory of Moral Sentiments",
      "excerpt": "How selfish soever man may be supposed, there are evidently some principles in his nature, which interest him in the fortune of others, and render their happiness necessary to him, though he derives nothing from it except the pleasure of seeing it.",
      "sourceNote": "The Theory of Moral Sentiments, Part I, Section I, Ch. I ('Of Sympathy'), §1 (London: A. Millar, 1759)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_Theory_of_Moral_Sentiments/Part_I"
    },
    {
      "author": "Daniel Bernoulli (1738)",
      "work": "Specimen Theoriae Novae de Mensura Sortis",
      "excerpt": "Value must not be estimated from the price of a thing, but from the utility that each person derives from it. Price is estimated from the thing itself and is the same for all, utility from each one's condition. Thus without doubt a gain of a thousand ducats matters more to a poor man than to a rich one, though the price is the same for both.",
      "sourceNote": "Translated from the verbatim Latin original (Commentarii Academiae Scientiarum Imperialis Petropolitanae, Tomus V, §3, p. 176, St. Petersburg, 1738)",
      "sourceUrl": "https://archive.org/details/SpecimenTheoriaeNovaeDeMensuraSortis"
    },
    {
      "author": "Charles-Louis de Secondat, Baron de Montesquieu (1748)",
      "work": "De l’esprit des lois (The Spirit of Laws)",
      "excerpt": "It is there only when there is no abuse of power: but constant experience shews us, that every man invested with power is apt to abuse it; he pushes on till he comes to the utmost limit. … To prevent the abuse of power, it is necessary that by the very disposition of things power should be a check to power.",
      "sourceNote": "The Spirit of Laws, Vol. I, Book XI, Ch. IV, trans. Thomas Nugent (London: J. Nourse and P. Vaillant, 1758; French original 1748)",
      "sourceUrl": "https://en.wikisource.org/wiki/The_Spirit_of_Laws_(1758)/Book_XI"
    },
    {
      "author": "Antoine Augustin Cournot (1838)",
      "work": "Recherches sur les principes mathématiques de la théorie des richesses",
      "excerpt": "But these successive reactions, far from bringing both producers nearer to the original condition [of monopoly], will separate them further and further from it. In other words, this condition is not one of stable equilibrium; and, although the most favourable for both producers, it can only be maintained by means of a formal engagement…",
      "sourceNote": "Researches into the Mathematical Principles of the Theory of Wealth, Ch. VII ('Of the Competition of Producers'), §44, p. 83, trans. Nathaniel T. Bacon (New York: Macmillan, 1897; French original 1838)",
      "sourceUrl": "https://archive.org/details/bub_gb_AGoGpyJY_SAC"
    },
    {
      "author": "Francis Ysidro Edgeworth (1881)",
      "work": "Mathematical Psychics",
      "excerpt": "Contract without competition is indeterminate… Contract with perfect competition is perfectly determinate… Contract with more or less perfect competition is less or more indeterminate. … Exchange of two commodities is a particular case of this kind of contract.",
      "sourceNote": "Mathematical Psychics: An Essay on the Application of Mathematics to the Moral Sciences, Part II ('Economical Calculus'), p. 20 (London: C. Kegan Paul & Co., 1881)",
      "sourceUrl": "https://archive.org/details/mathematicalpsyc00edgeuoft"
    },
    {
      "author": "William Stanley Jevons (1871)",
      "work": "The Theory of Political Economy",
      "excerpt": "The keystone of the whole Theory of Exchange, and of the principal problems in Political Economy, lies in this proposition — The ratio of exchange of any two commodities will be inversely as the final degrees of utility of the quantities of commodity available for consumption after the exchange is effected.",
      "sourceNote": "The Theory of Political Economy, Ch. IV ('Theory of Exchange'), pp. 95–96 (London: Macmillan and Co., 1871)",
      "sourceUrl": "https://archive.org/details/theoryofpolitica00jevouoft"
    },
    {
      "author": "John Stuart Mill (1843)",
      "work": "A System of Logic, Ratiocinative and Inductive",
      "excerpt": "If an instance in which the phenomenon under investigation occurs, and an instance in which it does not occur, have every circumstance in common save one, that one occurring only in the former; the circumstance in which alone the two instances differ, is the effect, or the cause, or an indispensable part of the cause, of the phenomenon.",
      "sourceNote": "A System of Logic, Ratiocinative and Inductive, Book III, Ch. VIII ('Of the Four Methods of Experimental Inquiry'), §2, Second Canon (London, 1843)",
      "sourceUrl": "https://en.wikisource.org/wiki/A_System_of_Logic,_Ratiocinative_and_Inductive/Chapter_23"
    },
    {
      "author": "Émile Durkheim (1895)",
      "work": "Les Règles de la méthode sociologique",
      "excerpt": "A social fact is every way of acting, fixed or not, capable of exercising on the individual an external constraint; or again, every way of acting which is general throughout a given society, while at the same time existing in its own right independent of its individual manifestations.",
      "sourceNote": "Translated from the verbatim French original (Les Règles de la méthode sociologique, Ch. I, 'Qu’est-ce qu’un fait social?', p. 19, Paris: Félix Alcan, 1895)",
      "sourceUrl": "https://archive.org/details/lesrglesdelam00durkuoft"
    },
    {
      "author": "Vilfredo Pareto (1897)",
      "work": "Cours d’économie politique",
      "excerpt": "In what follows, we denote by x a certain income, and by N the number of taxpayers having an income above x. … On AB let us plot the logarithms of x, on AC the logarithms of N. We are at once struck by the fact that the points thus determined have a very marked tendency to arrange themselves in a straight line.",
      "sourceNote": "Translated from the verbatim French original (Cours d’économie politique, Tome II, Book III, Ch. I, 'La courbe des revenus', §958, pp. 304–305, Lausanne: F. Rouge, 1897)",
      "sourceUrl": "https://archive.org/details/fp-0148-2"
    },
    {
      "author": "Jean-Jacques Rousseau (1755)",
      "work": "Discours sur l’origine et les fondements de l’inégalité parmi les hommes",
      "excerpt": "If a deer was to be taken, every one saw that, in order to succeed, he must abide faithfully by his post: but if a hare happened to come within the reach of any one of them, it is not to be doubted that he pursued it without scruple, and, having seized his prey, cared very little, if by so doing he caused his companions to miss theirs.",
      "sourceNote": "Discourse on the Origin of Inequality Among Men, Part II, trans. G. D. H. Cole (London: J. M. Dent, Everyman’s Library, 1913; French original 1755)",
      "sourceUrl": "https://en.wikisource.org/wiki/Discourse_on_the_Origin_of_Inequality_Among_Men/Part_II"
    }
  ],
  "architecture": [
    {
      "author": "Leon Battista Alberti (1452)",
      "work": "De Re Aedificatoria",
      "excerpt": "Yet for brevity's sake we shall define it thus: that beauty is a certain reasoned harmony of all the parts within that to which they belong, such that nothing could be added, diminished, or altered without rendering it less worthy of approval.",
      "sourceNote": "Translated from the verbatim Latin original defining concinnitas (De Re Aedificatoria Libri Decem, Book VI, Ch. 2, composed c. 1452, first printed 1485; Strasbourg ed., 1541)",
      "sourceUrl": "https://archive.org/details/dereaedificatori00albe"
    },
    {
      "author": "John Ruskin (1849)",
      "work": "The Seven Lamps of Architecture",
      "excerpt": "Therefore, when we build, let us think that we build for ever. Let it not be for present delight, nor for present use alone; let it be such work as our descendants will thank us for, and let us think, as we lay stone on stone, that a time is to come when those stones will be held sacred because our hands have touched them…",
      "sourceNote": "The Seven Lamps of Architecture, Ch. VI ('The Lamp of Memory'), §X, pp. 171–172 (London: Smith, Elder, and Co., 1849)",
      "sourceUrl": "https://archive.org/details/sevenlampsofarch00ruskrich"
    },
    {
      "author": "Étienne-Louis Boullée (1784)",
      "work": "Architecture, essai sur l’art (Cénotaphe à Newton)",
      "excerpt": "O Newton! If by the extent of your enlightenment and the sublimity of your genius you have determined the figure of the earth, I have conceived the project of enveloping you in your discovery. It is, in a way, to have enveloped you in yourself. … Following these views, I wished by the figure of the earth to characterize your sepulchre.",
      "sourceNote": "Translated from the verbatim French original (Architecture, essai sur l’art, 'À Newton', MS Français 9153, Bibliothèque nationale de France; project 1784, treatise c. 1793)",
      "sourceUrl": "https://archive.org/details/boulleestreatise0000hele"
    },
    {
      "author": "Andrea Palladio (1570)",
      "work": "I Quattro Libri dell’Architettura",
      "excerpt": "As for the beauty of an Edifice, it consists in an exact Proportion of the parts within themselves, and of each part with the whole: for a fine Building ought to appear as an entire and perfect body, wherein every member agrees with its fellow, and each so well with the whole, that it may seem absolutely necessary to the being of the same.",
      "sourceNote": "The Architecture of A. Palladio, in Four Books, Book I, Ch. I, p. 1, trans. Nicholas Du Bois / ed. Giacomo Leoni (London, 1721; Italian original 1570)",
      "sourceUrl": "https://archive.org/details/architectureofap0001pall"
    },
    {
      "author": "Eugène Viollet-le-Duc (1863)",
      "work": "Entretiens sur l’architecture (Discourses on Architecture)",
      "excerpt": "There are two ways of expressing truth in architecture: it must be true according to the programme of requirements, and true according to the methods and means of construction. … To be true according to the methods and means of construction, is to employ materials with a due regard for their qualities and capacities.",
      "sourceNote": "Discourses on Architecture, Lecture X, pp. 474–475, trans. Henry Van Brunt (Boston: James R. Osgood and Co., 1875; French original Tome I, 1863)",
      "sourceUrl": "https://archive.org/details/discoursesonarch00violuoft"
    },
    {
      "author": "Gottfried Semper (1851)",
      "work": "Die vier Elemente der Baukunst",
      "excerpt": "Around the hearth the first groups assembled… It is the first and most important, the moral element of architecture. Around it group three other elements, as it were the protective negations, the defenders against the three elements of nature hostile to the fire of the hearth: namely, the roof, the enclosure, and the mound.",
      "sourceNote": "Translated from the verbatim German original (Die vier Elemente der Baukunst, Section V, p. 55, Braunschweig: Friedrich Vieweg und Sohn, 1851)",
      "sourceUrl": "https://archive.org/details/dievierelemente00sempgoog"
    },
    {
      "author": "Rafael Guastavino (1893)",
      "work": "Essay on the Theory and History of Cohesive Construction",
      "excerpt": "…the first, or mechanical, system is that where all the pieces can be separated one by one and then rebuilt in the same or similar manner. To this class belong the pyramids of Egypt and the Greek temples, etc. In \"Cohesive Construction,\" on the contrary, the components cannot be separated without destroying the integral mass.",
      "sourceNote": "Essay on the Theory and History of Cohesive Construction, Applied Especially to the Timbrel Vault, Part II, §39, p. 46 (Boston: Ticknor and Co., 1893)",
      "sourceUrl": "https://archive.org/details/cu31924022866440"
    }
  ],
  "dietrich": [
    {
      "author": "Francis Bacon (1627)",
      "work": "New Atlantis — Salomon’s House",
      "excerpt": "The end of our foundation is the knowledge of causes, and secret motions of things; and the enlarging of the bounds of human empire, to the effecting of all things possible.",
      "sourceNote": "Verbatim from Francis Bacon, The New Atlantis (1627), speech of the Father of Salomon's House.",
      "sourceUrl": "https://en.wikisource.org/wiki/The_New_Atlantis"
    },
    {
      "author": "Paracelsus (1543)",
      "work": "Coelum Philosophorum, or Book of Vexations",
      "excerpt": "Destruction perfects that which is good; for the good cannot appear on account of that which conceals it. The good is least good whilst it is thus concealed. The concealment must be removed that so the good may be able freely to appear in its own brightness.",
      "sourceNote": "Verbatim from Arthur Edward Waite's public-domain translation in The Hermetic and Alchemical Writings of Paracelsus, Vol. I (1894), p. 5.",
      "sourceUrl": "https://archive.org/details/cu31924092287121"
    },
    {
      "author": "Helena Blavatsky (1888)",
      "work": "The Secret Doctrine, Vol. I — Proem",
      "excerpt": "An Omnipresent, Eternal, Boundless and Immutable Principle, on which all speculation is impossible, since it transcends the power of human conception and can only be dwarfed by any human expression or similitude.",
      "sourceNote": "Verbatim from Helena Petrovna Blavatsky, The Secret Doctrine, Vol. I (1888; 1893 ed.), Proem, First Fundamental Proposition.",
      "sourceUrl": "https://archive.org/details/in.ernet.dli.2015.47965"
    },
    {
      "author": "Christiaan Huygens (1698)",
      "work": "Cosmotheoros (The Celestial Worlds Discover’d)",
      "excerpt": "A Man that is of Copernicus’s Opinion, that this Earth of ours is a Planet, carry’d round and enlighten’d by the Sun, like the rest of the Planets, cannot but sometimes think, that it’s not improbable that the rest of the Planets have their Dress and Furniture, and perhaps their Inhabitants too as well as this Earth of ours…",
      "sourceNote": "Verbatim from the anonymous public-domain English translation, The Celestial Worlds Discover'd (London, 1698; 2nd ed. 1722), Book I, pp. 1–2.",
      "sourceUrl": "https://archive.org/details/b30537009_0001"
    },
    {
      "author": "Giordano Bruno (1584)",
      "work": "De l’infinito, universo et mondi",
      "excerpt": "One, therefore, is the sky, the immense space, the bosom, the universal container, the ethereal region through which the whole courses and moves. There innumerable stars, constellations, globes, suns, and earths are sensibly seen, and infinite ones are reasonably inferred.",
      "sourceNote": "Translated from the verbatim Italian original (De l'infinito, universo e mondi, 1584, Dialogo terzo: 'Uno dunque è il cielo, il spacio immenso…').",
      "sourceUrl": "https://it.wikisource.org/wiki/De_l%27infinito,_universo_e_mondi/Dialogo_terzo"
    },
    {
      "author": "Johannes Kepler (1619)",
      "work": "Harmonices Mundi, Book V, Chapter VII",
      "excerpt": "The movements of the heavens, therefore, are nothing else than a certain perennial polyphony (intelligible, not vocal), tending through dissonant tensions toward certain and prescribed cadences, each of six terms like voices, and by those notes marking out and distinguishing the immensity of time.",
      "sourceNote": "Translated from the verbatim Latin original (Harmonices Mundi, 1619, Liber V, Cap. VII; Opera Omnia, Vol. V, 1864: 'nihil aliud sunt motus coelorum, quam perennis quidam concentus…').",
      "sourceUrl": "https://archive.org/details/operaomniaedidit05kepluoft"
    },
    {
      "author": "Athanasius Kircher (1665)",
      "work": "Mundus Subterraneus",
      "excerpt": "For the Subterranean World is like a certain distilling furnace, in which fire and water conjoined—by means of spirits, vapors, and exhalations through innumerable channels into the hidden receptacles of diverse mountains and subterranean caverns, which are like so many alembics—contrive all the works of mineral nature.",
      "sourceNote": "Translated from the verbatim Latin original (Mundus Subterraneus, Tomus I, 1665: 'Est enim Subterraneus Mundus instar distillatoriae cujusdam fornacis…').",
      "sourceUrl": "https://archive.org/details/chepfl-lipr-AXC15_01"
    },
    {
      "author": "Robert Fludd (1617)",
      "work": "Utriusque Cosmi Maioris Scilicet et Minoris Metaphysica",
      "excerpt": "For the instrument of this melody, namely the machine of the world, is like a monochord, whose string, through which the concord of the parts is introduced, is the intermediate matter of the whole world. And the author in this music is the soul of the world, or essential light.",
      "sourceNote": "Translated from the verbatim Latin original (Utriusque Cosmi… Historia, Tomus I, 1617: 'Hujus namque melodiae instrumentum, machina scilicet mundi, est quasi monochordum…').",
      "sourceUrl": "https://archive.org/details/utriusquecosmima01flud"
    },
    {
      "author": "Isaac Newton (1704)",
      "work": "Opticks, Book III, Query 31",
      "excerpt": "Have not the small Particles of Bodies certain Powers, Virtues, or Forces, by which they act at a distance, not only upon the Rays of Light for reflecting, refracting, and inflecting them, but also upon one another for producing a great Part of the Phænomena of Nature?",
      "sourceNote": "Verbatim from Isaac Newton, Opticks (1704; 4th ed. 1730), Book III, Part I, Query 31.",
      "sourceUrl": "https://www.gutenberg.org/ebooks/33504"
    },
    {
      "author": "Robert Boyle (1661)",
      "work": "The Sceptical Chymist",
      "excerpt": "I now mean by Elements, as those Chymists that speak plainest do by their Principles, certain Primitive and Simple, or perfectly unmingled bodies; which not being made of any other bodies, or of one another, are the Ingredients of which all those call'd perfectly mixt Bodies are immediately compounded, and into which they are ultimately resolved…",
      "sourceNote": "Verbatim from Robert Boyle, The Sceptical Chymist (London, 1661), Part VI.",
      "sourceUrl": "https://www.gutenberg.org/ebooks/22914"
    },
    {
      "author": "Antoine-Laurent de Lavoisier (1789)",
      "work": "Traité élémentaire de chimie",
      "excerpt": "For nothing is created, either in the operations of art or in those of nature, and it may be laid down as a principle that in every operation there is an equal quantity of matter before and after the operation; that the quality and quantity of the principles remain the same, and that there are only changes and modifications.",
      "sourceNote": "Translated from the verbatim French original (Traité élémentaire de chimie, 1789, Partie I, Chapitre XIII: 'car rien ne se crée, ni dans les opérations de l’art, ni dans celles de la nature…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/Trait%C3%A9_%C3%A9l%C3%A9mentaire_de_chimie/Partie_1/Chapitre_13"
    },
    {
      "author": "Dmitri Ivanovich Mendeleev (1869)",
      "work": "On the Correlation of the Properties and Atomic Weights of the Elements",
      "excerpt": "1. The elements, if arranged according to their atomic weights, exhibit an evident periodicity of properties. … 6. We must expect the discovery of many yet unknown elements, for example, elements analogous to aluminium and silicon, whose atomic weight would be between 65 and 75.",
      "sourceNote": "Verbatim from Mendeleev's English rendering of his 1869 conclusions in his Faraday Lecture, 'The Periodic Law of the Chemical Elements,' Journal of the Chemical Society, Vol. 55 (1889), pp. 635–636.",
      "sourceUrl": "https://archive.org/details/sim_journal-of-the-chemical-society-transactions_1889_55"
    },
    {
      "author": "Bernard le Bovier de Fontenelle (1686)",
      "work": "Entretiens sur la pluralité des mondes",
      "excerpt": "All philosophy, I told her, is founded upon two things only: that we have a curious mind and poor eyes; for if you had better eyes than you have, you would see plainly whether the stars are suns that light so many worlds or whether they are not…; but we wish to know more than we see: there lies the difficulty.",
      "sourceNote": "Translated from the verbatim French original (Entretiens sur la pluralité des mondes, 1686, Premier soir: 'Toute la philosophie, lui dis-je, n’est fondée que sur deux choses…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/Entretiens_sur_la_pluralit%C3%A9_des_mondes/Premier_soir"
    },
    {
      "author": "Camille Flammarion (1862)",
      "work": "La Pluralité des mondes habités",
      "excerpt": "The time has come when man may cast off that mantle of purple in which he had hitherto proudly clothed himself, when, examining his true condition and his true grandeur, he perceives the absurdity of his former notions and no longer regards his small personality as the goal of the divine work.",
      "sourceNote": "Translated from the verbatim French original (La Pluralité des mondes habités, 1862 [2nd ed. 1864], Préface: 'L’époque est venue où l’homme peut dépouiller ce manteau de pourpre…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/La_Pluralit%C3%A9_des_mondes_habit%C3%A9s/Pr%C3%A9face"
    },
    {
      "author": "Lucius Annaeus Seneca (c. 65)",
      "work": "Naturales Quaestiones, Book VII",
      "excerpt": "A time will come when day and the diligence of a longer age will draw forth into the light those things that now lie hidden; a single lifetime does not suffice for the investigation of matters so great… A time will come when our descendants will marvel that we did not know things so plain.",
      "sourceNote": "Translated from the verbatim Latin original (Quaestiones Naturales, Liber VII, 25.4–5: 'Veniet tempus quo ista quae nunc latent in lucem dies extrahat…').",
      "sourceUrl": "https://la.wikisource.org/wiki/Quaestiones_Naturales/Liber_VII"
    },
    {
      "author": "Galileo Galilei (1610)",
      "work": "Sidereus Nuncius (The Starry Messenger)",
      "excerpt": "On the seventh day of January in the present year 1610, at the first hour of the following night, while I was viewing the heavenly stars through a spyglass, Jupiter presented himself; and having prepared for myself a most excellent instrument…, I perceived three little stars standing beside him, small indeed, yet very bright.",
      "sourceNote": "Translated from the verbatim Latin original (Sidereus Nuncius, Venice, 1610: 'Die itaque septima Ianuarii, instantis anni millesimi sexcentesimi decimi…').",
      "sourceUrl": "https://la.wikisource.org/wiki/Sidereus_Nuncius"
    },
    {
      "author": "Nicolaus Copernicus (1543)",
      "work": "De Revolutionibus Orbium Coelestium, Book I, Chapter X",
      "excerpt": "In the middle of all things, however, resides the Sun. For who, in this most beautiful temple, would place this lamp in another or better site than that from which it can illuminate the whole at once? … Thus indeed, as if seated upon a royal throne, the Sun governs the family of stars wheeling around it.",
      "sourceNote": "Translated from the verbatim Latin original (De revolutionibus orbium coelestium, 1543, Liber I, Cap. X: 'In medio vero omnium residet Sol…').",
      "sourceUrl": "https://la.wikisource.org/wiki/De_revolutionibus_orbium_coelestium/05"
    },
    {
      "author": "Emanuel Swedenborg (1734)",
      "work": "Principia Rerum Naturalium",
      "excerpt": "We observe then, that in a Simple there is an internal state tending to a spiral motion, and consequently that there is in it a like conatus or endeavour to produce it. That in the first Finite thence resulting, there is a spiral motion of the parts. The same obtains in the other elementary Finites, in all which there is thus a like principle.",
      "sourceNote": "Verbatim from Augustus Clissold's public-domain translation, The Principia; or, The First Principles of Natural Things, Vol. I (1845), Preface, p. xv.",
      "sourceUrl": "https://archive.org/details/principiaorfirs00swedgoog"
    },
    {
      "author": "Jakob Böhme (1612)",
      "work": "Aurora, oder Morgenröte im Aufgang",
      "excerpt": "But the Spirit of Man is descended, not only from the Stars and Elements, but there is hid therein a Spark of the Light and Power of God. … And as the Eye of Man sees even unto the Stars, from whence it has a finite Original and Beginning; so the Soul also sees even into the Divine Being, wherein it lives.",
      "sourceNote": "Verbatim from John Sparrow and William Law's public-domain translation in The Works of Jacob Behmen, Vol. I: The Aurora (London, 1764), Author's Preface, §§18, 25.",
      "sourceUrl": "https://archive.org/details/worksofjacobbehm01beohuoft"
    },
    {
      "author": "Heinrich Cornelius Agrippa (1531)",
      "work": "De Occulta Philosophia Libri Tres",
      "excerpt": "Seeing there is a Three-fold World — Elementary, Celestial and Intellectual — and every inferior is governed by its superior, and receiveth the influence of the virtues thereof…: Wise men conceive it no way irrational that it should be possible for us to ascend by the same degrees through each World, to the same very original World itself…",
      "sourceNote": "Verbatim from John French's public-domain translation, Three Books of Occult Philosophy (1651; ed. W. F. Whitehead, 1898), Book I, Ch. I, pp. 33–34.",
      "sourceUrl": "https://archive.org/details/cu31924028928236"
    },
    {
      "author": "Giovanni Pico della Mirandola (1486)",
      "work": "Oratio de Hominis Dignitate",
      "excerpt": "Restricted by no narrow bounds, according to your own free will, in whose power I have placed you, you shall define your nature for yourself. I have placed you at the center of the world, that from there you may more easily survey whatever is in the world.",
      "sourceNote": "Translated from the verbatim Latin original (Oratio de hominis dignitate, 1486, §§20–21: 'Tu, nullis angustiis cohercitus… Medium te mundi posui, ut circumspiceres inde comodius quicquid est in mundo.').",
      "sourceUrl": "https://la.wikisource.org/wiki/Oratio_de_hominis_dignitate"
    },
    {
      "author": "Plotinus (c. 270)",
      "work": "The Enneads, Tractate V.8 (On Intelligible Beauty)",
      "excerpt": "For all things there are transparent, and nothing is dark or resistant, but every being is manifest to every other right to its core; for light meets light. Each holds all things within itself, and again sees all things in every other…; there the sun is all the stars, and each again is the sun and all things.",
      "sourceNote": "Translated from the verbatim Greek original (Enneades V.8.4, in Plotini Opera Omnia, Vol. II, ed. F. Creuzer, 1835: 'διαφανῆ γὰρ πάντα καὶ σκοτεινὸν οὐδὲ ἀντίτυπον οὐδέν… φῶς γὰρ φωτί…').",
      "sourceUrl": "https://archive.org/details/plotinioperaomni02plotuoft"
    },
    {
      "author": "Pliny the Elder (c. 77)",
      "work": "Naturalis Historia, Book II",
      "excerpt": "Mighty men, elevated above ordinary mortals, having discovered the law of such great luminaries and freed the wretched mind of humanity, which in eclipses trembled as before crimes or some death of the stars!",
      "sourceNote": "Translated from the verbatim Latin original (Naturalis Historia, Liber II, §54: 'viri ingentes supraque mortalia, tantorum numinum lege deprehensa et misera hominum mente iam soluta…').",
      "sourceUrl": "https://la.wikisource.org/wiki/Naturalis_Historia/Liber_II"
    },
    {
      "author": "Marsilio Ficino (1489)",
      "work": "De Vita Libri Tres",
      "excerpt": "Whoever at nightfall begins long and difficult contemplations strives to draw the spirits themselves back up to the head; yet thus divided, they suffice neither for the stomach nor for the head. Most harmful of all is when, studying by lamplight after supper, we bend too intently and too long over such pursuits.",
      "sourceNote": "Translated from the verbatim Latin original (De Vita Libri Tres, Liber I, De studiosorum sanitate tuenda, 1489 [1532 ed.]: 'Quapropter quicunque eo tempore contemplationes longas & difficiles inchoat…').",
      "sourceUrl": "https://archive.org/details/hin-wel-all-00000632-001"
    },
    {
      "author": "Johannes Trithemius (1499)",
      "work": "Steganographia",
      "excerpt": "Yet I have found certain methods, many and varied, by no means (as it seems to me) to be despised, whereby I can convey the most secret intention of my mind to another who knows this art, as widely as I wish, securely and without illusion, suspicion, or detection by anyone, through open messengers or letters.",
      "sourceNote": "Translated from the verbatim Latin original (Steganographia, written c. 1499, Praefatio [1621 ed.]: 'modos tamen quosdam, multos & varios… reperi, quibus mentis meae secretissimam intentionem…').",
      "sourceUrl": "https://archive.org/details/ita-bnc-mag-00000601-001"
    }
  ],
  "engineering": [
    {
      "author": "Michael Faraday (1839)",
      "work": "Experimental Researches in Electricity, First Series",
      "excerpt": "By magnetic curves, I mean the lines of magnetic forces, however modified by the juxtaposition of poles, which would be depicted by iron filings; or those to which a very small magnetic needle would form a tangent.",
      "sourceNote": "Verbatim from Michael Faraday, Experimental Researches in Electricity, Vol. I (1839; First Series read November 1831), §114 footnote.",
      "sourceUrl": "https://en.wikisource.org/wiki/Experimental_researches_in_electricity/Explication_of_Arago%27s_magnetic_phenomena"
    },
    {
      "author": "Sadi Carnot (1824)",
      "work": "Réflexions sur la puissance motrice du feu",
      "excerpt": "Wherever there exists a difference of temperature, wherever there can be a restoration of equilibrium of the caloric, there can also be production of motive power. Water vapor is a means of realizing this power, but it is not the only one: all bodies in nature can be employed for this purpose…",
      "sourceNote": "Translated from the verbatim French original (Réflexions sur la puissance motrice du feu, 1824: 'Partout où il existe une différence de température…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/R%C3%A9flexions_sur_la_puissance_motrice_du_feu"
    },
    {
      "author": "Charles Babbage (1832)",
      "work": "On the Economy of Machinery and Manufactures",
      "excerpt": "…when the completion of a calculating engine shall have produced a substitute for the whole of the third section of computers, the attention of analysts will naturally be directed to simplifying its application, by a new discussion of the methods of converting analytical formulae into numbers.",
      "sourceNote": "Verbatim from Charles Babbage, On the Economy of Machinery and Manufactures (London, 1832), Ch. XX, 'On the Division of Mental Labour,' §245.",
      "sourceUrl": "https://www.gutenberg.org/ebooks/4238"
    },
    {
      "author": "James Clerk Maxwell (1873)",
      "work": "A Treatise on Electricity and Magnetism, Vol. II",
      "excerpt": "On the theory that light is an electromagnetic disturbance, propagated in the same medium through which other electromagnetic actions are transmitted, V must be the velocity of light… Hence the agreement or disagreement of the values of V and of v furnishes a test of the electromagnetic theory of light.",
      "sourceNote": "Verbatim from James Clerk Maxwell, A Treatise on Electricity and Magnetism, Vol. II (Oxford, 1873), Part IV, Ch. XX, §786, p. 387.",
      "sourceUrl": "https://archive.org/details/electricandmagne02maxwrich"
    },
    {
      "author": "James Clerk Maxwell (1871)",
      "work": "Theory of Heat (Limitation of the Second Law)",
      "excerpt": "Now let us suppose that such a vessel is divided into two portions, A and B, by a division in which there is a small hole, and that a being, who can see the individual molecules, opens and closes this hole, so as to allow only the swifter molecules to pass from A to B, and only the slower ones to pass from B to A.",
      "sourceNote": "Verbatim from James Clerk Maxwell, Theory of Heat (1871; 4th ed. 1875), Ch. XXII, 'Limitation of the Second Law of Thermodynamics,' p. 328.",
      "sourceUrl": "https://archive.org/details/theory-of-heat"
    },
    {
      "author": "Rudolf Clausius (1865)",
      "work": "Über verschiedene für die Anwendung bequeme Formen der Hauptgleichungen",
      "excerpt": "…one can express the fundamental laws of the universe corresponding to the two main principles of the mechanical theory of heat in the following simple form: 1) The energy of the universe is constant. 2) The entropy of the universe tends toward a maximum.",
      "sourceNote": "Translated from the verbatim German original (Annalen der Physik und Chemie, Bd. 125, 1865, p. 400: '1) Die Energie der Welt ist constant. 2) Die Entropie der Welt strebt einem Maximum zu.').",
      "sourceUrl": "https://doi.org/10.1002/andp.18652010702"
    },
    {
      "author": "Ludwig Boltzmann (1877)",
      "work": "Über die Beziehung zwischen dem zweiten Hauptsatze und der Wahrscheinlichkeitsrechnung",
      "excerpt": "The initial state will in most cases be a very improbable one; from it the system will ever hasten toward more probable states, until it has finally reached the most probable one, that is, thermal equilibrium. Applying this to the second law, we may identify that quantity commonly called entropy with the probability of the state in question.",
      "sourceNote": "Translated from the verbatim German original (Sitzungsberichte der Kaiserlichen Akademie der Wissenschaften in Wien, Bd. 76, Abt. II, 1877: 'Der Anfangszustand wird in den meisten Fällen ein sehr unwahrscheinlicher sein…').",
      "sourceUrl": "https://archive.org/details/vorlesungenber01bolt"
    },
    {
      "author": "Heinrich Rudolf Hertz (1888)",
      "work": "Über Strahlen elektrischer Kraft (On Electric Radiation)",
      "excerpt": "I have succeeded in producing distinct rays of electric force, and in carrying out with them the elementary experiments which are commonly performed with light and radiant heat.",
      "sourceNote": "Verbatim from D. E. Jones's public-domain translation of Hertz's December 1888 Berlin Academy paper in Electric Waves (London: Macmillan, 1893), Ch. XI, p. 172.",
      "sourceUrl": "https://archive.org/details/electricwavesbe00hertgoog"
    },
    {
      "author": "Nikola Tesla (1892)",
      "work": "Experiments with Alternate Currents of High Potential and High Frequency",
      "excerpt": "The experimenter’s body is more than sufficient. If he touches the free terminal with an object held in the hand, a current passes through the coil and the copper disc is set in rotation. If an exhausted tube is put in series with the coil, the tube lights brilliantly, showing the passage of a strong current.",
      "sourceNote": "Verbatim from Nikola Tesla, Experiments with Alternate Currents of High Potential and High Frequency (1892 lecture before the Institution of Electrical Engineers, London).",
      "sourceUrl": "https://archive.org/details/nikola-tesla-experiments-with-alternate-currents-of-high-potential-and-high-frequency-1892"
    },
    {
      "author": "Jean-Baptiste Joseph Fourier (1822)",
      "work": "Théorie analytique de la chaleur",
      "excerpt": "Primary causes are unknown to us; but they are subject to simple and constant laws, which may be discovered by observation, the study of which is the object of natural philosophy. Heat, like gravity, penetrates every substance of the universe, its rays occupy all parts of space.",
      "sourceNote": "Translated from the verbatim French original (Théorie analytique de la chaleur, 1822, Discours préliminaire, p. i: 'Les causes primordiales ne nous sont point connues…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/Th%C3%A9orie_analytique_de_la_chaleur/Discours_pr%C3%A9liminaire"
    },
    {
      "author": "Joseph-Louis Lagrange (1788)",
      "work": "Mécanique analytique",
      "excerpt": "No diagrams will be found in this work. The methods that I expound in it require neither constructions nor geometrical or mechanical reasonings, but only algebraic operations, subject to a regular and uniform course.",
      "sourceNote": "Translated from the verbatim French original (Mécanique analytique, 1788, Avertissement: 'On ne trouvera point de Figures dans cet Ouvrage…').",
      "sourceUrl": "https://fr.wikisource.org/wiki/M%C3%A9canique_analytique/Avertissement_de_la_premi%C3%A8re_%C3%A9dition"
    },
    {
      "author": "Josiah Willard Gibbs (1876)",
      "work": "On the Equilibrium of Heterogeneous Substances",
      "excerpt": "The comprehension of the laws which govern any material system is greatly facilitated by considering the energy and entropy of the system in the various states of which it is capable.",
      "sourceNote": "Verbatim opening sentence from J. Willard Gibbs, 'On the Equilibrium of Heterogeneous Substances,' Transactions of the Connecticut Academy of Arts and Sciences, Vol. III (1875–1878), p. 108.",
      "sourceUrl": "https://archive.org/details/Onequilibriumhe00Gibb"
    },
    {
      "author": "William Thomson, Lord Kelvin (1852)",
      "work": "On a Universal Tendency in Nature to the Dissipation of Mechanical Energy",
      "excerpt": "1. There is at present in the material world a universal tendency to the dissipation of mechanical energy. 2. Any restoration of mechanical energy, without more than an equivalent of dissipation, is impossible in inanimate material processes…",
      "sourceNote": "Verbatim from William Thomson (Lord Kelvin), 'On a Universal Tendency in Nature to the Dissipation of Mechanical Energy' (1852), in Mathematical and Physical Papers, Vol. I (1882), p. 514.",
      "sourceUrl": "https://archive.org/details/india.history.resource.92752"
    },
    {
      "author": "Otto von Guericke (1672)",
      "work": "Experimenta Nova (ut vocantur) Magdeburgica de Vacuo Spatio",
      "excerpt": "I had two copper hemispheres… made; … and thus compressed by the weight of the outer air, they held themselves united so fast that sixteen horses could not pull them apart, or only with the utmost difficulty. … As soon as access is given to the air through the opened stopcock, anyone can separate them with bare hands.",
      "sourceNote": "Translated from the verbatim Latin original (Experimenta Nova Magdeburgica de Vacuo Spatio, 1672, Liber III, Cap. XXIII: 'Curavi duo Hemisphaeria… confici cupreas… ut 16 equi eas divellere non possent…').",
      "sourceUrl": "https://archive.org/details/bub_gb_i9TNo9XIqSMC"
    },
    {
      "author": "Hero of Alexandria (c. 60)",
      "work": "Pneumatica, Section 50 (The Steam-Engine)",
      "excerpt": "Place a cauldron over a fire: a ball shall revolve on a pivot. … As the cauldron gets hot it will be found that the steam, entering the ball through E F G, passes out through the bent tubes towards the lid, and causes the ball to revolve, as in the case of the dancing figures.",
      "sourceNote": "Verbatim from Bennet Woodcroft (ed.) and J. G. Greenwood (trans.), The Pneumatics of Hero of Alexandria (London, 1851), §50.",
      "sourceUrl": "https://www.gutenberg.org/ebooks/77400"
    },
    {
      "author": "Archimedes of Syracuse (c. 240 BCE)",
      "work": "Arenarius (The Sand-Reckoner)",
      "excerpt": "But I will try to show you by means of geometrical proofs, which you will be able to follow, that, of the numbers named by me…, some exceed not only the number of the mass of sand equal in magnitude to the earth filled up in the way described, but also that of a mass equal in magnitude to the universe.",
      "sourceNote": "Verbatim from T. L. Heath's public-domain translation in The Works of Archimedes (Cambridge University Press, 1897), The Sand-Reckoner, p. 221.",
      "sourceUrl": "https://archive.org/details/in.ernet.dli.2015.214638"
    }
  ]
};

const _projScreenTexCache = new Map();

export function makeProjectionScreenTexture(entry, deptLabel, theme = 'amber') {
  const cacheKey = `${deptLabel}|${entry?.work || ''}|${theme}`;
  if (_projScreenTexCache.has(cacheKey)) {
    return _projScreenTexCache.get(cacheKey);
  }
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
  tex.anisotropy = LOW_MEM_MEDIA ? 2 : 4;
  _projScreenTexCache.set(cacheKey, tex);
  return tex;
}

const _makingMathTexCache = new Map();

// =========================================================================
// 4. "MAKING MATH" COURSE ADVERTISEMENT (wall posters + sheets scattered on floors)
// =========================================================================
export function makeMakingMathFlyerTexture(variant = 0) {
  if (_makingMathTexCache.has(variant)) return _makingMathTexCache.get(variant);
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
  tex.anisotropy = LOW_MEM_MEDIA ? 2 : 4;
  _makingMathTexCache.set(variant, tex);
  return tex;
}
