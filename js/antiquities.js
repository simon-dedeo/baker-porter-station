// Vintage Computing (Apple IIe, Macintosh Classic, BBC Micro), Cathode-Ray Oscilloscopes,
// Experimental Apparatus, University Archive Boxes, Historical CMU Portrait Photographs,
// Projector-less Standalone Screens, and Dropped Correspondence Letters.

import * as THREE from '../vendor/three.module.min.js';
import { makeProjectionScreenTexture } from './media.js?v=25';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// =========================================================================
// 1. HISTORICAL CMU PORTRAIT ARCHIVE (Wave 1)
// =========================================================================
export const HISTORICAL_PORTRAITS = {
  herbert_simon: {
    id: 'portrait_herbert_simon',
    key: 'herbert_simon',
    artUrl: 'assets/portraits/herbert_simon.jpg?v=28',
    dept: 'Historical Photograph · Psychology & Social Sciences',
    title: 'Herbert A. Simon (1916–2001)',
    author: 'Baker Hall 339 · Silver-Gelatin Print',
    text: 'Photographed beside a Baker Hall slate chalkboard of heuristic search trees. Across more than fifty years in Baker and Porter Halls, Simon pioneered bounded rationality, satisficing, organizational decision theory, and—with Allen Newell—the Logic Theorist and General Problem Solver, helping found both artificial intelligence and modern cognitive science.',
  },
  allen_newell: {
    id: 'portrait_allen_newell',
    key: 'allen_newell',
    artUrl: 'assets/portraits/allen_newell.jpg?v=28',
    dept: 'Historical Photograph · Computation & Psychology',
    title: 'Allen Newell (1927–1992)',
    author: 'Carnegie Tech Computation Lab · Archival Print',
    text: 'Photographed beside an electromechanical paper-tape teletype and early logic racks. Together with Herbert Simon and Cliff Shaw, Newell created Information Processing Language (IPL)—introducing list processing and recursion—and spent decades in Baker and Porter Halls pursuing unified theories of human and machine cognition.',
  },
  alan_perlis: {
    id: 'portrait_alan_perlis',
    key: 'alan_perlis',
    artUrl: 'assets/portraits/alan_perlis.jpg?v=28',
    dept: 'Historical Photograph · Computation Center',
    title: 'Alan J. Perlis (1922–1990)',
    author: 'Porter Hall Basement Machine Room · c. 1959',
    text: 'First director of the Carnegie Tech Computation Center, founding head of Computer Science, and inaugural recipient of the Turing Award. Working from the IBM 650 room beneath Porter Hall, Perlis built the IT algebraic compiler, shaped ALGOL, and distilled decades of hard-won wisdom into his celebrated Epigrams on Programming.',
  },
  henry_hornbostel: {
    id: 'portrait_henry_hornbostel',
    key: 'henry_hornbostel',
    artUrl: 'assets/portraits/henry_hornbostel.jpg?v=29',
    dept: 'Historical Photograph · Campus Architecture',
    title: 'Henry Hornbostel (1867–1961)',
    author: 'Baker Hall Guastavino Corridor Construction · 1914',
    text: 'Original master architect of Carnegie Technical Schools and founder of its School of Architecture. Hornbostel gave Baker and Porter Halls their signature yellow buff brick, herringbone Guastavino terracotta vaults, and Baker Hall’s famous continuous 1.8-meter sloped corridor—engineered so heavy apparatus could roll down the spine along the natural hillside.',
  },
  arthur_hamerschlag: {
    id: 'portrait_arthur_hamerschlag',
    key: 'arthur_hamerschlag',
    artUrl: 'assets/portraits/arthur_hamerschlag.jpg?v=29',
    dept: 'Historical Photograph · Founding Administration',
    title: 'Arthur Arton Hamerschlag (1867–1927)',
    author: 'Carnegie Technical Schools · Glass-Plate Print, c. 1912',
    text: 'First president of Carnegie Technical Schools (1903–1922). Recruited at age thirty-five to build a new kind of technical institution in Pittsburgh, Hamerschlag partnered with Henry Hornbostel to raise Porter and Baker Halls out of the Schenley Park hollow and made “My heart is in the work” the enduring ethos of the campus.',
  },
  grace_hopper: {
    id: 'portrait_grace_hopper',
    key: 'grace_hopper',
    artUrl: 'assets/portraits/grace_hopper.jpg?v=29',
    dept: 'Historical Photograph · Visiting Computation Colloquia',
    title: 'Grace Murray Hopper (1906–1992)',
    author: 'Porter Hall Lecture Auditorium · Archival Print, c. 1959',
    text: 'Pioneering compiler architect and guest colloquium speaker in Porter Hall during the formative years of automatic programming. Photographed holding her famous bundle of 11.8-inch wire strands—the maximum distance electricity or light can travel in a single nanosecond—while debating algebraic versus English-language compilers with Alan Perlis.',
  },
  morris_degroot: {
    id: 'portrait_morris_degroot',
    key: 'morris_degroot',
    artUrl: 'assets/portraits/morris_degroot.jpg?v=29',
    dept: 'Historical Photograph · Department of Statistics',
    title: 'Morris H. DeGroot (1931–1989)',
    author: 'Baker Hall Statistics Seminar · Silver-Gelatin Print, c. 1974',
    text: 'Founding head of Carnegie Mellon’s Department of Statistics in Baker Hall (1966) and author of Optimal Statistical Decisions. DeGroot established Baker Hall as a world center for Bayesian inference, subjective probability elicitation, and lively cross-hall collaborations with Philosophy, Economics, and Social & Decision Sciences.',
  },
  richard_cyert: {
    id: 'portrait_richard_cyert',
    key: 'richard_cyert',
    artUrl: 'assets/portraits/richard_cyert.jpg?v=29',
    dept: 'Historical Photograph · Economics & University Leadership',
    title: 'Richard M. Cyert (1921–1998)',
    author: 'Baker–Porter Executive Suite · Archival Print, c. 1968',
    text: 'Co-author with James March of A Behavioral Theory of the Firm and sixth president of Carnegie Mellon (1972–1990). Cyert championed the strategy of comparative advantage—concentrating the university’s strength on computation, cognitive psychology, statistics, and interdisciplinary problem-solving, culminating in the campus-wide Andrew network.',
  },
};

// =========================================================================
// 2. DROPPED CORRESPONDENCE LETTERS TO / FROM FAMOUS CMU FIGURES (Wave 1)
// =========================================================================
export const DROPPED_LETTERS = [
  {
    id: 'letter_simon_newell_1955',
    from: 'Herbert A. Simon',
    to: 'Allen Newell',
    date: 'December 26, 1955 · Baker Hall Office Memorandum',
    locationHint: ' Baker Hall, 3rd Floor Psychology',
    subject: 'Hand-Simulation of Logic Theorist on Principia Mathematica',
    salutation: 'Dear Al,',
    body: [
      'Before the semester resumes I wanted to get this down on paper while the index cards are still spread across my desk. Over Christmas afternoon we walked step by step through the specification for Theorem 2.01 of Whitehead and Russell—using separate 3×5 cards for each working-memory list and subgoal.',
      'It works without smuggling in a single unstated intuition. Substitution, detachment, and chaining close the proof in fewer branches than I feared, even before JOHNNIAC runs a single instruction. Come up to Baker 339 tomorrow morning; bring Cliff’s latest IPL storage notes and enough chalk for the long slate.',
    ],
    signoff: 'As ever,\nHerb',
    postscript: 'P.S. Do not mention “thinking machines” to my Tuesday seminar yet—we will never get through Chapter 4 before five o’clock.',
  },
  {
    id: 'letter_newell_perlis_1958',
    from: 'Allen Newell',
    to: 'Alan J. Perlis, Computation Center',
    date: 'November 14, 1958 · Porter Hall Sub-Basement',
    locationHint: 'Porter Hall Computation Passage',
    subject: 'Midnight Drum Hours & List-Processing Words on the 650',
    salutation: 'Alan —',
    body: [
      'Thank you for letting our group hold the IBM 650 from midnight until 04:30. The drum got warm around three, so we propped the corridor louver open and let the draft off Schenley Park cool the power supply.',
      'Your compiler students keep asking why IPL wastes half a word on a link address instead of packing numbers contiguously. Tell them that the day a problem knows its own size in advance, it ceases to be interesting! When we don’t know what shape a thought will take until mid-search, pointers are cheaper than foresight.',
    ],
    signoff: 'Yours,\nAllen Newell',
    postscript: 'Left two reels of test tape beside the keypunch; please don’t let the freshmen overwrite Reel B.',
  },
  {
    id: 'letter_hornbostel_hamerschlag_1914',
    from: 'Henry Hornbostel, Architect',
    to: 'President Arthur Arton Hamerschlag',
    date: 'October 8, 1914 · Inspection of Academic & Industries Halls',
    locationHint: 'Baker East Rotunda & Sloped Spine',
    subject: 'On the Inclined Terrazzo Corridor of Baker Hall',
    salutation: 'My dear Dr. Hamerschlag,',
    body: [
      'Two members of the trustees asked yesterday why the main spine of Academic Hall rises steadily toward the east rotunda rather than stepping in level terraces with interior flights. I walked them the length of the hall behind a workman pushing four hundred pounds of cast-iron testing weights on a hand truck; he reached the western arch without once pausing to heave.',
      'A school where mind and hand labor side by side should never hide the topography of Pittsburgh behind parlor stairs. The Guastavino vaulting over the entrance vestibule is finished and rings like a tuning fork—pray tell the faculty that whispered gossip at one focus carries remarkably clearly to the other.',
    ],
    signoff: 'Faithfully yours,\nHenry Hornbostel',
    postscript: 'Margin pencil note (later hand): “Even ten millennia out past Saturn, dropped pencils in Baker still roll west toward Porter.”',
  },
  {
    id: 'letter_perlis_simon_cyert_1965',
    from: 'Alan J. Perlis',
    to: 'Herbert A. Simon & Dean Richard M. Cyert',
    date: 'May 19, 1965 · Inter-Office Memorandum',
    locationHint: 'Central Spine Administration',
    subject: 'Curriculum for the New Department of Computer Science',
    salutation: 'Herb, Dick:',
    body: [
      'If we are going to launch a true graduate department rather than an auxiliary tabulating bureau, our students must treat algorithms as living mathematical objects—not recipes for balancing ledgers faster.',
      'One rule I intend to enforce from day one: nobody passes qualifying exams who has only ever written programs small enough to fit inside their own head at once. Also, someone in Psychology keeps borrowing our best acoustic couplers; if they are wiring teletypes up to Baker 3rd floor, tell them at least to return the spare ribbons.',
    ],
    signoff: '— Alan',
    postscript: 'Typed epigram at bottom edge: “Symmetry is a complexity-reducing concept; seek it everywhere.”',
  },
  {
    id: 'letter_degroot_fienberg_kadane_1974',
    from: 'Morris H. DeGroot',
    to: 'Stephen E. Fienberg & Joseph B. Kadane',
    date: 'February 11, 1974 · Department of Statistics, Baker Hall',
    locationHint: 'Baker Hall Statistics Wing',
    subject: 'Prior Elicitation & the Baker Lounge Urn Experiment',
    salutation: 'Steve, Jay —',
    body: [
      'I left the brass urn and forty colored marbles on the seminar table for tomorrow’s workshop. Last week three visitors swore up and down they were strict frequentists until I offered them 3-to-1 odds on rain before 4 PM; within ten minutes all three had stated remarkably crisp personal probabilities.',
      'Let us keep the chalkboard proof short and spend the second hour on genuine disagreements among experts—how two rational observers starting from different priors update toward consensus, and when stubborn structure keeps them apart.',
    ],
    signoff: 'Best,\nMorrie',
    postscript: 'Handwritten in red ink: “Whoever took the chalk compass from 232, please return before 1:30 seminar!”',
  },
  {
    id: 'letter_march_simon_cyert_1958',
    from: 'James G. March',
    to: 'Herbert A. Simon & Richard M. Cyert',
    date: 'March 3, 1958 · Draft Folio Note',
    locationHint: 'Social & Decision Sciences Wing',
    subject: 'Chapter Draft — Organizational Slack & Satisficing',
    salutation: 'Herb & Dick,',
    body: [
      'Attached are the revised pages on standard operating routines. Watching our own building allocate rooms between Engineering, Administration, and Psychology has convinced me more than any factory study that organizations rarely maximize; they search locally until everyone stops complaining, then lock the doors and go to lunch.',
      'Keep the paragraph on “satisficing” near the opening—if readers grasp why a finite creature searches for a good-enough needle rather than the sharpest needle in the haystack, the rest of the book follows naturally.',
    ],
    signoff: 'Jim',
    postscript: 'Coffee ring on corner; penciled note: “Check graduate lounge—someone left a draft on the sofa cushions.”',
  },
  {
    id: 'letter_zener_teare_1956',
    from: 'Clarence Zener',
    to: 'Dean B. Richard Teare, Jr.',
    date: 'September 27, 1956 · Porter Hall Laboratory Wing',
    locationHint: 'Porter Hall Engineering Wing',
    subject: 'Internal Friction Measurements & Engineering Analysis',
    salutation: 'Dear Dick,',
    body: [
      'Our reed-damping bench in Porter Hall finally gave clean Q-factor curves once we isolated the table legs from the corridor footsteps. Every solid remembers its thermal and mechanical history in the phase lag of its vibrations; you only have to drive it gently near resonance and listen.',
      'Thank you as well for defending the Engineering Analysis sequence. When you hand students a problem nobody has classified into “electrical,” “mechanical,” or “thermal” beforehand, they stop waiting for a formula and start thinking like physicists.',
    ],
    signoff: 'Cordially,\nClarence Zener',
    postscript: 'P.S. Tell the night watchman the oscilloscope in Porter is supposed to stay warm overnight; turning it off drifts the calibration.',
  },
  {
    id: 'letter_glymour_scott_seidenfeld_1986',
    from: 'Clark Glymour',
    to: 'Dana Scott & Teddy Seidenfeld',
    date: 'October 15, 1986 · Department of Philosophy, Baker Hall 135',
    locationHint: 'Baker Hall 1st Floor Philosophy',
    subject: 'Microcomputers in Baker 135 & Automated Causal Discovery',
    salutation: 'Dana, Teddy —',
    body: [
      'The new desktop machines arrived this morning and are already humming away on the oak tables in Baker 135—a comical sight beside the 19th-century logic volumes, though Leibniz would have approved wholeheartedly.',
      'Peter, Richard, and I ran the constraint-search routine on a six-variable graph before supper: watching a tiny personal computer prune equivalence classes of causal structures that used to take three blackboards of tedious casework feels like opening a window onto a new continent for philosophy of science.',
    ],
    signoff: 'Yours,\nClark',
    postscript: 'P.S. Keep the radiator valve half-turned; the floppy disks dislike Baker Hall’s steam heat.',
  },
  {
    id: 'letter_hamerschlag_carnegie_1904',
    from: 'Arthur Arton Hamerschlag',
    to: 'Andrew Carnegie, Esq.',
    date: 'November 15, 1904 · Office of the Director, Schenley Park',
    locationHint: 'Baker Hall First Floor Dean’s Corridor',
    subject: 'Grading the Hollow Between Industries & Academic Halls',
    salutation: 'Dear Mr. Carnegie,',
    body: [
      'The steam shovels have cleared the ravine edge along Frew Street, and Mr. Hornbostel’s drawings for the first shop and classroom wings are pinned across two trestle tables. Young men and women from the mill districts have already walked up the mud path before dawn asking when the night classes in drafting and metallurgy will open.',
      'We are building plain, honest rooms full of north light, heavy timber benches, and brick vaults meant to outlast our century. Whatever apparatus future generations wheel into these corridors, they will find the walls plumb and the floors ready to bear the load.',
    ],
    signoff: 'Most respectfully yours,\nArthur A. Hamerschlag',
    postscript: 'Embossed corner seal: “CARNEGIE TECHNICAL SCHOOLS · MY HEART IS IN THE WORK.”',
  },
  {
    id: 'letter_hopper_perlis_1959',
    from: 'Grace Murray Hopper',
    to: 'Prof. Alan J. Perlis, Computation Center',
    date: 'April 22, 1959 · Following the Porter Hall Colloquium',
    locationHint: 'Porter Hall 100 Auditorium Entry',
    subject: 'Algebraic Notation, Subroutines & One Nanosecond of Wire',
    salutation: 'Dear Alan,',
    body: [
      'What a pleasure arguing compilers with your lively crowd in Porter 100 yesterday! Your students are quite certain nobody will ever want to write a program in anything except pure mathematical symbols, while my people remain convinced half the world thinks in verbs and ledger nouns. Happily, the machine itself does not care so long as our subroutines link cleanly.',
      'I accidentally left three of my 11.8-inch nanosecond wires in the chalk tray of the auditorium. Keep them on your console—whenever a systems programmer complains about memory latency, hand them a wire and remind them how short a billionth of a second really is.',
    ],
    signoff: 'Warmest regards,\nGrace M. Hopper',
    postscript: 'Clipped to the top corner: a single 11.8-inch strand of bell wire in copper insulation.',
  },
  {
    id: 'letter_cyert_simon_1972',
    from: 'President Richard M. Cyert',
    to: 'Herbert A. Simon',
    date: 'October 9, 1972 · Baker Hall Memorandum',
    locationHint: 'Floor 2 Executive & SDS Wing',
    subject: 'Comparative Advantage & Betting the University on Computation',
    salutation: 'Dear Herb,',
    body: [
      'A university with our modest endowment cannot imitate institutions five times our size by maintaining polite, average departments in fifty traditional fields. Our comparative advantage lies right along the seam between Baker and Porter Halls—where psychologists, statisticians, economists, and computer scientists walk through the same doors every morning.',
      'If we put a terminal within reach of every scholar—even the humanists in English and History who currently eye the Computation Center with healthy suspicion—we will change what a university feels like from the inside.',
    ],
    signoff: 'Best,\nDick Cyert',
    postscript: 'Penciled reply in margin: “Agreed—provided nobody replaces the blackboards!”',
  },
  {
    id: 'letter_fienberg_degroot_1980',
    from: 'Stephen E. Fienberg',
    to: 'Morris H. DeGroot',
    date: 'January 29, 1980 · Department of Statistics, Baker 232',
    locationHint: 'Floor 2 Statistics Suite',
    subject: 'Log-Linear Models & the Steam Pipe in Baker 232',
    salutation: 'Morrie —',
    body: [
      'I timed the steam riser in the corner of 232 during yesterday’s PhD seminar with a stopwatch: forty-one clanks in twenty minutes, and I regret to inform you the inter-arrival intervals reject a homogeneous Poisson process at p < 0.01.',
      'On a more productive note, the contingency-table iterations converged in six cycles on the VAX last night. Leave the galleys on my chair if you head down for coffee before noon.',
    ],
    signoff: '— Steve',
    postscript: 'Margin tally marks: “|||| |||| |||| ||  (17 clanks between 10:05 and 10:12).”',
  },
  {
    id: 'letter_anderson_newell_1983',
    from: 'John R. Anderson',
    to: 'Allen Newell',
    date: 'November 4, 1983 · Department of Psychology, Baker Hall 3rd Floor',
    locationHint: 'Floor 3 Psychology Corridor',
    subject: 'Spreading Activation, Chunking & Power-Law Practice Curves',
    salutation: 'Dear Allen,',
    body: [
      'Looking over your latest Soar notes alongside our ACT* latency curves from the Baker basement cubicles, I am struck that we keep arriving at the same power law of practice from opposite ends of the hall—yours from universal subgoaling and chunking, ours from production compilation and memory strength.',
      'Come by 345 after four; the LISP terminal has two thousand subject keystroke traces plotted and we can argue whether declarative memory is a separate store or an artifact of retrieval.',
    ],
    signoff: 'Warmly,\nJohn',
    postscript: 'Typed footer: “BAKER HALL COGNITIVE LAB · DO NOT UNPLUG TERMINAL 3.”',
  },
  {
    id: 'letter_rashid_satya_1984',
    from: 'Richard F. Rashid',
    to: 'Mahadev Satyanarayanan ("Satya")',
    date: 'August 17, 1984 · Information Technology Center',
    locationHint: 'Level A Communications & Network Spine',
    subject: 'Mach IPC Ports & Andrew Vice/Venus Whole-File Caching',
    salutation: 'Satya,',
    body: [
      'Whole-file caching on local disk is the right call. When five hundred students in Baker and Porter open the same compiler headers at 9:00 AM on Monday, Venus can satisfy ninety percent of reads locally without melting the Vice servers across campus.',
      'I just ran a Mach message-passing stress test over the tunnel coax beneath Level A—clean zero-copy page transfers, though FMS asked why our test rack sounds like a beehive.',
    ],
    signoff: '— Rick',
    postscript: 'Yellow sticky note attached: “Check coax tap A49 near the west Porter shaft.”',
  },
];

// =========================================================================
// 3. PROCEDURAL VINTAGE CRT & LABEL TEXTURES
// =========================================================================
function makeAppleIIeScreenTexture() {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#071408';
  ctx.fillRect(0, 0, W, H);
  // Subtle green CRT scanlines
  ctx.fillStyle = 'rgba(72, 255, 102, 0.05)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  ctx.fillStyle = '#56ff74';
  ctx.font = 'bold 20px "Courier New", monospace';
  const lines = [
    '        APPLE //e — CMU BAKER 135',
    '',
    ']LOAD HEURISTIC.BAS,D1',
    ']LIST 10-60',
    '',
    '10 REM BOUNDED RATIONALITY SEARCH',
    '20 FOR K = 1 TO 14 : READ Z(K) : NEXT',
    '30 PRINT "SCANNING SUITE 219 BAND..."',
    '40 H = SIN(Z(K) * 0.5) * LOG(14.1347)',
    '50 IF ABS(H) < 0.001 THEN GOSUB 200',
    '60 PRINT "NODE ";K;"  RESIDUAL=";H',
    '',
    ']CALL -151',
    '*0300: A9 2A 8D 19 02 20 ED FD',
    '*_',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, 22, 34 + i * 22));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMacClassicScreenTexture() {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // Classic 1-bit dithered grey desktop
  ctx.fillStyle = '#d9dedc';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#232629';
  for (let y = 24; y < H; y += 2) {
    for (let x = (y % 4 === 0 ? 0 : 1); x < W; x += 2) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // White menu bar
  ctx.fillStyle = '#f5f7f4';
  ctx.fillRect(0, 0, W, 24);
  ctx.fillStyle = '#111315';
  ctx.fillRect(0, 23, W, 2);
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.fillText('   File   Edit   View   Special   Andrew', 14, 17);

  // Hard disk & Trash icons on right
  ctx.fillStyle = '#f5f7f4';
  ctx.strokeStyle = '#111315';
  ctx.lineWidth = 2;
  ctx.fillRect(422, 42, 64, 42);
  ctx.strokeRect(422, 42, 64, 42);
  ctx.fillStyle = '#111315';
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillText('Andrew_FS', 424, 100);

  // MacWrite document window
  const wx = 34, wy = 48, ww = 358, wh = 296;
  ctx.fillStyle = '#f8f9f6';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.fillRect(wx + 3, wy + wh, ww, 3);
  ctx.fillRect(wx + ww, wy + 3, 3, wh);
  // Window title bar pinstripes
  for (let py = wy + 5; py < wy + 21; py += 3) {
    ctx.fillRect(wx + 6, py, ww - 12, 1);
  }
  ctx.fillStyle = '#f8f9f6';
  ctx.fillRect(wx + 88, wy + 3, 182, 19);
  ctx.fillStyle = '#111315';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('Memo_Dietrich_219.doc', wx + 96, wy + 17);
  ctx.fillRect(wx, wy + 24, ww, 2);

  ctx.font = '14px Georgia, serif';
  const docLines = [
    'CARNEGIE MELLON · CAMPUS COMPUTING',
    '',
    'To: All Baker & Porter Cluster Users',
    'From: Andrew Project Operations',
    '',
    'Vice file servers remain mounted across the',
    'Baker–Porter spine. Please log out of your',
    'Mac Classic before boarding the Gaiasphere',
    'shuttle—unclosed buffers in Suite 219 are',
    'still echoing prime-interval packets.',
  ];
  docLines.forEach((ln, i) => ctx.fillText(ln, wx + 18, wy + 52 + i * 22));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBBCMicroScreenTexture() {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#080a12';
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#f6f6f0';
  ctx.font = 'bold 19px "Courier New", monospace';
  ctx.fillText('BBC Computer 32K', 22, 34);
  ctx.fillText('Acorn DFS', 22, 58);
  ctx.fillText('BASIC', 22, 82);
  ctx.fillStyle = '#ffe855';
  ctx.fillText('>CHAIN "ZETAPLT"', 22, 112);

  // Colourful BBC MODE 2 harmonic waveform plot
  ctx.strokeStyle = '#44e8ff';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(24, 132, 464, 224);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(24, 244); ctx.lineTo(488, 244);
  ctx.moveTo(256, 132); ctx.lineTo(256, 356);
  ctx.stroke();

  ctx.strokeStyle = '#ff4848';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= 220; i++) {
    const t = (i / 220) * Math.PI * 2;
    const px = 256 + Math.sin(3 * t + 0.4) * 185;
    const py = 244 + Math.sin(4 * t) * 88;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#58ff7e';
  ctx.font = 'bold 15px "Courier New", monospace';
  ctx.fillText('CH1: 14.1347 Hz   CH2: 21.0220 Hz', 38, 344);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOscilloscopeTexture(mode = 0) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#061a14';
  ctx.fillRect(0, 0, S, S);

  // Graticule grid + ticks
  ctx.strokeStyle = 'rgba(90, 210, 165, 0.28)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const p = (i / 8) * S;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(120, 235, 190, 0.48)';
  ctx.beginPath();
  ctx.moveTo(S / 2, 0); ctx.lineTo(S / 2, S);
  ctx.moveTo(0, S / 2); ctx.lineTo(S, S / 2);
  ctx.stroke();

  // Glowing P31 green trace
  ctx.shadowColor = '#58ffbe';
  ctx.shadowBlur = 10;
  ctx.strokeStyle = '#7effcc';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  if (mode === 0) {
    // 3:4 Lissajous figure
    for (let i = 0; i <= 240; i++) {
      const a = (i / 240) * Math.PI * 2;
      const x = S * 0.5 + Math.sin(3 * a + 0.52) * (S * 0.36);
      const y = S * 0.5 + Math.sin(4 * a) * (S * 0.36);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  } else if (mode === 1) {
    // Dual-trace damped harmonic + square sync
    for (let x = 12; x < S - 12; x++) {
      const u = (x - 12) / (S - 24);
      const y = S * 0.36 + Math.sin(u * Math.PI * 10) * Math.exp(-u * 1.6) * 44;
      if (x === 12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let x = 12; x < S - 12; x++) {
      const u = (x - 12) / (S - 24);
      const sq = Math.sin(u * Math.PI * 6) >= 0 ? -18 : 18;
      const y = S * 0.72 + sq;
      if (x === 12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  } else {
    // Prime-harmonic beat packet
    for (let x = 10; x < S - 10; x++) {
      const u = (x - S * 0.5) / (S * 0.4);
      const env = Math.exp(-u * u * 2.4);
      const y = S * 0.5 + env * (Math.sin(x * 0.41) * 48 + Math.cos(x * 0.67) * 32);
      if (x === 10) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeArchiveLabelTexture(title, sub) {
  const c = makeCanvas(256, 96);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe5cb';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#5a4326';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#1b150e';
  ctx.font = 'bold 17px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 42, 232);
  ctx.fillStyle = '#6c241c';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.fillText(sub, 128, 70, 232);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDroppedLetterSheetTexture() {
  const c = makeCanvas(256, 330);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2e6ca';
  ctx.fillRect(0, 0, 256, 330);
  ctx.strokeStyle = 'rgba(120, 88, 45, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(6, 6, 244, 318);
  // Crimson Carnegie Mellon letterhead bar
  ctx.fillStyle = '#8b1e20';
  ctx.fillRect(24, 24, 208, 6);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(62, 38, 132, 5);
  // Simulated typewritten lines
  ctx.fillStyle = 'rgba(35, 28, 20, 0.68)';
  for (let row = 0; row < 15; row++) {
    if (row === 3 || row === 9) continue;
    const w = row === 14 ? 86 : (175 + ((row * 29) % 34));
    ctx.fillRect(26, 66 + row * 14, Math.min(200, w), 3);
  }
  // Fountain-pen signature scrawl + crimson wax/stamp mark
  ctx.strokeStyle = '#1b2f52';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(132, 286);
  ctx.bezierCurveTo(148, 272, 162, 296, 184, 278);
  ctx.bezierCurveTo(194, 270, 204, 288, 218, 280);
  ctx.stroke();
  ctx.fillStyle = '#9c2222';
  ctx.beginPath();
  ctx.arc(48, 286, 12, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePortraitPlaqueTexture(name, sub) {
  const c = makeCanvas(384, 96);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, 0, 384, 96);
  ctx.strokeStyle = '#d4a852';
  ctx.lineWidth = 5;
  ctx.strokeRect(5, 5, 374, 86);
  ctx.fillStyle = '#fae3ad';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name, 192, 42, 354);
  ctx.fillStyle = '#d3ba88';
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillText(sub, 192, 70, 354);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVT100ScreenTexture(page = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#140c03';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255, 178, 56, 0.05)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  ctx.fillStyle = '#ffb83c';
  ctx.font = 'bold 18px "Courier New", monospace';
  const pages = [
    [
      'CMU-CS-A TOPS-20 Monitor 5.1(4421)',
      '@LOGIN SIMON.NEWELL',
      ' Job 14 on TTY42  03-Dec  Baker-339',
      '@LISP',
      'CMU Common Lisp / Spice Kernel',
      '* (load "gps-means-ends.fasl")',
      '; Loading #P"PS:<NEWELL>GPS.FASL"',
      '* (solve-goal \'STATE-219 \'QUIET-ORBIT)',
      '  [1] DIFFERENCE: HARMONIC-PHASE-DRIFT',
      '  [2] OPERATOR:   TUNE-FOUR-RELAYS',
      '  [3] SUBGOAL:    PHIL+STAT+CEE+LVLA',
      '* _',
    ],
    [
      '@FINGER @CMU-CS-A',
      'Login    Name              TTY  Idle  Location',
      'PERLIS   Alan Perlis        04     -  Porter Mach',
      'SIMON    Herb Simon         42  10ky  Baker 339',
      'DEGROOT  Morrie DeGroot     19  10ky  Baker 232',
      'RASHID   Rick Rashid        51  10ky  ITC / Andrew',
      'NAPPING  Grad Student       07  0:00  Baker Lounge',
      '',
      '1 active user aboard Baker-Porter Station.',
      '@_',
    ],
    [
      'W3VC / SUITE-219 SPECTRUM MONITOR',
      '----------------------------------------',
      'BAND      FREQ (Hz)     ZETA IMAGINARY t',
      'CH-01     14.134725     14.134725142  LOCK',
      'CH-02     21.022040     21.022039639  LOCK',
      'CH-03     25.010858     25.010857580  LOCK',
      'CH-04     30.424876     30.424876126  DRIFT',
      '',
      'STATUS: MIAMI GAIASPHERE BEACON AT 14.2 AU',
      '@_',
    ],
  ];
  pages[page % pages.length].forEach((ln, i) => ctx.fillText(ln, 20, 38 + i * 26));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeInterferometerFringeTexture(shift = 0) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#120406';
  ctx.fillRect(0, 0, S, S);
  for (let r = 118; r >= 4; r -= 2) {
    const phase = Math.cos((r * 0.24) - shift * 1.6);
    const bright = Math.max(0, phase);
    ctx.strokeStyle = `rgba(255, ${Math.round(50 + bright * 90)}, ${Math.round(65 + bright * 80)}, ${(0.12 + bright * 0.82).toFixed(2)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,180,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(128, 12); ctx.lineTo(128, 244);
  ctx.moveTo(12, 128); ctx.lineTo(244, 128);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeDiagramScreenTexture(variant = 0) {
  const W = 640, H = 460;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#09131c';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#58d5ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.strokeStyle = 'rgba(88, 213, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 40; x < W - 20; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 20); ctx.stroke();
  }
  for (let y = 40; y < H - 20; y += 40) {
    ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(W - 20, y); ctx.stroke();
  }

  ctx.fillStyle = '#ffe08c';
  ctx.font = 'bold 20px "Courier New", monospace';
  if (variant === 0) {
    ctx.fillText('GENERAL PROBLEM SOLVER · MEANS–ENDS TABLE (1959)', 32, 50, W - 64);
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2;
    const boxes = [
      [54, 110, 150, 66, 'CURRENT STATE S'],
      [246, 110, 150, 66, 'DIFFERENCE Δ(S,G)'],
      [438, 110, 150, 66, 'OPERATOR Q(Δ)'],
      [246, 250, 150, 66, 'SUBGOAL S → PRE(Q)'],
    ];
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    for (const [bx, by, bw, bh, lbl] of boxes) {
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#d9f6ff';
      ctx.fillText(lbl, bx + 12, by + 38, bw - 24);
    }
    ctx.beginPath();
    ctx.moveTo(204, 143); ctx.lineTo(246, 143);
    ctx.moveTo(396, 143); ctx.lineTo(438, 143);
    ctx.moveTo(513, 176); ctx.lineTo(513, 283); ctx.lineTo(396, 283);
    ctx.moveTo(246, 283); ctx.lineTo(129, 283); ctx.lineTo(129, 176);
    ctx.stroke();
    ctx.fillStyle = '#9be8b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Newell, Shaw & Simon · Baker–Porter Heuristic Archive', 34, 412);
  } else if (variant === 1) {
    ctx.fillText('CMU ANDREW NETWORK · VICE / VENUS TOPOLOGY (1986)', 32, 50, W - 64);
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(320, 210, 210, 74, 0, 0, Math.PI * 2);
    ctx.stroke();
    const nodes = [
      [110, 210, 'PORTER 100'], [220, 142, 'VICE FS-1'], [420, 142, 'VICE FS-2'],
      [530, 210, 'BAKER 135'], [415, 278, 'BAKER 339'], [225, 278, 'SUITE 219'],
    ];
    ctx.font = 'bold 12px "Courier New", monospace';
    for (const [nx, ny, nl] of nodes) {
      ctx.fillStyle = '#0d2230';
      ctx.fillRect(nx - 46, ny - 18, 92, 36);
      ctx.strokeRect(nx - 46, ny - 18, 92, 36);
      ctx.fillStyle = '#7ef2ff';
      ctx.fillText(nl, nx - 38, ny + 5);
    }
    ctx.fillStyle = '#ffd782';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Campus Token-Ring Backbone · Whole-File Client Caching', 34, 412);
  } else {
    ctx.fillText('BAKER HALL INCLINED SPINE · GRADE PROFILE (1914)', 32, 50, W - 64);
    ctx.strokeStyle = '#ffd27d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(60, 310);
    ctx.lineTo(575, 165);
    ctx.lineTo(575, 330);
    ctx.lineTo(60, 330);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#8ce8ff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('PORTER WEST (-155m, +0.00m)', 62, 362);
    ctx.fillText('BAKER ROTUNDA (+155m, +1.80m)', 335, 146);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Henry Hornbostel · Continuous Gravity-Assist Apparatus Grade', 34, 412);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// =========================================================================
// 4. ANTIQUITY, VINTAGE COMPUTING & CORRESPONDENCE BUILDER
// =========================================================================
export class AntiquitySystem {
  constructor(mats) {
    this.mats = mats;
    this.loader = new THREE.TextureLoader();

    // Vintage plastic & instrument housing materials
    this.beigePlastic = new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.58, metalness: 0.06 });
    this.platinumPlastic = new THREE.MeshStandardMaterial({ color: '#cfcbb8', roughness: 0.52, metalness: 0.08 });
    this.charcoalKey = new THREE.MeshStandardMaterial({ color: '#26272b', roughness: 0.65, metalness: 0.12 });
    this.acornRedKey = new THREE.MeshStandardMaterial({ color: '#c82b24', roughness: 0.45, metalness: 0.08 });
    this.tekBlue = new THREE.MeshStandardMaterial({ color: '#2c4d63', roughness: 0.44, metalness: 0.48 });
    this.hollingerTan = new THREE.MeshStandardMaterial({ color: '#c4b08b', roughness: 0.86, metalness: 0.02 });
    this.hollingerGrey = new THREE.MeshStandardMaterial({ color: '#7d8280', roughness: 0.84, metalness: 0.04 });
    this.manilaMat = new THREE.MeshStandardMaterial({ color: '#e3cf9e', roughness: 0.88, metalness: 0.01 });
    this.crimsonSeal = new THREE.MeshStandardMaterial({ color: '#981e1e', roughness: 0.42, metalness: 0.12 });

    this.appleScreenMat = new THREE.MeshBasicMaterial({ map: makeAppleIIeScreenTexture() });
    this.macScreenMat = new THREE.MeshBasicMaterial({ map: makeMacClassicScreenTexture() });
    this.bbcScreenMat = new THREE.MeshBasicMaterial({ map: makeBBCMicroScreenTexture() });
    this.vt100ScreenMats = [0, 1, 2].map((p) => new THREE.MeshBasicMaterial({ map: makeVT100ScreenTexture(p) }));
    this.scopeMats = [0, 1, 2].map((m) => new THREE.MeshBasicMaterial({ map: makeOscilloscopeTexture(m) }));
    this.fringeMats = [0, 1, 2].map((s) => new THREE.MeshBasicMaterial({ map: makeInterferometerFringeTexture(s), side: THREE.DoubleSide }));
    this.diagramScreenMats = [0, 1, 2].map((v) => new THREE.MeshBasicMaterial({ map: makeDiagramScreenTexture(v), side: THREE.DoubleSide }));
    this.pdpPurple = new THREE.MeshStandardMaterial({ color: '#6f2958', roughness: 0.45, metalness: 0.25 });
    this.pdpOchre = new THREE.MeshStandardMaterial({ color: '#c88b2e', roughness: 0.45, metalness: 0.25 });
    this.glassSplitter = new THREE.MeshStandardMaterial({ color: '#9ee8ff', transparent: true, opacity: 0.46, roughness: 0.12, metalness: 0.2 });
    this.letterSheetMat = new THREE.MeshStandardMaterial({
      map: makeDroppedLetterSheetTexture(),
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });

    this.portraitMats = {};
    for (const [k, info] of Object.entries(HISTORICAL_PORTRAITS)) {
      const tex = this.loader.load(info.artUrl);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      this.portraitMats[k] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.56, metalness: 0.04 });
    }

    this.screenCache = new Map();
    this.archiveLabels = [
      ['H.A. SIMON PAPERS', 'BOX 42 · HEURISTICS'],
      ['COMPUTATION CENTER', 'IBM 650 LOGS 1958'],
      ['HORNBOSTEL PLANS', 'BAKER INCLINE 1914'],
      ['STATISTICS ARCHIVE', 'BAYESIAN SEMINARS'],
      ['ANDREW PROJECT', 'VICE FILE SYSTEM'],
      ['PSYCHOLOGY LABS', 'PROTOCOL TAPES'],
    ].map(([a, b]) => new THREE.MeshStandardMaterial({ map: makeArchiveLabelTexture(a, b), roughness: 0.85 }));
  }

  // -------------------------------------------------------------------------
  // A. PROJECTOR-LESS STANDALONE LUMINOUS SCREENS (Suspended, Stanchion, Wall)
  // -------------------------------------------------------------------------
  buildStandaloneScreen(x, y, z, yaw, style, entry, deptLabel, theme, ceilH, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const cacheKey = `${entry.work}:${theme}`;
    let screenMat = this.screenCache.get(cacheKey);
    if (!screenMat) {
      const tex = makeProjectionScreenTexture(entry, deptLabel, theme);
      screenMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      this.screenCache.set(cacheKey, screenMat);
    }

    const W = 1.66, H = 1.24;
    const screenY = style === 'suspended' ? 2.15 : 1.48;

    if (style === 'suspended') {
      // Twin slender brass ceiling suspension rods — no floor stand or projector at all!
      const rodH = Math.max(0.4, (ceilH || 4.2) - (screenY + H * 0.5));
      for (const sx of [-0.68, 0.68]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, rodH, 8), this.mats.brass);
        rod.position.set(sx, screenY + H * 0.5 + rodH * 0.5, 0);
        g.add(rod);
        const rosette = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10), this.mats.darkIron);
        rosette.position.set(sx, (ceilH || 4.2) - 0.02, 0);
        g.add(rosette);
      }
    } else if (style === 'stanchion') {
      // Minimalist twin floor stanchions holding just the floating glass screen
      for (const sx of [-0.84, 0.84]) {
        const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.04, 10), this.mats.darkIron);
        foot.position.set(sx, 0.02, 0);
        g.add(foot);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, screenY + H * 0.45, 8), this.mats.brass);
        post.position.set(sx, (screenY + H * 0.45) * 0.5, 0);
        g.add(post);
      }
    }

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.10, H + 0.10, 0.042), this.mats.brass);
    bezel.position.set(0, screenY, 0);
    g.add(bezel);

    const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), screenMat);
    front.position.set(0, screenY, 0.024);
    g.add(front);

    if (style !== 'wall') {
      const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), screenMat);
      back.position.set(0, screenY, -0.024);
      back.rotation.y = Math.PI;
      g.add(back);
    }

    const jewel = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 8, 6),
      theme === 'cyan' ? this.mats.plasmaCyan : this.mats.plasmaAmber
    );
    jewel.position.set(0, screenY + H * 0.5 + 0.065, 0.02);
    g.add(jewel);

    interactables.push({
      x, y: y + 1.45, z, radius: 2.9,
      label: `Read Display Screen (${entry.author})`,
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

  // -------------------------------------------------------------------------
  // B. APPLE IIe PERSONAL COMPUTER + TWIN DISK II DRIVES + MONITOR II
  // -------------------------------------------------------------------------
  buildAppleIIe(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Oak workstation table
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.68), this.mats.oak);
    top.position.y = 0.76;
    g.add(top);
    for (const [lx, lz] of [[-0.52, -0.28], [0.52, -0.28], [-0.52, 0.28], [0.52, 0.28]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.055), this.mats.darkIron);
      leg.position.set(lx, 0.38, lz);
      g.add(leg);
    }

    // Apple IIe main chassis + sloped keyboard deck
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.44), this.beigePlastic);
    base.position.set(-0.16, 0.825, 0.04);
    g.add(base);
    const kbWedge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.17), this.charcoalKey);
    kbWedge.position.set(-0.16, 0.86, 0.18);
    kbWedge.rotation.x = 0.18;
    g.add(kbWedge);

    // Tilted Apple Monitor II on top of the CPU case
    const monGroup = new THREE.Group();
    monGroup.position.set(-0.16, 1.03, -0.04);
    monGroup.rotation.x = -0.09;
    g.add(monGroup);
    const monBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.29, 0.33), this.beigePlastic);
    monGroup.add(monBody);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.23, 0.02), this.charcoalKey);
    bezel.position.set(0, 0.01, 0.162);
    monGroup.add(bezel);
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.195), this.appleScreenMat);
    crt.position.set(0, 0.01, 0.174);
    monGroup.add(crt);

    // Twin stacked Disk II 5.25" drives to the right + red busy LED
    let diskLed = null;
    for (let d = 0; d < 2; d++) {
      const dy = 0.835 + d * 0.095;
      const drv = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.086, 0.23), this.beigePlastic);
      drv.position.set(0.22, dy, 0.02);
      g.add(drv);
      const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.068, 0.012), this.charcoalKey);
      faceplate.position.set(0.22, dy, 0.136);
      g.add(faceplate);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.016), this.mats.darkIron);
      slot.position.set(0.22, dy + 0.01, 0.14);
      g.add(slot);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.008, 6, 6),
        d === 0 ? this.mats.plasmaRuby : this.charcoalKey
      );
      led.position.set(0.165, dy - 0.015, 0.144);
      g.add(led);
      if (d === 0) diskLed = led;
    }

    // Box of 5.25" floppy disks beside keyboard
    const diskBox = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.18), this.hollingerTan);
    diskBox.position.set(0.42, 0.86, 0.12);
    diskBox.rotation.y = -0.22;
    g.add(diskBox);

    let spinUntil = 0;
    animators.push((t) => {
      if (diskLed) {
        const active = t < spinUntil || Math.sin(t * 0.9 + x) > 0.86;
        diskLed.scale.setScalar(active ? 1.35 : 0.7);
      }
    });

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Use Apple IIe Personal Computer',
      action: (sound) => {
        spinUntil = performance.now() * 0.001 + 4.0;
        sound.playClockTick();
        return 'Apple IIe Disk II whirs: ]RUN HEURISTIC.BAS — scanning Baker–Porter harmonic nodes on 6502 @ 1.023 MHz.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // C. MACINTOSH CLASSIC ALL-IN-ONE WORKSTATION
  // -------------------------------------------------------------------------
  buildMacClassic(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.64), this.mats.mahogany);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.46, -0.26], [0.46, -0.26], [-0.46, 0.26], [0.46, 0.26]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.022, 0.75, 8), this.mats.mahogany);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // Iconic tall compact Macintosh Classic housing
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.34, 0.285), this.platinumPlastic);
    body.position.set(-0.06, 0.945, -0.03);
    body.rotation.y = 0.06;
    g.add(body);

    const screenRecess = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.16, 0.015), this.charcoalKey);
    screenRecess.position.set(-0.052, 0.995, 0.108);
    screenRecess.rotation.y = 0.06;
    g.add(screenRecess);

    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.188, 0.142), this.macScreenMat);
    crt.position.set(-0.051, 0.995, 0.117);
    crt.rotation.y = 0.06;
    g.add(crt);

    // 3.5" Sony microfloppy slot
    const floppySlot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.007, 0.015), this.charcoalKey);
    floppySlot.position.set(-0.015, 0.855, 0.112);
    floppySlot.rotation.y = 0.06;
    g.add(floppySlot);

    // Detached ADB keyboard & boxy single-button mouse
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.026, 0.135), this.platinumPlastic);
    kb.position.set(-0.04, 0.79, 0.20);
    kb.rotation.x = 0.08;
    g.add(kb);
    const keys = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.012, 0.098), this.charcoalKey);
    keys.position.set(-0.04, 0.805, 0.20);
    keys.rotation.x = 0.08;
    g.add(keys);

    const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.028, 0.095), this.platinumPlastic);
    mouse.position.set(0.24, 0.79, 0.21);
    mouse.rotation.y = -0.15;
    g.add(mouse);

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      label: 'Inspect Macintosh Classic (Andrew Cluster)',
      action: (sound) => {
        sound.playClockTick();
        return 'Macintosh Classic (System 6.0.7 · Andrew File System): “Memo_Dietrich_219.doc” remains open on the 1-bit crisp monochrome screen.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // D. ACORN BBC MICROCOMPUTER MODEL B + CUB RGB MONITOR
  // -------------------------------------------------------------------------
  buildBBCMicro(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.05, 0.66), this.mats.oak);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.50, -0.27], [0.50, -0.27], [-0.50, 0.27], [0.50, 0.27]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // Cream & black wedge keyboard case with famous red f0..f9 function key strip!
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.072, 0.34), this.beigePlastic);
    wedge.position.set(0, 0.81, 0.11);
    g.add(wedge);
    const blackVent = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.015, 0.09), this.charcoalKey);
    blackVent.position.set(0, 0.848, -0.01);
    g.add(blackVent);
    const qwerty = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.13), this.charcoalKey);
    qwerty.position.set(-0.01, 0.848, 0.17);
    qwerty.rotation.x = 0.12;
    g.add(qwerty);
    const redFuncRow = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.022, 0.026), this.acornRedKey);
    redFuncRow.position.set(-0.02, 0.855, 0.085);
    g.add(redFuncRow);

    // Microvitec Cub monitor on steel bridge stand behind BBC Micro
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.28), this.mats.darkIron);
    stand.position.set(0, 0.835, -0.13);
    g.add(stand);
    const cub = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.31, 0.34), this.beigePlastic);
    cub.position.set(0, 1.05, -0.13);
    g.add(cub);
    const cubFace = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.26, 0.02), this.charcoalKey);
    cubFace.position.set(0, 1.05, 0.036);
    g.add(cubFace);
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.295, 0.225), this.bbcScreenMat);
    crt.position.set(0, 1.05, 0.048);
    g.add(crt);

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Run Acorn BBC Microcomputer (Model B)',
      action: (sound) => {
        sound.playClockTick();
        return 'BBC Micro 32K (6502 second processor): two-tone startup chime — plotting MODE 2 Lissajous harmonics from the outer hull antenna.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // E. DUAL-TRACE CATHODE-RAY OSCILLOSCOPE BENCH
  // -------------------------------------------------------------------------
  buildOscilloscope(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Steel laboratory rolling scope cart
    const topShelf = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.58), this.mats.oak);
    topShelf.position.y = 0.82;
    g.add(topShelf);
    const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.035, 0.54), this.mats.darkIron);
    lowShelf.position.y = 0.28;
    g.add(lowShelf);
    for (const [lx, lz] of [[-0.34, -0.25], [0.34, -0.25], [-0.34, 0.25], [0.34, 0.25]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.82, 8), this.mats.darkIron);
      leg.position.set(lx, 0.41, lz);
      g.add(leg);
    }

    // Tektronix-blue anodized scope chassis tilted slightly upward toward viewer
    const scope = new THREE.Group();
    scope.position.set(0, 0.99, 0);
    scope.rotation.x = -0.10;
    g.add(scope);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.48), this.tekBlue);
    scope.add(chassis);
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.26, 0.018), this.platinumPlastic);
    frontPanel.position.set(0, 0, 0.24);
    scope.add(frontPanel);

    // Left side: recessed green P31 phosphor CRT bezel
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.19, 0.045), this.charcoalKey);
    hood.position.set(-0.095, 0.015, 0.252);
    scope.add(hood);

    let mode = 0;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.175, 0.165), this.scopeMats[0]);
    screen.position.set(-0.095, 0.015, 0.276);
    scope.add(screen);

    // Right side: rotary Volts/Div, Time/Div & Trigger knobs + BNC jacks
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.023, 0.026, 10), this.charcoalKey);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(0.065 + c * 0.085, 0.075 - r * 0.065, 0.258);
        scope.add(knob);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.030, 8), this.mats.brass);
        cap.rotation.x = Math.PI / 2;
        cap.position.set(0.065 + c * 0.085, 0.075 - r * 0.065, 0.262);
        scope.add(cap);
      }
    }

    // Coiled BNC probe cable loop resting on shelf
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.011, 6, 18), this.charcoalKey);
    coil.rotation.x = Math.PI / 2;
    coil.position.set(0.24, 0.85, 0.16);
    g.add(coil);

    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), this.mats.plasmaCyan);
    jewel.position.set(-0.18, -0.095, 0.255);
    scope.add(jewel);

    animators.push((t) => {
      jewel.scale.setScalar(0.88 + 0.22 * Math.sin(t * 6.0 + x));
    });

    const modeNames = [
      '3:4 Lissajous Phase Lock',
      'Dual-Trace Damped Reed & Sync Square Wave',
      'Modulated Riemannian Zeta Carrier Packet',
    ];
    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Adjust Dual-Trace Oscilloscope Sweep',
      action: (sound) => {
        mode = (mode + 1) % this.scopeMats.length;
        screen.material = this.scopeMats[mode];
        sound.playLeverClunk();
        return `Oscilloscope timebase switched: ${modeNames[mode]}.`;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // F. HOLLINGER UNIVERSITY ARCHIVE BOXES & SPILLED FOLDERS
  // -------------------------------------------------------------------------
  buildArchiveBoxes(x, y, z, yaw, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const specs = [
      { bx: -0.22, by: 0.14, bz: -0.05, ry: 0.05, mat: this.hollingerTan, lbl: 0 },
      { bx: 0.22, by: 0.14, bz: 0.02, ry: -0.08, mat: this.hollingerGrey, lbl: 1 },
      { bx: -0.20, by: 0.42, bz: -0.03, ry: -0.06, mat: this.hollingerGrey, lbl: 2 },
      { bx: 0.20, by: 0.42, bz: 0.04, ry: 0.14, mat: this.hollingerTan, lbl: 3 },
    ];
    const baseIdx = Math.floor(rand() * this.archiveLabels.length);
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.31), s.mat);
      box.position.set(s.bx, s.by, s.bz);
      box.rotation.y = s.ry;
      g.add(box);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.395, 0.048, 0.325), s.mat);
      lid.position.set(s.bx, s.by + 0.12, s.bz);
      lid.rotation.y = s.ry;
      g.add(lid);
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.22, 0.082),
        this.archiveLabels[(baseIdx + i) % this.archiveLabels.length]
      );
      label.position.set(s.bx + Math.sin(s.ry) * 0.158, s.by - 0.01, s.bz + Math.cos(s.ry) * 0.158);
      label.rotation.y = s.ry;
      g.add(label);
    }

    // Spilled manila file folders & index cards beside the stack
    for (let f = 0; f < 3; f++) {
      const folder = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.23), this.manilaMat);
      folder.rotation.x = -Math.PI / 2;
      folder.rotation.z = (rand() - 0.5) * 0.9;
      folder.position.set((f - 1) * 0.16, 0.014 + f * 0.003, 0.29 + rand() * 0.10);
      g.add(folder);
    }

    const blurbs = [
      'University Archives Box: carbon-copy Logic Theorist run logs, hand-punched IPL cards, and margin doodles from Porter Hall.',
      'University Archives Box: original 1914 blueprints showing Baker Hall’s sloped corridor grade and Guastavino vaulting ribs.',
      'University Archives Box: Andrew File System design memos, 1980s campus network maps, and magnetic-tape directory listings.',
      'University Archives Box: Statistics & Philosophy joint technical reports on causal graphs, coherent priors, and automated proof search.',
    ];
    const chosen = blurbs[baseIdx % blurbs.length];
    interactables.push({
      x, y: y + 0.55, z, radius: 2.3,
      label: 'Inspect University Archive Boxes',
      action: (sound) => {
        sound.playPageTurn();
        return chosen;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // G. FRAMED HISTORICAL CMU PORTRAIT PHOTOGRAPH (Wall or Gallery Easel)
  // -------------------------------------------------------------------------
  buildHistoricalPortrait(x, y, z, yaw, portraitKey, standing, group, interactables) {
    const info = HISTORICAL_PORTRAITS[portraitKey];
    const artMat = this.portraitMats[portraitKey];
    if (!info || !artMat) return;

    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const W = 0.84, H = 1.12;
    const cy = standing ? 1.54 : 1.68;
    const tilt = standing ? -0.09 : 0;

    if (standing) {
      for (const sx of [-0.36, 0.36]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 2.15, 8), this.mats.mahogany);
        leg.position.set(sx, 1.02, -0.05);
        leg.rotation.x = -0.09;
        g.add(leg);
      }
      const backLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.026, 1.98, 8), this.mats.mahogany);
      backLeg.position.set(0, 0.94, -0.42);
      backLeg.rotation.x = 0.28;
      g.add(backLeg);
      const tray = new THREE.Mesh(new THREE.BoxGeometry(W + 0.24, 0.045, 0.12), this.mats.brass);
      tray.position.set(0, cy - H * 0.5 - 0.11, 0.02);
      g.add(tray);
    }

    // Outer carved walnut frame + cream museum mat + silver-gelatin portrait
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.045), this.mats.mahogany);
    frame.position.set(0, cy, 0.022);
    frame.rotation.x = tilt;
    g.add(frame);

    const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.09, H + 0.09, 0.048), this.mats.brass);
    brassTrim.position.set(0, cy, 0.023);
    brassTrim.rotation.x = tilt;
    g.add(brassTrim);

    const passePartout = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.06, H + 0.06), this.manilaMat);
    passePartout.position.set(0, cy, 0.048);
    passePartout.rotation.x = tilt;
    g.add(passePartout);

    const photo = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04), artMat);
    photo.position.set(0, cy, 0.051);
    photo.rotation.x = tilt;
    g.add(photo);

    // Brass gallery picture lamp above frame
    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.18), this.mats.brass);
    lampArm.position.set(0, cy + H * 0.5 + 0.12, 0.09);
    g.add(lampArm);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.36, 10), this.mats.brass);
    shade.rotation.z = Math.PI / 2;
    shade.position.set(0, cy + H * 0.5 + 0.11, 0.18);
    g.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), this.mats.plasmaAmber);
    bulb.position.set(0, cy + H * 0.5 + 0.09, 0.17);
    g.add(bulb);

    // Engraved brass nameplate below frame
    const plaqueTex = makePortraitPlaqueTexture(info.title, info.author);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.155),
      new THREE.MeshBasicMaterial({ map: plaqueTex })
    );
    plaque.position.set(0, cy - H * 0.5 - (standing ? 0.20 : 0.17), 0.048);
    g.add(plaque);

    interactables.push({
      x, y: y + 1.5, z, radius: 2.7,
      label: `Examine Photograph (${info.title})`,
      action: (sound, game) => {
        sound.playPageTurn();
        if (game && game.openPortraitModal) {
          game.openPortraitModal(info);
          return null;
        }
        return `${info.title} — ${info.author}`;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // H. DROPPED CORRESPONDENCE LETTER ON FLOOR / BENCH
  // -------------------------------------------------------------------------
  buildDroppedLetter(x, y, z, yaw, letter, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Cream/manila correspondence envelope
    const env = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), this.manilaMat);
    env.rotation.x = -Math.PI / 2;
    env.rotation.z = -0.22;
    env.position.set(-0.08, 0.014, -0.04);
    g.add(env);

    // Crimson seal / postmark disc on envelope
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 10), this.crimsonSeal);
    seal.position.set(-0.05, 0.018, -0.02);
    g.add(seal);

    // Unfolded typewritten/signed letter page lying beside the envelope
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.32), this.letterSheetMat);
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = 0.19;
    sheet.position.set(0.07, 0.017, 0.03);
    g.add(sheet);

    // Tiny subtle warm brass paperweight/clip glint so watchful walkers notice dropped letters on terrazzo
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.010, 0.016), this.mats.brass);
    clip.position.set(0.01, 0.021, -0.08);
    clip.rotation.y = 0.3;
    g.add(clip);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), this.mats.plasmaAmber);
    glint.position.set(0.01, 0.032, -0.08);
    g.add(glint);

    interactables.push({
      x, y: y + 0.35, z, radius: 2.35,
      label: `Read Dropped Letter (${letter.from} → ${letter.to.split(',')[0]})`,
      action: (sound, game) => {
        sound.playPageTurn();
        if (game && game.openLetterModal) {
          game.openLetterModal(letter);
          return null;
        }
        return `Letter from ${letter.from} to ${letter.to}`;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // I. DEC VT100 VIDEO TERMINAL (Amber Phosphor · TOPS-20 / Spice Lisp)
  // -------------------------------------------------------------------------
  buildVT100Terminal(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.05, 0.66), this.mats.oak);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.48, -0.27], [0.48, -0.27], [-0.48, 0.27], [0.48, 0.27]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // Sculpted DEC VT100 CRT cabinet on swivel pedestal
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.06, 12), this.charcoalKey);
    ped.position.set(0, 0.805, -0.05);
    g.add(ped);

    const crtCase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.35, 0.38), this.beigePlastic);
    crtCase.position.set(0, 1.00, -0.05);
    g.add(crtCase);

    const darkMask = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.29, 0.02), this.charcoalKey);
    darkMask.position.set(0, 1.00, 0.135);
    g.add(darkMask);

    let page = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.245), this.vt100ScreenMats[0]);
    crt.position.set(-0.015, 1.00, 0.148);
    g.add(crt);

    // Detached sloped VT100 keyboard with coiled cord
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.038, 0.17), this.beigePlastic);
    kb.position.set(0, 0.795, 0.20);
    kb.rotation.x = 0.11;
    g.add(kb);
    const mainKeys = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.016, 0.115), this.charcoalKey);
    mainKeys.position.set(-0.055, 0.818, 0.20);
    mainKeys.rotation.x = 0.11;
    g.add(mainKeys);
    const numPad = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.016, 0.115), this.charcoalKey);
    numPad.position.set(0.155, 0.818, 0.20);
    numPad.rotation.x = 0.11;
    g.add(numPad);

    const summaries = [
      'VT100 Terminal (CMU-CS-A TOPS-20): Common Lisp / GPS Means–Ends solver paused awaiting all 4 station relays.',
      'VT100 Terminal (@FINGER): 1 active user aboard — “NAPPING · Grad Student · Baker Lounge”.',
      'VT100 Terminal (W3VC Monitor): tracking prime-harmonic zeta carrier locks across Suite 219.',
    ];
    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Cycle DEC VT100 Terminal Buffer',
      action: (sound) => {
        page = (page + 1) % this.vt100ScreenMats.length;
        crt.material = this.vt100ScreenMats[page];
        sound.playClockTick();
        return summaries[page];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // J. DEC PDP-11/45 MINICOMPUTER RACK WITH BLINKING FRONT-PANEL REGISTERS
  // -------------------------------------------------------------------------
  buildPDP11Rack(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 19-inch tall steel equipment cabinet
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.72, 0.62), this.mats.darkIron);
    cab.position.y = 0.86;
    g.add(cab);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.06, 0.65), this.platinumPlastic);
    topTrim.position.y = 1.73;
    g.add(topTrim);

    // Signature PDP-11 purple & ochre programmer's console panel
    const panelBack = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.26, 0.03), this.beigePlastic);
    panelBack.position.set(0, 1.24, 0.31);
    g.add(panelBack);
    const purpleBand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.085, 0.036), this.pdpPurple);
    purpleBand.position.set(0, 1.29, 0.312);
    g.add(purpleBand);
    const ochreBand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.075, 0.036), this.pdpOchre);
    ochreBand.position.set(0, 1.19, 0.312);
    g.add(ochreBand);

    // 16 blinking red register LEDs + paddle toggle switches
    const leds = [];
    for (let i = 0; i < 16; i++) {
      const lx = -0.24 + i * 0.032;
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 6), this.mats.plasmaRuby);
      led.position.set(lx, 1.29, 0.334);
      g.add(led);
      leds.push(led);

      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.024), i % 3 === 0 ? this.pdpPurple : this.pdpOchre);
      sw.position.set(lx, 1.16, 0.335);
      sw.rotation.x = (i % 2 === 0 ? 0.35 : -0.35);
      g.add(sw);
    }

    // Twin RK05 removable disk pack drawers below console
    for (const dy of [0.86, 0.56]) {
      const rk = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.025), this.platinumPlastic);
      rk.position.set(0, dy, 0.312);
      g.add(rk);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.03), this.charcoalKey);
      win.position.set(-0.06, dy + 0.02, 0.314);
      g.add(win);
    }

    let fastMode = 1;
    animators.push((t, dt, boost) => {
      const step = Math.floor(t * 9.0 * fastMode * boost);
      for (let i = 0; i < leds.length; i++) {
        const on = ((step + i * 3) ^ (step >> 2)) & 1;
        leds[i].scale.setScalar(on ? 1.25 : 0.42);
      }
    });

    interactables.push({
      x, y: y + 1.25, z, radius: 2.6,
      label: 'Toggle PDP-11/45 Front-Panel Switch Register',
      action: (sound) => {
        fastMode = fastMode === 1 ? 3.2 : 1;
        sound.playLeverClunk();
        return fastMode > 1
          ? 'PDP-11/45 console: CONT switch lifted — Unix / C-mmp interrupt loop racing across 18-bit address lights.'
          : 'PDP-11/45 console: single-stepped back to steady kernel idle loop.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // K. MICHELSON OPTICAL INTERFEROMETER BENCH
  // -------------------------------------------------------------------------
  buildInterferometerBench(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Heavy cast-iron & slate vibration-isolated optical table
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.88), this.charcoalKey);
    slab.position.y = 0.84;
    g.add(slab);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.04, 0.92), this.mats.brass);
    trim.position.y = 0.79;
    g.add(trim);
    for (const [lx, lz] of [[-0.58, -0.36], [0.58, -0.36], [-0.58, 0.36], [0.58, 0.36]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.78, 10), this.mats.darkIron);
      leg.position.set(lx, 0.39, lz);
      g.add(leg);
    }

    // Coherent ruby source tube on left (-X)
    const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 12), this.mats.brass);
    laser.rotation.z = Math.PI / 2;
    laser.position.set(-0.44, 0.98, 0);
    g.add(laser);

    // Central 45° half-silvered beam-splitter cube
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), this.glassSplitter);
    splitter.position.set(0, 0.98, 0);
    splitter.rotation.y = Math.PI / 4;
    g.add(splitter);

    // Far mirror (+X) with micrometer screw & North mirror (-Z)
    for (const [mx, mz, ry] of [[0.48, 0, Math.PI / 2], [0, -0.32, 0]]) {
      const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 14), this.mats.brass);
      holder.rotation.x = Math.PI / 2;
      holder.rotation.z = ry;
      holder.position.set(mx, 0.98, mz);
      g.add(holder);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 8), this.mats.darkIron);
      post.position.set(mx, 0.91, mz);
      g.add(post);
    }

    // Thin ruby optical beam paths
    const beamX = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.92, 6), this.mats.plasmaRuby);
    beamX.rotation.z = Math.PI / 2;
    beamX.position.set(0.02, 0.98, 0);
    g.add(beamX);
    const beamZ = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.64, 6), this.mats.plasmaRuby);
    beamZ.rotation.x = Math.PI / 2;
    beamZ.position.set(0, 0.98, 0);
    g.add(beamZ);

    // Viewing fringe screen (+Z) showing concentric interference rings!
    let shiftIdx = 0;
    const screenFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.02), this.mats.brass);
    screenFrame.position.set(0, 1.01, 0.34);
    g.add(screenFrame);
    const fringeDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), this.fringeMats[0]);
    fringeDisc.position.set(0, 1.01, 0.353);
    g.add(fringeDisc);

    interactables.push({
      x, y: y + 1.02, z, radius: 2.5,
      label: 'Turn Interferometer Micrometer Screw',
      action: (sound) => {
        shiftIdx = (shiftIdx + 1) % this.fringeMats.length;
        fringeDisc.material = this.fringeMats[shiftIdx];
        sound.playClockTick();
        return `Interferometer path-length shifted by λ/2 — concentric Haidinger fringes step inward (order m+${shiftIdx}).`;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // L. 9-TRACK ARCHIVAL MAGNETIC TAPE CANNISTER RACK
  // -------------------------------------------------------------------------
  buildMagneticTapeRack(x, y, z, yaw, group, interactables, rand) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.56, 0.36), this.mats.darkIron);
    frame.position.y = 0.78;
    g.add(frame);

    const reelColors = [this.crimsonSeal, this.tekBlue, this.pdpOchre, this.beigePlastic];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 0.36 + shelf * 0.44;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.34), this.mats.brass);
      bar.position.y = sy - 0.16;
      g.add(bar);
      for (let slot = 0; slot < 6; slot++) {
        const rx = -0.35 + slot * 0.14;
        const reel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.135, 0.135, 0.036, 14),
          reelColors[(shelf * 3 + slot) % reelColors.length]
        );
        reel.rotation.z = Math.PI / 2 + (rand() - 0.5) * 0.06;
        reel.position.set(rx, sy, 0.02);
        g.add(reel);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.042, 10), this.platinumPlastic);
        hub.rotation.z = reel.rotation.z;
        hub.position.copy(reel.position);
        g.add(hub);
      }
    }

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      label: 'Inspect 9-Track Magnetic Tape Archive',
      action: (sound) => {
        sound.playPageTurn();
        return '10.5-inch 9-track magnetic reels: IPL-V Chess Runs, CMU-10A TOPS-10 Backups, Spice Lisp Images, and W3VC Orbital Recordings.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // M. PROJECTOR-LESS SCIENTIFIC DIAGRAM DISPLAY SCREEN
  // -------------------------------------------------------------------------
  buildDiagramScreen(x, y, z, yaw, style, variant, ceilH, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const W = 1.68, H = 1.22;
    const screenY = style === 'suspended' ? 2.16 : 1.56;
    const mat = this.diagramScreenMats[variant % this.diagramScreenMats.length];

    if (style === 'suspended') {
      const rodH = Math.max(0.4, (ceilH || 4.2) - (screenY + H * 0.5));
      for (const sx of [-0.68, 0.68]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, rodH, 8), this.mats.brass);
        rod.position.set(sx, screenY + H * 0.5 + rodH * 0.5, 0);
        g.add(rod);
      }
    }

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.09, H + 0.09, 0.04), this.mats.brass);
    bezel.position.set(0, screenY, 0.02);
    g.add(bezel);
    const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
    front.position.set(0, screenY, 0.043);
    g.add(front);
    if (style !== 'wall') {
      const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
      back.position.set(0, screenY, -0.003);
      back.rotation.y = Math.PI;
      g.add(back);
    }

    const titles = [
      'General Problem Solver (GPS) Means–Ends Schematic (Newell & Simon, 1959)',
      'CMU Andrew Campus Backbone & Vice/Venus File-Cache Topology (1986)',
      'Baker Hall 1.8m Continuous Corridor Grade Profile (Henry Hornbostel, 1914)',
    ];
    interactables.push({
      x, y: y + 1.5, z, radius: 2.8,
      label: 'Inspect Archival Schematic Screen',
      action: (sound) => {
        sound.playClockTick();
        return titles[variant % titles.length];
      },
    });
    group.add(g);
  }
}
