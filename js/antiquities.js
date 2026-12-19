// Vintage Computing (Apple IIe, Macintosh Classic, BBC Micro), Cathode-Ray Oscilloscopes,
// Experimental Apparatus, University Archive Boxes, Historical CMU Portrait Photographs,
// Projector-less Standalone Screens, and Dropped Correspondence Letters.

import * as THREE from '../vendor/three.module.min.js';
import { makeProjectionScreenTexture } from './media.js?v=110';

export const CANONICAL_ANTIQUITY_DOCS = {
  interferometer_436d_brashear_michelson_memo: {
    id: 'interferometer_436d_brashear_michelson_memo',
    from: 'John A. Brashear Optical Works (1893 Assay) & Attic Observatory Metrology Watch (436D)',
    to: 'Attic Observatory Metrology Archive (Baker–Porter Station · Floor 4)',
    date: '1893 BIPM Cadmium-Red Assay / Orbit 41,208 Post-Severance Check',
    subject: 'CERTIFICATION OF λ/20 PARALLEL COMPENSATOR FLATS & ATTIC SPINE FLEXURE',
    salutation: 'Engraved Optical-Shop Assay Card Fitted Inside the Compensator Case:',
    body: [
      '1. CADMIUM-RED COHERENCE & FOLDED-ARM PATH LAW (1893): Sodium’s 589.0/589.6 nm D-doublet washes out near its beat node (V = 0.24), whereas Michelson’s single-isotope 643.85 nm cadmium-red line holds V = 0.94 across all 50 Haidinger rings. Because the east arm reflects back off Mirror M1 (OPD = 2 · Δd), advancing M1 by Δd = (50 × 0.64385 µm) / 2 = +16.10 µm lands dead on the zero-OPD white-light central fringe.',
      '2. [ORBIT 41,208 OPTICS WATCH ENDORSEMENT — POST-SEVERANCE SPINE CHECK]: This Gaertner breadboard is bolted directly to the Floor 4 ridge girder halfway between the Brashear 9-inch refractor in West Pavilion 434 and the W3VC transmitter in 446H. Even after the 04:00:02 umbilical guillotine shock, the central achromatic fringe holds stationary within λ/20 (0.03 µm)—confirming Hornbostel’s +2.65° Baker spine suffered zero structural warp.',
    ],
    signoff: '— J. A. BRASHEAR & A. A. MICHELSON (1893) · ATTIC OPTICS WATCH 436D (ORBIT 41,208) —',
    postscript: 'Permanently logged in your personal investigation record.',
    sourceTitle: 'Recovered from the 1893 Brashear & Michelson Folded-Arm Interferometer Bench in Attic Optics Lab 436D (Floor 4).',
  },
  chladni_107h_clarence_zener_assay: {
    id: 'chladni_107h_clarence_zener_assay',
    from: 'Prof. Clarence Zener · Porter Hall 107H Mechanics & Anelasticity Lab',
    to: 'Departmental Acoustic Relay & L4 Cupola Metallurgy File (1948 Specification)',
    date: '1948 Metallurgical Specification · Porter Hall 107H',
    subject: 'ASSAY PH 107H-48 — Adiabatic Low-Loss Bronze Eigenmodes & Decay-Constant Criterion',
    salutation: 'Foundry & Nodal-Plate Certification Note (Clipped Under Oscillator Chassis):',
    body: [
      '1. AVOIDING THE THERMOELASTIC PEAK: Whenever a bronze plate or tuning-fork tine flexes, its compressed face warms slightly while its stretched face cools. Near the transverse thermal diffusion rate (f_Z ≈ 255 Hz for a 2.50 mm sheet—Pin A’s 260 Hz (3, 2) mode), irreversible heat flow across the thickness converts acoustic energy straight into entropy (Q⁻¹ = 2.85 × 10⁻⁴), quenching the wave in fractions of a second.',
      '2. ADIABATIC HIGH-Q LOCK (580 Hz · MODE 5, 2): Pinning the 0.10 L nodal line drives the (5, 2) octagonal mode at f = 20(5² + 2²) = 580 Hz—fast enough that flexing becomes nearly adiabatic (Q⁻¹ = 0.22 × 10⁻⁴, Q ≈ 45,450). Every phosphor-bronze fork installed in BH 145C, PH 132, PH A27B, BH 254, and the 1912 Hamerschlag cupola resonator (see Vault C2) was thickness-ground here in PH 107H to sit cleanly in that adiabatic low-loss window.',
      '3. DIAGNOSTIC CRITERION FOR STRIP-CHART RECORDERS (1948): Because Q ≈ 45,450 in this alloy window, an unperturbed bronze relay whose drive coil drops out decays gradually over τ = Q / (π · f) ≈ 25–50 seconds. By contrast, any sub-second step to zero amplitude on a strip-chart cannot arise from metal fatigue, thermal drift, or coil loss—it requires direct mechanical contact against the vibrating tines.',
    ],
    signoff: '— CLARENCE ZENER, CARNEGIE INSTITUTE OF TECHNOLOGY (PORTER HALL 107H) —',
    postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] without re-tuning.',
    sourceTitle: 'Unclipped from beneath the HP 200CD audio oscillator on the PH 107H Chladni & Zener Anelasticity Bench (Floor 1).',
  },
  wheatstone_c1_leeds_northrup_assay: {
    id: 'wheatstone_c1_leeds_northrup_assay',
    from: 'Leeds & Northrup Metrology Bench No. 5300 · Sub-Basement Vault C1',
    to: 'Sub-Rotunda Heterodyne Lab B33 & Watchman’s Office C2',
    date: '1918 NBS Manganin Standard Assay / Orbit 41,208 Post-Severance Verification',
    subject: 'D’ARSONVAL ZERO-CURRENT NULL ON C2–B33 MINERAL-INSULATED SHIELD TRUNK',
    salutation: 'Calibrated Manganin Bridge Certificate Clipped Inside the Type S Lid:',
    body: [
      '1. MEGGER INSULATION & RATIO-ARM BALANCE: Following the 04:00:02 tug-collar bolt detonation at Bulkhead C4 (04:00:00 timer command), the severed Tug-3 umbilical stub (0.8 MΩ) and damp sump heater line (12.0 MΩ) leak microamperes into the bedrock slab. By contrast, the mineral-insulated copper reference trunk linking Vault C2 to Sub-Rotunda Riser 219-0 in Basement B33 holds 240.0 MΩ to ground. At bridge ratio A/B = 0.25 and loop resistance R_x = 355.0 Ω, dialing R_s = R_x / (A/B) = 355.0 / 0.25 = 1,420 Ω damps the D’Arsonval mirror spot dead-center on 0.00 µA.',
      '2. SUB-DECK STRUCTURAL INTEGRITY: Zero resistance drift against our 1918 NBS bifilar manganin standard confirms the 2.4 g separation impulse caused zero conductor stretch or mineral-sheath cracking anywhere beneath Porter Hall.',
    ],
    signoff: '— SUB-BASEMENT METROLOGY VAULT C1 (LEEDS & NORTHRUP No. 5300 CERTIFIED) —',
    postscript: 'Permanently logged in your personal investigation record.',
    sourceTitle: 'Recovered from the Leeds & Northrup Type S Wheatstone Decade Bridge in Sub-Basement Vault C1 (Level C).',
  },
  vacjar_b52_nichols_stern_foreline_memo: {
    id: 'vacjar_b52_nichols_stern_foreline_memo',
    from: 'Sub-Deck Vacuum Metrology Vault B52 · Otto Stern Backing-Foreline Log',
    to: 'Basement Room B6 Molecular-Beam Laboratory & Mezzanine B50 Watch',
    date: '1903 Nichols & Hull Assay / Orbit 41,208 Post-Severance Foreline Check',
    subject: 'CERTIFICATION OF 10⁻⁴ TORR LN2 FORELINE & 2I/c PHOTON-RECOIL TORSION NULL',
    salutation: 'Lacquered Brass Foreline Calibration Card Wired to Crossover Riser B52-B6:',
    body: [
      '1. MAXWELL THERMAL CREEP vs. NICHOLS & HULL PHOTON RECOIL (1903): At 50–400 mTorr (Stages A and B), residual gas molecules both break down under 2.4 kV along Friedrich Paschen’s p·d curve and drive thermal-transpiration creep toward the warm lampblack faces (+7.5 rad/s), overwhelming light pressure by three orders of magnitude. Evacuating past 10⁻⁴ Torr on the liquid-nitrogen cold-trapped diffusion stage (Stage C) drops p·d to 0.002 Torr·cm (zero HV current) and reverses the rotor (−1.65 rad/s) as pure photon recoil pushes the mirror-silvered faces at P_rad = 2I/c = (2 × 750 W/m²) / (3.00 × 10⁸ m/s) = 5.00 µPa.',
      '2. CONTINUITY WITH BASEMENT B6 (ORBIT 41,208): This Mezzanine B52 Duo-Seal and diffusion foreline backs Otto Stern and O. Simpson-VI’s hyperfine molecular-beam manifold one half-deck above in Porter Room B6. Because Directive 219-Omega left B52’s cold trap sealed at 10⁻⁴ Torr, the B6 beam tube never vented during the 04:00 tug cast-off.',
    ],
    signoff: '— SUB-DECK VACUUM WATCH B52 (BACKING RISER TO PORTER B6 CERTIFIED) —',
    postscript: 'Permanently logged in your personal investigation record.',
    sourceTitle: 'Recovered from the Nichols & Hull Radiation-Pressure Bell-Jar & Foreline Manifold in Mezzanine Vault B52 (Level B.5).',
  },
  moniac_222d_gsia_stabilization_memo: {
    id: 'moniac_222d_gsia_stabilization_memo',
    from: 'H. A. Simon & F. Modigliani (1955 GSIA Note) · Endorsed by Deck 2 Fluidics Watch (222D)',
    to: 'Station Hydraulic & Ballast Watch (Room 222D -> Porter Mechanical 290 Spine)',
    date: '1955 Calibration Note · Re-Certified Orbit 41,208 (5.0 dm Equilibrium Lock)',
    subject: 'MEMO GSIA-55/222D — Closed-Loop Fluidic Stabilization & Second-Floor Ballast Damping',
    salutation: 'Chart-Drum Calibration Slip Unlatched Behind Recording Cylinder:',
    body: [
      '1. CERTAINTY EQUIVALENCE IN DYED WATER (1955): When Phillips built the first MONIAC at LSE, he meant water to stand in for sterling. Locking Treasury Gate G = 6.5 L/min against Savings Siphon T = 3.0 L/min (with I_pump = +5.5 and M_weir = -4.0 L/min) pins Column #6 at H_eq = 5.0 dm while keeping the amber Life-Cycle Savings column above cavitation.',
      '2. [ORBIT 41,208 FLUIDICS WATCH ENDORSEMENT — SUITE 219 COOLING LOOP]: Notice where the copper return header exits the ceiling flange at y = 4.14 m. Chief Engineer Scaife-VII cross-tied MONIAC-IX into the Floor 2 closed-loop water jacket feeding the Suite 219 / 319 induction rings and draining to Porter B7’s tailwater sump—using Modigliani’s savings accumulator as a passive surge tank whenever all four departmental relays pull into phase.',
      '3. 1955 MARGINAL PRINCIPLE (H.A.S.): “A physical hydraulic integrator never suffers floating-point rounding drift; keep Column #3 at or above 3.0 L/min whenever downstream head shifts so the return manifold never cavitates or hammers.”',
    ],
    signoff: '— H. A. SIMON & F. MODIGLIANI (1955) · DECK 2 FLUIDICS WATCH 222D (ORBIT 41,208) —',
    postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] at MONIAC-IX.',
    sourceTitle: 'Unlatched from the mechanical chart-recorder drum after balancing MONIAC-IX at 5.0 dm (Floor 2 · Room 222D).',
  },
  cosmotheoros_hunt_reserve_slip: {
    id: 'cosmotheoros_hunt_reserve_slip',
    from: 'Hunt Library Rare-Book Circulation Desk · Call No. QB54 .H98 1698',
    to: 'Course-Reserve Clip Beside Christiaan Huygens’s Cosmotheoros Display',
    date: 'Orbit 41,208 · Penciled 03:51 Station Time',
    subject: 'COURSE-RESERVE SLIP — COSMOTHEOROS (Last Borrower: J. H. Miller · Porter 208D)',
    salutation: 'Cream Library Circulation Card Clipped Below Display Frame:',
    body: [
      'TITLE: COSMOTHEOROS (The Celestial Worlds Discover’d) — Christiaan Huygens (1698).',
      'LAST BORROWER: J. H. Miller · Porter Hall 208D (Social & Decision Sciences).',
      'CIRCULATION RULE: Faculty reserve loan expires automatically upon campus evacuation.',
      'PENCILED IN MARGIN: “How long may a student keep it?”',
    ],
    signoff: '— HUNT LIBRARY SPECIAL COLLECTIONS · DIETRICH ARCHIVE —',
    postscript: 'Saved in your Evidence Notebook [J].',
    sourceTitle: 'Clipped separately beside the projection of Christiaan Huygens’s Cosmotheoros (1698).',
  },
};

export function buildCosmotheorosReserveDoc(game) {
  const dyn = game?._buildDynamicStationDoc?.('cosmotheoros_hunt_reserve_slip');
  if (dyn) return dyn;
  const base = CANONICAL_ANTIQUITY_DOCS.cosmotheoros_hunt_reserve_slip;
  const choice = game?.millerResidencyChoice || 'unsigned';
  const metMiller = Boolean(
    game?.hasDiscovery?.('miller_208d_grad_app_discussed') || choice !== 'unsigned'
  );
  if (!metMiller) return { ...base };
  const refNote =
    choice === 'recommend'
      ? 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee: Resident Fellow, BH 161D (Letter signed — student loan good for full doctoral residency).”'
      : choice === 'self_first_term'
        ? 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee: Resident Fellow, BH 161D (Staying autumn term personally; Miller’s application held in reserve).”'
        : 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee penciled in: Resident Fellow, BH 161D.”';
  return {
    ...base,
    body: [...base.body, refNote],
  };
}

const IS_SAFARI_ANTIQ =
  typeof navigator !== 'undefined' &&
  /safari/i.test(navigator.userAgent || '') &&
  !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
const LOW_MEM_ANTIQ =
  typeof window !== 'undefined' &&
  (IS_SAFARI_ANTIQ ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 520);

function makeCanvas(w, h, raw = false) {
  const c = document.createElement('canvas');
  const scale = !raw && LOW_MEM_ANTIQ ? 0.5 : 1.0;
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

function lazyArray(count, factory) {
  const arr = new Array(count);
  return new Proxy(arr, {
    get(target, prop) {
      if (prop === 'length') return count;
      if (typeof prop === 'string') {
        const idx = Number(prop);
        if (Number.isInteger(idx) && idx >= 0 && idx < count) {
          if (target[idx] === undefined) target[idx] = factory(idx);
          return target[idx];
        }
      }
      return Reflect.get(target, prop);
    },
  });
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
  john_anderson: {
    id: 'portrait_john_anderson',
    key: 'john_anderson',
    artUrl: 'assets/portraits/john_anderson.jpg?v=30',
    dept: 'Historical Photograph · Cognitive Psychology',
    title: 'John R. Anderson & the ACT Lab',
    author: 'Baker Hall 3rd Floor Cognitive Lab · c. 1983',
    text: 'Photographed beside an early laboratory terminal, four-button millisecond response box, and spreading-activation semantic network diagram in Baker Hall. Across decades in Baker Hall, Anderson developed the ACT* and ACT-R cognitive architectures, uniting declarative memory retrieval, production rules, and rational analysis—and powering pioneering intelligent tutoring systems.',
  },
  raj_reddy: {
    id: 'portrait_raj_reddy',
    key: 'raj_reddy',
    artUrl: 'assets/portraits/raj_reddy.jpg?v=30',
    dept: 'Historical Photograph · Artificial Intelligence & Robotics',
    title: 'Raj Reddy & the Speech Lab',
    author: 'Carnegie Mellon AI & Speech Laboratory · c. 1975',
    text: 'Turing Award laureate and founding director of Carnegie Mellon’s Robotics Institute. Photographed beside a studio ribbon microphone, analog filter rack, and acoustic waveform oscilloscope during the Hearsay-II and Harpy continuous-speech projects—where cooperating knowledge sources first learned to decode connected human speech across a shared blackboard.',
  },
  dana_scott: {
    id: 'portrait_dana_scott',
    key: 'dana_scott',
    artUrl: 'assets/portraits/dana_scott.jpg?v=30',
    dept: 'Historical Photograph · Philosophy, Logic & Computation',
    title: 'Dana S. Scott — Domain Theory Seminar',
    author: 'Baker Hall Logic & Philosophy Seminar · c. 1985',
    text: 'Turing Award laureate and University Professor spanning Computer Science, Mathematical Logic, and Baker Hall’s Department of Philosophy. Photographed sketching continuous lattices for denotational semantics—giving rigorous mathematical meaning to recursive programs while helping launch Carnegie Mellon’s interdisciplinary Philosophy, Logic, and Computation curriculum.',
  },
  carnegie_calculators: {
    id: 'portrait_carnegie_calculators',
    key: 'carnegie_calculators',
    artUrl: 'assets/portraits/carnegie_calculators.jpg?v=30',
    dept: 'Historical Photograph · Early Scientific Computation',
    title: 'Carnegie Tech Computation Room (1948)',
    author: 'Porter–Baker Statistical & Ballistic Tables Lab · 1948',
    text: 'Long before the IBM 650 arrived in Porter Hall’s basement, teams of mathematicians and human computers in sunlit Baker and Porter workrooms integrated differential equations, inverted matrices, and checked finite-difference tables by hand on rotary Marchant and Friden desk calculators.',
  },
  navlab_van: {
    id: 'portrait_navlab_van',
    key: 'navlab_van',
    artUrl: 'assets/portraits/navlab_van.jpg?v=31',
    dept: 'Historical Photograph · Robotics Institute',
    title: 'CMU Navlab 1 Autonomous Van (1986)',
    author: 'Schenley Park Drive beside Porter Hall · Archival Print',
    text: 'Carnegie Mellon’s pioneering self-driving research vehicle—a modified Chevrolet van packed with onboard Sun workstations, a Warp systolic-array supercomputer, color cameras, and a roof-mounted scanning laser rangefinder—photographed during early road-following and neural-network steering trials along Schenley Park.',
  },
  hitech_chess: {
    id: 'portrait_hitech_chess',
    key: 'hitech_chess',
    artUrl: 'assets/portraits/hitech_chess.jpg?v=31',
    dept: 'Historical Photograph · Computer Chess & Search',
    title: 'HiTech Custom VLSI Chess Engine (1985)',
    author: 'Carnegie Mellon AI Hardware Lab · Silver-Gelatin Print',
    text: 'Designed by Hans Berliner, Carl Ebeling, and colleagues, HiTech paired a custom wire-wrapped rack of 64 parallel VLSI move-generator chips—one chip per square of the chessboard—with oracle knowledge evaluation, becoming the first computer system to achieve a Senior Master rating and paving the road to Deep Thought.',
  },
  otto_stern_beam: {
    id: 'portrait_otto_stern_beam',
    key: 'otto_stern_beam',
    artUrl: 'assets/portraits/otto_stern_beam.jpg?v=31',
    dept: 'Historical Photograph · Molecular Beam Physics',
    title: 'Otto Stern’s Molecular Beam Laboratory (1938)',
    author: 'Carnegie Tech Basement Physics Wing · Glass-Plate Print',
    text: 'After fleeing Hamburg in 1933, Otto Stern and Immanuel Estermann rebuilt their celebrated molecular-beam laboratory at Carnegie Tech—threading ultra-high-vacuum brass chambers and mercury diffusion pumps along vibration-isolated basement piers on the way to the 1943 Nobel Prize in Physics.',
  },
  hornbostel_colonnade: {
    id: 'portrait_hornbostel_colonnade',
    key: 'hornbostel_colonnade',
    artUrl: 'assets/portraits/hornbostel_colonnade.jpg?v=31',
    dept: 'Historical Photograph · Early Campus Life',
    title: 'Winter Colonnade & Drafting Students (1916)',
    author: 'Baker–Porter Breezeway · Sepia Glass-Plate Print',
    text: 'Architecture and engineering students in winter overcoats carry wooden T-squares and leather drawing folios beneath Henry Hornbostel’s buff-brick arches overlooking the snowy Junction Hollow ravine during the first decade of Carnegie Technical Schools.',
  },
  ibm650_porter: {
    id: 'portrait_ibm650_porter',
    key: 'ibm650_porter',
    artUrl: 'assets/portraits/ibm650_porter.jpg?v=32',
    dept: 'Historical Photograph · Porter Hall Computation Center',
    title: 'Porter Hall Basement Drum Machine Room (1958)',
    author: 'Carnegie Tech Computation Center · Silver-Gelatin Print',
    text: 'Two night-shift graduate programmers inspect bi-quinary neon register indicators between tall vacuum-column magnetic tape drives in the basement of Porter Hall—where the IT compiler, IPL list-processing programs, and early econometrics simulations ran around the clock.',
  },
  cmmp_switch: {
    id: 'portrait_cmmp_switch',
    key: 'cmmp_switch',
    artUrl: 'assets/portraits/cmmp_switch.jpg?v=32',
    dept: 'Historical Photograph · Multiprocessor Architecture',
    title: 'C.mmp 16×16 Crossbar Switch Cabinet (1975)',
    author: 'Carnegie Mellon Computer Science Lab · Archival Print',
    text: 'Built under Bill Wulf, Gordon Bell, and colleagues, C.mmp linked sixteen modified PDP-11 minicomputers to shared memory across this hand-wired coaxial crossbar switch—pioneering symmetric multiprocessing and the capability-based Hydra operating system.',
  },
  zener_metallurgy: {
    id: 'portrait_zener_metallurgy',
    key: 'zener_metallurgy',
    artUrl: 'assets/portraits/zener_metallurgy.jpg?v=32',
    dept: 'Historical Photograph · Solid-State Physics & Metallurgy',
    title: 'Clarence Zener & the Anelasticity Pendulum (1954)',
    author: 'Porter Hall Metals Research Lab · Warm Silver Print',
    text: 'Clarence Zener—discoverer of Zener breakdown and pioneer of internal-friction spectroscopy—adjusts a vacuum torsion pendulum in Porter Hall to measure interstitial atomic diffusion in crystalline alloys from tiny mechanical damping phase lags.',
  },
  humanities_seminar: {
    id: 'portrait_humanities_seminar',
    key: 'humanities_seminar',
    artUrl: 'assets/portraits/humanities_seminar.jpg?v=32',
    dept: 'Historical Photograph · Dietrich Humanities & History',
    title: 'Baker Hall History & Letters Seminar (1928)',
    author: 'Baker Hall 2nd Floor Casement Room · Sepia Print',
    text: 'Long before Dietrich College bore its modern name, Carnegie Tech insisted that engineers and scientists study history, literature, and social institutions alongside their shop and laboratory courses—gathered around quartersawn oak tables overlooking Schenley Park.',
  },
  spice_lisp_station: {
    id: 'portrait_spice_lisp_station',
    key: 'spice_lisp_station',
    artUrl: 'assets/portraits/spice_lisp_station.jpg?v=33',
    dept: 'Historical Photograph · Spice Project & Common Lisp',
    title: 'CMU Spice Lisp Personal AI Workstation (1983)',
    author: 'Carnegie Mellon Computer Science Lab · Silver-Gelatin Print',
    text: 'Under Scott Fahlman, Richard Rashid, and the Spice Project, Carnegie Mellon pioneered networked personal bitmapped AI workstations and CMU Common Lisp—pairing tall portrait raster displays with multi-modifier symbolic Lisp keyboards across campus.',
  },
  w3vc_radio_shack: {
    id: 'portrait_w3vc_radio_shack',
    key: 'w3vc_radio_shack',
    artUrl: 'assets/portraits/w3vc_radio_shack.jpg?v=33',
    dept: 'Historical Photograph · Carnegie Tech Radio Club (W3VC)',
    title: 'W3VC Shortwave & Sputnik Tracking Watch (1957)',
    author: 'Porter Hall Attic Radio Shack · Archival Print',
    text: 'Student operators of Carnegie Tech’s historic amateur station W3VC monitor vacuum-tube HF receivers with Bakelite headphones—where in October 1957 faculty and students recorded Sputnik 1’s 20.005 MHz Doppler curves to compute its orbital elements over Pittsburgh.',
  },
  baker_guastavino_rotunda: {
    id: 'portrait_baker_guastavino_rotunda',
    key: 'baker_guastavino_rotunda',
    artUrl: 'assets/portraits/baker_guastavino_rotunda.jpg?v=33',
    dept: 'Historical Photograph · Guastavino Cohesive Vaulting',
    title: 'Baker Hall Herringbone Terracotta Rotunda (1915)',
    author: 'East Entrance Vestibule · Sepia Glass-Plate Print',
    text: 'Sunlight washes across the newly completed Guastavino cohesive timbrel tile dome and terrazzo floor of Baker Hall—a self-supporting acoustic shell laid by Rafael Guastavino Jr.’s masons for architect Henry Hornbostel.',
  },
  porter_materials_press: {
    id: 'portrait_porter_materials_press',
    key: 'porter_materials_press',
    artUrl: 'assets/portraits/porter_materials_press.jpg?v=33',
    dept: 'Historical Photograph · Civil & Materials Testing',
    title: 'Porter Hall Universal Compression Frame (1932)',
    author: 'Industries Hall Heavy Testing Bay · Warm Silver Print',
    text: 'Civil engineering researchers read twin brass dial extensometers on a concrete bridge-pier cylinder inside Porter Hall’s towering cast-iron universal testing machine—testing structural stone, steel, and concrete for Pittsburgh’s river spans.',
  },
  andrew_baker_cluster: {
    id: 'portrait_andrew_baker_cluster',
    key: 'andrew_baker_cluster',
    artUrl: 'assets/portraits/andrew_baker_cluster.jpg?v=37',
    dept: 'Historical Photograph · Campus Computing & ITC (1989)',
    title: 'Baker Hall 140 Andrew Workstation Cluster (1989)',
    author: 'Baker Hall Ground Floor · 35mm Color Archival Print',
    text: 'Late-night graduate and undergraduate students gather before large bitmapped IBM RT PC and Sun-3 “3M” Andrew Project workstations in Baker Hall—running tiled EZ multimedia documents, Andrew Messages, and shared AFS home directories years before the public World Wide Web.',
  },
  tetrad_causal_seminar: {
    id: 'portrait_tetrad_causal_seminar',
    key: 'tetrad_causal_seminar',
    artUrl: 'assets/portraits/tetrad_causal_seminar.jpg?v=37',
    dept: 'Historical Photograph · Department of Philosophy (1993)',
    title: 'Causal Discovery & TETRAD Seminar (1993)',
    author: 'Baker Hall Philosophy Seminar · 35mm Archival Print',
    text: 'During the publication year of Causation, Prediction, and Search, Baker Hall philosophers and statisticians debate directed acyclic graphs, d-separation, and automated causal structure discovery beside a Macintosh Quadra running early TETRAD search routines.',
  },
  lycos_baker_spider: {
    id: 'portrait_lycos_baker_spider',
    key: 'lycos_baker_spider',
    artUrl: 'assets/portraits/lycos_baker_spider.jpg?v=37',
    dept: 'Historical Photograph · Center for Machine Translation (1994)',
    title: 'Lycos Web Crawler & Indexing Racks (1994)',
    author: 'Carnegie Mellon Web Retrieval Lab · 35mm Press Print',
    text: 'Born in Michael Mauldin’s Carnegie Mellon laboratory in the spring of 1994, the Lycos spider crawled hundreds of thousands of early World Wide Web pages over 10BASE-T Ethernet—ranking documents by word proximity and link popularity on stacked UNIX tower workstations.',
  },
  dante_volcano_walker: {
    id: 'portrait_dante_volcano_walker',
    key: 'dante_volcano_walker',
    artUrl: 'assets/portraits/dante_volcano_walker.jpg?v=37',
    dept: 'Historical Photograph · Field Robotics Center (1994)',
    title: 'Dante II Eight-Legged Volcano Explorer (1994)',
    author: 'CMU Robotics High-Bay beside Porter Hall · Kodachrome Print',
    text: 'Field Robotics Center engineers inspect Dante II’s tubular-aluminum pantograph legs, gold thermal insulation, and armored fiber-optic tether winch prior to its autonomous rappelling descent into the steaming crater of Alaska’s Mount Spurr.',
  },
  navlab5_no_hands: {
    id: 'portrait_navlab5_no_hands',
    key: 'navlab5_no_hands',
    artUrl: 'assets/portraits/navlab5_no_hands.jpg?v=37',
    dept: 'Historical Photograph · Autonomous Driving (1995)',
    title: 'Navlab 5 — “No Hands Across America” (1995)',
    author: 'Porter Hall Service Drive · 35mm Color Archival Print',
    text: 'In July 1995, CMU’s Navlab 5 minivan steered itself for 98.2 percent of the 2,849 miles from Pittsburgh to San Diego using portable SPARCstation racks and the RALPH neural-vision road tracker mounted behind the windshield.',
  },
  mach_microkernel_lab: {
    id: 'portrait_mach_microkernel_lab',
    key: 'mach_microkernel_lab',
    artUrl: 'assets/portraits/mach_microkernel_lab.jpg?v=37',
    dept: 'Historical Photograph · Operating Systems Research (1991)',
    title: 'CMU Mach 3.0 Microkernel & NeXTcube Lab (1991)',
    author: 'Carnegie Mellon Systems Lab · 35mm Archival Print',
    text: 'Developed at Carnegie Mellon under Richard Rashid, Avie Tevanian, and colleagues, the Mach microkernel replaced monolithic UNIX internals with message-passing ports, external memory pagers, and kernel threads—forming the foundation of NeXTSTEP and modern macOS.',
  },
  soar_actr_coglab: {
    id: 'portrait_soar_actr_coglab',
    key: 'soar_actr_coglab',
    artUrl: 'assets/portraits/soar_actr_coglab.jpg?v=37',
    dept: 'Historical Photograph · Cognitive Modeling Lab (1996)',
    title: 'Baker Hall Eye-Tracking & ACT-R / Soar Lab (1996)',
    author: 'Baker Hall 3rd Floor Psychology Wing · 35mm Color Print',
    text: 'Infrared corneal-reflection eye trackers in Baker Hall’s third-floor psychology laboratories recorded human visual attention millisecond by millisecond—testing ACT-R and Soar cognitive architecture predictions side by side against live problem-solving traces.',
  },
  sphinx_speech_workstation: {
    id: 'portrait_sphinx_speech_workstation',
    key: 'sphinx_speech_workstation',
    artUrl: 'assets/portraits/sphinx_speech_workstation.jpg?v=37',
    dept: 'Historical Photograph · Speech Group (1992)',
    title: 'CMU Sphinx Continuous-Speech Workstation (1992)',
    author: 'Carnegie Mellon Speech Recognition Lab · 35mm Color Print',
    text: 'Building on Kai-Fu Lee and Raj Reddy’s Sphinx system, early-1990s CMU researchers demonstrated speaker-independent, large-vocabulary continuous speech recognition on desktop SPARCstations using Hidden Markov Models and triphone acoustic models.',
  },
};

// =========================================================================
// 2. DROPPED CORRESPONDENCE LETTERS TO / FROM FAMOUS CMU FIGURES (Wave 1)
// =========================================================================
export const DROPPED_LETTERS = [
  {
    id: 'letter_simon_newell_1955',
    verbatim: true,
    sourceTitle: 'Herbert A. Simon, Nobel Prize Autobiography (1978) & Jan. 1956 Carnegie Tech Classroom Announcement',
    sourceUrl: 'https://www.nobelprize.org/prizes/economic-sciences/1978/simon/biographical/',
    from: 'Herbert A. Simon',
    to: 'Carnegie Institute of Technology Archive (with Allen Newell)',
    date: '1954–1956 · Recorded in Nobel Autobiography (1978)',
    locationHint: 'Baker Hall, 3rd Floor Psychology',
    subject: 'GSIA, Organizational Decisions & Simulating Cognition by Computer',
    salutation: 'Verbatim Autobiographical Excerpt — Herbert A. Simon:',
    body: [
      '“In 1949, Carnegie Institute of Technology received an endowment to establish a Graduate School of Industrial Administration. I left Chicago for Pittsburgh to participate with G.L. Bach, William W. Cooper, and others in developing the new school. Our goal was to place business education on a foundation of fundamental studies in economics and behavioral science. We were fortunate to pick a time for launching this venture when the new management science techniques were just appearing on the horizon, together with the electronic computer.”',
      '“Meanwhile, however, the descriptive study of organizational decision-making continued as my main occupation, in this case in collaboration with Harold Guetzkow, James March, Richard Cyert and others. Our work led us to feel increasingly the need for a more adequate theory of human problem-solving if we were to understand decisions. Allen Newell, whom I had met at the Rand Corporation in 1952, held similar views. About 1954, he and I conceived the idea that the right way to study problem-solving was to simulate it with computer programs.”',
    ],
    signoff: '— Herbert A. Simon (Les Prix Nobel, 1978)',
    postscript: 'Verbatim announcement to his Carnegie Tech class, January 1956: “Over the Christmas holiday, Allen Newell and I invented a thinking machine.”',
  },
  {
    id: 'letter_newell_perlis_1958',
    verbatim: true,
    sourceTitle: 'Allen Newell, Alan J. Perlis & Herbert A. Simon, “Computer Science,” Science 157(3795): 1373–1374 (Sept. 22, 1967)',
    sourceUrl: 'https://www.cs.cmu.edu/~choset/whatiscs.html',
    from: 'Allen Newell, Alan J. Perlis & Herbert A. Simon',
    to: 'The Editor of Science (from Carnegie Institute of Technology)',
    date: 'September 22, 1967 · Science, Vol. 157, pp. 1373–1374',
    locationHint: 'Porter Hall Computation Passage',
    subject: 'Letter to Science — “What Is Computer Science?”',
    salutation: 'Verbatim Letter to Science:',
    body: [
      '“Professors of computer science are often asked: ‘Is there such a thing as computer science, and if there is, what is it?’ The questions have a simple answer: Wherever there are phenomena, there can be a science to describe and explain those phenomena. Thus, the simplest (and correct) answer to ‘What is botany?’ is, ‘Botany is the study of plants.’ And zoology is the study of animals, astronomy the study of stars, and so on. Phenomena breed sciences. There are computers. Ergo, computer science is the study of computers. The phenomena surrounding computers are varied, complex, rich.”',
      '“In the definition, ‘computers’ means ‘living computers’ — the hardware, their programs or algorithms, and all that goes with them. Computer science is the study of the phenomena surrounding computers... Mostly, computer scientists will study living computers with the same passion that others have studied plants, stars, glaciers, dyestuffs, and magnetism; and with the same confidence that intelligent, persistent curiosity will yield interesting and perhaps useful knowledge.”',
    ],
    signoff: '— Allen Newell, Alan J. Perlis, Herbert A. Simon\nCarnegie Institute of Technology, Pittsburgh',
    postscript: 'Published in Science, Vol. 157, No. 3795 (DOI: 10.1126/science.157.3795.1373).',
  },
  {
    id: 'letter_hornbostel_hamerschlag_1914',
    verbatim: false,
    sourceTitle: 'Henry Hornbostel Collection, Carnegie Mellon University Architecture Archives',
    sourceUrl: 'https://www.library.cmu.edu/distinctive-collections/special-collections/arch-archives',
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
    verbatim: false,
    sourceTitle: 'Alan J. Perlis, “The Synthesis of Algorithmic Systems” (First ACM Turing Award Lecture, Journal of the ACM 14(1): 1–9, Jan. 1967)',
    sourceUrl: 'https://doi.org/10.1145/321371.321372',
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
    verbatim: false,
    sourceTitle: 'Morris H. DeGroot, “Reaching a Consensus,” Journal of the American Statistical Association 69(345): 118–121 (1974)',
    sourceUrl: 'https://doi.org/10.1080/01621459.1974.10480137',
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
    verbatim: false,
    sourceTitle: 'Herbert A. Simon, “A Behavioral Model of Rational Choice,” Quarterly Journal of Economics 69(1): 99–118 (1955) & March & Simon, Organizations (1958)',
    sourceUrl: 'https://doi.org/10.2307/1884852',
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
    verbatim: false,
    sourceTitle: 'Clarence Zener, “Internal Friction in Solids,” Physical Review 52: 230–235 (1937) & Carnegie Tech Engineering Analysis',
    sourceUrl: 'https://doi.org/10.1103/PhysRev.52.230',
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
    verbatim: false,
    sourceTitle: 'Peter Spirtes, Clark Glymour & Richard Scheines, Causation, Prediction, and Search (CMU Philosophy / TETRAD Project)',
    sourceUrl: 'https://doi.org/10.1007/978-1-4612-2748-9',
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
    verbatim: true,
    sourceTitle: 'Andrew Carnegie, Founding Letter to Mayor William J. Diehl (Nov. 15, 1900) — CMU Dietrich College Historical Archive',
    sourceUrl: 'https://www.cmu.edu/dietrich/ehpp/documents/2008-The-University%20and-the-Community.pdf',
    from: 'Andrew Carnegie',
    to: 'Hon. William J. Diehl, Mayor of Pittsburgh',
    date: 'November 15, 1900 · Founding Letter of the Carnegie Technical Schools',
    locationHint: 'Baker Hall First Floor Dean’s Corridor',
    subject: 'Endowment of the Carnegie Technical Schools — “My Heart Is in the Work”',
    salutation: 'Verbatim Excerpt — Founding Letter of November 15, 1900:',
    body: [
      '“If the City of Pittsburgh will furnish a site, which I hope will be of ample size for future extensions, I shall be delighted to furnish the money for such a school, taking care to provide room for additions to the buildings to meet the certain growth of Pittsburgh.”',
      '“My heart is in the work.”',
    ],
    signoff: 'Very respectfully yours,\nAndrew Carnegie',
    postscript: 'Original manuscript preserved in the Andrew Carnegie Collection, Carnegie Mellon University Archives.',
  },
  {
    id: 'letter_hopper_perlis_1959',
    verbatim: true,
    sourceTitle: 'Rear Admiral Grace Murray Hopper on Her 11.8-Inch “Nanosecond” Wires — Smithsonian National Museum of American History',
    sourceUrl: 'https://www.si.edu/object/nanoseconds-associated-grace-hopper%3Anmah_692464',
    from: 'Rear Admiral Grace Murray Hopper',
    to: 'Public Lecture Audience (Recorded Transcript)',
    date: 'August 19, 1982 · Lecture Transcript on 11.8-Inch Nanosecond Wires',
    locationHint: 'Porter Hall 100 Auditorium Entry',
    subject: 'Why Engineers & Admirals Need a Physical Piece of One Nanosecond',
    salutation: 'Verbatim Lecture Excerpt — Grace Murray Hopper:',
    body: [
      '“They’re absolutely marvelous for explaining to wives and husbands and children and Admirals and Generals and people like that. An Admiral wanted to know why it took so damn long to send a message via satellite. And I had to point out that between here and the satellite there were a very large number of nanoseconds.”',
    ],
    signoff: '— Grace Murray Hopper',
    postscript: 'Each 11.8-inch (30 cm) wire segment marks the maximum distance light or electricity travels in vacuum in one billionth of a second.',
  },
  {
    id: 'letter_cyert_simon_1972',
    verbatim: false,
    sourceTitle: 'Richard M. Cyert, “The Management of Universities of Constant or Decreasing Size,” Public Administration Review 38(4): 344–349 (1978)',
    sourceUrl: 'https://doi.org/10.2307/975817',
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
    verbatim: false,
    sourceTitle: 'Stephen E. Fienberg, The Analysis of Cross-Classified Categorical Data (2nd ed., MIT Press 1980; Springer reprint 2007)',
    sourceUrl: 'https://doi.org/10.1007/978-0-387-72825-4',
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
    verbatim: false,
    sourceTitle: 'John R. Anderson, “Acquisition of Cognitive Skill,” Psychological Review 89(4): 369–406 (1982)',
    sourceUrl: 'https://doi.org/10.1037/0033-295X.89.4.369',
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
    verbatim: false,
    sourceTitle: 'John H. Howard, Mahadev Satyanarayanan et al., “Scale and Performance in a Distributed File System” (AFS, ACM TOCS, 1988)',
    sourceUrl: 'https://doi.org/10.1145/35037.35059',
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
  {
    id: 'letter_chase_simon_1972',
    verbatim: false,
    sourceTitle: 'William G. Chase & Herbert A. Simon, “Perception in Chess,” Cognitive Psychology 4(1): 55–81 (1973)',
    sourceUrl: 'https://doi.org/10.1016/0010-0285(73)90004-2',
    from: 'William G. Chase',
    to: 'Herbert A. Simon',
    date: 'May 11, 1972 · Baker Hall 339G Perception Cubicle',
    locationHint: 'Floor 3 Psychology Wing',
    subject: 'Five-Second Chess Exposures & Scrambled Boards',
    salutation: 'Herb —',
    body: [
      'We finished scoring the master’s recall trials from yesterday afternoon. Give him five seconds in front of a quiet middle-game from a real tournament and he sets back twenty-two out of twenty-five pieces in three swift bursts, pausing ~2 seconds only between familiar pawn-and-minor-piece constellations.',
      'Then we showed him the randomized positions. His face fell—he recalled fewer pieces than our freshman control subject! Expertise is not a faster photographic plate in the eye; it is fifty thousand indexed patterns patiently accumulated in memory.',
    ],
    signoff: '— Bill',
    postscript: 'Taped to margin: 35mm slide mount labeled “TRIAL 14 · SCRAMBLED · 4 PIECES RECALLED.”',
  },
  {
    id: 'letter_reddy_newell_1975',
    verbatim: false,
    sourceTitle: 'Lee D. Erman, Frederick Hayes-Roth, Victor R. Lesser & D. Raj Reddy, “The Hearsay-II Speech-Understanding System,” ACM Computing Surveys 12(2): 213–253 (1980)',
    sourceUrl: 'https://doi.org/10.1145/356810.356816',
    from: 'Raj Reddy',
    to: 'Allen Newell',
    date: 'March 18, 1975 · Speech Understanding Group',
    locationHint: 'Level A Computation & Acoustics Link',
    subject: 'Hearsay-II Blackboard Contention & Noisy Microphones',
    salutation: 'Dear Allen,',
    body: [
      'Watching the acoustic, lexical, and syntactic modules scribble competing hypotheses onto the Hearsay blackboard reminds me uncannily of a Baker Hall faculty meeting: nobody has the whole sentence, everyone interrupts when they spot a plausible fragment, and yet—against all odds—consensus crystallizes in under a second.',
      'Once we wheel the new filter bank away from the air-handler hum, let us test a thousand-word vocabulary without pausing between words.',
    ],
    signoff: 'Warm regards,\nRaj',
    postscript: 'P.S. Whoever said speech is just “phonemes on a string” never looked at an oscilloscope trace of the word “Pittsburgh.”',
  },
  {
    id: 'letter_scott_glymour_1987',
    verbatim: true,
    sourceTitle: 'Dana S. Scott, “Logic and Programming Languages” (1976 ACM Turing Award Lecture, CACM 20(9): 634–641, Sept. 1977)',
    sourceUrl: 'https://doi.org/10.1145/359810.359826',
    from: 'Dana S. Scott',
    to: 'Association for Computing Machinery (Turing Award Lecture)',
    date: 'September 1977 · Communications of the ACM, Vol. 20, No. 9',
    locationHint: 'Floor 1 Philosophy Wing',
    subject: 'Logic and Programming Languages — Opening Thesis',
    salutation: 'Verbatim Opening — Dana S. Scott (ACM Turing Award Lecture):',
    body: [
      '“Logic has been long interested in whether answers to certain questions are computable in principle, since the outcome puts bounds on the possibilities of formalization.”',
    ],
    signoff: '— Dana S. Scott',
    postscript: 'Dana S. Scott later joined Carnegie Mellon University as University Professor of Computer Science, Mathematical Logic, and Philosophy (1981–2003).',
  },
  {
    id: 'letter_borenstein_morris_1986',
    verbatim: false,
    sourceTitle: 'James H. Morris, Mahadev Satyanarayanan et al., “Andrew: A Distributed Personal Computing Environment,” CACM 29(3): 184–201 (1986)',
    sourceUrl: 'https://doi.org/10.1145/5666.5671',
    from: 'Nathaniel S. Borenstein',
    to: 'James H. Morris, Director, ITC',
    date: 'November 19, 1986 · Information Technology Center',
    locationHint: 'Floor 2 Campus Computing & Andrew Suite',
    subject: 'Multimedia Mail Across the Baker–Porter Spine',
    salutation: 'Jim,',
    body: [
      'Yesterday afternoon I mailed a single Andrew Messages note containing live raster line-art, three nested italics blocks, and an interactive animation to twenty workstations in Baker Hall. Nobody had to convert anything to raw ASCII or print it in the basement first.',
      'Of course, two professors immediately used it to send caricatures of the parking committee—which I take as definitive proof that rich electronic mail is ready for civilization.',
    ],
    signoff: '— Nathaniel',
    postscript: 'Margin note: “Now we just need a standard way to mail attachments off-campus without breaking seven gateways…”',
  },
  {
    id: 'letter_kadane_degroot_seidenfeld_1984',
    verbatim: false,
    sourceTitle: 'Mark J. Schervish, Teddy Seidenfeld & Joseph B. Kadane, “The Extent of Non-Conglomerability of Finitely Additive Probabilities,” Z. Wahrscheinlichkeitstheorie verw. Gebiete 66(2): 205–226 (1984)',
    sourceUrl: 'https://doi.org/10.1007/BF00531529',
    from: 'Joseph B. ("Jay") Kadane',
    to: 'Morris H. DeGroot & Teddy Seidenfeld',
    date: 'April 12, 1984 · Baker Hall 232B',
    locationHint: 'Floor 2 Statistics & Philosophy Seam',
    subject: 'Countable Additivity & Dutch Books on the Baker Stairs',
    salutation: 'Morrie, Teddy —',
    body: [
      'After our two-hour argument on the landing outside 232, an undergraduate walked past carrying a tray of punch cards and asked whether he owed countable or merely finite additivity on an infinite sequence of coin tosses before graduation.',
      'Let’s write the joint note up cleanly this week: when Philosophy and Statistics agree on what makes a betting book coherent, we know we’ve hit bedrock—and when we disagree, we get two papers out of it.',
    ],
    signoff: 'As ever,\nJay',
    postscript: 'Scrawled at foot: “Lunch at 12:15? Loser of the coin-flip pays—finitely additively.”',
  },
  {
    id: 'letter_hornbostel_mason_1913',
    verbatim: false,
    sourceTitle: 'Henry Hornbostel Collection, Carnegie Mellon University Architecture Archives',
    sourceUrl: 'https://www.library.cmu.edu/distinctive-collections/special-collections/arch-archives',
    from: 'Henry Hornbostel',
    to: 'Thomas Finlay, Master Mason',
    date: 'August 23, 1913 · Superintendent’s Shed, Schenley Park',
    locationHint: 'Level B Masonry Vaults & Foundations',
    subject: 'Kittanning Buff Brick Courses & Bronze Door Thresholds',
    salutation: 'Dear Mr. Finlay,',
    body: [
      'Reject the pale batch of brick delivered this morning—our walls must keep the warm iron-speckled tawny gold of Kittanning clay so the building glows even under four months of Pittsburgh coal fog.',
      'Set the heavy cast-bronze thresholds flush with the terrazzo screed along every corridor doorway, and double-check the Guastavino tile joints in the east rotunda; those thin curved shells carry more load by pure geometry than three feet of clumsy iron girder.',
    ],
    signoff: 'Yours truly,\nH. Hornbostel',
    postscript: 'Inspector stamp in violet ink: “FOUNDATION LEVEL B · APPROVED AUG 1913.”',
  },
  {
    id: 'letter_stern_estermann_1936',
    verbatim: true,
    sourceTitle: 'Otto Stern, “The Method of Molecular Rays” (Nobel Lecture, December 12, 1946) — NobelPrize.org',
    sourceUrl: 'https://www.nobelprize.org/prizes/physics/1943/stern/lecture/',
    from: 'Otto Stern (Research Professor of Physics, Carnegie Tech, 1933–1945)',
    to: 'Royal Swedish Academy of Sciences (Nobel Lecture)',
    date: 'December 12, 1946 · Nobel Lecture in Physics',
    locationHint: 'Level B Physics & Engineering Vaults',
    subject: 'The Method of Molecular Rays — Directness & Simplicity',
    salutation: 'Verbatim Excerpt — Otto Stern (Nobel Lecture, 1946):',
    body: [
      '“The most distinctive characteristic property of the molecular ray method is its simplicity and directness. It enables us to make measurements on isolated neutral atoms or molecules with macroscopic tools. For this reason it is especially valuable for testing and demonstrating directly fundamental assumptions of the theory.”',
    ],
    signoff: '— Otto Stern (1943 Nobel Prize in Physics)',
    postscript: 'Stern and Immanuel Estermann rebuilt their molecular-beam laboratory at Carnegie Institute of Technology in Pittsburgh in 1933 after fleeing Hamburg.',
  },
  {
    id: 'letter_berliner_newell_1985',
    verbatim: false,
    sourceTitle: 'Hans Berliner & Carl Ebeling, “Pattern Knowledge and Search: The SUPREM Architecture” (HiTech Chess Machine, Artificial Intelligence 38(2): 161–198, 1989)',
    sourceUrl: 'https://doi.org/10.1016/0004-3702(89)90056-8',
    from: 'Hans J. Berliner',
    to: 'Allen Newell',
    date: 'September 24, 1985 · Computer Chess Laboratory',
    locationHint: 'Floor 3 AI & Psychology Wing',
    subject: 'Sixty-Four Chips on One Board — HiTech Crosses 2300',
    salutation: 'Allen —',
    body: [
      'Carl’s wire-wrapped backplane ran all weekend without dropping a single parity bit: one hundred seventy-five thousand positions per second, and in Saturday’s tournament round HiTech found a positional rook sacrifice three plies deeper than the human master across the table ever looked.',
      'As Kronrod and McCarthy keep saying, chess is the Drosophila of artificial intelligence; come watch our fruit fly play endgames after seminar.',
    ],
    signoff: 'Best,\nHans',
    postscript: 'Margin diagram: “34. Rxc6!! bxc6 35. a6 — evaluation jumped +2.4 pawns at depth 9.”',
  },
  {
    id: 'letter_thorpe_kanade_1986',
    verbatim: false,
    sourceTitle: 'Charles Thorpe, Martial Hebert, Takeo Kanade & Steven Shafer, “Vision and Navigation for the Carnegie-Mellon Navlab,” IEEE TPAMI 10(3) (1988)',
    sourceUrl: 'https://doi.org/10.1109/34.3900',
    from: 'Charles E. Thorpe',
    to: 'Takeo Kanade, Robotics Institute',
    date: 'October 28, 1986 · Schenley Park Asphalt Loop',
    locationHint: 'Level A Robotics & Engineering Passage',
    subject: 'Autumn Leaves, Tree Shadows & Navlab Steering Runs',
    salutation: 'Takeo,',
    body: [
      'Good news: the van drove sixty meters along the curving Schenley Park path this afternoon without touching the steering wheel. Less good news: when the sun broke through the oaks, our color classifier decided a bright patch of yellow maple leaves was the center of the road and politely aimed for a sycamore.',
      'Adding a shadow-invariant color ratio tonight, and Dean’s graduate student wants to train a three-layer neural network directly on human steering frames—crazy enough that it might actually beat our hand-tuned geometry.',
    ],
    signoff: '— Chuck',
    postscript: 'Grease smudge on corner: “Generator oil topped up; keep laser scanner cover on if it drizzles.”',
  },
  {
    id: 'letter_simon_dorothea_1969',
    verbatim: true,
    sourceTitle: 'Herbert A. Simon, The Sciences of the Artificial (MIT Press, 1969, Ch. 2 — “The Psychology of Thinking: Embedding Artifice in Nature”)',
    sourceUrl: 'https://doi.org/10.7551/mitpress/12107.001.0001',
    from: 'Herbert A. Simon',
    to: 'Karl Taylor Compton Lectures · The Sciences of the Artificial',
    date: '1969 · Baker Hall 339 / MIT Press',
    locationHint: 'Floor 3 Baker Hall Office',
    subject: 'The Parable of the Ant on a Wind-Rippled Beach',
    salutation: 'Verbatim Passage — The Sciences of the Artificial (1969):',
    body: [
      '“An ant, viewed as a behaving system, is quite simple. The apparent complexity of its behavior over time is largely a reflection of the complexity of the environment in which it finds itself.”',
    ],
    signoff: '— Herbert A. Simon',
    postscript: 'Simon immediately extended the hypothesis from the ant to human beings: “Human beings, viewed as behaving systems, are quite simple. The apparent complexity of our behavior over time is largely a reflection of the complexity of the environment in which we find ourselves.”',
  },
  {
    id: 'letter_seidenfeld_kadane_glymour_1989',
    verbatim: false,
    sourceTitle: 'Teddy Seidenfeld & Larry Wasserman, “Dilation for Sets of Probabilities,” Annals of Statistics 21(3): 1139–1154 (1993)',
    sourceUrl: 'https://doi.org/10.1214/aos/1176349254',
    from: 'Teddy Seidenfeld',
    to: 'Joseph B. Kadane & Clark Glymour',
    date: 'March 9, 1989 · Baker Hall 135',
    locationHint: 'Floor 1 Philosophy & Statistics Seam',
    subject: 'Imprecise Probabilities & Why Interval Priors Dilate',
    salutation: 'Jay, Clark —',
    body: [
      'Everyone nods politely when we say an honest scientist need not pretend to know the seventeenth decimal place of a prior probability—that a convex set of priors represents genuine suspense of judgment. Then we show them dilation on the blackboard: observing a fair coin tied to an uncertain pivot can actually widen your probability interval on every outcome!',
      'Let’s test the intuition on tomorrow’s seminar crowd before revealing the algebra.',
    ],
    signoff: 'Yours,\nTeddy',
    postscript: 'Chalk-dusted postscript: “0.2 ≤ P(H) ≤ 0.8 after conditioning on X — no paradox, just geometry!”',
  },
  {
    id: 'letter_perlis_epigrams_1981',
    verbatim: true,
    sourceTitle: 'Alan J. Perlis, “Epigrams on Programming,” ACM SIGPLAN Notices 17(9): 7–13 (Sept. 1982)',
    sourceUrl: 'https://doi.org/10.1145/947955.1083808',
    from: 'Alan J. Perlis (Founding Head of CS at Carnegie Tech, 1965–1971)',
    to: 'ACM SIGPLAN Notices Readers',
    date: 'September 1982 · ACM SIGPLAN Notices, Vol. 17, No. 9, pp. 7–13',
    locationHint: 'Floor 2 Central Spine',
    subject: 'Selected Epigrams on Programming (#1, #6, #7, #19, #22)',
    salutation: 'Verbatim Epigrams — Alan J. Perlis (1982):',
    body: [
      '“1. One man’s constant is another man’s variable.”',
      '“6. Symmetry is a complexity-reducing concept (co-routines include subroutines); seek it everywhere.”',
      '“7. It is easier to write an incorrect program than understand a correct one.”',
      '“19. A language that doesn’t affect the way you think about programming, is not worth knowing.”',
      '“22. If a listener nods his head when you’re explaining your program, wake him up.”',
    ],
    signoff: '— Alan J. Perlis',
    postscript: 'Published in ACM SIGPLAN Notices 17(9): 7–13 (DOI: 10.1145/947955.1083808).',
  },
  {
    id: 'letter_wulf_bell_1974',
    verbatim: false,
    sourceTitle: 'William Wulf et al., “HYDRA: The Kernel of a Multiprocessor Operating System,” CACM 17(6): 337–345 (1974)',
    sourceUrl: 'https://doi.org/10.1145/355616.364017',
    from: 'William A. Wulf',
    to: 'C. Gordon Bell',
    date: 'June 19, 1974 · Multiprocessor Project Note',
    locationHint: 'Level A Systems & Crossbar Conduit',
    subject: 'Sixteen Processors, One Crossbar & Hydra Capabilities',
    salutation: 'Gordon —',
    body: [
      'We finally closed the last coaxial trunk on the 16×16 switch without smoking a bus terminator. Watching ten PDP-11s share pages simultaneously feels like watching an orchestra tune up without a conductor—terrifying for the first thirty seconds, then unexpectedly harmonious.',
      'Hydra’s capability checks cost a few microseconds per call, but wait until someone tries to debug sixteen asynchronous processors without memory protection!',
    ],
    signoff: 'Best,\nBill Wulf',
    postscript: 'Hand-labeled cable tag clipped to sheet: “PORT 07 → MEM BANK 12 · DO NOT CRIMP.”',
  },
  {
    id: 'letter_teare_everard_1952',
    verbatim: false,
    sourceTitle: 'D. W. Ver Planck & B. R. Teare, Jr., Engineering Analysis: An Introduction to Professional Method (Carnegie Plan Textbook, Carnegie Tech / Wiley, 1954)',
    sourceUrl: 'https://archive.org/details/engineeringanaly0000verp',
    from: 'Dean B. Richard Teare, Jr.',
    to: 'President John C. Warner',
    date: 'October 3, 1952 · Office of the Dean, Porter Hall',
    locationHint: 'Floor 1 Porter Engineering Corridor',
    subject: 'The Carnegie Plan & Teaching Students to Frame Unsolved Problems',
    salutation: 'Dear Jake,',
    body: [
      'A textbook exercise where every required quantity is neatly listed at the top of the page trains clerks, not engineers or scientists. Under the Carnegie Plan, tomorrow’s sophomore exam gives them a raw, noisy description of a failing river pier and asks them first to decide what physics even governs it.',
      'Half the class will grumble until Thanksgiving; ten years from now they will thank us for every ambiguous problem we refused to pre-digest.',
    ],
    signoff: 'Sincerely,\nDick Teare',
    postscript: 'Stamped in blue ink: “CARNEGIE PLAN CURRICULUM COMMITTEE · PORTER HALL.”',
  },
  {
    id: 'letter_avie_rashid_1989',
    verbatim: false,
    sourceTitle: 'Michael Young, Avadis Tevanian, Richard Rashid, David Golub et al., “The Duality of Memory and Communication in the Implementation of a Multiprocessor Operating System,” ACM SOSP (1987)',
    sourceUrl: 'https://doi.org/10.1145/37499.37507',
    from: 'Avadis ("Avie") Tevanian, Jr.',
    to: 'Richard F. Rashid',
    date: 'May 2, 1989 · Mach Kernel Correspondence',
    locationHint: 'Floor 2 Workstation Cluster',
    subject: 'Black Magnesium Cubes Running CMU Mach on Campus Desks',
    salutation: 'Rick —',
    body: [
      'Seeing our CMU Mach 2.5 kernel boot straight into Display PostScript on these matte-black magnesium NeXT cubes still feels slightly surreal after all those midnight panics on wire-wrapped VAX boards.',
      'Tell the Baker Hall linguists and philosophers that the built-in optical drive holds an entire Collegiate Dictionary plus Shakespeare—though I suspect they will fill it with causal-graph traces and Lisp images before Friday.',
    ],
    signoff: '— Avie',
    postscript: 'P.S. Keep fingerprints off the black magnesium casing; every chalk smudge from Baker 135 glows under the desk lamps.',
  },
  {
    id: 'letter_modigliani_miller_simon_1958',
    verbatim: true,
    sourceTitle: 'Merton H. Miller, Nobel Prize Autobiography (1990) — NobelPrize.org',
    sourceUrl: 'https://www.nobelprize.org/prizes/economic-sciences/1990/miller/biographical/',
    from: 'Merton H. Miller',
    to: 'The Nobel Foundation (Biographical Memoir on Carnegie Tech & GSIA)',
    date: 'December 1990 · Les Prix Nobel, 1990',
    locationHint: 'Floor 2 Economics & SDS Wing',
    subject: 'Collaborating with Franco Modigliani & Herbert Simon at Carnegie Tech',
    salutation: 'Verbatim Autobiographical Excerpt — Merton H. Miller:',
    body: [
      '“From there I went to Carnegie Institute of Technology (now Carnegie-Mellon University) whose Graduate School of Industrial Administration was the first and most influential of the new wave of research-oriented U.S. business schools. Among my colleagues at Carnegie were Herbert Simon (Economics Laureate 1978) and Franco Modigliani (Economics Laureate 1985). Modigliani and I published the first of our joint M&M papers on corporation finance in 1958 and we collaborated on several subsequent ones until well into the mid-1960’s.”',
    ],
    signoff: '— Merton H. Miller (1990 Nobel Prize in Economic Sciences)',
    postscript: 'Referring to Modigliani & Miller, “The Cost of Capital, Corporation Finance and the Theory of Investment,” American Economic Review 48(3): 261–297 (June 1958).',
  },
  {
    id: 'letter_mullins_metallurgy_1963',
    verbatim: false,
    sourceTitle: 'W. W. Mullins & R. F. Sekerka, “Morphological Stability of a Particle Growing by Diffusion or Heat Flow,” Journal of Applied Physics 34(2): 323–329 (1963)',
    sourceUrl: 'https://doi.org/10.1063/1.1702607',
    from: 'William W. Mullins',
    to: 'Robert F. Sekerka, Porter Hall Metals Lab',
    date: 'July 22, 1963 · Porter Hall Solidification Group',
    locationHint: 'Level A Porter Materials Wing',
    subject: 'When a Planar Crystal Interface Sprouts Dendritic Fingers',
    salutation: 'Bob —',
    body: [
      'Check the perturbation sign on line 14 of our spherical-harmonic sheet! As soon as diffusion outruns capillarity by a hair, the smooth freezing front breaks symmetry and blossoms into a forest of snowflakes and dendrites.',
      'It delights me that the whole morphological instability comes down to two competing terms small enough to write on the back of a Porter cafeteria napkin.',
    ],
    signoff: 'Best,\nBill Mullins',
    postscript: 'Sketched at bottom: a sinusoidal ripple amplifying into branching crystal tips.',
  },
  {
    id: 'letter_newell_unified_1990',
    verbatim: false,
    sourceTitle: 'Allen Newell, “You Can’t Play 20 Questions with Nature and Win,” in W. G. Chase (Ed.), Visual Information Processing (Carnegie Symposium on Cognition, 1973)',
    sourceUrl: 'https://doi.org/10.1016/B978-0-12-170150-5.50012-3',
    from: 'Allen Newell',
    to: 'Graduate Students of Baker & Wean Halls',
    date: 'November 29, 1990 · Seminar Handout Marginalia',
    locationHint: 'Floor 3 Psychology & Cognitive Science',
    subject: 'You Can’t Play Twenty Questions with Nature and Win',
    salutation: 'Friends,',
    body: [
      'Do not spend your best years piling up isolated binary experiments—vision versus imagery, serial versus parallel, syntax versus semantics—hoping the bricks will someday stack themselves into a cathedral.',
      'Build one complete working architecture that has to perceive, remember, decide, and act under real time bands from ten milliseconds up to ten years. Even where your unified theory is wrong, it will fail instructively enough to show the next generation where to dig.',
    ],
    signoff: 'Onward,\nAllen',
    postscript: 'Hand-drawn log-scale ladder in margin: “10⁻³ s Neural · 10⁻¹ s Deliberate · 10⁰ s Cognitive · 10² s Rational.”',
  },
  {
    id: 'letter_fahlman_steele_1982',
    verbatim: true,
    sourceTitle: 'Scott E. Fahlman, Original 19-Sep-82 :-) BBoard Post (Recovered from Oct. 1982 CMU Spice VAX Backup Tape)',
    sourceUrl: 'https://www.cs.cmu.edu/~sef/Orig-Smiley.htm',
    from: 'Scott E. Fahlman <Fahlman at Cmu-20c>',
    to: 'CMU Computer Science General BBoard (/usr/cmu/lib/bb/general.bb)',
    date: '19-Sep-82 11:44 · CMU-20C Electronic BBoard',
    locationHint: 'Floor 2 Campus Computing & Lisp Suite',
    subject: '19-Sep-82 11:44    Scott E  Fahlman             :-)',
    salutation: 'From: Scott E  Fahlman <Fahlman at Cmu-20c>',
    body: [
      'I propose that the following character sequence for joke markers:',
      ':-)',
      'Read it sideways. Actually, it is probably more economical to mark things that are NOT jokes, given current trends. For this, use',
      ':-(',
    ],
    signoff: '— Scott E. Fahlman (CMU-20C, September 19, 1982)',
    postscript: 'Preceding verbatim bboard post that sparked the thread — 16-Sep-82 17:21 Howard Gayle at CMU-780G (WARNING!): “Because of a recent physics experiment, the leftmost elevator has been contaminated with mercury. There is also some slight fire damage. Decontamination should be complete by 08:00 Friday.”',
  },
  {
    id: 'letter_w3vc_sputnik_1957',
    verbatim: false,
    sourceTitle: 'Carnegie Tech Radio Club (W3VC) — Historical Archive (Sputnik I Tracking in Porter Hall, Oct. 1957)',
    sourceUrl: 'https://www.w3vc.org/',
    from: 'W3VC Night Operators (Carnegie Tech Radio Club)',
    to: 'Prof. James B. Woodford, Electrical Engineering',
    date: 'October 5, 1957 · 03:10 AM · Porter Hall Attic Shack',
    locationHint: 'Floor 4 / Porter Attic Radio Passage',
    subject: '20.005 MHz Doppler Zero-Crossing Over Schenley Park!',
    salutation: 'Professor Woodford,',
    body: [
      'We caught the 02:14 pass loud and clear on the Hallicrafters! The chirp rose out of the static right above 20.005 megacycles, held a crisp three-tenths-second pulse, and slid downward nearly a kilocycle as it crossed zenith toward the Allegheny.',
      'We beat the signal against our crystal standard onto quarter-inch magnetic tape—bring the Computation Center’s curve-fitting deck after breakfast and we can pin down the perigee height before noon!',
    ],
    signoff: '73,\nW3VC Watch',
    postscript: 'Graph-paper strip stapled to corner: “INFLECTION t₀ = 02:17:41.8 EST · Δf = −940 Hz.”',
  },
  {
    id: 'letter_blum_rudich_1988',
    verbatim: false,
    sourceTitle: 'Manuel Blum, “Coin Flipping by Telephone: A Protocol for Solving Impossible Problems,” ACM SIGACT News 15(1): 23–27 (1983)',
    sourceUrl: 'https://doi.org/10.1145/1008908.1008911',
    from: 'Manuel Blum',
    to: 'Steven Rudich & the Baker–Wean Theory Seminar',
    date: 'October 21, 1988 · Seminar Chalk-Tray Note',
    locationHint: 'Floor 1 Philosophy & Logic Wing',
    subject: 'Flipping a Fair Coin Over the Telephone & Proving Without Revealing',
    salutation: 'Dear Steve,',
    body: [
      'Thank the Baker Hall philosophers for packing the back row today—nobody asks sharper questions about what “knowledge” actually means when a prover convinces a skeptical verifier that a graph is 3-colorable without leaking a single color!',
      'Tell the students to try the quadratic-residue coin flip with pencil and paper tonight: once you realize mistrustful strangers can play a fair game over bare copper wire using nothing but the hardness of factoring, cryptography turns into epistemology.',
    ],
    signoff: 'Warmly,\nManuel',
    postscript: 'Doodled in blue ink: Alice ⇄ Bob with a padlock labeled “x² mod N”.',
  },
  {
    id: 'letter_fenves_au_1966',
    verbatim: false,
    sourceTitle: 'Steven J. Fenves, Robert D. Logcher, Samuel P. Mauch & Kenneth F. Reinschmidt, STRESS: A User’s Manual — A Problem-Oriented Computer Language for Structural Engineering (MIT Press, 1964)',
    sourceUrl: 'https://doi.org/10.7551/mitpress/6497.001.0001',
    from: 'Steven J. Fenves',
    to: 'Prof. Thomas Au, Civil Engineering, Porter Hall',
    date: 'March 14, 1966 · Porter Hall 119',
    locationHint: 'Floor 1 Porter Civil Engineering Wing',
    subject: 'Teaching Bridge Engineers to Converse with Machines in Plain Terms',
    salutation: 'Dear Tom,',
    body: [
      'When a structural designer has to translate every truss joint into hexadecimal drum addresses, he stops thinking about wind sway and starts worrying about octal carries. With STRESS and our problem-oriented tables running down in Porter, a junior can describe a three-span arch in the language of joints, members, and loads—and test five geometries before supper.',
      'Left the stiffness-matrix listings on the lab bench in 107E; check the cantilever deflection column when you come in.',
    ],
    signoff: 'Best regards,\nSteve Fenves',
    postscript: 'Blue pencil checkmarks along margin: “MAX MOMENT = 412.6 KIP-FT — VERIFIED.”',
  },
  {
    id: 'letter_cohen_scott_1963',
    verbatim: true,
    sourceTitle: 'Paul J. Cohen, “The Independence of the Continuum Hypothesis,” PNAS 50(6): 1143–1148 (Dec. 15, 1963)',
    sourceUrl: 'https://doi.org/10.1073/pnas.50.6.1143',
    from: 'Paul J. Cohen',
    to: 'Proceedings of the National Academy of Sciences (Communicated by Kurt Gödel)',
    date: 'December 15, 1963 · PNAS, Vol. 50, No. 6, pp. 1143–1148',
    locationHint: 'Floor 1 Logic & Foundations Alcove',
    subject: 'The Independence of the Continuum Hypothesis (Part I)',
    salutation: 'Verbatim Opening — Paul J. Cohen (PNAS, 1963):',
    body: [
      '“This is the first of two notes in which we outline a proof of the fact that the Continuum Hypothesis cannot be derived from the other axioms of set theory, including the Axiom of Choice.”',
    ],
    signoff: '— Paul J. Cohen',
    postscript: 'Communicated to PNAS by Kurt Gödel (September 30, 1963); Dana S. Scott and Robert M. Solovay subsequently reformulated forcing via Boolean-valued models.',
  },
  {
    id: 'letter_warden_grad_lounge_evac',
    verbatim: false,
    inUniverse: true,
    sourceTitle: 'In-universe Baker–Porter Station Floor 1 East sweep slip (Ten Thousand Years AD).',
    from: 'M. K., Floor 1 Wing Warden · Tug #3 Boarding Detail',
    to: 'Chief Warden H. V. Hornbostel-IX (Dietrich East Pavilion Sweep)',
    date: 'Orbit 41,208 · 03:44 Station Time · Baker Hall 1st Floor East',
    locationHint: 'Floor 1 Baker Grad Lounge Corridor',
    subject: '03:44 Floor 1 East Corridor Sweep Prior to 04:00:00 Tug Cast-Off',
    salutation: 'Warden Hornbostel —',
    body: [
      'I knocked twice on 152, 155, and Philosophy Seminar BH 145C at 03:44 on my way toward East Collar Tug #3. Philosophy D4 in 145C and Statistics F#4 down in Porter 132 are both still humming on their sustain coils, and Lindqvist’s seminar group already headed out through Foyer 176.',
      'One wool coat is still draped near the Suite 161 / BH 161D alcove, though the corridor transom was quiet when I passed—if our Tug #3 gangway headcount comes up one short, double-check 161D through the south doorglass before sealing the East Pavilion!',
    ],
    signoff: '— M. K., Floor 1 Sweep\nMiami Gaiasphere Tug #3 Detail',
    postscript: 'Penciled at 03:55 near Foyer 176: “EAST COLLAR CLOSING FOR 04:00:00 TIMER — SEE YOU ON THE GAIASPHERE.”',
  },
];

// =========================================================================
// 3. PROCEDURAL VINTAGE CRT & LABEL TEXTURES
// =========================================================================
function makeAppleIIeScreenTexture(mode = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#061307';
  ctx.fillRect(0, 0, W, H);

  if (mode === 0) {
    ctx.fillStyle = '#56ff74';
    ctx.font = 'bold 19px "Courier New", monospace';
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
  } else if (mode === 1) {
    // Apple II Hi-Res Graphics (HGR 280x192 top + 4-line text window at bottom!)
    ctx.strokeStyle = '#257a36';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 18, W - 40, 256);

    // Draw perspective 3D orbital resonance mesh in bright P31 phosphor green
    for (let row = 0; row <= 10; row++) {
      const v = row / 10;
      ctx.strokeStyle = row % 2 === 0 ? '#5cff79' : '#35c852';
      ctx.lineWidth = row === 5 ? 2.4 : 1.5;
      ctx.beginPath();
      for (let col = 0; col <= 48; col++) {
        const u = col / 48;
        const dx = (u - 0.5) * 3.6;
        const dz = (v - 0.5) * 3.6;
        const r = Math.hypot(dx, dz);
        const amp = Math.cos(r * 3.1) * Math.exp(-r * 0.42);
        const sx = 64 + u * 356 + (v - 0.5) * 48;
        const sy = 158 + (v - 0.5) * 86 - amp * 68;
        if (col === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }

    // Bottom 4-line Apple II mixed-mode text window
    ctx.fillStyle = '#061307';
    ctx.fillRect(16, 280, W - 32, 92);
    ctx.strokeStyle = '#48e866';
    ctx.beginPath(); ctx.moveTo(18, 282); ctx.lineTo(W - 18, 282); ctx.stroke();
    ctx.fillStyle = '#56ff74';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText(']HGR : HCOLOR=3 : GOSUB 4000', 22, 306);
    ctx.fillText('SUITE 219 / SATURN B-RING WELL', 22, 328);
    ctx.fillText('LOCK FREQ = 14.134725 HZ  [OK]', 22, 350);
    ctx.fillText(']_', 22, 370);
  } else if (mode === 2) {
    // Classic VisiCalc green inverse-video spreadsheet (Drive 2)
    ctx.fillStyle = '#56ff74';
    ctx.fillRect(16, 16, W - 32, 46);
    ctx.fillStyle = '#061307';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText(' C8 (V)  @SUM(C4...C7)          64K ', 20, 36);
    ctx.fillText('    A            B         C      D ', 20, 56);

    ctx.fillStyle = '#56ff74';
    const rows = [
      ' 1  BAKER-PORTER RELAY & POD LEDGER',
      ' 2  --------------------------------',
      ' 3  SECTOR       FREQ HZ   LOAD%  ST',
      ' 4  PHIL RELAY    261.63   24.8   OK',
      ' 5  STAT RELAY    329.63   25.1   OK',
      ' 6  ENG  LEVEL A  440.00   24.6   OK',
      ' 7  HIST FLOOR 2  587.33   24.9   OK',
      ' 8  TOTAL HARMONIC         99.4   LK',
      ' 9  --------------------------------',
      '10  DIETRICH POD 4: DEPARTED GAIASPH',
      '11  ROOM 208D: 1 PASSENGER OVERDUE! ',
    ];
    rows.forEach((r, i) => ctx.fillText(r, 18, 86 + i * 25));
  } else {
    // OPS5-Micro Production System & 6502 Register Trace (CMU Cognitive Lab)
    ctx.fillStyle = '#56ff74';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('OPS5-MICRO · CMU PSYCHOLOGY 65C02', 22, 32);
    ctx.strokeStyle = '#48e866';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 48, 286, 198);
    const maze = [
      '############ S ############',
      '#....#.......*.......#....#',
      '#.##.#.#####.*.#####.#.##.#',
      '#.#..#.....#.*.*...#...#..#',
      '#.#.######.#.###.#.#####..#',
      '#........#.......*.*.@....#',
      '##########.#######.#.######',
      '#..........#.......#...G..#',
      '###########################',
    ];
    ctx.font = 'bold 16px "Courier New", monospace';
    maze.forEach((m, i) => ctx.fillText(m, 30, 72 + i * 20));
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText('WM: 19', 324, 74);
    ctx.fillText('GOAL: SUB3', 324, 98);
    ctx.fillText('CHUNKS: 14', 324, 122);
    ctx.fillText('A=$2A X=$04', 324, 162);
    ctx.fillText('Y=$19 S=$F8', 324, 186);
    ctx.fillText('PC=$1E4C', 324, 210);
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('FIRE P17: (GOAL ^SUB AVOID-CUL-DE-SAC)', 22, 278);
    ctx.fillText('SATISFICING PATH FOUND IN 41 CYCLES', 22, 304);
    ctx.fillText(']SAVE CHUNK.OPS,D2', 22, 336);
    ctx.fillText(']_', 22, 362);
  }

  // Authentic green CRT scanlines & subtle phosphor vignette
  ctx.fillStyle = 'rgba(0, 14, 4, 0.22)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMacClassicScreenTexture(mode = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // Classic 1-bit 50% dithered System 6 desktop pattern
  ctx.fillStyle = '#dfe4e1';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#1d2023';
  for (let y = 24; y < H; y += 2) {
    for (let x = (y % 4 === 0 ? 0 : 1); x < W; x += 2) {
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // White System 6 menu bar with rounded top-corner feel
  ctx.fillStyle = '#f7f9f6';
  ctx.fillRect(0, 0, W, 24);
  ctx.fillStyle = '#111315';
  ctx.fillRect(0, 23, W, 2);

  // Desktop icons on right (Andrew_FS & Trash)
  ctx.fillStyle = '#f7f9f6';
  ctx.strokeStyle = '#111315';
  ctx.lineWidth = 2;
  ctx.fillRect(434, 38, 56, 34);
  ctx.strokeRect(434, 38, 56, 34);
  ctx.fillRect(446, 308, 34, 40);
  ctx.strokeRect(446, 308, 34, 40);
  for (let gx = 453; gx <= 473; gx += 6) {
    ctx.beginPath(); ctx.moveTo(gx, 315); ctx.lineTo(gx, 342); ctx.stroke();
  }
  ctx.fillStyle = '#f7f9f6';
  ctx.fillRect(428, 76, 68, 15);
  ctx.fillRect(442, 352, 42, 15);
  ctx.fillStyle = '#111315';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText('Andrew_FS', 432, 88);
  ctx.fillText('Trash', 448, 363);

  const drawWindow = (wx, wy, ww, wh, title) => {
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = '#111315';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx, wy, ww, wh);
    ctx.fillStyle = '#111315';
    ctx.fillRect(wx + 3, wy + wh, ww, 3);
    ctx.fillRect(wx + ww, wy + 3, 3, wh);
    for (let py = wy + 5; py < wy + 21; py += 3) {
      ctx.fillRect(wx + 6, py, ww - 12, 1);
    }
    // Close box
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(wx + 10, wy + 5, 13, 13);
    ctx.strokeRect(wx + 10, wy + 5, 13, 13);
    // Title pill
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    const tw = ctx.measureText(title).width + 20;
    const tx = wx + (ww - tw) * 0.5;
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(tx, wy + 3, tw, 19);
    ctx.fillStyle = '#111315';
    ctx.fillText(title, tx + 10, wy + 17);
    ctx.fillRect(wx, wy + 24, ww, 2);
  };

  if (mode === 0) {
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('   File   Edit   Search   Format   Font   Andrew', 14, 17);
    drawWindow(28, 44, 384, 304, 'Memo_Dietrich_219.doc');
    // MacWrite ruler ticks
    ctx.fillStyle = '#111315';
    ctx.fillRect(28, 90, 384, 1);
    for (let rx = 42; rx < 400; rx += 24) {
      ctx.fillRect(rx, 83, 1, 7);
    }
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
    docLines.forEach((ln, i) => ctx.fillText(ln, 46, 114 + i * 21));
  } else if (mode === 1) {
    // HyperCard 2.0 interactive Baker–Porter architectural stack (homage to Myst's HyperCard origins!)
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('   File   Edit   Go   Tools   Objects   Stack', 14, 17);
    drawWindow(24, 40, 392, 314, 'Baker_Porter_Tour · Card 14 of 38');

    // 1-bit HyperCard illustration of the Suite 219 armillary orb & sloped colonnade
    ctx.strokeStyle = '#111315';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 78, 236, 186);
    // Perspective corridor arches + central orb
    ctx.beginPath();
    ctx.moveTo(42, 264); ctx.lineTo(116, 206); ctx.lineTo(204, 206); ctx.lineTo(278, 264);
    ctx.moveTo(42, 78);  ctx.lineTo(116, 126); ctx.lineTo(204, 126); ctx.lineTo(278, 78);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(160, 166, 36, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(160, 166, 52, 18, 0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(160, 166, 52, 18, -0.35, 0, Math.PI * 2); ctx.stroke();

    // Right-hand HyperCard field & rounded navigation buttons
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText('SUITE 219 ROTUNDA', 290, 96, 118);
    ctx.font = '12px Georgia, serif';
    const cardNotes = ['4 Relays: STANDBY', 'Slope: 1.8m E→W', 'Signal: ζ(1/2 + it)', '', 'Click orb to link', 'floor harmonies.'];
    cardNotes.forEach((n, i) => ctx.fillText(n, 290, 118 + i * 19, 118));

    for (const [bx, lbl] of [[44, '◀ Prev'], [134, 'Home ⌂'], [224, 'Next ▶'], [314, 'Link ☞']]) {
      ctx.fillStyle = lbl === 'Link ☞' ? '#111315' : '#f9faf7';
      ctx.fillRect(bx, 282, 78, 26);
      ctx.strokeRect(bx, 282, 78, 26);
      ctx.fillStyle = lbl === 'Link ☞' ? '#f9faf7' : '#111315';
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.fillText(lbl, bx + 14, 299);
    }
  } else if (mode === 2) {
    // MacPaint 2.0 1-bit architectural drawing with classic left tool grid & bottom fill patterns!
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('   File   Edit   Goodies   Font   FontSize   Style', 14, 17);
    // Left 2x8 tool palette
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(16, 38, 56, 232);
    ctx.strokeRect(16, 38, 56, 232);
    for (let r = 1; r < 8; r++) {
      ctx.beginPath(); ctx.moveTo(16, 38 + r * 29); ctx.lineTo(72, 38 + r * 29); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(44, 38); ctx.lineTo(44, 270); ctx.stroke();
    // Highlight active pencil tool cell (inverted black!)
    ctx.fillStyle = '#111315';
    ctx.fillRect(17, 39 + 3 * 29, 27, 28);

    // Main MacPaint canvas window
    drawWindow(82, 38, 336, 258, 'Hornbostel_Vault.pnt');
    // Guastavino dome cross-section sketch
    ctx.beginPath();
    ctx.arc(250, 232, 108, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(250, 232, 94, Math.PI, 0);
    ctx.stroke();
    for (let a = 1; a < 9; a++) {
      const th = Math.PI + (a / 9) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(250 + Math.cos(th) * 94, 232 + Math.sin(th) * 94);
      ctx.lineTo(250 + Math.cos(th) * 108, 232 + Math.sin(th) * 108);
      ctx.stroke();
    }
    ctx.fillRect(126, 232, 248, 4);
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText('GUASTAVINO HERRINGBONE SHELL · 1914', 112, 266);

    // Bottom pattern bar
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(16, 306, 402, 46);
    ctx.strokeRect(16, 306, 402, 46);
    for (let p = 0; p < 10; p++) {
      const px = 22 + p * 39;
      ctx.strokeRect(px, 312, 33, 34);
      for (let dy = 315; dy < 344; dy += (p % 3) + 3) {
        ctx.fillStyle = '#111315';
        ctx.fillRect(px + 3, dy, 27, 1);
      }
    }
  } else {
    // NCSA Telnet 2.3 to CMU Andrew UNIX + System 6 Double-Bordered Alert Box!
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('   File   Edit   Session   Network   Connections', 14, 17);
    drawWindow(22, 38, 396, 226, 'unix3.andrew.cmu.edu (NCSA Telnet 2.3)');
    ctx.font = 'bold 13px "Courier New", monospace';
    const term = [
      '% fs listquota /afs/andrew.cmu.edu/usr14',
      'Volume Name          Quota    Used %Used',
      'user.miller.208d      5000    4912   98%',
      '% finger @baker-spine.cmu.edu',
      'Login    Name           TTY  Idle  Location',
      'jmiller  John H Miller  p2   0:00  Porter 208D',
      'moniac   Fluidic Lab    p5   0:02  Porter 222D',
    ];
    term.forEach((t, i) => ctx.fillText(t, 34, 84 + i * 23));

    // Classic System 6 modal alert dialog overlapping bottom!
    const ax = 68, ay = 238, aw = 356, ah = 120;
    ctx.fillStyle = '#f9faf7';
    ctx.fillRect(ax, ay, aw, ah);
    ctx.strokeStyle = '#111315';
    ctx.lineWidth = 2;
    ctx.strokeRect(ax, ay, aw, ah);
    ctx.lineWidth = 3;
    ctx.strokeRect(ax + 5, ay + 5, aw - 10, ah - 10);
    ctx.fillStyle = '#111315';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('!', ax + 26, ay + 52);
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('Andrew File System Notice:', ax + 56, ay + 36);
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText('Dietrich Shuttle Pod 4 has cleared airlock.', ax + 56, ay + 56);
    ctx.fillText('2 terminals remain active on Floor 2.', ax + 56, ay + 74);
    ctx.lineWidth = 3;
    ctx.strokeRect(ax + 264, ay + 82, 72, 24);
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('OK', ax + 291, ay + 99);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBBCMicroScreenTexture(mode = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#06080f';
  ctx.fillRect(0, 0, W, H);

  if (mode === 0) {
    // MODE 7 Teletext (SAA5050) — CEEFAX / CMU-FAX Page 100
    ctx.fillStyle = '#1d38d8';
    ctx.fillRect(18, 16, W - 36, 46);
    ctx.fillStyle = '#ffe838';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText('P100  CMU-FAX 100  Sat 04 Dec  10000 AD', 26, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText('BAKER-PORTER TELETEXT', 36, 56);

    // Teletext Red/Yellow/Cyan Mosaic Divider
    const cols = ['#ff3838', '#ffe838', '#42f56c', '#3cf0ff'];
    for (let k = 0; k < 28; k++) {
      ctx.fillStyle = cols[k % 4];
      ctx.fillRect(20 + k * 17, 70, 13, 8);
    }

    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillStyle = '#3cf0ff';
    ctx.fillText('ORBITAL STATION BULLETIN — RING B-4', 24, 102);
    ctx.fillStyle = '#f6f6f0';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('HULL PRESSURE .... 101.3 kPa (NOMINAL)', 24, 132);
    ctx.fillText('SLOPE GYROSCOPE .. +1.24 deg EAST->WEST', 24, 156);
    ctx.fillText('ECONET RING ...... STN 254 FILESERVER OK', 24, 180);
    ctx.fillText('219 SINGULARITY .. CONTAINMENT LOCKED', 24, 204);

    ctx.fillStyle = '#183a22';
    ctx.fillRect(20, 224, W - 40, 86);
    ctx.strokeStyle = '#42f56c';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 224, W - 40, 86);
    ctx.fillStyle = '#ffe838';
    ctx.fillText('ACORN ECONET BROADCAST (PORT &99):', 32, 248);
    ctx.fillStyle = '#58ff7e';
    ctx.fillText('"Tea urn in Room 161 Philosophy is at', 32, 272);
    ctx.fillText(' 98 C. Mind the Saturnian ring-tide."', 32, 296);

    ctx.fillStyle = '#ff3838';
    ctx.fillRect(20, 332, 112, 28);
    ctx.fillStyle = '#42f56c';
    ctx.fillRect(138, 332, 112, 28);
    ctx.fillStyle = '#ffe838';
    ctx.fillRect(256, 332, 112, 28);
    ctx.fillStyle = '#3cf0ff';
    ctx.fillRect(374, 332, 118, 28);
    ctx.fillStyle = '#06080f';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('f0 HARMONIC', 27, 351);
    ctx.fillText('f1 RADAR', 154, 351);
    ctx.fillText('f2 TUBE6502', 263, 351);
    ctx.fillText('f3 TELETEXT', 382, 351);
  } else if (mode === 1) {
    // MODE 2 8-Color BBC BASIC IV Lissajous & Hull Antenna Spectrum
    ctx.fillStyle = '#f6f6f0';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('BBC Computer 32K   Acorn DFS   BASIC', 22, 32);
    ctx.fillStyle = '#ffe838';
    ctx.fillText('>CHAIN "ZETAPLT"  (f0: RUN)', 22, 58);

    ctx.strokeStyle = '#3cf0ff';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 74, 464, 246);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(24, 197); ctx.lineTo(488, 197);
    ctx.moveTo(256, 74); ctx.lineTo(256, 320);
    ctx.stroke();

    for (const [col, a, b, ph] of [['#ff3838', 3, 4, 0.4], ['#ffe838', 5, 4, 1.1], ['#42f56c', 2, 3, 0.0]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = col === '#ff3838' ? 2.8 : 1.7;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const t = (i / 240) * Math.PI * 2;
        const px = 256 + Math.sin(a * t + ph) * 192;
        const py = 197 + Math.sin(b * t) * 98;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#ff52ff';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('GCOL 0,1: ZETA ZERO #1 = 14.134725 Hz', 26, 346);
    ctx.fillStyle = '#58ff7e';
    ctx.fillText('GCOL 0,2: ZETA ZERO #2 = 21.022040 Hz', 26, 368);
  } else if (mode === 2) {
    // MODE 4 Split-Screen Wireframe Orbital Docking Computer (1984 Acorn Classic Homage!)
    ctx.strokeStyle = '#f6f6f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 14, W - 32, 242);
    ctx.strokeRect(16, 256, W - 32, 112);

    // Starfield + Saturn & Coriolis/Baker-Porter wireframe docking slot
    ctx.fillStyle = '#ffffff';
    for (let s = 0; s < 28; s++) {
      ctx.fillRect(28 + ((s * 73) % 450), 24 + ((s * 41) % 215), 2, 2);
    }
    ctx.save();
    ctx.translate(256, 134);
    ctx.strokeStyle = '#ffe838';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.39;
      const x = Math.cos(a) * 86, y = Math.sin(a) * 64;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.39;
      const x = Math.cos(a) * 44 - 18, y = Math.sin(a) * 32 + 10;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      ctx.moveTo(x, y);
      ctx.lineTo(Math.cos(a) * 86, Math.sin(a) * 64);
    }
    ctx.stroke();
    // Glowing docking mail-slot
    ctx.strokeStyle = '#3cf0ff';
    ctx.strokeRect(-26, 4, 34, 11);
    ctx.restore();

    ctx.fillStyle = '#42f56c';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('COMMANDER SIMON · BAKER-PORTER DOCK', 28, 38);
    ctx.fillStyle = '#ffe838';
    ctx.fillText('DOCKING COMPUTER ENGAGED — ALIGNED', 84, 244);

    // Lower HUD radar ellipse & shield bars
    ctx.strokeStyle = '#42f56c';
    ctx.beginPath();
    ctx.ellipse(256, 314, 108, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(148, 314); ctx.lineTo(364, 314);
    ctx.moveTo(256, 276); ctx.lineTo(256, 352);
    ctx.stroke();
    ctx.fillStyle = '#ff3838';
    ctx.fillRect(34, 274, 68, 12);
    ctx.fillRect(34, 294, 68, 12);
    ctx.fillStyle = '#3cf0ff';
    ctx.fillRect(408, 274, 64, 12);
    ctx.fillRect(408, 294, 52, 12);
    ctx.fillStyle = '#f6f6f0';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText('FWD SHLD', 34, 324);
    ctx.fillText('AFT SHLD', 34, 342);
    ctx.fillText('SPD 0.14c', 404, 326);
    ctx.fillText('ROLL +0.0', 404, 344);
  } else {
    // MODE 0 65C02 Tube Second-Processor Inline Assembler & Econet Hex Monitor
    ctx.fillStyle = '#3cf0ff';
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillText('Acorn 6502 Second Processor (3 MHz Tube)', 20, 32);
    ctx.fillStyle = '#ffe838';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('>*INFO $.ORB6502   000800 0009C4 001A', 20, 58);

    const asm = [
      '0800  A2 00     .loop  LDX #&00',
      '0802  BD 40 08         LDA msg,X',
      '0805  F0 06            BEQ done',
      '0807  20 EE FF         JSR &FFEE   ; OSWRCH',
      '080A  E8               INX',
      '080B  D0 F5            BNE loop',
      '080D  A9 7E     .done  LDA #&7E    ; ACK TUBE',
      '080F  20 F4 FF         JSR &FFF4   ; OSBYTE',
      '0812  60               RTS',
    ];
    ctx.fillStyle = '#f6f6f0';
    ctx.font = 'bold 14px "Courier New", monospace';
    asm.forEach((ln, idx) => ctx.fillText(ln, 24, 90 + idx * 22));

    ctx.strokeStyle = '#ff3838';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 296, W - 40, 68);
    ctx.fillStyle = '#58ff7e';
    ctx.fillText('TUBE R1 FIFO: 42 41 4B 45 52 2D 32 31 39  "BAKER-219"', 30, 322);
    ctx.fillStyle = '#ffe838';
    ctx.fillText('IRQ1V=&0204  VIA6522 T1=100Hz  [READY]_', 30, 348);
  }

  // Subtle Microvitec Cub RGB slot-mask scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
  for (let y = 0; y < H; y += 3) {
    ctx.fillRect(0, y, W, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOscilloscopeTexture(mode = 0) {
  const W = 512, H = 416;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Deep P31 aluminized phosphor screen background
  ctx.fillStyle = '#041610';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.5, 24, W * 0.5, H * 0.5, W * 0.56);
  glow.addColorStop(0, 'rgba(36, 128, 88, 0.20)');
  glow.addColorStop(1, 'rgba(3, 16, 11, 0.92)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Authentic 10 × 8 division Tektronix internal graticule + 0.2-div center crosshair ticks!
  const gx0 = 26, gy0 = 28, gw = W - 52, gh = H - 56;
  ctx.strokeStyle = 'rgba(92, 205, 158, 0.26)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    const px = gx0 + (i / 10) * gw;
    ctx.beginPath(); ctx.moveTo(px, gy0); ctx.lineTo(px, gy0 + gh); ctx.stroke();
  }
  for (let j = 0; j <= 8; j++) {
    const py = gy0 + (j / 8) * gh;
    ctx.beginPath(); ctx.moveTo(gx0, py); ctx.lineTo(gx0 + gw, py); ctx.stroke();
  }

  // Center axes with 0.2-div precision sub-ticks
  const cx = gx0 + gw * 0.5, cy = gy0 + gh * 0.5;
  ctx.strokeStyle = 'rgba(130, 240, 192, 0.52)';
  ctx.beginPath();
  ctx.moveTo(cx, gy0); ctx.lineTo(cx, gy0 + gh);
  ctx.moveTo(gx0, cy); ctx.lineTo(gx0 + gw, cy);
  for (let st = 0; st <= 50; st++) {
    const tx = gx0 + (st / 50) * gw;
    ctx.moveTo(tx, cy - 4); ctx.lineTo(tx, cy + 4);
  }
  for (let st = 0; st <= 40; st++) {
    const ty = gy0 + (st / 40) * gh;
    ctx.moveTo(cx - 4, ty); ctx.lineTo(cx + 4, ty);
  }
  ctx.stroke();

  // Tektronix optical CRT fiber-optic readout legends at top & bottom of graticule!
  const readouts = [
    ['CH1 50mV~', 'CH2 50mV~', 'X-Y  3:4 LOCK', 'ΔΦ 30.0°'],
    ['CH1 200mV', 'CH2 1.0V ', 'ALT  500µs   ', 'TRIG\'D CH2'],
    ['ADD 100mV', 'INV OFF  ', 'A    100µs   ', 'f0 21.02kHz'],
    ['CH1 500mV', 'DLY 14.1µ', 'B    2.0µs   ', 'EYE LOCK'],
  ][mode % 4];
  ctx.fillStyle = '#9effd6';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText(readouts[0], gx0 + 8, 20);
  ctx.fillText(readouts[1], gx0 + 150, 20);
  ctx.fillText(readouts[2], gx0 + 8, H - 10);
  ctx.fillText(readouts[3], gx0 + 298, H - 10);

  const strokePhosphor = (drawPath, coreW = 2.4) => {
    ctx.save();
    ctx.shadowColor = '#3cffaa';
    ctx.shadowBlur = 12;
    ctx.strokeStyle = 'rgba(80, 255, 178, 0.55)';
    ctx.lineWidth = coreW * 2.2;
    ctx.beginPath();
    drawPath();
    ctx.stroke();

    ctx.shadowBlur = 3;
    ctx.strokeStyle = '#d4ffec';
    ctx.lineWidth = coreW;
    ctx.beginPath();
    drawPath();
    ctx.stroke();
    ctx.restore();
  };

  if (mode % 4 === 0) {
    // MODE 0: X–Y 3:4 Lissajous Phase-Locked Knot
    strokePhosphor(() => {
      for (let i = 0; i <= 360; i++) {
        const a = (i / 360) * Math.PI * 2;
        const px = cx + Math.sin(3 * a + 0.5236) * (gw * 0.39);
        const py = cy + Math.sin(4 * a) * (gh * 0.40);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    }, 2.5);
  } else if (mode % 4 === 1) {
    // MODE 1: Dual-Trace ALT — CH1 Underdamped RLC Impulse + CH2 1 kHz PROBE ADJ Square Wave!
    strokePhosphor(() => {
      for (let x = 0; x <= gw; x += 2) {
        const u = x / gw;
        const burst = u < 0.5 ? u * 2 : (u - 0.5) * 2;
        const py = gy0 + gh * 0.27 - Math.sin(burst * Math.PI * 9) * Math.exp(-burst * 3.4) * (gh * 0.21);
        if (x === 0) ctx.moveTo(gx0 + x, py); else ctx.lineTo(gx0 + x, py);
      }
    }, 2.3);
    strokePhosphor(() => {
      for (let x = 0; x <= gw; x += 2) {
        const u = x / gw;
        const sq = Math.sin(u * Math.PI * 4) >= 0 ? -1 : 1;
        const py = gy0 + gh * 0.74 + sq * (gh * 0.13);
        if (x === 0) ctx.moveTo(gx0 + x, py); else ctx.lineTo(gx0 + x, py);
      }
    }, 2.2);
  } else if (mode % 4 === 2) {
    // MODE 2: Modulated Critical-Line Beat Packet (Carrier + Symmetric Envelope)
    strokePhosphor(() => {
      for (let x = 0; x <= gw; x += 1.5) {
        const u = (x - gw * 0.5) / (gw * 0.38);
        const env = Math.exp(-u * u * 2.1) * (0.68 + 0.32 * Math.cos(u * 5.2));
        const py = cy + env * Math.sin(x * 0.44) * (gh * 0.39);
        if (x === 0) ctx.moveTo(gx0 + x, py); else ctx.lineTo(gx0 + x, py);
      }
    }, 2.1);
  } else {
    // MODE 3: Delayed B-Sweep High-Speed Differential Manchester Eye Diagram!
    for (let pat = 0; pat < 8; pat++) {
      const b0 = (pat & 1) ? 1 : -1;
      const b1 = (pat & 2) ? 1 : -1;
      const b2 = (pat & 4) ? 1 : -1;
      strokePhosphor(() => {
        for (let x = 0; x <= gw; x += 4) {
          const u = (x / gw) * 2.0; // two unit intervals across screen
          const s0 = b0 * Math.tanh((1.0 - Math.abs(u - 0.5) * 2.2) * 2.4);
          const s1 = b1 * Math.tanh((1.0 - Math.abs(u - 1.0) * 2.2) * 2.4);
          const s2 = b2 * Math.tanh((1.0 - Math.abs(u - 1.5) * 2.2) * 2.4);
          const val = u < 1.0 ? (b0 * Math.cos(u * Math.PI) * 0.5 + b1 * 0.5) : (b1 * Math.cos((u - 1) * Math.PI) * 0.5 + b2 * 0.5);
          const eye = Math.tanh((val + 0.18 * (s0 + s1 + s2)) * 1.9);
          const py = cy - eye * (gh * 0.30);
          if (x === 0) ctx.moveTo(gx0 + x, py); else ctx.lineTo(gx0 + x, py);
        }
      }, 1.6);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeScopeFrontPanelTexture() {
  const W = 512, H = 300;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Brushed anodized Tektronix silver-platinum front panel
  ctx.fillStyle = '#d4d3c8';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#2d4b62';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  // Tektronix 465B section dividers on right half (x = 248..500)
  ctx.strokeStyle = '#4a525a';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(252, 14, 122, 272); // VERTICAL
  ctx.strokeRect(380, 14, 118, 272); // HORIZONTAL & TRIGGER
  ctx.fillStyle = '#254258';
  ctx.fillRect(252, 14, 122, 20);
  ctx.fillRect(380, 14, 118, 20);

  ctx.fillStyle = '#f4f6f8';
  ctx.font = 'bold 9.5px "Helvetica Neue", sans-serif';
  ctx.fillText('VERTICAL · 100 MHz', 258, 28, 110);
  ctx.fillText('A / B TIME & TRIG', 386, 28, 106);

  ctx.fillStyle = '#1b2026';
  ctx.font = 'bold 11px "Helvetica Neue", sans-serif';
  ctx.fillText('TEKTRONIX  465B', 22, 26);
  ctx.font = 'bold 9px "Courier New", monospace';
  ctx.fillText('CH 1 VOLTS/DIV', 268, 52);
  ctx.fillText('CH 2 VOLTS/DIV', 268, 134);
  ctx.fillText('A/B SEC/DIV', 402, 52);
  ctx.fillText('TRIG LEVEL', 406, 134);
  ctx.fillText('PROBE ADJ 1kHz', 142, 280);
  ctx.fillText('POWER', 24, 280);

  // Calibrated radial tick dials around the 6 knob positions!
  const knobCenters = [
    [312, 86], [312, 168], [312, 236],
    [438, 86], [438, 168], [438, 236],
  ];
  ctx.strokeStyle = '#23282e';
  ctx.lineWidth = 1.2;
  for (const [kx, ky] of knobCenters) {
    for (let a = -2.3; a <= 2.3; a += 0.46) {
      ctx.beginPath();
      ctx.moveTo(kx + Math.sin(a) * 22, ky - Math.cos(a) * 22);
      ctx.lineTo(kx + Math.sin(a) * 29, ky - Math.cos(a) * 29);
      ctx.stroke();
    }
  }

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
  ctx.fillStyle = '#120a02';
  ctx.fillRect(0, 0, W, H);

  const amber = '#ffb83c';
  const dimAmber = '#c9851e';
  const hiAmber = '#ffd97d';

  if (page === 0) {
    // Page 0: CMU-CS-A TOPS-20 Monitor + Common Lisp / GPS Means-Ends Solver
    ctx.fillStyle = amber;
    ctx.fillRect(18, 16, W - 36, 26);
    ctx.fillStyle = '#120a02';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(' CMU-CS-A TOPS-20 Monitor 5.1(4421) · TTY42 · 9600 ', 20, 34);

    const lines = [
      '@LOGIN SIMON.NEWELL',
      ' Job 14 on TTY42  04-Dec  Baker-339',
      '@LISP',
      'CMU Common Lisp / Spice Kernel 15a',
      '* (load "gps-means-ends.fasl")',
      '; Loading #P"PS:<NEWELL>GPS.FASL"',
      '* (solve-goal \'STATE-219 \'QUIET-ORBIT)',
      '  [1] DIFFERENCE: HARMONIC-PHASE-DRIFT',
      '  [2] OPERATOR:   TUNE-FOUR-RELAYS',
      '  [3] SUBGOAL:    PHIL+STAT+CEE+LVLA',
      '  => T (CONTAINMENT STABLE)',
    ];
    ctx.font = 'bold 16px "Courier New", monospace';
    lines.forEach((ln, i) => {
      ctx.fillStyle = ln.startsWith('*') || ln.startsWith('@') ? hiAmber : amber;
      ctx.fillText(ln, 22, 68 + i * 24);
    });
    ctx.fillStyle = hiAmber;
    ctx.fillText('* ', 22, 340);
    ctx.fillRect(42, 325, 11, 18); // solid VT100 block cursor
  } else if (page === 1) {
    // Page 1: @FINGER @CMU-CS-A + VAX/VMS BBoard Mail Header (Fahlman :-))
    ctx.strokeStyle = dimAmber;
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 16, W - 36, 214);
    ctx.fillStyle = hiAmber;
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('@FINGER @CMU-CS-A.ARPA', 28, 40);
    ctx.fillStyle = dimAmber;
    ctx.fillText('Login    Name              TTY  Idle  Location', 28, 64);
    const who = [
      'PERLIS   Alan Perlis        04     -  Porter Mach',
      'SIMON    Herb Simon         42  10ky  Baker 339',
      'DEGROOT  Morrie DeGroot     19  10ky  Baker 232',
      'FAHLMAN  Scott Fahlman      11  10ky  Spice BBoard',
      'NAPPING  Grad Student       07  0:00  Baker Lounge',
    ];
    ctx.fillStyle = amber;
    who.forEach((w, i) => ctx.fillText(w, 28, 90 + i * 24));

    ctx.fillStyle = amber;
    ctx.fillRect(18, 244, W - 36, 22);
    ctx.fillStyle = '#120a02';
    ctx.fillText(' NEW MAIL ON NODE CMU-CS-A (MSG #1982-09-19) ', 22, 260);
    ctx.fillStyle = hiAmber;
    ctx.fillText('From: Scott.Fahlman@CMU-10A   Subj: :-) proposal', 22, 290);
    ctx.fillStyle = amber;
    ctx.fillText('"I propose the following character sequence for', 22, 316);
    ctx.fillText(' joke markers: :-)  Read it sideways."   @_', 22, 342);
  } else if (page === 2) {
    // Page 2: Classic Berkeley/CMU UNIX ROGUE 5.3 on VT100!
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = dimAmber;
    const map = [
      '      +-----------+           +--------------+',
      '      |...........|           |..............|',
      '      |..%.....!..+###########+....*.....D...|',
      '      |...........|         # |..............|',
      '      +-----+-----+         # +------+-------+',
      '            #               #        #        ',
      '      +-----+--------+      ##########        ',
      '      |..............|      #                 ',
      '      |....@......?..+######+   +---------+   ',
      '      |..............|          |....B....|   ',
      '      +--------------+          +---------+   ',
    ];
    ctx.fillStyle = hiAmber;
    ctx.font = 'bold 14.5px "Courier New", monospace';
    ctx.fillText('The Baker Steam Tunnels: you hear distant gears whir.', 18, 32, 476);
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = amber;
    map.forEach((row, i) => ctx.fillText(row, 18, 64 + i * 23, 476));
    // Highlight @ adventurer & D dragon in bright phosphor!
    ctx.fillStyle = '#fff0b8';
    ctx.fillText('Level: 4  Gold: 219  Hp: 18(18)  Str: 16  Arm: 5', 18, 348, 476);
  } else {
    // Page 3: VT100 Hardware SET-UP A + C-Kermit RS-232 Telemetry from Suite 219
    ctx.fillStyle = hiAmber;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText('SET-UP A   TO EXIT PRESS "SET-UP"', 20, 38);
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillStyle = dimAmber;
    ctx.fillText('        T       T       T       T       T       T', 20, 64);
    ctx.fillStyle = amber;
    ctx.fillRect(20, 72, W - 40, 22);
    ctx.fillStyle = '#120a02';
    ctx.fillText('12345678901234567890123456789012345678901234567890', 24, 88);

    ctx.fillStyle = amber;
    ctx.font = 'bold 15px "Courier New", monospace';
    const kermit = [
      'C-Kermit 4E(072), CMU Baker-Porter Telemetry Link',
      'Line: /dev/ttyh2, Speed: 9600, Parity: none',
      'Receiving: ZETA219.DAT  (Block Check: CRC-16)',
      '  Packets: 1413   Retries: 0   State: DATA [D]',
      '  CH-01  14.134725 Hz  LOCK   CH-02  21.022040 Hz',
      '  CH-03  25.010858 Hz  LOCK   CH-04  30.424876 Hz',
      'STATUS: MIAMI GAIASPHERE CARRIER NOMINAL @ 14.2 AU',
    ];
    kermit.forEach((ln, i) => ctx.fillText(ln, 22, 128 + i * 28));

    // Bottom inverse-video LED indicator legend
    ['ONLINE', 'LOCAL', 'L1:TX', 'L2:RX', 'L3:CD', 'L4:SYNC'].forEach((lbl, k) => {
      ctx.fillStyle = k === 1 ? '#3a2408' : amber;
      ctx.fillRect(20 + k * 79, 336, 73, 24);
      ctx.fillStyle = k === 1 ? dimAmber : '#120a02';
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(lbl, 25 + k * 79, 353);
    });
  }

  // Subtle curved CRT raster scanlines + phosphor vignette
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePDP11ConsoleSilkscreenTexture() {
  const W = 512, H = 192;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1a1e';
  ctx.fillRect(0, 0, W, H);

  // Top DEC PDP-11/45 banner in classic magenta-purple & marigold-ochre
  ctx.fillStyle = '#6f2958';
  ctx.fillRect(10, 8, 224, 32);
  ctx.fillStyle = '#c88b2e';
  ctx.fillRect(238, 8, 264, 32);
  ctx.fillStyle = '#f6f2e8';
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillText('digital · pdp 11/45', 22, 30);
  ctx.fillStyle = '#1b1a1e';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.fillText('CMU C.mmp / UNIX V7 NODE #04', 250, 29);

  // Alternating purple & ochre octal bit-group legend bars for 18-bit ADDRESS & 16-bit DATA
  for (let grp = 0; grp < 6; grp++) {
    const gx = 16 + grp * 64;
    ctx.fillStyle = grp % 2 === 0 ? '#6f2958' : '#c88b2e';
    ctx.fillRect(gx, 48, 60, 16);
    ctx.fillRect(gx, 96, 60, 16);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px "Courier New", monospace';
    const hiBit = 17 - grp * 3;
    ctx.fillText(`${hiBit}..${hiBit - 2}`, gx + 12, 60);
  }
  ctx.fillStyle = '#d8d2c4';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.fillText('ADDRESS (18-BIT)', 406, 60);
  ctx.fillText('DATA PATHS (16)', 406, 108);
  ctx.fillText('RUN PAUS MSTR KRNL', 402, 152);
  ctx.fillStyle = '#c88b2e';
  ctx.fillText('LOAD  EXAM  CONT  HALT  START', 216, 180);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeInterferometerFringeTexture(mode = 0) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const cx = S * 0.5, cy = S * 0.5;

  if (mode % 4 === 0) {
    // MODE 0: 632.8 nm He-Ne Laser Circular Haidinger Bullseye Fringes
    ctx.fillStyle = '#100305';
    ctx.fillRect(0, 0, S, S);
    for (let r = 176; r >= 3; r -= 2) {
      const k = Math.pow(r / 176, 1.55) * 34.0;
      const inten = Math.pow(0.5 + 0.5 * Math.cos(k), 1.6);
      ctx.strokeStyle = `rgba(255, ${Math.round(28 + inten * 95)}, ${Math.round(36 + inten * 80)}, ${(0.08 + inten * 0.90).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (mode % 4 === 1) {
    // MODE 1: 589.0 / 589.6 nm Sodium-D Doublet Beat Visibility Washout!
    ctx.fillStyle = '#120b02';
    ctx.fillRect(0, 0, S, S);
    for (let r = 176; r >= 3; r -= 2) {
      const u = r / 176;
      const carrier = Math.cos(Math.pow(u, 1.5) * 38.0);
      const beatVis = Math.cos(u * Math.PI * 2.1); // contrast vanishes at mid-radius beat node!
      const inten = Math.max(0, Math.min(1, 0.46 + 0.52 * carrier * beatVis));
      ctx.strokeStyle = `rgba(255, ${Math.round(145 + inten * 80)}, ${Math.round(18 + inten * 55)}, ${(0.12 + inten * 0.85).toFixed(2)})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (mode % 4 === 2) {
    // MODE 2: 546.1 nm Mercury-198 Tilted-Mirror Fizeau Wedge Fringes!
    ctx.fillStyle = '#031208';
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 176, 0, Math.PI * 2);
    ctx.clip();
    for (let x = -180; x <= 180; x += 2) {
      const px = cx + x;
      const inten = Math.pow(0.5 + 0.5 * Math.cos(x * 0.145), 1.5);
      ctx.strokeStyle = `rgba(${Math.round(28 + inten * 90)}, 255, ${Math.round(92 + inten * 95)}, ${(0.08 + inten * 0.88).toFixed(2)})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, cy - 180);
      ctx.quadraticCurveTo(px + 18, cy, px, cy + 180);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // MODE 3: Zero-Path-Difference (Δd = 0.00 µm) White-Light Central Achromatic Fringe!
    ctx.fillStyle = '#0d0d10';
    ctx.fillRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 176, 0, Math.PI * 2);
    ctx.clip();
    for (let y = -180; y <= 180; y += 2) {
      const opd = y * 0.085; // path difference in microns
      const env = Math.exp(-opd * opd * 0.038);
      // Superpose R (650nm), G (540nm), B (460nm) cosine interference!
      const rI = 0.5 + 0.5 * env * Math.cos(opd * 2.15);
      const gI = 0.5 + 0.5 * env * Math.cos(opd * 2.58);
      const bI = 0.5 + 0.5 * env * Math.cos(opd * 3.04);
      ctx.strokeStyle = `rgb(${Math.round(rI * 255)}, ${Math.round(gI * 250)}, ${Math.round(bI * 245)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx - 180, cy + y);
      ctx.lineTo(cx + 180, cy + y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Brass viewing-aperture mask + fine vernier reticle & wavelength legend
  ctx.strokeStyle = '#c89e4e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 180, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(245, 238, 215, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx, 16); ctx.lineTo(cx, S - 16);
  ctx.moveTo(16, cy); ctx.lineTo(S - 16, cy);
  for (let tk = -140; tk <= 140; tk += 28) {
    ctx.moveTo(cx + tk, cy - 5); ctx.lineTo(cx + tk, cy + 5);
    ctx.moveTo(cx - 5, cy + tk); ctx.lineTo(cx + 5, cy + tk);
  }
  ctx.stroke();

  const captions = [
    'He-Ne 632.8 nm · ΔN = +40.0',
    'Na-D 589.0/589.6 nm BEAT',
    'Hg-198 546.1 nm FIZEAU WEDGE',
    'WHITE LIGHT · Δd = 0.00 µm',
  ];
  ctx.fillStyle = 'rgba(10, 12, 16, 0.78)';
  ctx.fillRect(68, S - 42, S - 136, 24);
  ctx.fillStyle = '#f8eed0';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(captions[mode % 4], cx, S - 25);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOpticalBreadboardTexture() {
  const W = 512, H = 340;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1e2227';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#363c44';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  // 25 mm grid of tapped M6 stainless mounting holes
  ctx.fillStyle = '#0d0f12';
  ctx.strokeStyle = '#48505a';
  ctx.lineWidth = 1;
  for (let gx = 20; gx <= W - 20; gx += 20) {
    for (let gy = 20; gy <= H - 20; gy += 20) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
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
  } else if (variant === 2) {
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
  } else if (variant === 3) {
    ctx.fillText('CHASE & SIMON (1973) · PERCEPTUAL CHUNKING IN CHESS', 32, 50, W - 64);
    // Mini 8x8 chessboard on left with chunk ellipses
    const bx = 48, by = 92, sq = 31;
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#1b3548' : '#0b1822';
        ctx.fillRect(bx + col * sq, by + r * sq, sq, sq);
      }
    }
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, sq * 8, sq * 8);
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 2.5;
    for (const [cx0, cy0, rx, ry] of [[bx + 205, by + 215, 42, 26], [bx + 92, by + 110, 48, 34], [bx + 185, by + 62, 44, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx0, cy0, rx, ry, 0.2, 0, Math.PI * 2); ctx.stroke();
    }
    // Recall chart on right
    ctx.strokeStyle = '#7be6ff';
    ctx.strokeRect(338, 108, 256, 216);
    ctx.strokeStyle = '#58ff9a';
    ctx.beginPath(); ctx.moveTo(354, 304); ctx.lineTo(420, 178); ctx.lineTo(500, 136); ctx.lineTo(578, 122); ctx.stroke();
    ctx.strokeStyle = '#ff7272';
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(354, 308); ctx.lineTo(578, 286); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#58ff9a';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('MASTER (GAME POS): 16–22 pcs', 348, 350);
    ctx.fillStyle = '#ff8a8a';
    ctx.fillText('SCRAMBLED BOARD:    3–4 pcs', 348, 372);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Baker Hall 339 · 5-Second Tachistoscopic Recall Archive', 34, 412);
  } else if (variant === 4) {
    ctx.fillText('ACT-R / SOAR · UNIFIED PRODUCTION CYCLE (BAKER 3RD FL)', 32, 50, W - 64);
    const nodes = [
      [62, 104, 168, 62, 'DECLARATIVE CHUNKS'],
      [410, 104, 168, 62, 'GOAL / WM BUFFERS'],
      [236, 206, 168, 66, 'PATTERN MATCHER'],
      [236, 308, 168, 56, 'PRODUCTION FIRE → ACT'],
    ];
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2.2;
    ctx.font = 'bold 12px "Courier New", monospace';
    for (const [nx, ny, nw, nh, lbl] of nodes) {
      ctx.fillStyle = '#0e2433';
      ctx.fillRect(nx, ny, nw, nh);
      ctx.strokeRect(nx, ny, nw, nh);
      ctx.fillStyle = '#dff8ff';
      ctx.fillText(lbl, nx + 11, ny + nh * 0.56, nw - 22);
    }
    ctx.strokeStyle = '#ffd27d';
    ctx.beginPath();
    ctx.moveTo(146, 166); ctx.lineTo(270, 206);
    ctx.moveTo(494, 166); ctx.lineTo(370, 206);
    ctx.moveTo(320, 272); ctx.lineTo(320, 308);
    ctx.stroke();
    ctx.fillStyle = '#9be8b0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Spreading Activation Ai = Bi + Σ Wj Sji · Power Law of Practice', 34, 412);
  } else if (variant === 5) {
    ctx.fillText('HEARSAY-II · SPEECH BLACKBOARD ARCHITECTURE (1975)', 32, 50, W - 64);
    const levels = ['PRAGMATIC / INTENT', 'SYNTACTIC PHRASES', 'LEXICAL WORDS', 'SYLLABLES & PHONEMES', 'ACOUSTIC SEGMENTS'];
    ctx.font = 'bold 13px "Courier New", monospace';
    levels.forEach((lv, i) => {
      const ly = 96 + i * 54;
      ctx.strokeStyle = 'rgba(126, 242, 255, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(52, ly + 22); ctx.lineTo(588, ly + 22); ctx.stroke();
      ctx.fillStyle = '#8ce8ff';
      ctx.fillText(lv, 60, ly + 15);
      // Hypothesis nodes & upward/downward knowledge-source arcs
      for (let k = 0; k < 3; k++) {
        const hx = 300 + k * 96 + (i % 2) * 28;
        ctx.fillStyle = i === 0 && k === 1 ? '#58ff9a' : '#ffcf70';
        ctx.beginPath(); ctx.arc(hx, ly + 22, 6, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Reddy, Erman, Fennell & Neely · Cooperating Knowledge Sources', 34, 412);
  } else if (variant === 6) {
    ctx.fillText('OTTO STERN · MOLECULAR BEAM DEFLECTION (CMU, 1936)', 32, 50, W - 64);
    ctx.strokeStyle = '#ffd27d';
    ctx.lineWidth = 2.4;
    // Effusion oven -> collimating slit -> inhomogeneous magnet -> split doublet detector
    ctx.strokeRect(52, 178, 86, 64);
    ctx.beginPath(); ctx.moveTo(196, 152); ctx.lineTo(196, 198); ctx.moveTo(196, 222); ctx.lineTo(196, 268); ctx.stroke();
    ctx.strokeStyle = '#7be6ff';
    ctx.strokeRect(268, 142, 136, 44);
    ctx.strokeRect(268, 234, 136, 44);
    ctx.strokeStyle = '#ff6e7a';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(138, 210); ctx.lineTo(268, 210); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(268, 210); ctx.quadraticCurveTo(360, 206, 536, 162); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(268, 210); ctx.quadraticCurveTo(360, 214, 536, 258); ctx.stroke();
    ctx.strokeStyle = '#58ff9a';
    ctx.beginPath(); ctx.moveTo(548, 128); ctx.lineTo(548, 296); ctx.stroke();
    ctx.fillStyle = '#dff8ff';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('OVEN', 72, 215);
    ctx.fillText('∂B/∂z MAGNET', 284, 169);
    ctx.fillText('+μz', 560, 166);
    ctx.fillText('-μz', 560, 262);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Stern & Estermann · Proton Magnetic Moment Precision Bench', 34, 412);
  } else if (variant === 7) {
    ctx.fillText('HITECH / DEEP THOUGHT · 64-CHIP MOVE PIPELINE (1988)', 32, 50, W - 64);
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2;
    // Root -> 4 alpha-beta nodes -> 12 leaf nodes with pruned branches
    const rootX = 320, rootY = 106;
    ctx.strokeRect(rootX - 54, rootY - 20, 108, 40);
    ctx.fillStyle = '#ffe08c';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('ROOT POS', rootX - 34, rootY + 5);
    for (let i = 0; i < 4; i++) {
      const mx = 110 + i * 140, my = 208;
      ctx.strokeStyle = i === 2 ? '#ff6868' : '#7be6ff';
      ctx.beginPath(); ctx.moveTo(rootX, rootY + 20); ctx.lineTo(mx, my - 18); ctx.stroke();
      ctx.strokeRect(mx - 44, my - 18, 88, 36);
      ctx.fillStyle = i === 2 ? '#ff8a8a' : '#8effc6';
      ctx.fillText(i === 2 ? 'β-CUTOFF' : `αβ +${(1.8 - i * 0.4).toFixed(1)}`, mx - 35, my + 5);
      if (i !== 2) {
        for (let k = -1; k <= 1; k++) {
          const lx = mx + k * 34, ly = 308;
          ctx.beginPath(); ctx.moveTo(mx, my + 18); ctx.lineTo(lx, ly); ctx.stroke();
          ctx.beginPath(); ctx.arc(lx, ly + 6, 5, 0, Math.PI * 2); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Berliner, Ebeling, Hsu, Campbell & Nowatzyk · VLSI Search', 34, 412);
  } else if (variant === 8) {
    ctx.fillText('CMU NAVLAB 1 · SENSOR-TO-STEERING ARCHITECTURE (1986)', 32, 50, W - 64);
    const blocks = [
      [54, 112, 160, 62, 'ERIM LASER 3D'],
      [54, 218, 160, 62, 'RGB ROAD CAM'],
      [264, 165, 156, 68, 'WARP / ALVINN'],
      [468, 165, 122, 68, 'STEER ARCS'],
    ];
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2.2;
    ctx.font = 'bold 13px "Courier New", monospace';
    for (const [bx, by, bw, bh, bl] of blocks) {
      ctx.fillStyle = '#0e2332';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#dff8ff';
      ctx.fillText(bl, bx + 14, by + 39, bw - 24);
    }
    ctx.strokeStyle = '#58ff9a';
    ctx.beginPath();
    ctx.moveTo(214, 143); ctx.lineTo(264, 190);
    ctx.moveTo(214, 249); ctx.lineTo(264, 208);
    ctx.moveTo(420, 199); ctx.lineTo(468, 199);
    ctx.stroke();
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Kanade, Thorpe, Whittaker & Pomerleau · Schenley Park Trials', 34, 412);
  } else if (variant === 9) {
    ctx.fillText('C.MMP · 16×16 CROSSBAR MULTIPROCESSOR (CMU, 1975)', 32, 50, W - 64);
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const gx = 160 + i * 64, gy = 110 + i * 36;
      ctx.beginPath(); ctx.moveTo(gx, 92); ctx.lineTo(gx, 326); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(120, gy); ctx.lineTo(520, gy); ctx.stroke();
      ctx.fillStyle = '#ffcf70';
      ctx.beginPath(); ctx.arc(gx, gy, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#8effc6';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('16 × PDP-11 PROCESSORS (HYDRA CAPABILITY OS)', 142, 82);
    ctx.fillText('16 SHARED MEMORY PORTS →', 42, 356);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Wulf, Bell, Levin & Harbison · Symmetric Multiprocessing Pioneer', 34, 412);
  } else if (variant === 10) {
    ctx.fillText('CMU MACH MICROKERNEL · PORT & VM ARCHITECTURE (1987)', 32, 50, W - 64);
    const boxes = [
      [58, 108, 152, 58, 'BSD UNIX SERVER'],
      [244, 108, 152, 58, 'ANDREW / AFS'],
      [430, 108, 152, 58, 'NEXTSTEP GUI'],
      [118, 242, 404, 76, 'MACH 2.5 MICROKERNEL · IPC PORTS & EXTERNAL PAGER'],
    ];
    ctx.strokeStyle = '#58ff9a';
    ctx.lineWidth = 2.2;
    ctx.font = 'bold 12px "Courier New", monospace';
    for (const [bx, by, bw, bh, bl] of boxes) {
      ctx.fillStyle = '#0d222e';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#e4fbff';
      ctx.fillText(bl, bx + 12, by + bh * 0.56, bw - 24);
    }
    ctx.strokeStyle = '#ffd27d';
    for (const ax of [134, 320, 506]) {
      ctx.beginPath(); ctx.moveTo(ax, 166); ctx.lineTo(ax, 242); ctx.stroke();
    }
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Rashid, Tevanian, Young, Golub & Baron · Copy-on-Write IPC', 34, 412);
  } else if (variant === 11) {
    ctx.fillText('TETRAD / PC ALGORITHM · CAUSAL GRAPH DISCOVERY (1987)', 32, 50, W - 64);
    const pts = [
      [140, 136, 'X1'], [320, 118, 'X2'], [500, 136, 'X3'],
      [220, 248, 'Z (COLLIDER)'], [430, 248, 'Y1'], [320, 336, 'OUTCOME Y2'],
    ];
    ctx.strokeStyle = '#ffcf70';
    ctx.lineWidth = 2.4;
    for (const [x1, y1, x2, y2] of [[140, 136, 220, 248], [320, 118, 220, 248], [320, 118, 430, 248], [500, 136, 430, 248], [220, 248, 320, 336], [430, 248, 320, 336]]) {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.font = 'bold 12px "Courier New", monospace';
    for (const [px, py, pl] of pts) {
      ctx.fillStyle = '#112838';
      ctx.strokeStyle = '#7be6ff';
      ctx.fillRect(px - 54, py - 18, 108, 36);
      ctx.strokeRect(px - 54, py - 18, 108, 36);
      ctx.fillStyle = '#9effc8';
      ctx.fillText(pl, px - 42, py + 5, 84);
    }
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Spirtes, Glymour & Scheines · Baker Hall 135 Philosophy Lab', 34, 412);
  } else if (variant === 12) {
    ctx.fillText('CMU SPICE LISP / COMMON LISP · TAGGED WORD (1982)', 32, 50, W - 64);
    ctx.strokeStyle = '#7be6ff';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(56, 108, 132, 64);
    ctx.strokeRect(188, 108, 392, 64);
    ctx.fillStyle = '#ffcf70';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText('TAG [31..27]', 68, 146);
    ctx.fillStyle = '#9effc8';
    ctx.fillText('27-BIT VIRTUAL OBJECT ADDRESS [26..0]', 208, 146);
    // Cons cell spine below
    for (let k = 0; k < 3; k++) {
      const cx = 86 + k * 176, cy = 246;
      ctx.strokeRect(cx, cy, 68, 52);
      ctx.strokeRect(cx + 68, cy, 68, 52);
      ctx.fillStyle = '#dff8ff';
      ctx.fillText('CAR', cx + 18, cy + 31);
      ctx.fillText(k === 2 ? 'NIL' : 'CDR', cx + 86, cy + 31);
      if (k < 2) {
        ctx.beginPath(); ctx.moveTo(cx + 136, cy + 26); ctx.lineTo(cx + 176, cy + 26); ctx.stroke();
      }
    }
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Fahlman, Steele,Wholey & MacLachlan · Python Compiler Heritage', 34, 412);
  } else if (variant === 13) {
    ctx.fillText('W3VC PORTER HALL · SPUTNIK 20.005 MHz DOPPLER (1957)', 32, 50, W - 64);
    ctx.strokeStyle = 'rgba(126,242,255,0.35)';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(64, 96, 512, 248);
    ctx.beginPath(); ctx.moveTo(64, 220); ctx.lineTo(576, 220); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(320, 96); ctx.lineTo(320, 344); ctx.stroke();
    ctx.strokeStyle = '#58ff9a';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    for (let x = 0; x <= 480; x += 4) {
      const u = (x - 240) / 72;
      const py = 220 + (u / Math.sqrt(1 + u * u)) * 96;
      if (x === 0) ctx.moveTo(80 + x, py); else ctx.lineTo(80 + x, py);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffd27d';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('+470 Hz APPROACH', 84, 124);
    ctx.fillText('TCA = 02:17:41.8 EST (SLOPE → SLANT RANGE)', 232, 368);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Carnegie Tech Radio Club & Computation Center Orbit Fit', 34, 412);
  } else {
    ctx.fillText('GUASTAVINO TIMBREL VAULT · CATENARY THRUST LINE (1914)', 32, 50, W - 64);
    ctx.strokeStyle = '#ffd27d';
    ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.arc(320, 360, 248, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.beginPath(); ctx.arc(320, 360, 226, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.strokeStyle = '#ff6e7a';
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(320, 360, 237, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#9effc8';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('3-PLY HERRINGBONE TERRACOTTA SHELL (9.5 cm THICK)', 122, 336);
    ctx.fillStyle = '#f2deb0';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Rafael Guastavino Jr. & Henry Hornbostel · Baker East Rotunda', 34, 412);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAndrewScreenTexture(appIdx = 0) {
  const W = 640, H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // Classic 1-bit stippled grey root weave of Gosling & Rosenthal's CMU Andrew 'wm' window manager
  ctx.fillStyle = '#cfd6d8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#7b8488';
  for (let y = 0; y < H; y += 2) {
    for (let x = (y % 4 === 0 ? 0 : 1); x < W; x += 2) ctx.fillRect(x, y, 1, 1);
  }

  // Right-hand column: authentic CMU Andrew 'console' instrument panel + AFS/Vice status
  ctx.fillStyle = '#f8faf8';
  ctx.strokeStyle = '#14181c';
  ctx.lineWidth = 2;
  ctx.fillRect(436, 14, 190, 152);
  ctx.strokeRect(436, 14, 190, 152);
  ctx.fillStyle = '#14181c';
  ctx.fillRect(436, 14, 190, 20);
  ctx.fillStyle = '#f8faf8';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.fillText('console · baker.andrew', 444, 28);
  ctx.fillStyle = '#14181c';
  ctx.fillText('CPU: 28%   VICE: OK', 446, 52);
  // Mini CPU & Vice bar graphs
  ctx.strokeRect(446, 60, 80, 14);
  ctx.fillRect(448, 62, 26 + (appIdx * 13), 10);
  ctx.strokeRect(534, 60, 80, 14);
  ctx.fillRect(536, 62, 48, 10);
  ctx.fillText('VENUS CACHE: 98% HIT', 446, 92);
  ctx.fillText('10,000 AD · RING LOCK', 446, 112);
  ctx.fillText('Mail: 2 in /afs/simon', 446, 132);
  ctx.fillText('Load: 0.42  Tokens: Y', 446, 152);

  // Lower-right tiled 'typescript' / 'clock' window
  ctx.fillStyle = '#fbfcfa';
  ctx.fillRect(436, 178, 190, 316);
  ctx.strokeRect(436, 178, 190, 316);
  ctx.fillStyle = '#14181c';
  ctx.fillRect(436, 178, 190, 20);
  ctx.fillStyle = '#fbfcfa';
  ctx.fillText('typescript · csh', 444, 192);
  ctx.fillStyle = '#14181c';
  ctx.font = '11px "Courier New", monospace';
  const sideLog = [
    '% fs checkservers',
    'All servers running.',
    '% tokens',
    'User\'s (AFS ID 219)',
    'tokens for andrew.cmu',
    '[Expires Dec 10001]',
    '% finger @baker',
    'miller  pts/2  208D',
    'simon   console 339',
    '% _',
  ];
  sideLog.forEach((ln, i) => ctx.fillText(ln, 444, 216 + i * 22));

  // Main left tiled Andrew Toolkit ('ez', 'Messages', 'typescript/AFS', or 'zip' CAD) window
  const wx = 16, wy = 14, ww = 408, wh = 480;
  ctx.fillStyle = '#fbfcfa';
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeRect(wx, wy, ww, wh);
  ctx.fillStyle = '#14181c';
  ctx.fillRect(wx, wy, ww, 22);
  ctx.fillStyle = '#fbfcfa';
  ctx.font = 'bold 12px "Courier New", monospace';

  if (appIdx === 0) {
    ctx.fillText('ez — /afs/andrew.cmu.edu/usr/simon/notes.ez', wx + 10, wy + 16);
    // ATK Left Scrollbar
    ctx.strokeStyle = '#14181c';
    ctx.strokeRect(wx, wy + 22, 14, wh - 22);
    ctx.fillStyle = '#7b8488';
    ctx.fillRect(wx + 2, wy + 54, 10, 96);

    ctx.fillStyle = '#14181c';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('On Bounded Rationality in Deep Space', wx + 26, wy + 60);
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('ATK Multimedia Draft · Andrew File System · Baker 339', wx + 26, wy + 84);
    ctx.font = '14px Georgia, serif';
    const body = [
      '1. Even across ten millennia of silent drift, a',
      '   finite mind cannot enumerate every branch',
      '   of the Riemannian prime-harmonic lattice.',
      '',
      '2. Satisficing Rule: tune the four departmental',
      '   relays (Philosophy, Statistics, Level A CEE,',
      '   and Floor 2 History) before entering 219.',
      '',
      '   [ATK Inset: Embedded zip Wavelet Object]',
    ];
    body.forEach((ln, i) => ctx.fillText(ln, wx + 26, wy + 120 + i * 24));
    ctx.strokeRect(wx + 30, wy + 354, ww - 48, 96);
    ctx.beginPath();
    for (let px = 0; px <= ww - 64; px += 3) {
      const py = wy + 402 + Math.sin(px * 0.08) * Math.cos(px * 0.023) * 32;
      if (px === 0) ctx.moveTo(wx + 38 + px, py); else ctx.lineTo(wx + 38 + px, py);
    }
    ctx.stroke();
  } else if (appIdx === 1) {
    ctx.fillText('Messages — bboard:cmu.dietrich.evacuation', wx + 10, wy + 16);
    ctx.fillStyle = '#14181c';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText('  01 Dec  Provost      Shuttle Manifest (FINAL)', wx + 12, wy + 48);
    ctx.fillText('  01 Dec  FMS Ops      Baker Corridor Grade Lock', wx + 12, wy + 68);
    ctx.fillRect(wx + 8, wy + 75, ww - 16, 20);
    ctx.fillStyle = '#fbfcfa';
    ctx.fillText('> 02 Dec  N.Borenstein [ATK Multimedia Inset] (842)', wx + 12, wy + 90);
    ctx.fillStyle = '#14181c';
    ctx.beginPath(); ctx.moveTo(wx, wy + 104); ctx.lineTo(wx + ww, wy + 104); ctx.stroke();
    ctx.font = '14px Georgia, serif';
    const mail = [
      'From: Nathaniel Borenstein <nsb+@andrew.cmu.edu>',
      'Subject: Leaving Andrew running for the stars',
      '',
      'All Dietrich College pods have cleared the ring.',
      'We left Vice & Venus replicating /afs/andrew.cmu',
      'across the Baker-Porter core.',
      '',
      'Click the embedded ATK pushbutton below to test',
      'multimedia mail delivery across millennia:',
    ];
    mail.forEach((ln, i) => ctx.fillText(ln, wx + 18, wy + 132 + i * 25));
    // 3D beveled ATK pushbutton inset!
    ctx.fillStyle = '#dce2e4';
    ctx.fillRect(wx + 84, wy + 380, 236, 42);
    ctx.lineWidth = 3;
    ctx.strokeRect(wx + 84, wy + 380, 236, 42);
    ctx.fillStyle = '#14181c';
    ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
    ctx.fillText('[ Verify Suite 219 Beacon ]', wx + 106, wy + 406);
  } else if (appIdx === 2) {
    ctx.fillText('bush — /afs/andrew.cmu.edu/scs/mach/src', wx + 10, wy + 16);
    ctx.fillStyle = '#14181c';
    ctx.font = 'bold 11px "Courier New", monospace';
    const tree = [
      'afs/andrew.cmu.edu/',
      ' +-- usr/simon/       (Quota: 14,134 / 20,000 KB)',
      ' +-- scs/mach/kernel/ (Rashid · Mach 2.5 IPC)',
      ' |    +-- ipc_port.c      18,432  Oct 29 1988',
      ' |    +-- vm_object.c     31,104  Nov 04 1988',
      ' |    +-- baker_orb219.c   9,728  Dec 04 10000',
      ' +-- itc/atk/ez/      (Multimedia Insets)',
      '',
      '% vos examine user.simon',
      'user.simon        536872191 RW   14134 K  On-line',
      '    BAKER-VICE2.ANDREW.CMU.EDU /vicepa',
      '    RWrite 536872191   ROnly 536872192',
      '    MaxQuota 20000 K   Creation Mon Nov 11 1985',
      '    Last Update Fri Dec 04 10000 AD — 0 errors',
    ];
    tree.forEach((ln, i) => ctx.fillText(ln, wx + 14, wy + 52 + i * 28, ww - 28));
  } else {
    ctx.fillText('zip — /afs/andrew.cmu.edu/arch/baker_grade.zip', wx + 10, wy + 16);
    ctx.strokeStyle = '#14181c';
    ctx.lineWidth = 2;
    // Architectural longitudinal cross-section of Baker->Porter sloped corridor + 219 Rotunda!
    ctx.strokeRect(wx + 24, wy + 48, ww - 48, 250);
    ctx.beginPath();
    ctx.moveTo(wx + 42, wy + 228);
    ctx.lineTo(wx + ww - 42, wy + 178); // Famous Baker-Porter corridor slope!
    ctx.moveTo(wx + 42, wy + 158);
    ctx.lineTo(wx + ww - 42, wy + 108);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(wx + 92, wy + 185, 42, 0, Math.PI * 2); // West Porter 219 Orb Rotunda
    ctx.stroke();
    ctx.fillStyle = '#14181c';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText('PORTER 219 ORB', wx + 42, wy + 266);
    ctx.fillText('BAKER EAST ATRIUM (+1.80m)', wx + 186, wy + 216);

    // Classic Andrew 'wm' cascading "deck-of-cards" middle-button popup menu!
    for (let card = 2; card >= 0; card--) {
      const mx = wx + 150 - card * 8, my = wy + 292 - card * 8;
      ctx.fillStyle = '#fbfcfa';
      ctx.fillRect(mx, my, 168, 138);
      ctx.strokeRect(mx, my, 168, 138);
      ctx.fillStyle = '#14181c';
      ctx.fillRect(mx, my, 168, 20);
      ctx.fillStyle = '#fbfcfa';
      ctx.fillText(card === 0 ? 'Window Manager' : 'File Ops', mx + 12, my + 14);
      if (card === 0) {
        ctx.fillStyle = '#14181c';
        ctx.fillRect(mx + 4, my + 26, 160, 20);
        ctx.fillStyle = '#fbfcfa';
        ctx.fillText('Next Window', mx + 14, my + 40);
        ctx.fillStyle = '#14181c';
        ['Expose', 'Hide', 'Redraw', 'Delete Window'].forEach((it, j) => {
          ctx.fillText(it, mx + 14, my + 64 + j * 20);
        });
      }
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTek4014VectorTexture(plotIdx = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // Deep storage-tube P1 phosphor olive-emerald background
  ctx.fillStyle = '#04190e';
  ctx.fillRect(0, 0, W, H);

  // Subtle 4096x3120 Tektronix border & calibration ticks
  ctx.strokeStyle = 'rgba(90, 255, 168, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  for (let tx = 32; tx < W - 20; tx += 48) {
    ctx.beginPath();
    ctx.moveTo(tx, 12); ctx.lineTo(tx, 18);
    ctx.moveTo(tx, H - 12); ctx.lineTo(tx, H - 18);
    ctx.stroke();
  }

  ctx.strokeStyle = '#6dffb3';
  ctx.shadowColor = '#3cff96';
  ctx.shadowBlur = 5;
  ctx.lineWidth = 1.35;
  ctx.fillStyle = '#9effcf';
  ctx.font = 'bold 13px "Courier New", monospace';

  if (plotIdx === 0) {
    // Plot 0: 3D Isometric Wireframe Surface z = sin(r)/r (Riemann Harmonic Well)
    ctx.fillText('TEK 4014-1 · RIEMANN HARMONIC POTENTIAL  [4096x3120]', 20, 32);
    const cx = W * 0.5, cy = H * 0.58;
    const N = 18;
    const proj = (gx, gy) => {
      const r = Math.hypot(gx, gy) * 1.15 + 1e-4;
      const gz = (Math.sin(r * 2.4) / (r * 1.35)) * 64;
      return [cx + (gx - gy) * 15.2, cy + (gx + gy) * 7.4 - gz];
    };
    for (let i = -N / 2; i <= N / 2; i++) {
      ctx.beginPath();
      for (let j = -N / 2; j <= N / 2; j++) {
        const [px, py] = proj(i, j);
        if (j === -N / 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.beginPath();
      for (let j = -N / 2; j <= N / 2; j++) {
        const [px, py] = proj(j, i);
        if (j === -N / 2) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillText('SIGMA=0.5000   T1=14.134725   ENERGY MINIMA LOCKED', 20, 360);
  } else if (plotIdx === 1) {
    // Plot 1: 3D Perspective Finite-Element Shell Mesh of Hornbostel's Baker Barrel Vault!
    ctx.fillText('TEK 4014-1 · HORNBOSTEL GUASTAVINO VAULT FEM MESH', 20, 32);
    const vx = 256, vy = 228;
    const rings = 9, segs = 18;
    const ringPts = [];
    for (let r = 0; r <= rings; r++) {
      const depth = 1.0 + r * 0.26;
      const radX = 212 / depth;
      const radY = 148 / depth;
      const pts = [];
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const th = (s / segs) * Math.PI;
        const px = vx - Math.cos(th) * radX;
        const py = vy - Math.sin(th) * radY + r * 4.5;
        pts.push([px, py]);
        if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      // Side walls down to floor sill
      const [rx, ry] = pts[segs];
      const [lx, ly] = pts[0];
      const floorDrop = 96 / depth;
      ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + floorDrop);
      ctx.lineTo(rx, ry + floorDrop); ctx.lineTo(rx, ry);
      ctx.stroke();
      ringPts.push(pts);
    }
    for (let s = 0; s <= segs; s += 2) {
      ctx.beginPath();
      for (let r = 0; r <= rings; r++) {
        const [px, py] = ringPts[r][s];
        if (r === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillText('THRUST LINE: 18.4 kN/m   BALCONY ARCH SAFETY = 4.2x', 20, 360);
  } else if (plotIdx === 2) {
    // Plot 2: Deterministic Lorenz Strange Attractor (RK4) + GIN Crosshair Cursor!
    ctx.fillText('TEK 4014-1 · LORENZ CHAOTIC ATTRACTOR  (SIG=10 RHO=28)', 20, 32);
    let lx = 0.1, ly = 0.0, lz = 0.0;
    const dt = 0.0085;
    ctx.beginPath();
    for (let k = 0; k < 1350; k++) {
      const dx = 10 * (ly - lx);
      const dy = lx * (28 - lz) - ly;
      const dz = lx * ly - (8 / 3) * lz;
      lx += dx * dt; ly += dy * dt; lz += dz * dt;
      const sx = 256 + lx * 9.2;
      const sy = 330 - lz * 5.8;
      if (k === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    // Non-storing GIN thumbwheel crosshair!
    ctx.strokeStyle = '#d4ffe8';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(334, 44); ctx.lineTo(334, 344);
    ctx.moveTo(24, 172); ctx.lineTo(488, 172);
    ctx.stroke();
    ctx.fillText('GIN CURSOR: X=+08.48  Z=+27.19  LYAPUNOV=+0.9056', 20, 360);
  } else {
    // Plot 3: Ringed Saturn Conic Orbital Transfer & Station Ephemeris
    ctx.fillText('TEK 4014-1 · SATURNIAN RING EPHEMERIS & B-P ORBIT', 20, 32);
    const sx = 256, sy = 196;
    ctx.beginPath();
    ctx.arc(sx, sy, 42, 0, Math.PI * 2);
    ctx.stroke();
    for (const rMul of [1.55, 1.85, 2.15, 3.35]) {
      ctx.beginPath();
      ctx.ellipse(sx, sy, 42 * rMul, 15 * rMul, -0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Hyperbolic & Hohmann station transfer trajectory + vector velocity arrow
    ctx.beginPath();
    ctx.ellipse(sx + 24, sy - 6, 198, 96, -0.24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(sx + 186, sy - 58, 12, 12);
    ctx.fillText('BP-STATION', sx + 148, sy - 66);
    ctx.fillText('SEMI-MAJOR a=1.368e5 km   ECC=0.0014   INCL=0.02 deg', 20, 360);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePET2001ScreenTexture(prog = 0) {
  const W = 512, H = 384;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#04140b';
  ctx.fillRect(0, 0, W, H);
  const grn = '#5eff98';
  const dim = '#2aa85c';

  if (prog === 0) {
    ctx.fillStyle = grn;
    ctx.font = 'bold 17px "Courier New", monospace';
    const lines = [
      '*** COMMODORE BASIC ***',
      ' 7167 BYTES FREE',
      'READY.',
      'LOAD "CHLADNI.PRG",1',
      'PRESS PLAY ON TAPE #1',
      'OK',
      'FOUND CHLADNI.PRG',
      'LOADING ... READY.',
      'RUN',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, 20, 30 + i * 21));
    // PETSCII Chladni nodal figure on right + status bar
    ctx.strokeStyle = grn;
    ctx.lineWidth = 2;
    ctx.strokeRect(298, 26, 188, 172);
    for (let gx = 0; gx < 16; gx++) {
      for (let gy = 0; gy < 14; gy++) {
        const u = (gx + 0.5) / 16, v = (gy + 0.5) / 14;
        const val = Math.abs(Math.cos(3 * Math.PI * u) * Math.cos(2 * Math.PI * v) - Math.cos(2 * Math.PI * u) * Math.cos(3 * Math.PI * v));
        if (val < 0.24) {
          ctx.fillRect(306 + gx * 11, 34 + gy * 11, 8, 8);
        }
      }
    }
    ctx.fillStyle = grn;
    ctx.fillRect(20, 232, W - 40, 24);
    ctx.fillStyle = '#04140b';
    ctx.fillText(' IEEE-488 GPIB GEN: 587.33 HZ  MODE (3,2) ', 24, 249);
    ctx.fillStyle = grn;
    ctx.fillText('POKE 59467,16 : POKE 59464,142', 20, 290);
    ctx.fillText('READY.', 20, 322);
    ctx.fillRect(20, 334, 12, 18);
  } else if (prog === 1) {
    // PETSCII "SATURN PATROL" (1978 Jim Butterfield / PET Space Arcade Homage!)
    ctx.fillStyle = grn;
    ctx.fillRect(16, 14, W - 32, 24);
    ctx.fillStyle = '#04140b';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText(' SCORE<02190>   SATURN PATROL   SHIPS: AAA ', 22, 32);

    ctx.fillStyle = grn;
    ctx.font = 'bold 18px "Courier New", monospace';
    const aliens = [
      '   <O>   <O>   <O>   <O>   <O>   <O>   ',
      '    V     V     V     V     V     V    ',
      '   /#\\   /#\\   /#\\   /#\\   /#\\   /#\\   ',
      '               *       !               ',
      '                   |                   ',
    ];
    aliens.forEach((row, r) => ctx.fillText(row, 26, 82 + r * 30));
    // PETSCII shields + laser base
    for (let s = 0; s < 4; s++) {
      ctx.fillRect(62 + s * 108, 258, 52, 18);
      ctx.clearRect(78 + s * 108, 268, 20, 10);
      ctx.fillStyle = '#04140b';
      ctx.fillRect(78 + s * 108, 268, 20, 10);
      ctx.fillStyle = grn;
    }
    ctx.fillText('                 _/^\\_                 ', 26, 322);
    ctx.strokeStyle = dim;
    ctx.beginPath(); ctx.moveTo(16, 340); ctx.lineTo(W - 16, 340); ctx.stroke();
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('CB2 SOUND ON · PRESS [SPACE] TO FIRE', 84, 364);
  } else if (prog === 2) {
    // TIM — Commodore PET Machine Language Monitor (SYS 1024)
    ctx.fillStyle = grn;
    ctx.font = 'bold 16px "Courier New", monospace';
    const mon = [
      'READY.',
      'SYS 1024',
      '',
      'B*',
      '    PC  IRQ  SR AC XR YR SP',
      '.; 0400 E455 30 51 00 14 F8',
      '.M 8000 8028',
      '.: 8000 13 09 0D 0F 0E 20 26 20',
      '.: 8008 0E 05 17 05 0C 0C 20 32',
      '.: 8010 31 39 20 0F 12 02 09 14',
      '.: 8018 51 51 51 51 53 53 53 53',
      '.: 8020 20 31 30 30 30 30 41 44',
      '.; VIA 6522 PCR=$E84C ACR=$E84B',
      '.G 0400 _',
    ];
    mon.forEach((ln, i) => ctx.fillText(ln, 20, 32 + i * 25));
  } else {
    // Classic 10 PRINT CHR$(205.5+RND(1)); : GOTO 10 PETSCII Maze!
    ctx.fillStyle = grn;
    ctx.fillRect(16, 12, W - 32, 24);
    ctx.fillStyle = '#04140b';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(' 10 PRINT CHR$(205.5+RND(1)); : GOTO 10 ', 34, 29);

    ctx.strokeStyle = grn;
    ctx.lineWidth = 2.4;
    const cell = 20;
    for (let gy = 0; gy < 15; gy++) {
      for (let gx = 0; gx < 23; gx++) {
        const px = 24 + gx * cell, py = 48 + gy * cell;
        const slash = ((gx * 73 + gy * 137 + 19) & 4) === 0;
        ctx.beginPath();
        if (slash) {
          ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py);
        } else {
          ctx.moveTo(px, py); ctx.lineTo(px + cell, py + cell);
        }
        ctx.stroke();
      }
    }
  }

  // Crisp 9-inch green CRT phosphor scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeChladniSandTexture(mode = 0) {
  const S = LOW_MEM_ANTIQ ? 160 : 320;
  const c = makeCanvas(S, S, true);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(S, S);
  const d = img.data;

  // Modes 0..3: Ernst Chladni symmetric (+1) & antisymmetric (-1) square-plate eigenmodes; Mode 4: scattered airborne sand!
  const specs = [
    [3, 2, -1], // (3,2) antisymmetric hyperbolic cross (587.3 Hz D5)
    [4, 1,  1], // (4,1) symmetric four-petal star rosette (784.0 Hz G5)
    [5, 2, -1], // (5,2) octagonal cathedral lattice (1046.5 Hz C6)
    [6, 3,  1], // (6,3) Chladni 1787 filigree mandala (1396.9 Hz F6)
  ];

  for (let py = 0; py < S; py++) {
    const y = py / (S - 1);
    for (let px = 0; px < S; px++) {
      const x = px / (S - 1);
      const idx = (py * S + px) * 4;
      // Subtle circular brushed dark-bronze / blued-steel plate texture
      const dx = x - 0.5, dy = y - 0.5;
      const rad = Math.hypot(dx, dy);
      const brush = Math.sin(rad * 190.0) * 4;
      let rCol = 24 + brush, gCol = 25 + brush, bCol = 30 + brush;

      // Pseudo-random grain hash for realistic granular quartz sand!
      const grainHash = ((px * 73856093) ^ (py * 19349663) ^ (mode * 83492791)) >>> 0;
      const uRand = (grainHash & 1023) / 1023;

      if (mode === 4) {
        // Transient agitation cloud while bow excites plate!
        if (uRand > 0.74) {
          rCol = 236; gCol = 204; bCol = 132;
        }
      } else {
        const [n, m, sym] = specs[mode % 4];
        const wave =
          Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y) +
          sym * Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
        const amp = Math.abs(wave);
        const thresh = 0.165;
        if (amp < thresh) {
          const density = Math.pow(1.0 - amp / thresh, 1.35);
          if (density > uRand * 0.62) {
            const sparkle = 0.86 + 0.14 * uRand;
            rCol = Math.min(255, Math.round((70 + 185 * density) * sparkle));
            gCol = Math.min(255, Math.round((58 + 158 * density) * sparkle));
            bCol = Math.min(255, Math.round((36 + 94 * density) * sparkle));
          }
        }
      }

      d[idx] = rCol;
      d[idx + 1] = gCol;
      d[idx + 2] = bCol;
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Beveled polished brass plate rim & center clamping bolt ring
  ctx.strokeStyle = '#c89e48';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, S - 6, S - 6);
  ctx.beginPath();
  ctx.arc(S * 0.5, S * 0.5, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#c89e48';
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNeXTScreenTexture(view = 0) {
  const W = 640, H = 480;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  // Authentic 2-bit 4-greyscale NeXTSTEP MegaPixel palette: #000000, #555555, #aaaaaa, #ffffff
  const BLK = '#0a0b0d', DKG = '#55585c', LTG = '#aeb3b8', WHT = '#f3f5f7';

  // Helper: classic NeXTSTEP 3D bevelled grey tile / button
  const drawBevel = (bx, by, bw, bh, fill = LTG, pressed = false) => {
    ctx.fillStyle = fill;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = pressed ? BLK : WHT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + bw, by + 1); ctx.lineTo(bx + 1, by + 1); ctx.lineTo(bx + 1, by + bh);
    ctx.stroke();
    ctx.strokeStyle = pressed ? WHT : BLK;
    ctx.beginPath();
    ctx.moveTo(bx + bw - 1, by + 1); ctx.lineTo(bx + bw - 1, by + bh - 1); ctx.lineTo(bx + 1, by + bh - 1);
    ctx.stroke();
  };

  // Helper: NeXTSTEP window with jet-black titlebar, left miniaturize & right close bevel buttons, and left vertical scroller
  const drawWindow = (wx, wy, ww, wh, title, withScroller = true) => {
    ctx.fillStyle = BLK;
    ctx.fillRect(wx + 3, wy + 3, ww, wh); // subtle drop shadow
    ctx.fillStyle = WHT;
    ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = BLK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wx, wy, ww, wh);
    // Black title bar
    ctx.fillStyle = BLK;
    ctx.fillRect(wx, wy, ww, 24);
    drawBevel(wx + 4, wy + 4, 15, 15, LTG);
    drawBevel(wx + ww - 19, wy + 4, 15, 15, LTG);
    // Mini "X" in close button
    ctx.strokeStyle = BLK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(wx + ww - 15, wy + 8); ctx.lineTo(wx + ww - 8, wy + 15);
    ctx.moveTo(wx + ww - 8, wy + 8); ctx.lineTo(wx + ww - 15, wy + 15);
    ctx.stroke();
    ctx.fillStyle = WHT;
    ctx.font = 'bold 12px "Helvetica Neue", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, wx + ww * 0.5, wy + 16);
    ctx.textAlign = 'left';
    if (withScroller) {
      ctx.fillStyle = DKG;
      ctx.fillRect(wx + 1, wy + 24, 16, wh - 25);
      drawBevel(wx + 2, wy + 38, 14, 54, LTG);
      drawBevel(wx + 2, wy + wh - 31, 14, 14, LTG);
      drawBevel(wx + 2, wy + wh - 16, 14, 14, LTG);
    }
  };

  // 50% grey MegaPixel desktop background with subtle 2x2 stipple
  ctx.fillStyle = DKG;
  ctx.fillRect(0, 0, W, H);

  // Right-edge NeXTSTEP Application Dock (7 iconic 54x54 3D bevelled tiles)
  const dockLabels = ['NeXT', 'Worksp', 'Term', 'Math', 'IB.nib', 'Webstr', 'Recycl'];
  const activeDock = view === 0 ? 2 : view === 1 ? 3 : view === 2 ? 4 : 5;
  for (let d = 0; d < 7; d++) {
    const dx = W - 62, dy = 10 + d * 64;
    drawBevel(dx, dy, 54, 54, LTG);
    ctx.fillStyle = BLK;
    if (d === 0) {
      // Tilted NeXT cube silhouette
      ctx.save();
      ctx.translate(dx + 27, dy + 24);
      ctx.rotate(-0.46);
      ctx.fillRect(-11, -11, 22, 22);
      ctx.fillStyle = WHT;
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('NeXT', -10, 3);
      ctx.restore();
    } else if (d === 3) {
      // Mathematica stellated star polygon
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let p = 0; p < 10; p++) {
        const a = (p / 10) * Math.PI * 2 - Math.PI * 0.5;
        const r = p % 2 === 0 ? 15 : 6;
        const px = dx + 27 + Math.cos(a) * r, py = dy + 23 + Math.sin(a) * r;
        if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.strokeStyle = BLK;
      ctx.strokeRect(dx + 13, dy + 9, 28, 24);
      ctx.fillStyle = DKG;
      ctx.fillRect(dx + 16, dy + 12, 22, 18);
    }
    ctx.fillStyle = BLK;
    ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
    ctx.fillText(dockLabels[d], dx + 6, dy + 46);
    // Ellipsis (...) hidden-running indicator on non-running tiles; solid dot on active
    if (d !== 0 && d !== activeDock && d !== 6) {
      ctx.fillText('...', dx + 40, dy + 50);
    }
  }

  // Top-left vertical NeXTSTEP main menu
  const menuTitle = ['Terminal', 'Mathematica', 'IntfBuilder', 'Librarian'][view % 4];
  const menuItems =
    view === 0 ? ['Info...', 'Shell', 'Processes', 'Edit', 'Format', 'Windows', 'Hide', 'Quit'] :
    view === 1 ? ['Info...', 'Action', 'Cell', 'Graph', 'Find', 'Windows', 'Hide', 'Quit'] :
    view === 2 ? ['Info...', 'Document', 'Layout', 'Palettes', 'Test Iface', 'Windows', 'Hide', 'Quit'] :
                 ['Info...', 'Targets', 'Search', 'Webster', 'Services', 'Windows', 'Hide', 'Quit'];
  ctx.fillStyle = BLK;
  ctx.fillRect(10, 10, 118, 22 + menuItems.length * 20);
  ctx.fillStyle = WHT;
  ctx.font = 'bold 12px "Helvetica Neue", sans-serif';
  ctx.fillText(menuTitle, 18, 25);
  menuItems.forEach((mi, idx) => {
    const my = 32 + idx * 20;
    drawBevel(11, my, 116, 19, idx === 1 ? WHT : LTG);
    ctx.fillStyle = BLK;
    ctx.font = '11px "Helvetica Neue", sans-serif';
    ctx.fillText(mi, 18, my + 14);
    if (idx >= 1 && idx <= 5) ctx.fillText('>', 114, my + 14);
  });

  if (view % 4 === 0) {
    // VIEW 0: CMU Mach 2.5 Microkernel Terminal + DSP56001 / IPC Load Strip
    drawWindow(140, 18, 424, 326, 'Terminal — /NextApps/MachKernel (ttyp1)');
    ctx.fillStyle = BLK;
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const lines = [
      'NeXT Mach 2.5 #04 (CARNEGIE MELLON / BAKER-CUBE)',
      'Copyright (c) 1988-1991 Carnegie Mellon Univ.',
      'baker-cube% hostinfo',
      'Mach kernel version 2.5 (Rashid / Tevanian):',
      '  1 Motorola MC68040 CPU @ 25 MHz, 32 MB RAM',
      '  1 Motorola DSP56001 @ 25 MHz (24-bit SRAM)',
      '  Optical Disk0: 256MB Canon MO [BAKER_ARCH_91]',
      'baker-cube% mach_port_status suite219_ipc',
      'port 0x0219: RECEIVE+SEND, 4 harmonic rights',
      '  relay[0..3] phase_lock = {14.1347, 21.0220}',
      '  vm_pageout: 0 faults, msg_seqno = 10000912',
      'baker-cube% gdb -k /mach /dev/kmem',
      '(gdb) x/2i _ipc_mqueue_send+16  =>  trap #3',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, 166, 62 + i * 21));
    ctx.fillRect(474, 314, 8, 12);

    // Lower-left Mach CPU & DSP56001 Monitor mini-window
    drawWindow(14, 358, 548, 108, 'Mach 2.5 IPC & Motorola DSP56001 Harmonic Monitor', false);
    ctx.fillStyle = BLK;
    ctx.fillRect(26, 390, 340, 64);
    ctx.strokeStyle = WHT;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x <= 330; x += 3) {
      const y = 422 - Math.sin(x * 0.085) * 18 * Math.cos(x * 0.022) - (x % 36 === 0 ? 8 : 0);
      if (x === 0) ctx.moveTo(30 + x, y); else ctx.lineTo(30 + x, y);
    }
    ctx.stroke();
    ctx.fillStyle = BLK;
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText('IPC msg/s:  4,820', 382, 408);
    ctx.fillText('DSP56001 : 78% FFT', 382, 428);
    ctx.fillText('MO Laser : LOCKED', 382, 448);
  } else if (view % 4 === 1) {
    // VIEW 1: Stephen Wolfram's Mathematica 1.2 Notebook (Display PostScript Curves + Cell Brackets)
    drawWindow(138, 16, 426, 448, 'Mathematica 1.2 — /Optical/BakerSuite219/ZetaCritical.ma');
    ctx.fillStyle = BLK;
    ctx.font = 'bold 10.5px "Courier New", monospace';
    ctx.fillText('In[1]:= ZetaZeroes = {14.134725, 21.022040, 25.010858};', 164, 62, 390);
    ctx.fillText('In[2]:= N[Abs[Zeta[1/2 + I * ZetaZeroes[[1]]]], 16]', 164, 86, 390);
    ctx.font = '10.5px "Courier New", monospace';
    ctx.fillText('Out[2]= 0.000000000000000', 164, 108, 390);
    ctx.font = 'bold 10.5px "Courier New", monospace';
    ctx.fillText('In[3]:= ParametricPlot[{Re[Zeta[1/2+I t]],', 164, 134, 390);
    ctx.fillText('          Im[Zeta[1/2+I t]]}, {t, 0, 31}]', 164, 152, 390);

    // Crisp Display PostScript Gram-point / Riemann-Siegel spiral plot box
    ctx.strokeStyle = DKG;
    ctx.lineWidth = 1;
    ctx.strokeRect(168, 168, 366, 248);
    // Axes through origin (cx=336, cy=294)
    const ox = 336, oy = 294;
    ctx.beginPath();
    ctx.moveTo(176, oy); ctx.lineTo(526, oy);
    ctx.moveTo(ox, 176); ctx.lineTo(ox, 408);
    ctx.stroke();
    // Multi-loop critical-line petal curves passing cleanly through origin!
    ctx.strokeStyle = BLK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let k = 0; k <= 360; k++) {
      const t = (k / 360) * 30.8;
      const zMag = Math.sin(t * 0.443) * (36 + t * 3.1);
      const px = ox + zMag * Math.cos(t * 0.62);
      const py = oy - zMag * Math.sin(t * 0.62) * 0.72;
      if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.fillStyle = BLK;
    ctx.beginPath(); ctx.arc(ox, oy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText('Re[Zeta(1/2 + i t)]', 404, oy - 6);
    ctx.fillText('Out[3]= -Graphics-  (Display PostScript · 1120x832)', 166, 438);

    // Iconic right-side Mathematica blue/black hierarchical cell brackets
    for (const [cy1, cy2] of [[48, 70], [74, 114], [122, 444], [46, 448]]) {
      const bx = cy1 === 46 ? 556 : 548;
      ctx.strokeStyle = BLK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(bx - 5, cy1); ctx.lineTo(bx, cy1); ctx.lineTo(bx, cy2); ctx.lineTo(bx - 5, cy2);
      ctx.stroke();
    }
  } else if (view % 4 === 2) {
    // VIEW 2: NeXTSTEP Interface Builder (Suite219Control.nib + Palettes + Target/Action Wire!)
    drawWindow(138, 16, 266, 128, 'Palettes — Views / Controls', false);
    ['Button', 'Slider', 'TextField', 'Matrix', 'SoundView', 'Custom'].forEach((p, idx) => {
      const px = 150 + (idx % 3) * 84, py = 48 + Math.floor(idx / 3) * 42;
      drawBevel(px, py, 76, 32, LTG);
      ctx.fillStyle = BLK;
      ctx.font = 'bold 10px "Helvetica Neue", sans-serif';
      ctx.fillText(p, px + 8, py + 20);
    });

    // Inspector panel on right
    drawWindow(412, 16, 152, 232, 'Button Inspector', false);
    ctx.fillStyle = BLK;
    ctx.font = 'bold 10.5px "Helvetica Neue", sans-serif';
    ctx.fillText('Connections (Outlets)', 422, 54);
    drawBevel(422, 62, 132, 72, LTG, true);
    ctx.fillStyle = BLK;
    ctx.font = '10px "Courier New", monospace';
    ctx.fillText('Target:', 428, 78);
    ctx.fillText(' HarmonicCtrl', 428, 92);
    ctx.fillText('Action:', 428, 110);
    ctx.fillText(' lockPhase:', 428, 124);
    drawBevel(422, 148, 62, 24, LTG);
    drawBevel(492, 148, 62, 24, WHT);
    ctx.fillStyle = BLK;
    ctx.font = 'bold 10px sans-serif';
    ctx.fillText('Disconnect', 426, 164);
    ctx.fillText('Connect', 501, 164);

    // Live .nib window being wired up + Suite219.nib document window
    drawWindow(138, 158, 266, 206, 'Panel — Suite 219 Harmonic Array', false);
    for (let s = 0; s < 4; s++) {
      const sx = 156 + s * 42;
      drawBevel(sx, 192, 22, 110, DKG, true);
      drawBevel(sx + 2, 210 + (s % 2) * 28, 18, 20, LTG);
      ctx.fillStyle = BLK;
      ctx.font = 'bold 10px monospace';
      ctx.fillText('R' + (s + 1), sx + 4, 318);
    }
    drawBevel(322, 196, 72, 28, WHT);
    drawBevel(322, 234, 72, 28, LTG);
    ctx.fillStyle = BLK;
    ctx.font = 'bold 10px "Helvetica Neue", sans-serif';
    ctx.fillText('Lock Phase', 330, 214);
    ctx.fillText('Vent Coil', 334, 252);

    // Nib object suitcase window at bottom
    drawWindow(138, 376, 426, 88, 'Suite219Control.nib — File\'s Owner & Objects', false);
    ['File\'s Owner', 'First Resp.', 'HarmonicCtrl', 'DSP56kPort'].forEach((ob, idx) => {
      const ox = 152 + idx * 102;
      drawBevel(ox, 408, 90, 44, idx === 2 ? WHT : LTG);
      ctx.fillStyle = BLK;
      ctx.font = 'bold 9.5px sans-serif';
      ctx.fillText(ob, ox + 8, 434);
    });

    // Iconic NeXTSTEP Interface Builder black target-action wire with diamond endpoints!
    ctx.strokeStyle = BLK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(358, 210);
    ctx.lineTo(395, 210);
    ctx.lineTo(395, 408);
    ctx.stroke();
    ctx.fillStyle = BLK;
    ctx.fillRect(354, 206, 8, 8);
    ctx.fillRect(391, 404, 8, 8);
  } else {
    // VIEW 3: Digital Librarian (Shakespeare) + Digital Webster (256 MB Optical Cartridge)
    drawWindow(138, 16, 426, 206, 'Digital Librarian — /NextLibrary/Literature/Shakespeare');
    drawBevel(164, 48, 294, 24, WHT, true);
    drawBevel(466, 48, 84, 24, LTG);
    ctx.fillStyle = BLK;
    ctx.font = 'bold 11px "Courier New", monospace';
    ctx.fillText('Find: "ten thousand" AND "stars"', 172, 64);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('Search MO', 478, 64);
    ctx.font = '11px "Courier New", monospace';
    const hits = [
      '0.98  The Tempest — Act I, Scene II (Prospero\'s Cell)',
      '0.91  Hamlet — Act II, Scene II ("infinite space")',
      '0.84  Henry VI, Part 1 — Act I, Scene I ("comet")',
      '0.79  Baker_Porter_Log.txt — "Ten Thousand Years AD"',
    ];
    hits.forEach((h, i) => {
      if (i === 0) {
        ctx.fillStyle = LTG;
        ctx.fillRect(164, 82, 386, 20);
      }
      ctx.fillStyle = BLK;
      ctx.fillText(h, 168, 96 + i * 24);
    });
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText('"What seest thou else in the dark backward and abysm of time?"', 168, 202);

    // Digital Webster Ninth New Collegiate Dictionary window below
    drawWindow(138, 234, 426, 230, 'Webster — Merriam-Webster Ninth New Collegiate');
    ctx.fillStyle = BLK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('lab·y·rinth  \\ˈla-bə-ˌrinth\\  n', 166, 274);
    ctx.font = '11.5px Georgia, serif';
    const defs = [
      '[ME laberinthe, fr. L labyrinthus, fr. Gk labyrinthos]',
      '1 a : a place constructed of or full of intricate passage-',
      '      ways and blind alleys (as Hornbostel\'s Baker-Porter',
      '      corridor junction between Floors 1 and A)',
      '  b : something extremely complex or tortuous in structure:',
      '      "an ant\'s path across a windswept beach" (H. Simon)',
      '2 : the internal ear or its bony or membranous part.',
    ];
    defs.forEach((ln, i) => ctx.fillText(ln, 166, 298 + i * 21));
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCloudChamberTexture(eventIdx = 0) {
  const S = 384;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const cx = S * 0.5, cy = S * 0.5;

  // Jet-black velvet-anodized dry-ice cold plate (-78.5 °C)
  ctx.fillStyle = '#04070f';
  ctx.fillRect(0, 0, S, S);
  const grad = ctx.createRadialGradient(cx, cy, 14, cx, cy, 182);
  grad.addColorStop(0, eventIdx === 4 ? 'rgba(130, 220, 255, 0.52)' : 'rgba(95, 165, 240, 0.18)');
  grad.addColorStop(1, 'rgba(4, 8, 18, 0.98)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Subtle fiducial magnetic-field reticle etched into cold floor
  ctx.strokeStyle = 'rgba(120, 175, 230, 0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, 120, 0, Math.PI * 2);
  ctx.moveTo(cx - 165, cy); ctx.lineTo(cx + 165, cy);
  ctx.moveTo(cx, cy - 165); ctx.lineTo(cx, cy + 165);
  ctx.stroke();

  const drawVaporTrack = (fn, width = 2.0, col = '#eaf8ff', glow = '#7ad8ff') => {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = 9;
    ctx.strokeStyle = col;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    fn();
    ctx.stroke();
    ctx.restore();
  };

  if (eventIdx === 4) {
    // Transient +1,200 V Electrostatic Clearing-Field Ion Sweep!
    ctx.strokeStyle = 'rgba(165, 235, 255, 0.68)';
    ctx.lineWidth = 2.2;
    for (let r = 28; r <= 164; r += 26) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (eventIdx % 4 === 0) {
    // EVENT 0: Gamma -> e- + e+ Symmetric Pair Production in 1.2 T Helmholtz Field!
    // Dotted invisible photon entry guide + crisp twin opposite-chirality Larmor spirals from vertex (cx, cy+64)
    const vx = cx, vy = cy + 68;
    for (const dir of [-1, 1]) {
      drawVaporTrack(() => {
        for (let k = 0; k <= 140; k++) {
          const u = k / 140;
          const r = 56 * (1 - u * 0.78);
          const ang = (dir > 0 ? Math.PI : 0) - dir * u * Math.PI * 4.4;
          const px = (vx + dir * 56) + Math.cos(ang) * r;
          const py = (vy - 48) + Math.sin(ang) * r;
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(px, py);
        }
      }, 2.3);
    }
    // Two background high-momentum cosmic-ray tracks
    drawVaporTrack(() => { ctx.moveTo(48, 92); ctx.lineTo(336, 138); }, 1.3, 'rgba(205,238,255,0.72)');
    drawVaporTrack(() => { ctx.moveTo(96, 330); ctx.lineTo(298, 52); }, 1.2, 'rgba(205,238,255,0.65)');
  } else if (eventIdx % 4 === 1) {
    // EVENT 1: Polonium-210 5.3 MeV Alpha-Particle Fan + 112° Rutherford Nuclear Recoil Fork!
    const sx = 34, sy = cy;
    const angles = [-0.52, -0.34, -0.18, -0.04, 0.11, 0.27, 0.44, 0.58];
    angles.forEach((a, idx) => {
      const len = idx === 3 ? 132 : (155 + (idx % 3) * 28);
      drawVaporTrack(() => {
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      }, 4.2, '#ffffff', '#bceeff');
      if (idx === 3) {
        // Classic Blackett / Rutherford elastic nitrogen-nucleus collision fork!
        const fx = sx + Math.cos(a) * len, fy = sy + Math.sin(a) * len;
        drawVaporTrack(() => {
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + 74, fy - 68);
        }, 3.2, '#f4fbff');
        drawVaporTrack(() => {
          ctx.moveTo(fx, fy);
          ctx.lineTo(fx + 32, fy + 38);
        }, 4.8, '#ffffff');
      }
    });
  } else if (eventIdx % 4 === 2) {
    // EVENT 2: Saturnian Cosmic-Ray Muon Bundle + Stopping Muon -> Michel Positron Decay Kink!
    const tracks = [
      [58, 44, 318, 336],
      [112, 32, 344, 288],
      [38, 148, 288, 348],
    ];
    for (const [x1, y1, x2, y2] of tracks) {
      drawVaporTrack(() => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, 1.9);
    }
    // Stopping muon track thickening toward Bragg stop at (196, 188), then tight decay e+ spiral!
    drawVaporTrack(() => { ctx.moveTo(74, 62); ctx.lineTo(196, 188); }, 3.1, '#ffffff');
    drawVaporTrack(() => {
      for (let k = 0; k <= 95; k++) {
        const u = k / 95;
        const r = 44 * (1 - u * 0.72);
        const ang = -0.6 + u * Math.PI * 3.8;
        const px = 232 + Math.cos(ang) * r;
        const py = 166 + Math.sin(ang) * r;
        if (k === 0) ctx.moveTo(196, 188); else ctx.lineTo(px, py);
      }
    }, 1.8, '#ccf2ff');
  } else {
    // EVENT 3: Neutral Kaon V0 Decay (K0_S -> pi+ + pi-) across Neutral Gap + Delta-Ray Curls!
    // Primary proton collision star at left-bottom (92, 284), invisible neutral K0 flight to (178, 206), then V-fork!
    const p1x = 92, p1y = 284;
    for (const [dx, dy] of [[-46, 38], [32, 54], [-52, -18]]) {
      drawVaporTrack(() => { ctx.moveTo(p1x, p1y); ctx.lineTo(p1x + dx, p1y + dy); }, 2.8);
    }
    // Neutral V0 decay vertex at (178, 206) curving oppositely in B-field!
    const vx = 178, vy = 206;
    drawVaporTrack(() => {
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(232, 118, 318, 72);
    }, 2.4, '#f4fcff');
    drawVaporTrack(() => {
      ctx.moveTo(vx, vy);
      ctx.quadraticCurveTo(264, 198, 336, 248);
    }, 2.4, '#f4fcff');
    // Tiny knock-on delta-ray electron curls along upper pion track
    for (const [cx0, cy0] of [[235, 134], [278, 98]]) {
      drawVaporTrack(() => {
        ctx.arc(cx0, cy0 + 10, 10, -Math.PI * 0.5, Math.PI * 1.25);
      }, 1.2, '#9ee8ff');
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeLispMachineScreenTexture(pane = 0) {
  const W = 480, H = 624;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const PAP = '#f3f5ee', INK = '#111417', MID = '#686e74', HIL = '#d7ddd2';

  // Crisp 1-bit paper-white portrait Lisp Machine display
  ctx.fillStyle = PAP;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(5, 5, W - 10, H - 10);

  const drawTitle = (y, text) => {
    ctx.fillStyle = INK;
    ctx.fillRect(10, y, W - 20, 24);
    ctx.fillStyle = PAP;
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText(text, 16, y + 16);
  };

  if (pane % 4 === 0) {
    // PANE 0: Dynamic Lisp Listener (CMU Spice Lisp / Genera 8.1) + Mouse-Sensitive Presentation
    drawTitle(10, 'Dynamic Lisp Listener 1 — CMU Spice Lisp / Genera 8.1');
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px "Courier New", monospace';
    const lines = [
      'Command: (describe \'baker-porter:suite-219)',
      'BAKER-PORTER:SUITE-219 is an external symbol',
      '  in #<PACKAGE "BAKER-PORTER">:',
      '  EPOCH:        10000-AD  (:SATURN-RING-ORBIT)',
      '  RELAYS:       (:PHIL :STAT :CEE :HIST)',
      '',
      '=> (defun riemann-lock (t-zero)',
      '     (declare (optimize (speed 3) (safety 0)))',
      '     (let ((z (zeta (complex 0.5d0 t-zero))))',
      '       (values (abs z) :phase-locked)))',
      'RIEMANN-LOCK',
      '=> (riemann-lock 14.134725141734693d0)',
      '1.1842d-15',
      ':PHASE-LOCKED',
    ];
    lines.forEach((ln, i) => ctx.fillText(ln, 18, 56 + i * 22));

    // Mouse-sensitive presentation box around live Lisp object!
    ctx.fillStyle = HIL;
    ctx.fillRect(18, 368, W - 36, 32);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(18, 368, W - 36, 32);
    ctx.fillStyle = INK;
    ctx.fillText('#<SUITE-219-ORB :HARMONICS 4 #o77410219>', 26, 389);

    // Inline 1-bit bitmapped phase-portrait graphics pane inside Listener!
    ctx.strokeRect(18, 412, W - 36, 132);
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText('BitBlt Graphics Stream — Critical-Line Phase Lock:', 28, 430);
    ctx.beginPath();
    for (let x = 0; x <= 400; x += 3) {
      const u = x / 400;
      const py = 492 - Math.sin(u * Math.PI * 7) * 36 * Math.exp(-u * 1.15);
      if (x === 0) ctx.moveTo(36 + x, py); else ctx.lineTo(36 + x, py);
    }
    ctx.stroke();
  } else if (pane % 4 === 1) {
    // PANE 1: Zmacs Split Window — Lisp Buffer + Ivory / 3600 Tagged Stack Disassembly
    drawTitle(10, 'Zmacs (Lisp) — baker:>suite-219>orb-resonator.lisp *');
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const code = [
      ';;; -*- Mode: LISP; Syntax: Common-Lisp; Package: BP -*-',
      '(defmethod stabilize-vault ((v guastavino-dome)',
      '                            &key (harmonics 4))',
      '  "Hold Hornbostel terracotta arch under ring tide."',
      '  (loop for freq across #(14.1347 21.0220 25.0108 30.4249)',
      '        for ch from 0 below harmonics',
      '        collect (tune-conduit v ch freq) into locks',
      '        finally (return (values locks :sealed))))',
    ];
    code.forEach((ln, i) => ctx.fillText(ln, 16, 54 + i * 22));
    // Highlight matching outer parens!
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(15, 62, 9, 17);
    ctx.strokeRect(348, 194, 9, 17);

    drawTitle(242, 'Disassembly — #<Compiled-Method STABILIZE-VAULT> (36-Bit)');
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const asm = [
      '0000: ENTRY: 2 REQUIRED, :HARMONICS KEY',
      '0002: PUSH-CONSTANT   \'#(14.1347 21.0220 25.0108 30.4249)',
      '0004: PUSH-LOCAL      FP|3          ; HARMONICS (fixnum 4)',
      '0006: AREF-1-TAGGED   D-STACK       ; hardware bounds+tag check',
      '0009: CALL-3-PUSH     #\'TUNE-CONDUIT',
      '0012: CDR-NEXT        L0006         ; zero-overhead CDR-code!',
      '0015: PUSH-CONSTANT   \':SEALED',
      '0017: RETURN-MULTIPLE 2',
      '',
      'Meta-X Compile Buffer => 0 warnings, 18 macro-words.',
    ];
    asm.forEach((ln, i) => ctx.fillText(ln, 16, 286 + i * 23));
  } else if (pane % 4 === 2) {
    // PANE 2: Baker Hall Cognitive Lab — Newell's Soar 5 + Anderson's ACT-R Inspector!
    drawTitle(10, 'Soar 5.2 Goal-Impasse Graph — Allen Newell (Baker 335)');
    // Crisp 1-bit decision-cycle boxes & impasse arrows
    const nodes = [
      [28, 50, 122, 36, 'S1: Hold-Station'],
      [182, 50, 126, 36, 'Impasse: Op-Tie'],
      [338, 50, 118, 36, 'S2: Eval-Relays'],
      [104, 114, 134, 36, 'O4: Tune-Zeta-14'],
      [268, 114, 152, 36, 'Chunk-47 Learned!'],
    ];
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.moveTo(150, 68); ctx.lineTo(182, 68);
    ctx.moveTo(308, 68); ctx.lineTo(338, 68);
    ctx.moveTo(396, 86); ctx.lineTo(344, 114);
    ctx.moveTo(245, 86); ctx.lineTo(171, 114);
    ctx.stroke();
    for (const [nx, ny, nw, nh, lbl] of nodes) {
      ctx.fillStyle = lbl.includes('Chunk') ? HIL : PAP;
      ctx.fillRect(nx, ny, nw, nh);
      ctx.strokeRect(nx, ny, nw, nh);
      ctx.fillStyle = INK;
      ctx.font = 'bold 10.5px "Courier New", monospace';
      ctx.fillText(lbl, nx + 7, ny + 22);
    }
    ctx.font = 'bold 11.5px "Courier New", monospace';
    ctx.fillText('Decision Cycle #94,210: (sp chunk*47 :chunk', 18, 176);
    ctx.fillText('  (state <s> ^orb-phase 14.1347 ^relays 4) -->', 18, 196);
    ctx.fillText('  (<s> ^operator <o> + = >)) ; universal subgoaling!', 18, 216);

    drawTitle(238, 'ACT-R 4.0 Declarative Chunk Inspector — J. R. Anderson');
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px "Courier New", monospace';
    const actr = [
      'CHUNK: BAKER-CORRIDOR-SLOPE-1914',
      '  ISA:              ARCHITECTURAL-TRACE',
      '  ARCHITECT:        HENRY-HORNBOSTEL',
      '  BASE-ACTIVATION:  B_i = ln(sum t_j^-0.5) = 4.182',
      '  SPREADING-ACT:    sum(W_k * S_ki)        = +1.490',
      '  RETRIEVAL-LATENCY: F * exp(-A_i)         = 142 ms',
      '',
      'Production Fired: RECALL-SUITE-219-COMBINATION',
      '  Utility P*G - C = 18.64 bits/sec  [MATCHED]',
    ];
    actr.forEach((ln, i) => ctx.fillText(ln, 18, 282 + i * 25));
  } else {
    // PANE 3: Flavor / CLOS Class Graph + Ephemeral Garbage Collector Scavenger!
    drawTitle(10, 'Flavor Examiner & Ephemeral GC — #<FLAVOR SUITE-219-ORB>');
    const flv = [
      [22, 54, 132, 34, 'VANILLA-FLAVOR'],
      [182, 54, 144, 34, 'HARMONIC-MIXIN'],
      [182, 106, 144, 34, 'HORNBOSTEL-ARCH'],
      [348, 80, 110, 38, 'SUITE-219-ORB'],
    ];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(154, 71); ctx.lineTo(182, 71);
    ctx.moveTo(154, 71); ctx.lineTo(182, 123);
    ctx.moveTo(326, 71); ctx.lineTo(348, 99);
    ctx.moveTo(326, 123); ctx.lineTo(348, 99);
    ctx.stroke();
    for (const [fx, fy, fw, fh, fn] of flv) {
      ctx.fillStyle = fn === 'SUITE-219-ORB' ? HIL : PAP;
      ctx.fillRect(fx, fy, fw, fh);
      ctx.strokeRect(fx, fy, fw, fh);
      ctx.fillStyle = INK;
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(fn, fx + 7, fy + 21);
    }

    drawTitle(164, '36-Bit Virtual Memory & Ephemeral GC Space Thermometer');
    const spaces = [
      ['Ephemeral L0 (Cons)', 0.94, '94% -> FLIPPING!'],
      ['Ephemeral L1 (AST) ', 0.61, '61% SCAVENGED'],
      ['Dynamic Heap       ', 0.38, '38% CDR-CODED'],
      ['Static / Microcode ', 0.82, '82% WIRED'],
    ];
    spaces.forEach(([nm, frac, tag], idx) => {
      const sy = 208 + idx * 54;
      ctx.fillStyle = INK;
      ctx.font = 'bold 11.5px "Courier New", monospace';
      ctx.fillText(`${nm}  [${tag}]`, 20, sy);
      ctx.strokeRect(20, sy + 8, W - 40, 20);
      ctx.fillStyle = idx === 0 ? INK : MID;
      ctx.fillRect(22, sy + 10, Math.round((W - 44) * frac), 16);
    });
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px "Courier New", monospace';
    ctx.fillText('GC: Reclaimed 1,420,928 cons cells in 18.4 ms (0 pauses).', 20, 448);
    ctx.fillText('Chaosnet Host BAKER-LISP-3 -> CMU-CS-SPICE: ALIVE.', 20, 474);
    ctx.fillText('Bucky Chord: Hyper-Super-Meta-GC [Space to Cycle]', 20, 500);
  }

  // Bottom Symbolics Mouse Documentation Line + Inverse Who-Line / GC Bar!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(10, H - 64, W - 20, 24);
  ctx.fillStyle = INK;
  ctx.font = 'bold 11px "Courier New", monospace';
  const mouseDoc = [
    'L: Inspect Object   M: Copy Presentation   R: Menu',
    'L: Point   M: Yank Kill-Ring   R: Zmacs Mode Menu',
    'L: Expand Impasse   M: Print Production   R: Soar Menu',
    'L: Describe Flavor   M: Force GC Flip   R: Peek Areas',
  ][pane % 4];
  ctx.fillText(mouseDoc, 16, H - 48);

  ctx.fillStyle = INK;
  ctx.fillRect(10, H - 36, W - 20, 26);
  ctx.fillStyle = PAP;
  ctx.font = 'bold 11.5px "Courier New", monospace';
  const who = [
    '05-Dec 10000  CL-USER: FAHLMAN   RUN       GC: IDLE',
    '05-Dec 10000  ZMACS (Lisp)       COMPILE   GC: IDLE',
    '05-Dec 10000  SOAR/ACT-R         DECIDE    GC: L0 12%',
    '05-Dec 10000  PEEK / GC          SCAVENGE  [######..]',
  ][pane % 4];
  ctx.fillText(who, 16, H - 19);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeIBM029CardTexture(cardIdx = 0) {
  const W = 640, H = 280;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Classic IBM 5081 80-column cream manila Hollerith card stock
  ctx.fillStyle = '#ebdcB4';
  ctx.fillRect(0, 0, W, H);

  // Upper-left diagonal corner cut (dark backing shadow)
  ctx.fillStyle = '#1b1d22';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(34, 0); ctx.lineTo(0, 34);
  ctx.closePath();
  ctx.fill();

  const specs = [
    {
      stripe: '#b62d26',
      dept: 'CARNEGIE MELLON COMPUTATION CENTER · IBM 360/67 TSS',
      code: '//BAKER219 JOB (CMU,SCS),\'SIMON.H\',CLASS=A,MSGLEVEL=(1,1)      00010',
    },
    {
      stripe: '#c48320',
      dept: 'RAND / CARNEGIE TECH · INFORMATION PROCESSING LANGUAGE V (IPL-V)',
      code: 'J100  9-1   10H0      J4    9-2   J30   0     IPL-V SUBGOAL    00020',
    },
    {
      stripe: '#265c96',
      dept: 'PORTER HALL NUMERICAL ANALYSIS · FORTRAN IV (G1 COMPILER)',
      code: '      CALL ZETA0(0.5D0, 14.13472514D0, LOCK, IERR)             BP219',
    },
    {
      stripe: '#237848',
      dept: 'ALAN J. PERLIS · CARNEGIE TECH COMPUTATION CENTER ARCHIVE',
      code: 'C     EPIGRAM 1: ONE MAN\'S CONSTANT IS ANOTHER MAN\'S VARIABLE. 00040',
    },
  ];
  const sp = specs[cardIdx % specs.length];

  // Colored top edge stripe (classic JCL / source deck color band)
  ctx.fillStyle = sp.stripe;
  ctx.fillRect(34, 4, W - 40, 14);

  // Top IBM 029 wire-matrix interpreter print line along top edge!
  ctx.fillStyle = '#1e2229';
  ctx.font = 'bold 11.5px "Courier New", monospace';
  const padded = sp.code.padEnd(80, ' ');
  for (let col = 0; col < 68; col++) {
    const ch = padded[col];
    if (ch !== ' ') {
      ctx.fillText(ch, 26 + col * 8.8, 32);
    }
  }

  // Fine brown/sepia IBM 5081 row numbers (0..9) & column ruler
  ctx.fillStyle = 'rgba(92, 66, 30, 0.72)';
  ctx.font = '8.5px "Courier New", monospace';
  for (let col = 1; col <= 68; col += 5) {
    ctx.fillText(String(col), 24 + (col - 1) * 8.8, 66);
  }
  ctx.font = 'bold 8.5px "Helvetica Neue", sans-serif';
  ctx.fillText(sp.dept, 180, H - 8);
  ctx.fillText('IBM 5081', 24, H - 8);

  // 12 punch rows: 12 (y=42), 11 (y=57), 0 (y=74), 1..9 (y=92..236)
  const rowY = [42, 57, 74, 92, 110, 128, 146, 164, 182, 200, 218, 236];
  for (let r = 2; r < 12; r++) {
    const digit = String(r - 2);
    ctx.fillStyle = 'rgba(92, 66, 30, 0.52)';
    ctx.font = '9px "Courier New", monospace';
    for (let c0 = 0; c0 < 68; c0 += 2) {
      ctx.fillText(digit, 26 + c0 * 8.8, rowY[r] + 8);
    }
  }

  // Authentic EBCDIC rectangular punch holes for every non-blank character!
  const ebcdicPunches = (ch) => {
    const u = ch.toUpperCase();
    if (u === ' ') return [];
    if (u >= 'A' && u <= 'I') return [0, 2 + (u.charCodeAt(0) - 64)]; // Zone 12 + 1..9
    if (u >= 'J' && u <= 'R') return [1, 2 + (u.charCodeAt(0) - 73)]; // Zone 11 + 1..9
    if (u >= 'S' && u <= 'Z') return [2, 3 + (u.charCodeAt(0) - 82)]; // Zone 0  + 2..9
    if (u >= '0' && u <= '9') return [2 + (u.charCodeAt(0) - 48)];    // Digit 0..9
    if (u === '/') return [2, 3];
    if (u === '.') return [0, 5, 10];
    if (u === '(') return [0, 7, 10];
    if (u === ')') return [1, 7, 10];
    if (u === ',') return [2, 5, 10];
    if (u === '\'') return [7, 10];
    if (u === '=') return [8, 10];
    if (u === '-') return [1];
    if (u === ':') return [4, 10];
    return [1, 4, 10];
  };

  ctx.fillStyle = '#14161a';
  for (let col = 0; col < 68; col++) {
    const holes = ebcdicPunches(padded[col]);
    const x = 25 + col * 8.8;
    for (const hr of holes) {
      ctx.fillRect(x, rowY[hr], 5.2, 11.5);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePaperTapeStripTexture(tapeIdx = 0) {
  const W = 512, H = 96;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  const palettes = [
    { bg: '#e4b842', edge: '#b5881e', hole: '#15171c', ink: '#4a3206', label: 'DEC-11-L2B RIM LOADER  ' },
    { bg: '#eb7b88', edge: '#b84b58', hole: '#15171c', ink: '#4c1018', label: 'CMU G-20 ALGOL-60 PASS1 ' },
    { bg: '#6eb5e8', edge: '#3b7fb2', hole: '#15171c', ink: '#0d2e4a', label: 'LOGIC THEORIST *2.08    ' },
    { bg: '#20242b', edge: '#464d58', hole: '#d8f4ff', ink: '#9ee8ff', label: 'SUITE-219 ZETA EPHEMERIS' },
  ];
  const pal = palettes[tapeIdx % palettes.length];

  // Oiled 1-inch punched paper / Mylar strip with subtle edge bevel
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = pal.edge;
  ctx.fillRect(0, 0, W, 3);
  ctx.fillRect(0, H - 3, W, 3);

  // Printed leader legend along margin
  ctx.fillStyle = pal.ink;
  ctx.font = 'bold 9px "Courier New", monospace';
  ctx.fillText(pal.label, 8, 12);

  // 8 data channels (0..2 above sprocket row, 3..7 below sprocket row) + smaller sprocket feed track!
  const trackY = [17, 26, 35, 53, 62, 71, 80, 88];
  const sprocketY = 44;
  const msg = pal.label + 'BAKER-PORTER 10000AD ';

  ctx.fillStyle = pal.hole;
  for (let col = 0; col < 64; col++) {
    const cx = 4 + col * 8;
    // Continuous small precision sprocket feed hole
    ctx.beginPath();
    ctx.arc(cx, sprocketY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Real 7-bit ASCII + even parity bit 7 punched across the 8 tracks!
    const code = msg.charCodeAt(col % msg.length) & 0x7f;
    let pop = 0;
    for (let b = 0; b < 7; b++) {
      if ((code >> b) & 1) {
        pop++;
        ctx.beginPath();
        ctx.arc(cx, trackY[b], 2.9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if ((pop & 1) === 1) {
      ctx.beginPath();
      ctx.arc(cx, trackY[7], 2.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function makeCurtaBarrelTexture() {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Curta Type II grey-black crinkled anodized aluminum body
  ctx.fillStyle = '#25292c';
  ctx.fillRect(0, 0, W, H);
  // Upper & lower knurled grip bands
  ctx.fillStyle = '#141618';
  ctx.fillRect(0, 0, W, 28);
  ctx.fillRect(0, H - 42, W, 42);
  ctx.strokeStyle = '#3d4348';
  ctx.lineWidth = 1.5;
  for (let kx = 0; kx < W; kx += 6) {
    ctx.beginPath();
    ctx.moveTo(kx, H - 40); ctx.lineTo(kx, H - 4);
    ctx.stroke();
  }

  // 11 vertical setting-slider tracks across front 240° arc + engraved white 0..9 scales!
  ctx.font = 'bold 10px "Courier New", monospace';
  for (let s = 0; s < 11; s++) {
    const sx = 34 + s * 29;
    // Vertical milled slot
    ctx.fillStyle = '#090a0c';
    ctx.fillRect(sx, 36, 7, 162);
    ctx.strokeStyle = '#6d747b';
    ctx.strokeRect(sx, 36, 7, 162);
    // Engraved 0..9 scale ticks next to slot
    ctx.fillStyle = '#e8ecf0';
    for (let d = 0; d <= 9; d += 2) {
      const dy = 48 + d * 15.5;
      ctx.fillText(String(d), sx + 10, dy);
    }
  }

  // Rear Contina AG Mauren Liechtenstein nameplate
  ctx.fillStyle = '#d8dde2';
  ctx.font = 'bold 11px "Helvetica Neue", sans-serif';
  ctx.fillText('CURTA  TYPE II', 376, 98);
  ctx.font = '9.5px "Helvetica Neue", sans-serif';
  ctx.fillText('CONTINA AG MAUREN', 366, 118);
  ctx.fillText('LIECHTENSTEIN · Nr. 541219', 356, 136);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCurtaCarriageTexture(opIdx = 0) {
  const W = 512, H = 96;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Top stepped carriage collar: black 15-digit Result sector + white 8-digit Counter sector!
  ctx.fillStyle = '#181a1d';
  ctx.fillRect(0, 0, W, H);
  // White anodized 8-digit Revolution Counter sector
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(332, 8, 168, 52);

  const regs = [
    { res: '000000296829225', cnt: '00000021' }, // 14,134,725 × 21
    { res: '000000000000113', cnt: '03141593' }, // 355 ÷ 113 => pi = 3.141593
    { res: '000000000000000', cnt: '14142136' }, // sqrt(2) odd-number method => 1.4142136
    { res: '000000000000000', cnt: '00000000' }, // Cleared!
  ][opIdx % 4];

  // 15 Result Register windows
  ctx.font = 'bold 15px "Courier New", monospace';
  for (let i = 0; i < 15; i++) {
    const wx = 12 + i * 21;
    ctx.fillStyle = '#0b0c0e';
    ctx.fillRect(wx, 16, 16, 28);
    ctx.strokeStyle = '#7e858d';
    ctx.strokeRect(wx, 16, 16, 28);
    ctx.fillStyle = '#f6f8fa';
    ctx.fillText(regs.res[i], wx + 3, 36);
  }
  // 8 Revolution Counter windows
  for (let j = 0; j < 8; j++) {
    const wx = 338 + j * 20;
    ctx.fillStyle = '#141619';
    ctx.fillRect(wx, 16, 15, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(regs.cnt[j], wx + 3, 36);
  }

  // Sliding silver/brass decimal-point pips along lower carriage bezel
  ctx.fillStyle = '#e8c468';
  for (const dx of [136, 262, 376]) {
    ctx.beginPath(); ctx.arc(dx, 56, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // Decade position numbers 1..8 along bottom skirt
  ctx.fillStyle = '#cfd5dc';
  ctx.font = 'bold 11px "Courier New", monospace';
  for (let k = 1; k <= 8; k++) {
    ctx.fillText(String(k), 28 + k * 54, 82);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSlideRuleScaleTexture() {
  const W = 512, H = 96;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Ivory-white celluloid over seasoned mahogany (K&E 4081-3 Log-Log Duplex Decitrig)
  ctx.fillStyle = '#f5eed8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#eadec0';
  ctx.fillRect(0, 30, W, 36);
  ctx.strokeStyle = '#5c4a2c';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 30); ctx.lineTo(W, 30);
  ctx.moveTo(0, 66); ctx.lineTo(W, 66);
  ctx.stroke();

  // Scale labels (LL2, A [ B, CI, C ] D, LL3)
  ctx.fillStyle = '#1b1e24';
  ctx.font = 'bold 9px "Times New Roman", serif';
  ['LL2', 'A', 'B', 'C', 'D', 'LL3'].forEach((sc, idx) => {
    const sy = [12, 26, 41, 62, 78, 92][idx];
    ctx.fillText(sc, 8, sy);
  });
  ctx.fillStyle = '#a8221c';
  ctx.font = 'bold 8px sans-serif';
  ctx.fillText('K&E 4081-3 LOG-LOG DUPLEX DECITRIG', 326, 11);

  // Authentic logarithmic C / D / A scale graduations!
  ctx.strokeStyle = '#1b1e24';
  ctx.fillStyle = '#1b1e24';
  ctx.font = 'bold 9px "Times New Roman", serif';
  for (let n = 10; n <= 100; n++) {
    const logPos = Math.log10(n / 10); // 0..1
    const x = 34 + logPos * 456;
    const isMajor = n % 10 === 0;
    const isMid = n % 5 === 0;
    const tickH = isMajor ? 10 : isMid ? 7 : 4;
    ctx.beginPath();
    // C scale (bottom of slide) & D scale (top of lower stator)
    ctx.moveTo(x, 66); ctx.lineTo(x, 66 - tickH);
    ctx.moveTo(x, 66); ctx.lineTo(x, 66 + tickH);
    // B / A two-decade scales along upper seam
    const xHalf = 34 + logPos * 228;
    ctx.moveTo(xHalf, 30); ctx.lineTo(xHalf, 30 - tickH * 0.7);
    ctx.moveTo(xHalf + 228, 30); ctx.lineTo(xHalf + 228, 30 + tickH * 0.7);
    ctx.stroke();
    if (isMajor && n < 100) {
      ctx.fillText(String(n / 10), x - 2, 54);
      ctx.fillText(String(n / 10), x - 2, 85);
    }
  }
  // Crimson pi (3.1416) & e (2.718) gauge marks
  ctx.fillStyle = '#b42018';
  const piX = 34 + Math.log10(Math.PI) * 456;
  ctx.fillText('π', piX - 3, 53);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHornbostelBlueprintTexture(variant = 0) {
  const W = 512, H = 360;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Variant 0: Classic Prussian-blue Hornbostel cyanotype; Variant 1: Cream/sepia diazo blueline retrofit sheet
  const isDiazo = variant === 1;
  ctx.fillStyle = isDiazo ? '#efe8d5' : '#103862';
  ctx.fillRect(0, 0, W, H);

  // Subtle paper/linen fiber & fold creases
  ctx.strokeStyle = isDiazo ? 'rgba(42, 74, 128, 0.10)' : 'rgba(220, 238, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let gx = 24; gx < W - 24; gx += 24) {
    ctx.beginPath(); ctx.moveTo(gx, 18); ctx.lineTo(gx, H - 18); ctx.stroke();
  }
  for (let gy = 24; gy < H - 24; gy += 24) {
    ctx.beginPath(); ctx.moveTo(18, gy); ctx.lineTo(W - 18, gy); ctx.stroke();
  }

  const ink = isDiazo ? '#234782' : '#e6f2ff';
  const dimInk = isDiazo ? 'rgba(35, 71, 130, 0.65)' : 'rgba(230, 242, 255, 0.68)';
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.lineWidth = 1.0;
  ctx.strokeRect(21, 21, W - 42, H - 42);

  if (!isDiazo) {
    // Longitudinal Elevation & Guastavino Rotunda Cross-Section (Hornbostel 1914)
    // Sloped corridor datum line
    ctx.strokeStyle = dimInk;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(42, 248);
    ctx.lineTo(340, 224);
    ctx.stroke();
    ctx.setLineDash([]);

    // Beaux-Arts arched colonnade bays on left + domed Guastavino rotunda on right
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(44, 118, 290, 134);
    for (let b = 0; b < 5; b++) {
      const bx = 58 + b * 42;
      ctx.strokeRect(bx, 146, 26, 82);
      ctx.beginPath();
      ctx.arc(bx + 13, 146, 13, Math.PI, 0);
      ctx.stroke();
    }
    // Rotunda timbrel vault dome + lantern cupola
    ctx.beginPath();
    ctx.arc(286, 152, 44, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(286, 152, 38, Math.PI, 0);
    ctx.stroke();
    ctx.strokeRect(274, 92, 24, 16);
    // Dimension ticks
    ctx.lineWidth = 1.0;
    ctx.strokeStyle = dimInk;
    ctx.beginPath();
    ctx.moveTo(44, 272); ctx.lineTo(334, 272);
    for (const tx of [44, 140, 238, 334]) {
      ctx.moveTo(tx, 266); ctx.lineTo(tx, 278);
    }
    ctx.stroke();
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText('CORRIDOR GRADE +1.80M EAST TO WEST', 62, 290);
    ctx.fillText('GUASTAVINO TIMBREL VAULT · SECT. A-A', 46, 44);
  } else {
    // Diazo blueline plan of Suite 219 octagonal rotunda & corridor spine
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(44, 56, 292, 210);
    ctx.strokeRect(44, 144, 292, 34);
    // Concentric containment rings in Suite 219
    for (const r of [18, 34, 52]) {
      ctx.beginPath();
      ctx.arc(132, 112, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let a = 0; a < 8; a++) {
      const th = (a * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(132 + Math.cos(th) * 18, 112 + Math.sin(th) * 18);
      ctx.lineTo(132 + Math.cos(th) * 56, 112 + Math.sin(th) * 56);
      ctx.stroke();
    }
    // Office bays along corridor
    for (let k = 0; k < 4; k++) {
      ctx.strokeRect(198 + k * 32, 64, 32, 80);
      ctx.strokeRect(56 + k * 64, 178, 64, 80);
    }
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText('SUITE 219 HARMONIC CONTAINMENT · REV. IV', 48, 44);
  }

  // Architectural Title Block in bottom-right corner
  const tbX = 352, tbY = 238, tbW = 136, tbH = 98;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = ink;
  ctx.strokeRect(tbX, tbY, tbW, tbH);
  ctx.beginPath();
  ctx.moveTo(tbX, tbY + 28); ctx.lineTo(tbX + tbW, tbY + 28);
  ctx.moveTo(tbX, tbY + 56); ctx.lineTo(tbX + tbW, tbY + 56);
  ctx.moveTo(tbX, tbY + 78); ctx.lineTo(tbX + tbW, tbY + 78);
  ctx.moveTo(tbX + 74, tbY + 78); ctx.lineTo(tbX + 74, tbY + tbH);
  ctx.stroke();
  ctx.font = 'bold 9px "Courier New", monospace';
  ctx.fillText('BAKER–PORTER HALL', tbX + 8, tbY + 18);
  ctx.font = '8px "Courier New", monospace';
  ctx.fillText('H. HORNBOSTEL, ARCH.', tbX + 8, tbY + 45);
  ctx.fillText(isDiazo ? 'DWG NO. BP-219-R4' : 'DWG NO. CTS-1914-06', tbX + 8, tbY + 70);
  ctx.fillText('SCALE 1/8"', tbX + 6, tbY + 91);
  ctx.fillText(isDiazo ? 'SH. 9/12' : 'SH. 6/12', tbX + 80, tbY + 91);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeAgentLatticeTexture(regime = 0) {
  const W = 512, H = 360;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#091017';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#264458';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, W - 20, H - 20);

  ctx.fillStyle = '#8ce8ff';
  ctx.font = 'bold 13px "Courier New", monospace';
  if (regime === 0) {
    ctx.fillText('ECHO / SPATIAL PRISONER’S DILEMMA · GEN 4,218', 22, 34);
    // 18x11 cellular automaton lattice showing cooperative tribes vs defectors
    const cols = 18, rows = 11, cw = 18, ch = 18, ox = 24, oy = 52;
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        const d1 = Math.hypot(col - 5.2, r - 4.8);
        const d2 = Math.hypot(col - 13.0, r - 6.2);
        let color = '#13202b';
        if (d1 < 3.4 || d2 < 3.1) color = '#4be3ff'; // conditional cooperator cluster
        else if (Math.abs(d1 - 3.9) < 0.75 || Math.abs(d2 - 3.6) < 0.75) color = '#f6b94d'; // boundary tit-for-tat
        else if ((col * 7 + r * 13) % 11 === 0) color = '#e05646'; // isolated defector
        ctx.fillStyle = color;
        ctx.fillRect(ox + col * (cw + 3), oy + r * (ch + 3), cw, ch);
      }
    }
    // Right-hand panel: Rule table & cooperation timeseries
    ctx.strokeStyle = '#3c667e';
    ctx.strokeRect(408, 52, 84, 228);
    ctx.fillStyle = '#bfefff';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText('AGENTS:256', 414, 72);
    ctx.fillText('RADIUS: 1', 414, 90);
    ctx.fillText('MUTATE:.002', 414, 108);
    ctx.fillStyle = '#f6b94d';
    ctx.fillText('TRIBES: 2', 414, 132);
    ctx.fillText('COOP: 74%', 414, 150);
    ctx.fillStyle = '#8ce8ff';
    ctx.fillText('DEST: SFI?', 414, 268);
  } else if (regime === 1) {
    ctx.fillText('EL FAROL BAR ATTENDANCE · N=100 ADAPTIVE AGENTS', 22, 34);
    ctx.strokeStyle = '#2d4d63';
    ctx.strokeRect(28, 54, 456, 214);
    // Dashed threshold at 60%
    const y60 = 54 + 214 * (1 - 0.60);
    ctx.strokeStyle = '#f5b349';
    ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(28, y60); ctx.lineTo(484, y60); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f5b349';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText('CROWD THRESHOLD = 60 (SANTA FE THURSDAY NIGHT)', 38, y60 - 7);
    // Attendance oscillating around 60 without central coordination
    const pts = [44, 78, 52, 66, 58, 63, 49, 71, 57, 62, 60, 55, 65, 59, 61, 56, 64, 60, 58, 62];
    ctx.strokeStyle = '#5ef2c2';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    pts.forEach((v, i) => {
      const px = 38 + (i / (pts.length - 1)) * 434;
      const py = 54 + 214 * (1 - v / 100);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    ctx.fillStyle = '#cfeef8';
    ctx.fillText('MEAN ATTENDANCE: 59.9 · ZERO EQUILIBRIUM ASSUMED', 28, 292);
  } else {
    ctx.fillText('SIMON NEAR-DECOMPOSABLE HIERARCHY & SUGARSCAPE', 22, 34);
    // Two Sugarscape resource peaks + foraging agents on left, block-diagonal matrix on right
    for (const [cx, cy] of [[118, 152], [218, 206]]) {
      for (let rad = 64; rad >= 14; rad -= 14) {
        ctx.strokeStyle = `rgba(246, 190, 84, ${(0.20 + (64 - rad) * 0.01).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
      }
    }
    const agents = [[108,144],[124,158],[115,135],[132,148],[212,198],[226,214],[205,212],[168,176],[182,186]];
    ctx.fillStyle = '#6cf4ff';
    for (const [ax, ay] of agents) {
      ctx.beginPath(); ctx.arc(ax, ay, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    // Near-decomposable Simon matrix on right
    const mx = 316, my = 66, ms = 180;
    ctx.strokeStyle = '#4e7a94';
    ctx.strokeRect(mx, my, ms, ms);
    for (let b = 0; b < 3; b++) {
      ctx.fillStyle = 'rgba(94, 232, 190, 0.28)';
      ctx.fillRect(mx + b * 60 + 4, my + b * 60 + 4, 52, 52);
      ctx.strokeStyle = '#6ef2c8';
      ctx.strokeRect(mx + b * 60 + 4, my + b * 60 + 4, 52, 52);
    }
    ctx.fillStyle = '#bfefff';
    ctx.font = '11px "Courier New", monospace';
    ctx.fillText('HERB SIMON (1962): SHORT-RUN SUBSYSTEMS', 28, 292);
  }

  ctx.fillStyle = '#89b4c9';
  ctx.font = '11px "Courier New", monospace';
  ctx.fillText('J. H. MILLER · BAKER 208D / SANTA FE INST. BENCH', 22, 334);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHydraulicChartTexture() {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Cream calibrated recording-drum graph paper
  ctx.fillStyle = '#f3ebd4';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(196, 120, 88, 0.28)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= W; gx += 16) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
  }
  for (let gy = 0; gy <= H; gy += 16) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(176, 86, 56, 0.48)';
  for (let gy = 32; gy < H; gy += 64) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  }

  // Three continuous periodic ink traces (seamless wrap at x=0 and x=W for spinning drum!)
  const traces = [
    { color: '#1b5f9e', width: 2.4, fn: (u) => 0.48 + 0.22 * Math.sin(u * Math.PI * 4) + 0.08 * Math.cos(u * Math.PI * 10) },
    { color: '#b8322c', width: 2.1, fn: (u) => 0.54 - 0.19 * Math.cos(u * Math.PI * 4 + 0.7) + 0.07 * Math.sin(u * Math.PI * 8) },
    { color: '#1e7a56', width: 1.9, fn: (u) => 0.42 + 0.14 * Math.sin(u * Math.PI * 6 - 0.4) },
  ];
  for (const tr of traces) {
    ctx.strokeStyle = tr.color;
    ctx.lineWidth = tr.width;
    ctx.beginPath();
    for (let px = 0; px <= W; px += 4) {
      const u = px / W;
      const py = H * (1 - tr.fn(u));
      if (px === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.fillStyle = '#3d2a1c';
  ctx.font = 'bold 12px "Courier New", monospace';
  ctx.fillText('MONIAC-IX · dH/dt = Q_in - k√H · GSIA / SDS 222D', 14, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHydraulicPlaqueTexture(title, subtitle) {
  const W = 512, H = 112;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1d1610';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#d4a64a';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, W - 12, H - 12);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5dfb0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(title, W * 0.5, 48, W - 32);
  ctx.fillStyle = '#c8b080';
  ctx.font = '17px "Courier New", monospace';
  ctx.fillText(subtitle, W * 0.5, 82, W - 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTachistoscopeStimulusTexture(trialIdx = 0) {
  const W = 320, H = 240;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Heavy ivory Gerbrands tachistoscope stimulus card stock
  ctx.fillStyle = '#f6f2e6';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#26282c';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, W - 12, H - 12);

  ctx.fillStyle = '#3a3f46';
  ctx.font = 'bold 9.5px "Courier New", monospace';
  const headers = [
    'BAKER 335G · CHASE & SIMON (1973) CHESS CHUNKING',
    'BAKER 335G · STERNBERG (1966) MEMORY SCAN s=5',
    'BAKER 335G · STROOP (1935) COLOR-WORD CONFLICT',
    'BAKER 335G · MENTAL ROTATION (Δθ = 120° · SAME)',
  ];
  ctx.fillText(headers[trialIdx % 4], 14, 23);

  if (trialIdx % 4 === 0) {
    // TRIAL 0: 8×8 Master Middlegame Chess Diagram (6 perceptual chunks)
    const bx = 84, by = 36, sq = 21;
    for (let r = 0; r < 8; r++) {
      for (let col = 0; col < 8; col++) {
        ctx.fillStyle = (r + col) % 2 === 0 ? '#f0e6ce' : '#8e6844';
        ctx.fillRect(bx + col * sq, by + r * sq, sq, sq);
      }
    }
    ctx.strokeStyle = '#1b1815';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, sq * 8, sq * 8);
    // Castled Kingside + Fianchetto + Queenside Pawn Chain chunks!
    const pieces = [
      [6, 7, 'k', '#111'], [5, 7, 'r', '#111'], [6, 6, 'b', '#111'], [5, 6, 'p', '#111'], [6, 5, 'p', '#111'], [7, 6, 'p', '#111'],
      [6, 0, 'K', '#fff'], [5, 0, 'R', '#fff'], [6, 1, 'P', '#fff'], [7, 1, 'P', '#fff'], [5, 2, 'N', '#fff'], [3, 3, 'Q', '#fff'],
      [2, 4, 'B', '#fff'], [3, 5, 'n', '#111'], [2, 5, 'q', '#111'],
    ];
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.textAlign = 'center';
    for (const [pc, pr, sym, col] of pieces) {
      const px = bx + pc * sq + sq * 0.5, py = by + (7 - pr) * sq + 15;
      ctx.fillStyle = col === '#fff' ? '#141414' : '#f8f4ea';
      ctx.beginPath(); ctx.arc(px, py - 4, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py - 4, 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col === '#fff' ? '#111' : '#fff';
      ctx.fillText(sym.toUpperCase(), px, py);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d2024';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText('5,000 ms EXPOSURE · 6 CHUNKS', 78, 224);
  } else if (trialIdx % 4 === 1) {
    // TRIAL 1: Saul Sternberg High-Speed Serial Exhaustive Scan (Set s=5 + Probe)
    ctx.strokeStyle = '#777';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(152, 62); ctx.lineTo(168, 62);
    ctx.moveTo(160, 54); ctx.lineTo(160, 70);
    ctx.stroke();

    ctx.fillStyle = '#14171c';
    ctx.font = 'bold 27px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('7 · 2 · 9 · 4 · 6', 160, 118, 288);
    ctx.strokeStyle = '#981e1e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(112, 142, 96, 52);
    ctx.fillStyle = '#981e1e';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('PROBE', 160, 159);
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillText('9 ?', 160, 186);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#222';
    ctx.font = 'bold 10px "Courier New", monospace';
    ctx.fillText('RT = 397 + 37.9(s) ms · [KEY 2 = YES]', 46, 222);
  } else if (trialIdx % 4 === 2) {
    // TRIAL 2: Stroop Incongruent Color-Word Interference Card!
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px "Helvetica Neue", sans-serif';
    ctx.fillStyle = '#cc221c'; // Word "BLUE" printed in vivid RED ink!
    ctx.fillText('BLUE', 160, 106);
    ctx.font = 'bold 36px "Helvetica Neue", sans-serif';
    ctx.fillStyle = '#1c6ab8'; // Word "AMBER" printed in vivid BLUE ink!
    ctx.fillText('AMBER', 160, 164);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1d2024';
    ctx.font = 'bold 10.5px "Courier New", monospace';
    ctx.fillText('NAME INK HUE (IGNORE WORD) · +188 ms', 40, 220);
  } else {
    // TRIAL 3: Shepard-Metzler / Just & Carpenter 3D Isometric Block Rotation Pair
    const drawBlockArm = (ox, oy, rot) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      const cubes = [[-18, -36], [-18, -18], [-18, 0], [-18, 18], [0, 18], [18, 18]];
      for (const [cx, cy] of cubes) {
        ctx.fillStyle = '#d4dbe4';
        ctx.fillRect(cx, cy, 18, 18);
        ctx.strokeStyle = '#161a20';
        ctx.lineWidth = 1.8;
        ctx.strokeRect(cx, cy, 18, 18);
        ctx.fillStyle = '#8d98a6';
        ctx.beginPath();
        ctx.moveTo(cx + 18, cy); ctx.lineTo(cx + 24, cy - 6);
        ctx.lineTo(cx + 24, cy + 12); ctx.lineTo(cx + 18, cy + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };
    drawBlockArm(92, 124, -0.18);
    drawBlockArm(228, 124, 1.91); // rotated +120 degrees!
    ctx.strokeStyle = '#888';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(160, 40); ctx.lineTo(160, 200); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#1d2024';
    ctx.font = 'bold 10.5px "Courier New", monospace';
    ctx.fillText('ANGULAR DISPARITY 120° · [SAME = CYAN]', 38, 222);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNixieChronoscopeTexture(trialIdx = 0) {
  const W = 384, H = 144;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Dark ruby-amber Burroughs Nixie filter window
  ctx.fillStyle = '#160804';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#8c6e46';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  const readouts = [
    { digits: '01940', tag: 'LATENCY (ms) · CHESS CHUNK' },
    { digits: '00384', tag: 'LATENCY (ms) · SCAN HIT [9]' },
    { digits: '00612', tag: 'LATENCY (ms) · STROOP HUE' },
    { digits: '02480', tag: 'LATENCY (ms) · 3D ROT 120°' },
    { digits: '88888', tag: 'GATE OPEN · COUNTING 1 kHz' },
  ][trialIdx % 5];

  ctx.fillStyle = '#e8b878';
  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.fillText('GERBRANDS MILLISECOND CHRONOSCOPE', 18, 24);
  ctx.fillText(readouts.tag, 18, H - 12);

  // 5 Glowing Burroughs B-5853 Orange-Neon Nixie Tubes with wire anode mesh!
  for (let i = 0; i < 5; i++) {
    const tx = 22 + i * 68;
    ctx.fillStyle = '#0c0402';
    ctx.beginPath();
    ctx.arc(tx + 26, 62, 24, Math.PI, 0);
    ctx.lineTo(tx + 50, 110);
    ctx.lineTo(tx + 2, 110);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 160, 90, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Unlit Burroughs honeycomb wire anode mesh + blazing neon orange active cathode!
    ctx.strokeStyle = 'rgba(140, 58, 24, 0.24)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    for (let gy = 56; gy <= 104; gy += 8) {
      ctx.moveTo(tx + 8, gy);
      ctx.lineTo(tx + 44, gy);
    }
    for (let gx = 12; gx <= 40; gx += 7) {
      ctx.moveTo(tx + gx, 50);
      ctx.lineTo(tx + gx, 106);
    }
    ctx.stroke();

    ctx.font = 'bold 42px "Courier New", monospace';
    ctx.save();
    ctx.shadowColor = '#ff6a18';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffb85c';
    ctx.fillText(readouts.digits[i], tx + 13, 98);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWheatstoneTopTexture() {
  const W = 512, H = 320;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Vulcanized matte-black ebonite top plate with white-filled engraving
  ctx.fillStyle = '#16171a';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#d8d2c0';
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, W - 16, H - 16);

  ctx.fillStyle = '#ede6d2';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LEEDS & NORTHRUP CO. · PHILADELPHIA · TYPE S TEST SET No. 5300', W * 0.5, 30, W - 36);

  // 5 Decade Dial Arcs: Ratio Multiplier + ×1000, ×100, ×10, ×1 OHMS!
  const dials = [
    [82, 128, 'MULTIPLY BY'],
    [186, 114, '1000 Ω'],
    [282, 114, '100 Ω'],
    [378, 114, '10 Ω'],
    [456, 178, '1 Ω'],
  ];
  for (const [dx, dy, lbl] of dials) {
    ctx.fillStyle = '#ede6d2';
    ctx.font = 'bold 10.5px "Courier New", monospace';
    ctx.fillText(lbl, dx, dy - 42);
    for (let st = 0; st < 10; st++) {
      const a = -Math.PI * 0.78 + (st / 9) * Math.PI * 1.56;
      const sx = dx + Math.sin(a) * 30;
      const sy = dy - Math.cos(a) * 30;
      ctx.fillStyle = '#d4a64a';
      ctx.beginPath(); ctx.arc(sx, sy, 4.2, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Engraved Wheatstone diamond circuit diagram at lower-left
  ctx.strokeStyle = '#d8d2c0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(156, 226); ctx.lineTo(206, 200); ctx.lineTo(256, 226); ctx.lineTo(206, 252); ctx.closePath();
  ctx.moveTo(206, 200); ctx.lineTo(206, 252);
  ctx.stroke();
  ctx.fillStyle = '#ede6d2';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.fillText('BA', 62, 286);
  ctx.fillText('GA', 124, 286);
  ctx.fillText('X1 — UNKNOWN Rx — X2', 330, 286);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGalvanometerScaleTexture() {
  const W = 512, H = 96;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Warm backlit ground-glass / celluloid zero-center millimeter scale (50 - 0 - 50)
  ctx.fillStyle = '#f4ecd4';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#4a3618';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, W - 6, H - 6);

  const cx = W * 0.5;
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  for (let mm = -50; mm <= 50; mm += 2) {
    const x = cx + (mm / 50) * 224;
    const isTen = mm % 10 === 0;
    const isFive = mm % 5 === 0;
    const h = isTen ? 26 : isFive ? 18 : 11;
    ctx.strokeStyle = mm === 0 ? '#b42018' : (mm < 0 ? '#8c241c' : '#1b2430');
    ctx.lineWidth = isTen ? 2.0 : 1.1;
    ctx.beginPath();
    ctx.moveTo(x, H - 12);
    ctx.lineTo(x, H - 12 - h);
    ctx.stroke();
    if (isTen) {
      ctx.fillStyle = mm === 0 ? '#b42018' : '#1b2028';
      ctx.fillText(String(Math.abs(mm)), x, 34);
    }
  }
  ctx.fillStyle = '#5c4422';
  ctx.font = 'bold 9.5px Georgia, serif';
  ctx.fillText('D’ARSONVAL SUSPENDED-MIRROR GALVANOMETER · MICROAMPERES NULL', cx, 16);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVacuumGaugeTexture() {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6efd8';
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#3a2a12';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.stroke();

  // Crimson high-vacuum sector arc
  ctx.strokeStyle = '#b4221a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(128, 128, 92, Math.PI * 0.75, Math.PI * 1.28); ctx.stroke();

  const marks = ['1e-4', '50mT', '0.8T', '10T', '100', '760'];
  ctx.fillStyle = '#1b1d22';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  marks.forEach((lbl, idx) => {
    const a = -Math.PI * 0.75 + (idx / (marks.length - 1)) * Math.PI * 1.5;
    const tx = 128 + Math.sin(a) * 76, ty = 128 - Math.cos(a) * 76;
    ctx.fillText(lbl, tx, ty);
    ctx.strokeStyle = '#1b1d22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(128 + Math.sin(a) * 95, 128 - Math.cos(a) * 95);
    ctx.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108);
    ctx.stroke();
  });
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('TORR / mmHg', 128, 156, 72);
  ctx.fillText('WELCH VACUUM', 128, 170, 72);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSpectrophotometerScaleTexture(assayIdx = 0) {
  const W = 512, H = 224;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');

  // Ivory Spectronic 20 / Beckman DU mirrored meter face
  ctx.fillStyle = '#f6f2e4';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#262b32';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, W - 8, H - 8);

  const assays = [
    { wl: '410 nm', tag: 'SORET BAND · CYTOCHROME c', color: '#8a2be2', peakX: 0.24 },
    { wl: '663 nm', tag: 'CHLOROPHYLL a Qy PEAK', color: '#dc2626', peakX: 0.78 },
    { wl: '260 nm', tag: 'DNA / RNA 260/280 RATIO', color: '#0ea5e9', peakX: 0.14 },
    { wl: '589 nm', tag: '100% T BLANK CALIBRATION', color: '#eab308', peakX: 0.58 },
  ][assayIdx % 4];

  // Upper % Transmittance (0..100 black) & Lower Absorbance (inf..0 crimson) arc scales!
  const cx = 186, cy = 208;
  // Anti-parallax silver mirror arc band
  ctx.strokeStyle = '#b8c4d0';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 134, -Math.PI * 0.78, -Math.PI * 0.22);
  ctx.stroke();

  ctx.font = 'bold 11px "Courier New", monospace';
  ctx.textAlign = 'center';
  for (let tPct = 0; tPct <= 100; tPct += 10) {
    const a = -Math.PI * 0.78 + (tPct / 100) * Math.PI * 0.56;
    const x1 = cx + Math.cos(a) * 142, y1 = cy + Math.sin(a) * 142;
    const x2 = cx + Math.cos(a) * 156, y2 = cy + Math.sin(a) * 156;
    ctx.strokeStyle = '#181c22';
    ctx.lineWidth = tPct % 20 === 0 ? 2 : 1.2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    if (tPct % 20 === 0) {
      ctx.fillStyle = '#181c22';
      ctx.fillText(String(tPct), cx + Math.cos(a) * 170, cy + Math.sin(a) * 170);
    }
  }
  ctx.fillStyle = '#181c22';
  ctx.fillText('% TRANSMITTANCE', cx, 22);
  ctx.fillStyle = '#b42018';
  ctx.fillText('OPTICAL DENSITY (ABSORBANCE)', cx, 108);

  // Right-side Illuminated Wavelength Drum & Spectral Absorption Curve Window!
  ctx.fillStyle = '#10161d';
  ctx.fillRect(356, 16, 140, 192);
  ctx.strokeStyle = '#6c7682';
  ctx.lineWidth = 2;
  ctx.strokeRect(356, 16, 140, 192);

  ctx.fillStyle = assays.color;
  ctx.fillRect(366, 26, 120, 32);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 19px "Courier New", monospace';
  ctx.fillText(assays.wl, 426, 49);

  // Spectral scan curve inside dark CRT/chart window
  ctx.strokeStyle = '#66f7ff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 0; x <= 116; x += 2) {
    const u = x / 116;
    const d1 = (u - assays.peakX) / 0.13;
    const d2 = (u - (assays.peakX + 0.28)) / 0.18;
    const abs = assayIdx === 3 ? 0.06 : (Math.exp(-d1 * d1) * 0.85 + Math.exp(-d2 * d2) * 0.32);
    const py = 168 - abs * 84;
    if (x === 0) ctx.moveTo(368 + x, py); else ctx.lineTo(368 + x, py);
  }
  ctx.stroke();

  ctx.fillStyle = '#d8e6f2';
  ctx.font = 'bold 9.5px "Courier New", monospace';
  ctx.fillText(assays.tag.slice(0, 18), 426, 194);
  ctx.textAlign = 'left';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeTapeReelHubTexture(idx = 0) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const cx = 128, cy = 128;

  const themes = [
    { flange: '#cfc9ba', ring: '#e8b422', title: 'IPL-V CHESS', sub: 'CMU-10A · 1600 BPI' },
    { flange: '#345a7c', ring: '#d8342a', title: 'SPICE LISP', sub: 'FAHLMAN · 6250 BPI' },
    { flange: '#8e2824', ring: '#34c868', title: 'C.mmp HYDRA', sub: '16xPDP-11 DUMP' },
    { flange: '#424852', ring: '#42b8f5', title: 'W3VC SATURN', sub: 'ORBITAL TELEMETRY' },
  ][idx % 4];

  // Dark ferric-oxide wound magnetic tape pack underneath
  ctx.fillStyle = '#1b1410';
  ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = '#36261d';
  ctx.lineWidth = 2;
  for (let r = 46; r <= 116; r += 8) {
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  }

  // Brushed aluminum / colored acrylic 3-window 10.5" reel flange!
  ctx.fillStyle = themes.flange;
  ctx.beginPath(); ctx.arc(cx, cy, 122, 0, Math.PI * 2); ctx.fill();

  // Cut 3 radial trapezoidal inspection windows revealing the dark oxide tape pack!
  ctx.fillStyle = '#1d1511';
  for (let w = 0; w < 3; w++) {
    const a0 = (w / 3) * Math.PI * 2 - 0.34;
    const a1 = a0 + 0.68;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, a0, a1);
    ctx.arc(cx, cy, 56, a1, a0, true);
    ctx.closePath();
    ctx.fill();
  }

  // Center NAB/IBM hub + bright plastic WRITE-ENABLE ring + paper archive sticker!
  ctx.strokeStyle = themes.ring;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.stroke();

  ctx.fillStyle = '#f6f0dc';
  ctx.fillRect(cx - 42, cy - 38, 84, 24);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cx - 42, cy - 38, 84, 24);
  ctx.fillStyle = '#14161a';
  ctx.font = 'bold 9.5px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(themes.title, cx, cy - 27);
  ctx.font = '8px "Courier New", monospace';
  ctx.fillText(themes.sub, cx, cy - 17);

  ctx.fillStyle = '#111317';
  ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left';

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
    this.placedPortraits = new Set();
    this._resetHooks = [];

    // Vintage plastic & instrument housing materials
    this.beigePlastic = new THREE.MeshStandardMaterial({ color: '#d8cfb8', roughness: 0.58, metalness: 0.06 });
    this.platinumPlastic = new THREE.MeshStandardMaterial({ color: '#cfcbb8', roughness: 0.52, metalness: 0.08 });
    this.charcoalKey = new THREE.MeshStandardMaterial({ color: '#26272b', roughness: 0.65, metalness: 0.12 });
    this.acornRedKey = new THREE.MeshStandardMaterial({ color: '#c82b24', roughness: 0.45, metalness: 0.08 });
    this.tekBlue = new THREE.MeshStandardMaterial({ color: '#2c4d63', roughness: 0.44, metalness: 0.48 });
    this.hollingerTan = new THREE.MeshStandardMaterial({ color: '#c4b08b', roughness: 0.86, metalness: 0.02 });
    this.hollingerGrey = new THREE.MeshStandardMaterial({ color: '#7d8280', roughness: 0.84, metalness: 0.04 });
    this.manilaMat = new THREE.MeshStandardMaterial({
      color: '#e3cf9e',
      roughness: 0.88,
      metalness: 0.01,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.crimsonSeal = new THREE.MeshStandardMaterial({ color: '#981e1e', roughness: 0.42, metalness: 0.12 });

    const poScreen = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    this.appleScreenMats = lazyArray(4, (m) => new THREE.MeshBasicMaterial({ map: makeAppleIIeScreenTexture(m), ...poScreen }));
    Object.defineProperty(this, 'appleScreenMat', { get: () => this.appleScreenMats[0] });
    this.macScreenMats = lazyArray(4, (m) => new THREE.MeshBasicMaterial({ map: makeMacClassicScreenTexture(m), ...poScreen }));
    Object.defineProperty(this, 'macScreenMat', { get: () => this.macScreenMats[0] });
    this.bbcScreenMats = lazyArray(4, (m) => new THREE.MeshBasicMaterial({ map: makeBBCMicroScreenTexture(m), ...poScreen }));
    Object.defineProperty(this, 'bbcScreenMat', { get: () => this.bbcScreenMats[0] });
    this.vt100ScreenMats = lazyArray(4, (p) => new THREE.MeshBasicMaterial({ map: makeVT100ScreenTexture(p), ...poScreen }));
    this.scopeMats = lazyArray(4, (m) => new THREE.MeshBasicMaterial({ map: makeOscilloscopeTexture(m), ...poScreen }));
    this.scopePanelMat = new THREE.MeshStandardMaterial({ map: makeScopeFrontPanelTexture(), roughness: 0.46, metalness: 0.24 });
    this.fringeMats = lazyArray(4, (s) => new THREE.MeshBasicMaterial({ map: makeInterferometerFringeTexture(s), side: THREE.DoubleSide, ...poScreen }));
    this.opticalBreadboardMat = new THREE.MeshStandardMaterial({ map: makeOpticalBreadboardTexture(), roughness: 0.44, metalness: 0.56 });
    this.tachiStimMats = lazyArray(4, (t) => new THREE.MeshStandardMaterial({ map: makeTachistoscopeStimulusTexture(t), roughness: 0.55, side: THREE.DoubleSide, ...poScreen }));
    this.tachiNixieMats = lazyArray(5, (t) => new THREE.MeshBasicMaterial({ map: makeNixieChronoscopeTexture(t), ...poScreen }));
    this.wheatstoneTopMat = new THREE.MeshStandardMaterial({ map: makeWheatstoneTopTexture(), roughness: 0.42, metalness: 0.16 });
    this.galvScaleMat = new THREE.MeshBasicMaterial({ map: makeGalvanometerScaleTexture(), ...poScreen });
    this.vacGaugeMat = new THREE.MeshBasicMaterial({ map: makeVacuumGaugeTexture(), ...poScreen });
    this.spectroScaleMats = lazyArray(4, (a) => new THREE.MeshBasicMaterial({ map: makeSpectrophotometerScaleTexture(a), ...poScreen }));
    this.tapeReelMats = lazyArray(4, (r) => new THREE.MeshStandardMaterial({ map: makeTapeReelHubTexture(r), roughness: 0.44, metalness: 0.28 }));
    this.diagramScreenMats = lazyArray(15, (v) => new THREE.MeshBasicMaterial({ map: makeDiagramScreenTexture(v), ...poScreen }));
    this.andrewScreenMats = lazyArray(4, (a) => new THREE.MeshBasicMaterial({ map: makeAndrewScreenTexture(a), ...poScreen }));
    this.tekVectorMats = lazyArray(4, (p) => new THREE.MeshBasicMaterial({ map: makeTek4014VectorTexture(p), ...poScreen }));
    this.petScreenMats = lazyArray(4, (p) => new THREE.MeshBasicMaterial({ map: makePET2001ScreenTexture(p), ...poScreen }));
    Object.defineProperty(this, 'petScreenMat', { get: () => this.petScreenMats[0] });
    this.chladniMats = lazyArray(5, (m) => new THREE.MeshStandardMaterial({ map: makeChladniSandTexture(m), roughness: 0.58, metalness: 0.24 }));
    this.nextScreenMats = lazyArray(4, (v) => new THREE.MeshBasicMaterial({ map: makeNeXTScreenTexture(v), ...poScreen }));
    this.cloudTrackMats = lazyArray(5, (b) => new THREE.MeshBasicMaterial({ map: makeCloudChamberTexture(b), ...poScreen }));
    this.lispScreenMats = lazyArray(4, (p) => new THREE.MeshBasicMaterial({ map: makeLispMachineScreenTexture(p), ...poScreen }));
    this.ibm029CardMats = lazyArray(4, (c) => new THREE.MeshStandardMaterial({ map: makeIBM029CardTexture(c), roughness: 0.78, metalness: 0.02 }));
    this.paperTapeTexs = lazyArray(4, (t) => makePaperTapeStripTexture(t));
    this.curtaBarrelMat = new THREE.MeshStandardMaterial({ map: makeCurtaBarrelTexture(), roughness: 0.46, metalness: 0.36 });
    this.curtaCarriageMats = lazyArray(4, (o) => new THREE.MeshStandardMaterial({ map: makeCurtaCarriageTexture(o), roughness: 0.38, metalness: 0.44 }));
    this.slideRuleMat = new THREE.MeshStandardMaterial({ map: makeSlideRuleScaleTexture(), roughness: 0.52, metalness: 0.04 });
    this.nextMagnesium = new THREE.MeshStandardMaterial({ color: '#17181b', roughness: 0.38, metalness: 0.42 });
    this.ibmBlueSteel = new THREE.MeshStandardMaterial({ color: '#38587a', roughness: 0.48, metalness: 0.34 });
    this.petWhiteSteel = new THREE.MeshStandardMaterial({ color: '#e6e4dc', roughness: 0.42, metalness: 0.22 });
    this.tekFlashMat = new THREE.MeshBasicMaterial({ color: '#9effc8' });
    this.oliveCabinet = new THREE.MeshStandardMaterial({ color: '#4d584c', roughness: 0.54, metalness: 0.36 });
    this.pdpPurple = new THREE.MeshStandardMaterial({ color: '#6f2958', roughness: 0.45, metalness: 0.25 });
    this.pdpOchre = new THREE.MeshStandardMaterial({ color: '#c88b2e', roughness: 0.45, metalness: 0.25 });
    this.pdpSilkMat = new THREE.MeshStandardMaterial({ map: makePDP11ConsoleSilkscreenTexture(), roughness: 0.42, metalness: 0.14 });
    this.glassSplitter = new THREE.MeshStandardMaterial({ color: '#9ee8ff', transparent: true, opacity: 0.46, roughness: 0.12, metalness: 0.2 });
    this.letterSheetMat = new THREE.MeshStandardMaterial({
      map: makeDroppedLetterSheetTexture(),
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.cyanotypeSheetMat = new THREE.MeshStandardMaterial({
      map: makeHornbostelBlueprintTexture(0),
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.diazoSheetMat = new THREE.MeshStandardMaterial({
      map: makeHornbostelBlueprintTexture(1),
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.abmLatticeMats = lazyArray(3, (r) => new THREE.MeshBasicMaterial({ map: makeAgentLatticeTexture(r), ...poScreen }));

    const loader = this.loader;
    const portraitMatCache = {};
    this.portraitMats = new Proxy(portraitMatCache, {
      get(target, prop) {
        if (typeof prop !== 'string' || prop in target) return target[prop];
        const info = HISTORICAL_PORTRAITS[prop];
        if (!info) return undefined;
        const tex = loader.load(info.artUrl);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = LOW_MEM_ANTIQ ? 2 : 4;
        const m = new THREE.MeshStandardMaterial({
          map: tex,
          roughness: 0.56,
          metalness: 0.04,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        target[prop] = m;
        return m;
      },
    });

    this.screenCache = new Map();
    this.archiveLabels = [
      ['H.A. SIMON PAPERS', 'BOX 42 · HEURISTICS'],
      ['COMPUTATION CENTER', 'IBM 650 LOGS 1958'],
      ['HORNBOSTEL PLANS', 'BAKER INCLINE 1914'],
      ['STATISTICS ARCHIVE', 'BAYESIAN SEMINARS'],
      ['ANDREW PROJECT', 'VICE FILE SYSTEM'],
      ['PSYCHOLOGY LABS', 'PROTOCOL TAPES'],
    ].map(([a, b]) => new THREE.MeshStandardMaterial({ map: makeArchiveLabelTexture(a, b), roughness: 0.85, ...poScreen }));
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
      screenMat = new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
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
    front.position.set(0, screenY, 0.028);
    g.add(front);

    if (style !== 'wall') {
      const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), screenMat);
      back.position.set(0, screenY, -0.028);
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
    if (entry && /Cosmotheoros/i.test(entry.work || '')) {
      this.attachCosmotheorosReserveSlip(g, x, y, z, yaw, 0.58, screenY - H * 0.5 - 0.14, 0.032, interactables);
    }
    group.add(g);
  }

  attachCosmotheorosReserveSlip(g, baseX, baseY, baseZ, yaw, lx, ly, lz, interactables) {
    const clipGrp = new THREE.Group();
    clipGrp.position.set(lx, ly, lz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.09, 0.016), this.mats.brass);
    arm.position.set(0, 0.075, -0.008);
    const cardBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.008), this.manilaMat);
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.020, 0.016), this.mats.brass);
    clamp.position.set(0, 0.068, 0.004);
    const cCanv = makeCanvas(320, 208);
    const cCtx = cCanv.getContext('2d');
    if (cCtx) {
      cCtx.fillStyle = '#fbf4df';
      cCtx.fillRect(0, 0, 320, 208);
      cCtx.strokeStyle = '#7c2d12';
      cCtx.lineWidth = 3;
      cCtx.strokeRect(8, 8, 304, 192);
      cCtx.fillStyle = '#7c2d12';
      cCtx.font = 'bold 13px "Courier New", monospace';
      cCtx.fillText('HUNT LIBRARY · COURSE RESERVE', 18, 34, 284);
      cCtx.fillStyle = '#1e293b';
      cCtx.font = 'bold 12px Georgia, serif';
      cCtx.fillText('COSMOTHEOROS · Borrower: J. H. Miller', 18, 66, 284);
      cCtx.font = '11.5px "Courier New", monospace';
      cCtx.fillText('Porter 208D · Faculty loan expires', 18, 94, 284);
      cCtx.fillText('on evacuation.', 18, 114, 284);
      cCtx.fillStyle = '#1d4ed8';
      cCtx.font = 'italic 12.5px Georgia, serif';
      cCtx.fillText('“How long may a student keep it?”', 18, 156, 284);
    }
    const cTex = new THREE.CanvasTexture(cCanv);
    cTex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(0.20, 0.125),
      new THREE.MeshBasicMaterial({ map: cTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    face.position.z = 0.012;
    clipGrp.add(arm, cardBack, clamp, face);
    g.add(clipGrp);

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const wx = baseX + lx * cosY + (lz + 0.12) * sinY;
    const wz = baseZ - lx * sinY + (lz + 0.12) * cosY;
    interactables.push({
      x: wx,
      y: baseY + ly,
      z: wz,
      radius: 1.95,
      isCosmotheorosReserveSlip: true,
      noInspect: true,
      label: 'Read Course-Reserve Slip (Cosmotheoros · J. H. Miller)',
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('cosmotheoros_miller_slip_seen'));
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        const doc = buildCosmotheorosReserveDoc(game);
        game?.openLetterModal?.(doc);
        return `HUNT LIBRARY COURSE-RESERVE SLIP${fresh ? ' [Discovery Logged]' : ''} — Last borrower: J. H. Miller (Porter 208D). Penciled in margin: “How long may a student keep it?”`;
      },
    });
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

    // Apple IIe main chassis + sloped sculpted keycap rows + green POWER LED
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.44), this.beigePlastic);
    base.position.set(-0.16, 0.825, 0.04);
    g.add(base);
    const kbWedge = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.17), this.beigePlastic);
    kbWedge.position.set(-0.16, 0.86, 0.18);
    kbWedge.rotation.x = 0.18;
    g.add(kbWedge);

    const keyRows = [];
    for (let kr = 0; kr < 4; kr++) {
      const rowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(kr === 3 ? 0.22 : 0.34, 0.014, 0.024),
        this.charcoalKey
      );
      rowMesh.position.set(-0.16, 0.884 - kr * 0.006, 0.125 + kr * 0.034);
      rowMesh.rotation.x = 0.18;
      g.add(rowMesh);
      keyRows.push(rowMesh);
    }
    const powerLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.010, 0.014),
      new THREE.MeshBasicMaterial({ color: '#58ff74' })
    );
    powerLed.position.set(-0.31, 0.870, 0.242);
    g.add(powerLed);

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
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.195), this.appleScreenMats[0]);
    crt.position.set(0, 0.01, 0.178);
    monGroup.add(crt);

    // Twin stacked Disk II 5.25" drives (D1 top, D2 bottom) with pivoting latches, floppy sleeves & busy LEDs!
    const driveGroups = [];
    const diskLeds = [];
    const latchPivots = [];
    const floppySleeves = [];
    const ledOffMat = this.charcoalKey;
    const ledOnMat = this.mats.plasmaRuby;

    for (let d = 0; d < 2; d++) {
      // d=0 is bottom (Drive 2), d=1 is top (Drive 1)
      const dy = 0.835 + d * 0.095;
      const dGrp = new THREE.Group();
      dGrp.position.set(0.22, dy, 0.02);
      g.add(dGrp);

      const drv = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.086, 0.23), this.beigePlastic);
      dGrp.add(drv);
      const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.068, 0.012), this.charcoalKey);
      faceplate.position.set(0, 0, 0.116);
      dGrp.add(faceplate);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.008, 0.016), this.mats.darkIron);
      slot.position.set(0, 0.010, 0.120);
      dGrp.add(slot);

      // 5.25" black Verbatim/3M floppy sleeve seated in the drive slot
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.004, 0.09), this.nextMagnesium);
      sleeve.position.set(0, 0.010, d === 1 ? 0.092 : 0.118);
      dGrp.add(sleeve);
      floppySleeves.push(sleeve);

      // Pivoting Disk II center latch lever!
      const latchPivot = new THREE.Group();
      latchPivot.position.set(0, 0.020, 0.125);
      latchPivot.rotation.z = d === 1 ? 0.0 : -1.15; // D1 latched vertical, D2 unlatched horizontal
      const latchTab = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.032, 0.012), this.beigePlastic);
      latchTab.position.set(0, -0.013, 0.004);
      latchPivot.add(latchTab);
      dGrp.add(latchPivot);
      latchPivots.push(latchPivot);

      const led = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), d === 1 ? ledOnMat : ledOffMat);
      led.position.set(-0.055, -0.016, 0.124);
      dGrp.add(led);
      diskLeds.push(led);
      driveGroups.push(dGrp);
    }

    // Box of 5.25" floppy disks beside keyboard + fanned diskette on top
    const diskBox = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.18), this.hollingerTan);
    diskBox.position.set(0.42, 0.86, 0.12);
    diskBox.rotation.y = -0.22;
    g.add(diskBox);

    const programs = [
      {
        drive: 1, // top drive (D1)
        msg: 'Apple //e [Drive 1 · HEURISTIC.BAS]: 65C02 @ 1.023 MHz loads Herb Simon’s bounded-rationality search routine and drops into the $FF69 hex monitor.',
      },
      {
        drive: 1, // top drive (D1)
        msg: 'Apple //e [Drive 1 · HGR ORBIT PLOT]: Switched to 280×192 Hi-Res Graphics (`HCOLOR=3`)—mapping the Suite 219 / Saturn B-Ring harmonic well at 14.1347 Hz!',
      },
      {
        drive: 0, // bottom drive (D2)
        msg: 'Apple //e [Drive 2 · VISICALC 64K]: Latch clicks onto Disk 2—recalculating all four Baker–Porter harmonic relays (`99.4% LOCK`) and Dietrich Pod 4’s evacuation manifest.',
      },
      {
        drive: 0, // bottom drive (D2)
        msg: 'Apple //e [Drive 2 · OPS5-MICRO]: Running a 6502 production-system maze solver from CMU Psychology—satisficing path found in 41 working-memory cycles!',
      },
    ];

    let progIdx = 0;
    let seekTimer = 0;
    let keyPressTimer = 0;

    animators.push((t, dt = 0.016) => {
      if (seekTimer > 0) seekTimer = Math.max(0, seekTimer - dt);
      if (keyPressTimer > 0) keyPressTimer = Math.max(0, keyPressTimer - dt);

      const activeDrv = programs[progIdx].drive; // 1 = D1 (top), 0 = D2 (bottom)
      for (let d = 0; d < 2; d++) {
        const isAct = d === activeDrv;
        // Smoothly flip Disk II drive latch & seat/protrude 5.25" floppy sleeve!
        const targetLatch = isAct ? 0.0 : -1.15;
        latchPivots[d].rotation.z += (targetLatch - latchPivots[d].rotation.z) * Math.min(1, dt * 10.0);
        const targetSleeveZ = isAct ? 0.092 : 0.122;
        floppySleeves[d].position.z += (targetSleeveZ - floppySleeves[d].position.z) * Math.min(1, dt * 9.0);

        // Busy LED & subtle stepper head-seek vibration on active Disk II!
        const seeking = isAct && (seekTimer > 0 || Math.sin(t * 0.75 + x) > 0.90);
        diskLeds[d].material = seeking ? ledOnMat : ledOffMat;
        const pulse = seeking ? (1.15 + 0.30 * Math.sin(t * 34.0)) : 0.82;
        diskLeds[d].scale.setScalar(pulse);
        driveGroups[d].position.x = 0.22 + (isAct && seekTimer > 0 ? Math.sin(t * 58.0) * 0.0016 : 0);
      }

      // Subtle typing ripple across keyboard rows right after pressing Space/E
      for (let kr = 0; kr < keyRows.length; kr++) {
        const dip = keyPressTimer > 0 ? Math.max(0, Math.sin(t * 28.0 + kr * 1.7)) * 0.0035 : 0;
        keyRows[kr].position.y = (0.884 - kr * 0.006) - dip;
      }
    });

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      inspectObj: g,
      label: 'Use Apple IIe Personal Computer',
      customInspect: {
        fyOffset: 0.96,
        pitch: -0.12,
        dist: 0.84,
        kicker: 'PERSONAL COMPUTING · MOS 65C02 @ 1.023 MHZ',
        title: 'Apple //e & Twin Disk II Drives',
        operateLabel: 'Boot Next Disk Program [Space]',
      },
      action: (sound) => {
        progIdx = (progIdx + 1) % programs.length;
        crt.material = this.appleScreenMats[progIdx];
        seekTimer = 1.65;
        keyPressTimer = 0.55;
        if (sound && typeof sound.playAppleIISeek === 'function') {
          sound.playAppleIISeek(programs[progIdx].drive);
        } else if (sound) {
          sound.playClockTick();
        }
        return programs[progIdx].msg;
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

    // Iconic tall compact Macintosh Classic housing (rotated 0.06 rad in local group)
    const macUnit = new THREE.Group();
    macUnit.position.set(-0.06, 0.945, -0.03);
    macUnit.rotation.y = 0.06;
    g.add(macUnit);

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.255, 0.34, 0.285), this.platinumPlastic);
    macUnit.add(body);

    const screenRecess = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.16, 0.015), this.charcoalKey);
    screenRecess.position.set(0, 0.050, 0.138);
    macUnit.add(screenRecess);

    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.188, 0.142), this.macScreenMats[0]);
    crt.position.set(0, 0.050, 0.151);
    macUnit.add(crt);

    // 3.5" Sony SuperDrive slot + animated cobalt-blue 3.5" microfloppy with metal shutter!
    const floppySlot = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.008, 0.015), this.charcoalKey);
    floppySlot.position.set(0.038, -0.090, 0.141);
    macUnit.add(floppySlot);

    const floppyGroup = new THREE.Group();
    floppyGroup.position.set(0.038, -0.090, 0.112); // seated inside slot by default
    const diskShell = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.0045, 0.090), this.ibmBlueSteel);
    floppyGroup.add(diskShell);
    const diskShutter = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.0052, 0.030), this.mats.mercury);
    diskShutter.position.set(0.006, 0, -0.028);
    floppyGroup.add(diskShutter);
    macUnit.add(floppyGroup);

    // Lower-left six-color rainbow Apple badge
    const rainbowBadge = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.004), this.acornRedKey);
    rainbowBadge.position.set(-0.088, -0.128, 0.144);
    macUnit.add(rainbowBadge);

    // Detached ADB keyboard with sculpted key rows
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.026, 0.135), this.platinumPlastic);
    kb.position.set(-0.04, 0.79, 0.20);
    kb.rotation.x = 0.08;
    g.add(kb);
    const keyStrips = [];
    for (let kr = 0; kr < 4; kr++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(kr === 3 ? 0.24 : 0.33, 0.012, 0.019),
        this.charcoalKey
      );
      strip.position.set(-0.04, 0.806 - kr * 0.002, 0.162 + kr * 0.025);
      strip.rotation.x = 0.08;
      g.add(strip);
      keyStrips.push(strip);
    }

    // Dark neoprene mousepad + animated boxy single-button ADB mouse!
    const mousePad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.005, 0.20), this.tekBlue);
    mousePad.position.set(0.24, 0.777, 0.20);
    g.add(mousePad);

    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(0.24, 0.793, 0.21);
    mouseGroup.rotation.y = -0.15;
    const mouseShell = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.026, 0.095), this.platinumPlastic);
    mouseGroup.add(mouseShell);
    const mouseBtn = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.007, 0.034), this.beigePlastic);
    mouseBtn.position.set(0, 0.013, -0.026);
    mouseGroup.add(mouseBtn);
    g.add(mouseGroup);

    const apps = [
      {
        ejects: false,
        msg: 'Macintosh Classic [MacWrite II · Andrew_FS]: “Memo_Dietrich_219.doc” warns cluster users that unclosed buffers in Suite 219 are still echoing prime-interval packets.',
      },
      {
        ejects: true,
        msg: 'Macintosh Classic [HyperCard 2.0 · Baker_Porter_Tour]: Auto-inject 3.5" drive loads an interactive 1-bit HyperCard stack mapping Suite 219’s armillary orb and four harmonic relays!',
      },
      {
        ejects: false,
        msg: 'Macintosh Classic [MacPaint 2.0 · Hornbostel_Vault.pnt]: Crisp 512×342 1-bit cross-section of Henry Hornbostel’s 1914 Guastavino herringbone tile dome in FatBits.',
      },
      {
        ejects: true,
        msg: 'Macintosh Classic [NCSA Telnet 2.3 · unix3.andrew.cmu.edu]: AFS quota check shows `jmiller` (Porter 208D) and `moniac` (Porter 222D) still logged in after Shuttle Pod 4 sealed!',
      },
    ];

    let appIdx = 0;
    let ejectAnim = 0; // >0 pops 3.5" disk out then draws new disk in!
    let mouseAnim = 0;

    animators.push((t, dt = 0.016) => {
      if (ejectAnim > 0) ejectAnim = Math.max(0, ejectAnim - dt);
      if (mouseAnim > 0) mouseAnim = Math.max(0, mouseAnim - dt);

      // Motorized Sony 3.5" floppy eject & pull-in cycle
      let targetDiskZ = 0.112;
      if (ejectAnim > 0.55) targetDiskZ = 0.176; // popped halfway out of slot!
      floppyGroup.position.z += (targetDiskZ - floppyGroup.position.z) * Math.min(1, dt * 14.0);

      // Smooth ADB mouse glide & button click when operated
      if (mouseAnim > 0) {
        const u = mouseAnim / 1.1;
        mouseGroup.position.x = 0.24 + Math.sin(t * 9.5) * 0.024 * u;
        mouseGroup.position.z = 0.21 + Math.cos(t * 7.2) * 0.022 * u;
        mouseBtn.position.y = 0.013 - (mouseAnim > 0.85 ? 0.003 : 0);
      } else {
        mouseBtn.position.y = 0.013;
      }

      for (let kr = 0; kr < keyStrips.length; kr++) {
        const dip = mouseAnim > 0.4 ? Math.max(0, Math.sin(t * 26.0 + kr * 1.5)) * 0.0025 : 0;
        keyStrips[kr].position.y = (0.806 - kr * 0.002) - dip;
      }
    });

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      inspectObj: g,
      label: 'Inspect Macintosh Classic (Andrew Cluster)',
      customInspect: {
        fyOffset: 0.95,
        pitch: -0.10,
        dist: 0.78,
        kicker: 'ANDREW CLUSTER · MOTOROLA 68000 @ 7.83 MHZ',
        title: 'Macintosh Classic (System 6.0.7)',
        operateLabel: 'Switch System 6 App / Disk [Space]',
      },
      action: (sound) => {
        appIdx = (appIdx + 1) % apps.length;
        crt.material = this.macScreenMats[appIdx];
        mouseAnim = 1.1;
        if (apps[appIdx].ejects) ejectAnim = 1.15;
        if (sound && typeof sound.playMacClassicAction === 'function') {
          sound.playMacClassicAction(apps[appIdx].ejects);
        } else if (sound) {
          sound.playClockTick();
        }
        return apps[appIdx].msg;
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

    // Cream & black BBC Model B wedge case
    const wedge = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.072, 0.34), this.beigePlastic);
    wedge.position.set(-0.10, 0.81, 0.12);
    g.add(wedge);
    const blackVent = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.015, 0.085), this.charcoalKey);
    blackVent.position.set(-0.10, 0.848, 0.00);
    g.add(blackVent);
    const qwerty = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.13), this.charcoalKey);
    qwerty.position.set(-0.11, 0.848, 0.18);
    qwerty.rotation.x = 0.12;
    g.add(qwerty);

    // 10 individually articulated red f0..f9 function keys along the iconic Acorn top strip!
    const fKeys = [];
    for (let k = 0; k < 10; k++) {
      const fk = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.020, 0.024), this.acornRedKey);
      fk.position.set(-0.245 + k * 0.028, 0.856, 0.092);
      g.add(fk);
      fKeys.push(fk);
    }

    // Left-hand BBC Micro status LEDs: CASSETTE MOTOR (pulsing), CAPS LOCK, SHIFT LOCK
    const cassLedMat = new THREE.MeshBasicMaterial({ color: '#451212' });
    const capsLedMat = new THREE.MeshBasicMaterial({ color: '#ff3228' });
    const shiftLedMat = new THREE.MeshBasicMaterial({ color: '#451212' });
    [cassLedMat, capsLedMat, shiftLedMat].forEach((lm, idx) => {
      const led = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 8), lm);
      led.position.set(-0.285 + idx * 0.015, 0.850, 0.092);
      g.add(led);
    });

    // Cumana Dual 5.25" Acorn DFS Disk Drive beside the BBC Micro + pivoting latch & sliding diskette!
    const cumana = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.135, 0.30), this.beigePlastic);
    cumana.position.set(0.29, 0.842, 0.06);
    g.add(cumana);
    const cumFace = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.12, 0.012), this.charcoalKey);
    cumFace.position.set(0.29, 0.842, 0.208);
    g.add(cumFace);
    for (const dy of [0.868, 0.815]) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.008, 0.014), this.mats.obsidian);
      slot.position.set(0.29, dy, 0.211);
      g.add(slot);
    }
    const dfsLedMat = new THREE.MeshBasicMaterial({ color: '#3b2408' });
    const dfsLed = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.007, 0.008), dfsLedMat);
    dfsLed.position.set(0.22, 0.884, 0.214);
    g.add(dfsLed);

    // Pivoting Drive 0 latch + 5.25" Acorn DFS floppy sleeve
    const latchPivot = new THREE.Group();
    latchPivot.position.set(0.29, 0.882, 0.215);
    const latchBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.011, 0.012), this.beigePlastic);
    latchBar.position.set(0, -0.008, 0.004);
    latchPivot.add(latchBar);
    g.add(latchPivot);

    const dfsDisk = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.004, 0.138), this.charcoalKey);
    dfsDisk.position.set(0.29, 0.868, 0.175);
    g.add(dfsDisk);

    // Microvitec Cub RGB monitor on steel bridge stand behind BBC Micro
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.28), this.mats.darkIron);
    stand.position.set(-0.10, 0.835, -0.13);
    g.add(stand);
    const cub = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.34), this.beigePlastic);
    cub.position.set(-0.10, 1.055, -0.13);
    g.add(cub);
    const cubFace = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.27, 0.02), this.charcoalKey);
    cubFace.position.set(-0.10, 1.055, 0.036);
    g.add(cubFace);

    let mode = 0;
    let activeKeyIdx = 0;
    let animTimer = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.305, 0.232), this.bbcScreenMats[0]);
    crt.position.set(-0.10, 1.055, 0.048);
    g.add(crt);

    animators.push((t, dt = 0.016) => {
      if (animTimer > 0) {
        animTimer = Math.max(0, animTimer - dt);
        const p = 1.0 - animTimer / 1.15;
        // Depress selected red f-key then spring back smoothly
        const kDip = p < 0.28 ? Math.sin((p / 0.28) * Math.PI) * 0.009 : 0;
        fKeys.forEach((fk, idx) => {
          fk.position.y = 0.856 - (idx === activeKeyIdx ? kDip : 0);
        });
        // Open Drive 0 latch briefly while seating DFS diskette & blinking amber DFS + red Cassette relay LEDs
        const latchAng = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) * 1.18 : 0;
        latchPivot.rotation.z = latchAng;
        dfsDisk.position.z = 0.175 + (p < 0.42 ? Math.sin((p / 0.42) * Math.PI) * 0.065 : 0);
        const blink = Math.sin(t * 36) > 0;
        dfsLedMat.color.setHex(blink ? 0xffa826 : 0x4a2906);
        cassLedMat.color.setHex(p < 0.55 ? 0xff2e24 : 0x451212);
        shiftLedMat.color.setHex(mode === 3 ? 0xff3228 : 0x451212);
      } else {
        dfsLedMat.color.setHex(0x3b2408);
        cassLedMat.color.setHex(0x451212);
      }
    });

    const narratives = [
      'Acorn BBC Micro 32K (SAA5050 MODE 7): Ctrl-Break two-tone beep — CMU-FAX Page 100 reports Econet Station 254 online & Philosophy tea urn at 98 °C.',
      'BBC BASIC IV (MODE 2 8-color GCOL): Cumana DFS loads "ZETAPLT" — plotting multicolor Lissajous hull-antenna harmonics on the Microvitec Cub.',
      'Acorn DFS Drive 0 (*CAT / MODE 4): wireframe orbital docking computer locks onto Baker-Porter Station\'s Saturnian mooring slot.',
      '65C02 Tube Second Processor (3 MHz MODE 0): inline assembler disassembles OSWRCH/OSBYTE FIFO packets from Suite 219.',
    ];

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Operate Acorn BBC Microcomputer (f0–f3 / DFS)',
      action: (sound) => {
        mode = (mode + 1) % this.bbcScreenMats.length;
        activeKeyIdx = mode;
        crt.material = this.bbcScreenMats[mode];
        animTimer = 1.15;
        if (sound && sound.playBBCMicroAction) sound.playBBCMicroAction(mode);
        else if (sound) sound.playClockTick();
        return narratives[mode];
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

    // 1. Tektronix Scope-Mobile Rolling Lab Cart + Lower Shelf Wavetek Function Generator!
    const topShelf = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.04, 0.58), this.mats.oak);
    topShelf.position.y = 0.82;
    g.add(topShelf);
    const lowShelf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.035, 0.54), this.mats.darkIron);
    lowShelf.position.y = 0.28;
    g.add(lowShelf);
    for (const [lx, lz] of [[-0.34, -0.25], [0.34, -0.25], [-0.34, 0.25], [0.34, 0.25]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.80, 10), this.mats.darkIron);
      leg.position.set(lx, 0.42, lz);
      g.add(leg);
      const caster = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.020, 12), this.charcoalKey);
      caster.rotation.z = Math.PI * 0.5;
      caster.position.set(lx, 0.026, lz);
      g.add(caster);
    }

    // Companion Function Generator on lower cart shelf feeding CH1 / CH2
    const funcGen = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.30), this.beigePlastic);
    funcGen.position.set(-0.08, 0.36, 0.02);
    g.add(funcGen);
    const freqReadout = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.042), this.mats.plasmaAmber);
    freqReadout.position.set(-0.16, 0.37, 0.172);
    g.add(freqReadout);

    // 2. Tektronix 465B 100 MHz Dual-Trace Portable Lab Oscilloscope on Chrome Tilt Bail!
    const bail = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.016, 0.18), this.mats.mercury);
    bail.position.set(-0.04, 0.85, 0.15);
    bail.rotation.x = 0.22;
    g.add(bail);

    const scope = new THREE.Group();
    scope.position.set(-0.04, 1.00, 0);
    scope.rotation.x = -0.11;
    g.add(scope);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.29, 0.48), this.tekBlue);
    scope.add(chassis);
    const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.465, 0.272, 0.018), this.scopePanelMat);
    frontPanel.position.set(0, 0, 0.240);
    scope.add(frontPanel);

    // Left side: recessed P31 phosphor CRT bezel + Live Sweeping Electron Beam Spot!
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.185, 0.042), this.charcoalKey);
    hood.position.set(-0.105, 0.015, 0.252);
    scope.add(hood);

    let mode = 0;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.192, 0.156), this.scopeMats[0]);
    screen.position.set(-0.105, 0.015, 0.279);
    scope.add(screen);

    const beamSpot = new THREE.Mesh(
      new THREE.CircleGeometry(0.0055, 10),
      new THREE.MeshBasicMaterial({ color: '#eafff5' })
    );
    beamSpot.position.set(-0.105, 0.015, 0.277);
    scope.add(beamSpot);

    // 6 Concentric Tektronix Attenuator & Timebase Turret Knobs (Grey Skirt + Red CAL Vernier + White Pointer!)
    const knobs = [];
    const knobCoords = [
      [0.052, 0.056], [0.052, -0.018], [0.052, -0.082],
      [0.165, 0.056], [0.165, -0.018], [0.165, -0.082],
    ];
    knobCoords.forEach(([kx, ky], idx) => {
      const kGrp = new THREE.Group();
      kGrp.position.set(kx, ky, 0.254);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.023, 0.022, 14), this.charcoalKey);
      skirt.rotation.x = Math.PI * 0.5;
      kGrp.add(skirt);
      const vernier = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.030, 12), this.acornRedKey);
      vernier.rotation.x = Math.PI * 0.5;
      vernier.position.z = 0.005;
      kGrp.add(vernier);
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.012, 0.026), this.petWhiteSteel);
      ptr.position.set(0, 0.014, 0.002);
      kGrp.add(ptr);
      scope.add(kGrp);
      knobs.push({ grp: kGrp, targetZ: (idx - 2.5) * 0.35 });
    });

    // Vertical Mode Pushbutton Strip (CH1 / ADD / ALT / CHOP / X-Y)
    const modeBtns = [];
    for (let b = 0; b < 4; b++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.011, 0.018), this.petWhiteSteel);
      btn.position.set(0.024 + b * 0.020, 0.102, 0.254);
      scope.add(btn);
      modeBtns.push(btn);
    }

    // 3 Silver Bayonet BNC Input Connectors (CH 1, CH 2, EXT TRIG) along lower-right apron
    for (let bj = 0; bj < 3; bj++) {
      const bnc = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.024, 12), this.mats.mercury);
      bnc.rotation.x = Math.PI * 0.5;
      bnc.position.set(0.042 + bj * 0.072, -0.118, 0.256);
      scope.add(bnc);
    }

    // TRIG'D emerald LED & Power emerald jewel
    const trigLedMat = new THREE.MeshBasicMaterial({ color: '#3dff88' });
    const trigLed = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 6), trigLedMat);
    trigLed.position.set(0.205, 0.098, 0.252);
    scope.add(trigLed);

    const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), this.mats.plasmaCyan);
    jewel.position.set(-0.195, -0.108, 0.254);
    scope.add(jewel);

    // Coiled BNC coaxial cable & two Tektronix 10× hook-tip probes resting on cart right!
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 8, 20), this.charcoalKey);
    coil.rotation.x = Math.PI * 0.5;
    coil.position.set(0.26, 0.848, 0.12);
    g.add(coil);
    for (let pr = 0; pr < 2; pr++) {
      const probe = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.15, 8), this.tekBlue);
      probe.rotation.x = Math.PI * 0.5;
      probe.rotation.z = pr === 0 ? 0.24 : -0.16;
      probe.position.set(0.25 + pr * 0.035, 0.848, 0.14);
      g.add(probe);
    }

    const sweepModes = [
      {
        angles: [-0.6, -0.6, 0.0, 1.35, 0.0, 0.4],
        msg: 'Tektronix 465B Oscilloscope [X–Y Mode · 3:4 Lissajous Phase Lock]: CH1 (`14.13 kHz`) and CH2 (`18.85 kHz`) lock into a stationary 3:4 harmonic knot!',
      },
      {
        angles: [0.35, -0.85, 0.2, -0.45, 0.3, -0.2],
        msg: 'Tektronix 465B Oscilloscope [ALT Dual-Trace · 500 µs/div]: CH1 captures Suite 219’s underdamped RLC ringdown above CH2’s `1 kHz PROBE ADJ` square calibrator!',
      },
      {
        angles: [-0.25, 0.55, -0.4, -0.95, 0.65, 0.1],
        msg: 'Tektronix 465B Oscilloscope [ADD Algebraic Sum · 100 µs/div]: Critical-line AM/FM beat wavepacket modulated at `f₀ = 21.022 kHz`!',
      },
      {
        angles: [0.80, 0.80, 0.0, -1.45, -0.5, 0.75],
        msg: 'Tektronix 465B Oscilloscope [B Delayed Sweep · 2.0 µs/div Eye Diagram]: Wide-open differential Manchester eye pattern confirms clean coaxial telemetry!',
      },
    ];

    let flashTimer = 0;

    animators.push((t, dt = 0.016) => {
      if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);

      // Smoothly snap rotary attenuator & timebase knobs + active mode button
      for (const kn of knobs) {
        kn.grp.rotation.z += (kn.targetZ - kn.grp.rotation.z) * Math.min(1, dt * 11.0);
      }
      modeBtns.forEach((btn, idx) => {
        btn.position.z = idx === mode ? 0.248 : 0.254;
      });

      // Live racing P31 electron beam spot tracing the active graticule waveform!
      if (mode === 0) {
        const a = t * 4.2;
        beamSpot.position.x = -0.105 + Math.sin(3 * a + 0.5236) * 0.068;
        beamSpot.position.y = 0.015 + Math.sin(4 * a) * 0.054;
      } else {
        const u = (t * (mode === 3 ? 2.6 : 1.5)) % 1.0;
        beamSpot.position.x = -0.188 + u * 0.166;
        beamSpot.position.y = 0.015 + Math.sin(u * Math.PI * 8) * (mode === 1 ? 0.028 : 0.036);
      }

      trigLedMat.color.setHex(flashTimer > 0.2 && ((Math.floor(t * 24) & 1) === 0) ? 0xaaffd4 : 0x2fd872);
      jewel.scale.setScalar(0.92 + 0.12 * Math.sin(t * 5.0 + x));
    });

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      inspectObj: g,
      label: 'Adjust Dual-Trace Oscilloscope Sweep',
      customInspect: {
        fyOffset: 0.99,
        pitch: -0.10,
        dist: 0.78,
        kicker: 'TEKTRONIX 465B · 100 MHZ DUAL-TRACE ANALOG CATHODE-RAY OSCILLOSCOPE',
        title: 'Dual-Trace Oscilloscope & Scope-Mobile Cart',
        operateLabel: 'Step Timebase / Mode Turret [Space]',
      },
      action: (sound) => {
        mode = (mode + 1) % this.scopeMats.length;
        screen.material = this.scopeMats[mode];
        sweepModes[mode].angles.forEach((ang, idx) => {
          knobs[idx].targetZ = ang;
        });
        flashTimer = 0.65;
        if (sound && typeof sound.playOscilloscopeAction === 'function') {
          sound.playOscilloscopeAction(mode);
        } else if (sound) {
          sound.playLeverClunk();
        }
        return sweepModes[mode].msg;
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
      { bx: -0.245, by: 0.14, bz: -0.05, ry: 0.05, mat: this.hollingerTan, lbl: 0 },
      { bx: 0.255, by: 0.14, bz: 0.02, ry: -0.08, mat: this.hollingerGrey, lbl: 1 },
      { bx: -0.245, by: 0.452, bz: -0.03, ry: -0.06, mat: this.hollingerGrey, lbl: 2 },
      { bx: 0.245, by: 0.452, bz: 0.04, ry: 0.14, mat: this.hollingerTan, lbl: 3 },
    ];
    const baseIdx = Math.floor(rand() * this.archiveLabels.length);
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.31), s.mat);
      box.position.set(s.bx, s.by, s.bz);
      box.rotation.y = s.ry;
      g.add(box);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.395, 0.048, 0.325), s.mat);
      lid.position.set(s.bx, s.by + 0.125, s.bz);
      lid.rotation.y = s.ry;
      g.add(lid);
      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.22, 0.082),
        this.archiveLabels[(baseIdx + i) % this.archiveLabels.length]
      );
      label.position.set(s.bx + Math.sin(s.ry) * 0.163, s.by - 0.01, s.bz + Math.cos(s.ry) * 0.163);
      label.rotation.y = s.ry;
      g.add(label);
    }

    // Spilled manila file folders & index cards beside the stack
    for (let f = 0; f < 3; f++) {
      const folder = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.23), this.manilaMat);
      folder.rotation.x = -Math.PI / 2;
      folder.rotation.z = (rand() - 0.5) * 0.9;
      folder.position.set((f - 1) * 0.16, 0.025 + f * 0.006, 0.29 + rand() * 0.10);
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
    if (!info || !artMat || this.placedPortraits.has(portraitKey)) return false;
    this.placedPortraits.add(portraitKey);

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

    // Outer carved walnut frame + front-mounted brass liner + cream museum mat + silver-gelatin portrait
    // (brassTrim mounted on front face of frame so easel backs stay >= 37mm separated with zero back-face Z-fighting!)
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.16, H + 0.16, 0.042), this.mats.mahogany);
    frame.position.set(0, cy, 0.023);
    frame.rotation.x = tilt;
    g.add(frame);

    const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(W + 0.09, H + 0.09, 0.014), this.mats.brass);
    brassTrim.position.set(0, cy, 0.046);
    brassTrim.rotation.x = tilt;
    g.add(brassTrim);

    const passePartout = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.06, H + 0.06), this.manilaMat);
    passePartout.position.set(0, cy, 0.059);
    passePartout.rotation.x = tilt;
    g.add(passePartout);

    const photo = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.04, H - 0.04), artMat);
    photo.position.set(0, cy, 0.066);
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
      new THREE.MeshBasicMaterial({ map: plaqueTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    );
    plaque.position.set(0, cy - H * 0.5 - (standing ? 0.20 : 0.17), 0.056);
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
    return true;
  }

  // -------------------------------------------------------------------------
  // H. DROPPED CORRESPONDENCE LETTER ON FLOOR / BENCH
  // -------------------------------------------------------------------------
  buildDroppedLetter(x, y, z, yaw, letter, group, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Cream/manila correspondence envelope (+24 mm clear of sloped floor + polygonOffset -2)
    const env = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.19), this.manilaMat);
    env.rotation.x = -Math.PI / 2;
    env.rotation.z = -0.22;
    env.position.set(-0.08, 0.024, -0.04);
    g.add(env);

    // Crimson seal / postmark disc on envelope
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 10), this.crimsonSeal);
    seal.position.set(-0.05, 0.028, -0.02);
    g.add(seal);

    // Unfolded typewritten/signed letter page lying beside the envelope
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.32), this.letterSheetMat);
    sheet.rotation.x = -Math.PI / 2;
    sheet.rotation.z = 0.19;
    sheet.position.set(0.07, 0.027, 0.03);
    g.add(sheet);

    // Tiny subtle warm brass paperweight/clip glint so watchful walkers notice dropped letters on terrazzo
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.010, 0.016), this.mats.brass);
    clip.position.set(0.01, 0.031, -0.08);
    clip.rotation.y = 0.3;
    g.add(clip);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.016, 6, 6), this.mats.plasmaAmber);
    glint.position.set(0.01, 0.042, -0.08);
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

    // Stationary swivel pedestal + articulated swiveling DEC VT100 CRT cabinet
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.06, 14), this.charcoalKey);
    ped.position.set(-0.07, 0.805, -0.06);
    g.add(ped);

    const crtSwivel = new THREE.Group();
    crtSwivel.position.set(-0.07, 1.00, -0.06);
    g.add(crtSwivel);

    const crtCase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.35, 0.38), this.beigePlastic);
    crtSwivel.add(crtCase);
    const rearBell = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.09), this.beigePlastic);
    rearBell.position.set(0, -0.01, -0.225);
    crtSwivel.add(rearBell);

    const darkMask = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.29, 0.02), this.charcoalKey);
    darkMask.position.set(0, 0, 0.185);
    crtSwivel.add(darkMask);
    // DEC "digital · VT100" nameplate strip above left bezel
    const decBadge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.008), this.platinumPlastic);
    decBadge.position.set(-0.145, 0.154, 0.192);
    crtSwivel.add(decBadge);

    let page = 0;
    let animTimer = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.355, 0.248), this.vt100ScreenMats[0]);
    crt.position.set(-0.01, 0, 0.198);
    crtSwivel.add(crt);

    // Detached sloped VT100 keyboard with 7 red status LEDs (ONLINE, LOCAL, LOCKED, L1..L4) & PF1..PF4 keys!
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.038, 0.175), this.beigePlastic);
    kb.position.set(-0.07, 0.795, 0.205);
    kb.rotation.x = 0.11;
    g.add(kb);
    const mainKeys = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.016, 0.11), this.charcoalKey);
    mainKeys.position.set(-0.125, 0.818, 0.212);
    mainKeys.rotation.x = 0.11;
    g.add(mainKeys);
    const numPad = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.015, 0.088), this.charcoalKey);
    numPad.position.set(0.085, 0.817, 0.222);
    numPad.rotation.x = 0.11;
    g.add(numPad);

    // 4 articulated top-row PF1..PF4 keys on the numeric keypad
    const pfKeys = [];
    for (let k = 0; k < 4; k++) {
      const pf = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.018, 0.019), this.platinumPlastic);
      pf.position.set(0.050 + k * 0.023, 0.824, 0.165);
      pf.rotation.x = 0.11;
      g.add(pf);
      pfKeys.push(pf);
    }

    // 7 authentic VT100 red status LEDs recessed above main QWERTY bank
    const kbLedMats = [];
    for (let i = 0; i < 7; i++) {
      const lm = new THREE.MeshBasicMaterial({ color: i === 0 ? '#ff2a1f' : '#3d0d0a' });
      kbLedMats.push(lm);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.005, 0.008), lm);
      led.position.set(-0.245 + i * 0.024, 0.822, 0.138);
      led.rotation.x = 0.11;
      g.add(led);
    }

    // Coiled black VT100 keyboard cord + Bell 212A 1200/9600 RS-232 dataset modem on right side of desk!
    for (let cIdx = 0; cIdx < 6; cIdx++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 10), this.charcoalKey);
      ring.position.set(-0.26, 0.79, 0.10 - cIdx * 0.024);
      g.add(ring);
    }
    const modem = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.058, 0.26), this.platinumPlastic);
    modem.position.set(0.33, 0.804, 0.02);
    g.add(modem);
    const modemFace = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.044, 0.010), this.charcoalKey);
    modemFace.position.set(0.33, 0.804, 0.148);
    g.add(modemFace);
    const modemLedMats = [0, 1, 2, 3].map((idx) => {
      const ml = new THREE.MeshBasicMaterial({ color: idx === 0 ? '#ff3224' : '#3d0d0a' });
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.006, 8), ml);
      d.rotation.x = Math.PI * 0.5;
      d.position.set(0.265 + idx * 0.024, 0.804, 0.154);
      g.add(d);
      return ml;
    });

    animators.push((t, dt = 0.016) => {
      if (animTimer > 0) {
        animTimer = Math.max(0, animTimer - dt);
        const p = 1.0 - animTimer / 1.10;
        // Depress corresponding PF1..PF4 key & gently swivel CRT housing toward viewer
        const dip = p < 0.26 ? Math.sin((p / 0.26) * Math.PI) * 0.008 : 0;
        pfKeys.forEach((pk, idx) => {
          pk.position.y = 0.824 - (idx === page ? dip : 0);
        });
        crtSwivel.rotation.y = Math.sin(p * Math.PI) * (page % 2 === 0 ? 0.065 : -0.065);
        // Chase L1..L4 keyboard LEDs & RS-232 TX/RX modem LEDs at 9600-baud burst cadence
        const step = Math.floor(t * 24) % 4;
        for (let k = 0; k < 4; k++) {
          kbLedMats[3 + k].color.setHex(k === step ? 0xff3426 : 0x420e0a);
          modemLedMats[k].color.setHex(k === 0 || k === step ? 0xff3426 : 0x420e0a);
        }
      } else {
        crtSwivel.rotation.y = 0;
        kbLedMats[0].color.setHex(0xff2a1f); // ONLINE steady
        for (let k = 0; k < 4; k++) {
          kbLedMats[3 + k].color.setHex(k === page ? 0xcc2418 : 0x3d0d0a);
        }
        modemLedMats[0].color.setHex(0xff2a1f); // Carrier Detect steady
        modemLedMats[1].color.setHex(0x3d0d0a);
        modemLedMats[2].color.setHex(0x3d0d0a);
      }
    });

    const summaries = [
      'DEC VT100 (CMU-CS-A TOPS-20 · PF1): Common Lisp / Newell–Simon GPS Means–Ends solver verifies 4-relay orbital stability.',
      'DEC VT100 (@FINGER & VAX/VMS Mail · PF2): Scott Fahlman\'s 19-Sep-82 ":-)" bboard post & 1 grad student still napping in Baker Lounge.',
      'DEC VT100 (Berkeley/CMU ROGUE 5.3 · PF3): ASCII dungeon crawler paused on Level 4 of the Baker Hall sub-basement tunnels (219 gold).',
      'DEC VT100 (SET-UP A & C-Kermit 9600 baud · PF4): RS-232 telemetry link streaming CRC-16 prime-harmonic packets from Suite 219.',
    ];
    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      label: 'Operate DEC VT100 Video Terminal (PF1–PF4)',
      action: (sound) => {
        page = (page + 1) % this.vt100ScreenMats.length;
        crt.material = this.vt100ScreenMats[page];
        animTimer = 1.10;
        if (sound && sound.playVT100Action) sound.playVT100Action(page);
        else if (sound) sound.playClockTick();
        return summaries[page];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // J. DEC PDP-11/45 MINICOMPUTER RACK WITH BLINKING FRONT-PANEL REGISTERS
  // -------------------------------------------------------------------------
  buildPDP11Rack(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmarkA55A = Boolean(opts && opts.isLandmarkA55A);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // DEC H960 19-inch tall steel equipment cabinet with brushed aluminum side rails
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.76, 0.62), this.mats.darkIron);
    cab.position.y = 0.88;
    g.add(cab);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.065, 0.65), this.platinumPlastic);
    topTrim.position.y = 1.77;
    g.add(topTrim);
    for (const sx of [-0.325, 0.325]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.028, 1.70, 0.025), this.platinumPlastic);
      rail.position.set(sx, 0.88, 0.312);
      g.add(rail);
    }

    // Upper Rack Bay (y = 1.54): DEC TU56 Dual DECtape Transport with twin spinning 4-inch reels!
    const tu56 = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.24, 0.028), this.beigePlastic);
    tu56.position.set(0, 1.54, 0.312);
    g.add(tu56);
    const tuWin = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.016), this.charcoalKey);
    tuWin.position.set(0, 1.55, 0.322);
    g.add(tuWin);
    const tapeReels = [];
    for (const rx of [-0.17, -0.05, 0.07, 0.19]) {
      const reelGrp = new THREE.Group();
      reelGrp.position.set(rx, 1.55, 0.332);
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.008, 14), this.platinumPlastic);
      flange.rotation.x = Math.PI * 0.5;
      reelGrp.add(flange);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 10), rx < 0 ? this.pdpPurple : this.pdpOchre);
      hub.rotation.x = Math.PI * 0.5;
      reelGrp.add(hub);
      // Radial spoke bar so rotation is clearly visible up close!
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.008, 0.013), this.charcoalKey);
      reelGrp.add(spoke);
      g.add(reelGrp);
      tapeReels.push(reelGrp);
    }

    // Center Bay (y = 1.21): Signature PDP-11/45 KB11-A Programmer's Console
    const panelBack = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.30, 0.035), this.beigePlastic);
    panelBack.position.set(0, 1.21, 0.314);
    g.add(panelBack);
    const silkFace = new THREE.Mesh(new THREE.PlaneGeometry(0.57, 0.21), this.pdpSilkMat);
    silkFace.position.set(0, 1.245, 0.333);
    g.add(silkFace);

    // 18-bit ADDRESS LEDs (top row) + 16-bit DATA LEDs (second row) + 4 CPU status LEDs
    const addrLedMats = [];
    const dataLedMats = [];
    for (let b = 0; b < 18; b++) {
      // b=0 is MSB (bit 17 on left), b=17 is LSB (bit 0 on right), grouped in 6 octal triads
      const triad = Math.floor(b / 3);
      const lx = -0.258 + b * 0.022 + triad * 0.005;
      const am = new THREE.MeshBasicMaterial({ color: '#ff2b22' });
      addrLedMats.push(am);
      const aLed = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), am);
      aLed.position.set(lx, 1.278, 0.336);
      g.add(aLed);

      if (b >= 2) {
        const dm = new THREE.MeshBasicMaterial({ color: '#ff2b22' });
        dataLedMats.push(dm);
        const dLed = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), dm);
        dLed.position.set(lx, 1.224, 0.336);
        g.add(dLed);
      }
    }
    const statusLedMats = [0, 1, 2, 3].map((k) => {
      const sm = new THREE.MeshBasicMaterial({ color: k === 0 ? '#ff3428' : '#4a100c' });
      const sLed = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), sm);
      sLed.position.set(0.185 + k * 0.022, 1.182, 0.336);
      g.add(sLed);
      return sm;
    });

    // 18 Switch-Register Paddles (SR17..SR00) + 4 Momentary Control Paddles (LOAD ADRS, EXAM, CONT, START)
    const srPaddles = [];
    for (let b = 0; b < 18; b++) {
      const triad = Math.floor(b / 3);
      const lx = -0.258 + b * 0.022 + triad * 0.005;
      const pMat = triad % 2 === 0 ? this.pdpPurple : this.pdpOchre;
      const pivot = new THREE.Group();
      pivot.position.set(lx, 1.112, 0.332);
      const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.028, 0.026), pMat);
      paddle.position.set(0, -0.004, 0.012);
      pivot.add(paddle);
      g.add(pivot);
      srPaddles.push(pivot);
    }
    const ctrlPaddles = [];
    for (let c = 0; c < 4; c++) {
      const cx = 0.180 + c * 0.024;
      const pivot = new THREE.Group();
      pivot.position.set(cx, 1.112, 0.332);
      const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.028, 0.026), c % 2 === 0 ? this.pdpPurple : this.pdpOchre);
      paddle.position.set(0, -0.004, 0.012);
      pivot.add(paddle);
      g.add(pivot);
      ctrlPaddles.push(pivot);
    }

    // Rotary Address/Data Display Select Knobs on right side of console
    const knobs = [];
    for (const ky of [1.275, 1.222]) {
      const kn = new THREE.Group();
      kn.position.set(0.238, ky, 0.338);
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.018, 12), this.charcoalKey);
      cyl.rotation.x = Math.PI * 0.5;
      kn.add(cyl);
      const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.015, 0.020), this.platinumPlastic);
      ptr.position.y = 0.006;
      kn.add(ptr);
      g.add(kn);
      knobs.push(kn);
    }

    // Lower Rack Bays (y = 0.80 & 0.48): Twin DEC RK05 Removable 14-Inch Disk Cartridge Drives!
    const rkPlatters = [];
    const rkLedMats = [];
    for (const [idx, dy] of [[0, 0.80], [1, 0.48]]) {
      const rk = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.25, 0.028), this.platinumPlastic);
      rk.position.set(0, dy, 0.312);
      g.add(rk);
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.072, 0.018), this.charcoalKey);
      win.position.set(-0.07, dy + 0.015, 0.324);
      g.add(win);
      // Spinning bronze-oxide RK05 disk cartridge edge & hub visible inside smoked window!
      const platter = new THREE.Group();
      platter.position.set(-0.07, dy + 0.015, 0.326);
      const hubBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.016, 0.012), idx === 0 ? this.pdpOchre : this.beigePlastic);
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.022, 0.015), this.pdpPurple);
      marker.position.x = 0.09;
      platter.add(hubBar, marker);
      g.add(platter);
      rkPlatters.push(platter);

      // RK05 illuminated white/amber rocker indicators (PWR, RDY, ON CYL, ACCESS)
      const rMat = new THREE.MeshBasicMaterial({ color: idx === 0 ? '#ffd26a' : '#4a3814' });
      rkLedMats.push(rMat);
      const ind = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.026, 0.014), rMat);
      ind.position.set(0.19, dy + 0.02, 0.328);
      g.add(ind);
    }

    // 4 Authentic PDP-11/45 Operating Modes with real 18-bit octal Switch Register values:
    //  0: 0012700 — Bell Labs UNIX V7 m45.s idle WAIT rotating light-chaser
    //  1: 0173000 — DEC M9301 RK05 Disk Bootstrap -> CMU C.mmp HYDRA Kernel
    //  2: 0777570 — CMU C.mmp 16x16 Crossbar Interprocessor Bus Burst + TU56 DECtape shuttle
    //  3: 0052700 — MAINDEC-11-D0AA CPU ALU Exerciser & Single-Step Inspection
    const modeSpecs = [
      { sr: 0o012700, knob: -0.55, summary: 'DEC PDP-11/45 (SR=012700 · UNIX V7 Idle Loop): classic m45.s dual-bar light chaser ping-ponging across the 16-bit DATA lights.' },
      { sr: 0o173000, knob:  0.00, summary: 'DEC PDP-11/45 (SR=173000 · M9301 RK05 Boot): LOAD ADRS + START thrown — booting CMU C.mmp HYDRA kernel off RK05 Unit 0.' },
      { sr: 0o777570, knob:  0.60, summary: 'DEC PDP-11/45 (SR=777570 · C.mmp Crossbar Burst): 18-bit KERNEL/SUPER/USER relocation lights racing while TU56 DECtape shuttles.' },
      { sr: 0o052700, knob:  1.15, summary: 'DEC PDP-11/45 (SR=052700 · MAINDEC-11-D0AA): stepping Gray-code ALU diagnostics across KB11-A console registers.' },
    ];
    let mode = 0;
    let actionTimer = 0;

    // Initialize SR paddle angles for mode 0
    const getTargetAngle = (bitIdx, srVal) => {
      const bit = 17 - bitIdx;
      return ((srVal >> bit) & 1) ? -0.42 : 0.38; // UP (-0.42) = 1, DOWN (+0.38) = 0
    };

    // -------------------------------------------------------------------------
    // LEVEL A · ROOM BH A55A LANDMARK MINIGAME (?v=162):
    // 1975 Carnegie Mellon C.mmp 16x16 Crossbar (Smp) & DEC PDP-11/45 HYDRA
    // Dmap Octal Relocation & Semaphore Latency Puzzle (Wulf, Bell & Levin)
    // -------------------------------------------------------------------------
    if (isLandmarkA55A) {
      if (this.pdpSilkMat) {
        this.pdpSilkMat.polygonOffset = true;
        this.pdpSilkMat.polygonOffsetFactor = -2;
        this.pdpSilkMat.polygonOffsetUnits = -2;
      }

      const PORT_SPECS = [
        { idx: 0, short: 'MP-03', title: 'PORT A · BANK MP-03', octBank: '03', tauNs: 490, dmas: 3, pfn: '240', colIdx: 0, knobAng: -0.72 },
        { idx: 1, short: 'MP-06', title: 'PORT B · BANK MP-06', octBank: '06', tauNs: 340, dmas: 2, pfn: '510', colIdx: 1, knobAng:  0.00 },
        { idx: 2, short: 'MP-13', title: 'PORT C · BANK MP-13', octBank: '13', tauNs: 165, dmas: 0, pfn: '520', colIdx: 3, knobAng:  0.72 },
      ];

      // 4 18-bit Octal Switch Register presets [MP(2)][PFN(3)][C(1)]:
      //  - 032401: valid check digit (0+3+2+4+0=9 ≡ 1 mod 8) for MP-03, fails Rule 1 (490 ns > 220 ns)
      //  - 065104: valid check digit (0+6+5+1+0=12 ≡ 4 mod 8) for MP-06, fails Rule 1 (340 ns > 220 ns)
      //  - 135200: right bank/PFN (13 / 520) for MP-13, fails Rule 2 check-digit parity (C=0 != 11 mod 8 = 3)
      //  - 135203: unique lock for MP-13 (165 ns <= 220 ns AND 1+3+5+2+0 = 11 ≡ 3 mod 8)!
      const SR_CHOICES = [
        { oct: '032401', val: 0o032401, bank: '03', pfn: '240', chk: 1, knob: -0.65 },
        { oct: '065104', val: 0o065104, bank: '06', pfn: '510', chk: 4, knob: -0.20 },
        { oct: '135200', val: 0o135200, bank: '13', pfn: '520', chk: 0, knob:  0.30 },
        { oct: '135203', val: 0o135203, bank: '13', pfn: '520', chk: 3, knob:  0.80 },
      ];

      const pState = {
        portIdx: 0,
        srIdx: 0,
        probed: [false, false, false],
        quorumLocked: false,
        solved: false,
        probePulseTimer: 0,
        latchTimer: 0,
        faultFlashTimer: 0,
        statusMsg: 'SELECT [1] MP PORT & PULSE [2] EXAM CROSSBAR',
        statusCol: '#fde68a',
        gameRef: null,
      };
      this._resetHooks.push(() => {
        pState.portIdx = 0;
        pState.srIdx = 0;
        pState.probed = [false, false, false];
        pState.quorumLocked = false;
        pState.solved = false;
        pState.statusMsg = 'SELECT [1] MP PORT & PULSE [2] EXAM CROSSBAR';
        pState.statusCol = '#fde68a';
        drawCrossbarScope();
      });

      const isHydraNoteUnlocked = (gm) => {
        const ref = gm || pState.gameRef;
        return Boolean(ref?.hasDiscovery?.('pdp11_a55a_hydra_note'));
      };

      srPaddles.forEach((p, idx) => {
        p.rotation.x = getTargetAngle(idx, SR_CHOICES[0].val);
      });

      // LEFT WING CONSOLE: CMU Smp 16x16 Crossbar Port-Probe Scope & 4x4 Crosspoint LED Matrix
      const leftWing = new THREE.Group();
      leftWing.position.set(-0.66, 0, 0.14);
      leftWing.rotation.y = 0.24;
      g.add(leftWing);

      const lwPed = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.96, 0.44), this.mats.darkIron);
      lwPed.position.set(0, 0.48, 0);
      const lwTop = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.04, 0.48), this.mats.oak);
      lwTop.position.set(0, 0.98, 0.01);
      const lwHood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.24), this.tekBlue);
      lwHood.position.set(0, 1.21, 0.02);
      const lwBezel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.37, 0.024), this.charcoalKey);
      lwBezel.position.set(0, 1.21, 0.145);
      leftWing.add(lwPed, lwTop, lwHood, lwBezel);

      // 3D Rotary Port Selector Switch + 4x4 Smp Crossbar Matrix LEDs + Quorum Lock Jewel on front apron
      const apronBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.12), this.beigePlastic);
      apronBox.position.set(0, 1.045, 0.17);
      leftWing.add(apronBox);

      const portKnobPivot = new THREE.Group();
      portKnobPivot.position.set(-0.18, 1.05, 0.238);
      const pKnobCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.022, 14), this.mats.brass);
      pKnobCyl.rotation.x = Math.PI * 0.5;
      const pKnobBar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.036, 0.026), this.charcoalKey);
      portKnobPivot.add(pKnobCyl, pKnobBar);
      leftWing.add(portKnobPivot);

      const xbarLedMats = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const xm = new THREE.MeshBasicMaterial({ color: '#4a1810' });
          xbarLedMats.push({ r, c, mat: xm });
          const xLed = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 6, 6), xm);
          xLed.position.set(-0.04 + c * 0.028, 1.072 - r * 0.018, 0.236);
          leftWing.add(xLed);
        }
      }

      const quorumJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const quorumJewel = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), quorumJewelMat);
      quorumJewel.position.set(0.18, 1.05, 0.238);
      leftWing.add(quorumJewel);

      const scopeCanv = document.createElement('canvas');
      scopeCanv.width = 544;
      scopeCanv.height = 384;
      const scopeCtx = scopeCanv.getContext('2d');
      const scopeTex = new THREE.CanvasTexture(scopeCanv);
      scopeTex.colorSpace = THREE.SRGBColorSpace;

      const drawCrossbarScope = () => {
        if (!scopeCtx) return;
        const cert = Boolean(pState.quorumLocked || isHydraNoteUnlocked(null));
        const port = PORT_SPECS[pState.portIdx];
        const sr = SR_CHOICES[pState.srIdx];
        const probedCount = pState.probed.filter(Boolean).length;

        scopeCtx.fillStyle = '#0a131a';
        scopeCtx.fillRect(0, 0, 544, 384);
        scopeCtx.strokeStyle = cert ? '#34d399' : '#d6a84f';
        scopeCtx.lineWidth = 5;
        scopeCtx.strokeRect(12, 12, 520, 360);

        scopeCtx.textAlign = 'center';
        scopeCtx.fillStyle = '#f8dfa4';
        scopeCtx.font = 'bold 17.5px Georgia, serif';
        scopeCtx.fillText('CMU C.mmp · Smp 16x16 CROSSBAR PROBE', 272, 44, 480);

        scopeCtx.fillStyle = '#67e8f9';
        scopeCtx.font = 'bold 13px "Courier New", monospace';
        scopeCtx.fillText(`PROCESSOR Pc-07 -> SELECTED: ${port.title}`, 272, 72, 480);

        scopeCtx.strokeStyle = 'rgba(214, 168, 79, 0.36)';
        scopeCtx.lineWidth = 2;
        scopeCtx.beginPath();
        scopeCtx.moveTo(26, 88);
        scopeCtx.lineTo(518, 88);
        scopeCtx.stroke();

        scopeCtx.textAlign = 'left';
        PORT_SPECS.forEach((p, idx) => {
          const ry = 122 + idx * 44;
          const isSel = idx === pState.portIdx;
          scopeCtx.fillStyle = isSel ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.04)';
          scopeCtx.fillRect(26, ry - 23, 492, 34);
          scopeCtx.font = 'bold 13.5px "Courier New", monospace';
          const prefix = isSel ? '>' : ' ';
          if (pState.probed[idx]) {
            scopeCtx.fillStyle = isSel ? '#fde68a' : '#e2e8f0';
            scopeCtx.fillText(
              `${prefix} ${p.short} | TAU = ${p.tauNs} ns (${p.dmas} DMA) | PFN = ${p.pfn}`,
              32,
              ry,
              476
            );
          } else {
            scopeCtx.fillStyle = isSel ? '#93c5fd' : '#94a3b8';
            scopeCtx.fillText(
              `${prefix} ${p.short} | [UNPROBED — PULSE [2] EXAM CROSSBAR]`,
              32,
              ry,
              476
            );
          }
        });

        scopeCtx.strokeStyle = 'rgba(214, 168, 79, 0.36)';
        scopeCtx.beginPath();
        scopeCtx.moveTo(26, 242);
        scopeCtx.lineTo(518, 242);
        scopeCtx.stroke();

        scopeCtx.fillStyle = '#f8fafc';
        scopeCtx.font = 'bold 14px "Courier New", monospace';
        scopeCtx.fillText(`SWITCH REG SR[17:0] : ${sr.oct} (OCTAL)`, 30, 274, 480);

        scopeCtx.fillStyle = cert ? '#6ee7b7' : '#cbd5e1';
        scopeCtx.font = 'bold 13.5px "Courier New", monospace';
        scopeCtx.fillText(
          cert
            ? 'HYDRA KERNEL : CAPABILITY QUORUM LOCKED (Pc-07)'
            : `SURVEYED : ${probedCount}/3 PORTS | THROW [4] LOAD ADRS+START`,
          30,
          306,
          480
        );

        scopeCtx.textAlign = 'center';
        scopeCtx.fillStyle = cert ? '#4ade80' : pState.statusCol;
        scopeCtx.font = 'bold 13.5px "Courier New", monospace';
        scopeCtx.fillText(
          cert && !pState.quorumLocked
            ? '★ CERTIFIED: MP-13 · PFN 520 · SR 135203 ★'
            : pState.statusMsg,
          272,
          346,
          480
        );
        scopeTex.needsUpdate = true;
      };

      drawCrossbarScope();

      const scopeScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.47, 0.33),
        new THREE.MeshStandardMaterial({
          map: scopeTex,
          emissive: '#ffffff',
          emissiveMap: scopeTex,
          emissiveIntensity: 0.46,
          roughness: 0.36,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      scopeScreen.position.set(0, 1.21, 0.177); // +20 mm proud of bezel front face (0.157)
      leftWing.add(scopeScreen);

      // RIGHT WING CONSOLE: 1975 Wulf, Bell & Levin HYDRA / Dmap Relocation Specification Easel
      const rightWing = new THREE.Group();
      rightWing.position.set(0.66, 0, 0.14);
      rightWing.rotation.y = -0.24;
      g.add(rightWing);

      const rwPed = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.96, 0.44), this.mats.darkIron);
      rwPed.position.set(0, 0.48, 0);
      const rwTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.48), this.mats.oak);
      rwTop.position.set(0, 0.98, 0.01);
      const rwFrame = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.026), this.mats.brass);
      rwFrame.position.set(0, 1.21, 0.13);
      rightWing.add(rwPed, rwTop, rwFrame);

      const ruleCanv = document.createElement('canvas');
      ruleCanv.width = 512;
      ruleCanv.height = 368;
      const rCtx = ruleCanv.getContext('2d');
      if (rCtx) {
        rCtx.fillStyle = '#171310';
        rCtx.fillRect(0, 0, 512, 368);
        rCtx.strokeStyle = '#d6a84f';
        rCtx.lineWidth = 5;
        rCtx.strokeRect(12, 12, 488, 344);

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#f8dfa4';
        rCtx.font = 'bold 17.5px Georgia, serif';
        rCtx.fillText('HYDRA / Dmap RELOCATION SPEC (1975)', 256, 44, 452);
        rCtx.fillStyle = '#93c5fd';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('W. A. WULF · C. G. BELL · R. LEVIN (CMU CS)', 256, 70, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.38)';
        rCtx.lineWidth = 2;
        rCtx.beginPath();
        rCtx.moveTo(26, 86);
        rCtx.lineTo(486, 86);
        rCtx.stroke();

        rCtx.textAlign = 'left';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 13.5px "Courier New", monospace';
        rCtx.fillText('RULE 1 — Smp CROSSBAR SEMAPHORE LATENCY:', 28, 118, 452);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('Shared HYDRA capability page requires bus time', 28, 146, 452);
        rCtx.fillStyle = '#6ee7b7';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('TAU_BUS <= 220 ns  (Zero DMA Deadlock)', 28, 174, 452);

        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 13.5px "Courier New", monospace';
        rCtx.fillText('RULE 2 — 6-DIGIT OCTAL DESCRIPTOR SR[17:0]:', 28, 212, 452);
        rCtx.fillStyle = '#67e8f9';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('SR = [MP (2 oct)] [PFN (3 oct)] [C (1 oct)]', 28, 240, 452);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('Check digit C = (sum of first 5 digits) mod 8', 28, 268, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.38)';
        rCtx.beginPath();
        rCtx.moveTo(26, 288);
        rCtx.lineTo(486, 288);
        rCtx.stroke();

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'italic 14px Georgia, serif';
        rCtx.fillText('Probe [1] Port via [2] EXAM, set [3] SR, throw [4]', 256, 316, 452);
        rCtx.fillStyle = '#94a3b8';
        rCtx.font = 'bold 12px "Courier New", monospace';
        rCtx.fillText('CARNEGIE MELLON C.mmp BAY · LEVEL A ROOM A55A', 256, 342, 452);
      }
      const ruleTex = new THREE.CanvasTexture(ruleCanv);
      ruleTex.colorSpace = THREE.SRGBColorSpace;
      const ruleFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.47, 0.335),
        new THREE.MeshStandardMaterial({
          map: ruleTex,
          emissive: '#ffffff',
          emissiveMap: ruleTex,
          emissiveIntensity: 0.34,
          roughness: 0.42,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      ruleFace.position.set(0, 1.21, 0.163); // +20 mm proud of brass frame front face (0.143)
      rightWing.add(ruleFace);

      let prevCertScope = false;
      animators.push((t, dt = 0.016, boost = 1) => {
        if (pState.probePulseTimer > 0) pState.probePulseTimer = Math.max(0, pState.probePulseTimer - dt);
        if (pState.latchTimer > 0) pState.latchTimer = Math.max(0, pState.latchTimer - dt);
        if (pState.faultFlashTimer > 0) pState.faultFlashTimer = Math.max(0, pState.faultFlashTimer - dt);

        const cert = Boolean(pState.quorumLocked || isHydraNoteUnlocked(null));
        if (cert !== prevCertScope) {
          prevCertScope = cert;
          drawCrossbarScope();
        }

        const port = PORT_SPECS[pState.portIdx];
        const sr = SR_CHOICES[pState.srIdx];
        const lerp = Math.min(1, dt * 14.0);

        // Snap all 18 physical Switch Register paddles (SR17..SR00) to the selected 6-digit octal word!
        for (let b = 0; b < 18; b++) {
          const tgt = getTargetAngle(b, sr.val);
          srPaddles[b].rotation.x += (tgt - srPaddles[b].rotation.x) * lerp;
        }
        knobs[0].rotation.z += (sr.knob - knobs[0].rotation.z) * lerp;
        knobs[1].rotation.z += (-sr.knob * 0.7 - knobs[1].rotation.z) * lerp;
        portKnobPivot.rotation.z += (port.knobAng - portKnobPivot.rotation.z) * lerp;

        // Momentary control paddles: EXAM (1) during [2], LOAD ADRS (0) + START (3) during [4]
        ctrlPaddles[1].rotation.x = 0.22 + (pState.probePulseTimer > 0.35 ? 0.46 : 0);
        ctrlPaddles[0].rotation.x = 0.22 + (pState.latchTimer > 0.55 ? 0.46 : 0);
        ctrlPaddles[3].rotation.x = 0.22 + (pState.latchTimer > 0.15 && pState.latchTimer <= 0.55 ? 0.48 : 0);
        ctrlPaddles[2].rotation.x = cert ? 0.16 : 0.36;

        quorumJewelMat.color.set(
          pState.faultFlashTimer > 0 ? '#ef4444' : cert ? '#34d399' : '#d97706'
        );

        // Animate 4x4 Smp Crossbar Matrix LEDs on Left Console
        for (const cell of xbarLedMats) {
          const isTargetCol = cell.c === port.colIdx;
          if (cert) {
            const wave = ((Math.floor(t * 14) + cell.r + cell.c) % 4) === 0;
            cell.mat.color.setHex(isTargetCol || wave ? 0x34d399 : 0x164e3a);
          } else if (isTargetCol && (pState.probed[pState.portIdx] || pState.probePulseTimer > 0)) {
            cell.mat.color.setHex(cell.r < port.dmas ? 0xf97316 : 0x38bdf8);
          } else {
            cell.mat.color.setHex(0x3a140e);
          }
        }

        // Front-panel 18-bit ADDRESS & 16-bit DATA LEDs
        let addrVal = sr.val;
        let dataVal = 0;
        if (cert) {
          const step = Math.floor(t * 24 * boost);
          addrVal = 0o135200 | (step & 0o77);
          dataVal = ((1 << (step % 16)) | (0x8000 >> (step % 16)) | 0x0180) & 0xffff;
        } else if (pState.probePulseTimer > 0) {
          const step = Math.floor(t * 30);
          dataVal = ((step * 0x5bd1) ^ port.tauNs) & 0xffff;
        } else {
          const pos = Math.floor(t * 8 * boost) % 28;
          const shift = pos < 14 ? pos : 28 - pos;
          dataVal = (0b11 << shift) & 0xffff;
        }

        for (let b = 0; b < 18; b++) {
          const bit = 17 - b;
          addrLedMats[b].color.setHex(((addrVal >> bit) & 1) ? 0xff3828 : 0x3a0c09);
          if (b >= 2) {
            const dBit = 15 - (b - 2);
            dataLedMats[b - 2].color.setHex(((dataVal >> dBit) & 1) ? 0xff3828 : 0x3a0c09);
          }
        }
        statusLedMats[0].color.setHex(cert ? 0x34d399 : 0xff3828);
        statusLedMats[1].color.setHex(pState.faultFlashTimer > 0 ? 0xff3828 : 0x3a0c09);
        statusLedMats[2].color.setHex(0xff3828);
        statusLedMats[3].color.setHex(cert ? 0xffc648 : 0xcc281e);

        // TU56 DECtape reels & RK05 disk seek
        const tapeVel = cert
          ? Math.sin(t * 4.2) * 8.0
          : (pState.probePulseTimer > 0 || pState.latchTimer > 0 ? 6.2 : 0.35);
        tapeReels[0].rotation.z += dt * tapeVel;
        tapeReels[1].rotation.z += dt * tapeVel * 1.06;
        tapeReels[2].rotation.z -= dt * tapeVel * 0.45;
        tapeReels[3].rotation.z -= dt * tapeVel * 0.45;

        const seekJit = (cert || pState.probePulseTimer > 0) ? Math.sin(t * 34) * 0.024 : Math.sin(t * 5) * 0.003;
        rkPlatters[0].position.x = -0.07 + seekJit;
        rkPlatters[1].position.x = -0.07 - (cert ? seekJit * 0.75 : 0);
        rkLedMats[0].color.setHex(0xffc648);
        rkLedMats[1].color.setHex(cert ? 0x34d399 : 0x4a3814);
      });

      const wulfBellMemoDoc = {
        id: 'pdp11_a55a_wulf_bell_cmmp_memo',
        from: 'Profs. William A. Wulf & C. Gordon Bell · CMU Computer Science (C.mmp / HYDRA Group)',
        to: 'East Level A Crossbar Bay A55A Operators (Adjacent to A55B Smp Cabinet Archive)',
        date: '1975 C.mmp Engineering Note · Orbit 41,208 Log Printout',
        subject: 'MEMO CS-75-CMMP — Symmetry, Capability Protection & Shared Semaphore Deadlock on Smp',
        salutation: 'Teletype Sheet Tucked Behind the KB11-A Programmer’s Console:',
        body: [
          '1. SIXTEEN MINICOMPUTERS AS ONE SYMMETRIC MULTIPROCESSOR: When we wired sixteen modified PDP-11 processors (Pc 0..15) to sixteen shared memory ports (Mp 0..15) across the Smp 16×16 crossbar switch—documented in the 1975 cabinet photograph hanging next door in Room A55B—skeptics insisted crossbar contention and operating-system locks would choke the machine past four CPUs.',
          '2. WHY DMAP RELOCATION & HYDRA CAPABILITIES WORK: Instead of a monolithic master-slave supervisor, HYDRA treats every kernel object as an unforgeable capability descriptor relocated through Dmap ([MP][PFN][C]). Keeping shared semaphore pages off DMA-saturated banks (TAU_BUS <= 220 ns, like Bank Mp-13’s 165 ns path) and verifying longitudinal octal parity (SR = 135203) lets all sixteen processors cooperate symmetrically without a central dictator.',
          '3. ORBIT 41,208 TELEMETRY FOOTNOTE (Pc-07 LOG): Until 03:30 Station Time, Processor Pc-07’s shared mailbox in Mp-13 logged rock-steady 4-of-4 acoustic trunk parity from Level A Room A27B down the hall. At 03:30:04, when Trunk A4 in Room A27B went quiet, Pc-07 flagged a single local A27B maintenance-access bit rather than an emergency—pointing straight down the Level A corridor to Room A27B, a flag nobody on the 03:49 Quorum checked before boarding Tug #3.',
        ],
        signoff: '— WILLIAM A. WULF & C. GORDON BELL, CARNEGIE-MELLON UNIVERSITY (1975) —',
        postscript: 'Permanently logged in your personal investigation record — readable anytime via [5] without re-keying SR.',
        sourceTitle: 'Retrieved from the KB11-A console tray of the C.mmp PDP-11/45 rack in East Level A Machine Room A55A.',
      };

      const stepPort = (sound, game) => {
        pState.gameRef = game || pState.gameRef;
        pState.portIdx = (pState.portIdx + 1) % PORT_SPECS.length;
        pState.quorumLocked = false;
        const port = PORT_SPECS[pState.portIdx];
        pState.statusMsg = pState.probed[pState.portIdx]
          ? `${port.short}: TAU=${port.tauNs} ns, PFN=${port.pfn} — SET [3] SR`
          : `SELECTED ${port.short} — PULSE [2] EXAM CROSSBAR`;
        pState.statusCol = '#fde68a';
        drawCrossbarScope();
        sound?.playClockTick?.();
        return `Smp 16×16 CROSSBAR SELECTOR -> ${port.title}. ${pState.probed[pState.portIdx] ? `Recorded on scope: TAU_BUS = ${port.tauNs} ns, PFN = ${port.pfn}.` : 'Pulse [2] EXAM Crossbar Probe to measure bus latency TAU_BUS and page frame PFN.'}`;
      };

      const pulseExamProbe = (sound, game) => {
        pState.gameRef = game || pState.gameRef;
        const port = PORT_SPECS[pState.portIdx];
        pState.probed[pState.portIdx] = true;
        pState.quorumLocked = false;
        pState.probePulseTimer = 0.85;
        pState.statusMsg = `PROBED ${port.short}: TAU=${port.tauNs} ns · PFN=${port.pfn} (OCT)`;
        pState.statusCol = '#67e8f9';
        drawCrossbarScope();
        if (sound?.playPDP11Action) sound.playPDP11Action(1);
        else sound?.playLeverClunk?.();
        return `Smp CROSSBAR EXAM PROBE (${port.title}) — Measured crossbar access time TAU_BUS = ${port.tauNs} ns (${port.dmas} active DMA contenders) and octal Page Frame Base PFN = ${port.pfn}.`;
      };

      const stepSwitchReg = (sound, game) => {
        pState.gameRef = game || pState.gameRef;
        pState.srIdx = (pState.srIdx + 1) % SR_CHOICES.length;
        pState.quorumLocked = false;
        const sr = SR_CHOICES[pState.srIdx];
        pState.statusMsg = `SR[17:0] = ${sr.oct} — THROW [4] LOAD ADRS+START`;
        pState.statusCol = '#fde68a';
        drawCrossbarScope();
        sound?.playClockTick?.();
        return `KB11-A 18-BIT SWITCH REGISTER -> SR = ${sr.oct} (octal).`;
      };

      const latchLoadAdrsStart = (sound, game) => {
        pState.gameRef = game || pState.gameRef;
        const port = PORT_SPECS[pState.portIdx];
        const sr = SR_CHOICES[pState.srIdx];
        pState.latchTimer = 0.95;

        if (!pState.probed[pState.portIdx]) {
          pState.faultFlashTimer = 0.7;
          pState.statusMsg = `INTERLOCK: PULSE [2] EXAM ON ${port.short} FIRST!`;
          pState.statusCol = '#fca5a5';
          drawCrossbarScope();
          sound?.playClockTick?.();
          return `UNPROBED CROSSBAR PORT — Pulse [2] EXAM Crossbar Probe on ${port.title} first to read TAU_BUS and PFN before latching Dmap relocation!`;
        }

        if (sr.bank !== port.octBank || sr.pfn !== port.pfn) {
          pState.quorumLocked = false;
          pState.faultFlashTimer = 0.8;
          pState.statusMsg = `DMAP FAULT: SR ${sr.bank}/${sr.pfn} != ${port.octBank}/${port.pfn}`;
          pState.statusCol = '#fca5a5';
          drawCrossbarScope();
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `DMAP RELOCATION MISMATCH (SR = ${sr.oct}) — High octal digits [${sr.bank}][${sr.pfn}] do not match selected ${port.short} bank [${port.octBank}] and probed PFN [${port.pfn}]!`;
        }

        const digits5 = (sr.bank + sr.pfn).split('').map((d) => parseInt(d, 10));
        const sum5 = digits5.reduce((a, b) => a + b, 0);
        const expectedChk = sum5 % 8;
        if (sr.chk !== expectedChk) {
          pState.quorumLocked = false;
          pState.faultFlashTimer = 0.8;
          pState.statusMsg = `PARITY TRAP: C=${sr.chk} != (${sum5} mod 8 = ${expectedChk})`;
          pState.statusCol = '#fca5a5';
          drawCrossbarScope();
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `DMAP CHECK-DIGIT PARITY TRAP (SR = ${sr.oct}) — Octal digit sum (${digits5.join('+')}) = ${sum5} ≡ ${expectedChk} (mod 8), rejecting check digit C = ${sr.chk}!`;
        }

        if (port.tauNs > 220) {
          pState.quorumLocked = false;
          pState.faultFlashTimer = 0.8;
          pState.statusMsg = `BUS DEADLOCK: TAU=${port.tauNs} ns > 220 ns LIMIT`;
          pState.statusCol = '#fb923c';
          drawCrossbarScope();
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `Smp CROSSBAR SEMAPHORE TIMEOUT (${port.short} @ TAU_BUS = ${port.tauNs} ns > 220 ns) — ${port.dmas} active DMA channels stall HYDRA capability lock across the 16×16 crossbar!`;
        }

        pState.solved = true;
        pState.quorumLocked = true;
        pState.statusMsg = '★ CERTIFIED: MP-13 · PFN 520 · SR 135203 ★';
        pState.statusCol = '#4ade80';
        const newlyUnlocked = Boolean(game?.recordDiscovery?.('pdp11_a55a_hydra_note'));
        drawCrossbarScope();
        if (sound?.playDiscoveryMotif) sound.playDiscoveryMotif();
        else if (sound?.playPDP11Action) sound.playPDP11Action(2);

        if (game?.collab) {
          const who = game.travelerName ? ` (${game.travelerName})` : '';
          game.collab.triggerWorldEffect('pdp11_a55a_crossbar', {
            preset: 'hydra_crimson',
            level: 0.94,
            durSec: 420,
            mode: 1,
            floor: 'A',
            room: 'A55A',
            label: 'C.mmp Crossbar HYDRA Lock (A55A)',
            toast: `C.mmp PDP-11/45 in Room A55A${who} synchronized its crossbar lanes — warm ruby-ochre minicomputer glow hums across all 8 decks…`,
            by: game.travelerName || '',
          });
        }
        return `HYDRA CAPABILITY QUORUM LOCKED (PORT C · MP-13 · TAU = 165 ns · SR = 135203) — All 16 C.mmp crossbar lanes synchronize across KB11-A Processor Pc-07, bathing all 8 decks in warm ruby-ochre console light for 7 minutes AND${newlyUnlocked ? ' newly' : ''} releasing Wulf & Bell’s 1975 C.mmp Memo [5]!`;
      };

      const openWulfBellMemo = (sound, game) => {
        pState.gameRef = game || pState.gameRef;
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        if (!isHydraNoteUnlocked(game) && !pState.solved) {
          return 'Wulf & Bell’s 1975 C.mmp Memo is locked in the console tray — probe the Smp crossbar ports [2] and latch a valid HYDRA Dmap descriptor [4] first!';
        }
        if (game?.inspectState?.active) game.closeObjectInspect?.();
        game?.openLetterModal?.(wulfBellMemoDoc);
        return 'Opened William A. Wulf & C. Gordon Bell’s 1975 CMU C.mmp / HYDRA Engineering Memo (CS-75-CMMP).';
      };

      interactables.push({
        x,
        y: y + 1.22,
        z,
        radius: 2.8,
        inspectObj: g,
        label: 'Latch C.mmp 16×16 Crossbar & PDP-11/45 HYDRA Console (A55A)',
        customInspect: {
          fyOffset: 1.18,
          pitch: -0.08,
          dist: 1.50,
          kicker: 'MULTIPROCESSOR CROSSBAR MINIGAME · BAKER A55A',
          title: '1975 CMU C.mmp 16×16 Crossbar & PDP-11/45 HYDRA Console',
          operateLabel: 'Throw LOAD ADRS + START [Space]',
        },
        minigame: {
          id: 'pdp11_a55a',
          fxId: 'pdp11_a55a_crossbar',
          getControls: (game) => {
            pState.gameRef = game || pState.gameRef;
            const port = PORT_SPECS[pState.portIdx];
            const sr = SR_CHOICES[pState.srIdx];
            const fx = game?.collab?.getWorldEffect?.('pdp11_a55a_crossbar');
            const fxActive = Boolean(fx?.active);
            const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
            const noteReady = Boolean(pState.solved || isHydraNoteUnlocked(game));
            const probedCount = pState.probed.filter(Boolean).length;
            const buttons = [
              {
                key: '1',
                label: `Smp Port: ${port.short}`,
                onClick: (s, gm) => stepPort(s, gm),
              },
              {
                key: '2',
                label: pState.probed[pState.portIdx] ? `Re-Probe ${port.short} (Measured)` : 'Pulse EXAM Crossbar',
                onClick: (s, gm) => pulseExamProbe(s, gm),
              },
              {
                key: '3',
                label: `SR[17:0]: ${sr.oct}`,
                onClick: (s, gm) => stepSwitchReg(s, gm),
              },
              {
                key: '4',
                primary: true,
                label: noteReady ? 'Re-Latch HYDRA Quorum' : 'Throw LOAD ADRS + START',
                onClick: (s, gm) => latchLoadAdrsStart(s, gm),
              },
            ];
            if (noteReady) {
              buttons.push({
                key: '5',
                label: 'Read 1975 Wulf & Bell Memo',
                onClick: (s, gm) => openWulfBellMemo(s, gm),
              });
            }
            const rawLine = pState.probed[pState.portIdx]
              ? `${port.short}: TAU=${port.tauNs} ns, PFN=${port.pfn}`
              : `${port.short}: unprobed (press [2])`;
            const sharedTag = fxActive && !noteReady ? ` · [Shared Console Glow (${remSec}s)]` : '';
            return {
              status: noteReady
                ? `HYDRA QUORUM CERTIFIED (${fxActive ? `${remSec}s` : 'Personal Log'}) · MP-13 · SR 135203`
                : `${rawLine} · SR ${sr.oct} (${probedCount}/3 ports probed)${sharedTag}`,
              meter: {
                label: noteReady ? 'HYDRA QUORUM' : 'PORT SURVEY',
                value: noteReady ? 1.0 : Number((0.14 + 0.18 * probedCount).toFixed(2)),
              },
              buttons,
            };
          },
        },
        action: (sound, game) => {
          pState.gameRef = game || pState.gameRef;
          const alreadyZoomed = Boolean(game?.inspectState?.active);
          if (game?.inspectState && !alreadyZoomed) {
            sound?.playClockTick?.();
            return 'CMU C.mmp 16×16 CROSSBAR & PDP-11/45 CONSOLE (LEVEL A · ROOM A55A) — Read the 1975 Wulf & Bell HYDRA / Dmap Specification on the right console: survey [1] Smp Memory Ports with [2] EXAM Crossbar to measure raw TAU_BUS and octal PFN, set [3] 18-bit Switch Register SR = [MP][PFN][C] with check digit C = (sum of 5 digits) mod 8 on a port with TAU_BUS <= 220 ns, then [4] Throw LOAD ADRS + START!';
          }
          return latchLoadAdrsStart(sound, game);
        },
      });
      group.add(g);
      return;
    }

    srPaddles.forEach((p, idx) => { p.rotation.x = getTargetAngle(idx, modeSpecs[0].sr); });

    animators.push((t, dt = 0.016, boost = 1) => {
      if (actionTimer > 0) actionTimer = Math.max(0, actionTimer - dt);
      const spec = modeSpecs[mode];

      // Smoothly snap all 18 Switch Register paddles & selector knobs to current octal pattern!
      const lerp = Math.min(1, dt * 14.0);
      for (let b = 0; b < 18; b++) {
        const tgt = getTargetAngle(b, spec.sr);
        srPaddles[b].rotation.x += (tgt - srPaddles[b].rotation.x) * lerp;
      }
      knobs[0].rotation.z += (spec.knob - knobs[0].rotation.z) * lerp;
      knobs[1].rotation.z += (-spec.knob * 0.7 - knobs[1].rotation.z) * lerp;

      // Depress LOAD ADRS (0) & START (3) momentarily right after interaction
      const dip = actionTimer > 0.65 ? Math.sin(((1.10 - actionTimer) / 0.45) * Math.PI) * 0.48 : 0;
      ctrlPaddles[0].rotation.x = 0.25 + dip;
      ctrlPaddles[3].rotation.x = 0.25 + (actionTimer > 0.35 && actionTimer <= 0.80 ? 0.46 : 0);
      ctrlPaddles[2].rotation.x = mode === 3 ? 0.52 : 0.18;

      // Compute authentic 18-bit ADDRESS & 16-bit DATA light patterns per mode!
      let addrVal = 0;
      let dataVal = 0;
      if (mode === 0) {
        // Classic Unix V7 idle ping-pong chaser in R0!
        const pos = Math.floor(t * 10 * boost) % 28;
        const shift = pos < 14 ? pos : 28 - pos;
        dataVal = (0b11 << shift) & 0xffff;
        addrVal = 0o001476 + ((pos & 1) << 1);
      } else if (mode === 1) {
        const step = Math.floor(t * 18 * boost);
        addrVal = 0o173000 | ((step * 23) & 0o004777);
        dataVal = ((step * 0x5bd1) ^ (step >> 2)) & 0xffff;
      } else if (mode === 2) {
        const step = Math.floor(t * 32 * boost);
        addrVal = ((step * 0x13579) ^ (step << 5)) & 0x3ffff;
        dataVal = ((1 << (step % 16)) | (0x8000 >> (step % 16))) & 0xffff;
      } else {
        const gStep = Math.floor(t * 6 * boost) & 0xffff;
        dataVal = gStep ^ (gStep >> 1); // Gray code
        addrVal = spec.sr | (gStep & 0o77);
      }

      for (let b = 0; b < 18; b++) {
        const bit = 17 - b;
        const onA = (addrVal >> bit) & 1;
        addrLedMats[b].color.setHex(onA ? 0xff3828 : 0x3a0c09);
        if (b >= 2) {
          const dBit = 15 - (b - 2);
          const onD = (dataVal >> dBit) & 1;
          dataLedMats[b - 2].color.setHex(onD ? 0xff3828 : 0x3a0c09);
        }
      }
      // Status LEDs: RUN, PAUSE, MASTER, KERNEL/USER
      statusLedMats[0].color.setHex(mode !== 3 ? 0xff3828 : 0x3a0c09);
      statusLedMats[1].color.setHex(mode === 3 ? 0xff3828 : 0x3a0c09);
      statusLedMats[2].color.setHex(0xff3828);
      statusLedMats[3].color.setHex(mode === 2 && (Math.floor(t * 16) & 1) ? 0xffa428 : 0xcc281e);

      // Animate TU56 DECtape shuttle & RK05 disk pack oscillation/seek
      const tapeVel = mode === 2 ? Math.sin(t * 4.8) * 9.5 : (actionTimer > 0 ? 4.5 : 0.35);
      tapeReels[0].rotation.z += dt * tapeVel;
      tapeReels[1].rotation.z += dt * tapeVel * 1.08;
      tapeReels[2].rotation.z -= dt * tapeVel * 0.4;
      tapeReels[3].rotation.z -= dt * tapeVel * 0.4;

      const seekJit = (mode === 1 || actionTimer > 0) ? Math.sin(t * 38) * 0.025 : Math.sin(t * 6) * 0.004;
      rkPlatters[0].position.x = -0.07 + seekJit;
      rkPlatters[1].position.x = -0.07 - (mode === 2 ? seekJit * 0.8 : 0);
      rkLedMats[0].color.setHex(mode === 1 && (Math.floor(t * 20) & 1) ? 0xffe885 : 0xffc648);
      rkLedMats[1].color.setHex(mode === 2 ? 0xffc648 : 0x4a3814);
    });

    interactables.push({
      x, y: y + 1.25, z, radius: 2.6,
      label: 'Operate DEC PDP-11/45 Programmer\'s Console',
      action: (sound) => {
        mode = (mode + 1) % modeSpecs.length;
        actionTimer = 1.10;
        if (sound && sound.playPDP11Action) sound.playPDP11Action(mode);
        else if (sound) sound.playLeverClunk();
        return modeSpecs[mode].summary;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // K. MICHELSON OPTICAL INTERFEROMETER BENCH
  // -------------------------------------------------------------------------
  buildInterferometerBench(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmark436D = Boolean(opts && opts.isLandmark436D);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Tapped Newport / Gaertner Vibration-Isolated Optical Breadboard + Pneumatic Air-Spring Legs!
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.08, 0.90), this.opticalBreadboardMat);
    slab.position.y = 0.84;
    g.add(slab);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.036, 0.94), this.mats.brass);
    trim.position.y = 0.79;
    g.add(trim);
    for (const [lx, lz] of [[-0.58, -0.36], [0.58, -0.36], [-0.58, 0.36], [0.58, 0.36]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.056, 0.76, 12), this.mats.darkIron);
      leg.position.set(lx, 0.38, lz);
      g.add(leg);
      const isoCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.065, 14), this.mats.brass);
      isoCollar.position.set(lx, 0.70, lz);
      g.add(isoCollar);
    }

    // 2. Multi-Line Coherent / Spectral Light Source (-X) + HV Power Ballast + Iris Pinhole Collimator!
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.10, 0.18), this.tekBlue);
    ballast.position.set(-0.50, 0.93, -0.26);
    g.add(ballast);

    const beamMat = new THREE.MeshBasicMaterial({ color: '#ff2f38', transparent: true, opacity: 0.90 });

    const laserTube = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.38, 16), this.mats.brass);
    laserTube.rotation.z = Math.PI * 0.5;
    laserTube.position.set(-0.46, 0.985, 0);
    g.add(laserTube);
    const plasmaPort = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.090), beamMat);
    plasmaPort.position.set(-0.46, 0.985, 0);
    g.add(plasmaPort);
    for (const px of [-0.58, -0.34]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.10, 8), this.mats.darkIron);
      post.position.set(px, 0.92, 0);
      g.add(post);
    }
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.014, 16), this.charcoalKey);
    iris.rotation.z = Math.PI * 0.5;
    iris.position.set(-0.22, 0.985, 0);
    g.add(iris);

    // 3. Central 45° Half-Silvered Beam-Splitter Plate + Matched Parallel Compensator Plate!
    const splitterBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.024, 18), this.mats.brass);
    splitterBase.position.set(0, 0.892, 0);
    g.add(splitterBase);

    const splitter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.105, 0.014), this.glassSplitter);
    splitter.position.set(-0.015, 0.985, -0.015);
    splitter.rotation.y = Math.PI * 0.25;
    g.add(splitter);

    // Michelson's parallel glass compensator plate (equalizes glass path length in both arms for white-light fringes!)
    const compensator = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.014), this.glassSplitter);
    compensator.position.set(0.045, 0.985, 0.025);
    compensator.rotation.y = Math.PI * 0.25;
    g.add(compensator);

    // 4. North Reference Mirror M2 (-Z) in 3-Screw Kinematic Brass Gimbal!
    const m2Gimbal = new THREE.Group();
    m2Gimbal.position.set(0, 0.985, -0.33);
    const m2Ring = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.026, 18), this.mats.brass);
    m2Ring.rotation.x = Math.PI * 0.5;
    m2Gimbal.add(m2Ring);
    const m2Face = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.008, 18), this.mats.mercury);
    m2Face.rotation.x = Math.PI * 0.5;
    m2Face.position.z = 0.012;
    m2Gimbal.add(m2Face);
    for (const [sx, sy] of [[-0.045, 0.045], [0.045, 0.045], [0, -0.050]]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.036, 8), this.mats.brass);
      screw.rotation.x = Math.PI * 0.5;
      screw.position.set(sx, sy, -0.018);
      m2Gimbal.add(screw);
    }
    g.add(m2Gimbal);
    const m2Post = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.11, 10), this.mats.darkIron);
    m2Post.position.set(0, 0.91, -0.33);
    g.add(m2Post);

    // 5. East Translating Dovetail Stage & Movable Mirror M1 (+X) + 100-Division Vernier Micrometer Drum!
    const dovetailTrack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.10), this.mats.darkIron);
    dovetailTrack.position.set(0.44, 0.891, 0);
    g.add(dovetailTrack);

    const m1Stage = new THREE.Group();
    m1Stage.position.set(0.41, 0.985, 0);
    const m1Sled = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.085), this.mats.brass);
    m1Sled.position.y = -0.058;
    m1Stage.add(m1Sled);
    const m1Ring = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.026, 18), this.mats.brass);
    m1Ring.rotation.z = Math.PI * 0.5;
    m1Stage.add(m1Ring);
    const m1Face = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.008, 18), this.mats.mercury);
    m1Face.rotation.z = Math.PI * 0.5;
    m1Face.position.x = -0.012;
    m1Stage.add(m1Face);
    g.add(m1Stage);

    // Precision Differential Micrometer Screw & Knurled Brass Thimble on far right (+0.58)
    const microBracket = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.075, 0.070), this.mats.darkIron);
    microBracket.position.set(0.555, 0.918, 0);
    g.add(microBracket);
    const microDrum = new THREE.Group();
    microDrum.position.set(0.60, 0.928, 0);
    const thimble = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.078, 16), this.mats.brass);
    thimble.rotation.z = Math.PI * 0.5;
    microDrum.add(thimble);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.048, 0.005), this.charcoalKey);
    microDrum.add(fin);
    const ratchetTip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.032, 10), this.mats.mercury);
    ratchetTip.rotation.z = Math.PI * 0.5;
    ratchetTip.position.x = 0.052;
    microDrum.add(ratchetTip);
    g.add(microDrum);

    // 6. Coherent Optical Beam Segments (Source -> Splitter -> M1 / M2 -> Fringe Screen!)
    const beamIn = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.27, 8), beamMat);
    beamIn.rotation.z = Math.PI * 0.5;
    beamIn.position.set(-0.135, 0.985, 0);
    g.add(beamIn);

    const beamEast = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.41, 8), beamMat);
    beamEast.rotation.z = Math.PI * 0.5;
    beamEast.position.set(0.205, 0.985, 0);
    g.add(beamEast);

    const beamNorth = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.33, 8), beamMat);
    beamNorth.rotation.x = Math.PI * 0.5;
    beamNorth.position.set(0, 0.985, -0.165);
    g.add(beamNorth);

    const beamSouth = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.34, 8), beamMat);
    beamSouth.rotation.x = Math.PI * 0.5;
    beamSouth.position.set(0, 0.985, 0.17);
    g.add(beamSouth);

    // 7. Viewing Ground-Glass Fringe Screen (+Z) + Fringe-Counting Photodiode Readout Box!
    let mode = 0;
    const screenHood = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.036), this.charcoalKey);
    screenHood.position.set(0, 1.01, 0.345);
    g.add(screenHood);
    const brassRing = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.008, 8, 24), this.mats.brass);
    brassRing.position.set(0, 1.01, 0.388);
    g.add(brassRing);
    const baseFringeMat = this.fringeMats[0].clone();
    baseFringeMat.polygonOffset = true;
    baseFringeMat.polygonOffsetFactor = -2;
    baseFringeMat.polygonOffsetUnits = -2;
    const fringeDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), baseFringeMat);
    fringeDisc.position.set(0, 1.01, 0.384); // +21 mm proud of screenHood front face (0.363)
    g.add(fringeDisc);

    const counterBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.13), this.beigePlastic);
    counterBox.position.set(0.28, 0.92, 0.30);
    g.add(counterBox);
    const counterGlowMat = this.mats.plasmaAmber.clone();
    counterGlowMat.polygonOffset = true;
    counterGlowMat.polygonOffsetFactor = -2;
    counterGlowMat.polygonOffsetUnits = -2;
    const counterGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.038), counterGlowMat);
    counterGlow.position.set(0.28, 0.928, 0.385); // +20 mm proud of counterBox front face (0.365)
    g.add(counterGlow);

    let turnTimer = 0;
    let targetM1X = 0.415;
    let targetM2Tilt = 0.0;

    if (isLandmark436D) {
      // --- ATTIC ROOM 436D LANDMARK MINIGAME: 1893 BRASHEAR & MICHELSON INTERFEROMETER ---
      // 1) Rotating 3-Tube Spectral Discharge Turret on left source stage (-0.46, 1.06, 0)
      const turretPivot = new THREE.Group();
      turretPivot.position.set(-0.46, 1.055, 0);
      const turretHub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.030, 14), this.mats.brass);
      turretPivot.add(turretHub);
      const lampColors = ['#ffb424', '#30f27c', '#ff2f38'];
      for (let li = 0; li < 3; li++) {
        const ang = (li * Math.PI * 2) / 3;
        const tube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.072, 10),
          new THREE.MeshStandardMaterial({
            color: lampColors[li],
            emissive: lampColors[li],
            emissiveIntensity: 0.48,
            roughness: 0.25,
          })
        );
        tube.position.set(Math.cos(ang) * 0.045, 0.024, Math.sin(ang) * 0.045);
        turretPivot.add(tube);
      }
      const lockJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const lockJewel = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), lockJewelMat);
      lockJewel.position.set(0, 1.168, 0.345);
      g.add(turretPivot, lockJewel);

      // 2) Left Angled Easel: Brashear Fringe Photometer & Visibility Scope (544×384)
      const leftEasel = new THREE.Group();
      leftEasel.position.set(-0.56, 1.16, -0.34);
      leftEasel.rotation.set(-0.10, 0.28, 0);
      const leftBack = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.36, 0.026), this.mats.brass);
      const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.30, 10), this.mats.darkIron);
      leftLeg.position.set(0, -0.22, -0.02);
      leftEasel.add(leftBack, leftLeg);

      const sCanv = document.createElement('canvas');
      sCanv.width = 544;
      sCanv.height = 384;
      const sCtx = sCanv.getContext('2d');
      const sTex = new THREE.CanvasTexture(sCanv);
      sTex.colorSpace = THREE.SRGBColorSpace;
      const sMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.46, 0.32),
        new THREE.MeshStandardMaterial({
          map: sTex,
          emissive: '#ffffff',
          emissiveMap: sTex,
          emissiveIntensity: 0.34,
          roughness: 0.42,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      sMesh.position.z = 0.035; // +22 mm proud of leftBack front face (+0.013)
      leftEasel.add(sMesh);
      g.add(leftEasel);

      // 3) Right Angled Easel: 1893 Brashear & Michelson Optical Flat Assay Plate (512×368)
      const rightEasel = new THREE.Group();
      rightEasel.position.set(0.56, 1.16, -0.34);
      rightEasel.rotation.set(-0.10, -0.28, 0);
      const rightBack = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.35, 0.026), this.mats.brass);
      const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.30, 10), this.mats.darkIron);
      rightLeg.position.set(0, -0.22, -0.02);
      rightEasel.add(rightBack, rightLeg);

      const rCanv = document.createElement('canvas');
      rCanv.width = 512;
      rCanv.height = 368;
      const rCtx = rCanv.getContext('2d');
      if (rCtx) {
        rCtx.fillStyle = '#181410';
        rCtx.fillRect(0, 0, 512, 368);
        rCtx.strokeStyle = '#d6a84f';
        rCtx.lineWidth = 5;
        rCtx.strokeRect(10, 10, 492, 348);

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#f8dfa4';
        rCtx.font = 'bold 17px Georgia, serif';
        rCtx.fillText('BRASHEAR & MICHELSON · 1893 FLAT ASSAY', 256, 42, 464);
        rCtx.fillStyle = '#93c5fd';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('ALLEGHENY λ/20 SPLITTER & COMPENSATOR BENCH (436D)', 256, 68, 464);

        rCtx.textAlign = 'left';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 1 — FRINGE VISIBILITY CONTRAST:', 26, 106, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('• V = (Imax - Imin)/(Imax + Imin) >= 0.80', 30, 134, 452);
        rCtx.fillText('  (eliminates doublet beat & dispersion wash)', 30, 156, 452);

        rCtx.fillStyle = '#67e8f9';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 2 — FOLDED-ARM ROUND-TRIP LAW:', 26, 198, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('• East beam traverses Mirror M1 TWICE:', 30, 226, 452);
        rCtx.fillStyle = '#bbf7d0';
        rCtx.font = 'bold 15px "Courier New", monospace';
        rCtx.fillText('  OPD = 2 · Δd = ΔN · λ  =>  Δd = (ΔN · λ) / 2', 30, 256, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.45)';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(24, 282, 464, 60);
        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#fcd34d';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('SWEEP [2] TO MEASURE V & RING COUNT ΔN;', 256, 306, 440);
        rCtx.fillText('DIAL M1 TRAVEL Δd [3], THEN LOCK ZERO-OPD [4].', 256, 328, 440);
      }
      const rTex = new THREE.CanvasTexture(rCanv);
      rTex.colorSpace = THREE.SRGBColorSpace;
      const rMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.44, 0.31),
        new THREE.MeshStandardMaterial({
          map: rTex,
          emissive: '#ffffff',
          emissiveMap: rTex,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rMesh.position.z = 0.035;
      rightEasel.add(rMesh);
      g.add(rightEasel);

      const LAMP_SPECS = [
        {
          short: 'Na-D (589.3 nm)',
          title: 'Lamp A · Sodium-D Doublet (589.0 / 589.6 nm)',
          lambdaNm: 589.3,
          lambdaUm: 0.5893,
          vis: 0.24,
          deltaN: 40,
          color: '#ffb424',
          fringeIdx: 1,
          m1Base: 0.448,
        },
        {
          short: 'Hg-198 (546.1 nm)',
          title: 'Lamp B · Mercury-198 Green (546.10 nm)',
          lambdaNm: 546.1,
          lambdaUm: 0.5461,
          vis: 0.58,
          deltaN: 44,
          color: '#30f27c',
          fringeIdx: 2,
          m1Base: 0.428,
        },
        {
          short: 'Cd-Red (643.85 nm)',
          title: 'Lamp C · Michelson Cadmium-Red (643.85 nm)',
          lambdaNm: 643.85,
          lambdaUm: 0.64385,
          vis: 0.94,
          deltaN: 50,
          color: '#ff2f38',
          fringeIdx: 0,
          m1Base: 0.412,
        },
      ];

      // 4 Stage Travel Choices:
      // +11.79 µm (40*0.5893/2 -> Na-D trap), +12.01 µm (44*0.5461/2 -> Hg-198 trap),
      // +16.10 µm (50*0.64385/2 -> WINNING Cd-Red half-wave travel!),
      // +32.19 µm (50*0.64385 -> Classic 2x full-wave overshoot decoy!)
      const STAGE_CHOICES = [
        { um: 11.79, label: '+11.79 µm' },
        { um: 12.01, label: '+12.01 µm' },
        { um: 16.10, label: '+16.10 µm' },
        { um: 32.19, label: '+32.19 µm' },
      ];

      const iState = {
        lampIdx: 0,
        stageIdx: 0,
        swept: [false, false, false],
        solved: false,
        gameRef: null,
      };
      this._resetHooks.push(() => {
        iState.lampIdx = 0;
        iState.stageIdx = 0;
        iState.swept = [false, false, false];
        iState.solved = false;
        syncBench3D(null);
      });

      const isNoteUnlocked = (gm) => Boolean((gm || iState.gameRef)?.hasDiscovery?.('interferometer_436d_brashear_note'));

      const applyDiscMat = (idx) => {
        const src = this.fringeMats[idx] || this.fringeMats[0];
        baseFringeMat.map = src.map;
        baseFringeMat.emissiveMap = src.emissiveMap || src.map;
        baseFringeMat.needsUpdate = true;
      };

      const redrawPhotometerScope = (gm) => {
        if (!sCtx) return;
        const lamp = LAMP_SPECS[iState.lampIdx];
        const stg = STAGE_CHOICES[iState.stageIdx];
        const swept = iState.swept[iState.lampIdx];
        const certified = Boolean(iState.solved || isNoteUnlocked(gm));

        sCtx.fillStyle = '#0d1520';
        sCtx.fillRect(0, 0, 544, 384);
        sCtx.strokeStyle = certified ? '#34d399' : '#d6a84f';
        sCtx.lineWidth = 5;
        sCtx.strokeRect(10, 10, 524, 364);

        sCtx.textAlign = 'center';
        sCtx.fillStyle = '#f8dfa4';
        sCtx.font = 'bold 17px Georgia, serif';
        sCtx.fillText('FRINGE PHOTOMETER & VISIBILITY SCOPE', 272, 42, 496);
        sCtx.fillStyle = lamp.color;
        sCtx.font = 'bold 13.5px "Courier New", monospace';
        sCtx.fillText(lamp.title.toUpperCase(), 272, 70, 496);

        sCtx.textAlign = 'left';
        if (!swept) {
          sCtx.fillStyle = '#fbbf24';
          sCtx.font = 'bold 15px "Courier New", monospace';
          sCtx.fillText('PHOTODIODE COUNTER: UNSWEPT', 30, 122, 480);
          sCtx.fillStyle = '#cbd5e1';
          sCtx.font = '14px "Courier New", monospace';
          sCtx.fillText('• Wavelength λ: ' + lamp.lambdaNm.toFixed(2) + ' nm (' + lamp.lambdaUm.toFixed(5) + ' µm)', 30, 158, 480);
          sCtx.fillText('• Visibility V:  --.--  (press [2] to sweep)', 30, 190, 480);
          sCtx.fillText('• Fringe Count ΔN:  --  rings to zero-OPD', 30, 222, 480);
        } else {
          // Raw measurements ONLY — zero pre-execution pass/fail verdict spoilers (C05)!
          sCtx.fillStyle = '#67e8f9';
          sCtx.font = 'bold 15px "Courier New", monospace';
          sCtx.fillText('RAW INTERFEROGRAM READOUT (MEASURED):', 30, 118, 480);
          sCtx.fillStyle = '#e2e8f0';
          sCtx.font = 'bold 14.5px "Courier New", monospace';
          sCtx.fillText(`• WAVELENGTH λ:      ${lamp.lambdaNm.toFixed(2)} nm (${lamp.lambdaUm.toFixed(5)} µm)`, 30, 154, 480);
          sCtx.fillText(`• VISIBILITY V:      ${lamp.vis.toFixed(2)}`, 30, 188, 480);
          sCtx.fillText(`• RING COUNT ΔN:     ${lamp.deltaN} Haidinger rings`, 30, 222, 480);
        }

        sCtx.fillStyle = '#fde68a';
        sCtx.font = 'bold 14.5px "Courier New", monospace';
        sCtx.fillText(`M1 MICROMETER DIAL [3]:  Δd = ${stg.label}`, 30, 266, 480);

        sCtx.strokeStyle = certified ? 'rgba(52, 211, 153, 0.7)' : 'rgba(148, 163, 184, 0.4)';
        sCtx.lineWidth = 2;
        sCtx.strokeRect(26, 290, 492, 64);
        sCtx.textAlign = 'center';
        if (certified) {
          sCtx.fillStyle = '#6ee7b7';
          sCtx.font = 'bold 14px "Courier New", monospace';
          sCtx.fillText('★ ZERO-OPD ACHROMATIC CENTRAL FRINGE CERTIFIED ★', 272, 316, 468);
          sCtx.fillStyle = '#cbd5e1';
          sCtx.font = '12.5px "Courier New", monospace';
          sCtx.fillText('Cd-Red 643.85 nm · Δd = +16.10 µm · SPINE SHEAR 0.00 µm', 272, 340, 468);
        } else {
          const sweptN = iState.swept.filter(Boolean).length;
          sCtx.fillStyle = '#cbd5e1';
          sCtx.font = '13px "Courier New", monospace';
          sCtx.fillText(`LAMPS SWEPT: ${sweptN}/3 · CHECK V >= 0.80 & Δd = (ΔN·λ)/2`, 272, 316, 468);
          sCtx.fillStyle = '#94a3b8';
          sCtx.fillText('PRESS [4] TO LOCK ZERO-OPD COMPENSATOR DATUM', 272, 340, 468);
        }
        sTex.needsUpdate = true;
      };

      const syncBench3D = (gm) => {
        const lamp = LAMP_SPECS[iState.lampIdx];
        const certified = Boolean(iState.solved || isNoteUnlocked(gm));
        beamMat.color.set(certified ? '#fff4df' : lamp.color);
        applyDiscMat(certified ? 3 : lamp.fringeIdx);
        targetM1X = certified ? 0.388 : lamp.m1Base - iState.stageIdx * 0.008;
        targetM2Tilt = iState.lampIdx === 1 && !certified ? 0.045 : 0.0;
        redrawPhotometerScope(gm);
      };
      syncBench3D(null);

      const brashearMemo = CANONICAL_ANTIQUITY_DOCS.interferometer_436d_brashear_michelson_memo;

      const stepLamp = (sound, gm) => {
        iState.gameRef = gm || iState.gameRef;
        iState.lampIdx = (iState.lampIdx + 1) % LAMP_SPECS.length;
        turnTimer = 0.45;
        sound?.playLeverClunk?.() || sound?.playClockTick?.();
        syncBench3D(gm);
        const lamp = LAMP_SPECS[iState.lampIdx];
        return `Swung spectral discharge turret to ${lamp.title}. Press [2] to sweep the photodiode fringe counter.`;
      };

      const sweepPhotometer = (sound, gm) => {
        iState.gameRef = gm || iState.gameRef;
        iState.swept[iState.lampIdx] = true;
        turnTimer = 0.85;
        sound?.playInterferometerAction?.(iState.lampIdx) || sound?.playClockTick?.();
        syncBench3D(gm);
        const lamp = LAMP_SPECS[iState.lampIdx];
        return `Swept Haidinger interferogram on ${lamp.short} — λ = ${lamp.lambdaNm.toFixed(2)} nm, measured fringe visibility V = ${lamp.vis.toFixed(2)}, ring count to center ΔN = ${lamp.deltaN}.`;
      };

      const stepMicrometer = (sound, gm) => {
        iState.gameRef = gm || iState.gameRef;
        iState.stageIdx = (iState.stageIdx + 1) % STAGE_CHOICES.length;
        turnTimer = 0.65;
        sound?.playClockTick?.();
        syncBench3D(gm);
        return `Dialed movable mirror M1 differential micrometer screw to Δd = ${STAGE_CHOICES[iState.stageIdx].label}.`;
      };

      const lockZeroOpd = (sound, gm) => {
        iState.gameRef = gm || iState.gameRef;
        const lamp = LAMP_SPECS[iState.lampIdx];
        const stg = STAGE_CHOICES[iState.stageIdx];
        if (!iState.swept[iState.lampIdx]) {
          sound?.playClockTick?.();
          return `UNSWEPT INTERFEROMETER ARM — Press [2] to sweep the fringe photometer on ${lamp.short} before locking the zero-OPD compensator!`;
        }
        if (lamp.vis < 0.80) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `LOW FRINGE VISIBILITY CONTRAST — ${lamp.short} measured V = ${lamp.vis.toFixed(2)} (< 0.80 coherence threshold; ${iState.lampIdx === 0 ? 'Sodium D1/D2 doublet beats wash out the central fringe' : 'uncompensated dispersion blurs the zero-OPD packet'}). Survey another spectral lamp!`;
        }
        if (Math.abs(stg.um - 32.19) < 0.05) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return 'FOLDED-ARM 2× OVERSHOOT TRAP — Dialing Δd = +32.19 µm (= ΔN · λ) moves the folded round-trip path by 2 · Δd = +64.39 µm (100 fringes!), overshooting zero-OPD by +16.10 µm. Divide ΔN · λ by 2!';
        }
        if (Math.abs(stg.um - 16.10) > 0.05) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `RESIDUAL OPD MISMATCH — At λ = 643.85 nm and ΔN = 50 rings, Δd = ${stg.label} leaves ${Math.abs(50 - (2 * stg.um) / 0.64385).toFixed(1)} un-nulled Haidinger rings across the crosshair. Compute Δd = (ΔN · λ) / 2!`;
        }

        iState.solved = true;
        const newlyUnlocked = Boolean(gm?.recordDiscovery?.('interferometer_436d_brashear_note'));
        const whoIfm = gm?.travelerName ? ` (${gm.travelerName})` : '';
        gm?.collab?.triggerWorldEffect?.('interferometer_436d_cadmium', {
          preset: 'cadmium_fringe',
          durSec: 420,
          floor: '4',
          room: '436D',
          label: 'Brashear–Michelson Central Fringe Lock (436D)',
          toast: `Attic Optics Lab 436D${whoIfm} locked the central white-light fringe — crisp optical clarity steadies the ridge…`,
          by: gm?.travelerName || '',
        });
        turnTimer = 1.1;
        syncBench3D(gm);
        sound?.playDiscoveryMotif?.() || sound?.playInterferometerAction?.(3) || sound?.playClockTick?.();
        return `ZERO-OPD ACHROMATIC CENTRAL FRINGE LOCKED${newlyUnlocked ? ' [Discovery Logged]' : ''} — Advancing M1 by Δd = (50 × 0.64385 µm) / 2 = +16.10 µm under Cadmium-Red (V = 0.94) locks the central white-light fringe within λ/20! Press [5] to read the 1893 Brashear & Michelson flat assay.`;
      };

      const openBrashearMemo = (sound, gm) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        gm?.openLetterModal?.(brashearMemo);
        return 'Opened John A. Brashear & Albert A. Michelson’s 1893 λ/20 Optical Flat Assay & Attic Spine Log (436D).';
      };

      animators.push((t, dt = 0.016) => {
        if (turnTimer > 0) {
          turnTimer = Math.max(0, turnTimer - dt);
          microDrum.rotation.x += dt * 11.0;
        }
        const goalTurret = -(iState.lampIdx * Math.PI * 2) / 3;
        turretPivot.rotation.y += (goalTurret - turretPivot.rotation.y) * Math.min(1, dt * 8.0);
        m1Stage.position.x += (targetM1X - m1Stage.position.x) * Math.min(1, dt * 7.5);
        const lenE = Math.max(0.1, m1Stage.position.x - 0.01);
        beamEast.scale.y = lenE / 0.41;
        beamEast.position.x = lenE * 0.5;
        m2Gimbal.rotation.y += (targetM2Tilt - m2Gimbal.rotation.y) * Math.min(1, dt * 8.0);
        beamMat.opacity = 0.84 + 0.12 * Math.sin(t * 7.5 + x);
        const certified = Boolean(iState.solved || isNoteUnlocked(null));
        lockJewelMat.color.set(certified ? '#34d399' : '#d97706');
      });

      interactables.push({
        x,
        y: y + 1.06,
        z,
        radius: 2.6,
        inspectObj: g,
        label: 'Calibrate Brashear–Michelson Zero-OPD Interferometer (436D)',
        customInspect: {
          fyOffset: 1.04,
          pitch: -0.16,
          dist: 1.24,
          kicker: 'FOLDED-ARM OPTICAL INTERFEROMETRY · ATTIC LAB 436D',
          title: '1893 Brashear & Michelson λ/20 Fringe Interferometer',
          operateLabel: 'Lock Zero-OPD Compensator [Space]',
        },
        minigame: {
          id: 'interferometer_436d',
          fxId: 'interferometer_436d_cadmium',
          getControls: (game) => {
            iState.gameRef = game || iState.gameRef;
            const lamp = LAMP_SPECS[iState.lampIdx];
            const stg = STAGE_CHOICES[iState.stageIdx];
            const fx = game?.collab?.getWorldEffect?.('interferometer_436d_cadmium');
            const fxActive = Boolean(fx?.active);
            const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
            const noteReady = Boolean(iState.solved || isNoteUnlocked(game));
            const sweptCount = iState.swept.filter(Boolean).length;
            const buttons = [
              {
                key: '1',
                label: `Lamp: ${lamp.short}`,
                onClick: (s, gm) => stepLamp(s, gm),
              },
              {
                key: '2',
                label: iState.swept[iState.lampIdx] ? `Re-Sweep ${lamp.short} (Measured)` : 'Sweep Fringe Photometer',
                onClick: (s, gm) => sweepPhotometer(s, gm),
              },
              {
                key: '3',
                label: `M1 Travel Δd: ${stg.label}`,
                onClick: (s, gm) => stepMicrometer(s, gm),
              },
              {
                key: '4',
                primary: true,
                label: noteReady ? 'Re-Lock Zero-OPD Fringe' : 'Lock Zero-OPD Compensator',
                onClick: (s, gm) => lockZeroOpd(s, gm),
              },
            ];
            if (noteReady) {
              buttons.push({
                key: '5',
                label: 'Read 1893 Brashear Flat Note',
                onClick: (s, gm) => openBrashearMemo(s, gm),
              });
            }
            const rawLine = iState.swept[iState.lampIdx]
              ? `${lamp.short}: V=${lamp.vis.toFixed(2)}, ΔN=${lamp.deltaN}`
              : `${lamp.short}: unswept (press [2])`;
            const sharedTag = fxActive && !noteReady ? ` · [Shared Cadmium Glow (${remSec}s)]` : '';
            return {
              status: noteReady
                ? `ZERO-OPD FRINGE LOCKED (${fxActive ? `${remSec}s` : 'Personal Log'}) · Cd-Red · Δd = +16.10 µm`
                : `${rawLine} · Δd ${stg.label} (${sweptCount}/3 lamps swept)${sharedTag}`,
              meter: {
                label: noteReady ? 'ZERO-OPD LOCK' : 'LAMP SURVEY',
                value: noteReady ? 1.0 : Number((0.15 + 0.18 * sweptCount).toFixed(2)),
              },
              buttons,
            };
          },
        },
        action: (sound, game) => {
          iState.gameRef = game || iState.gameRef;
          const alreadyZoomed = Boolean(game?.inspectState?.active);
          if (game?.inspectState && !alreadyZoomed) {
            sound?.playClockTick?.();
            syncBench3D(game);
            return 'BRASHEAR & MICHELSON FOLDED-ARM INTERFEROMETER (ATTIC 436D) — Use [1] to select a spectral discharge lamp, [2] to sweep raw fringe visibility V and Haidinger ring count ΔN, [3] to dial movable mirror M1 travel Δd = (ΔN · λ) / 2, and [4] to lock the zero-OPD central fringe.';
          }
          return lockZeroOpd(sound, game);
        },
      });
      group.add(g);
      return;
    }

    const modes = [
      {
        color: '#ff2f38',
        m1X: 0.415,
        m2Tilt: 0.0,
        msg: 'Michelson Interferometer [`632.8 nm` He–Ne Laser]: Differential micrometer advances M1 by `+12.66 µm` — 40 concentric Haidinger rings expand past the crosshair!',
      },
      {
        color: '#ffb424',
        m1X: 0.452,
        m2Tilt: 0.0,
        msg: 'Michelson Interferometer [`589.0 / 589.6 nm` Sodium-D Doublet]: Path difference hits the `Δλ = 0.60 nm` beat node where D₁ and D₂ fringes wash each other out!',
      },
      {
        color: '#30f27c',
        m1X: 0.430,
        m2Tilt: 0.055,
        msg: 'Michelson Interferometer [`546.1 nm` Mercury-198 · Fizeau Wedge]: Kinematic gimbal screw tilts reference mirror M2, resolving straight localized Fizeau wedge fringes!',
      },
      {
        color: '#fff4df',
        m1X: 0.388,
        m2Tilt: 0.0,
        msg: 'Michelson Interferometer [Zero-OPD `Δd = 0.00 µm` White-Light Lock]: Compensator plate equalizes dispersion — locking the central achromatic fringe flanked by Newton rainbows!',
      },
    ];

    animators.push((t, dt = 0.016) => {
      if (turnTimer > 0) {
        turnTimer = Math.max(0, turnTimer - dt);
        microDrum.rotation.x += dt * 11.0;
      }
      m1Stage.position.x += (targetM1X - m1Stage.position.x) * Math.min(1, dt * 7.5);
      // Adjust East beam length to meet M1's mirror surface cleanly!
      const lenE = Math.max(0.1, m1Stage.position.x - 0.01);
      beamEast.scale.y = lenE / 0.41;
      beamEast.position.x = lenE * 0.5;

      m2Gimbal.rotation.y += (targetM2Tilt - m2Gimbal.rotation.y) * Math.min(1, dt * 8.0);
      beamMat.opacity = 0.84 + 0.12 * Math.sin(t * 7.5 + x);
    });

    interactables.push({
      x, y: y + 1.02, z, radius: 2.5,
      inspectObj: g,
      label: 'Turn Interferometer Micrometer Screw',
      customInspect: {
        fyOffset: 0.99,
        pitch: -0.22,
        dist: 0.98,
        kicker: 'PRECISION INTERFEROMETRY · HALF-SILVERED SPLITTER & COMPENSATOR BENCH',
        title: 'Michelson Optical Interferometer Bench',
        operateLabel: 'Turn Vernier Micrometer / Swap Source [Space]',
      },
      action: (sound) => {
        mode = (mode + 1) % this.fringeMats.length;
        const m = modes[mode];
        const src = this.fringeMats[mode];
        baseFringeMat.map = src.map;
        baseFringeMat.emissiveMap = src.emissiveMap || src.map;
        baseFringeMat.needsUpdate = true;
        beamMat.color.set(m.color);
        targetM1X = m.m1X;
        targetM2Tilt = m.m2Tilt;
        turnTimer = 0.85;

        if (sound && typeof sound.playInterferometerAction === 'function') {
          sound.playInterferometerAction(mode);
        } else if (sound) {
          sound.playClockTick();
        }
        return m.msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // L. 9-TRACK ARCHIVAL MAGNETIC TAPE CANNISTER RACK
  // -------------------------------------------------------------------------
  buildMagneticTapeRack(x, y, z, yaw, group, interactables, rand = () => 0.5, animators = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Twin-Section Data-Center 9-Track Magnetic Tape Library + Built-In Vacuum-Column Verifier!
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.62, 0.42), this.mats.darkIron);
    frame.position.y = 0.81;
    g.add(frame);

    // Left Half (-X): 3 Wire-Divider Shelves Holding 12 Hanging 10.5" Seal-Band Tape Canisters!
    const canisterColors = [this.crimsonSeal, this.tekBlue, this.pdpOchre, this.beigePlastic];
    const pullableReels = [];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 0.36 + shelf * 0.46;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.024, 0.38), this.mats.brass);
      bar.position.set(-0.23, sy - 0.16, 0.02);
      g.add(bar);
      for (let slot = 0; slot < 4; slot++) {
        const rx = -0.42 + slot * 0.12;
        const rGrp = new THREE.Group();
        rGrp.position.set(rx, sy, 0.04);
        const reel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.132, 0.132, 0.034, 18),
          canisterColors[(shelf * 2 + slot) % canisterColors.length]
        );
        reel.rotation.z = Math.PI * 0.5 + (rand() - 0.5) * 0.04;
        rGrp.add(reel);
        const latch = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.032, 0.042), this.petWhiteSteel);
        latch.position.set(0, 0.125, 0.045);
        rGrp.add(latch);
        g.add(rGrp);
        if (slot === 2 || (shelf === 2 && slot === 0)) {
          pullableReels.push({ grp: rGrp, curZ: 0.04, targetZ: 0.04 });
        }
      }
    }

    // 2. Right Half (+X): IBM 2420 / DEC TU77 9-Track Vacuum-Column Verification Transport!
    const drivePanel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.48, 0.03), this.ibmBlueSteel);
    drivePanel.position.set(0.25, 0.81, 0.205);
    g.add(drivePanel);

    // Upper Reel Bay with Supply (Top) & Take-Up (Middle) 10.5" Open-Window Reels!
    const reelWell = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.68, 0.02), this.charcoalKey);
    reelWell.position.set(0.25, 1.18, 0.218);
    g.add(reelWell);

    const supplyReel = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.022, 22), this.tapeReelMats[0]);
    supplyReel.rotation.x = Math.PI * 0.5;
    supplyReel.position.set(0.25, 1.35, 0.232);
    g.add(supplyReel);

    const takeupReel = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.022, 22), this.tapeReelMats[1]);
    takeupReel.rotation.x = Math.PI * 0.5;
    takeupReel.position.set(0.25, 1.03, 0.232);
    g.add(takeupReel);

    // 9-Track Flux Read/Write Head & Capstan Block between Reels
    const headBlock = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.032), this.mats.mercury);
    headBlock.position.set(0.36, 1.19, 0.232);
    g.add(headBlock);

    // Lower Twin Glass Vacuum Buffer Columns (`vacLoopL`, `vacLoopR`)!
    const vacLoops = [];
    for (const [vx, idx] of [[0.14, 0], [0.36, 1]]) {
      const colWell = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.46, 0.022), this.nextMagnesium);
      colWell.position.set(vx, 0.54, 0.218);
      g.add(colWell);
      const tapeLoop = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.22, 0.012),
        new THREE.MeshStandardMaterial({ color: '#3b2418', roughness: 0.5 })
      );
      tapeLoop.position.set(vx, 0.62, 0.228);
      g.add(tapeLoop);
      const colGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.082, 0.45), this.glassSplitter);
      colGlass.position.set(vx, 0.54, 0.236);
      g.add(colGlass);
      vacLoops.push({ mesh: tapeLoop, phase: idx * 1.9 });
    }

    // Smoked Dust Cover over Upper Reel Bay + Illuminated `ONLINE` / `6250 BPI` / `WRT PROT` Indicators!
    const dustDoor = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.69, 0.014), this.glassSplitter);
    dustDoor.position.set(0.25, 1.18, 0.252);
    g.add(dustDoor);

    const statusLeds = [];
    const ledCols = ['#38f278', '#ffb830', '#48d8ff', '#ff4840'];
    for (let li = 0; li < 4; li++) {
      const lm = new THREE.MeshBasicMaterial({ color: ledCols[li] });
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.024, 0.014), lm);
      btn.position.set(0.10 + li * 0.095, 0.81, 0.225);
      g.add(btn);
      statusLeds.push(lm);
    }

    const runs = [
      {
        reelMat: 0,
        rate: 7.5,
        pullIdx: 0,
        msg: '9-Track Magnetic Tape Archive [CMU-10A `IPL-V CHESS` · `1600 BPI` PE]: Vacuum columns draw slack — verifying Newell, Shaw & Simon’s 1968 tournament game trees (`0` parity errors)!',
      },
      {
        reelMat: 1,
        rate: 9.2,
        pullIdx: 1,
        msg: '9-Track Magnetic Tape Archive [`SPICE LISP SYS` · `6250 BPI` GCR]: Group-Coded Recording stream verifies Scott Fahlman’s Common Lisp core image & Whole-Earth bboard backup!',
      },
      {
        reelMat: 2,
        rate: 6.8,
        pullIdx: 2,
        msg: '9-Track Magnetic Tape Archive [`C.mmp / HYDRA` · `16×PDP-11` Crash Dump]: Inter-record-gap stepper reads Bill Wulf’s capability-kernel crossbar trace!',
      },
      {
        reelMat: 3,
        rate: -14.0,
        pullIdx: 3,
        msg: '9-Track Magnetic Tape Archive [`W3VC SATURN TELEMETRY` · High-Speed BOT Rewind]: Aluminum reflective Beginning-of-Tape foil marker flashes past the optical sensor!',
      },
    ];

    let mode = 3;
    let burstTimer = 0;

    if (animators) {
      animators.push((t, dt = 0.016, boost = 1) => {
        if (burstTimer > 0) burstTimer = Math.max(0, burstTimer - dt);
        const r = runs[mode];
        // Start-stop inter-record-gap stutter during active verification, or continuous scream on rewind!
        const irgGate = mode === 3 ? 1.0 : (Math.sin(t * 9.5) > -0.25 ? 1.0 : 0.08);
        const spd = (burstTimer > 0 ? r.rate * 1.25 : r.rate * 0.35) * irgGate * boost;

        supplyReel.rotation.y += dt * spd;
        takeupReel.rotation.y += dt * spd * 1.16;

        // Pneumatic vacuum-column tape loops bob dynamically as capstan accelerates & decelerates!
        for (let i = 0; i < vacLoops.length; i++) {
          const vl = vacLoops[i];
          const bob = Math.sin(t * (burstTimer > 0 ? 14.0 : 3.2) + vl.phase) * (burstTimer > 0 ? 0.065 : 0.022);
          vl.mesh.position.y = 0.56 + bob;
          vl.mesh.scale.y = 1.0 - bob * 1.8;
        }

        for (const pr of pullableReels) {
          pr.curZ += (pr.targetZ - pr.curZ) * Math.min(1, dt * 7.5);
          pr.grp.position.z = pr.curZ;
        }
        statusLeds[1].color.setHex(irgGate > 0.5 ? 0xffc838 : 0x583c0c);
      });
    }

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      inspectObj: g,
      label: 'Inspect 9-Track Magnetic Tape Archive',
      customInspect: {
        fyOffset: 1.02,
        pitch: -0.06,
        dist: 1.12,
        kicker: 'CMU COMPUTATION CENTER · 10.5-INCH 1600/6250 BPI VACUUM-COLUMN TAPE ARCHIVE',
        title: '9-Track Magnetic Tape Rack & Verifier',
        operateLabel: 'Mount & Verify Next Reel [Space]',
      },
      action: (sound) => {
        mode = (mode + 1) % runs.length;
        const r = runs[mode];
        supplyReel.material = this.tapeReelMats[r.reelMat];
        pullableReels.forEach((pr, idx) => {
          pr.targetZ = idx === (r.pullIdx % pullableReels.length) ? 0.13 : 0.04;
        });
        burstTimer = 1.35;

        if (sound && typeof sound.playMagneticTapeAction === 'function') {
          sound.playMagneticTapeAction(mode);
        } else if (sound) {
          sound.playPageTurn();
        }
        return r.msg;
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
      'Perceptual Chunking in Chess — 5-Second Recall Trials (Chase & Simon, 1973)',
      'ACT-R & Soar Unified Cognitive Production Cycle (Baker Hall 3rd Floor)',
      'Hearsay-II Continuous-Speech Blackboard Architecture (Raj Reddy et al., 1975)',
      'Molecular Beam Magnetic Deflection Bench (Otto Stern & Estermann, 1936)',
      'HiTech & Deep Thought 64-Chip VLSI Alpha–Beta Pipeline (CMU, 1988)',
      'CMU Navlab 1 Autonomous Sensor-to-Steering Architecture (1986)',
      'C.mmp 16×16 Crossbar Symmetric Multiprocessor Schematic (Wulf & Bell, 1975)',
      'CMU Mach 2.5 Microkernel IPC Port & External Pager Topology (1987)',
      'TETRAD / PC Algorithm Automated Causal Discovery Graph (Baker Hall 135)',
      'CMU Spice Lisp / Common Lisp 32-Bit Tagged Object Architecture (1982)',
      'W3VC Porter Hall Sputnik 1 20.005 MHz Doppler Curve (Oct 5, 1957)',
      'Guastavino Herringbone Terracotta Vault Catenary Thrust Line (1914)',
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

  // -------------------------------------------------------------------------
  // N. CMU ANDREW "3M" / SUN WORKSTATION (19" MegaPixel Landscape Display)
  // -------------------------------------------------------------------------
  buildAndrewWorkstation(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Wide university computer-cluster desk
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 0.72), this.mats.oak);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.55, -0.30], [0.55, -0.30], [-0.55, 0.30], [0.55, 0.30]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.75, 0.055), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // Iconic flat "pizza-box" Sun-3 / IBM RT CPU enclosure + external SCSI AFS Venus Cache "Shoebox" drive
    const pizzaBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.068, 0.44), this.platinumPlastic);
    pizzaBox.position.set(-0.09, 0.81, -0.06);
    g.add(pizzaBox);
    const cpuLedMat = new THREE.MeshBasicMaterial({ color: '#38ff9c' });
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), cpuLedMat);
    led.position.set(0.10, 0.81, 0.162);
    g.add(led);

    // External SCSI AFS Cache Shoebox + ThickNet AUI transceiver LEDs on right rear of desk
    const shoebox = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.145, 0.32), this.platinumPlastic);
    shoebox.position.set(0.31, 0.848, -0.08);
    g.add(shoebox);
    const sbGrille = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.012), this.charcoalKey);
    sbGrille.position.set(0.31, 0.848, 0.078);
    g.add(sbGrille);
    const afsLedMat = new THREE.MeshBasicMaterial({ color: '#4a2b08' });
    const netLedMat = new THREE.MeshBasicMaterial({ color: '#1e5c2e' });
    const afsLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.007, 0.008), afsLedMat);
    afsLed.position.set(0.255, 0.892, 0.084);
    const netLed = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.007, 0.008), netLedMat);
    netLed.position.set(0.280, 0.892, 0.084);
    g.add(afsLed, netLed);

    // Big 19-inch high-resolution 1-bit MegaPel CRT on articulated tilt-swivel neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.06, 12), this.charcoalKey);
    neck.position.set(-0.09, 0.87, -0.06);
    g.add(neck);

    const monTilt = new THREE.Group();
    monTilt.position.set(-0.09, 1.09, -0.06);
    g.add(monTilt);
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.41, 0.42), this.platinumPlastic);
    monTilt.add(mon);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.36, 0.02), this.charcoalKey);
    bezel.position.set(0, 0, 0.205);
    monTilt.add(bezel);

    let appIdx = 0;
    let animTimer = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.41, 0.32), this.andrewScreenMats[0]);
    crt.position.set(0, 0, 0.218);
    monTilt.add(crt);

    // Wide Unix keyboard + articulated 3-button Mouse Systems optical mouse on reflective grid pad
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.028, 0.16), this.platinumPlastic);
    kb.position.set(-0.10, 0.79, 0.22);
    kb.rotation.x = 0.08;
    g.add(kb);
    const keys = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.115), this.charcoalKey);
    keys.position.set(-0.10, 0.806, 0.22);
    keys.rotation.x = 0.08;
    g.add(keys);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.006, 0.23), this.tekBlue);
    pad.position.set(0.31, 0.778, 0.21);
    g.add(pad);
    const mouseGrp = new THREE.Group();
    mouseGrp.position.set(0.31, 0.794, 0.21);
    const mouseBody = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.024, 0.102), this.platinumPlastic);
    mouseGrp.add(mouseBody);
    // 3 distinct Mouse Systems optical buttons (Left, Middle 'wm' menu button, Right!)
    const mBtns = [];
    for (let b = 0; b < 3; b++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.017, 0.006, 0.030), this.charcoalKey);
      btn.position.set(-0.020 + b * 0.020, 0.013, -0.030);
      mouseGrp.add(btn);
      mBtns.push(btn);
    }
    g.add(mouseGrp);

    animators.push((t, dt = 0.016) => {
      if (animTimer > 0) {
        animTimer = Math.max(0, animTimer - dt);
        const p = 1.0 - animTimer / 1.05;
        // Glide 3-button optical mouse across grid pad & depress middle 'wm' button!
        mouseGrp.position.x = 0.31 + Math.sin(p * Math.PI * 2) * 0.032;
        mouseGrp.position.z = 0.21 - Math.sin(p * Math.PI) * 0.036;
        mBtns[1].position.y = 0.013 - (p < 0.28 ? 0.0035 : 0);
        monTilt.rotation.y = Math.sin(p * Math.PI) * 0.035;
        // Blink Venus/AFS SCSI cache amber LED & campus Ethernet packet LED
        const fast = (Math.floor(t * 28) & 1) === 0;
        afsLedMat.color.setHex(fast ? 0xffa828 : 0x4a2b08);
        netLedMat.color.setHex(!fast ? 0x3eff78 : 0x184824);
      } else {
        mouseGrp.position.set(0.31, 0.794, 0.21);
        mBtns[1].position.y = 0.013;
        monTilt.rotation.y = 0;
        afsLedMat.color.setHex(0x4a2b08);
        netLedMat.color.setHex((Math.floor(t * 3) & 1) ? 0x2bd860 : 0x184824);
      }
    });

    const summaries = [
      'CMU Andrew Workstation (19" MegaPel · ATK ez): editing "/afs/andrew.cmu.edu/usr/simon/notes.ez" with embedded wavelet inset.',
      'CMU Andrew Workstation (Messages · Nathaniel Borenstein): multimedia bboard post with live ATK pushbutton in cmu.dietrich.evacuation.',
      'CMU Andrew Workstation (bush & AFS Vice/Venus): "vos examine user.simon" reports BAKER-VICE2 online across 10,000 years.',
      'CMU Andrew Workstation (ATK zip & wm menu): middle-button cascading card menu over Baker-Porter corridor slope CAD drawing.',
    ];

    interactables.push({
      x, y: y + 1.1, z, radius: 2.5,
      label: 'Operate CMU Andrew "3M" Workstation (wm / AFS)',
      action: (sound) => {
        appIdx = (appIdx + 1) % this.andrewScreenMats.length;
        crt.material = this.andrewScreenMats[appIdx];
        animTimer = 1.05;
        if (sound && sound.playAndrewWorkstationAction) sound.playAndrewWorkstationAction(appIdx);
        else if (sound) sound.playClockTick();
        return summaries[appIdx];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // O. TEKTRONIX 4014 DIRECT-VIEW STORAGE-TUBE VECTOR GRAPHICS TERMINAL
  // -------------------------------------------------------------------------
  buildTektronix4014(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Signature Tektronix rolling pedestal desk + deep Tektronix blue upper display hood
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.68, 0.58), this.platinumPlastic);
    ped.position.set(0, 0.36, -0.04);
    g.add(ped);
    for (const [cx, cz] of [[-0.28, -0.26], [0.28, -0.26], [-0.28, 0.22], [0.28, 0.22]]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.024, 10), this.charcoalKey);
      wheel.rotation.z = Math.PI * 0.5;
      wheel.position.set(cx, 0.025, cz);
      g.add(wheel);
    }
    const deskLip = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.06, 0.78), this.beigePlastic);
    deskLip.position.set(0, 0.73, 0.04);
    g.add(deskLip);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.54, 0.52), this.tekBlue);
    hood.position.set(0, 1.03, -0.04);
    hood.rotation.x = -0.10;
    g.add(hood);

    // Tilted CRT bezel frame so screen, erase flash, progressive wipe curtain & electron write-spot align cleanly!
    const crtFrame = new THREE.Group();
    crtFrame.position.set(0, 1.03, 0.215);
    crtFrame.rotation.x = -0.10;
    g.add(crtFrame);

    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.44, 0.025), this.charcoalKey);
    crtFrame.add(mask);

    let plotIdx = 0;
    let cycleTimer = 0; // 1.25s total: 0..0.24s flood-gun green flash, 0.24..1.25s progressive electron-beam draw!
    const flashMat = new THREE.MeshBasicMaterial({ color: '#a8ffd0' });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.39), this.tekVectorMats[0]);
    screen.position.set(0, 0, 0.015);
    crtFrame.add(screen);

    // Dark P1-background wipe mask + blazing emerald-white electron beam spot sweeping the vectors!
    const wipeMat = new THREE.MeshBasicMaterial({ color: '#04190e' });
    const wipeCurtain = new THREE.Mesh(new THREE.PlaneGeometry(0.542, 0.392), wipeMat);
    wipeCurtain.position.set(0, 0, 0.017);
    wipeCurtain.visible = false;
    crtFrame.add(wipeCurtain);

    const beamSpot = new THREE.Mesh(
      new THREE.CircleGeometry(0.011, 10),
      new THREE.MeshBasicMaterial({ color: '#eafff4' })
    );
    beamSpot.position.set(0, 0, 0.019);
    beamSpot.visible = false;
    crtFrame.add(beamSpot);

    // Integrated front keyboard shelf + illuminated green PAGE erase key + X/Y knurled GIN thumbwheels!
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.036, 0.19), this.beigePlastic);
    kb.position.set(0, 0.78, 0.285);
    kb.rotation.x = 0.12;
    g.add(kb);
    const keyWell = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.015, 0.13), this.charcoalKey);
    keyWell.position.set(-0.045, 0.80, 0.285);
    keyWell.rotation.x = 0.12;
    g.add(keyWell);

    const pageKeyMat = new THREE.MeshBasicMaterial({ color: '#2ac872' });
    const pageKey = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.022), pageKeyMat);
    pageKey.position.set(-0.235, 0.808, 0.232);
    pageKey.rotation.x = 0.12;
    g.add(pageKey);

    // Iconic right-side X & Y knurled thumbwheels for Graphic Input (GIN) crosshairs!
    const thumbX = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.012, 14), this.platinumPlastic);
    thumbX.position.set(0.215, 0.802, 0.305);
    g.add(thumbX);
    const thumbY = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.012, 14), this.platinumPlastic);
    thumbY.rotation.z = Math.PI * 0.5;
    thumbY.position.set(0.245, 0.802, 0.268);
    g.add(thumbY);

    animators.push((t, dt = 0.016) => {
      if (cycleTimer > 0) {
        cycleTimer = Math.max(0, cycleTimer - dt);
        const elapsed = 1.25 - cycleTimer;
        pageKey.position.y = 0.808 - (elapsed < 0.20 ? Math.sin((elapsed / 0.20) * Math.PI) * 0.007 : 0);
        pageKeyMat.color.setHex(elapsed < 0.30 ? 0x8effc8 : 0x2ac872);
        thumbX.rotation.z += dt * 7.5;
        thumbY.rotation.x += dt * 6.2;

        if (elapsed < 0.24) {
          // Phase 1: Blinding emerald flood-gun storage-mesh erase flash decaying to dark olive!
          const fp = elapsed / 0.24;
          const gVal = Math.round(255 - fp * 225);
          flashMat.color.setRGB((168 * (1 - fp)) / 255, gVal / 255, (208 * (1 - fp)) / 255);
          screen.material = flashMat;
          wipeCurtain.visible = false;
          beamSpot.visible = false;
        } else {
          // Phase 2: Progressive top-to-bottom 4096x3120 vector sweep with racing bright electron write-spot!
          screen.material = this.tekVectorMats[plotIdx];
          const dp = Math.min(1, (elapsed - 0.24) / 0.96);
          const rem = 1.0 - dp;
          if (rem > 0.01) {
            wipeCurtain.visible = true;
            wipeCurtain.scale.set(1, rem, 1);
            wipeCurtain.position.y = -0.392 * 0.5 * dp;
            beamSpot.visible = true;
            beamSpot.position.x = Math.sin(elapsed * 46.0) * 0.21;
            beamSpot.position.y = 0.195 - dp * 0.39;
          } else {
            wipeCurtain.visible = false;
            beamSpot.visible = false;
          }
        }
      } else {
        screen.material = this.tekVectorMats[plotIdx];
        wipeCurtain.visible = false;
        beamSpot.visible = false;
        pageKeyMat.color.setHex(0x249e5a);
      }
    });

    const summaries = [
      'Tektronix 4014-1 (PAGE Flood-Gun Erase -> Plot 1/4): sweeping 4096×3120 isometric mesh of the Riemann harmonic potential.',
      'Tektronix 4014-1 (Plot 2/4): drawing Hornbostel\'s Baker East Guastavino barrel vault & balcony arch finite-element shell.',
      'Tektronix 4014-1 (Plot 3/4 + GIN Thumbwheels): tracing RK4 Lorenz chaotic attractor with non-storing crosshair cursor.',
      'Tektronix 4014-1 (Plot 4/4): plotting ringed Saturn orbital ephemeris & Baker-Porter Station transfer ellipse.',
    ];

    interactables.push({
      x, y: y + 1.08, z, radius: 2.5,
      label: 'Press PAGE on Tektronix 4014 Storage-Tube Terminal',
      action: (sound) => {
        plotIdx = (plotIdx + 1) % this.tekVectorMats.length;
        cycleTimer = 1.25;
        screen.material = flashMat;
        if (sound && sound.playTek4014Action) sound.playTek4014Action(plotIdx);
        else if (sound) sound.playLeverClunk();
        return summaries[plotIdx];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // P. COGNITIVE PSYCHOLOGY TACHISTOSCOPE & REACTION-TIME CHRONOSCOPE BENCH
  // -------------------------------------------------------------------------
  buildTachistoscopeRig(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Quartersawn Oak Laboratory Bench + Experimenter Card Box
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.78, 0.76), this.mats.oak);
    bench.position.y = 0.39;
    g.add(bench);

    // 2. Gerbrands T-2B Multi-Field Mirror Tachistoscope Optical Tunnel + Cutaway 45° Beam Splitter!
    const tunnel = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.25, 0.28), this.mats.darkIron);
    tunnel.position.set(-0.12, 0.94, -0.05);
    g.add(tunnel);
    const crossArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.42), this.mats.darkIron);
    crossArm.position.set(-0.32, 0.94, -0.22);
    g.add(crossArm);

    // Top Xenon Cold-Cathode Exposure Flashlamp Housing + Translucent Diffuser Window!
    const lampBox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.065, 0.20), this.charcoalKey);
    lampBox.position.set(-0.32, 1.095, -0.05);
    g.add(lampBox);
    const flashWindowMat = new THREE.MeshBasicMaterial({ color: '#4a463a' });
    const flashWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.038), flashWindowMat);
    flashWindow.position.set(-0.32, 1.095, 0.052);
    g.add(flashWindow);

    // Cutaway Half-Silvered 45° Beam-Splitter Inspection Window on Front of Tunnel
    const pellicle = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), this.glassSplitter);
    pellicle.position.set(-0.32, 0.94, 0.092);
    g.add(pellicle);

    // Solenoid-Indexed Stimulus Card Slide Carrier (`cardShuttle`) on Left Stimulus Stage (-0.52)
    const stageTrack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.30), this.mats.brass);
    stageTrack.position.set(-0.51, 0.94, -0.05);
    g.add(stageTrack);

    let tIdx = 0;
    const cardShuttle = new THREE.Group();
    cardShuttle.position.set(-0.535, 0.96, -0.05);
    const cardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.19, 0.25), this.charcoalKey);
    cardShuttle.add(cardFrame);
    const stimCard = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.172), this.tachiStimMats[0]);
    stimCard.rotation.y = Math.PI * 0.5;
    stimCard.position.x = 0.013;
    cardShuttle.add(stimCard);
    // Second front-facing experimenter monitor duplicate card on top rack so viewer sees stimulus clearly from front!
    const previewStand = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.19, 0.016), this.mats.brass);
    previewStand.position.set(-0.08, 1.155, -0.05);
    previewStand.rotation.x = -0.14;
    g.add(previewStand);
    const previewCard = new THREE.Mesh(new THREE.PlaneGeometry(0.23, 0.172), this.tachiStimMats[0]);
    previewCard.position.set(-0.08, 1.155, -0.036);
    previewCard.rotation.x = -0.14;
    g.add(previewCard);
    g.add(cardShuttle);

    // 3. Subject Binocular Viewing Hood, Brass Chin-Rest & Forehead Bar (+X)
    const eyeHood = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.11, 14), this.charcoalKey);
    eyeHood.rotation.z = Math.PI * 0.5;
    eyeHood.position.set(0.29, 0.96, -0.05);
    g.add(eyeHood);
    for (const pz of [-0.12, 0.02]) {
      const chinPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 10), this.mats.brass);
      chinPost.position.set(0.38, 0.95, pz);
      g.add(chinPost);
    }
    const chinCup = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.14), this.mats.mahogany);
    chinCup.position.set(0.38, 0.89, -0.05);
    g.add(chinCup);
    const foreheadBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.026, 0.16), this.mats.brass);
    foreheadBar.position.set(0.36, 1.09, -0.05);
    g.add(foreheadBar);

    // 4. Sloped Mahogany 4-Choice Subject Reaction-Time Keybox (`respBtns[0..3]`)!
    const respBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.062, 0.22), this.mats.mahogany);
    respBox.position.set(0.35, 0.81, 0.20);
    respBox.rotation.z = 0.10;
    g.add(respBox);
    const btnMats = [this.crimsonSeal, this.mats.plasmaAmber, this.mats.plasmaCyan, this.pdpOchre];
    const respBtns = [];
    for (let b = 0; b < 4; b++) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 0.024, 12), btnMats[b]);
      btn.position.set(0.35, 0.848, 0.12 + b * 0.052);
      g.add(btn);
      respBtns.push(btn);
    }

    // 5. Gerbrands 5-Digit Burroughs Nixie Millisecond Chronoscope (`nixieFace`)!
    const chrono = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.22), this.beigePlastic);
    chrono.position.set(-0.20, 0.86, 0.22);
    g.add(chrono);
    const nixieBezel = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.115, 0.016), this.charcoalKey);
    nixieBezel.position.set(-0.20, 0.868, 0.332);
    g.add(nixieBezel);
    const nixieFace = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.102), this.tachiNixieMats[0]);
    nixieFace.position.set(-0.20, 0.868, 0.342);
    g.add(nixieFace);

    const trials = [
      {
        btnIdx: 3,
        rtSec: 0.42,
        msg: 'Gerbrands Tachistoscope [Chase & Simon 1973 Chess Chunking · `5,000 ms`]: Master middlegame board flashed — first inter-chunk boundary pause latched at `1,940 ms` (6 perceptual chunks)!',
      },
      {
        btnIdx: 1,
        rtSec: 0.32,
        msg: 'Gerbrands Tachistoscope [Sternberg Memory Scan `s = 5` · `50 ms`]: Set `{7, 2, 9, 4, 6}` + Probe `9?` flashed — serial exhaustive RT latched at `00384 ms` (`37.9 ms/item` slope)!',
      },
      {
        btnIdx: 0,
        rtSec: 0.38,
        msg: 'Gerbrands Tachistoscope [Stroop Color-Word Interference · `100 ms`]: Word `BLUE` in crimson ink flashed — executive response competition delays ink-hue keypress to `00612 ms`!',
      },
      {
        btnIdx: 2,
        rtSec: 0.46,
        msg: 'Gerbrands Tachistoscope [3D Mental Rotation `Δθ = 120°`]: Isometric chiral block pair flashed — linear angular rotation locks `SAME` keypress at `02480 ms`!',
      },
    ];

    let cycleTimer = 0;
    const TOTAL_DUR = 1.05;

    animators.push((t, dt = 0.016) => {
      const tr = trials[tIdx];
      if (cycleTimer > 0) {
        cycleTimer = Math.max(0, cycleTimer - dt);
        const elapsed = TOTAL_DUR - cycleTimer;

        // 0.00..0.09s: Solenoid slides stimulus card into focal gate
        const slideOffset = elapsed < 0.12 ? (1.0 - elapsed / 0.12) * 0.075 : 0;
        cardShuttle.position.z = -0.05 + slideOffset;

        // 0.09..0.24s: Blazing cold-cathode Xenon tachistoscopic exposure flash!
        if (elapsed >= 0.09 && elapsed < 0.24) {
          flashWindowMat.color.setHex(0xfffbe6);
        } else {
          flashWindowMat.color.setHex(0x4a463a);
        }

        // During reaction flight (0.09 .. 0.09 + rtSec), Nixie counter blurs `88888`, then latches exact RT!
        const latchTime = 0.09 + tr.rtSec;
        if (elapsed >= 0.09 && elapsed < latchTime) {
          nixieFace.material = this.tachiNixieMats[4];
        } else if (elapsed >= latchTime) {
          nixieFace.material = this.tachiNixieMats[tIdx];
        }

        // Subject response button depresses sharply at `latchTime`!
        respBtns.forEach((btn, idx) => {
          const pressed = idx === tr.btnIdx && elapsed >= latchTime && elapsed < latchTime + 0.24;
          btn.position.y = 0.848 - (pressed ? 0.009 : 0);
        });
      } else {
        cardShuttle.position.z = -0.05;
        flashWindowMat.color.setHex(0x4a463a);
        nixieFace.material = this.tachiNixieMats[tIdx];
        for (const btn of respBtns) btn.position.y = 0.848;
      }
    });

    interactables.push({
      x, y: y + 0.98, z, radius: 2.5,
      inspectObj: g,
      label: 'Trigger Tachistoscope Stimulus Flash',
      customInspect: {
        fyOffset: 0.96,
        pitch: -0.14,
        dist: 0.96,
        kicker: 'BAKER HALL COGNITIVE LAB · MULTI-FIELD MIRROR TACHISTOSCOPE & NIXIE TIMER',
        title: 'Gerbrands Tachistoscope & Millisecond Chronoscope',
        operateLabel: 'Flash Next Cognitive Trial [Space]',
      },
      action: (sound) => {
        tIdx = (tIdx + 1) % trials.length;
        stimCard.material = this.tachiStimMats[tIdx];
        previewCard.material = this.tachiStimMats[tIdx];
        cycleTimer = TOTAL_DUR;
        if (sound && typeof sound.playTachistoscopeAction === 'function') {
          sound.playTachistoscopeAction(tIdx);
        } else if (sound) {
          sound.playClockTick();
        }
        return trials[tIdx].msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // Q. 20-DRAWER STEEL 80-COLUMN PUNCH-CARD FILE CABINET & OPEN DECK TRAY
  // -------------------------------------------------------------------------
  buildPunchCardCabinet(x, y, z, yaw, group, interactables, animators = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Wright Line 20-Drawer Heavy Steel 80-Column Tabulating Card File Cabinet (2 cols × 10 rows)
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.80, 1.48, 0.64), this.oliveCabinet);
    body.position.y = 0.74;
    g.add(body);

    // 4 interactive ball-bearing suspension drawers at varied rows/columns!
    const activeSlots = [
      { row: 8, col: 0, stripeMat: this.crimsonSeal, cardMat: 1 },
      { row: 6, col: 1, stripeMat: this.ibmBlueSteel, cardMat: 2 },
      { row: 4, col: 0, stripeMat: this.pdpOchre, cardMat: 3 },
      { row: 7, col: 1, stripeMat: this.pdpPurple, cardMat: 0 },
    ];
    const slidingDrawers = [];

    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 2; col++) {
        const dx = col === 0 ? -0.185 : 0.185;
        const dy = 0.12 + row * 0.135;
        const slotIdx = activeSlots.findIndex((s) => s.row === row && s.col === col);

        const dGrp = new THREE.Group();
        const initPull = slotIdx === 1 ? 0.30 : 0.0;
        dGrp.position.set(dx, dy, initPull);

        const front = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.116, 0.024), this.oliveCabinet);
        front.position.z = 0.325;
        dGrp.add(front);
        // Brass card-label holder + ivory index card + chrome bail pull!
        const lblFrame = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.036, 0.008), this.mats.brass);
        lblFrame.position.set(-0.075, 0.012, 0.338);
        dGrp.add(lblFrame);
        const lblPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.024), this.petWhiteSteel);
        lblPaper.position.set(-0.075, 0.012, 0.343);
        dGrp.add(lblPaper);
        const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.020, 0.026), this.mats.mercury);
        handle.position.set(0.085, 0.0, 0.344);
        dGrp.add(handle);

        if (slotIdx >= 0) {
          const spec = activeSlots[slotIdx];
          // Steel suspension cradle + 2,000-card packed manila deck + diagonal sequence-check marker stripe!
          const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.088, 0.36), this.mats.darkIron);
          cradle.position.set(0, -0.008, 0.13);
          dGrp.add(cradle);
          const tray = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.092, 0.33), this.manilaMat);
          tray.position.set(0, 0.006, 0.14);
          dGrp.add(tray);
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.005, 0.31), spec.stripeMat);
          stripe.position.set(0, 0.054, 0.14);
          stripe.rotation.y = 0.42;
          dGrp.add(stripe);

          // Rising EBCDIC-punched inspection card (`popCard`) lifted out of the deck for reading!
          const popCard = new THREE.Mesh(
            new THREE.PlaneGeometry(0.188, 0.083),
            this.ibm029CardMats[spec.cardMat]
          );
          popCard.position.set(0, slotIdx === 1 ? 0.078 : 0.025, 0.22);
          popCard.rotation.x = -0.18;
          dGrp.add(popCard);

          slidingDrawers.push({
            slotIdx,
            grp: dGrp,
            popCard,
            curZ: initPull,
            targetZ: initPull,
            curCardY: slotIdx === 1 ? 0.078 : 0.025,
            targetCardY: slotIdx === 1 ? 0.078 : 0.025,
          });
        }
        g.add(dGrp);
      }
    }
    slidingDrawers.sort((a, b) => a.slotIdx - b.slotIdx);

    // 2. Top V-Block Sorting Tray + Brass 80-Column Card Gauge Ruler!
    const topTray = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.42), this.mats.darkIron);
    topTray.position.set(-0.15, 1.525, 0);
    topTray.rotation.y = 0.16;
    g.add(topTray);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.095, 0.36), this.manilaMat);
    deck.position.set(-0.15, 1.545, 0);
    deck.rotation.y = 0.16;
    g.add(deck);
    const cardGauge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.005, 0.065), this.mats.brass);
    cardGauge.position.set(0.18, 1.485, 0.12);
    cardGauge.rotation.y = -0.22;
    g.add(cardGauge);

    const drawerNotes = [
      'Punch-Card File [Drawer 02 · `IPL-V LOGIC THEORIST`]: 2,000 Hollerith cards with unbroken crimson diagonal stripe — lifted sample card `J100 9-1 10H0` from Simon & Newell’s 1956 proof deck!',
      'Punch-Card File [Drawer 08 · `PORTER FORTRAN IV ZETA`]: Ball-bearing suspension glides open — cobalt-striped numerical quadrature deck (`CALL ZETA0(0.5D0, 14.134725D0)`)!',
      'Punch-Card File [Drawer 11 · `CARNEGIE TECH IT & ALGOL`]: Alan Perlis’s IBM 650 Internal Translator & Epigram header deck — ochre sorting stripe intact!',
      'Punch-Card File [Drawer 06 · `CMU-360/67 SYSTEM JCL`]: Master `//BAKER219 JOB` batch control deck with brass follower compressor locked tight!',
    ];

    let activeIdx = 1;

    if (animators) {
      animators.push((t, dt = 0.016) => {
        for (const sd of slidingDrawers) {
          sd.curZ += (sd.targetZ - sd.curZ) * Math.min(1, dt * 7.0);
          sd.grp.position.z = sd.curZ;
          sd.curCardY += (sd.targetCardY - sd.curCardY) * Math.min(1, dt * 8.0);
          sd.popCard.position.y = sd.curCardY;
        }
      });
    }

    interactables.push({
      x, y: y + 1.15, z, radius: 2.4,
      inspectObj: g,
      label: 'Inspect 80-Column Punch-Card File Cabinet',
      customInspect: {
        fyOffset: 1.06,
        pitch: -0.14,
        dist: 1.04,
        kicker: 'WRIGHT LINE TABULATING ARCHIVE · 40,000-CARD BALL-BEARING STEEL FILE',
        title: '20-Drawer 80-Column Punch-Card File Cabinet',
        operateLabel: 'Roll Open Next Card Drawer [Space]',
      },
      action: (sound) => {
        activeIdx = (activeIdx + 1) % slidingDrawers.length;
        slidingDrawers.forEach((sd, idx) => {
          sd.targetZ = idx === activeIdx ? 0.32 : 0.0;
          sd.targetCardY = idx === activeIdx ? 0.088 : 0.022;
        });
        if (sound && typeof sound.playPunchCabinetAction === 'function') {
          sound.playPunchCabinetAction(activeIdx);
        } else if (sound) {
          sound.playPageTurn();
        }
        return drawerNotes[activeIdx];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // R. COMMODORE PET 2001 ALL-IN-ONE PERSONAL COMPUTER (Chiclet Key + Datasette)
  // -------------------------------------------------------------------------
  buildCommodorePET(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.64), this.mats.oak);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.46, -0.26], [0.46, -0.26], [-0.46, 0.26], [0.46, 0.26]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // Lower black steel base + white folded sheet-metal keyboard & Datasette deck
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.44), this.charcoalKey);
    base.position.set(0, 0.83, 0.03);
    g.add(base);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.04, 0.20), this.petWhiteSteel);
    deck.position.set(0, 0.89, 0.16);
    deck.rotation.x = 0.14;
    g.add(deck);

    // Left: anodized blue chiclet keyboard + numeric keypad; Right: integrated Sanyo/Commodore Datasette!
    const chiclet = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.016, 0.115), this.tekBlue);
    chiclet.position.set(-0.11, 0.912, 0.16);
    chiclet.rotation.x = 0.14;
    g.add(chiclet);
    const petNumPad = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.016, 0.115), this.acornRedKey);
    petNumPad.position.set(0.008, 0.912, 0.16);
    petNumPad.rotation.x = 0.14;
    g.add(petNumPad);

    // Integrated Datasette cassette well + hinged lid + 2 visible spinning cassette hubs + 5 piano keys!
    const dsGroup = new THREE.Group();
    dsGroup.position.set(0.125, 0.912, 0.16);
    dsGroup.rotation.x = 0.14;
    g.add(dsGroup);

    const tapeBody = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.020, 0.145), this.charcoalKey);
    dsGroup.add(tapeBody);
    const cassWindow = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.006, 0.068), this.beigePlastic);
    cassWindow.position.set(0, 0.011, -0.018);
    dsGroup.add(cassWindow);

    const tapeHubs = [];
    for (const hx of [-0.024, 0.024]) {
      const hub = new THREE.Group();
      hub.position.set(hx, 0.015, -0.018);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.004, 10), this.petWhiteSteel);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.005, 0.005), this.charcoalKey);
      hub.add(ring, bar);
      dsGroup.add(hub);
      tapeHubs.push(hub);
    }

    // 5 articulated Datasette transport piano keys (REC, PLAY, REW, FFWD, STOP)
    const pianoKeys = [];
    for (let k = 0; k < 5; k++) {
      const pk = new THREE.Mesh(
        new THREE.BoxGeometry(0.019, 0.010, 0.028),
        k === 0 ? this.acornRedKey : this.platinumPlastic
      );
      pk.position.set(-0.044 + k * 0.022, 0.011, 0.048);
      dsGroup.add(pk);
      pianoKeys.push(pk);
    }

    // Iconic forward-leaning trapezoidal white steel CRT turret + blue PET 2001 badge!
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.28, 4), this.petWhiteSteel);
    turret.rotation.y = Math.PI / 4;
    turret.position.set(0, 1.03, -0.04);
    g.add(turret);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.23, 0.02), this.charcoalKey);
    face.position.set(0, 1.03, 0.105);
    face.rotation.x = -0.08;
    g.add(face);
    const petBadge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.016, 0.006), this.tekBlue);
    petBadge.position.set(0, 0.905, 0.095);
    g.add(petBadge);

    let prog = 0;
    let loadTimer = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.185), this.petScreenMats[0]);
    crt.position.set(0, 1.03, 0.118);
    crt.rotation.x = -0.08;
    g.add(crt);

    animators.push((t, dt = 0.016) => {
      if (loadTimer > 0) {
        loadTimer = Math.max(0, loadTimer - dt);
        // Latch PLAY key (index 1) down & spin both Datasette cassette hubs rapidly!
        pianoKeys[1].position.y = 0.005;
        pianoKeys[1].rotation.x = 0.16;
        tapeHubs[0].rotation.y -= dt * 8.5;
        tapeHubs[1].rotation.y -= dt * 9.8;
      } else {
        pianoKeys[1].position.y = 0.009;
        pianoKeys[1].rotation.x = 0.06;
        tapeHubs[0].rotation.y -= dt * 0.6;
        tapeHubs[1].rotation.y -= dt * 0.6;
      }
    });

    const summaries = [
      'Commodore PET 2001-8 (BASIC 1.0 · Datasette #1): PLAY latched — FOUND CHLADNI.PRG, driving IEEE-488 587.3 Hz acoustic modes.',
      'Commodore PET 2001-8 ("SATURN PATROL" PETSCII Arcade): MOS 6522 VIA CB2 square-wave lasers defending the Baker-Porter ring.',
      'Commodore PET 2001-8 (TIM Machine Language Monitor · SYS 1024): inspecting $8000 screen RAM & 6502 interrupt vectors.',
      'Commodore PET 2001-8 (10 PRINT CHR$(205.5+RND(1)); : GOTO 10): infinite PETSCII diagonal labyrinth across 40×25 green phosphor.',
    ];

    interactables.push({
      x, y: y + 1.04, z, radius: 2.4,
      label: 'Operate Commodore PET 2001 + Datasette',
      action: (sound) => {
        prog = (prog + 1) % this.petScreenMats.length;
        crt.material = this.petScreenMats[prog];
        loadTimer = 1.35;
        if (sound && sound.playPET2001Action) sound.playPET2001Action(prog);
        else if (sound) sound.playClockTick();
        return summaries[prog];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // S. CHLADNI ACOUSTIC NODAL RESONANCE PLATE BENCH
  // -------------------------------------------------------------------------
  buildChladniPlateBench(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmark107H = Boolean(opts && opts.isLandmark107H);
    const g = new THREE.Group();
    if (isLandmark107H) g.name = 'chladniZenerBench107H';
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Mahogany Acoustics Bench (widened to 1.88m in PH 107H to hold Zener Stroboscope & Assay Rule Plates!)
    const benchW = isLandmark107H ? 1.88 : 1.22;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(benchW, 0.80, 0.78), this.mats.mahogany);
    bench.position.y = 0.40;
    g.add(bench);

    const catchTray = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.022, 0.62), this.charcoalKey);
    catchTray.position.set(-0.18, 0.811, 0);
    g.add(catchTray);
    const trayRim = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.026, 0.64), this.mats.brass);
    trayRim.position.set(-0.18, 0.808, 0);
    g.add(trayRim);

    // 2. Heavy Cast-Iron & Brass Center Clamping Pedestal + Vibrating 0.50m Square Chladni Plate!
    const clampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.145, 0.055, 16), this.mats.darkIron);
    clampBase.position.set(-0.18, 0.845, 0);
    g.add(clampBase);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.20, 12), this.mats.brass);
    post.position.set(-0.18, 0.95, 0);
    g.add(post);

    let mode = 0;
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.50, 0.010, 0.50),
      isLandmark107H ? this.chladniMats[4] : this.chladniMats[0]
    );
    plate.position.set(-0.18, 1.055, 0);
    g.add(plate);

    const centerNut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.018, 12), this.mats.brass);
    centerNut.position.set(-0.18, 1.066, 0);
    g.add(centerNut);

    // Sliding Brass Edge Nodal-Finger Damper (`nodalClamp`) along North edge to select eigenmode (m, n)!
    const nodalClamp = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.028, 0.032), this.mats.copper);
    nodalClamp.position.set(-0.055, 1.058, -0.252);
    g.add(nodalClamp);

    // 20 3D Leaping Golden Quartz Sand Motes that dance above antinodes during bow excitation!
    const sandMat = new THREE.MeshBasicMaterial({ color: '#f5d482' });
    const sandMotes = [];
    for (let sm = 0; sm < 20; sm++) {
      const mote = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.006), sandMat);
      const sx = -0.18 + (((sm * 73) % 19) / 18 - 0.5) * 0.42;
      const sz = (((sm * 137) % 17) / 16 - 0.5) * 0.42;
      mote.position.set(sx, 1.063, sz);
      mote.visible = false;
      g.add(mote);
      sandMotes.push({ mesh: mote, baseX: sx, baseZ: sz, phase: sm * 0.91 });
    }

    // 3. Articulated Pernambuco Violin Bow (`bowGrp`: Stick + Ebony Frog + White Horsehair Ribbon)!
    const bowGrp = new THREE.Group();
    bowGrp.position.set(0.16, 0.84, 0.22); // resting horizontally on bench when idle
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.56, 8), this.mats.oak);
    bowGrp.add(stick);
    const frog = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.036, 0.026), this.nextMagnesium);
    frog.position.set(0, -0.24, 0.012);
    bowGrp.add(frog);
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.50, 0.008), this.petWhiteSteel);
    hair.position.set(0, 0.01, 0.018);
    bowGrp.add(hair);
    bowGrp.rotation.set(0, 0.25, Math.PI * 0.5);
    g.add(bowGrp);

    // 4. Companion Koenig / HP 200CD Wide-Range Audio Oscillator + Quartz Sand Shaker & Rosin Cake!
    const oscBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), this.oliveCabinet);
    oscBox.position.set(0.35, 0.91, -0.12);
    g.add(oscBox);
    const freqDial = new THREE.Group();
    freqDial.position.set(0.35, 0.92, 0.006);
    const dialPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.014, 20), this.petWhiteSteel);
    dialPlate.rotation.x = Math.PI * 0.5;
    freqDial.add(dialPlate);
    const dialKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.028, 14), this.charcoalKey);
    dialKnob.rotation.x = Math.PI * 0.5;
    dialKnob.position.z = 0.012;
    freqDial.add(dialKnob);
    const dialPtr = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.056, 0.020), this.crimsonSeal);
    dialPtr.position.set(0, 0.024, 0.008);
    freqDial.add(dialPtr);
    g.add(freqDial);

    const shaker = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.11, 14), this.mats.brass);
    shaker.position.set(0.42, 0.855, 0.18);
    g.add(shaker);
    const rosin = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 12), this.pdpOchre);
    rosin.position.set(0.31, 0.812, 0.22);
    g.add(rosin);

    if (!isLandmark107H) {
      const eigenmodes = [
        {
          clampX: -0.10,
          dialRot: -0.75,
          msg: 'Chladni Resonance Plate [Eigenmode `(3, 2)` · `587.33 Hz` (D5)]: Rosined horsehair bow excites the plate edge — leaping quartz sand settles into crisp hyperbolic nodal curves!',
        },
        {
          clampX: -0.26,
          dialRot: -0.20,
          msg: 'Chladni Resonance Plate [Eigenmode `(4, 1)+` · `783.99 Hz` (G5)]: Nodal clamp shifts — quartz grains dance out of the antinodes into a four-petal star rosette!',
        },
        {
          clampX: -0.05,
          dialRot: 0.35,
          msg: 'Chladni Resonance Plate [Eigenmode `(5, 2)` · `1,046.5 Hz` (C6)]: Higher Kirchhoff overtone carves an octagonal cathedral lattice across the bronze plate!',
        },
        {
          clampX: -0.31,
          dialRot: 0.95,
          msg: 'Chladni Resonance Plate [Eigenmode `(6, 3)+` · `1,396.9 Hz` (F6)]: Ernst Chladni’s 1787 filigree mandala locks across 18 nodal compartments!',
        },
      ];

      let bowTimer = 0;
      const BOW_DUR = 1.55;
      let targetClampX = -0.10;
      let targetDialRot = -0.75;

      animators.push((t, dt = 0.016) => {
        nodalClamp.position.x += (targetClampX - nodalClamp.position.x) * Math.min(1, dt * 8.5);
        freqDial.rotation.z += (targetDialRot - freqDial.rotation.z) * Math.min(1, dt * 8.5);

        if (bowTimer > 0) {
          bowTimer = Math.max(0, bowTimer - dt);
          const elapsed = BOW_DUR - bowTimer;
          plate.material = elapsed < 0.26 ? this.chladniMats[4] : this.chladniMats[mode];
          plate.position.y = 1.055 + Math.sin(t * 62.0) * 0.0024 * (bowTimer / BOW_DUR);

          if (elapsed < 0.72) {
            const stroke = elapsed / 0.72;
            bowGrp.position.set(0.075, 1.16 - stroke * 0.22, 0.06);
            bowGrp.rotation.set(0.06, 0, 0.08);
          } else {
            bowGrp.position.x += (0.16 - bowGrp.position.x) * Math.min(1, dt * 7.0);
            bowGrp.position.y += (0.84 - bowGrp.position.y) * Math.min(1, dt * 7.0);
            bowGrp.position.z += (0.22 - bowGrp.position.z) * Math.min(1, dt * 7.0);
            bowGrp.rotation.z += (Math.PI * 0.5 - bowGrp.rotation.z) * Math.min(1, dt * 7.0);
          }

          const sandActive = elapsed < 0.65;
          const amp = sandActive ? (1.0 - elapsed / 0.65) : 0;
          for (const sm of sandMotes) {
            sm.mesh.visible = sandActive;
            if (sandActive) {
              sm.mesh.position.y = 1.063 + Math.abs(Math.sin(t * 28.0 + sm.phase)) * 0.042 * amp;
            }
          }
        } else {
          plate.material = this.chladniMats[mode];
          plate.position.y = 1.055;
          bowGrp.position.set(0.16, 0.84, 0.22);
          bowGrp.rotation.set(0, 0.25, Math.PI * 0.5);
          for (const sm of sandMotes) sm.mesh.visible = false;
        }
      });

      interactables.push({
        x, y: y + 1.05, z, radius: 2.5,
        inspectObj: g,
        label: 'Bow Chladni Acoustic Resonance Plate',
        customInspect: {
          fyOffset: 1.00,
          pitch: -0.32,
          dist: 0.90,
          kicker: 'ERNST CHLADNI · BIHARMONIC SQUARE-PLATE NODAL EIGENMODES (1787)',
          title: 'Chladni Acoustic Resonance Plate & Violin Bow',
          operateLabel: 'Draw Rosined Bow Stroke [Space]',
        },
        action: (sound) => {
          mode = (mode + 1) % eigenmodes.length;
          const em = eigenmodes[mode];
          targetClampX = em.clampX;
          targetDialRot = em.dialRot;
          plate.material = this.chladniMats[4];
          bowTimer = BOW_DUR;

          if (sound && typeof sound.playChladniPlateAction === 'function') {
            sound.playChladniPlateAction(mode);
          } else if (sound) {
            sound.playTuningFork(587.33);
          }
          return em.msg;
        },
      });
      group.add(g);
      return;
    }

    // =========================================================================
    // FLOOR 1 · ROOM PH 107H LANDMARK MINIGAME (?v=160):
    // Clarence Zener (1948 Elasticity & Anelasticity of Metals) + Ernst Chladni (1787)
    // Nodal-Plate Eigenfrequency & Thermoelastic Internal-Friction Calibration Bench!
    // =========================================================================
    const PIN_SPECS = [
      { id: 'Pin A (0.25 L)', short: 'PIN A (0.25 L)', clampX: -0.055, matIdx: 0, m: 3, n: 2, qInv: 2.85 },
      { id: 'Pin B (0.17 L)', short: 'PIN B (0.17 L)', clampX: -0.265, matIdx: 1, m: 4, n: 1, qInv: 1.15 },
      { id: 'Pin C (0.10 L)', short: 'PIN C (0.10 L)', clampX: -0.380, matIdx: 2, m: 5, n: 2, qInv: 0.22 },
    ];
    const DRIVE_FREQS = [
      { hz: 260, dialRot: -0.82 },
      { hz: 340, dialRot: -0.26 },
      { hz: 500, dialRot: 0.34 },
      { hz: 580, dialRot: 0.88 },
    ];

    const cState = {
      pinIdx: 0,
      freqIdx: 0,
      bowed: [false, false, false],
      solved: false,
      bowTimer: 0,
      transducerActive: false,
      statusMsg: 'SELECT [1] NODAL PIN & DRAW [2] BOW TEST STROKE',
      statusCol: '#fde68a',
      gameRef: null,
    };
    this._resetHooks.push(() => {
      cState.pinIdx = 0;
      cState.freqIdx = 0;
      cState.bowed = [false, false, false];
      cState.solved = false;
      cState.transducerActive = false;
      cState.statusMsg = 'SELECT [1] NODAL PIN & DRAW [2] BOW TEST STROKE';
      cState.statusCol = '#fde68a';
      drawStrobeSlate();
    });

    const isZenerNoteUnlocked = (game) => Boolean(game?.hasDiscovery?.('chladni_107h_zener_note'));
    const isPersonallyCertified = () => Boolean(cState.solved || isZenerNoteUnlocked(cState.gameRef));

    // Left Sloped Easel: Backlit Stroboscope & Zener Decrement Slate (+22 mm proud of brass easel, polygonOffset -2)
    const leftEasel = new THREE.Group();
    leftEasel.position.set(-0.70, 0.82, 0.08);
    leftEasel.rotation.y = 0.24;
    leftEasel.rotation.x = -0.34;
    const leftBack = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.27, 0.022), this.mats.darkIron);
    leftBack.position.y = 0.135;
    leftEasel.add(leftBack);
    g.add(leftEasel);

    const sCanv = makeCanvas(512, 360);
    const sCtx = sCanv.getContext('2d');
    const sTex = new THREE.CanvasTexture(sCanv);
    sTex.colorSpace = THREE.SRGBColorSpace;
    const sFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 0.245),
      new THREE.MeshStandardMaterial({
        map: sTex,
        emissive: '#ffffff',
        emissiveMap: sTex,
        emissiveIntensity: 0.28,
        roughness: 0.42,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    sFace.position.set(0, 0.135, 0.024);
    leftEasel.add(sFace);

    const drawStrobeSlate = () => {
      if (!sCtx) return;
      const pin = PIN_SPECS[cState.pinIdx];
      const drv = DRIVE_FREQS[cState.freqIdx];
      const bowedHere = cState.bowed[cState.pinIdx];
      const cert = isPersonallyCertified();

      sCtx.fillStyle = '#0c1318';
      sCtx.fillRect(0, 0, 512, 360);
      sCtx.strokeStyle = cert ? '#facc15' : '#38bdf8';
      sCtx.lineWidth = 4;
      sCtx.strokeRect(8, 8, 496, 344);

      sCtx.fillStyle = '#fde68a';
      sCtx.font = 'bold 16px "Courier New", monospace';
      sCtx.textAlign = 'left';
      sCtx.fillText('ZENER DECREMENT & STROBE PICKUP · 107H', 24, 38, 464);

      sCtx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      sCtx.lineWidth = 1.5;
      sCtx.beginPath(); sCtx.moveTo(22, 50); sCtx.lineTo(490, 50); sCtx.stroke();

      sCtx.fillStyle = '#e2e8f0';
      sCtx.font = 'bold 15px "Courier New", monospace';
      sCtx.fillText(`CLAMP STATION : ${pin.short}`, 24, 82, 464);
      sCtx.fillText(`HP 200CD DIAL : ${drv.hz} Hz`, 24, 112, 464);

      sCtx.fillStyle = '#111c24';
      sCtx.fillRect(22, 132, 468, 134);
      sCtx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      sCtx.strokeRect(22, 132, 468, 134);

      if (bowedHere || cert) {
        const showPin = (cert && !bowedHere) ? PIN_SPECS[2] : pin;
        sCtx.fillStyle = '#67e8f9';
        sCtx.font = 'bold 16px "Courier New", monospace';
        sCtx.fillText(`NODAL LINES   : m = ${showPin.m}  ·  n = ${showPin.n}`, 36, 168, 440);
        sCtx.fillStyle = '#fef08a';
        sCtx.fillText(`INTERNAL LOSS : Q⁻¹ = ${showPin.qInv.toFixed(2)} × 10⁻⁴`, 36, 206, 440);
        sCtx.fillStyle = '#cbd5e1';
        sCtx.font = '13.5px "Courier New", monospace';
        const surveyed = cState.bowed.filter(Boolean).length;
        sCtx.fillText(`SURVEYED PINS : ${cert ? 3 : surveyed}/3 BOWED`, 36, 244, 440);
      } else {
        sCtx.fillStyle = '#94a3b8';
        sCtx.font = 'bold 15.5px "Courier New", monospace';
        sCtx.fillText('NODAL LINES   : — (DRAW [2] BOW)', 36, 174, 440);
        sCtx.fillText('INTERNAL LOSS : Q⁻¹ = — × 10⁻⁴', 36, 214, 440);
      }

      sCtx.fillStyle = cert ? '#4ade80' : cState.statusCol;
      sCtx.font = 'bold 13.5px "Courier New", monospace';
      sCtx.fillText(
        cert ? '★ CERTIFIED: PIN C (5, 2) @ 580 Hz · Q = 45,450 ★' : cState.statusMsg,
        24,
        304,
        464
      );
      sCtx.fillStyle = '#94a3b8';
      sCtx.font = '12px "Courier New", monospace';
      sCtx.fillText('PHOSPHOR-BRONZE RELAY ALLOY · h = 2.50 mm', 24, 332, 464);
      sTex.needsUpdate = true;
    };

    // Right Sloped Brass Rule Plate: 1948 Zener Anelasticity & Chladni Biharmonic Law (+22 mm proud, polygonOffset -2)
    const rightEasel = new THREE.Group();
    rightEasel.position.set(0.68, 0.82, 0.12);
    rightEasel.rotation.y = -0.22;
    rightEasel.rotation.x = -0.36;
    const rightBack = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.27, 0.020), this.mats.brass);
    rightBack.position.y = 0.135;
    rightEasel.add(rightBack);
    g.add(rightEasel);

    const rCanv = makeCanvas(512, 360);
    const rCtx = rCanv.getContext('2d');
    if (rCtx) {
      rCtx.fillStyle = '#1f1710';
      rCtx.fillRect(0, 0, 512, 360);
      rCtx.strokeStyle = '#d4a64a';
      rCtx.lineWidth = 4;
      rCtx.strokeRect(8, 8, 496, 344);

      rCtx.fillStyle = '#f5d98e';
      rCtx.font = 'bold 16px Georgia, serif';
      rCtx.textAlign = 'left';
      rCtx.fillText('CARNEGIE TECH · ZENER & CHLADNI ASSAY (1948)', 22, 38, 468);

      rCtx.strokeStyle = 'rgba(212, 166, 74, 0.35)';
      rCtx.lineWidth = 1.5;
      rCtx.beginPath(); rCtx.moveTo(20, 50); rCtx.lineTo(492, 50); rCtx.stroke();

      rCtx.fillStyle = '#fef08a';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('RULE 1 — ZENER THERMOELASTIC LIMIT:', 22, 82, 468);
      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = '13.5px "Courier New", monospace';
      rCtx.fillText('Avoid transverse heat-flux peak (f_Z ~ 255 Hz):', 22, 108, 468);
      rCtx.fillStyle = '#86efac';
      rCtx.font = 'bold 15px "Courier New", monospace';
      rCtx.fillText('Require internal loss  Q⁻¹ <= 0.40 × 10⁻⁴', 22, 136, 468);

      rCtx.fillStyle = '#fef08a';
      rCtx.font = 'bold 14.5px "Courier New", monospace';
      rCtx.fillText('RULE 2 — CHLADNI BIHARMONIC DRIVE:', 22, 184, 468);
      rCtx.fillStyle = '#e2e8f0';
      rCtx.font = '13.5px "Courier New", monospace';
      rCtx.fillText('Match HP 200CD transducer to nodal (m, n):', 22, 210, 468);
      rCtx.fillStyle = '#67e8f9';
      rCtx.font = 'bold 16px "Courier New", monospace';
      rCtx.fillText('f_(m,n) = 20 · (m² + n²)  Hz', 22, 242, 468);

      rCtx.fillStyle = '#d8b46c';
      rCtx.font = 'italic 13px Georgia, serif';
      rCtx.fillText('Bow [2] to measure (m, n) & Q⁻¹ before locking [4].', 22, 294, 468);
      rCtx.fillText('— C. Zener, Elasticity & Anelasticity of Metals', 22, 324, 468);
    }
    const rTex = new THREE.CanvasTexture(rCanv);
    rTex.colorSpace = THREE.SRGBColorSpace;
    const rFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.37, 0.245),
      new THREE.MeshStandardMaterial({
        map: rTex,
        roughness: 0.40,
        metalness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    rFace.position.set(0, 0.135, 0.022);
    rightEasel.add(rFace);

    // Electromagnetic Transducer Lock Jewel on Oscillator Front Panel
    const lockLampMat = new THREE.MeshBasicMaterial({ color: '#78350f' });
    const lockLamp = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), lockLampMat);
    lockLamp.position.set(0.47, 0.99, 0.012);
    g.add(lockLamp);

    drawStrobeSlate();

    const BOW_DUR = 1.45;
    let prevCertVis = false;
    animators.push((t, dt = 0.016) => {
      const cert = isPersonallyCertified();
      if (cert !== prevCertVis) {
        prevCertVis = cert;
        drawStrobeSlate();
      }
      const targetClampX = PIN_SPECS[cState.pinIdx].clampX;
      const targetDialRot = DRIVE_FREQS[cState.freqIdx].dialRot;
      nodalClamp.position.x += (targetClampX - nodalClamp.position.x) * Math.min(1, dt * 8.5);
      freqDial.rotation.z += (targetDialRot - freqDial.rotation.z) * Math.min(1, dt * 8.5);
      lockLampMat.color.set(cert ? '#4ade80' : '#78350f');

      if (cState.bowTimer > 0) {
        cState.bowTimer = Math.max(0, cState.bowTimer - dt);
        const elapsed = BOW_DUR - cState.bowTimer;
        const pinMat = this.chladniMats[PIN_SPECS[cState.pinIdx].matIdx];
        plate.material = elapsed < 0.24 ? this.chladniMats[4] : pinMat;
        plate.position.y = 1.055 + Math.sin(t * 62.0) * 0.0024 * (cState.bowTimer / BOW_DUR);

        if (elapsed < 0.70) {
          const stroke = elapsed / 0.70;
          bowGrp.position.set(0.075, 1.16 - stroke * 0.22, 0.06);
          bowGrp.rotation.set(0.06, 0, 0.08);
        } else {
          bowGrp.position.x += (0.16 - bowGrp.position.x) * Math.min(1, dt * 7.0);
          bowGrp.position.y += (0.84 - bowGrp.position.y) * Math.min(1, dt * 7.0);
          bowGrp.position.z += (0.22 - bowGrp.position.z) * Math.min(1, dt * 7.0);
          bowGrp.rotation.z += (Math.PI * 0.5 - bowGrp.rotation.z) * Math.min(1, dt * 7.0);
        }

        const sandActive = elapsed < 0.62;
        const amp = sandActive ? (1.0 - elapsed / 0.62) : 0;
        for (const sm of sandMotes) {
          sm.mesh.visible = sandActive;
          if (sandActive) {
            sm.mesh.position.y = 1.063 + Math.abs(Math.sin(t * 28.0 + sm.phase)) * 0.042 * amp;
          }
        }
      } else {
        if (cState.transducerActive || cert) {
          plate.material = this.chladniMats[2]; // crisp (5, 2) octagonal cathedral mandala!
          plate.position.y = 1.055 + Math.sin(t * 48.0) * 0.0008;
        } else if (cState.bowed[cState.pinIdx]) {
          plate.material = this.chladniMats[PIN_SPECS[cState.pinIdx].matIdx];
          plate.position.y = 1.055;
        } else {
          plate.material = this.chladniMats[4]; // unbowed loose scattered sand
          plate.position.y = 1.055;
        }
        bowGrp.position.set(0.16, 0.84, 0.22);
        bowGrp.rotation.set(0, 0.25, Math.PI * 0.5);
        for (const sm of sandMotes) sm.mesh.visible = false;
      }
    });

    const zenerAssayDoc = CANONICAL_ANTIQUITY_DOCS.chladni_107h_clarence_zener_assay;

    const stepPin = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      cState.pinIdx = (cState.pinIdx + 1) % PIN_SPECS.length;
      cState.transducerActive = false;
      const pin = PIN_SPECS[cState.pinIdx];
      cState.statusMsg = cState.bowed[cState.pinIdx]
        ? `SELECTED ${pin.short}: m=${pin.m}, n=${pin.n}, Q⁻¹=${pin.qInv.toFixed(2)}×10⁻⁴`
        : `MOVED DAMPER TO ${pin.short} — DRAW [2] BOW TO MEASURE`;
      cState.statusCol = '#fde68a';
      drawStrobeSlate();
      sound?.playClockTick?.();
      return `SLIDING COPPER EDGE DAMPER -> ${pin.short}. ${cState.bowed[cState.pinIdx] ? `Recorded on slate: m = ${pin.m}, n = ${pin.n}, Q⁻¹ = ${pin.qInv.toFixed(2)} × 10⁻⁴.` : 'Draw [2] Bow Test Stroke to observe nodal lines (m, n) and ring-down Q⁻¹.'}`;
    };

    const bowTestStroke = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      const pin = PIN_SPECS[cState.pinIdx];
      cState.bowed[cState.pinIdx] = true;
      cState.transducerActive = false;
      cState.bowTimer = BOW_DUR;
      cState.statusMsg = `MEASURED ${pin.short}: (m=${pin.m}, n=${pin.n}) · Q⁻¹=${pin.qInv.toFixed(2)}×10⁻⁴`;
      cState.statusCol = '#67e8f9';
      drawStrobeSlate();
      if (sound && typeof sound.playChladniPlateAction === 'function') {
        sound.playChladniPlateAction(pin.matIdx);
      } else {
        sound?.playTuningFork?.(440);
      }
      return `BOW TEST STROKE (${pin.short}) — Stroboscope observes m = ${pin.m}, n = ${pin.n} quartz nodal lines; Zener ring-down pickup measures internal friction Q⁻¹ = ${pin.qInv.toFixed(2)} × 10⁻⁴.`;
    };

    const stepFreq = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      cState.freqIdx = (cState.freqIdx + 1) % DRIVE_FREQS.length;
      cState.transducerActive = false;
      const drv = DRIVE_FREQS[cState.freqIdx];
      cState.statusMsg = `HP 200CD ARMED AT ${drv.hz} Hz — PRESS [4] TO TEST LOCK`;
      cState.statusCol = '#fde68a';
      drawStrobeSlate();
      sound?.playClockTick?.();
      return `HP 200CD AUDIO OSCILLATOR -> ${drv.hz} Hz.`;
    };

    const commitResonanceLock = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      const pin = PIN_SPECS[cState.pinIdx];
      const drv = DRIVE_FREQS[cState.freqIdx];
      if (!cState.bowed[cState.pinIdx]) {
        cState.statusMsg = `INTERLOCK: DRAW [2] BOW ON ${pin.short} FIRST!`;
        cState.statusCol = '#fca5a5';
        drawStrobeSlate();
        sound?.playClockTick?.();
        return `UNBOWED NODAL STATION — Draw [2] Bow Test Stroke on ${pin.short} first to measure (m, n) and internal friction Q⁻¹ before driving the HP 200CD transducer!`;
      }

      const expectedHz = 20 * (pin.m * pin.m + pin.n * pin.n);
      if (drv.hz !== expectedHz) {
        cState.transducerActive = false;
        cState.bowTimer = 0.22; // brief sand scatter!
        cState.statusMsg = `BEAT CHATTER: ${drv.hz} Hz != 20*(${pin.m}²+${pin.n}²) Hz`;
        cState.statusCol = '#fca5a5';
        drawStrobeSlate();
        sound?.playClockTick?.();
        return `OFF-RESONANCE BEAT CHATTER (${drv.hz} Hz vs. f_(${pin.m},${pin.n}) = ${expectedHz} Hz) — Flexural beats scatter the quartz sand across the antinodes.`;
      }

      if (pin.qInv > 0.40) {
        cState.transducerActive = false;
        cState.statusMsg = `THERMOELASTIC QUENCH: Q⁻¹=${pin.qInv.toFixed(2)} > 0.40 (×10⁻⁴)`;
        cState.statusCol = '#fb923c';
        drawStrobeSlate();
        sound?.playClockTick?.();
        return `ZENER THERMOELASTIC DAMPING (${pin.short} @ ${drv.hz} Hz · Q⁻¹ = ${pin.qInv.toFixed(2)} × 10⁻⁴ > 0.40 × 10⁻⁴) — Transverse heat flow across the 2.50 mm bronze plate quenches the (${pin.m}, ${pin.n}) standing wave within 0.4 s!`;
      }

      cState.solved = true;
      cState.transducerActive = true;
      cState.bowTimer = BOW_DUR;
      cState.statusMsg = '★ CERTIFIED: PIN C (5, 2) @ 580 Hz · Q = 45,450 ★';
      cState.statusCol = '#4ade80';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('chladni_107h_zener_note'));
      drawStrobeSlate();
      if (sound?.playDiscoveryMotif) sound.playDiscoveryMotif();
      else if (sound?.playChladniPlateAction) sound.playChladniPlateAction(2);
      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('chladni_107h_cymatic', {
          preset: 'chladni_gold',
          level: 0.94,
          durSec: 420,
          mode: 1,
          floor: '1',
          room: '107H',
          label: 'Chladni–Zener Cymatic Resonance (107H)',
          toast: `Someone in Porter 107H${who} has set the quartz sand singing — warm cymatic gold resonates across all 8 decks…`,
          by: game.travelerName || '',
        });
      }
      return `ADIABATIC CYMATIC RESONANCE LOCKED (PIN C · MODE (5, 2) @ 580 Hz · Q⁻¹ = 0.22 × 10⁻⁴) — Golden quartz sand snaps into an 18-compartment octagonal lattice with zero thermoelastic quench, bathing all 8 decks in warm quartz-gold light for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unclipping Clarence Zener’s 1948 Metallurgical Assay [5]!`;
    };

    const openZenerAssay = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isZenerNoteUnlocked(game) && !cState.solved) {
        return 'Clarence Zener’s 1948 Assay Note is clipped under the locked transducer — bow the nodal pins [2] and lock an adiabatic low-loss Chladni eigenmode [4] first!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(zenerAssayDoc);
      return 'Opened Clarence Zener’s 1948 Anelasticity & Relay Metallurgy Assay (PH 107H-48).';
    };

    const inspectChladniIntro = (sound, game) => {
      cState.gameRef = game || cState.gameRef;
      sound?.playClockTick?.();
      return 'CHLADNI & ZENER ANELASTICITY BENCH (PORTER 107H) — Read the 1948 Carnegie Tech Assay Plate on the right easel: survey [1] Nodal Pins with [2] Bow Test Stroke to measure raw (m, n) and Q⁻¹, tune [3] HP 200CD Drive to f_(m,n) = 20·(m² + n²) Hz inside the Q⁻¹ <= 0.40×10⁻⁴ adiabatic window, then [4] Lock Transducer!';
    };

    interactables.push({
      x,
      y: y + 1.05,
      z,
      radius: 2.75,
      inspectObj: g,
      label: 'Calibrate Chladni & Zener Anelasticity Plate (107H)',
      customInspect: {
        fyOffset: 0.98,
        pitch: -0.34,
        dist: 1.06,
        kicker: 'ACOUSTIC ANELASTICITY MINIGAME · PORTER 107H',
        title: 'Zener & Chladni Nodal-Plate Calibration Bench (1948)',
        operateLabel: 'Lock HP 200CD Transducer [Space]',
      },
      minigame: {
        id: 'chladni_107h',
        fxId: 'chladni_107h_cymatic',
        getControls: (game) => {
          cState.gameRef = game || cState.gameRef;
          const pin = PIN_SPECS[cState.pinIdx];
          const drv = DRIVE_FREQS[cState.freqIdx];
          const fx = game?.collab?.getWorldEffect?.('chladni_107h_cymatic');
          const fxActive = Boolean(fx?.active);
          const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
          const noteReady = Boolean(cState.solved || isZenerNoteUnlocked(game));
          const bowedCount = cState.bowed.filter(Boolean).length;
          const buttons = [
            {
              key: '1',
              label: `Nodal Pin: ${pin.short}`,
              onClick: (s, gm) => stepPin(s, gm),
            },
            {
              key: '2',
              label: cState.bowed[cState.pinIdx] ? `Re-Bow ${pin.short} (Measured)` : 'Draw Bow Test Stroke',
              onClick: (s, gm) => bowTestStroke(s, gm),
            },
            {
              key: '3',
              label: `HP 200CD: ${drv.hz} Hz`,
              onClick: (s, gm) => stepFreq(s, gm),
            },
            {
              key: '4',
              primary: true,
              label: noteReady ? 'Re-Lock Adiabatic Mode' : 'Lock HP 200CD Transducer',
              onClick: (s, gm) => commitResonanceLock(s, gm),
            },
          ];
          if (noteReady) {
            buttons.push({
              key: '5',
              label: 'Read 1948 Zener Note',
              onClick: (s, gm) => openZenerAssay(s, gm),
            });
          }
          const rawLine = cState.bowed[cState.pinIdx]
            ? `${pin.short}: m=${pin.m}, n=${pin.n}, Q⁻¹=${pin.qInv.toFixed(2)}×10⁻⁴`
            : `${pin.short}: unbowed (press [2])`;
          const sharedTag = fxActive && !noteReady ? ` · [Shared Cymatic Glow (${remSec}s)]` : '';
          return {
            status: noteReady
              ? `CYMATIC MANDALA CERTIFIED (${fxActive ? `${remSec}s` : 'Personal Log'}) · PIN C (5, 2) @ 580 Hz`
              : `${rawLine} · Dial ${drv.hz} Hz (${bowedCount}/3 pins bowed)${sharedTag}`,
            meter: {
              label: noteReady ? 'ADIABATIC Q' : 'PIN SURVEY',
              value: noteReady ? 1.0 : Number((0.14 + 0.18 * bowedCount).toFixed(2)),
              text: noteReady ? 'Q = 45,450 LOCKED' : `${bowedCount} / 3 BOWED`,
              good: noteReady,
            },
            buttons,
          };
        },
      },
      action: (sound, game) => (game?.inspectState?.active ? commitResonanceLock(sound, game) : inspectChladniIntro(sound, game)),
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // T. WHEATSTONE RESISTANCE BRIDGE & MIRROR GALVANOMETER BENCH
  // -------------------------------------------------------------------------
  buildWheatstoneBridge(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmarkC1 = Boolean(opts && opts.isLandmarkC1);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Quartersawn Oak Metrology Table + NBS Manganin Standard Resistor & Weston Cell!
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.80, 0.74), this.mats.oak);
    table.position.y = 0.40;
    g.add(table);

    // NBS Bifilar Manganin Standard Resistor Cylinder & Weston Cadmium Cell at rear-left
    const stdCell = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.11), this.mats.mahogany);
    stdCell.position.set(-0.42, 0.86, -0.18);
    g.add(stdCell);
    const manganinCan = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.13, 16), this.mats.brass);
    manganinCan.position.set(-0.22, 0.865, -0.20);
    g.add(manganinCan);

    // 2. Leeds & Northrup Type S Mahogany & Engraved Black Ebonite Decade Bridge Box (-X; +20 mm plane clearance + polygonOffset -2)!
    const bridgeBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.33), this.mats.mahogany);
    bridgeBox.position.set(-0.22, 0.87, 0.08);
    g.add(bridgeBox);
    const eboniteMat = this.wheatstoneTopMat.clone();
    eboniteMat.polygonOffset = true;
    eboniteMat.polygonOffsetFactor = -2;
    eboniteMat.polygonOffsetUnits = -2;
    const eboniteTop = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.305), eboniteMat);
    eboniteTop.rotation.x = -Math.PI * 0.5;
    eboniteTop.position.set(-0.22, 0.960, 0.08);
    g.add(eboniteTop);

    // 5 Articulated Laminated-Copper Brush Decade Switches (Ratio + 1000, 100, 10, 1 Ω)
    const dialOffsets = [
      [-0.38, 0.04], [-0.28, 0.03], [-0.19, 0.03], [-0.10, 0.03], [-0.02, 0.09],
    ];
    const decadeKnobs = [];
    dialOffsets.forEach(([dx, dz], idx) => {
      const kGrp = new THREE.Group();
      kGrp.position.set(dx, 0.974, dz);
      const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.052), this.mats.copper);
      wiper.position.z = -0.010;
      kGrp.add(wiper);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.024, 14), this.charcoalKey);
      knob.position.y = 0.010;
      kGrp.add(knob);
      g.add(kGrp);
      decadeKnobs.push({ grp: kGrp, targetY: (idx - 2) * 0.45 });
    });

    // 2 Spring Telegraph Tap Keys (`BA` Battery & `GA` Galvanometer) + Brass Binding Posts!
    const tapKeys = [];
    for (let k = 0; k < 2; k++) {
      const kp = new THREE.Group();
      kp.position.set(-0.40 + k * 0.065, 0.964, 0.195);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.004, 0.048), this.mats.brass);
      strap.position.z = 0.016;
      kp.add(strap);
      const button = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 12), this.charcoalKey);
      button.position.set(0, 0.008, 0.032);
      kp.add(button);
      g.add(kp);
      tapKeys.push(kp);
    }
    for (let bp = 0; bp < 4; bp++) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.022, 10), this.mats.brass);
      post.position.set(-0.14 + bp * 0.048, 0.970, 0.21);
      g.add(post);
    }

    // 3. Tall D’Arsonval Suspended-Coil Mirror Galvanometer (+X, Rear) + Lamp-and-Scale Readout (+X, Front)!
    const galvBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.045, 16), this.mats.darkIron);
    galvBase.position.set(0.28, 0.822, -0.10);
    g.add(galvBase);
    for (let lv = 0; lv < 3; lv++) {
      const a = (lv / 3) * Math.PI * 2;
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), this.mats.brass);
      foot.position.set(0.28 + Math.cos(a) * 0.125, 0.815, -0.10 + Math.sin(a) * 0.125);
      g.add(foot);
    }

    const galvChamber = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.20, 18), this.mats.brass);
    galvChamber.position.set(0.28, 0.945, -0.10);
    g.add(galvChamber);
    const suspensionTube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.27, 12), this.mats.brass);
    suspensionTube.position.set(0.28, 1.18, -0.10);
    g.add(suspensionTube);

    // Visible front circular glass window + suspended rotating silvered mirror & copper coil (`galvCoil`)!
    const galvWindow = new THREE.Mesh(new THREE.CircleGeometry(0.056, 16), this.glassSplitter);
    galvWindow.position.set(0.28, 0.955, 0.002);
    g.add(galvWindow);
    const galvCoil = new THREE.Group();
    galvCoil.position.set(0.28, 0.955, -0.045);
    const coilRect = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.058, 0.008), this.mats.copper);
    galvCoil.add(coilRect);
    const concMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 14), this.mats.mercury);
    concMirror.rotation.x = Math.PI * 0.5;
    concMirror.position.y = 0.042;
    galvCoil.add(concMirror);
    g.add(galvCoil);

    // Front Lamp-and-Scale Translucent `50–0–50` Millimeter Scale Hood (+20 mm plane clearance + polygonOffset -2)
    const scalePost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.18, 10), this.mats.darkIron);
    scalePost.position.set(0.28, 0.89, 0.20);
    g.add(scalePost);
    const projLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.09, 12), this.mats.brass);
    projLamp.rotation.x = Math.PI * 0.5;
    projLamp.position.set(0.28, 0.915, 0.16);
    g.add(projLamp);

    const scaleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.078, 0.018), this.mats.mahogany);
    scaleFrame.position.set(0.28, 1.005, 0.21);
    g.add(scaleFrame);
    const scaleFaceMat = this.galvScaleMat.clone();
    scaleFaceMat.polygonOffset = true;
    scaleFaceMat.polygonOffsetFactor = -2;
    scaleFaceMat.polygonOffsetUnits = -2;
    const scaleFace = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.064), scaleFaceMat);
    scaleFace.position.set(0.28, 1.005, 0.239);
    g.add(scaleFace);

    const spotGrp = new THREE.Group();
    spotGrp.position.set(0.28, 1.005, 0.259);
    const spotMat = new THREE.MeshBasicMaterial({ color: '#78ffbe' });
    const spotDisc = new THREE.Mesh(new THREE.CircleGeometry(0.016, 14), spotMat);
    spotGrp.add(spotDisc);
    const spotHairline = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.032, 0.004), this.charcoalKey);
    spotHairline.position.z = 0.006;
    spotGrp.add(spotHairline);
    g.add(spotGrp);

    // -----------------------------------------------------------------------
    // LANDMARK MODE B MINIGAME #17 (SUB-BASEMENT C · ROOM C1 EAST BEDROCK BAY):
    // 1918 Leeds & Northrup No. 5300 Type S Decade Wheatstone Bridge, Megger
    // Bedrock Insulation Assay & D'Arsonval Ratio-Arm Null (?v=168)
    // -----------------------------------------------------------------------
    if (isLandmarkC1) {
      const LOOP_SPECS = [
        {
          id: 'LOOP_A',
          short: 'Loop A · C2–B33 Shield',
          title: 'Loop A · C2–B33 Mineral-Insulated Shield',
          rInsMohm: 240.0,
          rInsLabel: '240.0 MΩ',
          ratioAB: 0.25,
          ratioLabel: '0.25 (1:4)',
          rxOhm: 355.0,
          rxLabel: '355.0 Ω',
        },
        {
          id: 'LOOP_B',
          short: 'Loop B · Tug-3 Stub',
          title: 'Loop B · Severed Tug-3 Collar Stub',
          rInsMohm: 0.8,
          rInsLabel: '0.8 MΩ',
          ratioAB: 0.10,
          ratioLabel: '0.10 (1:10)',
          rxOhm: 124.0,
          rxLabel: '124.0 Ω',
        },
        {
          id: 'LOOP_C',
          short: 'Loop C · Sump Trace',
          title: 'Loop C · Sub-Slab Sump Heater Loop',
          rInsMohm: 12.0,
          rInsLabel: '12.0 MΩ',
          ratioAB: 1.00,
          ratioLabel: '1.00 (1:1)',
          rxOhm: 640.0,
          rxLabel: '640.0 Ω',
        },
      ];

      const DECADE_CHOICES = [
        { ohm: 88.75, label: '88.75 Ω', dials: [-0.95, 0.0, -0.35, -0.35, -0.70] },  // Inverted ratio trap: 0.25 * 355!
        { ohm: 355.0, label: '355.0 Ω', dials: [0.0, 0.0, -0.52, -0.70, -0.70] },    // Unity ratio trap: 1.00 * 355
        { ohm: 1240.0, label: '1,240 Ω', dials: [-0.52, -1.05, -0.35, -0.70, 0.0] }, // Loop B decoy
        { ohm: 1420.0, label: '1,420 Ω', dials: [-0.72, -1.05, -0.70, -0.35, 0.0] }, // Exact null: 355.0 / 0.25 = 1,420 Ω!
      ];

      const wState = {
        loopIdx: 1,
        decadeIdx: 0,
        tested: [false, false, false],
        solved: false,
        gameRef: null,
      };
      this._resetHooks.push(() => {
        wState.loopIdx = 1;
        wState.decadeIdx = 0;
        wState.tested = [false, false, false];
        wState.solved = false;
        syncBridge3D(null);
      });
      const isNoteUnlocked = (gm) => Boolean((gm || wState.gameRef)?.hasDiscovery?.('wheatstone_c1_ln_note'));

      // Three armoured copper sub-tunnel trunk cables rising into a brass knife-switch selector behind table
      const selectorBlock = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.08), this.mats.brass);
      selectorBlock.position.set(0.02, 0.88, -0.26);
      const lockJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const lockJewel = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), lockJewelMat);
      lockJewel.position.set(0.02, 0.975, -0.25);
      g.add(selectorBlock, lockJewel);
      for (const lx of [-0.08, 0.02, 0.12]) {
        const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.84, 10), this.mats.copper);
        riser.position.set(lx, 0.42, -0.30);
        g.add(riser);
      }

      // Left Angled Metrology Stand: Trunk Megger & D'Arsonval Galvanometer Scope (x = -0.86, yaw = +0.30)
      const leftStand = new THREE.Group();
      leftStand.position.set(-0.86, 0, 0.08);
      leftStand.rotation.y = 0.30;
      const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      lFoot.position.y = 0.02;
      const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      lCol.position.y = 0.49;
      const lBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.39, 0.030), this.mats.mahogany);
      lBack.position.set(0, 1.04, 0);
      leftStand.add(lFoot, lCol, lBack);

      const sCanv = document.createElement('canvas');
      sCanv.width = 544;
      sCanv.height = 384;
      const sCtx = sCanv.getContext('2d');
      const sTex = new THREE.CanvasTexture(sCanv);
      sTex.colorSpace = THREE.SRGBColorSpace;
      const sFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.50, 0.35),
        new THREE.MeshStandardMaterial({
          map: sTex,
          emissive: '#ffffff',
          emissiveMap: sTex,
          emissiveIntensity: 0.34,
          roughness: 0.44,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      sFace.position.set(0, 1.04, 0.037); // +22 mm proud of lBack front face (0.015)
      leftStand.add(sFace);
      g.add(leftStand);

      // Right Angled Specification Stand: 1918 Leeds & Northrup Type S Balance Laws (x = +0.86, yaw = -0.30)
      const rightStand = new THREE.Group();
      rightStand.position.set(0.86, 0, 0.08);
      rightStand.rotation.y = -0.30;
      const rFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      rFoot.position.y = 0.02;
      const rCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      rCol.position.y = 0.49;
      const rBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.030), this.mats.mahogany);
      rBack.position.set(0, 1.04, 0);
      rightStand.add(rFoot, rCol, rBack);

      const rCanv = document.createElement('canvas');
      rCanv.width = 512;
      rCanv.height = 368;
      const rCtx = rCanv.getContext('2d');
      if (rCtx) {
        rCtx.fillStyle = '#151b24';
        rCtx.fillRect(0, 0, 512, 368);
        rCtx.strokeStyle = '#d6a84f';
        rCtx.lineWidth = 5;
        rCtx.strokeRect(10, 10, 492, 348);

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#f8dfa4';
        rCtx.font = 'bold 17px Georgia, serif';
        rCtx.fillText('LEEDS & NORTHRUP No. 5300 BRIDGE SPEC', 256, 42, 460);
        rCtx.fillStyle = '#7dd3fc';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('SUB-TUNNEL BEDROCK CABLE ASSAY · VAULT C1', 256, 66, 460);

        rCtx.textAlign = 'left';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 1 — BEDROCK INSULATION HOLD-OFF:', 26, 104, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13px "Courier New", monospace';
        rCtx.fillText('• Certified trunk requires R_ins >= 50.0 MΩ to', 32, 130, 452);
        rCtx.fillText('  bedrock (lower values shunt galvanometer null!).', 32, 152, 452);

        rCtx.fillStyle = '#67e8f9';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 2 — WHEATSTONE RATIO-ARM NULL (I_g = 0):', 26, 192, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('• At zero deflection:  R_x = (A / B) · R_s', 32, 218, 452);
        rCtx.fillStyle = '#bbf7d0';
        rCtx.font = 'bold 14.5px "Courier New", monospace';
        rCtx.fillText('• Dial Decade R_s  =  R_x / (A / B)', 32, 246, 452);
        rCtx.fillStyle = '#fca5a5';
        rCtx.font = '12.5px "Courier New", monospace';
        rCtx.fillText('  (Beware inverted trap R_x · (A/B) when A/B < 1!)', 32, 272, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.45)';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(24, 294, 464, 50);
        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#fde047';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('[1] LOOP -> [2] TAP BA+GA -> [3] DECADE R_s -> [4] LOCK', 256, 324, 444);
      }
      const rTex = new THREE.CanvasTexture(rCanv);
      rTex.colorSpace = THREE.SRGBColorSpace;
      const rFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.48, 0.34),
        new THREE.MeshStandardMaterial({
          map: rTex,
          emissive: '#ffffff',
          emissiveMap: rTex,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rFace.position.set(0, 1.04, 0.037);
      rightStand.add(rFace);
      g.add(rightStand);

      const drawBridgeScope = (gm) => {
        if (!sCtx) return;
        const lp = LOOP_SPECS[wState.loopIdx];
        const dec = DECADE_CHOICES[wState.decadeIdx];
        const isTested = wState.tested[wState.loopIdx];
        const certified = Boolean(wState.solved || isNoteUnlocked(gm));

        sCtx.fillStyle = '#0c151f';
        sCtx.fillRect(0, 0, 544, 384);
        sCtx.strokeStyle = certified ? '#34d399' : '#d6a84f';
        sCtx.lineWidth = 5;
        sCtx.strokeRect(10, 10, 524, 364);

        sCtx.textAlign = 'center';
        sCtx.fillStyle = '#f8dfa4';
        sCtx.font = 'bold 17px Georgia, serif';
        sCtx.fillText('SUB-TUNNEL MEGGER & D’ARSONVAL SCOPE · C1', 272, 42, 496);
        sCtx.fillStyle = '#7dd3fc';
        sCtx.font = 'bold 13px "Courier New", monospace';
        sCtx.fillText(`SELECTED TRUNK: ${lp.title.toUpperCase()}`, 272, 68, 496);

        // Raw measurement rows for Loops A, B, C (zero verdict spoilers!)
        LOOP_SPECS.forEach((sp, idx) => {
          const ry = 110 + idx * 54;
          const sel = idx === wState.loopIdx;
          sCtx.fillStyle = sel ? 'rgba(52, 211, 153, 0.12)' : 'rgba(255, 255, 255, 0.035)';
          sCtx.fillRect(24, ry - 22, 496, 44);
          if (sel) {
            sCtx.strokeStyle = 'rgba(110, 231, 183, 0.55)';
            sCtx.lineWidth = 1.8;
            sCtx.strokeRect(24, ry - 22, 496, 44);
          }
          sCtx.textAlign = 'left';
          sCtx.fillStyle = sel ? '#fde047' : '#cbd5e1';
          sCtx.font = 'bold 13px "Courier New", monospace';
          sCtx.fillText(sp.short, 34, ry - 2, 178);
          if (wState.tested[idx]) {
            sCtx.fillStyle = '#e2e8f0';
            sCtx.font = '12.5px "Courier New", monospace';
            sCtx.fillText(`R_ins = ${sp.rInsLabel}  ·  Ratio A/B = ${sp.ratioLabel}`, 218, ry - 4, 292);
            sCtx.fillStyle = '#93c5fd';
            sCtx.fillText(`Measured Loop Resistance R_x = ${sp.rxLabel}`, 218, ry + 14, 292);
          } else {
            sCtx.fillStyle = '#94a3b8';
            sCtx.font = 'italic 13px Georgia, serif';
            sCtx.fillText('Untested — select loop & press [2] to tap BA+GA', 218, ry + 4, 292);
          }
        });

        sCtx.strokeStyle = certified ? 'rgba(52, 211, 153, 0.72)' : 'rgba(214, 168, 79, 0.50)';
        sCtx.lineWidth = 2;
        sCtx.strokeRect(24, 272, 496, 86);
        sCtx.textAlign = 'center';
        sCtx.fillStyle = '#67e8f9';
        sCtx.font = 'bold 14px "Courier New", monospace';
        sCtx.fillText(
          `DECADE RHEOSTAT R_s: ${dec.label}   (WESTON CELL 1.0186 V)`,
          272,
          298,
          472
        );
        sCtx.fillStyle = certified ? '#6ee7b7' : '#fde68a';
        sCtx.font = 'bold 13px "Courier New", monospace';
        sCtx.fillText(
          certified
            ? '★ D’ARSONVAL ZERO-CURRENT NULL CERTIFIED: Loop A · 1,420 Ω ★'
            : (isTested
                ? `LOOP MEASURED: R_x = ${lp.rxLabel} — COMPUTE R_s = R_x / (A/B) & PRESS [4]`
                : 'PRESS [2] TO TAP BA+GA KEYS & MEASURE MEGGER HOLD-OFF'),
          272,
          326,
          472
        );
        sCtx.fillStyle = '#94a3b8';
        sCtx.font = '12px "Courier New", monospace';
        sCtx.fillText(
          certified
            ? 'PRESS [5] FOR 1918 LEEDS & NORTHRUP SUB-BEDROCK CABLE ASSAY'
            : 'SUB-BASEMENT C1 <-> SUB-ROTUNDA B33 REFERENCE SHIELD BUS',
          272,
          346,
          472
        );
        sTex.needsUpdate = true;
      };

      let targetSpotX = 0.095;
      let kickSpotX = 0.08;
      let swingTimerC1 = 0;
      const SWING_DUR_C1 = 1.35;

      const syncBridge3D = (gm) => {
        const lp = LOOP_SPECS[wState.loopIdx];
        const dec = DECADE_CHOICES[wState.decadeIdx];
        dec.dials.forEach((ang, idx) => {
          decadeKnobs[idx].targetY = ang;
        });
        if (!wState.tested[wState.loopIdx]) {
          targetSpotX = 0.095;
        } else {
          const effRx = lp.ratioAB * dec.ohm;
          const diff = (effRx - lp.rxOhm) / Math.max(40, lp.rxOhm);
          targetSpotX = Math.max(-0.145, Math.min(0.145, diff * 0.16));
          if (lp.rInsMohm < 50.0 && Math.abs(targetSpotX) < 0.03) {
            targetSpotX = -0.065; // bedrock leakage current prevents true zero null!
          }
        }
        drawBridgeScope(gm);
      };
      syncBridge3D(null);

      const lnMemo = CANONICAL_ANTIQUITY_DOCS.wheatstone_c1_leeds_northrup_assay;

      const stepLoop = (sound, gm) => {
        wState.gameRef = gm || wState.gameRef;
        wState.loopIdx = (wState.loopIdx + 1) % LOOP_SPECS.length;
        swingTimerC1 = 0.55;
        kickSpotX = 0.07;
        sound?.playLeverClunk?.() || sound?.playClockTick?.();
        syncBridge3D(gm);
        return `Switched knife-switch trunk selector to ${LOOP_SPECS[wState.loopIdx].title}. Press [2] to tap BA+GA and measure bedrock hold-off.`;
      };

      const measureLoop = (sound, gm) => {
        wState.gameRef = gm || wState.gameRef;
        wState.tested[wState.loopIdx] = true;
        swingTimerC1 = SWING_DUR_C1;
        kickSpotX = 0.11;
        sound?.playWheatstoneAction?.(wState.loopIdx) || sound?.playClockTick?.();
        syncBridge3D(gm);
        const lp = LOOP_SPECS[wState.loopIdx];
        return `Tapped BA+GA keys on ${lp.short} — bedrock insulation R_ins = ${lp.rInsLabel}, bridge ratio arm A/B = ${lp.ratioLabel}, unknown trunk resistance R_x = ${lp.rxLabel}.`;
      };

      const stepDecade = (sound, gm) => {
        wState.gameRef = gm || wState.gameRef;
        wState.decadeIdx = (wState.decadeIdx + 1) % DECADE_CHOICES.length;
        swingTimerC1 = 0.85;
        kickSpotX = -0.08;
        sound?.playClockTick?.();
        syncBridge3D(gm);
        return `Rotated laminated-copper decade wipers to R_s = ${DECADE_CHOICES[wState.decadeIdx].label}.`;
      };

      const certifyNull = (sound, gm) => {
        wState.gameRef = gm || wState.gameRef;
        const lp = LOOP_SPECS[wState.loopIdx];
        const dec = DECADE_CHOICES[wState.decadeIdx];
        if (!wState.tested[wState.loopIdx]) {
          sound?.playClockTick?.();
          return `UNTESTED TRUNK LOOP — Press [2] to tap the BA+GA telegraph keys and measure ${lp.short} before certifying a D’Arsonval null!`;
        }
        if (lp.rInsMohm < 50.0) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `INSULATION LEAKAGE TRAP — ${lp.short} measured R_ins = ${lp.rInsLabel} (< 50.0 MΩ bedrock hold-off; stray ground current shunts the D’Arsonval coil off zero). Select a dry mineral-insulated trunk!`;
        }
        if (Math.abs(dec.ohm - 88.75) < 0.1) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return 'INVERTED RATIO-ARM TRAP — Dialing R_s = 88.75 Ω (= R_x · A/B) multiplies by 0.25 instead of dividing! Since R_x = (A/B) · R_s, you need R_s = R_x / 0.25 = 4 · R_x.';
        }
        if (Math.abs(dec.ohm - 1420.0) > 0.5) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `BRIDGE IMBALANCE DEFLECTION — At Ratio A/B = 0.25 and R_x = 355.0 Ω, R_s = ${dec.label} gives (A/B)·R_s = ${(0.25 * dec.ohm).toFixed(2)} Ω, deflecting the D’Arsonval mirror spot off zero. Compute R_s = R_x / (A/B)!`;
        }

        wState.solved = true;
        const newlyUnlocked = Boolean(gm?.recordDiscovery?.('wheatstone_c1_ln_note'));
        const whoLn = gm?.travelerName ? ` (${gm.travelerName})` : '';
        gm?.collab?.triggerWorldEffect?.('wheatstone_c1_galvano', {
          preset: 'galvano_emerald',
          durSec: 420,
          floor: 'C',
          room: 'C1',
          label: 'Leeds & Northrup D’Arsonval Zero-Current Null (C1)',
          toast: `Sub-Basement Vault C1${whoLn} balanced the D’Arsonval mirror spot — steady galvanometer emerald glows beneath the slab…`,
          by: gm?.travelerName || '',
        });
        swingTimerC1 = SWING_DUR_C1;
        kickSpotX = 0.10;
        syncBridge3D(gm);
        sound?.playDiscoveryMotif?.() || sound?.playWheatstoneAction?.(0) || sound?.playClockTick?.();
        return `D’ARSONVAL ZERO-CURRENT NULL CERTIFIED${newlyUnlocked ? ' [Discovery Logged]' : ''} — On Loop A (R_ins = 240.0 MΩ, A/B = 0.25, R_x = 355.0 Ω), dialing R_s = 355.0 / 0.25 = 1,420 Ω damps the mirror hairline dead-center on 0.00 µA! Press [5] to read the 1918 Leeds & Northrup assay.`;
      };

      const openLnMemo = (sound, gm) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        gm?.openLetterModal?.(lnMemo);
        return 'Opened the 1918 Leeds & Northrup Type S Manganin Standard & Sub-Bedrock Cable Assay (Vault C1).';
      };

      animators.push((t, dt = 0.016) => {
        for (const dk of decadeKnobs) {
          dk.grp.rotation.y += (dk.targetY - dk.grp.rotation.y) * Math.min(1, dt * 9.5);
        }
        let offset = targetSpotX;
        if (swingTimerC1 > 0) {
          swingTimerC1 = Math.max(0, swingTimerC1 - dt);
          const el = SWING_DUR_C1 - swingTimerC1;
          tapKeys[0].rotation.x = (el > 0.14 && el < 0.48) ? 0.14 : 0;
          tapKeys[1].rotation.x = (el > 0.24 && el < 0.54) ? 0.14 : 0;
          const oscT = Math.max(0, el - 0.22);
          offset = targetSpotX + kickSpotX * Math.exp(-oscT * 3.5) * Math.cos(oscT * 15.0);
        } else {
          tapKeys[0].rotation.x = 0;
          tapKeys[1].rotation.x = 0;
          if (Math.abs(targetSpotX) > 0.01) {
            offset += Math.sin(t * 2.4 + z) * 0.007;
          }
        }
        spotGrp.position.x = 0.28 + offset;
        galvCoil.rotation.y = offset * 2.2;
        const certified = Boolean(wState.solved || isNoteUnlocked(null));
        spotMat.color.setHex(Math.abs(offset) < 0.012 ? 0x6dffb8 : 0xffbe58);
        lockJewelMat.color.set(certified ? '#34d399' : '#d97706');
      });

      interactables.push({
        x,
        y: y + 1.02,
        z,
        radius: 2.6,
        inspectObj: g,
        label: 'Balance Leeds & Northrup Sub-Tunnel Wheatstone Bridge (C1)',
        customInspect: {
          fyOffset: 1.02,
          pitch: -0.16,
          dist: 1.32,
          kicker: 'SUB-BEDROCK RESISTANCE METROLOGY · VAULT C1',
          title: '1918 Leeds & Northrup No. 5300 Bridge & D’Arsonval Galvanometer',
          operateLabel: 'Certify D’Arsonval Null [Space]',
        },
        minigame: {
          id: 'wheatstone_c1',
          fxId: 'wheatstone_c1_galvano',
          getControls: (game) => {
            wState.gameRef = game || wState.gameRef;
            const lp = LOOP_SPECS[wState.loopIdx];
            const dec = DECADE_CHOICES[wState.decadeIdx];
            const fx = game?.collab?.getWorldEffect?.('wheatstone_c1_galvano');
            const fxActive = Boolean(fx?.active);
            const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
            const noteReady = Boolean(wState.solved || isNoteUnlocked(game));
            const testedCount = wState.tested.filter(Boolean).length;
            const buttons = [
              {
                key: '1',
                label: `Trunk: ${lp.short}`,
                onClick: (s, gm) => stepLoop(s, gm),
              },
              {
                key: '2',
                label: wState.tested[wState.loopIdx] ? `Re-Tap ${lp.short} (Measured)` : 'Tap BA+GA & Measure Loop',
                onClick: (s, gm) => measureLoop(s, gm),
              },
              {
                key: '3',
                label: `Decade R_s: ${dec.label}`,
                onClick: (s, gm) => stepDecade(s, gm),
              },
              {
                key: '4',
                primary: true,
                label: noteReady ? 'Re-Certify D’Arsonval Null' : 'Certify D’Arsonval Null',
                onClick: (s, gm) => certifyNull(s, gm),
              },
            ];
            if (noteReady) {
              buttons.push({
                key: '5',
                label: 'Read 1918 L&N Metrology Note',
                onClick: (s, gm) => openLnMemo(s, gm),
              });
            }
            const rawLine = wState.tested[wState.loopIdx]
              ? `${lp.short}: R_ins=${lp.rInsLabel}, A/B=${lp.ratioAB.toFixed(2)}, R_x=${lp.rxLabel}`
              : `${lp.short}: untested (press [2])`;
            const sharedTag = fxActive && !noteReady ? ` · [Shared Mirror-Beam Glow (${remSec}s)]` : '';
            return {
              status: noteReady
                ? `D’ARSONVAL NULL CERTIFIED (${fxActive ? `${remSec}s` : 'Personal Log'}) · Loop A · R_s = 1,420 Ω`
                : `${rawLine} · R_s ${dec.label} (${testedCount}/3 loops tested)${sharedTag}`,
              meter: {
                label: noteReady ? 'D’ARSONVAL NULL' : 'LOOP SURVEY',
                value: noteReady ? 1.0 : Number((0.15 + 0.18 * testedCount).toFixed(2)),
              },
              buttons,
            };
          },
        },
        action: (sound, game) => {
          wState.gameRef = game || wState.gameRef;
          const alreadyZoomed = Boolean(game?.inspectState?.active);
          if (game?.inspectState && !alreadyZoomed) {
            sound?.playClockTick?.();
            syncBridge3D(game);
            return 'LEEDS & NORTHRUP TYPE S WHEATSTONE BRIDGE (SUB-BASEMENT C1) — Use [1] to select a sub-tunnel cable loop, [2] to tap BA+GA and measure bedrock insulation R_ins and loop resistance R_x, [3] to dial Decade R_s = R_x / (A/B), and [4] to certify the D’Arsonval mirror null.';
          }
          return certifyNull(sound, game);
        },
      });
      group.add(g);
      return;
    }

    const bridgeStates = [
      {
        dials: [-0.52, -1.05, -0.35, -1.05, -0.35], // Ratio ×0.1, 1-4-1-4 => 141.4 / 1413.5 Ω NULL!
        steadyX: 0.0,
        kickX: 0.11,
        isNull: true,
        msg: 'Leeds & Northrup Type S Wheatstone Bridge [Exact Null · `R_x = 1,413.5 Ω`]: `BA` and `GA` keys tapped — D’Arsonval mirror hairline damps dead-center on `0.0 µA`!',
      },
      {
        dials: [-0.95, -0.52, 0.18, -1.40, -1.05],
        steadyX: -0.105,
        kickX: 0.09,
        isNull: false,
        msg: 'Leeds & Northrup Type S Wheatstone Bridge [Murray Loop Conduit Test · `-29.0 mm`]: Ratio arm `×0.01` localizes harmonic-relay cable resistance along Porter’s spine!',
      },
      {
        dials: [0.0, -1.05, -1.40, -1.40, -1.40], // NBS 1,000.0 Ω Manganin Standard exact null!
        steadyX: 0.0,
        kickX: -0.10,
        isNull: true,
        msg: 'Leeds & Northrup Type S Wheatstone Bridge [NBS `1,000.00 Ω` Manganin Standard]: Critical Ayrton shunt damping brings the mirror spot to a razor-sharp zero lock!',
      },
      {
        dials: [0.0, -0.70, -1.05, -1.40, -0.70],
        steadyX: 0.135,
        kickX: -0.08,
        isNull: false,
        msg: 'Leeds & Northrup Type S Wheatstone Bridge [Unbalanced `+38.5 mm`]: Decade wipers step to `2,102 Ω` — suspended coil twists right under `+14.2 µA` bridge imbalance!',
      },
    ];

    let stateIdx = 3; // start unbalanced (+38.5 mm) so first press balances dead-center on 1,413.5 Ω!
    let swingTimer = 0;
    const SWING_DUR = 1.45;

    animators.push((t, dt = 0.016) => {
      const st = bridgeStates[stateIdx];
      for (const dk of decadeKnobs) {
        dk.grp.rotation.y += (dk.targetY - dk.grp.rotation.y) * Math.min(1, dt * 9.5);
      }

      let offset = st.steadyX;
      if (swingTimer > 0) {
        swingTimer = Math.max(0, swingTimer - dt);
        const el = SWING_DUR - swingTimer;

        // Sequential BA (0.18..0.48s) and GA (0.26..0.52s) brass tap-key depression!
        tapKeys[0].rotation.x = (el > 0.16 && el < 0.50) ? 0.14 : 0;
        tapKeys[1].rotation.x = (el > 0.25 && el < 0.54) ? 0.14 : 0;

        // Realistic underdamped D'Arsonval torsion-ribbon oscillation around target point!
        const oscT = Math.max(0, el - 0.24);
        offset = st.steadyX + st.kickX * Math.exp(-oscT * 3.4) * Math.cos(oscT * 15.0);
      } else {
        tapKeys[0].rotation.x = 0;
        tapKeys[1].rotation.x = 0;
        if (!st.isNull) {
          offset += Math.sin(t * 2.4 + z) * 0.008;
        }
      }

      spotGrp.position.x = 0.28 + offset;
      galvCoil.rotation.y = offset * 2.2; // optical lever = 2θ!
      spotMat.color.setHex(Math.abs(offset) < 0.012 ? 0x6dffb8 : 0xffbe58);
    });

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      inspectObj: g,
      label: 'Balance Wheatstone Decade Bridge',
      customInspect: {
        fyOffset: 0.96,
        pitch: -0.20,
        dist: 0.90,
        kicker: 'LEEDS & NORTHRUP No. 5300 · PRECISION RESISTANCE METROLOGY & D’ARSONVAL NULL',
        title: 'Wheatstone Decade Bridge & Mirror Galvanometer',
        operateLabel: 'Dial Decades & Tap BA/GA Keys [Space]',
      },
      action: (sound) => {
        stateIdx = (stateIdx + 1) % bridgeStates.length;
        const st = bridgeStates[stateIdx];
        st.dials.forEach((ang, idx) => {
          decadeKnobs[idx].targetY = ang;
        });
        swingTimer = SWING_DUR;

        if (sound && typeof sound.playWheatstoneAction === 'function') {
          sound.playWheatstoneAction(stateIdx);
        } else if (sound) {
          sound.playClockTick();
        }
        return st.msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // U. 10-DRAWER ARCHITECTURAL BLUEPRINT FLAT-FILE CHEST & CYANOTYPE ROLLS
  // -------------------------------------------------------------------------
  buildBlueprintFlatFile(x, y, z, yaw, group, interactables, animators = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Recessed sanitary oak plinth base & corner legs with brass corner shoes
    const toeKick = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.085, 0.72), this.charcoalKey);
    toeKick.position.set(0, 0.0425, -0.01);
    g.add(toeKick);
    for (const [lx, lz] of [[-0.56, -0.36], [0.56, -0.36], [-0.56, 0.35], [0.56, 0.35]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.08), this.mats.mahogany);
      leg.position.set(lx, 0.045, lz);
      g.add(leg);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.024, 0.086), this.mats.brass);
      shoe.position.set(lx, 0.012, lz);
      g.add(shoe);
    }

    // 2. Two-tier 5-drawer quartersawn oak carcass with recessed dark drawer bay & molded belt rail
    // Dark recessed interior box so open drawers reveal a realistic shadowed cabinet interior behind them!
    const darkCavity = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.81, 0.74), this.charcoalKey);
    darkCavity.position.set(0, 0.495, -0.01);
    g.add(darkCavity);
    // Left, right & back framed oak panels
    for (const sx of [-0.575, 0.575]) {
      const sidePanel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 0.78), this.mats.oak);
      sidePanel.position.set(sx, 0.50, 0);
      g.add(sidePanel);
      // Recessed mahogany inset trim panels on cabinet sides
      for (const sy of [0.29, 0.71]) {
        const inset = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.31, 0.64), this.mats.mahogany);
        inset.position.set(sx, sy, 0);
        g.add(inset);
      }
    }
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.78, 0.032), this.mats.oak);
    backWall.position.set(0, 0.50, -0.365);
    g.add(backWall);

    // Lower plinth molding, middle stack-divider belt rail (between drawers 5 & 6), and upper frieze
    for (const ry of [0.095, 0.50, 0.905]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.21, 0.026, 0.80), this.mats.mahogany);
      rail.position.set(0, ry, 0.005);
      g.add(rail);
    }

    // 3. Ten shallow architectural map drawers (5 lower + 5 upper), with Drawers 3 & 6 built as full 3D sliding trays!
    const slidingDrawers = [];
    for (let row = 0; row < 10; row++) {
      const tierOffset = row >= 5 ? 0.028 : 0.0;
      const dy = 0.145 + row * 0.075 + tierOffset;
      const isMainOpen = row === 6;
      const isAjar = row === 2;
      const initPull = isMainOpen ? 0.34 : (isAjar ? 0.09 : 0.0);

      const dGrp = new THREE.Group();
      dGrp.position.set(0, dy, initPull);

      // Beveled mahogany drawer front
      const face = new THREE.Mesh(new THREE.BoxGeometry(1.09, 0.064, 0.022), this.mats.mahogany);
      face.position.set(0, 0, 0.388);
      dGrp.add(face);
      const faceLip = new THREE.Mesh(new THREE.BoxGeometry(1.07, 0.050, 0.008), this.mats.oak);
      faceLip.position.set(0, 0, 0.400);
      dGrp.add(faceLip);

      // Center brass index-card holder frame + cream archive label slip
      const tagFrame = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.034, 0.010), this.mats.brass);
      tagFrame.position.set(0, 0, 0.405);
      dGrp.add(tagFrame);
      const tagCard = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.022, 0.012), this.manilaMat);
      tagCard.position.set(0, 0, 0.406);
      dGrp.add(tagCard);

      // Twin cupped brass half-moon apothecary/drafting drawer pulls on left & right
      for (const hx of [-0.34, 0.34]) {
        const backPlate = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.032, 0.006), this.mats.brass);
        backPlate.position.set(hx, 0.002, 0.404);
        dGrp.add(backPlate);
        const cup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.020, 0.020, 0.082, 10, 1, false, 0, Math.PI),
          this.mats.brass
        );
        cup.rotation.z = Math.PI / 2;
        cup.rotation.x = -Math.PI * 0.15;
        cup.position.set(hx, -0.002, 0.408);
        dGrp.add(cup);
      }

      // Full 3D drawer tray box (dovetailed oak side rails, bottom board, brass sheet-depressor hood & blueprints!)
      if (isMainOpen || isAjar) {
        const trayDepth = 0.64;
        const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.010, trayDepth), this.mats.oak);
        bottom.position.set(0, -0.024, 0.388 - trayDepth * 0.5);
        dGrp.add(bottom);
        for (const rx of [-0.525, 0.525]) {
          const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.056, trayDepth), this.mats.oak);
          sideRail.position.set(rx, 0.0, 0.388 - trayDepth * 0.5);
          dGrp.add(sideRail);
        }
        // Stack of archival linen sheets inside drawer (>= 6mm separation between bottom, stack & print)
        const underStack = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.008, trayDepth - 0.06), this.manilaMat);
        underStack.position.set(0, -0.010, 0.37 - trayDepth * 0.5);
        dGrp.add(underStack);

        const topPrint = new THREE.Mesh(
          new THREE.PlaneGeometry(0.95, 0.52),
          isMainOpen ? this.diazoSheetMat : this.cyanotypeSheetMat
        );
        topPrint.rotation.x = -Math.PI / 2;
        topPrint.rotation.z = isMainOpen ? -0.018 : 0.01;
        topPrint.position.set(0.01, 0.004, 0.36 - 0.27);
        dGrp.add(topPrint);

        // Classic hinged brass front sheet-depressor hood (prevents blueprints from curling into the upper track)
        const hood = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.005, 0.085), this.mats.brass);
        hood.position.set(0, 0.016, 0.338);
        hood.rotation.x = 0.06;
        dGrp.add(hood);

        slidingDrawers.push({ grp: dGrp, curZ: initPull, targetZ: initPull, baseOpen: initPull });
      }

      g.add(dGrp);
    }

    // 4. Overhanging Drafting Worktop + Rear Pencil Stop Ledge (clean non-overlapping vertical tiers!)
    const topCap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.024, 0.84), this.mats.oak);
    topCap.position.set(0, 0.940, 0.005);
    g.add(topCap);
    const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.014, 0.85), this.mats.mahogany);
    topTrim.position.set(0, 0.916, 0.005);
    g.add(topTrim);
    const backStop = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.028, 0.026), this.mats.mahogany);
    backStop.position.set(0, 0.966, -0.398);
    g.add(backStop);

    // 5. Detailed Hornbostel Cyanotype Blueprint on Top + Brass Paperweights + T-Square + Rolled Linen Tubes!
    const underLinen = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.58), this.manilaMat);
    underLinen.rotation.x = -Math.PI / 2;
    underLinen.rotation.z = -0.03;
    underLinen.position.set(-0.09, 0.960, 0.03);
    g.add(underLinen);

    const topBlueprint = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.56), this.cyanotypeSheetMat);
    topBlueprint.rotation.x = -Math.PI / 2;
    topBlueprint.rotation.z = 0.045;
    topBlueprint.position.set(-0.07, 0.968, 0.04);
    g.add(topBlueprint);

    // Two knurled solid-brass cylindrical blueprint weights holding corners flat
    for (const [wx, wz] of [[-0.44, 0.26], [0.28, -0.17]]) {
      const puck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.022, 14), this.mats.brass);
      puck.position.set(wx, 0.966, wz);
      g.add(puck);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.018, 10), this.mats.brass);
      knob.position.set(wx, 0.985, wz);
      g.add(knob);
    }

    // Architect's mahogany & brass T-square resting across the right side of the cabinet
    const tSquare = new THREE.Group();
    tSquare.position.set(0.36, 0.958, 0.425);
    tSquare.rotation.y = -0.08;
    const tsHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.022, 0.042), this.mats.mahogany);
    tsHead.position.set(0, -0.008, 0.018);
    tSquare.add(tsHead);
    const tsBlade = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.006, 0.72), this.mats.oak);
    tsBlade.position.set(0, 0.004, -0.35);
    tSquare.add(tsBlade);
    const tsRivet = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.008, 8), this.mats.brass);
    tsRivet.position.set(0, 0.006, -0.01);
    tSquare.add(tsRivet);
    g.add(tSquare);

    // Rolled cyanotype & vellum tubes at rear-right with dark hollow cores & red rubber bands
    const rollSpecs = [
      { z: -0.31, y: 0.984, rotY: 0.05, mat: this.cyanotypeSheetMat, r: 0.028, len: 0.66 },
      { z: -0.245, y: 0.982, rotY: -0.04, mat: this.manilaMat, r: 0.026, len: 0.62 },
      { z: -0.278, y: 1.026, rotY: 0.09, mat: this.hollingerTan, r: 0.030, len: 0.58, capped: true },
    ];
    for (const rs of rollSpecs) {
      const rGrp = new THREE.Group();
      rGrp.position.set(0.18, rs.y, rs.z);
      rGrp.rotation.y = rs.rotY;
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(rs.r, rs.r, rs.len, 14), rs.mat);
      tube.rotation.z = Math.PI / 2;
      rGrp.add(tube);
      if (rs.capped) {
        // Kraft archival storage tube with brass end-caps
        for (const s of [-1, 1]) {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(rs.r * 1.04, rs.r * 1.04, 0.024, 14), this.mats.brass);
          cap.rotation.z = Math.PI / 2;
          cap.position.x = s * (rs.len * 0.5);
          rGrp.add(cap);
        }
      } else {
        // Dark hollow roll interior ends + crimson rubber band around middle
        for (const s of [-1, 1]) {
          const bore = new THREE.Mesh(new THREE.CylinderGeometry(rs.r * 0.62, rs.r * 0.62, 0.006, 12), this.charcoalKey);
          bore.rotation.z = Math.PI / 2;
          bore.position.x = s * (rs.len * 0.5 + 0.001);
          rGrp.add(bore);
        }
        const band = new THREE.Mesh(new THREE.CylinderGeometry(rs.r * 1.04, rs.r * 1.04, 0.014, 14), this.crimsonSeal);
        band.rotation.z = Math.PI / 2;
        rGrp.add(band);
      }
      g.add(rGrp);
    }

    if (animators) {
      animators.push((t, dt) => {
        for (const sd of slidingDrawers) {
          sd.curZ += (sd.targetZ - sd.curZ) * Math.min(1, dt * 6.5);
          sd.grp.position.z = sd.curZ;
        }
      });
    }

    let state = 0;
    interactables.push({
      x, y: y + 0.96, z, radius: 2.5,
      label: 'Inspect Architectural Blueprint Flat-File',
      action: (sound) => {
        state = (state + 1) % 2;
        if (slidingDrawers.length >= 2) {
          slidingDrawers[0].targetZ = state === 1 ? 0.36 : 0.09;
          slidingDrawers[1].targetZ = state === 1 ? 0.14 : 0.34;
        }
        sound.playPageTurn();
        return state === 1
          ? 'Pulled out Lower Drawer 3: Henry Hornbostel’s 1912–1914 Prussian-blue cyanotype linen elevations for Baker’s sloped Guastavino spine & Porter Hall.'
          : 'Pulled out Upper Drawer 7: Diazo blueline retrofit overlays for Suite 219’s octagonal containment rotunda & four harmonic conduit relays.';
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // V. NeXTcube WORKSTATION (Matte-Black 1-Foot Magnesium Cube + CMU Mach OS)
  // -------------------------------------------------------------------------
  buildNeXTcube(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    const top = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 0.70), this.mats.mahogany);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.54, -0.29], [0.54, -0.29], [-0.54, 0.29], [0.54, 0.29]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    // 1. Iconic 12" × 12" × 12" (0.305 m) matte-black die-cast magnesium NeXTcube on right!
    const cubeGrp = new THREE.Group();
    cubeGrp.position.set(0.34, 0.928, -0.04);
    cubeGrp.rotation.y = -0.16;
    g.add(cubeGrp);

    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.305, 0.305, 0.305), this.nextMagnesium);
    cubeGrp.add(cube);

    // Frogdesign horizontal cooling ribs along cube flanks + subtle front seam groove
    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.309, 0.006, 0.27), this.charcoalKey);
      rib.position.set(0, -0.09 + r * 0.045, -0.005);
      cubeGrp.add(rib);
    }
    const frontGroove = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.004, 0.006), this.mats.darkIron);
    frontGroove.position.set(0, 0.032, 0.152);
    cubeGrp.add(frontGroove);

    // Paul Rand's 28°-tilted 4-color NeXT jewel badge on upper-left front face!
    const randBadge = new THREE.Group();
    randBadge.position.set(-0.098, 0.098, 0.154);
    randBadge.rotation.z = -0.49; // 28 degrees
    const badgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.005), this.charcoalKey);
    randBadge.add(badgeBack);
    const quadSpecs = [
      [-0.006,  0.006, '#2b72ff'], // N (blue)
      [ 0.006,  0.006, '#e83828'], // e (red)
      [-0.006, -0.006, '#58c834'], // X (chartreuse green)
      [ 0.006, -0.006, '#f2c418'], // T (yellow)
    ];
    for (const [qx, qy, qc] of quadSpecs) {
      const qm = new THREE.Mesh(
        new THREE.BoxGeometry(0.009, 0.009, 0.006),
        new THREE.MeshBasicMaterial({ color: qc })
      );
      qm.position.set(qx, qy, 0.001);
      randBadge.add(qm);
    }
    cubeGrp.add(randBadge);

    // Canon 256 MB Magneto-Optical drive slot + sliding removable MO cartridge + optical laser seek LED!
    const moSlot = new THREE.Mesh(new THREE.BoxGeometry(0.152, 0.014, 0.012), this.mats.darkIron);
    moSlot.position.set(0.042, 0.072, 0.150);
    cubeGrp.add(moSlot);

    const moCart = new THREE.Group();
    moCart.position.set(0.042, 0.072, 0.122); // seated flush inside drive by default
    const cartBody = new THREE.Mesh(new THREE.BoxGeometry(0.136, 0.008, 0.115), this.charcoalKey);
    moCart.add(cartBody);
    const cartShutter = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.009, 0.036), this.mats.mercury);
    cartShutter.position.set(0.008, 0, -0.032);
    moCart.add(cartShutter);
    const cartLabel = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.0092, 0.026), this.petWhiteSteel);
    cartLabel.position.set(0, 0, 0.036);
    moCart.add(cartLabel);
    cubeGrp.add(moCart);

    const moLedMat = new THREE.MeshBasicMaterial({ color: '#1f6a34' });
    const moLed = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.005, 0.006), moLedMat);
    moLed.position.set(0.126, 0.072, 0.154);
    cubeGrp.add(moLed);

    // 2. 17-inch MegaPixel Display (1120×832 2-bit greyscale) on cantilevered twin-arm easel stand (-X)
    for (const rx of [-0.24, -0.04]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.24), this.mats.mercury);
      rail.position.set(rx, 0.783, -0.05);
      g.add(rail);
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.028), this.nextMagnesium);
      strut.position.set(rx, 0.835, -0.10);
      strut.rotation.x = 0.22;
      g.add(strut);
    }

    const monPivot = new THREE.Group();
    monPivot.position.set(-0.14, 1.055, -0.04);
    g.add(monPivot);

    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.37, 0.26), this.nextMagnesium);
    mon.rotation.x = -0.06;
    monPivot.add(mon);

    // Built-in MegaPixel SoundBox speaker slot grille along lower bezel
    const spkSlot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.010), this.mats.darkIron);
    spkSlot.position.set(0, -0.162, 0.128);
    spkSlot.rotation.x = -0.06;
    monPivot.add(spkSlot);

    let view = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.30), this.nextScreenMats[0]);
    crt.position.set(0, 0.012, 0.133);
    crt.rotation.x = -0.06;
    monPivot.add(crt);

    // 3. Sculpted NeXT Non-ADB Keyboard (with top power/brightness bar) + Sleek Two-Button NeXT Mouse!
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.024, 0.155), this.nextMagnesium);
    kb.position.set(-0.15, 0.79, 0.205);
    kb.rotation.x = 0.08;
    g.add(kb);

    const keyRows = [];
    for (let kr = 0; kr < 4; kr++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(kr === 3 ? 0.27 : 0.38, 0.010, 0.020),
        this.charcoalKey
      );
      strip.position.set(-0.15, 0.805 - kr * 0.002, 0.160 + kr * 0.027);
      strip.rotation.x = 0.08;
      g.add(strip);
      keyRows.push(strip);
    }
    const pwrLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.010, 0.005, 0.008),
      new THREE.MeshBasicMaterial({ color: '#38e868' })
    );
    pwrLed.position.set(0.02, 0.808, 0.142);
    g.add(pwrLed);

    const mousePad = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.005, 0.21), this.charcoalKey);
    mousePad.position.set(0.16, 0.777, 0.215);
    g.add(mousePad);

    const mouseGrp = new THREE.Group();
    mouseGrp.position.set(0.16, 0.791, 0.22);
    mouseGrp.rotation.y = -0.10;
    const mouseBody = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.020, 0.098), this.nextMagnesium);
    mouseGrp.add(mouseBody);
    const leftBtn = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.036), this.charcoalKey);
    leftBtn.position.set(-0.015, 0.011, -0.028);
    mouseGrp.add(leftBtn);
    const rightBtn = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.036), this.charcoalKey);
    rightBtn.position.set(0.015, 0.011, -0.028);
    mouseGrp.add(rightBtn);
    g.add(mouseGrp);

    const workspaces = [
      {
        ejectsMO: false,
        msg: 'NeXTcube [CMU Mach 2.5 Microkernel · Terminal.app]: Rick Rashid & Avie Tevanian’s Mach 2.5 IPC ports report 4 harmonic rights locked on Suite 219 while the Motorola DSP56001 runs live FFTs.',
      },
      {
        ejectsMO: true,
        msg: 'NeXTcube [Mathematica 1.2 · ZetaCritical.ma]: 256 MB Canon Magneto-Optical disk spins up Display PostScript critical-line curves verifying ζ(1/2 + 14.134725 i) = 0.',
      },
      {
        ejectsMO: false,
        msg: 'NeXTcube [Interface Builder · Suite219Control.nib]: Live Target/Action wire connects the [Lock Phase] button directly to `HarmonicCtrl`’s `lockPhase:` Objective-C selector!',
      },
      {
        ejectsMO: true,
        msg: 'NeXTcube [Digital Librarian & Digital Webster]: Full-text optical search pulls Prospero’s “dark backward and abysm of time” alongside Webster’s Ninth entry for “labyrinth”!',
      },
    ];

    let opTimer = 0;
    let moAnim = 0;

    animators.push((t, dt = 0.016) => {
      if (opTimer > 0) opTimer = Math.max(0, opTimer - dt);
      if (moAnim > 0) moAnim = Math.max(0, moAnim - dt);

      // Canon 256 MB Magneto-Optical cartridge eject-peek & load-in stroke
      const targetMoZ = moAnim > 0.62 ? 0.192 : 0.122;
      moCart.position.z += (targetMoZ - moCart.position.z) * Math.min(1, dt * 13.5);

      // Optical laser seek LED flickers amber/emerald during seeks, steady dim green at idle
      if (opTimer > 0.15) {
        moLedMat.color.setHex(((Math.floor(t * 28) & 1) === 0) ? 0xffb830 : 0x42ff78);
      } else {
        moLedMat.color.setHex(((Math.floor(t * 2.2) & 3) === 0) ? 0x35d468 : 0x1a5c2e);
      }

      // Smooth two-button NeXT mouse glide, button click, keyboard ripple & subtle MegaPixel swivel
      if (opTimer > 0) {
        const u = opTimer / 1.15;
        mouseGrp.position.x = 0.16 + Math.sin(t * 8.8) * 0.025 * u;
        mouseGrp.position.z = 0.22 + Math.cos(t * 6.9) * 0.022 * u;
        leftBtn.position.y = 0.011 - (opTimer > 0.90 ? 0.003 : 0);
        rightBtn.position.y = 0.011 - (view === 2 && opTimer > 0.72 && opTimer < 0.92 ? 0.003 : 0);
        monPivot.rotation.y = Math.sin(u * Math.PI) * 0.035;
      } else {
        leftBtn.position.y = 0.011;
        rightBtn.position.y = 0.011;
        monPivot.rotation.y = 0;
      }

      for (let kr = 0; kr < keyRows.length; kr++) {
        const dip = opTimer > 0.35 ? Math.max(0, Math.sin(t * 27.0 + kr * 1.6)) * 0.0024 : 0;
        keyRows[kr].position.y = (0.805 - kr * 0.002) - dip;
      }
    });

    interactables.push({
      x, y: y + 1.06, z, radius: 2.5,
      inspectObj: g,
      label: 'Inspect NeXTcube Workstation (CMU Mach 2.5)',
      customInspect: {
        fyOffset: 0.97,
        pitch: -0.09,
        dist: 0.90,
        kicker: 'CMU MACH 2.5 MICROKERNEL · MC68040 + DSP56001',
        title: 'NeXTcube Workstation (NeXTSTEP 2.1)',
        operateLabel: 'Switch Display PostScript Workspace [Space]',
      },
      action: (sound, game) => {
        view = (view + 1) % this.nextScreenMats.length;
        crt.material = this.nextScreenMats[view];
        opTimer = 1.15;
        if (workspaces[view].ejectsMO) moAnim = 1.20;
        if (sound && typeof sound.playNeXTcubeAction === 'function') {
          sound.playNeXTcubeAction(view, workspaces[view].ejectsMO);
        } else if (sound) {
          sound.playClockTick();
        }
        if (view === 3) {
          const freshLib = Boolean(game?.recordDiscovery?.('cosmotheoros_miller_slip_seen'));
          if (game?.savedDocs && !game.savedDocs.has('cosmotheoros_hunt_reserve_slip')) {
            game.savedDocs.set('cosmotheoros_hunt_reserve_slip', buildCosmotheorosReserveDoc(game));
            game._saveInvestigationState?.();
          }
          const metMiller = Boolean(
            game?.hasDiscovery?.('miller_208d_grad_app_discussed') ||
              (game?.millerResidencyChoice && game.millerResidencyChoice !== 'unsigned')
          );
          return metMiller
            ? 'NeXTcube [Digital Librarian · Circulation Hold #1698]: Updated Hunt Library hold for `jmiller@sds (Porter 208D)` on Huygens’s Cosmotheoros — prospective graduate referee listed: Resident Fellow, BH 161D.'
            : `NeXTcube [Digital Librarian · Circulation Hold #1698]${freshLib ? ' [Discovery Logged]' : ''}: Unresolved Hunt Library query from \`jmiller@sds (Porter 208D)\` on Huygens’s Cosmotheoros: “Faculty loan expires on evacuation — how long may a student keep it?”`;
        }
        return workspaces[view].msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // W. WILSON DIFFUSION CLOUD CHAMBER PARTICLE TRACK TANK
  // -------------------------------------------------------------------------
  buildCloudChamberBench(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Heavy Nuclear-Physics Cast-Iron Bench + Dry-Ice (-78.5 °C) Finned Copper Cryo-Base!
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.80, 0.78), this.mats.darkIron);
    bench.position.y = 0.40;
    g.add(bench);

    const coldPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.11, 24), this.mats.copper);
    coldPlate.position.set(-0.14, 0.855, 0);
    g.add(coldPlate);
    // Frosted dry-ice condensation collar around lower base
    const frostRing = new THREE.Mesh(new THREE.TorusGeometry(0.295, 0.014, 8, 24), this.petWhiteSteel);
    frostRing.rotation.x = Math.PI * 0.5;
    frostRing.position.set(-0.14, 0.825, 0);
    g.add(frostRing);

    // 2. Twin Copper-Wound 1.2-Tesla Helmholtz Magnet Coils + Cylindrical Glass Vapor Tank!
    for (const hy of [0.915, 1.155]) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.024, 10, 28), this.mats.copper);
      coil.rotation.x = Math.PI * 0.5;
      coil.position.set(-0.14, hy, 0);
      g.add(coil);
    }

    let eventIdx = 0;
    const trackFloor = new THREE.Mesh(new THREE.CircleGeometry(0.265, 28), this.cloudTrackMats[0]);
    trackFloor.rotation.x = -Math.PI * 0.5;
    trackFloor.position.set(-0.14, 0.916, 0);
    g.add(trackFloor);

    // 6 Drifting 3D Volumetric Mist Track Filaments hovering inside the supersaturated isopropanol layer!
    const wispMat = new THREE.MeshBasicMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.55 });
    const vaporWisps = [];
    for (let w = 0; w < 6; w++) {
      const wisp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.004, 0.006), wispMat);
      const ang = (w / 6) * Math.PI * 2;
      wisp.position.set(-0.14 + Math.cos(ang) * 0.08, 0.945 + (w % 3) * 0.012, Math.sin(ang) * 0.08);
      wisp.rotation.y = ang + 0.4;
      g.add(wisp);
      vaporWisps.push({ mesh: wisp, baseY: 0.945 + (w % 3) * 0.012, ang });
    }

    const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.23, 24, 1, true), this.glassSplitter);
    glassWall.position.set(-0.14, 1.035, 0);
    g.add(glassWall);
    const topGlass = new THREE.Mesh(new THREE.CircleGeometry(0.265, 24), this.glassSplitter);
    topGlass.rotation.x = -Math.PI * 0.5;
    topGlass.position.set(-0.14, 1.152, 0);
    g.add(topGlass);

    // Sliding Brass Polonium-210 Alpha Needle-Source Insertion Rod on Left Port (-0.45)!
    const sourceRod = new THREE.Group();
    sourceRod.position.set(-0.44, 0.955, 0);
    const rodShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 10), this.mats.brass);
    rodShaft.rotation.z = Math.PI * 0.5;
    sourceRod.add(rodShaft);
    const rodKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.022, 12), this.crimsonSeal);
    rodKnob.rotation.z = Math.PI * 0.5;
    rodKnob.position.x = -0.06;
    sourceRod.add(rodKnob);
    g.add(sourceRod);

    // Side Collimated Xenon Slit Lamp (-Z rear) projecting a flat horizontal light sheet through the vapor!
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.16, 12), this.mats.brass);
    lamp.rotation.x = Math.PI * 0.5;
    lamp.position.set(-0.14, 0.975, -0.34);
    g.add(lamp);

    // 3. Companion Victoreen Geiger-Mueller Scaler & +1,200 V Clearing-Field Supply (+X)!
    const scalerBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.26), this.tekBlue);
    scalerBox.position.set(0.36, 0.91, 0.02);
    g.add(scalerBox);
    const meterDial = new THREE.Mesh(new THREE.CircleGeometry(0.052, 16), this.petWhiteSteel);
    meterDial.position.set(0.29, 0.94, 0.152);
    g.add(meterDial);
    const rateNeedle = new THREE.Group();
    rateNeedle.position.set(0.29, 0.91, 0.155);
    const nBar = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.052, 0.003), this.crimsonSeal);
    nBar.position.y = 0.024;
    rateNeedle.add(nBar);
    g.add(rateNeedle);

    // 4 Flashing Neon Dekatron Scaler Lamps + Red +1,200V Clearing Pushbutton!
    const dekatronMats = [];
    for (let d = 0; d < 4; d++) {
      const dm = new THREE.MeshBasicMaterial({ color: '#ff6428' });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 6), dm);
      bulb.position.set(0.38 + d * 0.028, 0.96, 0.154);
      g.add(bulb);
      dekatronMats.push(dm);
    }
    const hvBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.020, 12), this.acornRedKey);
    hvBtn.rotation.x = Math.PI * 0.5;
    hvBtn.position.set(0.43, 0.86, 0.156);
    g.add(hvBtn);

    const events = [
      {
        rodX: -0.46,
        needleRot: -0.25,
        msg: 'Diffusion Cloud Chamber [`γ → e⁻ + e⁺` Pair Production]: `+1,200 V` clearing pulse sweeps stale mist — a high-energy gamma quantum converts into twin opposite-chirality Larmor spirals in the `1.2 T` Helmholtz field!',
      },
      {
        rodX: -0.39,
        needleRot: -0.78,
        msg: 'Diffusion Cloud Chamber [`²¹⁰Po` `5.3 MeV` Alpha Fan + Rutherford Fork]: Needle source plunged inward — dense pearly alpha tracks fan across the isopropanol mist with a sharp `112°` nuclear recoil fork!',
      },
      {
        rodX: -0.46,
        needleRot: -0.45,
        msg: 'Diffusion Cloud Chamber [Saturnian Cosmic-Ray Muon + `μ⁺ → e⁺` Decay]: Relativistic ring-plane muons slice the tank as one stopped `μ⁺` decays into a tight Michel positron spiral!',
      },
      {
        rodX: -0.46,
        needleRot: -0.58,
        msg: 'Diffusion Cloud Chamber [Neutral Strange `K⁰_S → π⁺ + π⁻` V⁰ Vertex]: Neutral kaon traverses an un-ionized gap from a primary star before splitting into a two-prong pion V-fork with δ-ray curls!',
      },
    ];

    let pulseTimer = 0;
    const PULSE_DUR = 1.25;
    let targetRodX = -0.46;
    let targetNeedle = -0.25;

    animators.push((t, dt = 0.016) => {
      sourceRod.position.x += (targetRodX - sourceRod.position.x) * Math.min(1, dt * 8.5);

      if (pulseTimer > 0) {
        pulseTimer = Math.max(0, pulseTimer - dt);
        const el = PULSE_DUR - pulseTimer;
        hvBtn.position.z = 0.156 - (el < 0.18 ? 0.007 : 0);

        // First 0.16s: show +1,200 V electrostatic clearing flash (`cloudTrackMats[4]`), then fresh tracks condense!
        trackFloor.material = el < 0.16 ? this.cloudTrackMats[4] : this.cloudTrackMats[eventIdx];
        wispMat.opacity = el < 0.16 ? 0.10 : Math.min(0.75, (el - 0.16) * 1.1);
        rateNeedle.rotation.z = targetNeedle - Math.sin(el * 18.0) * Math.exp(-el * 2.5) * 0.35;
      } else {
        hvBtn.position.z = 0.156;
        trackFloor.material = this.cloudTrackMats[eventIdx];
        wispMat.opacity = 0.38 + 0.15 * Math.sin(t * 1.8 + x);
        rateNeedle.rotation.z += (targetNeedle - rateNeedle.rotation.z) * Math.min(1, dt * 5.0);
      }

      // Gently settle & drift 3D mist wisps toward the -78.5 °C cold plate
      for (let w = 0; w < vaporWisps.length; w++) {
        const vw = vaporWisps[w];
        const fall = ((t * 0.35 + w * 0.21) % 1.0) * 0.022;
        vw.mesh.position.y = vw.baseY - fall;
        vw.mesh.rotation.y = vw.ang + eventIdx * 0.8 + Math.sin(t * 0.5 + w) * 0.06;
      }

      // Blink neon Dekatron scaler glow tubes on cosmic-ray counts
      const countStep = Math.floor(t * (pulseTimer > 0 ? 18 : 3.5));
      for (let d = 0; d < 4; d++) {
        dekatronMats[d].color.setHex(((countStep + d) & 3) === 0 ? 0xff9248 : 0x5c1808);
      }
    });

    interactables.push({
      x, y: y + 1.05, z, radius: 2.5,
      inspectObj: g,
      label: 'Pulse Cloud Chamber Clearing Field',
      customInspect: {
        fyOffset: 1.02,
        pitch: -0.38,
        dist: 0.88,
        kicker: 'SUPERSATURATED ISOPROPANOL VAPOR · 1.2 TESLA HELMHOLTZ CLOUD CHAMBER',
        title: 'Diffusion Cloud Chamber & Geiger–Müller Scaler',
        operateLabel: 'Pulse +1,200 V Clearing Field [Space]',
      },
      action: (sound) => {
        eventIdx = (eventIdx + 1) % events.length;
        const ev = events[eventIdx];
        targetRodX = ev.rodX;
        targetNeedle = ev.needleRot;
        trackFloor.material = this.cloudTrackMats[4]; // instant HV clearing flash!
        pulseTimer = PULSE_DUR;

        if (sound && typeof sound.playCloudChamberAction === 'function') {
          sound.playCloudChamberAction(eventIdx);
        } else if (sound) {
          sound.playSteamHiss(0.07);
        }
        return ev.msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // X. IBM 029 PRINTING CARD KEYPUNCH DESK
  // -------------------------------------------------------------------------
  buildKeypunchDesk(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Eliot Noyes 1964 IBM System/360 Blue-Steel & Pebble-Grey Keypunch Console + Chad Box!
    const pedRight = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.72, 0.58), this.ibmBlueSteel);
    pedRight.position.set(0.36, 0.36, 0);
    g.add(pedRight);
    const chadBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.24), this.charcoalKey);
    chadBox.position.set(0.15, 0.44, 0.02);
    g.add(chadBox);
    const legLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.56), this.ibmBlueSteel);
    legLeft.position.set(-0.48, 0.36, 0);
    g.add(legLeft);
    const modesty = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.42, 0.03), this.ibmBlueSteel);
    modesty.position.set(-0.06, 0.48, -0.24);
    g.add(modesty);
    const tableSlab = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.045, 0.65), this.platinumPlastic);
    tableSlab.position.set(-0.04, 0.74, 0.02);
    g.add(tableSlab);

    // 2. Upper Card-Transport Housing (Hopper +X -> Punch Station -> Reading Station -> Stacker -X)
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.43, 0.26), this.platinumPlastic);
    upper.position.set(-0.04, 0.975, -0.13);
    g.add(upper);
    const blueVisor = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.13, 0.032), this.ibmBlueSteel);
    blueVisor.position.set(-0.04, 1.105, 0.008);
    g.add(blueVisor);

    // Sloped brushed-steel card-bed track running right-to-left across front of housing
    const cardBed = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.13, 0.028), this.mats.mercury);
    cardBed.position.set(-0.04, 0.905, 0.014);
    g.add(cardBed);

    // Center Program-Drum Circular Window + Rotating Aluminum Format-Control Drum!
    const drumBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.018, 18), this.charcoalKey);
    drumBezel.rotation.x = Math.PI * 0.5;
    drumBezel.position.set(-0.04, 1.105, 0.022);
    g.add(drumBezel);
    const progDrum = new THREE.Group();
    progDrum.position.set(-0.04, 1.105, 0.020);
    const drumCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.052, 14), this.manilaMat);
    progDrum.add(drumCyl);
    const drumStripe = new THREE.Mesh(new THREE.BoxGeometry(0.080, 0.014, 0.014), this.crimsonSeal);
    progDrum.add(drumStripe);
    g.add(progDrum);
    const drumGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.050, 0.006, 18), this.glassSplitter);
    drumGlass.rotation.x = Math.PI * 0.5;
    drumGlass.position.set(-0.04, 1.105, 0.032);
    g.add(drumGlass);

    // Illuminated Column 1–80 Magnifier Window + Sweeping Red Column Pointer!
    const colBack = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.028, 0.008),
      new THREE.MeshBasicMaterial({ color: '#fff2c2' })
    );
    colBack.position.set(-0.04, 1.022, 0.024);
    g.add(colBack);
    const colNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.026, 0.012), this.acornRedKey);
    colNeedle.position.set(0.005, 1.022, 0.028);
    g.add(colNeedle);

    // 3. Card Hopper (+X), Reciprocating Punch-Die & Interpreter Head, Reading Station & Angled Stacker (-X)!
    const hopperFrame = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.16, 0.105), this.charcoalKey);
    hopperFrame.position.set(0.27, 1.02, 0.045);
    g.add(hopperFrame);
    const hopperDeck = new THREE.Mesh(new THREE.BoxGeometry(0.178, 0.135, 0.082), this.manilaMat);
    hopperDeck.position.set(0.27, 1.02, 0.052);
    g.add(hopperDeck);
    const hopperPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.012), this.mats.mercury);
    hopperPlate.position.set(0.27, 1.03, 0.098);
    g.add(hopperPlate);

    // Punch station (+0.085) with reciprocating electromagnetic punch-die block & acrylic shield!
    const punchHousing = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.135, 0.055), this.charcoalKey);
    punchHousing.position.set(0.085, 0.935, 0.038);
    g.add(punchHousing);
    const punchHead = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.055, 0.062), this.mats.mercury);
    punchHead.position.set(0.085, 0.955, 0.044);
    g.add(punchHead);
    const punchGuard = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.095, 0.012), this.glassSplitter);
    punchGuard.position.set(0.085, 0.915, 0.072);
    g.add(punchGuard);

    // Reading/Duplicating station (-0.115) showing the previously punched 80-column card
    const readCard = new THREE.Mesh(new THREE.PlaneGeometry(0.186, 0.082), this.ibm029CardMats[3]);
    readCard.position.set(-0.125, 0.905, 0.031);
    g.add(readCard);
    const readGuide = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.125, 0.045), this.charcoalKey);
    readGuide.position.set(-0.04, 0.91, 0.038);
    g.add(readGuide);

    // Live stepping 80-column Hollerith card traveling from Hopper (+0.24) -> Punch (+0.085) -> Stacker (-0.31)!
    let cardIdx = 0;
    const liveCard = new THREE.Mesh(new THREE.PlaneGeometry(0.188, 0.083), this.ibm029CardMats[0]);
    liveCard.position.set(0.085, 0.905, 0.035);
    g.add(liveCard);

    // Angled Left Card Stacker (-X) with top punched card visible!
    const stackerDeck = new THREE.Mesh(new THREE.BoxGeometry(0.184, 0.115, 0.086), this.manilaMat);
    stackerDeck.position.set(-0.31, 1.00, 0.048);
    stackerDeck.rotation.z = 0.15;
    g.add(stackerDeck);
    const stackerFace = new THREE.Mesh(new THREE.PlaneGeometry(0.182, 0.081), this.ibm029CardMats[2]);
    stackerFace.position.set(-0.31, 1.005, 0.093);
    stackerFace.rotation.z = 0.15;
    g.add(stackerFace);

    // 4. Cantilevered IBM 029 Keyboard + Top Toggle Switch Bar (AUTO FEED / PRINT / AUTO DUP / PROG SEL)
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.056, 0.22), this.ibmBlueSteel);
    kb.position.set(0.15, 0.79, 0.205);
    kb.rotation.x = 0.14;
    g.add(kb);

    const toggles = [];
    for (let sw = 0; sw < 5; sw++) {
      const bat = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.018, 0.014), this.petWhiteSteel);
      bat.position.set(0.03 + sw * 0.058, 0.832, 0.115);
      bat.rotation.x = sw % 2 === 0 ? -0.22 : 0.22;
      g.add(bat);
      toggles.push(bat);
    }

    const kbRows = [];
    for (let kr = 0; kr < 4; kr++) {
      const row = new THREE.Mesh(
        new THREE.BoxGeometry(kr === 3 ? 0.20 : 0.31, 0.014, 0.022),
        kr === 0 ? this.petWhiteSteel : this.charcoalKey
      );
      row.position.set(0.15, 0.822 - kr * 0.004, 0.152 + kr * 0.032);
      row.rotation.x = 0.14;
      g.add(row);
      kbRows.push(row);
    }

    const cards = [
      'IBM 029 Keypunch [CMU Computation Center JCL]: `FEED–REG–PUNCH`! Columns 1–72 punched `//BAKER219 JOB (CMU,SCS),\'SIMON.H\',CLASS=A` for the IBM 360/67!',
      'IBM 029 Keypunch [Newell & Simon IPL-V Deck]: Punched list-processing routine `J100  9-1  10H0  J4  9-2  J30` onto cream IBM 5081 card stock!',
      'IBM 029 Keypunch [Porter Hall FORTRAN IV]: Stamped & interpreted `      CALL ZETA0(0.5D0, 14.13472514D0, LOCK, IERR)` with EBCDIC zone punches!',
      'IBM 029 Keypunch [Alan Perlis ALGOL / Epigram Comment Card]: Punched `C     EPIGRAM 1: ONE MAN\'S CONSTANT IS ANOTHER MAN\'S VARIABLE.` into the stacker!',
    ];

    let punchTimer = 0;
    const CYCLE_DUR = 1.25;

    animators.push((t, dt = 0.016) => {
      if (punchTimer > 0) {
        punchTimer = Math.max(0, punchTimer - dt);
        const p = 1.0 - punchTimer / CYCLE_DUR; // 0 -> 1 across card feed, 80-col stepping & stacker eject!

        // Discrete 16-step escapement ratchet across the card bed (+0.23 -> -0.24)
        const quantP = p < 0.84 ? Math.floor((p / 0.84) * 16) / 16 : 1.0;
        if (p < 0.84) {
          liveCard.position.x = 0.21 - quantP * 0.34;
          liveCard.position.y = 0.905;
          liveCard.rotation.z = 0;
        } else {
          // Eject & flip cleanly into angled left card stacker!
          const ep = (p - 0.84) / 0.16;
          liveCard.position.x = -0.13 - ep * 0.18;
          liveCard.position.y = 0.905 + ep * 0.098;
          liveCard.rotation.z = ep * 0.15;
        }

        // Reciprocating electromagnetic punch-die hammer + rotating Program Drum + Column 1..80 needle!
        const hammer = p < 0.84 ? Math.abs(Math.sin(p * Math.PI * 16)) * 0.018 : 0;
        punchHead.position.y = 0.955 - hammer;
        progDrum.rotation.y = quantP * Math.PI * 2.0;
        colNeedle.position.x = 0.008 - quantP * 0.096;

        for (let kr = 0; kr < kbRows.length; kr++) {
          const dip = p < 0.84 ? Math.max(0, Math.sin(t * 34.0 + kr * 1.9)) * 0.0032 : 0;
          kbRows[kr].position.y = (0.822 - kr * 0.004) - dip;
        }
      } else {
        punchHead.position.y = 0.955;
        liveCard.position.set(0.085, 0.905, 0.035);
        liveCard.rotation.z = 0;
        colNeedle.position.x = -0.04;
      }
    });

    interactables.push({
      x, y: y + 1.02, z, radius: 2.5,
      inspectObj: g,
      label: 'Punch 80-Column Program Card (IBM 029)',
      customInspect: {
        fyOffset: 0.97,
        pitch: -0.12,
        dist: 0.96,
        kicker: 'CMU COMPUTATION CENTER · 80-COLUMN EBCDIC HOLLERITH DECK',
        title: 'IBM 029 Printing Card Keypunch',
        operateLabel: 'Feed & Punch Next Card [Space]',
      },
      action: (sound) => {
        const prevIdx = cardIdx;
        cardIdx = (cardIdx + 1) % this.ibm029CardMats.length;
        readCard.material = this.ibm029CardMats[prevIdx];
        stackerFace.material = this.ibm029CardMats[(prevIdx + 3) % this.ibm029CardMats.length];
        liveCard.material = this.ibm029CardMats[cardIdx];
        toggles[cardIdx % toggles.length].rotation.x *= -1;
        punchTimer = CYCLE_DUR;
        if (sound && typeof sound.playKeypunchAction === 'function') {
          sound.playKeypunchAction(cardIdx);
        } else if (sound) {
          sound.playLeverClunk();
        }
        return cards[cardIdx];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // Y. EVACUATED BELL-JAR VACUUM PUMP & SPINNING CROOKES RADIOMETER
  // -------------------------------------------------------------------------
  buildVacuumBellJarRig(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmarkB52 = Boolean(opts && opts.isLandmarkB52);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Oak Vacuum Physics Table + Brass Manifold, Stopcocks, Mercury U-Tube Manometer & Pirani Gauge!
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.80, 0.72), this.mats.oak);
    table.position.y = 0.40;
    g.add(table);

    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.25, 0.045, 24), this.mats.brass);
    plate.position.set(-0.22, 0.822, 0);
    g.add(plate);

    // Copper evacuation line connecting bell-jar baseplate to Welch rotary pump + 2 T-handle brass stopcocks!
    const vacPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 10), this.mats.copper);
    vacPipe.rotation.z = Math.PI * 0.5;
    vacPipe.position.set(0.02, 0.835, 0.14);
    g.add(vacPipe);

    const makeStopcock = (sx, sz) => {
      const vGrp = new THREE.Group();
      vGrp.position.set(sx, 0.858, sz);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.028, 8), this.mats.brass);
      vGrp.add(stem);
      const tBar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.052, 8), this.crimsonSeal);
      tBar.rotation.z = Math.PI * 0.5;
      tBar.position.y = 0.014;
      vGrp.add(tBar);
      g.add(vGrp);
      return vGrp;
    };
    const pumpValve = makeStopcock(-0.02, 0.14);
    const ventValve = makeStopcock(-0.18, 0.21);

    // Brass-cased Bourdon / Pirani Compound Vacuum Dial Gauge (+Z front center; +20 mm plane clearance + polygonOffset -2)
    const gaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.028, 18), this.mats.brass);
    gaugeCase.rotation.x = Math.PI * 0.5;
    gaugeCase.position.set(0.04, 0.94, 0.16);
    g.add(gaugeCase);
    const gaugeFaceMat = this.vacGaugeMat.clone();
    gaugeFaceMat.polygonOffset = true;
    gaugeFaceMat.polygonOffsetFactor = -2;
    gaugeFaceMat.polygonOffsetUnits = -2;
    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.054, 18), gaugeFaceMat);
    gaugeFace.position.set(0.04, 0.94, 0.194);
    g.add(gaugeFace);
    const gaugeNeedle = new THREE.Group();
    gaugeNeedle.position.set(0.04, 0.94, 0.212);
    const gnBar = new THREE.Mesh(new THREE.BoxGeometry(0.0035, 0.042, 0.003), this.acornRedKey);
    gnBar.position.y = 0.016;
    gaugeNeedle.add(gnBar);
    g.add(gaugeNeedle);

    // Vertical Glass U-Tube Mercury Manometer behind manifold (`hgLeft`, `hgRight`)!
    const manometerBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.016), this.mats.mahogany);
    manometerBoard.position.set(0.02, 0.97, -0.18);
    g.add(manometerBoard);
    const hgLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), this.mats.mercury);
    hgLeft.position.set(0.002, 0.95, -0.160);
    g.add(hgLeft);
    const hgRight = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), this.mats.mercury);
    hgRight.position.set(0.038, 0.95, -0.160);
    g.add(hgRight);

    // 2. Tall Borosilicate Glass Bell Jar Enclosing Two-Sided Crookes Radiometer + Paschen Plasma Column!
    const rotor = new THREE.Group();
    rotor.position.set(-0.22, 0.985, 0);
    g.add(rotor);
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.23, 8), this.mats.brass);
    rotor.add(needle);
    for (let v = 0; v < 4; v++) {
      const a = (v / 4) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.0035, 0.0035), this.mats.copper);
      arm.position.set(Math.cos(a) * 0.048, 0.048, Math.sin(a) * 0.048);
      arm.rotation.y = -a;
      rotor.add(arm);

      // True two-sided Crookes mica vane: lampblack absorbing face + mirror-silvered face separated across mica core!
      const vaneGrp = new THREE.Group();
      vaneGrp.position.set(Math.cos(a) * 0.092, 0.048, Math.sin(a) * 0.092);
      vaneGrp.rotation.y = -a;
      const blackSide = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.044, 0.036), this.charcoalKey);
      blackSide.position.x = 0.003;
      vaneGrp.add(blackSide);
      const silverSide = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.044, 0.036), this.mats.mercury);
      silverSide.position.x = -0.003;
      vaneGrp.add(silverSide);
      rotor.add(vaneGrp);
    }

    // Striated Violet-Rose Paschen Glow-Discharge Plasma Column (`paschenGrp`) inside the Bell Jar!
    const paschenGrp = new THREE.Group();
    paschenGrp.position.set(-0.22, 1.03, 0);
    const paschenMat = new THREE.MeshBasicMaterial({ color: '#d858ff', transparent: true, opacity: 0.52 });
    const cathodeMat = new THREE.MeshBasicMaterial({ color: '#68c8ff', transparent: true, opacity: 0.48 });
    for (let s = 0; s < 5; s++) {
      const stria = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 18), s === 0 ? cathodeMat : paschenMat);
      stria.position.y = -0.11 + s * 0.056;
      paschenGrp.add(stria);
    }
    paschenGrp.visible = false;
    g.add(paschenGrp);

    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.34, 22, 1, true), this.glassSplitter);
    jar.position.set(-0.22, 1.01, 0);
    g.add(jar);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), this.glassSplitter);
    dome.position.set(-0.22, 1.18, 0);
    g.add(dome);
    // Top Brass High-Voltage Electrode Sphere & Feedthrough Rod!
    const hvFinial = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 12), this.mats.brass);
    hvFinial.position.set(-0.22, 1.385, 0);
    g.add(hvFinial);
    const hvStem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.08, 8), this.mats.brass);
    hvStem.position.set(-0.22, 1.34, 0);
    g.add(hvStem);

    // Focused Tungsten Radiometer Illuminator Lamp on Far Left (-0.49; lens +23 mm proud + polygonOffset -2)
    const spotLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.11, 12), this.mats.brass);
    spotLamp.rotation.z = Math.PI * 0.5;
    spotLamp.position.set(-0.48, 1.03, 0.08);
    g.add(spotLamp);
    const lampLensMat = new THREE.MeshBasicMaterial({
      color: '#ffe498',
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const lampLens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), lampLensMat);
    lampLens.rotation.y = Math.PI * 0.5;
    lampLens.position.set(-0.402, 1.03, 0.08);
    g.add(lampLens);

    // 3. Welch "Duo-Seal" Belt-Driven Rotary Oil Vacuum Pump (+X) with Spoked Flywheel & Motor Pulley!
    const pumpBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), this.tekBlue);
    pumpBlock.position.set(0.24, 0.91, -0.02);
    g.add(pumpBlock);
    const motorCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.19, 16), this.charcoalKey);
    motorCyl.rotation.z = Math.PI * 0.5;
    motorCyl.position.set(0.45, 0.89, -0.02);
    g.add(motorCyl);

    // 6-Spoke Cast-Iron Pump Flywheel (`bigPulley`) + Small Motor Sheave (`motorPulley`) + V-Belt!
    const bigPulley = new THREE.Group();
    bigPulley.position.set(0.24, 0.95, 0.115);
    const bpRim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.012, 8, 22), this.mats.darkIron);
    bigPulley.add(bpRim);
    for (let sp = 0; sp < 3; sp++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.014, 0.012), this.mats.darkIron);
      spoke.rotation.z = (sp / 3) * Math.PI;
      bigPulley.add(spoke);
    }
    g.add(bigPulley);

    const motorPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.024, 14), this.mats.brass);
    motorPulley.rotation.x = Math.PI * 0.5;
    motorPulley.position.set(0.45, 0.89, 0.115);
    g.add(motorPulley);

    // Upper & lower V-belt spans linking motor sheave to Duo-Seal flywheel
    for (const [by, rotZ] of [[0.995, -0.32], [0.865, 0.24]]) {
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.009, 0.014), this.charcoalKey);
      belt.position.set(0.35, by, 0.115);
      belt.rotation.z = rotZ;
      g.add(belt);
    }

    // -----------------------------------------------------------------------
    // LANDMARK MODE B MINIGAME #16 (MEZZANINE B.5 · ROOM B52):
    // 1903 Ernest Fox Nichols & Gordon Ferrie Hull Radiation-Pressure Torsion
    // Balance & Otto Stern B6 Foreline Vacuum Hold-Off Calibration (?v=166)
    // -----------------------------------------------------------------------
    if (isLandmarkB52) {
      const STAGE_SPECS = [
        {
          id: 'STAGE_A',
          short: 'Stage A · Roughing',
          title: 'Stage A · Rotary Roughing Valve',
          pLabel: '5.0e-2 Torr',
          pTorr: 0.05,
          pdLabel: '1.00 Torr·cm',
          hvLabel: '38.4 mA VIOLET GLOW',
          rotorLabel: '+7.5 rad/s (BLACK-PUSH)',
          vaneSpeed: 7.5,
          pumpSpeed: 6.2,
          gaugeRot: 0.58,
          hgDiff: 0.012,
          paschen: false,
        },
        {
          id: 'STAGE_B',
          short: 'Stage B · Booster',
          title: 'Stage B · Ejector Booster Line',
          pLabel: '4.0e-1 Torr',
          pTorr: 0.40,
          pdLabel: '8.00 Torr·cm',
          hvLabel: '64.0 mA POSITIVE ARC',
          rotorLabel: '+4.8 rad/s (BLACK-PUSH)',
          vaneSpeed: 4.8,
          pumpSpeed: 4.8,
          gaugeRot: 0.12,
          hgDiff: 0.025,
          paschen: true,
        },
        {
          id: 'STAGE_C',
          short: 'Stage C · Cold-Trap',
          title: 'Stage C · LN2 Cold-Trapped Diffusion',
          pLabel: '1.0e-4 Torr',
          pTorr: 0.0001,
          pdLabel: '0.002 Torr·cm',
          hvLabel: '0.00 µA DARK HOLD-OFF',
          rotorLabel: '-1.65 rad/s (MIRROR-RECOIL)',
          vaneSpeed: -1.65,
          pumpSpeed: 8.4,
          gaugeRot: 1.24,
          hgDiff: 0.0,
          paschen: false,
        },
      ];

      const TORSION_CHOICES = [
        { uPa: 2.50, label: '2.50 µPa' }, // I/c black-absorber decoy (forgets 1 + R = 2!)
        { uPa: 5.00, label: '5.00 µPa' }, // Exact 2I/c = (2 * 750) / 3.00e8 = 5.00 µPa!
        { uPa: 12.50, label: '12.50 µPa' },
        { uPa: 25.00, label: '25.00 µPa' },
      ];

      const vState = {
        stageIdx: 0,
        torsionIdx: 0,
        gauged: [false, false, false],
        solved: false,
        gameRef: null,
      };
      this._resetHooks.push(() => {
        vState.stageIdx = 0;
        vState.torsionIdx = 0;
        vState.gauged = [false, false, false];
        vState.solved = false;
        syncRig3D(null);
      });
      const isNoteUnlocked = (gm) => Boolean((gm || vState.gameRef)?.hasDiscovery?.('vacjar_b52_nichols_note'));

      // Copper B52 -> B6 Foreline Crossover Riser & Brass Handwheel behind pump (+X)
      const riserPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 1.45, 12), this.mats.copper);
      riserPipe.position.set(0.46, 1.52, -0.22);
      const crossoverWheel = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.011, 8, 18), this.mats.brass);
      crossoverWheel.position.set(0.46, 1.24, -0.17);
      const lockJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const lockJewel = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), lockJewelMat);
      lockJewel.position.set(0.46, 1.35, -0.18);
      g.add(riserPipe, crossoverWheel, lockJewel);

      // Left Angled Metrology Stand: McLeod Gauge & Paschen HV Hold-Off Scope (x = -0.84, yaw = +0.30)
      const leftStand = new THREE.Group();
      leftStand.position.set(-0.84, 0, 0.08);
      leftStand.rotation.y = 0.30;
      const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      lFoot.position.y = 0.02;
      const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      lCol.position.y = 0.49;
      const lBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.39, 0.030), this.mats.mahogany);
      lBack.position.set(0, 1.04, 0);
      leftStand.add(lFoot, lCol, lBack);

      const mCanv = document.createElement('canvas');
      mCanv.width = 544;
      mCanv.height = 384;
      const mCtx = mCanv.getContext('2d');
      const mTex = new THREE.CanvasTexture(mCanv);
      mTex.colorSpace = THREE.SRGBColorSpace;
      const mFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.50, 0.35),
        new THREE.MeshStandardMaterial({
          map: mTex,
          emissive: '#ffffff',
          emissiveMap: mTex,
          emissiveIntensity: 0.34,
          roughness: 0.44,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      mFace.position.set(0, 1.04, 0.037); // +22 mm proud of lBack front face (0.015)
      leftStand.add(mFace);
      g.add(leftStand);

      // Right Angled Specification Stand: 1903 Nichols & Hull / Stern Foreline Law Plate (x = +0.86, yaw = -0.30)
      const rightStand = new THREE.Group();
      rightStand.position.set(0.86, 0, 0.08);
      rightStand.rotation.y = -0.30;
      const rFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      rFoot.position.y = 0.02;
      const rCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      rCol.position.y = 0.49;
      const rBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.030), this.mats.mahogany);
      rBack.position.set(0, 1.04, 0);
      rightStand.add(rFoot, rCol, rBack);

      const rCanv = document.createElement('canvas');
      rCanv.width = 512;
      rCanv.height = 368;
      const rCtx = rCanv.getContext('2d');
      if (rCtx) {
        rCtx.fillStyle = '#151b26';
        rCtx.fillRect(0, 0, 512, 368);
        rCtx.strokeStyle = '#d6a84f';
        rCtx.lineWidth = 5;
        rCtx.strokeRect(10, 10, 492, 348);

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#f8dfa4';
        rCtx.font = 'bold 17px Georgia, serif';
        rCtx.fillText('B52 FORELINE & RADIATION-PRESSURE SPEC', 256, 42, 460);
        rCtx.fillStyle = '#7dd3fc';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('NICHOLS & HULL (1903) · OTTO STERN B6 BACKING LINE', 256, 66, 460);

        rCtx.textAlign = 'left';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 1 — KNUDSEN HV HOLD-OFF (2.4 kV, d=20 cm):', 26, 104, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13px "Courier New", monospace';
        rCtx.fillText('• Require p <= 1.0e-3 Torr (0.00 µA dark hold-off', 32, 130, 452);
        rCtx.fillText('  & mirror-recoil reversal; reject Paschen glow!).', 32, 152, 452);

        rCtx.fillStyle = '#67e8f9';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 2 — ELASTIC MIRROR PHOTON RECOIL (R = 1.00):', 26, 192, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('• Lamp flux I = 750 W/m²,  c = 3.00e8 m/s', 32, 218, 452);
        rCtx.fillStyle = '#bbf7d0';
        rCtx.font = 'bold 14.5px "Courier New", monospace';
        rCtx.fillText('• P_rad = (1 + R) · I / c  =  2 · I / c', 32, 246, 452);
        rCtx.fillStyle = '#fca5a5';
        rCtx.font = '12.5px "Courier New", monospace';
        rCtx.fillText('  (Beware 1× blackbody trap I/c — silver reflects!)', 32, 272, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.45)';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(24, 294, 464, 50);
        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#fde047';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('[1] STAGE -> [2] GAUGE McLEOD -> [3] TORSION -> [4] LOCK', 256, 324, 444);
      }
      const rTex = new THREE.CanvasTexture(rCanv);
      rTex.colorSpace = THREE.SRGBColorSpace;
      const rFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.48, 0.34),
        new THREE.MeshStandardMaterial({
          map: rTex,
          emissive: '#ffffff',
          emissiveMap: rTex,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rFace.position.set(0, 1.04, 0.037);
      rightStand.add(rFace);
      g.add(rightStand);

      const drawMcLeodScope = (gm) => {
        if (!mCtx) return;
        const stg = STAGE_SPECS[vState.stageIdx];
        const tor = TORSION_CHOICES[vState.torsionIdx];
        const isGauged = vState.gauged[vState.stageIdx];
        const certified = Boolean(vState.solved || isNoteUnlocked(gm));

        mCtx.fillStyle = '#0c1420';
        mCtx.fillRect(0, 0, 544, 384);
        mCtx.strokeStyle = certified ? '#34d399' : '#d6a84f';
        mCtx.lineWidth = 5;
        mCtx.strokeRect(10, 10, 524, 364);

        mCtx.textAlign = 'center';
        mCtx.fillStyle = '#f8dfa4';
        mCtx.font = 'bold 17px Georgia, serif';
        mCtx.fillText('McLEOD GAUGE & PASCHEN HV SCOPE · B52', 272, 42, 496);
        mCtx.fillStyle = '#7dd3fc';
        mCtx.font = 'bold 13px "Courier New", monospace';
        mCtx.fillText(`ACTIVE MANIFOLD: ${stg.title.toUpperCase()}`, 272, 68, 496);

        // Raw measurement rows for Stages A, B, C (zero verdict spoilers!)
        STAGE_SPECS.forEach((sp, idx) => {
          const ry = 110 + idx * 54;
          const sel = idx === vState.stageIdx;
          mCtx.fillStyle = sel ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.035)';
          mCtx.fillRect(24, ry - 22, 496, 44);
          if (sel) {
            mCtx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
            mCtx.lineWidth = 1.8;
            mCtx.strokeRect(24, ry - 22, 496, 44);
          }
          mCtx.textAlign = 'left';
          mCtx.fillStyle = sel ? '#fde047' : '#cbd5e1';
          mCtx.font = 'bold 13px "Courier New", monospace';
          mCtx.fillText(sp.short, 34, ry - 2, 168);
          if (vState.gauged[idx]) {
            mCtx.fillStyle = '#e2e8f0';
            mCtx.font = '12.5px "Courier New", monospace';
            mCtx.fillText(`p = ${sp.pLabel}  (p·d = ${sp.pdLabel})`, 212, ry - 4, 298);
            mCtx.fillStyle = '#93c5fd';
            mCtx.fillText(`${sp.hvLabel} · ${sp.rotorLabel}`, 212, ry + 14, 298);
          } else {
            mCtx.fillStyle = '#94a3b8';
            mCtx.font = 'italic 13px Georgia, serif';
            mCtx.fillText('Ungauged — select stage & press [2] to compress McLeod', 212, ry + 4, 298);
          }
        });

        mCtx.strokeStyle = certified ? 'rgba(52, 211, 153, 0.72)' : 'rgba(214, 168, 79, 0.50)';
        mCtx.lineWidth = 2;
        mCtx.strokeRect(24, 272, 496, 86);
        mCtx.textAlign = 'center';
        mCtx.fillStyle = '#67e8f9';
        mCtx.font = 'bold 14px "Courier New", monospace';
        mCtx.fillText(
          `TORSION FIBER SETPOINT: P_rad = ${tor.label}   (LAMP I = 750 W/m²)`,
          272,
          298,
          472
        );
        mCtx.fillStyle = certified ? '#6ee7b7' : '#fde68a';
        mCtx.font = 'bold 13px "Courier New", monospace';
        mCtx.fillText(
          certified
            ? '★ B6 FORELINE CROSSOVER CERTIFIED: 1.0e-4 Torr · 5.00 µPa ★'
            : (isGauged
                ? `STAGE GAUGED: p = ${stg.pLabel} — VERIFY RULES 1 & 2 THEN PRESS [4]`
                : 'PRESS [2] TO COMPRESS McLEOD COLUMN & PULSE 2.4 kV HV'),
          272,
          326,
          472
        );
        mCtx.fillStyle = '#94a3b8';
        mCtx.font = '12px "Courier New", monospace';
        mCtx.fillText(
          certified
            ? 'PRESS [5] FOR 1903 NICHOLS–HULL & OTTO STERN FORELINE ASSAY'
            : 'PORTER ROOM B6 MOLECULAR-BEAM BACKING INTERLOCK',
          272,
          346,
          472
        );
        mTex.needsUpdate = true;
      };

      let targetVane = 0.45;
      let targetPump = 0.0;
      let targetGaugeRot = -1.12;
      let targetHgDiff = 0.055;
      let targetPaschen = false;
      let targetPumpOpen = false;
      let wheelSpinTimer = 0;

      const syncRig3D = (gm) => {
        const stg = STAGE_SPECS[vState.stageIdx];
        const gauged = vState.gauged[vState.stageIdx];
        if (gauged) {
          targetVane = stg.vaneSpeed;
          targetPump = stg.pumpSpeed;
          targetGaugeRot = stg.gaugeRot;
          targetHgDiff = stg.hgDiff;
          targetPaschen = stg.paschen;
          targetPumpOpen = true;
        } else {
          targetVane = 0.45;
          targetPump = 1.6;
          targetGaugeRot = -0.85;
          targetHgDiff = 0.045;
          targetPaschen = false;
          targetPumpOpen = false;
        }
        drawMcLeodScope(gm);
      };
      syncRig3D(null);

      const nicholsMemo = CANONICAL_ANTIQUITY_DOCS.vacjar_b52_nichols_stern_foreline_memo;

      const stepStage = (sound, gm) => {
        vState.gameRef = gm || vState.gameRef;
        vState.stageIdx = (vState.stageIdx + 1) % STAGE_SPECS.length;
        wheelSpinTimer = 0.45;
        sound?.playLeverClunk?.() || sound?.playClockTick?.();
        syncRig3D(gm);
        return `Switched manifold stopcock to ${STAGE_SPECS[vState.stageIdx].title}. Press [2] to compress the McLeod gauge and pulse 2.4 kV HV.`;
      };

      const gaugeMcLeod = (sound, gm) => {
        vState.gameRef = gm || vState.gameRef;
        vState.gauged[vState.stageIdx] = true;
        wheelSpinTimer = 0.75;
        sound?.playVacuumPumpAction?.(vState.stageIdx) || sound?.playSteamHiss?.(0.08) || sound?.playClockTick?.();
        syncRig3D(gm);
        const stg = STAGE_SPECS[vState.stageIdx];
        return `Gauged ${stg.short} — McLeod pressure p = ${stg.pLabel} (p·d = ${stg.pdLabel}), 2.4 kV electrode test: ${stg.hvLabel}, Crookes rotor: ${stg.rotorLabel}.`;
      };

      const stepTorsion = (sound, gm) => {
        vState.gameRef = gm || vState.gameRef;
        vState.torsionIdx = (vState.torsionIdx + 1) % TORSION_CHOICES.length;
        wheelSpinTimer = 0.45;
        sound?.playClockTick?.();
        syncRig3D(gm);
        return `Dialed quartz torsion-fiber radiation-pressure balance to P_rad = ${TORSION_CHOICES[vState.torsionIdx].label}.`;
      };

      const lockCrossover = (sound, gm) => {
        vState.gameRef = gm || vState.gameRef;
        const stg = STAGE_SPECS[vState.stageIdx];
        const tor = TORSION_CHOICES[vState.torsionIdx];
        if (!vState.gauged[vState.stageIdx]) {
          sound?.playClockTick?.();
          return `UNGAUGED VACUUM STAGE — Press [2] to compress the McLeod column and test 2.4 kV hold-off on ${stg.short} before opening the B6 foreline crossover!`;
        }
        if (stg.pTorr > 0.001) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `PASCHEN BREAKDOWN & THERMAL-CREEP TRAP — ${stg.short} measured p = ${stg.pLabel} (> 1.0e-3 Torr; ${stg.hvLabel} across d = 20 cm, and Maxwell thermal creep pushes the lampblack faces at ${stg.rotorLabel}). Pump to a deeper vacuum stage!`;
        }
        if (Math.abs(tor.uPa - 2.50) < 0.05) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return 'MIRROR RECOIL 2× FACTOR TRAP — Setting P_rad = 2.50 µPa (= I/c) accounts only for absorbed photon momentum! Elastic reflection (R = 1.00) off the mirror-silvered face reverses photon momentum and doubles P_rad to 2·I/c.';
        }
        if (Math.abs(tor.uPa - 5.00) > 0.05) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `TORSION TORQUE MISMATCH — At I = 750 W/m² and c = 3.00e8 m/s, P_rad = ${tor.label} over-torques the quartz suspension fiber by ${(tor.uPa - 5.00).toFixed(2)} µPa. Compute P_rad = 2 · I / c!`;
        }

        vState.solved = true;
        const newlyUnlocked = Boolean(gm?.recordDiscovery?.('vacjar_b52_nichols_note'));
        const whoVac = gm?.travelerName ? ` (${gm.travelerName})` : '';
        gm?.collab?.triggerWorldEffect?.('vacjar_b52_nichols', {
          preset: 'nichols_silver',
          durSec: 420,
          floor: 'B.5',
          room: 'B52',
          label: 'Nichols & Hull Mirror-Recoil Vacuum Lock (B52)',
          toast: `Mezzanine Vault B52${whoVac} stilled the silver torsion vane under high vacuum — cool mirror-silver clarity settles through the risers…`,
          by: gm?.travelerName || '',
        });
        wheelSpinTimer = 1.1;
        syncRig3D(gm);
        sound?.playDiscoveryMotif?.() || sound?.playVacuumPumpAction?.(2) || sound?.playClockTick?.();
        return `B6 FORELINE CROSSOVER & NICHOLS–HULL PHOTON RECOIL CERTIFIED${newlyUnlocked ? ' [Discovery Logged]' : ''} — At p = 1.0e-4 Torr (0.00 µA dark HV hold-off), balancing P_rad = 2I/c = 5.00 µPa nulls the reversed silver-vane recoil! Press [5] to read the 1903 Nichols & Stern foreline card.`;
      };

      const openNicholsMemo = (sound, gm) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        gm?.openLetterModal?.(nicholsMemo);
        return 'Opened the 1903 Nichols & Hull Radiation-Pressure & Otto Stern B6 Foreline Card (Room B52).';
      };

      let curVaneB52 = 0.45;
      let curPumpB52 = 0.0;
      animators.push((t, dt = 0.016, boost = 1) => {
        if (wheelSpinTimer > 0) {
          wheelSpinTimer = Math.max(0, wheelSpinTimer - dt);
          crossoverWheel.rotation.z -= dt * 7.5;
        }
        curVaneB52 += (targetVane - curVaneB52) * Math.min(1, dt * 3.8);
        curPumpB52 += (targetPump - curPumpB52) * Math.min(1, dt * 4.5);
        rotor.rotation.y += dt * curVaneB52 * boost;
        bigPulley.rotation.z -= dt * curPumpB52 * boost;
        motorPulley.rotation.z -= dt * curPumpB52 * 2.75 * boost;
        pumpValve.rotation.y += ((targetPumpOpen ? 0 : Math.PI * 0.5) - pumpValve.rotation.y) * Math.min(1, dt * 8.0);
        ventValve.rotation.y += ((targetPumpOpen ? Math.PI * 0.5 : 0) - ventValve.rotation.y) * Math.min(1, dt * 8.0);
        gaugeNeedle.rotation.z += (targetGaugeRot - gaugeNeedle.rotation.z) * Math.min(1, dt * 6.5);
        hgLeft.scale.y = 1.0 - targetHgDiff * 4.5;
        hgRight.scale.y = 1.0 + targetHgDiff * 4.5;
        paschenGrp.visible = targetPaschen;
        if (targetPaschen) {
          paschenMat.opacity = 0.42 + 0.18 * Math.sin(t * 28.0);
          cathodeMat.opacity = 0.40 + 0.16 * Math.cos(t * 22.0);
        }
        const certified = Boolean(vState.solved || isNoteUnlocked(null));
        lockJewelMat.color.set(certified ? '#34d399' : '#d97706');
        lampLensMat.color.setHex(targetVane < 0 ? 0xfff8d0 : 0xffdf88);
      });

      interactables.push({
        x,
        y: y + 1.05,
        z,
        radius: 2.6,
        inspectObj: g,
        label: 'Calibrate Nichols–Hull Radiation-Pressure & B6 Foreline Rig (B52)',
        customInspect: {
          fyOffset: 1.04,
          pitch: -0.16,
          dist: 1.32,
          kicker: 'SUB-DECK VACUUM & PHOTON-RECOIL METROLOGY · VAULT B52',
          title: '1903 Nichols & Hull Radiation-Pressure Bell Jar & B6 Foreline',
          operateLabel: 'Open B6 Foreline Crossover [Space]',
        },
        minigame: {
          id: 'vacjar_b52',
          fxId: 'vacjar_b52_nichols',
          getControls: (game) => {
            vState.gameRef = game || vState.gameRef;
            const stg = STAGE_SPECS[vState.stageIdx];
            const tor = TORSION_CHOICES[vState.torsionIdx];
            const fx = game?.collab?.getWorldEffect?.('vacjar_b52_nichols');
            const fxActive = Boolean(fx?.active);
            const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
            const noteReady = Boolean(vState.solved || isNoteUnlocked(game));
            const gaugedCount = vState.gauged.filter(Boolean).length;
            const buttons = [
              {
                key: '1',
                label: `Manifold: ${stg.short}`,
                onClick: (s, gm) => stepStage(s, gm),
              },
              {
                key: '2',
                label: vState.gauged[vState.stageIdx] ? `Re-Gauge ${stg.short} (Measured)` : 'Gauge McLeod & Pulse HV',
                onClick: (s, gm) => gaugeMcLeod(s, gm),
              },
              {
                key: '3',
                label: `Torsion P_rad: ${tor.label}`,
                onClick: (s, gm) => stepTorsion(s, gm),
              },
              {
                key: '4',
                primary: true,
                label: noteReady ? 'Re-Certify B6 Crossover' : 'Open B6 Foreline Crossover',
                onClick: (s, gm) => lockCrossover(s, gm),
              },
            ];
            if (noteReady) {
              buttons.push({
                key: '5',
                label: 'Read 1903 Nichols & Stern Note',
                onClick: (s, gm) => openNicholsMemo(s, gm),
              });
            }
            const rawLine = vState.gauged[vState.stageIdx]
              ? `${stg.short}: p=${stg.pLabel}, ${stg.hvLabel}`
              : `${stg.short}: ungauged (press [2])`;
            const sharedTag = fxActive && !noteReady ? ` · [Shared Mirror-Silver Glow (${remSec}s)]` : '';
            return {
              status: noteReady
                ? `B6 FORELINE CERTIFIED (${fxActive ? `${remSec}s` : 'Personal Log'}) · 1.0e-4 Torr · P_rad = 5.00 µPa`
                : `${rawLine} · P_rad ${tor.label} (${gaugedCount}/3 stages gauged)${sharedTag}`,
              meter: {
                label: noteReady ? 'FORELINE LOCK' : 'VACUUM SURVEY',
                value: noteReady ? 1.0 : Number((0.15 + 0.18 * gaugedCount).toFixed(2)),
              },
              buttons,
            };
          },
        },
        action: (sound, game) => {
          vState.gameRef = game || vState.gameRef;
          const alreadyZoomed = Boolean(game?.inspectState?.active);
          if (game?.inspectState && !alreadyZoomed) {
            sound?.playClockTick?.();
            syncRig3D(game);
            return 'NICHOLS & HULL RADIATION-PRESSURE & B6 FORELINE RIG (MEZZANINE B52) — Use [1] to select a foreline pump stage, [2] to compress the McLeod gauge and test 2.4 kV Paschen hold-off, [3] to set the torsion-fiber photon-recoil balance P_rad = 2I/c, and [4] to certify the Porter B6 crossover.';
          }
          return lockCrossover(sound, game);
        },
      });
      group.add(g);
      return;
    }

    const regimes = [
      {
        vaneSpeed: 7.5,
        pumpSpeed: 6.5,
        gaugeRot: 0.72,  // 50 millitorr
        hgDiff: 0.01,    // equalized!
        paschen: false,
        pumpOpen: true,
        msg: 'Welch Duo-Seal Vacuum Rig [`50 millitorr` · Maxwell Thermal Creep Peak]: Roughing valve opened — thermal transpiration across the black-and-silver mica edges spins the Crookes radiometer briskly!',
      },
      {
        vaneSpeed: 4.8,
        pumpSpeed: 5.0,
        gaugeRot: 0.28,  // 0.8 Torr Paschen minimum
        hgDiff: 0.02,
        paschen: true,
        pumpOpen: true,
        msg: 'Welch Duo-Seal Vacuum Rig [`0.8 Torr` · Paschen Glow Discharge]: Top HV finial energized — striated violet-rose positive-column plasma & blue Faraday cathode glow ignite inside the bell jar!',
      },
      {
        vaneSpeed: -1.65, // REVERSED by Nichols & Hull photon radiation pressure!
        pumpSpeed: 8.2,
        gaugeRot: 1.22,  // 10^-4 Torr hard vacuum!
        hgDiff: 0.0,
        paschen: false,
        pumpOpen: true,
        msg: 'Welch Duo-Seal Vacuum Rig [`10⁻⁴ Torr` · Nichols & Hull Radiation-Pressure Reversal!]: Residual gas evacuated — pure photon momentum recoil off the mirror-silvered faces reverses the Crookes rotor!',
      },
      {
        vaneSpeed: 0.35,
        pumpSpeed: 0.0,
        gaugeRot: -1.18, // 760 Torr atmosphere
        hgDiff: 0.065,   // 760 mmHg column difference!
        paschen: false,
        pumpOpen: false,
        msg: 'Welch Duo-Seal Vacuum Rig [`760 Torr` Dry-N₂ Bleed]: Vent stopcock opened — viscous gas drag brakes the Crookes vanes while sound propagation returns inside the bell jar!',
      },
    ];

    let regimeIdx = 3; // start vented so first press pumps down to 50 mTorr!
    let curVaneSpeed = 0.35;
    let curPumpSpeed = 0.0;

    animators.push((t, dt = 0.016, boost = 1) => {
      const rg = regimes[regimeIdx];
      curVaneSpeed += (rg.vaneSpeed - curVaneSpeed) * Math.min(1, dt * 3.8);
      curPumpSpeed += (rg.pumpSpeed - curPumpSpeed) * Math.min(1, dt * 4.5);

      rotor.rotation.y += dt * curVaneSpeed * boost;
      bigPulley.rotation.z -= dt * curPumpSpeed * boost;
      motorPulley.rotation.z -= dt * curPumpSpeed * 2.75 * boost;

      // Stopcock quarter-turn angles + Pirani gauge needle + U-tube mercury columns!
      pumpValve.rotation.y += ((rg.pumpOpen ? 0 : Math.PI * 0.5) - pumpValve.rotation.y) * Math.min(1, dt * 8.0);
      ventValve.rotation.y += ((rg.pumpOpen ? Math.PI * 0.5 : 0) - ventValve.rotation.y) * Math.min(1, dt * 8.0);
      gaugeNeedle.rotation.z += (rg.gaugeRot - gaugeNeedle.rotation.z) * Math.min(1, dt * 6.5);

      hgLeft.scale.y = 1.0 - rg.hgDiff * 4.5;
      hgRight.scale.y = 1.0 + rg.hgDiff * 4.5;

      // Striated Paschen glow-discharge shimmer in Regime 1!
      paschenGrp.visible = rg.paschen;
      if (rg.paschen) {
        paschenMat.opacity = 0.42 + 0.18 * Math.sin(t * 28.0);
        cathodeMat.opacity = 0.40 + 0.16 * Math.cos(t * 22.0);
      }
      lampLensMat.color.setHex(regimeIdx === 2 ? 0xfff8d0 : 0xffdf88);
    });

    interactables.push({
      x, y: y + 1.05, z, radius: 2.4,
      inspectObj: g,
      label: 'Open Rotary Vacuum Pump Valve',
      customInspect: {
        fyOffset: 1.02,
        pitch: -0.18,
        dist: 0.94,
        kicker: 'WELCH DUO-SEAL PUMP · CROOKES RADIOMETER & PASCHEN PLASMA BELL JAR',
        title: 'Rotary Vacuum Bell-Jar & Radiometer Rig',
        operateLabel: 'Cycle Vacuum / Plasma / Vent [Space]',
      },
      action: (sound) => {
        regimeIdx = (regimeIdx + 1) % regimes.length;
        if (sound && typeof sound.playVacuumPumpAction === 'function') {
          sound.playVacuumPumpAction(regimeIdx);
        } else if (sound) {
          sound.playSteamHiss(0.08);
        }
        return regimes[regimeIdx].msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // Z. SYMBOLICS 3600 / SPICE LISP MACHINE CONSOLE (Portrait CRT + Space-Cadet KB)
  // -------------------------------------------------------------------------
  buildLispMachineConsole(x, y, z, yaw, group, animators, interactables, opts = null) {
    const isLandmark340A = Boolean(opts && opts.isLandmark340A);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Oak Desk + Under-Desk Symbolics 3600 / Spice Lisp 36-Bit Processor Sidecar Cabinet
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.72), this.mats.oak);
    top.position.y = 0.75;
    g.add(top);
    for (const [lx, lz] of [[-0.53, -0.30], [0.53, -0.30], [-0.53, 0.30], [0.53, 0.30]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.75, 0.05), this.mats.darkIron);
      leg.position.set(lx, 0.375, lz);
      g.add(leg);
    }

    const sidecar = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.69, 0.58), this.beigePlastic);
    sidecar.position.set(0.33, 0.345, -0.02);
    g.add(sidecar);
    const fepPanel = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.14, 0.015), this.charcoalKey);
    fepPanel.position.set(0.33, 0.58, 0.282);
    g.add(fepPanel);
    for (let lv = 0; lv < 5; lv++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.012, 0.012), this.mats.darkIron);
      louver.position.set(0.33, 0.18 + lv * 0.048, 0.280);
      g.add(louver);
    }
    const fepLedMats = [
      new THREE.MeshBasicMaterial({ color: '#38e868' }), // RUN
      new THREE.MeshBasicMaterial({ color: '#ffb830' }), // SMD DISK
      new THREE.MeshBasicMaterial({ color: '#40d8ff' }), // CHAOSNET
      new THREE.MeshBasicMaterial({ color: '#ff4840' }), // EPHEMERAL GC
    ];
    for (let li = 0; li < 4; li++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.010), fepLedMats[li]);
      led.position.set(0.23 + li * 0.065, 0.595, 0.298);
      g.add(led);
    }

    // 2. Tall Portrait-Orientation Paper-White 1-Bit CRT Monitor on Tilt/Swivel Pedestal (+21 mm plane clearance)!
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, 0.07, 12), this.charcoalKey);
    neck.position.set(-0.10, 0.81, -0.06);
    g.add(neck);

    const monPivot = new THREE.Group();
    monPivot.position.set(-0.10, 1.085, -0.06);
    g.add(monPivot);

    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.50, 0.36), this.beigePlastic);
    mon.rotation.x = -0.06;
    monPivot.add(mon);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.445, 0.022), this.charcoalKey);
    bezel.position.set(0, 0, 0.178);
    bezel.rotation.x = -0.06;
    monPivot.add(bezel);

    let pane = 0;
    const crt = new THREE.Mesh(new THREE.PlaneGeometry(0.308, 0.400), this.lispScreenMats[0]);
    crt.position.set(0, 0.004, 0.210);
    crt.rotation.x = -0.06;
    monPivot.add(crt);

    // Physical glowing Ephemeral-GC / Run indicator strip tucked into lower portrait bezel
    const gcBarMat = new THREE.MeshBasicMaterial({ color: '#2ac864' });
    const gcBar = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.006, 0.008), gcBarMat);
    gcBar.position.set(0.10, -0.214, 0.218);
    gcBar.rotation.x = -0.06;
    monPivot.add(gcBar);

    // 3. Legendary Symbolics / Knight "Space-Cadet" Keyboard (Sculpted Blue Main + 8 Individual Bucky Keys!)
    const kb = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.036, 0.195), this.beigePlastic);
    kb.position.set(-0.10, 0.798, 0.21);
    kb.rotation.x = 0.11;
    g.add(kb);

    // Top-row Lisp interrupt/control strip (ABORT / SUSPEND / RESUME / RUBOUT)
    const lispCtrlRow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.013, 0.018), this.pdpOchre);
    lispCtrlRow.position.set(-0.10, 0.825, 0.140);
    lispCtrlRow.rotation.x = 0.11;
    g.add(lispCtrlRow);

    // 4 sculpted blue alphanumeric & Greek/Math symbol rows
    const alphaRows = [];
    for (let r = 0; r < 4; r++) {
      const rowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(r === 3 ? 0.25 : 0.34, 0.014, 0.021),
        this.tekBlue
      );
      rowMesh.position.set(-0.10, 0.822 - r * 0.0025, 0.168 + r * 0.028);
      rowMesh.rotation.x = 0.11;
      g.add(rowMesh);
      alphaRows.push(rowMesh);
    }

    // 8 Individual outer Bucky-Bit Modifier Keys (Left & Right: HYPER, SUPER, META, GREEK/SYMBOL)
    const buckyKeys = [];
    const buckyColors = [this.crimsonSeal, this.pdpPurple, this.charcoalKey, this.ibmBlueSteel];
    for (const side of [-1, 1]) {
      for (let b = 0; b < 4; b++) {
        const bx = -0.10 + side * (0.205 + (b % 2) * 0.032);
        const bz = 0.175 + Math.floor(b / 2) * 0.044;
        const baseY = 0.823 - Math.floor(b / 2) * 0.004;
        const bKey = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.034), buckyColors[b]);
        bKey.position.set(bx, baseY, bz);
        bKey.rotation.x = 0.11;
        g.add(bKey);
        buckyKeys.push({ mesh: bKey, baseY, idx: b + (side > 0 ? 4 : 0) });
      }
    }

    // 4. Etched Aluminum Optical Mousepad (+8 mm proud of oak top) + 3-Button Symbolics Optical Mouse!
    const optPad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.008, 0.20), this.mats.mercury);
    optPad.position.set(0.28, 0.785, 0.21);
    g.add(optPad);

    const mouseGrp = new THREE.Group();
    mouseGrp.position.set(0.28, 0.800, 0.215);
    mouseGrp.rotation.y = -0.12;
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.102), this.beigePlastic);
    mouseGrp.add(mBody);
    const mBtns = [];
    for (let mb = 0; mb < 3; mb++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.019, 0.006, 0.034), this.charcoalKey);
      btn.position.set((mb - 1) * 0.021, 0.012, -0.030);
      mouseGrp.add(btn);
      mBtns.push(btn);
    }
    g.add(mouseGrp);

    // -----------------------------------------------------------------------
    // LANDMARK MODE B MINIGAME #18 (FLOOR 3 · ROOM BH 340A COGNITIVE LAB):
    // 1984 John R. Anderson ACT-R Declarative Retrieval Latency & Scott E.
    // Fahlman CMU SPICE Lisp 36-Bit Space-Cadet Console (?v=170)
    // -----------------------------------------------------------------------
    if (isLandmark340A) {
      const CHUNK_SPECS = [
        {
          id: 'DM_11',
          short: 'Chunk A · DM-11',
          title: 'Chunk A · DM-11 (:CORRIDOR-RUMOR)',
          baseB: '0.293',
          spreadS: '+0.400',
          actA: 0.693,
          actLabel: '0.693',
          expNegA: 0.500,
          expLabel: '0.500',
          crtPane: 1,
        },
        {
          id: 'DM_29',
          short: 'Chunk B · DM-29',
          title: 'Chunk B · DM-29 (:CUPOLA-1912-DWG)',
          baseB: '0.536',
          spreadS: '+0.850',
          actA: 1.386,
          actLabel: '1.386',
          expNegA: 0.250,
          expLabel: '0.250',
          crtPane: 2,
        },
        {
          id: 'DM_13',
          short: 'Chunk C · DM-13',
          title: 'Chunk C · DM-13 (:TUG-PANIC-PRIOR)',
          baseB: '0.605',
          spreadS: '-0.200',
          actA: 0.405,
          actLabel: '0.405',
          expNegA: 0.667,
          expLabel: '0.667',
          crtPane: 3,
        },
      ];

      const LATENCY_CHOICES = [
        { ms: 2400, label: '2,400 ms' }, // Sign-flip trap: F * exp(+A) = 600 / 0.250 = 2,400 ms!
        { ms: 433,  label: '433 ms' },   // Linear division decoy: F / A = 600 / 1.386 = 433 ms
        { ms: 300,  label: '300 ms' },   // Chunk A sub-threshold decoy: 600 * 0.500 = 300 ms
        { ms: 150,  label: '150 ms' },   // Exact ACT-R latency: T = F * exp(-A) = 600 * 0.250 = 150 ms!
      ];

      const lState = {
        chunkIdx: 0,
        latIdx: 0,
        traced: [false, false, false],
        solved: false,
        gameRef: null,
      };
      this._resetHooks.push(() => {
        lState.chunkIdx = 0;
        lState.latIdx = 0;
        lState.traced = [false, false, false];
        lState.solved = false;
        syncLisp3D(null);
      });
      const isNoteUnlocked = (gm) => Boolean((gm || lState.gameRef)?.hasDiscovery?.('lisp_340a_actr_note'));

      const lockJewelMat = new THREE.MeshBasicMaterial({ color: '#d97706' });
      const lockJewel = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), lockJewelMat);
      lockJewel.position.set(0.33, 0.785, -0.22);
      g.add(lockJewel);

      // Left Angled Stand: ACT-R Working-Memory & Spreading-Activation Trace Scope (x = -0.86, yaw = +0.30)
      const leftStand = new THREE.Group();
      leftStand.position.set(-0.86, 0, 0.08);
      leftStand.rotation.y = 0.30;
      const lFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      lFoot.position.y = 0.02;
      const lCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      lCol.position.y = 0.49;
      const lBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.39, 0.030), this.mats.mahogany);
      lBack.position.set(0, 1.04, 0);
      leftStand.add(lFoot, lCol, lBack);

      const sCanv = document.createElement('canvas');
      sCanv.width = 544;
      sCanv.height = 384;
      const sCtx = sCanv.getContext('2d');
      const sTex = new THREE.CanvasTexture(sCanv);
      sTex.colorSpace = THREE.SRGBColorSpace;
      const sFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.50, 0.35),
        new THREE.MeshStandardMaterial({
          map: sTex,
          emissive: '#ffffff',
          emissiveMap: sTex,
          emissiveIntensity: 0.34,
          roughness: 0.44,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      sFace.position.set(0, 1.04, 0.037); // +22 mm proud of lBack front face (0.015)
      leftStand.add(sFace);
      g.add(leftStand);

      // Right Angled Stand: 1984 Anderson ACT-R & Scott Fahlman SPICE Lisp Retrieval Rules (x = +0.86, yaw = -0.30)
      const rightStand = new THREE.Group();
      rightStand.position.set(0.86, 0, 0.08);
      rightStand.rotation.y = -0.30;
      const rFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.04, 14), this.mats.brass);
      rFoot.position.y = 0.02;
      const rCol = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.94, 12), this.mats.brass);
      rCol.position.y = 0.49;
      const rBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.030), this.mats.mahogany);
      rBack.position.set(0, 1.04, 0);
      rightStand.add(rFoot, rCol, rBack);

      const rCanv = document.createElement('canvas');
      rCanv.width = 512;
      rCanv.height = 368;
      const rCtx = rCanv.getContext('2d');
      if (rCtx) {
        rCtx.fillStyle = '#141926';
        rCtx.fillRect(0, 0, 512, 368);
        rCtx.strokeStyle = '#d6a84f';
        rCtx.lineWidth = 5;
        rCtx.strokeRect(10, 10, 492, 348);

        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#f8dfa4';
        rCtx.font = 'bold 17px Georgia, serif';
        rCtx.fillText('CMU ACT-R & SPICE LISP RETRIEVAL SPEC', 256, 42, 460);
        rCtx.fillStyle = '#7dd3fc';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('J. R. ANDERSON & S. E. FAHLMAN (1984) · BH 340A', 256, 66, 460);

        rCtx.textAlign = 'left';
        rCtx.fillStyle = '#fde68a';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 1 — RETRIEVAL THRESHOLD (τ = 1.00):', 26, 104, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13px "Courier New", monospace';
        rCtx.fillText('• Total activation A_i = B_i + S_i >= 1.00', 32, 130, 452);
        rCtx.fillText('  (sub-threshold chunks return :RETRIEVAL-FAIL).', 32, 152, 452);

        rCtx.fillStyle = '#67e8f9';
        rCtx.font = 'bold 14px "Courier New", monospace';
        rCtx.fillText('RULE 2 — ACT-R EXPONENTIAL LATENCY LAW:', 26, 192, 460);
        rCtx.fillStyle = '#e2e8f0';
        rCtx.font = '13.5px "Courier New", monospace';
        rCtx.fillText('• Scale F = 600 ms · T_ret = F · exp(-A_i)', 32, 218, 452);
        rCtx.fillStyle = '#bbf7d0';
        rCtx.font = 'bold 13px "Courier New", monospace';
        rCtx.fillText('• Log Table: ln 2 = 0.693 · ln 3 = 1.099 · ln 4 = 1.386', 32, 246, 452);
        rCtx.fillStyle = '#fca5a5';
        rCtx.font = '12.5px "Courier New", monospace';
        rCtx.fillText('  (Sum A_i = B_i + S_i; higher A_i speeds retrieval!)', 32, 272, 452);

        rCtx.strokeStyle = 'rgba(214, 168, 79, 0.45)';
        rCtx.lineWidth = 2;
        rCtx.strokeRect(24, 294, 464, 50);
        rCtx.textAlign = 'center';
        rCtx.fillStyle = '#fde047';
        rCtx.font = 'bold 12.5px "Courier New", monospace';
        rCtx.fillText('[1] CHUNK -> [2] HYPER-TRACE -> [3] T_ret -> [4] EVAL', 256, 324, 444);
      }
      const rTex = new THREE.CanvasTexture(rCanv);
      rTex.colorSpace = THREE.SRGBColorSpace;
      const rFace = new THREE.Mesh(
        new THREE.PlaneGeometry(0.48, 0.34),
        new THREE.MeshStandardMaterial({
          map: rTex,
          emissive: '#ffffff',
          emissiveMap: rTex,
          emissiveIntensity: 0.28,
          roughness: 0.48,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        })
      );
      rFace.position.set(0, 1.04, 0.037);
      rightStand.add(rFace);
      g.add(rightStand);

      const drawActrScope = (gm) => {
        if (!sCtx) return;
        const ck = CHUNK_SPECS[lState.chunkIdx];
        const lat = LATENCY_CHOICES[lState.latIdx];
        const isTraced = lState.traced[lState.chunkIdx];
        const certified = Boolean(lState.solved || isNoteUnlocked(gm));

        sCtx.fillStyle = '#0c1320';
        sCtx.fillRect(0, 0, 544, 384);
        sCtx.strokeStyle = certified ? '#34d399' : '#d6a84f';
        sCtx.lineWidth = 5;
        sCtx.strokeRect(10, 10, 524, 364);

        sCtx.textAlign = 'center';
        sCtx.fillStyle = '#f8dfa4';
        sCtx.font = 'bold 17px Georgia, serif';
        sCtx.fillText('ACT-R DECLARATIVE TRACE & SPICE LISP · 340A', 272, 42, 496);
        sCtx.fillStyle = '#7dd3fc';
        sCtx.font = 'bold 12.5px "Courier New", monospace';
        sCtx.fillText(`BUFFER FOCUS: ${ck.title.toUpperCase()}`, 272, 68, 496);

        // Raw measurement rows for Chunks A, B, C (zero verdict spoilers!)
        CHUNK_SPECS.forEach((sp, idx) => {
          const ry = 110 + idx * 54;
          const sel = idx === lState.chunkIdx;
          sCtx.fillStyle = sel ? 'rgba(96, 165, 250, 0.14)' : 'rgba(255, 255, 255, 0.035)';
          sCtx.fillRect(24, ry - 22, 496, 44);
          if (sel) {
            sCtx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
            sCtx.lineWidth = 1.8;
            sCtx.strokeRect(24, ry - 22, 496, 44);
          }
          sCtx.textAlign = 'left';
          sCtx.fillStyle = sel ? '#fde047' : '#cbd5e1';
          sCtx.font = 'bold 13px "Courier New", monospace';
          sCtx.fillText(sp.short, 34, ry - 2, 168);
          if (lState.traced[idx]) {
            sCtx.fillStyle = '#e2e8f0';
            sCtx.font = '12.5px "Courier New", monospace';
            sCtx.fillText(`Base-level B_i = ${sp.baseB}  ·  Cue spread S_i = ${sp.spreadS}`, 210, ry - 4, 300);
            sCtx.fillStyle = '#93c5fd';
            sCtx.fillText('Raw memory registers logged (sum A_i = B_i + S_i)', 210, ry + 14, 300);
          } else {
            sCtx.fillStyle = '#94a3b8';
            sCtx.font = 'italic 13px Georgia, serif';
            sCtx.fillText('Untraced — select chunk & press [2] Hyper-Trace', 210, ry + 4, 300);
          }
        });

        sCtx.strokeStyle = certified ? 'rgba(52, 211, 153, 0.72)' : 'rgba(214, 168, 79, 0.50)';
        sCtx.lineWidth = 2;
        sCtx.strokeRect(24, 272, 496, 86);
        sCtx.textAlign = 'center';
        sCtx.fillStyle = '#67e8f9';
        sCtx.font = 'bold 14px "Courier New", monospace';
        sCtx.fillText(
          `CHRONOMETRIC GATE T_ret: ${lat.label}   (F = 600 ms)`,
          272,
          298,
          472
        );
        sCtx.fillStyle = certified ? '#6ee7b7' : '#fde68a';
        sCtx.font = 'bold 13px "Courier New", monospace';
        sCtx.fillText(
          certified
            ? '★ PRODUCTION FIRED: DM-29 RETRIEVED IN 150 ms (:PHASE-LOCK) ★'
            : (isTraced
                ? `RAW TRACE: B_i = ${ck.baseB}, S_i = ${ck.spreadS} — APPLY RULES 1 & 2, PRESS [4]`
                : 'PRESS [2] TO CHORD HYPER-META-TRACE ON SELECTED CHUNK'),
          272,
          326,
          472
        );
        sCtx.fillStyle = '#94a3b8';
        sCtx.font = '12px "Courier New", monospace';
        sCtx.fillText(
          certified
            ? 'PRESS [5] FOR 1984 ANDERSON ACT-R & FAHLMAN SPICE LISP MEMO'
            : 'BAKER HALL COGNITIVE ARCHITECTURE & COMMON LISP BENCH',
          272,
          346,
          472
        );
        sTex.needsUpdate = true;
      };

      let evalTimer340A = 0;
      const syncLisp3D = (gm) => {
        const ck = CHUNK_SPECS[lState.chunkIdx];
        const certified = Boolean(lState.solved || isNoteUnlocked(gm));
        pane = certified ? 0 : (lState.traced[lState.chunkIdx] ? ck.crtPane : 1);
        crt.material = this.lispScreenMats[pane];
        drawActrScope(gm);
      };
      syncLisp3D(null);

      const actrMemo = {
        id: 'lisp_340a_anderson_fahlman_memo',
        from: 'Baker Hall Cognitive Modeling Lab BH 340A · CMU Psychology & Computer Science',
        to: 'Station Cognitive Science Archive (Floor 3 East Wing)',
        date: '1984 CMU Common Lisp / ACT-R Spec · Orbit 41,208 Live Trace',
        subject: 'SPREADING ACTIVATION OVER CORRIDOR PANIC & 150 ms PRODUCTION LOCK',
        salutation: 'Zmacs Buffer Printout Clipped Beside the Space-Cadet Keyboard:',
        body: [
          '1. ACT-R RETRIEVAL THRESHOLD & EXPONENTIAL LATENCY (ANDERSON 1983/1984): Under time pressure, human operators act on whichever memory chunk crosses τ = 1.00 within the production cycle. Here DM-11 (:CORRIDOR-RUMOR, A = 0.693) and DM-13 (:TUG-PANIC-PRIOR, A = 0.405) sit below threshold, while associative cues spread S = +0.850 into archival chunk DM-29 (:CUPOLA-1912-DWG, A = 1.386 >= 1.00, exp(−A) = 0.250), yielding T_ret = F · exp(−A) = 600 ms × 0.250 = 150 ms. Note the cognitive boundary: retrieving Hornbostel’s 1912 blueprint chunk quickly only surfaces a candidate engineering model—proving whether the L4 cupola is actually intact requires physical testing on the harmonic relays and Suite 319 recorder.',
          '2. SCOTT FAHLMAN’S CMU SPICE LISP (1984): Running ACT-R and Allen Newell’s Soar side-by-side on 36-bit CDR-coded tagged memory with Hyper-Super-Meta bucky-bit bindings turned Baker Hall’s third floor into the birthplace of unified cognitive architectures—bridging Porter 321’s 1956 Logic Theorist and 332P’s Just–Carpenter mental-rotation rig.',
        ],
        signoff: '— BAKER HALL 340A COGNITIVE ARCHITECTURE LAB (ACT-R & SPICE LISP CERTIFIED) —',
        postscript: 'Permanently logged in your personal investigation record.',
        sourceTitle: 'Printed from the 36-bit SPICE Lisp & Space-Cadet Console in Psychology Lab BH 340A (Floor 3 East).',
      };

      const stepChunk = (sound, gm) => {
        lState.gameRef = gm || lState.gameRef;
        lState.chunkIdx = (lState.chunkIdx + 1) % CHUNK_SPECS.length;
        evalTimer340A = 0.45;
        sound?.playClockTick?.();
        syncLisp3D(gm);
        return `Focused working-memory goal buffer on ${CHUNK_SPECS[lState.chunkIdx].title}. Press [2] to chord Hyper-Meta-Trace.`;
      };

      const traceChunk = (sound, gm) => {
        lState.gameRef = gm || lState.gameRef;
        lState.traced[lState.chunkIdx] = true;
        evalTimer340A = 1.15;
        sound?.playLispMachineAction?.(lState.chunkIdx) || sound?.playClockTick?.();
        syncLisp3D(gm);
        const ck = CHUNK_SPECS[lState.chunkIdx];
        return `Traced ${ck.short} — raw declarative registers: base-level B_i = ${ck.baseB}, spreading cue S_i = ${ck.spreadS} (sum A_i = B_i + S_i against τ = 1.00, then compute T_ret = F · exp(-A_i) with F = 600 ms).`;
      };

      const stepLatency = (sound, gm) => {
        lState.gameRef = gm || lState.gameRef;
        lState.latIdx = (lState.latIdx + 1) % LATENCY_CHOICES.length;
        evalTimer340A = 0.55;
        sound?.playClockTick?.();
        syncLisp3D(gm);
        return `Set chronometric production-firing window to T_ret = ${LATENCY_CHOICES[lState.latIdx].label}.`;
      };

      const evalRetrieve = (sound, gm) => {
        lState.gameRef = gm || lState.gameRef;
        const ck = CHUNK_SPECS[lState.chunkIdx];
        const lat = LATENCY_CHOICES[lState.latIdx];
        if (!lState.traced[lState.chunkIdx]) {
          sound?.playClockTick?.();
          return `UNTRACED DECLARATIVE CHUNK — Press [2] to chord Hyper-Meta-Trace on ${ck.short} before evaluating (retrieve-chunk)!`;
        }
        if (ck.actA < 1.00) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `RETRIEVAL THRESHOLD FAILURE — ${ck.short} measured total activation A_i = ${ck.actLabel} (< τ = 1.00 threshold; SPICE Lisp returns :RETRIEVAL-FAILURE). Trace a higher-activation schema!`;
        }
        if (lat.ms === 2400) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return 'INVERTED ACTIVATION SIGN TRAP — Setting T_ret = 2,400 ms (= F · exp(+A_i) = 600 / 0.250) makes stronger memory chunks slower! In ACT-R, higher activation speeds retrieval: T_ret = F · exp(-A_i).';
        }
        if (lat.ms !== 150) {
          sound?.playLeverClunk?.() || sound?.playClockTick?.();
          return `CHRONOMETRIC WINDOW MISMATCH — At F = 600 ms and exp(-A_i) = 0.250, T_ret = ${lat.label} misses the production cycle by ${Math.abs(lat.ms - 150)} ms. Compute T_ret = F · exp(-A_i)!`;
        }

        lState.solved = true;
        const newlyUnlocked = Boolean(gm?.recordDiscovery?.('lisp_340a_actr_note'));
        const whoLisp = gm?.travelerName ? ` (${gm.travelerName})` : '';
        gm?.collab?.triggerWorldEffect?.('lisp_340a_actr', {
          preset: 'spice_ivory',
          durSec: 420,
          floor: '3',
          room: '340A',
          label: 'CMU ACT-R & SPICE Lisp Production Lock (340A)',
          toast: `SPICE Lisp Machine in BH 340A${whoLisp} fired a clean archival retrieval production — warm ivory CRT glow fills the wing…`,
          by: gm?.travelerName || '',
        });
        evalTimer340A = 1.15;
        syncLisp3D(gm);
        sound?.playDiscoveryMotif?.() || sound?.playLispMachineAction?.(0) || sound?.playClockTick?.();
        return `ACT-R DECLARATIVE RETRIEVAL & SPICE LISP PRODUCTION LOCKED${newlyUnlocked ? ' [Discovery Logged]' : ''} — Chunk B (DM-29, A = 0.536 + 0.850 = 1.386 = ln 4 >= 1.00) fires in T_ret = 600 / 4 = 150 ms! Press [5] to read the 1984 Anderson & Fahlman memo.`;
      };

      const openActrMemo = (sound, gm) => {
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        gm?.openLetterModal?.(actrMemo);
        return 'Opened the 1984 John R. Anderson ACT-R & Scott E. Fahlman CMU SPICE Lisp Memo (BH 340A).';
      };

      animators.push((t, dt = 0.016) => {
        if (evalTimer340A > 0) evalTimer340A = Math.max(0, evalTimer340A - dt);
        for (const bk of buckyKeys) {
          const activeChord = evalTimer340A > 0.55 && ((bk.idx + pane) % 3 !== 2);
          const targetY = bk.baseY - (activeChord ? 0.0055 : 0);
          bk.mesh.position.y += (targetY - bk.mesh.position.y) * Math.min(1, dt * 20.0);
        }
        for (let r = 0; r < alphaRows.length; r++) {
          const dip = evalTimer340A > 0.25 ? Math.max(0, Math.sin(t * 28.0 + r * 1.7)) * 0.0028 : 0;
          alphaRows[r].position.y = (0.822 - r * 0.0025) - dip;
        }
        if (evalTimer340A > 0) {
          const u = evalTimer340A / 1.15;
          mouseGrp.position.x = 0.28 + Math.sin(t * 9.2) * 0.024 * u;
          mouseGrp.position.z = 0.215 + Math.cos(t * 7.4) * 0.022 * u;
          mBtns[pane % 3].position.y = 0.012 - (evalTimer340A > 0.86 ? 0.0032 : 0);
          monPivot.rotation.y = Math.sin(u * Math.PI) * 0.032;
        } else {
          mBtns[0].position.y = 0.012;
          mBtns[1].position.y = 0.012;
          mBtns[2].position.y = 0.012;
          monPivot.rotation.y = 0;
        }
        const certified = Boolean(lState.solved || isNoteUnlocked(null));
        lockJewelMat.color.set(certified ? '#34d399' : '#d97706');
        const gcActive = evalTimer340A > 0.4;
        gcBarMat.color.setHex(gcActive ? (((Math.floor(t * 20) & 1) === 0) ? 0xffb028 : 0x3eff82) : 0x249e54);
        fepLedMats[1].color.setHex(evalTimer340A > 0.2 && ((Math.floor(t * 24) & 1) === 0) ? 0xffc838 : 0x583c0c);
        fepLedMats[2].color.setHex(((Math.floor(t * 3.5) & 1) === 0) ? 0x40d8ff : 0x124458);
        fepLedMats[3].color.setHex(gcActive && ((Math.floor(t * 16) & 1) === 0) ? 0xff4840 : 0x4c1412);
      });

      interactables.push({
        x,
        y: y + 1.10,
        z,
        radius: 2.6,
        inspectObj: g,
        label: 'Evaluate ACT-R & SPICE Lisp Space-Cadet Console (BH 340A)',
        customInspect: {
          fyOffset: 1.04,
          pitch: -0.14,
          dist: 1.32,
          kicker: 'CMU COGNITIVE ARCHITECTURE & SPICE LISP · ROOM BH 340A',
          title: '1984 Anderson ACT-R & Fahlman 36-Bit Space-Cadet Console',
          operateLabel: 'Eval (retrieve-chunk) [Space]',
        },
        minigame: {
          id: 'lisp_340a',
          fxId: 'lisp_340a_actr',
          getControls: (game) => {
            lState.gameRef = game || lState.gameRef;
            const ck = CHUNK_SPECS[lState.chunkIdx];
            const lat = LATENCY_CHOICES[lState.latIdx];
            const fx = game?.collab?.getWorldEffect?.('lisp_340a_actr');
            const fxActive = Boolean(fx?.active);
            const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
            const noteReady = Boolean(lState.solved || isNoteUnlocked(game));
            const tracedCount = lState.traced.filter(Boolean).length;
            const buttons = [
              {
                key: '1',
                label: `Focus: ${ck.short}`,
                onClick: (s, gm) => stepChunk(s, gm),
              },
              {
                key: '2',
                label: lState.traced[lState.chunkIdx] ? `Re-Trace ${ck.short} (Measured)` : 'Chord Hyper-Meta-Trace',
                onClick: (s, gm) => traceChunk(s, gm),
              },
              {
                key: '3',
                label: `Window T_ret: ${lat.label}`,
                onClick: (s, gm) => stepLatency(s, gm),
              },
              {
                key: '4',
                primary: true,
                label: noteReady ? 'Re-Eval (retrieve-chunk)' : 'Eval (retrieve-chunk)',
                onClick: (s, gm) => evalRetrieve(s, gm),
              },
            ];
            if (noteReady) {
              buttons.push({
                key: '5',
                label: 'Read 1984 Anderson & Fahlman Memo',
                onClick: (s, gm) => openActrMemo(s, gm),
              });
            }
            const rawLine = lState.traced[lState.chunkIdx]
              ? `${ck.short}: B=${ck.baseB}, S=${ck.spreadS}`
              : `${ck.short}: untraced (press [2])`;
            const sharedTag = fxActive && !noteReady ? ` · [Shared SPICE Ivory Glow (${remSec}s)]` : '';
            return {
              status: noteReady
                ? `ACT-R PRODUCTION FIRED (${fxActive ? `${remSec}s` : 'Personal Log'}) · DM-29 · T_ret = 150 ms`
                : `${rawLine} · T_ret ${lat.label} (${tracedCount}/3 chunks traced)${sharedTag}`,
              meter: {
                label: noteReady ? 'ACT-R LOCK' : 'CHUNK TRACE',
                value: noteReady ? 1.0 : Number((0.15 + 0.18 * tracedCount).toFixed(2)),
              },
              buttons,
            };
          },
        },
        action: (sound, game) => {
          lState.gameRef = game || lState.gameRef;
          const alreadyZoomed = Boolean(game?.inspectState?.active);
          if (game?.inspectState && !alreadyZoomed) {
            sound?.playClockTick?.();
            syncLisp3D(game);
            return 'CMU ACT-R & SPICE LISP SPACE-CADET CONSOLE (BH 340A) — Use [1] to select a declarative memory chunk, [2] to chord Hyper-Meta-Trace for activation A_i and exp(-A_i), [3] to set retrieval latency T_ret = F · exp(-A_i) (F = 600 ms), and [4] to evaluate (retrieve-chunk).';
          }
          return evalRetrieve(sound, game);
        },
      });
      group.add(g);
      return;
    }

    const frames = [
      'Lisp Machine [CMU Spice Lisp / Genera 8.1]: `(riemann-lock 14.13472514d0)` => `1.1842d-15, :PHASE-LOCKED` on mouse-sensitive `#<SUITE-219-ORB>`!',
      'Lisp Machine [Zmacs + 36-Bit Disassembler]: `Meta-X Compile Buffer` compiles `stabilize-vault` into zero-overhead CDR-coded stack macroinstructions.',
      'Lisp Machine [Baker Hall Cognitive Lab · Soar 5 + ACT-R 4]: Newell’s universal subgoaling learns `chunk*47` while Anderson’s ACT-R retrieves Hornbostel’s trace in 142 ms!',
      'Lisp Machine [Flavor Examiner & Ephemeral GC]: `Hyper-Super-Meta-GC` scavenges 1,420,928 cons cells in 18.4 ms across `#<FLAVOR SUITE-219-ORB>`!',
    ];

    let evalTimer = 0;

    animators.push((t, dt = 0.016) => {
      if (evalTimer > 0) evalTimer = Math.max(0, evalTimer - dt);

      // Chorded Space-Cadet bucky-bit depression (Hyper + Super + Meta chord!) + alpha ripple
      for (const bk of buckyKeys) {
        const activeChord = evalTimer > 0.55 && ((bk.idx + pane) % 3 !== 2);
        const targetY = bk.baseY - (activeChord ? 0.0055 : 0);
        bk.mesh.position.y += (targetY - bk.mesh.position.y) * Math.min(1, dt * 20.0);
      }
      for (let r = 0; r < alphaRows.length; r++) {
        const dip = evalTimer > 0.25 ? Math.max(0, Math.sin(t * 28.0 + r * 1.7)) * 0.0028 : 0;
        alphaRows[r].position.y = (0.819 - r * 0.0025) - dip;
      }

      // 3-Button optical mouse glide & middle-button presentation click
      if (evalTimer > 0) {
        const u = evalTimer / 1.15;
        mouseGrp.position.x = 0.28 + Math.sin(t * 9.2) * 0.024 * u;
        mouseGrp.position.z = 0.215 + Math.cos(t * 7.4) * 0.022 * u;
        mBtns[pane % 3].position.y = 0.012 - (evalTimer > 0.86 ? 0.0032 : 0);
        monPivot.rotation.y = Math.sin(u * Math.PI) * 0.032;
      } else {
        mBtns[0].position.y = 0.012;
        mBtns[1].position.y = 0.012;
        mBtns[2].position.y = 0.012;
        monPivot.rotation.y = 0;
      }

      // FEP sidecar diagnostic LEDs & Ephemeral Garbage-Collector bezel bar
      const gcActive = pane === 3 || evalTimer > 0.4;
      gcBarMat.color.setHex(
        gcActive
          ? (((Math.floor(t * 20) & 1) === 0) ? 0xffb028 : 0x3eff82)
          : 0x249e54
      );
      fepLedMats[1].color.setHex(evalTimer > 0.2 && ((Math.floor(t * 24) & 1) === 0) ? 0xffc838 : 0x583c0c);
      fepLedMats[2].color.setHex(((Math.floor(t * 3.5) & 1) === 0) ? 0x40d8ff : 0x124458);
      fepLedMats[3].color.setHex(gcActive && ((Math.floor(t * 16) & 1) === 0) ? 0xff4840 : 0x4c1412);
    });

    interactables.push({
      x, y: y + 1.12, z, radius: 2.5,
      inspectObj: g,
      label: 'Evaluate Form on Lisp Machine Console',
      customInspect: {
        fyOffset: 1.01,
        pitch: -0.09,
        dist: 0.94,
        kicker: 'CMU SPICE LISP & SYMBOLICS GENERA · 36-BIT TAGGED ARCHITECTURE',
        title: 'Lisp Machine Console & Space-Cadet Keyboard',
        operateLabel: 'Chord Hyper-Meta-Eval [Space]',
      },
      action: (sound) => {
        pane = (pane + 1) % this.lispScreenMats.length;
        crt.material = this.lispScreenMats[pane];
        evalTimer = 1.15;
        if (sound && typeof sound.playLispMachineAction === 'function') {
          sound.playLispMachineAction(pane);
        } else if (sound) {
          sound.playClockTick();
        }
        return frames[pane];
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // AA. CURTA MECHANICAL CALCULATOR & K&E SLIDE-RULE DISPLAY VITRINE
  // -------------------------------------------------------------------------
  buildCurtaCalculatorCase(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Mahogany Museum Display Pedestal + Crimson Velvet Cushion + Open Brass-Framed Vitrine!
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.84, 0.62), this.mats.mahogany);
    ped.position.y = 0.42;
    g.add(ped);
    const velvet = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.024, 0.54), this.crimsonSeal);
    velvet.position.y = 0.852;
    g.add(velvet);

    // Thin museum brass vitrine corner posts & top frame (clear unobstructed view of the Curta!)
    for (const [vx, vz] of [[-0.44, -0.26], [0.44, -0.26], [-0.44, 0.26], [0.44, 0.26]]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.30, 0.012), this.mats.brass);
      post.position.set(vx, 1.01, vz);
      g.add(post);
    }
    const topGlass = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.008, 0.53), this.glassSplitter);
    topGlass.position.y = 1.16;
    g.add(topGlass);

    // Original black metal cylindrical Curta travel canister + lid resting at back-left
    const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.13, 18), this.nextMagnesium);
    canister.position.set(-0.35, 0.928, -0.14);
    g.add(canister);
    const canLid = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.032, 18), this.charcoalKey);
    canLid.position.set(-0.22, 0.880, -0.17);
    g.add(canLid);

    // 2. Upright Curta Type II "Pepper-Mill" Mechanical Calculator (Fixed Body + Moving Sliders, Carriage, Clearing Ring & Crank!)
    const curta = new THREE.Group();
    curta.position.set(-0.18, 0.864, 0.04);
    g.add(curta);

    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.072, 0.018, 22), this.mats.brass);
    cradle.position.y = 0.009;
    curta.add(cradle);

    // Fluted grey-black anodized barrel with 11 vertical setting grooves
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.145, 24), this.curtaBarrelMat);
    body.position.y = 0.090;
    body.rotation.y = -Math.PI * 0.35;
    curta.add(body);

    // 11 Individual Radial Setting Thumbsliders (`sliders[0..10]`) riding in vertical barrel slots!
    const sliders = [];
    for (let s = 0; s < 11; s++) {
      const ang = 0.52 - (s / 10) * 1.95; // fanned across front-facing arc
      const knob = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, 0.009, 0.016),
        s % 3 === 0 ? this.petWhiteSteel : this.mats.mercury
      );
      const r = 0.062;
      const initDigit = [1, 4, 1, 3, 4, 7, 2, 5, 0, 0, 0][s];
      const initY = 0.138 - (initDigit / 9) * 0.072;
      knob.position.set(Math.sin(ang) * r, initY, Math.cos(ang) * r);
      knob.rotation.y = ang;
      curta.add(knob);
      sliders.push({ mesh: knob, targetY: initY });
    }

    // Upper Stepping Carriage Group (15-digit Result + 8-digit Counter Collar + Clearing Ring!)
    const carriageGrp = new THREE.Group();
    carriageGrp.position.y = 0.178;
    curta.add(carriageGrp);

    const dialCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.062, 0.061, 0.036, 24),
      this.curtaCarriageMats[0]
    );
    dialCollar.rotation.y = -Math.PI * 0.45;
    carriageGrp.add(dialCollar);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.010, 24), this.nextMagnesium);
    topCap.position.y = 0.022;
    carriageGrp.add(topCap);

    // Fold-out Brass Clearing Lever & Ring (`clearingPivot`) that sweeps 360° around the carriage!
    const clearingPivot = new THREE.Group();
    clearingPivot.position.y = 0.021;
    const clearRing = new THREE.Mesh(new THREE.TorusGeometry(0.061, 0.003, 8, 24), this.mats.mercury);
    clearRing.rotation.x = Math.PI / 2;
    clearingPivot.add(clearRing);
    const clearTab = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.005, 0.012), this.mats.brass);
    clearTab.position.set(0.070, 0.002, 0);
    clearingPivot.add(clearTab);
    const clearRingPull = new THREE.Mesh(new THREE.TorusGeometry(0.011, 0.0028, 8, 14), this.mats.brass);
    clearRingPull.rotation.x = Math.PI / 2;
    clearRingPull.position.set(0.084, 0.002, 0);
    clearingPivot.add(clearRingPull);
    carriageGrp.add(clearingPivot);

    // Top Operating Crank (`crankPivot`): Lifts +14mm for subtraction/division & turns crisp 360° revolutions!
    const crankPivot = new THREE.Group();
    crankPivot.position.y = 0.205;
    curta.add(crankPivot);

    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.024, 14), this.mats.mercury);
    crankPivot.add(spindle);
    const crankArm = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.009, 0.016), this.mats.mercury);
    crankArm.position.set(0.028, 0.012, 0);
    crankPivot.add(crankArm);
    const crankKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.038, 12), this.nextMagnesium);
    crankKnob.position.set(0.058, 0.034, 0);
    crankPivot.add(crankKnob);

    // 3. Pair of K&E 4081-3 Log-Log Duplex Decitrig Slide Rules with Sliding C-Scale Stators & Glass Hairline Cursors!
    const stators = [];
    const cursors = [];
    for (let s = 0; s < 2; s++) {
      const ruleGrp = new THREE.Group();
      ruleGrp.position.set(0.16, 0.870, -0.09 + s * 0.19);
      ruleGrp.rotation.y = s === 0 ? 0.05 : -0.08;
      g.add(ruleGrp);

      // Outer upper & lower stator rails
      const bodySlab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.010, 0.058), this.slideRuleMat);
      ruleGrp.add(bodySlab);
      for (const bz of [-0.027, 0.027]) {
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.013, 0.008), this.mats.brass);
        bracket.position.set(-0.218, 0.001, bz);
        ruleGrp.add(bracket);
        const bracketR = bracket.clone();
        bracketR.position.x = 0.218;
        ruleGrp.add(bracketR);
      }

      // Sliding center C/CI bamboo-celluloid tongue (`stator`) extending out the right/left end!
      const stator = new THREE.Mesh(new THREE.BoxGeometry(0.454, 0.013, 0.022), this.slideRuleMat);
      stator.position.set(s === 0 ? 0.035 : -0.025, 0.0018, 0);
      ruleGrp.add(stator);
      stators.push({ mesh: stator, targetX: stator.position.x });

      // Framed glass cursor ("runner") with etched crimson hairline!
      const curGrp = new THREE.Group();
      curGrp.position.set(-0.04 + s * 0.09, 0.006, 0);
      const curGlass = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.008, 0.064), this.glassSplitter);
      curGrp.add(curGlass);
      for (const cz of [-0.031, 0.031]) {
        const curRim = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.012, 0.006), this.mats.brass);
        curRim.position.z = cz;
        curGrp.add(curRim);
      }
      const hairline = new THREE.Mesh(new THREE.BoxGeometry(0.0018, 0.010, 0.060), this.crimsonSeal);
      curGrp.add(hairline);
      ruleGrp.add(curGrp);
      cursors.push({ grp: curGrp, targetX: curGrp.position.x });
    }

    const operations = [
      {
        digits: [1, 4, 1, 3, 4, 7, 2, 5, 0, 0, 0],
        carriageStep: 1,
        liftCrank: false,
        turns: 2,
        clearSweep: false,
        slideX: [0.055, -0.040],
        cursorX: [0.072, -0.035],
        msg: 'Curta Type II [Contina AG Mauren · Multiplication]: Sliders set to `14,134,725`, carriage shifted to Decade 2 — crank spins `× 21` => Result `296,829,225`!',
      },
      {
        digits: [0, 0, 0, 0, 0, 1, 1, 3, 0, 0, 0],
        carriageStep: 3,
        liftCrank: true,
        turns: 2,
        clearSweep: false,
        slideX: [-0.048, 0.062],
        cursorX: [0.098, 0.082],
        msg: 'Curta Type II [Subtractive Crank-Lift Division `355 ÷ 113`]: Crank lifts into upper subtraction detent — counter registers Zu Chongzhi’s `π ≈ 3.1415929` beside the K&E hairline!',
      },
      {
        digits: [0, 0, 0, 1, 4, 1, 4, 2, 1, 3, 6],
        carriageStep: 5,
        liftCrank: false,
        turns: 3,
        clearSweep: false,
        slideX: [0.032, 0.018],
        cursorX: [-0.065, 0.025],
        msg: 'Curta Type II [Odd-Number Square Root Method]: Stepped Leibniz drum extracts `√2 = 1.41421356` across 8 counter wheels with zero electronic power!',
      },
      {
        digits: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        carriageStep: 0,
        liftCrank: false,
        turns: 0,
        clearSweep: true,
        slideX: [0.0, 0.0],
        cursorX: [-0.11, -0.11],
        msg: 'Curta Type II [360° Clearing-Ring Sweep]: Brass clearing lever sweeps around the stepped carriage, zeroing all 15 result & 8 counter wheels with a silky Swiss cascade!',
      },
    ];

    let opIdx = 0;
    let animTimer = 0;
    const ANIM_DUR = 1.15;
    let baseCrankAngle = 0;
    let targetCarriageRot = 0;

    animators.push((t, dt = 0.016) => {
      const op = operations[opIdx];
      if (animTimer > 0) {
        animTimer = Math.max(0, animTimer - dt);
        const p = 1.0 - animTimer / ANIM_DUR;

        // Axial crank lift for subtractive division + crisp clockwise crank revolutions!
        const liftH = op.liftCrank ? Math.sin(Math.min(1, p * 4.0) * Math.PI * 0.5) * 0.014 : 0;
        crankPivot.position.y = 0.205 + liftH;
        if (op.turns > 0) {
          const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          crankPivot.rotation.y = baseCrankAngle - ease * Math.PI * 2 * op.turns;
        }

        // Carriage lifts slightly when shifting decades, or clearing ring sweeps 360°!
        carriageGrp.position.y = 0.178 + (p < 0.25 && !op.clearSweep ? Math.sin((p / 0.25) * Math.PI) * 0.008 : 0);
        if (op.clearSweep) {
          clearingPivot.rotation.y = -p * Math.PI * 2;
        } else {
          clearingPivot.rotation.y = 0;
        }
      } else {
        crankPivot.position.y += (0.205 - crankPivot.position.y) * Math.min(1, dt * 10);
        carriageGrp.position.y = 0.178;
        clearingPivot.rotation.y = 0;
      }

      // Smoothly interpolate 11 setting sliders, carriage decade angle, and K&E slide-rule tongues & cursors!
      carriageGrp.rotation.y += (targetCarriageRot - carriageGrp.rotation.y) * Math.min(1, dt * 9.0);
      for (const sl of sliders) {
        sl.mesh.position.y += (sl.targetY - sl.mesh.position.y) * Math.min(1, dt * 11.0);
      }
      for (const st of stators) {
        st.mesh.position.x += (st.targetX - st.mesh.position.x) * Math.min(1, dt * 8.5);
      }
      for (const cu of cursors) {
        cu.grp.position.x += (cu.targetX - cu.grp.position.x) * Math.min(1, dt * 8.5);
      }
    });

    interactables.push({
      x, y: y + 1.0, z, radius: 2.4,
      inspectObj: g,
      label: 'Turn Curta Type II Mechanical Calculator Crank',
      customInspect: {
        fyOffset: 0.96,
        pitch: -0.22,
        dist: 0.72,
        kicker: 'CONTINA AG MAUREN · 15-DIGIT STEPPED-DRUM POCKET CALCULATOR (1954)',
        title: 'Curta Type II & K&E Log-Log Duplex Slide Rules',
        operateLabel: 'Crank / Clear Curta Register [Space]',
      },
      action: (sound) => {
        opIdx = (opIdx + 1) % operations.length;
        const op = operations[opIdx];
        dialCollar.material = this.curtaCarriageMats[opIdx];
        targetCarriageRot = -op.carriageStep * 0.28;
        baseCrankAngle = crankPivot.rotation.y;
        for (let s = 0; s < 11; s++) {
          sliders[s].targetY = 0.138 - (op.digits[s] / 9) * 0.072;
        }
        stators[0].targetX = op.slideX[0];
        stators[1].targetX = op.slideX[1];
        cursors[0].targetX = op.cursorX[0];
        cursors[1].targetX = op.cursorX[1];
        animTimer = ANIM_DUR;

        if (sound && typeof sound.playCurtaAction === 'function') {
          sound.playCurtaAction(opIdx);
        } else if (sound) {
          sound.playClockTick();
        }
        return op.msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // AB. BENCHTOP CENTRIFUGE & UV-VIS GRATING SPECTROPHOTOMETER
  // -------------------------------------------------------------------------
  buildSpectrophotometerBench(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Analytical Biochemistry Oak Bench + Wooden Rack of 5 Colored Reagent Tubes!
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.80, 0.74), this.mats.oak);
    bench.position.y = 0.40;
    g.add(bench);

    const tubeRack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.06), this.mats.mahogany);
    tubeRack.position.set(-0.48, 0.84, -0.22);
    g.add(tubeRack);
    const tubeCols = ['#e03444', '#28b862', '#3282f6', '#eab308', '#a855f7'];
    for (let rt = 0; rt < 5; rt++) {
      const tt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.11, 8),
        new THREE.MeshBasicMaterial({ color: tubeCols[rt] })
      );
      tt.position.set(-0.55 + rt * 0.036, 0.87, -0.22);
      g.add(tt);
    }

    // 2. Left (-X): Bausch & Lomb Spectronic 20 / Beckman DU Grating UV-Vis Spectrophotometer!
    const specBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.19, 0.38), this.beigePlastic);
    specBody.position.set(-0.24, 0.895, 0.02);
    g.add(specBody);
    const meterHood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.22), this.beigePlastic);
    meterHood.position.set(-0.24, 1.01, -0.03);
    meterHood.rotation.x = -0.34;
    g.add(meterHood);

    let assayIdx = 0;
    const meterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.16), this.spectroScaleMats[0]);
    meterFace.position.set(-0.24, 1.028, 0.082);
    meterFace.rotation.x = -0.34;
    g.add(meterFace);

    // Sweeping Physical Absorbance / %T Meter Needle (`specNeedle`)!
    const specNeedle = new THREE.Group();
    specNeedle.position.set(-0.30, 0.968, 0.106);
    specNeedle.rotation.x = -0.34;
    const snBlade = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.11, 0.003), this.acornRedKey);
    snBlade.position.y = 0.052;
    specNeedle.add(snBlade);
    g.add(specNeedle);

    // 4-Place Quartz Cuvette Indexing Carousel inside Sample Well + Hinged Light-Tight Hatch (`hatchPivot`)!
    const wellBox = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), this.charcoalKey);
    wellBox.position.set(-0.08, 0.995, 0.12);
    g.add(wellBox);

    const cuvetteTurret = new THREE.Group();
    cuvetteTurret.position.set(-0.08, 1.015, 0.12);
    const cuvColors = ['#d92648', '#22c55e', '#38bdf8', '#f8fafc'];
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2;
      const cuv = new THREE.Mesh(
        new THREE.BoxGeometry(0.016, 0.046, 0.016),
        new THREE.MeshBasicMaterial({ color: cuvColors[c] })
      );
      cuv.position.set(Math.cos(a) * 0.032, 0.01, Math.sin(a) * 0.032);
      cuvetteTurret.add(cuv);
    }
    g.add(cuvetteTurret);

    const hatchPivot = new THREE.Group();
    hatchPivot.position.set(-0.08, 1.022, 0.058); // rear hinge
    const cuvetteHatch = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.022, 0.135), this.charcoalKey);
    cuvetteHatch.position.set(0, 0.008, 0.062);
    hatchPivot.add(cuvetteHatch);
    const hatchKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.018, 10), this.mats.mercury);
    hatchKnob.position.set(0, 0.024, 0.105);
    hatchPivot.add(hatchKnob);
    g.add(hatchPivot);

    // Front Zero / 100%T Knobs + Right-Flank Knurled Wavelength Cam Drum (`waveKnob`)!
    const zeroKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.024, 12), this.charcoalKey);
    zeroKnob.rotation.x = Math.PI * 0.5;
    zeroKnob.position.set(-0.42, 0.88, 0.22);
    g.add(zeroKnob);
    const waveKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.032, 16), this.mats.mercury);
    waveKnob.rotation.z = Math.PI * 0.5;
    waveKnob.position.set(0.045, 0.91, 0.08);
    g.add(waveKnob);

    // 3. Right (+X): Domed Swinging-Bucket Clinical Centrifuge with 6 Centrifugal-Swing Sample Tubes!
    const centBase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.23, 0.22, 20), this.tekBlue);
    centBase.position.set(0.32, 0.91, 0.02);
    g.add(centBase);
    const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(0.195, 0.014, 8, 24), this.mats.mercury);
    bowlRim.rotation.x = Math.PI * 0.5;
    bowlRim.position.set(0.32, 1.02, 0.02);
    g.add(bowlRim);

    const rotorHub = new THREE.Group();
    rotorHub.position.set(0.32, 1.045, 0.02);
    g.add(rotorHub);
    const centerBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.045, 14), this.mats.brass);
    rotorHub.add(centerBoss);

    const buckets = [];
    for (let b = 0; b < 6; b++) {
      const ang = (b / 6) * Math.PI * 2;
      const spokeGrp = new THREE.Group();
      spokeGrp.rotation.y = ang;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.010, 0.014), this.mats.brass);
      arm.position.x = 0.045;
      spokeGrp.add(arm);

      // Trunnion hinge at r = 0.085: swings outward from vertical (0) to ~78° horizontal (-1.36 rad) at high RPM!
      const bucketPivot = new THREE.Group();
      bucketPivot.position.set(0.086, 0, 0);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.011, 0.068, 10), this.mats.mercury);
      sleeve.position.y = -0.030;
      bucketPivot.add(sleeve);
      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.012, 10),
        b % 2 === 0 ? this.crimsonSeal : this.tekBlue
      );
      cap.position.y = 0.006;
      bucketPivot.add(cap);
      spokeGrp.add(bucketPivot);
      rotorHub.add(spokeGrp);
      buckets.push(bucketPivot);
    }

    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.195, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
      this.glassSplitter
    );
    lid.position.set(0.32, 1.02, 0.02);
    g.add(lid);

    const assays = [
      {
        rpm: 11.5,
        needleRot: -0.42, // A = 1.18 (low %T)
        hatchOpen: false,
        waveRot: 0.0,
        msg: 'Centrifuge & UV-Vis Spectrophotometer [`λ = 410 nm` Soret Band · `4,200 RPM`]: Swinging-bucket trunnions fly out to `78°` horizontal while Cytochrome c peaks at `A = 1.18`!',
      },
      {
        rpm: 14.2,
        needleRot: -0.18, // A = 0.84
        hatchOpen: false,
        waveRot: 1.6,
        msg: 'Centrifuge & UV-Vis Spectrophotometer [`λ = 663 nm` Chlorophyll a · `5,600 RPM`]: Chloroplast fraction pellets cleanly as the grating monochromator locks onto the red `Q_y` absorption peak (`A = 0.84`)!',
      },
      {
        rpm: 16.5,
        needleRot: 0.08,  // A = 0.62
        hatchOpen: false,
        waveRot: -1.4,
        msg: 'Centrifuge & UV-Vis Spectrophotometer [`λ = 260 nm` Deuterium UV · `12,000 RPM`]: Quartz cuvette scan reports nucleic-acid purity ratio `A₂₆₀/A₂₈₀ = 1.86`!',
      },
      {
        rpm: 0.0,
        needleRot: 0.56,  // 100% Transmittance (A = 0.000)
        hatchOpen: true,
        waveRot: 0.7,
        msg: 'Centrifuge & UV-Vis Spectrophotometer [Dynamic Brake `0 RPM` · `100% T` Blank]: Rotor halts — all 6 swinging tubes droop back to vertical as the cuvette chimney hatch opens for sample exchange!',
      },
    ];

    let curRpm = 2.0;

    animators.push((t, dt = 0.016, boost = 1) => {
      const as = assays[assayIdx];
      curRpm += (as.rpm - curRpm) * Math.min(1, dt * 2.8);
      rotorHub.rotation.y += dt * curRpm * boost;

      // Physics-based centrifugal swing angle: tan(theta) = omega^2 * r / g -> smooth 0..1.36 rad outward swing!
      const gRatio = (curRpm * curRpm) * 0.028;
      const swingOut = Math.atan(gRatio) * 0.92;
      for (const bp of buckets) {
        bp.rotation.z = swingOut; // swings bottom of tube radially outward (+X in spoke local space)!
      }

      // Smoothly animate spectrophotometer needle, wavelength cam drum, 4-cuvette turret & hinged hatch!
      specNeedle.rotation.z += (as.needleRot - specNeedle.rotation.z) * Math.min(1, dt * 6.5);
      waveKnob.rotation.x += (as.waveRot - waveKnob.rotation.x) * Math.min(1, dt * 6.5);
      const targetTurret = -(assayIdx / 4) * Math.PI * 2;
      cuvetteTurret.rotation.y += (targetTurret - cuvetteTurret.rotation.y) * Math.min(1, dt * 7.5);
      const targetHatch = as.hatchOpen ? -0.95 : 0.0;
      hatchPivot.rotation.x += (targetHatch - hatchPivot.rotation.x) * Math.min(1, dt * 8.0);
    });

    interactables.push({
      x, y: y + 1.02, z, radius: 2.5,
      inspectObj: g,
      label: 'Run Centrifuge & Scan Spectrophotometer',
      customInspect: {
        fyOffset: 0.98,
        pitch: -0.22,
        dist: 0.94,
        kicker: 'ANALYTICAL BIOCHEMISTRY · GRATING UV-VIS MONOCHROMATOR & SWINGING-BUCKET ROTOR',
        title: 'Spectronic UV-Vis & Clinical Centrifuge',
        operateLabel: 'Scan Wavelength / Spin Rotor [Space]',
      },
      action: (sound) => {
        assayIdx = (assayIdx + 1) % assays.length;
        meterFace.material = this.spectroScaleMats[assayIdx];
        if (sound && typeof sound.playSpectrophotometerAction === 'function') {
          sound.playSpectrophotometerAction(assayIdx);
        } else if (sound) {
          sound.playLeverClunk();
        }
        return assays[assayIdx].msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // AC. HIGH-SPEED OPTICAL PUNCHED PAPER-TAPE READER & DUAL BRASS REELS
  // -------------------------------------------------------------------------
  buildPaperTapeReader(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. 19-Inch Rack Pedestal Cabinet + Lower Smoked Glass Fanfold Catch-Bin + Brushed Rack Handles!
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.88, 0.54), this.mats.darkIron);
    stand.position.y = 0.44;
    g.add(stand);

    const catchFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.024), this.charcoalKey);
    catchFrame.position.set(0, 0.46, 0.272);
    g.add(catchFrame);
    const catchGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.36), this.glassSplitter);
    catchGlass.position.set(0, 0.46, 0.286);
    g.add(catchGlass);
    // Zig-zag folded yellow & pink fanfold tape loops visible inside lower catch bin
    for (let f = 0; f < 5; f++) {
      const fold = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.012, 0.06),
        f % 2 === 0 ? this.pdpOchre : this.manilaMat
      );
      fold.position.set((f % 2 === 0 ? -0.03 : 0.03), 0.32 + f * 0.042, 0.23);
      fold.rotation.z = (f % 2 === 0 ? 0.08 : -0.08);
      g.add(fold);
    }

    // Upper DEC PC04 / Ferranti brushed-platinum reader faceplate + maroon/purple header banner + rack handles
    const upperBay = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.50, 0.48), this.mats.darkIron);
    upperBay.position.set(0, 1.12, -0.01);
    g.add(upperBay);
    const faceplate = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.48, 0.036), this.platinumPlastic);
    faceplate.position.set(0, 1.12, 0.245);
    g.add(faceplate);
    const topBanner = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.046, 0.014), this.pdpPurple);
    topBanner.position.set(0, 1.33, 0.266);
    g.add(topBanner);

    for (const hx of [-0.37, 0.37]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.34, 0.045), this.mats.mercury);
      handle.position.set(hx, 1.11, 0.282);
      g.add(handle);
    }

    // 2. Twin 8-Inch Open-Spoke Brass Spools + Wound Colored Tape Packs + Spring Dancer Tension Arms!
    const reelPackColors = ['#e4b842', '#eb7b88', '#6eb5e8', '#262b34'];
    const hubMat = new THREE.MeshStandardMaterial({ color: reelPackColors[0], roughness: 0.65 });
    const reels = [];
    for (const rx of [-0.235, 0.235]) {
      const reel = new THREE.Group();
      reel.position.set(rx, 1.07, 0.292);

      const backFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.006, 22), this.mats.brass);
      backFlange.rotation.x = Math.PI / 2;
      backFlange.position.z = -0.014;
      reel.add(backFlange);

      // Wound paper-tape pack inside spool
      const tapePack = new THREE.Mesh(
        new THREE.CylinderGeometry(rx < 0 ? 0.118 : 0.092, rx < 0 ? 0.118 : 0.092, 0.024, 20),
        hubMat
      );
      tapePack.rotation.x = Math.PI / 2;
      reel.add(tapePack);

      // 3 radial front brass spokes + center knurled locking hub so rotation is crystal clear!
      for (let sp = 0; sp < 3; sp++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.020, 0.007), this.mats.brass);
        spoke.rotation.z = (sp / 3) * Math.PI;
        spoke.position.z = 0.015;
        reel.add(spoke);
      }
      const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.006, 8, 24), this.mats.brass);
      outerRim.position.z = 0.015;
      reel.add(outerRim);
      const lockNut = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.038, 12), this.charcoalKey);
      lockNut.rotation.x = Math.PI / 2;
      lockNut.position.z = 0.012;
      reel.add(lockNut);

      g.add(reel);
      reels.push(reel);
    }

    // Spring-loaded Dancer Tension Arms & Brass Guide Rollers flanking the read head!
    const dancers = [];
    for (const side of [-1, 1]) {
      const dPivot = new THREE.Group();
      dPivot.position.set(side * 0.135, 1.18, 0.272);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.085, 0.010), this.mats.mercury);
      arm.position.set(0, 0.04, 0.012);
      dPivot.add(arm);
      const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.032, 12), this.mats.brass);
      roller.rotation.x = Math.PI / 2;
      roller.position.set(0, 0.082, 0.020);
      dPivot.add(roller);
      dPivot.rotation.z = side * 0.18;
      g.add(dPivot);
      dancers.push({ grp: dPivot, baseRot: side * 0.18, side });
    }

    // 3. Streaming 8-Channel Punched Tape Span + Photoelectric Read Gate + 9-Channel Photodiode LED Bar!
    const tapeTex = this.paperTapeTexs[0].clone();
    tapeTex.needsUpdate = true;
    const tapeMat = new THREE.MeshStandardMaterial({
      map: tapeTex,
      roughness: 0.72,
      metalness: 0.05,
      side: THREE.DoubleSide,
    });
    const tapeSpan = new THREE.Mesh(new THREE.PlaneGeometry(0.47, 0.034), tapeMat);
    tapeSpan.position.set(0, 1.252, 0.295);
    g.add(tapeSpan);

    // Lower photodiode anvil & spinning steel capstan + upper tungsten exciter lamp hood
    const readAnvil = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.036, 0.048), this.charcoalKey);
    readAnvil.position.set(0, 1.224, 0.285);
    g.add(readAnvil);
    const capstan = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.038, 14), this.mats.mercury);
    capstan.rotation.x = Math.PI / 2;
    capstan.position.set(0.052, 1.232, 0.292);
    g.add(capstan);

    const lampHood = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.048, 0.052), this.crimsonSeal);
    lampHood.position.set(0, 1.292, 0.288);
    g.add(lampHood);
    const lampLensMat = new THREE.MeshBasicMaterial({ color: '#ffdf85' });
    const lampLens = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.010, 0.032), lampLensMat);
    lampLens.position.set(0, 1.266, 0.294);
    g.add(lampLens);

    // Hinged pinch-roller latch lever (`gateArm`) that clamps down during high-speed feed!
    const gateArm = new THREE.Group();
    gateArm.position.set(0.035, 1.278, 0.305);
    const gateBar = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.012, 0.022), this.mats.brass);
    gateBar.position.set(0.02, -0.012, 0);
    gateArm.add(gateBar);
    g.add(gateArm);

    // 8 Data-Bit Red/Amber Photodiode LEDs + 1 Emerald Sprocket Strobe LED on Front Register Strip!
    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.034, 0.016), this.charcoalKey);
    ledStrip.position.set(0, 0.925, 0.268);
    g.add(ledStrip);
    const bitLedMats = [];
    for (let b = 0; b < 9; b++) {
      const isSprocket = b === 3;
      const lm = new THREE.MeshBasicMaterial({ color: isSprocket ? '#32e875' : '#ff4636' });
      const led = new THREE.Mesh(
        new THREE.CylinderGeometry(isSprocket ? 0.0045 : 0.006, isSprocket ? 0.0045 : 0.006, 0.012, 8),
        lm
      );
      led.rotation.x = Math.PI / 2;
      led.position.set(-0.088 + b * 0.022, 0.925, 0.276);
      g.add(led);
      bitLedMats.push({ mat: lm, isSprocket, bit: b });
    }

    // 3 Front Control Rocker Switches (FEED 300 CPS / STEP / REV REWIND)
    const rockers = [];
    for (let sw = 0; sw < 3; sw++) {
      const rk = new THREE.Mesh(
        new THREE.BoxGeometry(0.024, 0.030, 0.018),
        sw === 0 ? this.pdpOchre : sw === 1 ? this.crimsonSeal : this.petWhiteSteel
      );
      rk.position.set(-0.26 + sw * 0.042, 0.925, 0.272);
      rk.rotation.x = sw === 0 ? 0.20 : -0.20;
      g.add(rk);
      rockers.push(rk);
    }

    const modes = [
      {
        tape: 0,
        rate: 7.2,
        msg: '8-Channel Optical Paper-Tape Reader [DEC-11-L2B RIM Loader · 300 char/sec]: Yellow oiled paper tape zips past the tungsten photodiode array, bootstrapping memory `$177560`!',
      },
      {
        tape: 1,
        rate: 8.6,
        msg: '8-Channel Optical Paper-Tape Reader [Carnegie Tech G-20 ALGOL-60]: Coral-pink Mylar compiler pass streams Alan Perlis’s recursive block-entry table into core!',
      },
      {
        tape: 2,
        rate: 6.8,
        msg: '8-Channel Optical Paper-Tape Reader [Logic Theorist *2.08 Axiom Tape]: Metallized blue Mylar tape feeds Newell, Shaw & Simon’s *Principia Mathematica* proof tree!',
      },
      {
        tape: 3,
        rate: -11.5,
        msg: '8-Channel Optical Paper-Tape Reader [HIGH-SPEED REVERSE REWIND · Suite 219 Ephemeris]: Black photo-opaque tape rewinds across bobbing brass dancer rollers!',
      },
    ];

    let modeIdx = 0;
    let feedRate = 1.1; // gentle standby creep until operated, then high-speed burst + cruise!
    let burstTimer = 0;

    animators.push((t, dt = 0.016, boost = 1) => {
      if (burstTimer > 0) burstTimer = Math.max(0, burstTimer - dt);
      const activeSpeed = (burstTimer > 0 ? feedRate * 1.45 : feedRate * 0.42) * boost;

      // Spin twin brass reels + steel capstan & physically scroll punched holes across the optical gate!
      reels[0].rotation.z -= dt * activeSpeed;
      reels[1].rotation.z -= dt * activeSpeed * 1.18;
      capstan.rotation.z -= dt * activeSpeed * 3.2;
      tapeTex.offset.x = (tapeTex.offset.x + dt * activeSpeed * 0.28) % 1.0;

      // Spring-loaded dancer arms flex inward under high tape tension + lively flutter
      const tensionPull = Math.min(0.28, Math.abs(activeSpeed) * 0.024);
      for (const d of dancers) {
        const flutter = Math.sin(t * 24.0 + d.side * 1.7) * (burstTimer > 0 ? 0.035 : 0.008);
        d.grp.rotation.z = d.baseRot - d.side * tensionPull + flutter;
      }

      // Pinch-roller gate clamps down & tungsten exciter lamp blazes during high-speed read
      gateArm.rotation.z = burstTimer > 0 ? -0.22 : -0.05;
      lampLensMat.color.setHex(burstTimer > 0 ? 0xfff4b8 : 0xe5be62);

      // Live 8-bit ASCII photodiode + sprocket strobe LED bar!
      const charPhase = Math.floor(Math.abs(tapeTex.offset.x) * 64 + t * (burstTimer > 0 ? 26 : 5));
      for (const ld of bitLedMats) {
        if (ld.isSprocket) {
          ld.mat.color.setHex((charPhase & 1) ? 0x3dff88 : 0x124e28);
        } else {
          const on = ((charPhase * 37 + ld.bit * 13 + modeIdx * 7) & 3) !== 0;
          ld.mat.color.setHex(on ? (burstTimer > 0 ? 0xff5238 : 0xc83828) : 0x381210);
        }
      }
    });

    interactables.push({
      x, y: y + 1.12, z, radius: 2.4,
      inspectObj: g,
      label: 'Feed 8-Channel Punched Paper Tape',
      customInspect: {
        fyOffset: 1.08,
        pitch: -0.06,
        dist: 0.92,
        kicker: 'HIGH-SPEED PHOTOELECTRIC READER · 300 CHAR/SEC (8-LEVEL + SPROCKET)',
        title: 'Optical Punched Paper-Tape Reader & Spooler',
        operateLabel: 'Load / Rewind Punched Tape [Space]',
      },
      action: (sound) => {
        modeIdx = (modeIdx + 1) % modes.length;
        const m = modes[modeIdx];
        feedRate = m.rate;
        burstTimer = 1.35;

        // Swap punched tape strip artwork & matching wound spool color!
        tapeTex.image = this.paperTapeTexs[m.tape].image;
        tapeTex.needsUpdate = true;
        hubMat.color.set(reelPackColors[m.tape]);

        rockers.forEach((rk, idx) => {
          rk.rotation.x = idx === (modeIdx % 3) ? 0.24 : -0.20;
        });

        if (sound && typeof sound.playPaperTapeAction === 'function') {
          sound.playPaperTapeAction(modeIdx);
        } else if (sound) {
          sound.playClockTick();
        }
        return m.msg;
      },
    });
    group.add(g);
  }

  // -------------------------------------------------------------------------
  // ROOM 208D LANDMARK: SCIENTIST JOHN MILLER & ADAPTIVE AGENT APPARATUS
  // -------------------------------------------------------------------------
  buildJohnMiller208D(x, y, z, yaw, group, animators, interactables, setpieces = null) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // 1. Wide Quartersawn Oak & Cast-Iron Adaptive Agent Workbench
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 0.74), this.mats.oak);
    top.position.set(0.08, 0.76, 0.06);
    g.add(top);
    for (const [lx, lz] of [[-0.58, -0.25], [0.74, -0.25], [-0.58, 0.37], [0.74, 0.37]]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.76, 0.055), this.mats.darkIron);
      leg.position.set(lx, 0.38, lz);
      g.add(leg);
    }

    // Centerpiece Agent-Based Lattice Monitor & Brass Patch-Cord Console (facing +Z toward 208D door!)
    const monHousing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 0.34), this.tekBlue);
    monHousing.position.set(0.24, 1.03, 0.02);
    monHousing.rotation.y = -0.10;
    g.add(monHousing);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.40, 0.024), this.charcoalKey);
    bezel.position.set(0.224, 1.035, 0.192);
    bezel.rotation.y = -0.10;
    g.add(bezel);
    const latticeScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.51, 0.355), this.abmLatticeMats[0]);
    latticeScreen.position.set(0.222, 1.035, 0.206);
    latticeScreen.rotation.y = -0.10;
    g.add(latticeScreen);

    // Sloped brass & iron parameter dial box (where John Miller is actively fiddling!)
    const dialBox = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.15, 0.30), this.mats.darkIron);
    dialBox.position.set(-0.30, 0.86, 0.10);
    dialBox.rotation.x = 0.22;
    g.add(dialBox);
    const dialPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.02, 0.26), this.mats.brass);
    dialPlate.position.set(-0.30, 0.935, 0.105);
    dialPlate.rotation.x = 0.22;
    g.add(dialPlate);

    const knobs = [];
    const jewels = [];
    for (let k = 0; k < 5; k++) {
      const kx = -0.46 + k * 0.08;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.032, 10), this.mats.copper);
      knob.position.set(kx, 0.96, 0.15);
      knob.rotation.x = 0.22;
      g.add(knob);
      knobs.push(knob);

      const jMat = k % 2 === 0 ? this.mats.plasmaCyan : this.mats.plasmaAmber;
      const jwl = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), jMat);
      jwl.position.set(kx, 0.975, 0.04);
      g.add(jwl);
      jewels.push(jwl);
    }

    // Oscillating analog mutation-rate needle turret, Santa Fe terracotta coffee mug & Two-Automaton Yellow Legal Pad!
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.10, 12), this.crimsonSeal);
    mug.position.set(0.68, 0.838, -0.02);
    g.add(mug);
    const mugBand = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.041, 0.026, 12), this.mats.brass);
    mugBand.position.set(0.68, 0.842, -0.02);
    g.add(mugBand);

    const padLocalX = 0.48;
    const padLocalZ = 0.24;
    const padGroup = new THREE.Group();
    padGroup.position.set(padLocalX, 0.796, padLocalZ);
    padGroup.rotation.y = -0.10;
    const legalPad = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.34), this.manilaMat);
    const padClip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.026), this.mats.brass);
    padClip.position.set(0, 0.012, -0.155);
    padGroup.add(legalPad, padClip);

    // Canary-yellow ruled legal sheet (+10 mm proud of legalPad top, polygonOffsetFactor: -2, all fillText maxWidth-guarded)
    const pCanv = makeCanvas(512, 384);
    const pCtx = pCanv.getContext('2d');
    if (pCtx) {
      pCtx.fillStyle = '#fef3c7';
      pCtx.fillRect(0, 0, 512, 384);
      // Red left margin double rule & blue horizontal legal-pad rules
      pCtx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
      pCtx.lineWidth = 1.5;
      pCtx.beginPath();
      pCtx.moveTo(46, 0); pCtx.lineTo(46, 384);
      pCtx.moveTo(51, 0); pCtx.lineTo(51, 384);
      pCtx.stroke();
      pCtx.strokeStyle = 'rgba(59, 130, 246, 0.28)';
      pCtx.lineWidth = 1;
      for (let ry = 46; ry < 376; ry += 26) {
        pCtx.beginPath(); pCtx.moveTo(0, ry); pCtx.lineTo(512, ry); pCtx.stroke();
      }
      // Faint terracotta coffee-mug ring in upper-right corner!
      pCtx.strokeStyle = 'rgba(146, 64, 14, 0.26)';
      pCtx.lineWidth = 4;
      pCtx.beginPath(); pCtx.arc(452, 58, 34, 0, Math.PI * 2); pCtx.stroke();

      pCtx.fillStyle = '#1e293b';
      pCtx.font = 'bold 14.5px "Courier New", monospace';
      pCtx.fillText('J. H. MILLER · 208D · 03:56 [MOORE AUTOMATA]', 58, 30, 438);

      // Two Coupled 2-State Finite-State Machine Diagrams (Agent A ⇄ Agent B)
      pCtx.strokeStyle = '#0f172a';
      pCtx.lineWidth = 2.2;
      // Agent A box & state circles
      pCtx.strokeRect(62, 54, 182, 134);
      pCtx.fillStyle = '#0f172a';
      pCtx.font = 'bold 12px "Courier New", monospace';
      pCtx.fillText('AGENT A: BAKER-PORTER', 72, 74, 164);
      pCtx.beginPath(); pCtx.arc(108, 124, 24, 0, Math.PI * 2); pCtx.stroke();
      pCtx.beginPath(); pCtx.arc(198, 124, 24, 0, Math.PI * 2); pCtx.stroke();
      pCtx.fillText('C:4/4', 89, 128, 38);
      pCtx.fillText('D:<4', 182, 128, 34);
      pCtx.font = '10.5px "Courier New", monospace';
      pCtx.fillText('out: 2·3·5·7·11', 68, 174, 110);
      pCtx.fillText('out: nil', 182, 174, 56);

      // Agent B box & state circles
      pCtx.strokeRect(296, 54, 188, 134);
      pCtx.font = 'bold 12px "Courier New", monospace';
      pCtx.fillText('AGENT B: L4 COUNTERPART?', 306, 74, 168);
      pCtx.beginPath(); pCtx.arc(342, 124, 24, 0, Math.PI * 2); pCtx.stroke();
      pCtx.beginPath(); pCtx.arc(436, 124, 24, 0, Math.PI * 2); pCtx.stroke();
      pCtx.fillText('L:13', 326, 128, 34);
      pCtx.fillText('Q:0', 422, 128, 30);
      pCtx.font = '10.5px "Courier New", monospace';
      pCtx.fillText('if 11: 13-reply', 302, 174, 98);
      pCtx.fillText('if nil: quiet', 402, 174, 80);

      // Coupling arrows between Agent A and Agent B
      pCtx.strokeStyle = '#1d4ed8';
      pCtx.lineWidth = 2;
      pCtx.beginPath();
      pCtx.moveTo(246, 108); pCtx.lineTo(294, 108);
      pCtx.moveTo(294, 140); pCtx.lineTo(246, 140);
      pCtx.stroke();

      // Empirical transition log (03:30 -> 03:49)
      pCtx.fillStyle = '#1e293b';
      pCtx.font = '13.5px Georgia, serif';
      pCtx.fillText('03:30  A: C -> D (Pen 3 A4 drops -> 11 stops)', 60, 222, 434);
      pCtx.fillText('03:30  B: L -> Q (13 stops @ :30; D5 flat @ :31)', 60, 248, 434);
      pCtx.fillText('03:49  Quorum reads Q + 1420MHz as L4 threat.', 60, 274, 434);

      pCtx.fillStyle = '#991b1b';
      pCtx.font = 'bold 13px "Courier New", monospace';
      pCtx.fillText('CONJECTURE: COUPLED TIT-FOR-TAT MIRROR?', 60, 316, 436);
      pCtx.fillText('TEST: DRIVE A -> STATE C (4/4 FORKS), WATCH B!', 60, 342, 436);
      pCtx.fillStyle = '#475569';
      pCtx.font = 'italic 12px Georgia, serif';
      pCtx.fillText('— J. H. Miller, SFI / SDS Working Note #11,984-04', 60, 368, 436);
    }
    const padTex = new THREE.CanvasTexture(pCanv);
    padTex.colorSpace = THREE.SRGBColorSpace;
    const padSheet = new THREE.Mesh(
      new THREE.PlaneGeometry(0.24, 0.31),
      new THREE.MeshStandardMaterial({
        map: padTex,
        roughness: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    padSheet.rotation.x = -Math.PI * 0.5;
    padSheet.position.y = 0.011;
    padGroup.add(padSheet);
    g.add(padGroup);

    // Special Golden-Cyan Cooperative Phase-Lock CRT screen when all 4 departmental relays hum in phase!
    const coopCanv = makeCanvas(512, 360);
    const cCtx = coopCanv.getContext('2d');
    if (cCtx) {
      cCtx.fillStyle = '#071520';
      cCtx.fillRect(0, 0, 512, 360);
      cCtx.strokeStyle = '#38bdf8';
      cCtx.lineWidth = 4;
      cCtx.strokeRect(6, 6, 500, 348);
      cCtx.fillStyle = '#fde68a';
      cCtx.font = 'bold 16px "Courier New", monospace';
      cCtx.fillText('COUPLED MOORE LATTICE · GEN 4,213 [SYNC LOCK]', 18, 34, 476);
      for (let gy = 0; gy < 9; gy++) {
        for (let gx = 0; gx < 16; gx++) {
          const border = ((gx + gy) % 4 === 0);
          cCtx.fillStyle = border ? '#fde047' : '#22d3ee';
          cCtx.fillRect(22 + gx * 29.5, 54 + gy * 24, 24, 18);
        }
      }
      cCtx.fillStyle = '#4ade80';
      cCtx.font = 'bold 13.5px "Courier New", monospace';
      cCtx.fillText('AGENT A (4/4 FORKS: 2·3·5·7·11) ⇄ AGENT B (REPLY: 13)', 18, 304, 476);
      cCtx.fillStyle = '#bae6fd';
      cCtx.fillText('1420.405 MHz SEARCH NOISE: 0.00% · COOP EQUILIBRIUM', 18, 332, 476);
    }
    const coopTex = new THREE.CanvasTexture(coopCanv);
    coopTex.colorSpace = THREE.SRGBColorSpace;
    const coopLockScreenMat = new THREE.MeshStandardMaterial({
      map: coopTex,
      emissive: '#ffffff',
      emissiveMap: coopTex,
      emissiveIntensity: 0.58,
      roughness: 0.30,
    });

    // 2. Sculpted Hand-Painted 3D Portrait — PROF. JOHN H. MILLER (Porter 208D)
    // Built as a painterly gouache-and-ink 3D portrait: sun-faded orange star cap,
    // broad rounded cheeks & neat white-gray beard, thin rectangular wire frames,
    // pale mint-green pique polo with open collar & bare forearms, sculpted hands,
    // desert boots, light Santa Fe jacket draped over a chair beside the bench,
    // single-axis red precision screwdriver, and physical canary Form 140-G sheet.
    const makeMillerFaceTexture = () => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 512;
      const ctx = cv.getContext('2d');
      if (ctx) {
        // Warm sunlit skin base with broad gouache washes
        const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
        bgGrad.addColorStop(0, '#c89574');
        bgGrad.addColorStop(0.45, '#dfa785');
        bgGrad.addColorStop(0.75, '#cf9472');
        bgGrad.addColorStop(1, '#b67d5f');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 512, 512);

        // Short neat gray hair across back of head & temples (u near 0..0.28 and 0.72..1.0)
        ctx.fillStyle = '#9b9a96';
        ctx.fillRect(0, 120, 148, 250);
        ctx.fillRect(364, 120, 148, 250);
        // Smooth painterly gray temple hair strokes peeking out beneath the cap
        ctx.lineCap = 'round';
        for (let i = 0; i < 48; i++) {
          ctx.strokeStyle = i % 3 === 0 ? '#cbc9c2' : (i % 2 === 0 ? '#878580' : '#6b6965');
          ctx.lineWidth = 4.5;
          const side = i % 2 === 0 ? (116 + (i * 7) % 52) : (344 + (i * 5) % 52);
          const py = 175 + ((i * 19) % 130);
          ctx.beginPath();
          ctx.moveTo(side, py);
          ctx.lineTo(side + (i % 2 === 0 ? 8 : -8), py + 12);
          ctx.stroke();
        }

        // Broad sunlit gouache cheek & forehead highlights (keeps face & eyes readable under orange visor!)
        const cheekL = ctx.createRadialGradient(212, 276, 6, 212, 276, 48);
        cheekL.addColorStop(0, 'rgba(248, 210, 180, 0.82)');
        cheekL.addColorStop(1, 'rgba(248, 210, 180, 0)');
        ctx.fillStyle = cheekL;
        ctx.fillRect(156, 220, 112, 112);
        const cheekR = ctx.createRadialGradient(300, 276, 6, 300, 276, 48);
        cheekR.addColorStop(0, 'rgba(248, 210, 180, 0.82)');
        cheekR.addColorStop(1, 'rgba(248, 210, 180, 0)');
        ctx.fillStyle = cheekR;
        ctx.fillRect(244, 220, 112, 112);

        // Warm forehead & under-brim bounce highlight
        const browHi = ctx.createRadialGradient(256, 226, 8, 256, 226, 66);
        browHi.addColorStop(0, 'rgba(246, 208, 178, 0.72)');
        browHi.addColorStop(1, 'rgba(246, 208, 178, 0)');
        ctx.fillStyle = browHi;
        ctx.fillRect(180, 165, 152, 120);

        // Close-cropped neat white-gray beard tracing the rounded jaw & chin in soft painterly washes
        ctx.save();
        const beardGrad = ctx.createRadialGradient(256, 344, 18, 256, 346, 98);
        beardGrad.addColorStop(0, '#c8c6bf');
        beardGrad.addColorStop(0.65, '#aeaba4');
        beardGrad.addColorStop(1, 'rgba(138, 134, 128, 0)');
        ctx.beginPath();
        ctx.moveTo(166, 282);
        ctx.quadraticCurveTo(172, 370, 256, 390);
        ctx.quadraticCurveTo(340, 370, 346, 282);
        ctx.lineTo(332, 286);
        ctx.quadraticCurveTo(322, 340, 256, 352);
        ctx.quadraticCurveTo(190, 340, 180, 286);
        ctx.closePath();
        ctx.fillStyle = beardGrad;
        ctx.fill();

        // Chin & lower-jaw tonal patch + soft warm slate under-chin shadow
        const chinGrad = ctx.createRadialGradient(256, 348, 10, 256, 352, 68);
        chinGrad.addColorStop(0, '#d2d0ca');
        chinGrad.addColorStop(0.6, '#b0ada6');
        chinGrad.addColorStop(1, 'rgba(132, 128, 122, 0)');
        ctx.fillStyle = chinGrad;
        ctx.beginPath();
        ctx.ellipse(256, 350, 72, 42, 0, 0, Math.PI * 2);
        ctx.fill();

        const underChin = ctx.createRadialGradient(256, 378, 8, 256, 378, 54);
        underChin.addColorStop(0, 'rgba(104, 100, 96, 0.72)');
        underChin.addColorStop(1, 'rgba(104, 100, 96, 0)');
        ctx.fillStyle = underChin;
        ctx.beginPath();
        ctx.ellipse(256, 378, 58, 24, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fine tapered painterly silver & slate beard bristles (zero blocky rectangles!)
        ctx.lineCap = 'round';
        for (let i = 0; i < 96; i++) {
          const ang = (i / 95) * Math.PI;
          const rOff = 54 + ((i * 13) % 19);
          const bx = 256 + Math.cos(ang) * rOff;
          const by = 298 + Math.sin(ang) * (50 + ((i * 7) % 22));
          ctx.strokeStyle = i % 3 === 0 ? 'rgba(236, 234, 228, 0.75)' : (i % 2 === 0 ? 'rgba(196, 193, 186, 0.65)' : 'rgba(116, 112, 106, 0.55)');
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(bx, by - 4);
          ctx.lineTo(bx + Math.cos(ang) * 2.5, by + 5);
          ctx.stroke();
        }
        ctx.restore();

        // Fuller salt-and-pepper mustache arching smoothly over the smile
        ctx.save();
        const stacheGrad = ctx.createLinearGradient(212, 294, 212, 326);
        stacheGrad.addColorStop(0, '#8d8983');
        stacheGrad.addColorStop(0.55, '#726f6a');
        stacheGrad.addColorStop(1, '#9f9c96');
        ctx.fillStyle = stacheGrad;
        ctx.beginPath();
        ctx.moveTo(212, 317);
        ctx.quadraticCurveTo(256, 288, 300, 317);
        ctx.quadraticCurveTo(284, 326, 256, 316);
        ctx.quadraticCurveTo(228, 326, 212, 317);
        ctx.fill();
        ctx.lineCap = 'round';
        for (let mx = 218; mx <= 294; mx += 4.5) {
          ctx.strokeStyle = (Math.round(mx) % 2 === 0) ? 'rgba(214, 211, 204, 0.65)' : 'rgba(84, 80, 76, 0.55)';
          ctx.lineWidth = 1.8;
          const topY = 301 + Math.abs(mx - 256) * 0.24;
          ctx.beginPath();
          ctx.moveTo(mx, topY);
          ctx.lineTo(mx + (mx < 256 ? -2 : 2), topY + 11);
          ctx.stroke();
        }
        ctx.restore();

        // Small amused closed-mouth smile (warm lip tone + subtle corner upturns)
        ctx.fillStyle = '#bc7b6e';
        ctx.beginPath();
        ctx.ellipse(256, 323, 22, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6c3c36';
        ctx.lineWidth = 2.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(230, 320);
        ctx.quadraticCurveTo(256, 329, 282, 320);
        ctx.stroke();

        // Bright relaxed eyes with smile creases & subtle copperplate ink accents
        for (const side of [-1, 1]) {
          const ex = 256 + side * 34;
          const ey = 248;
          // Soft socket shade
          ctx.fillStyle = 'rgba(130, 82, 58, 0.22)';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 20, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          // Sclera
          ctx.fillStyle = '#f5eee6';
          ctx.beginPath();
          ctx.ellipse(ex, ey, 13.5, 7.6, 0, 0, Math.PI * 2);
          ctx.fill();
          // Warm dark-hazel iris & crisp pupil
          ctx.fillStyle = '#4c3829';
          ctx.beginPath();
          ctx.arc(ex, ey, 6.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#1b1410';
          ctx.beginPath();
          ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
          ctx.fill();
          // Warm catchlight glint
          ctx.fillStyle = '#fff9ee';
          ctx.beginPath();
          ctx.arc(ex - 2.1, ey - 2.0, 1.8, 0, Math.PI * 2);
          ctx.fill();
          // Upper lid ink line + subtle outer smile creases
          ctx.strokeStyle = '#3d281e';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(ex - 14, ey + 1);
          ctx.quadraticCurveTo(ex, ey - 9.8, ex + 14, ey + 1);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(92, 58, 42, 0.52)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(ex + side * 14, ey + 1);
          ctx.lineTo(ex + side * 21, ey - 2);
          ctx.moveTo(ex + side * 14, ey + 4);
          ctx.lineTo(ex + side * 20, ey + 5);
          ctx.stroke();
          // Relaxed salt-and-pepper eyebrow (cleanly visible below the orange cap brim!)
          ctx.strokeStyle = '#5c5650';
          ctx.lineWidth = 5.2;
          ctx.beginPath();
          ctx.moveTo(ex - 17, ey - 16 - (side > 0 ? 1.5 : 0));
          ctx.quadraticCurveTo(ex, ey - 22 - (side > 0 ? 2.5 : 0), ex + 17, ey - 15);
          ctx.stroke();
          ctx.strokeStyle = '#9e9a94';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(ex - 14, ey - 17 - (side > 0 ? 1.5 : 0));
          ctx.quadraticCurveTo(ex, ey - 22 - (side > 0 ? 2.5 : 0), ex + 14, ey - 16);
          ctx.stroke();
        }
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const makeMillerCapTexture = () => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 256;
      const ctx = cv.getContext('2d');
      if (ctx) {
        // Sun-faded burnt orange cotton canvas with broad gouache shading
        const gCap = ctx.createLinearGradient(0, 0, 0, 256);
        gCap.addColorStop(0, '#ec823d');
        gCap.addColorStop(0.55, '#de6426');
        gCap.addColorStop(1, '#b94c19');
        ctx.fillStyle = gCap;
        ctx.fillRect(0, 0, 512, 256);
        // Broad painter highlights & subtle weave
        ctx.fillStyle = 'rgba(255, 206, 148, 0.14)';
        for (let i = 0; i < 24; i++) {
          ctx.fillRect((i * 41) % 490, 28 + ((i * 23) % 180), 34, 14);
        }
        // Subtle 6-panel copperplate ink seam stitching
        ctx.strokeStyle = 'rgba(92, 34, 12, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        for (let p = 0; p < 6; p++) {
          const sx = Math.round(((p + 0.5) / 6) * 512);
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx, 256);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        // Small embroidered white-and-navy 5-point star emblem on front crown (u = 0.50 -> x = 256)
        ctx.save();
        ctx.translate(256, 152);
        ctx.beginPath();
        for (let k = 0; k < 10; k++) {
          const rad = k % 2 === 0 ? 28 : 11.5;
          const a = -Math.PI / 2 + (k * Math.PI) / 5;
          const sx = Math.cos(a) * rad;
          const sy = Math.sin(a) * rad;
          if (k === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = '#1e2c42';
        ctx.fill();
        ctx.strokeStyle = '#f8f4eb';
        ctx.lineWidth = 4.5;
        ctx.stroke();
        ctx.restore();
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const makeMillerPoloTexture = () => {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 512;
      const ctx = cv.getContext('2d');
      if (ctx) {
        // Horizontally seamless pale mint-green pique polo with soft vertical gouache wash
        const gPolo = ctx.createLinearGradient(0, 0, 0, 512);
        gPolo.addColorStop(0, '#c6dac0');
        gPolo.addColorStop(0.5, '#b1c9a8');
        gPolo.addColorStop(1, '#9ab592');
        ctx.fillStyle = gPolo;
        ctx.fillRect(0, 0, 512, 512);
        // Subtle painterly cloth folds wrapped seamlessly around the torso
        for (let i = 0; i < 16; i++) {
          const fx = (i * 64) % 512;
          const fy = 80 + ((i * 73) % 360);
          const fg = ctx.createRadialGradient(fx, fy, 8, fx, fy, 74);
          fg.addColorStop(0, i % 2 === 0 ? 'rgba(232, 245, 226, 0.22)' : 'rgba(92, 118, 86, 0.14)');
          fg.addColorStop(1, 'rgba(180, 204, 172, 0)');
          ctx.fillStyle = fg;
          ctx.fillRect(fx - 74, fy - 74, 148, 148);
        }
        // Fine subtle pique weave texture
        ctx.fillStyle = 'rgba(72, 92, 68, 0.07)';
        for (let y0 = 0; y0 < 512; y0 += 8) {
          for (let x0 = (y0 % 16 === 0 ? 0 : 4); x0 < 512; x0 += 8) {
            ctx.fillRect(x0, y0, 2, 2);
          }
        }
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const skinMat = new THREE.MeshStandardMaterial({ color: '#dca482', roughness: 0.72 });
    const faceMat = new THREE.MeshStandardMaterial({ map: makeMillerFaceTexture(), roughness: 0.74 });
    const capMat = new THREE.MeshStandardMaterial({ map: makeMillerCapTexture(), roughness: 0.86 });
    const capUnderMat = new THREE.MeshStandardMaterial({ color: '#8f3b16', roughness: 0.92 });
    const poloMat = new THREE.MeshStandardMaterial({ map: makeMillerPoloTexture(), roughness: 0.86 });
    const poloShadeMat = new THREE.MeshStandardMaterial({ color: '#9ab392', roughness: 0.88 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: '#454846', roughness: 0.86 });
    const bootSuedeMat = new THREE.MeshStandardMaterial({ color: '#7d5a3b', roughness: 0.92 });
    const bootSoleMat = new THREE.MeshStandardMaterial({ color: '#272320', roughness: 0.94 });
    const wireFrameMat = new THREE.MeshStandardMaterial({ color: '#cfd6dc', roughness: 0.24, metalness: 0.86 });
    const lensMat = new THREE.MeshStandardMaterial({
      color: '#e6f4ff',
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.15,
      depthWrite: false,
    });
    const steelShaftMat = new THREE.MeshStandardMaterial({ color: '#c8d0d8', roughness: 0.28, metalness: 0.88 });

    // Helper: sculpted human hand (tapered palm + angled thumb + curved grouped fingers, no ball hands!)
    const makeSculptedHand = (sideSign) => {
      const hg = new THREE.Group();
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skinMat);
      palm.scale.set(1.05, 0.52, 1.25);
      hg.add(palm);
      const fingers = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), skinMat);
      fingers.scale.set(0.96, 0.36, 1.38);
      fingers.position.set(0, -0.006, 0.052);
      fingers.rotation.x = 0.22;
      hg.add(fingers);
      const thumb = new THREE.Mesh(new THREE.CylinderGeometry(0.0095, 0.0115, 0.048, 8), skinMat);
      thumb.position.set(sideSign * 0.032, -0.004, 0.022);
      thumb.rotation.z = sideSign * -0.82;
      thumb.rotation.x = 0.58;
      hg.add(thumb);
      return hg;
    };

    // Helper: single-axis precision red-handled screwdriver (fluted crimson handle + brass ferrule + steel shaft on ONE axis!)
    const makePrecisionScrewdriver = () => {
      const sg = new THREE.Group();
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.010, 0.088, 10), this.crimsonSeal);
      handle.position.y = 0.0;
      const capEnd = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), this.crimsonSeal);
      capEnd.position.y = -0.044;
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0095, 0.016, 10), this.mats.brass);
      ferrule.position.y = 0.052;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.105, 8), steelShaftMat);
      shaft.position.y = 0.112;
      sg.add(handle, capEnd, ferrule, shaft);
      return sg;
    };

    const miller = new THREE.Group();
    miller.position.set(-0.34, 0, -0.34);
    miller.rotation.y = 0.18; // Angled toward both the dial console and the 208D doorway!
    g.add(miller);

    // Desert hiking boots (rounded suede toe box + ankle collar + tread sole) & sculpted trousers
    for (const lx of [-0.115, 0.115]) {
      const bootG = new THREE.Group();
      bootG.position.set(lx, 0, 0.02);
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.024, 12), bootSoleMat);
      sole.scale.set(0.95, 1, 1.85);
      sole.position.set(0, 0.012, 0.025);
      const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), bootSuedeMat);
      vamp.scale.set(0.92, 0.72, 1.72);
      vamp.position.set(0, 0.052, 0.028);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.060, 0.075, 12), bootSuedeMat);
      collar.position.set(0, 0.095, -0.012);
      bootG.add(sole, vamp, collar);
      miller.add(bootG);

      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.062, 0.78, 14), trouserMat);
      leg.position.set(lx, 0.49, 0);
      miller.add(leg);
    }

    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.175, 0.18, 16), trouserMat);
    hips.scale.set(1.18, 1, 0.72);
    hips.position.set(0, 0.87, 0);
    miller.add(hips);

    // Torso pivot — broad, relaxed sturdy shoulders in pale mint-green pique polo (continuous LatheGeometry!)
    const torsoPivot = new THREE.Group();
    torsoPivot.position.set(0, 0.92, 0);
    miller.add(torsoPivot);

    const torsoPts = [
      new THREE.Vector2(0.00, 0.00),
      new THREE.Vector2(0.178, 0.00),
      new THREE.Vector2(0.184, 0.14),
      new THREE.Vector2(0.205, 0.34),
      new THREE.Vector2(0.214, 0.45),
      new THREE.Vector2(0.155, 0.505),
      new THREE.Vector2(0.078, 0.520),
      new THREE.Vector2(0.00, 0.520),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 28);
    torsoGeo.rotateY(-Math.PI * 0.5); // Places u=0.50 dead-center on front chest (+Z) and seam cleanly at back (-Z)!
    torsoGeo.scale(1.18, 1.0, 0.68);
    const poloTorso = new THREE.Mesh(torsoGeo, poloMat);
    torsoPivot.add(poloTorso);

    // 3D open polo collar roll + tailored triangular collar flaps + 2-button placket (flush against chest!)
    const collarRoll = new THREE.Mesh(new THREE.TorusGeometry(0.080, 0.019, 10, 20, Math.PI * 1.44), poloShadeMat);
    collarRoll.rotation.x = Math.PI * 0.5;
    collarRoll.rotation.z = -Math.PI * 0.22;
    collarRoll.position.set(0, 0.514, -0.006);
    torsoPivot.add(collarRoll);

    const makeCollarFlap = (sx) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0);
      sh.lineTo(sx * 0.064, -0.024);
      sh.lineTo(sx * 0.032, -0.086);
      sh.lineTo(sx * 0.002, -0.062);
      sh.closePath();
      const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2 });
      return new THREE.Mesh(fg, poloShadeMat);
    };
    for (const sx of [-1, 1]) {
      const flap = makeCollarFlap(sx);
      flap.position.set(sx * 0.030, 0.512, 0.102);
      flap.rotation.y = sx * -0.32;
      flap.rotation.x = -0.26;
      torsoPivot.add(flap);
    }
    // Open polo V-neck skin triangle tucked flush between the collar flaps above the 2-button placket
    const vNeckSh = new THREE.Shape();
    vNeckSh.moveTo(-0.036, 0);
    vNeckSh.lineTo(0.036, 0);
    vNeckSh.lineTo(0, -0.074);
    vNeckSh.closePath();
    const vNeckMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(vNeckSh),
      new THREE.MeshStandardMaterial({
        color: '#d99f7d',
        roughness: 0.74,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    vNeckMesh.position.set(0, 0.504, 0.118);
    vNeckMesh.rotation.x = -0.34;
    torsoPivot.add(vNeckMesh);

    const placket = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.115, 8), poloShadeMat);
    placket.scale.set(1.0, 1.0, 0.28);
    placket.position.set(0, 0.365, 0.138);
    torsoPivot.add(placket);
    for (const by of [0.396, 0.348]) {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0065, 0.005, 8), this.mats.ivory);
      btn.rotation.x = Math.PI * 0.5;
      btn.position.set(0, by, 0.145);
      torsoPivot.add(btn);
    }

    // Continuous collar-inset neck (runs 5 cm INSIDE the upper torso so there is ZERO neck gap!)
    const neckCol = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.155, 16), skinMat);
    neckCol.position.set(0, 0.525, 0.006);
    torsoPivot.add(neckCol);

    // Sculpted Head & Painted Gouache Portrait + Thin Rectangular Wire Frames + Faded Orange Star Cap!
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.565, 0.012);
    torsoPivot.add(headPivot);

    const headGeo = new THREE.SphereGeometry(0.118, 32, 24);
    headGeo.rotateY(-Math.PI * 0.5); // Places UV u=0.50 dead-center on front (+Z) and seam at back (-Z)!
    const hp = headGeo.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      let vx = hp.getX(i);
      let vy = hp.getY(i);
      let vz = hp.getZ(i);
      // Broad rounded cheeks, sturdy jaw & natural adult skull proportions
      vx *= 0.99 + (vy < 0 ? 0.06 * Math.max(0, 1 + vy / 0.118) : -0.02 * (vy / 0.118));
      vy *= 1.10;
      vz *= 1.01;
      if (vz > 0.02 && vy < -0.02) {
        // Fullness across cheeks & rounded beard chin
        vx *= 1.05;
        vz += 0.009 * Math.max(0, 1 - Math.abs(vx) / 0.12);
      }
      if (vz > 0.04 && vy > 0.01 && vy < 0.065) {
        // Subtle brow ridge
        vz += 0.006;
      }
      hp.setXYZ(i, vx, vy, vz);
    }
    headGeo.computeVertexNormals();
    const skull = new THREE.Mesh(headGeo, faceMat);
    skull.position.set(0, 0.128, 0.006);
    headPivot.add(skull);

    // Sculpted 3D nose (rounded bridge + soft tip, blended with face tone — no sharp cone!)
    const noseBridge = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), skinMat);
    noseBridge.scale.set(0.76, 1.32, 1.08);
    noseBridge.position.set(0, 0.118, 0.124);
    noseBridge.rotation.x = -0.22;
    headPivot.add(noseBridge);
    const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.0185, 12, 10), skinMat);
    noseTip.scale.set(1.12, 0.82, 0.92);
    noseTip.position.set(0, 0.104, 0.136);
    headPivot.add(noseTip);

    // Sculpted 3D ears tucked neatly beneath cap temples
    for (const ex of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinMat);
      ear.scale.set(0.42, 1.25, 0.72);
      ear.position.set(ex * 0.116, 0.124, -0.006);
      ear.rotation.y = ex * -0.22;
      headPivot.add(ear);
    }

    // Thin softly rectangular silver-wire spectacles centered at eye level
    const makeRectWireFrame = () => {
      const pts = [
        new THREE.Vector3(-0.022, 0.013, 0),
        new THREE.Vector3(0.022, 0.013, 0),
        new THREE.Vector3(0.025, 0.009, 0),
        new THREE.Vector3(0.024, -0.010, 0),
        new THREE.Vector3(0.020, -0.014, 0),
        new THREE.Vector3(-0.020, -0.014, 0),
        new THREE.Vector3(-0.024, -0.010, 0),
        new THREE.Vector3(-0.025, 0.009, 0),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal', 0.2);
      return new THREE.TubeGeometry(curve, 24, 0.0019, 6, true);
    };
    const rectFrameGeo = makeRectWireFrame();
    for (const ex of [-0.038, 0.038]) {
      const rim = new THREE.Mesh(rectFrameGeo, wireFrameMat);
      rim.position.set(ex, 0.136, 0.122);
      rim.rotation.y = ex < 0 ? -0.10 : 0.10;
      headPivot.add(rim);
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.044, 0.024), lensMat);
      lens.position.set(ex, 0.136, 0.121);
      lens.rotation.y = ex < 0 ? -0.10 : 0.10;
      headPivot.add(lens);
      // Thin wire temple arm back to ear
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.0016, 0.0016, 0.118, 6), wireFrameMat);
      arm.rotation.x = Math.PI * 0.5;
      arm.position.set(ex < 0 ? -0.088 : 0.088, 0.139, 0.062);
      arm.rotation.y = ex < 0 ? -0.22 : 0.22;
      headPivot.add(arm);
    }
    const specBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.0018, 0.0018, 0.024, 6), wireFrameMat);
    specBridge.rotation.z = Math.PI * 0.5;
    specBridge.position.set(0, 0.140, 0.125);
    headPivot.add(specBridge);

    // Sun-faded orange baseball cap with 6-panel crown, embroidered star emblem, & curved visor!
    // Seated cleanly above his eyebrows so his eyes & rectangular wire frames stay 100% visible beneath the brim!
    const capGroup = new THREE.Group();
    capGroup.position.set(0, 0.168, 0.002);
    capGroup.rotation.x = -0.11;
    headPivot.add(capGroup);

    const capDomeGeo = new THREE.SphereGeometry(0.124, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.53);
    capDomeGeo.rotateY(-Math.PI * 0.5); // Front star emblem at u=0.50 (+Z)!
    capDomeGeo.scale(1.00, 0.94, 1.03);
    const capDome = new THREE.Mesh(capDomeGeo, capMat);
    capGroup.add(capDome);

    const capBtn = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), capMat);
    capBtn.scale.set(1, 0.55, 1);
    capBtn.position.set(0, 0.118, -0.004);
    capGroup.add(capBtn);

    // Curved baseball visor arching gently downward at left/right edges over his brow
    const visorGeo = new THREE.PlaneGeometry(0.184, 0.115, 14, 6);
    visorGeo.rotateX(-Math.PI * 0.5);
    const vp = visorGeo.attributes.position;
    for (let i = 0; i < vp.count; i++) {
      const vx = vp.getX(i);
      const vz = vp.getZ(i); // -0.0575 (back) .. +0.0575 (front tip)
      const tF = (vz + 0.0575) / 0.115; // 0 at crown, 1 at tip
      const halfW = 0.094 * Math.sqrt(Math.max(0.08, 1 - tF * tF * 0.62));
      const nx = (vx / 0.092) * halfW;
      const archDrop = -0.024 * Math.pow(nx / 0.094, 2) - 0.008 * tF;
      vp.setXYZ(i, nx, archDrop, vz);
    }
    visorGeo.computeVertexNormals();
    const visorTop = new THREE.Mesh(visorGeo, capMat);
    visorTop.position.set(0, 0.022, 0.146);
    visorTop.rotation.x = 0.02;
    capGroup.add(visorTop);
    const visorUnder = new THREE.Mesh(visorGeo.clone(), capUnderMat);
    visorUnder.scale.set(0.99, 1, 0.99);
    visorUnder.position.set(0, 0.017, 0.145);
    visorUnder.rotation.x = 0.02;
    visorUnder.material.side = THREE.BackSide;
    capGroup.add(visorUnder);

    // Articulated Right Arm (relaxed tucked shoulder + short mint polo sleeve + bare warm forearm + sculpted hand)
    const rShoulder = new THREE.Group();
    rShoulder.position.set(-0.222, 0.422, 0.012);
    torsoPivot.add(rShoulder);
    const rCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), poloMat);
    rCap.scale.set(0.94, 0.96, 0.94);
    rShoulder.add(rCap);
    const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.053, 0.20, 12), poloMat);
    rSleeve.position.set(-0.008, -0.095, 0.032);
    rSleeve.rotation.x = -0.36;
    rShoulder.add(rSleeve);
    const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.007, 8, 16), poloShadeMat);
    rCuff.rotation.x = Math.PI * 0.5 - 0.36;
    rCuff.position.set(-0.008, -0.188, 0.068);
    rShoulder.add(rCuff);
    const rElbow = new THREE.Group();
    rElbow.position.set(-0.008, -0.215, 0.100);
    rShoulder.add(rElbow);
    const rElbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    rElbow.add(rElbowJoint);
    const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.033, 0.25, 12), skinMat);
    rFore.position.set(0.025, -0.045, 0.115);
    rFore.rotation.x = -1.18;
    rElbow.add(rFore);
    const rHand = makeSculptedHand(1);
    rHand.position.set(0.035, -0.088, 0.242);
    rElbow.add(rHand);

    // Single-axis red-handled precision screwdriver in right hand
    const heldScrewdriver = makePrecisionScrewdriver();
    heldScrewdriver.position.set(0.036, -0.098, 0.282);
    heldScrewdriver.rotation.x = 1.05;
    rElbow.add(heldScrewdriver);

    // Articulated Left Arm (relaxed tucked shoulder + short mint polo sleeve + bare warm forearm + sculpted hand)
    const lShoulder = new THREE.Group();
    lShoulder.position.set(0.222, 0.422, 0.012);
    torsoPivot.add(lShoulder);
    const lCap = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), poloMat);
    lCap.scale.set(0.94, 0.96, 0.94);
    lShoulder.add(lCap);
    const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.053, 0.20, 12), poloMat);
    lSleeve.position.set(0.008, -0.095, 0.032);
    lSleeve.rotation.x = -0.34;
    lShoulder.add(lSleeve);
    const lCuff = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.007, 8, 16), poloShadeMat);
    lCuff.rotation.x = Math.PI * 0.5 - 0.34;
    lCuff.position.set(0.008, -0.188, 0.066);
    lShoulder.add(lCuff);
    const lElbow = new THREE.Group();
    lElbow.position.set(0.008, -0.215, 0.100);
    lShoulder.add(lElbow);
    const lElbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    lElbow.add(lElbowJoint);
    const lFore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.033, 0.24, 12), skinMat);
    lFore.position.set(-0.025, -0.045, 0.110);
    lFore.rotation.x = -1.12;
    lElbow.add(lFore);
    const lHand = makeSculptedHand(-1);
    lHand.position.set(-0.038, -0.088, 0.232);
    lElbow.add(lHand);

    // Physical pale canary-yellow Form 140-G sheet on the oak workbench (under his resting right hand!)
    const formCanv = document.createElement('canvas');
    formCanv.width = 256;
    formCanv.height = 320;
    const fCtx = formCanv.getContext('2d');
    if (fCtx) {
      fCtx.fillStyle = '#f2dc8c';
      fCtx.fillRect(0, 0, 256, 320);
      fCtx.strokeStyle = 'rgba(138, 108, 48, 0.45)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(12, 12, 232, 296);
      // Faint abstract typed-form rules (no micro-text)
      fCtx.fillStyle = 'rgba(72, 56, 34, 0.42)';
      fCtx.fillRect(28, 32, 132, 6);
      fCtx.fillRect(28, 48, 92, 4);
      for (let ry = 76; ry <= 264; ry += 22) {
        fCtx.fillStyle = 'rgba(92, 72, 42, 0.22)';
        fCtx.fillRect(28, ry, 200, 2);
        if (ry === 142 || ry === 186) {
          fCtx.fillStyle = 'rgba(64, 48, 30, 0.36)';
          fCtx.fillRect(34, ry - 9, ry === 142 ? 54 : 148, 4);
        }
      }
    }
    const formTex = new THREE.CanvasTexture(formCanv);
    formTex.colorSpace = THREE.SRGBColorSpace;
    const canaryFormMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.21, 0.26),
      new THREE.MeshStandardMaterial({
        map: formTex,
        roughness: 0.84,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    canaryFormMesh.rotation.x = -Math.PI * 0.5;
    canaryFormMesh.rotation.z = -0.14;
    canaryFormMesh.position.set(-0.08, 0.793, 0.25);
    g.add(canaryFormMesh);

    // Resting bench screwdriver (same single-axis precision tool lying flat beside Form 140-G!)
    const benchScrewdriver = makePrecisionScrewdriver();
    benchScrewdriver.position.set(0.11, 0.799, 0.26);
    benchScrewdriver.rotation.z = Math.PI * 0.5;
    benchScrewdriver.rotation.y = 0.28;
    benchScrewdriver.visible = false;
    g.add(benchScrewdriver);

    // Light Santa Fe field jacket draped casually over an oak office chair tucked behind-left of the bench
    const chairG = new THREE.Group();
    chairG.position.set(-0.88, 0, -0.44);
    chairG.rotation.y = 0.55;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.40), this.mats.oak);
    seat.position.y = 0.45;
    chairG.add(seat);
    for (const [cx0, cz0] of [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]]) {
      const cLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.45, 8), this.mats.oak);
      cLeg.position.set(cx0, 0.225, cz0);
      chairG.add(cLeg);
    }
    for (const cx0 of [-0.17, 0.17]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.46, 8), this.mats.oak);
      post.position.set(cx0, 0.68, -0.17);
      chairG.add(post);
    }
    const backRail = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.03), this.mats.oak);
    backRail.position.set(0, 0.87, -0.17);
    chairG.add(backRail);
    const lightJacketMat = new THREE.MeshStandardMaterial({ color: '#8e7758', roughness: 0.90 });
    const drapedCoat = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.42, 12), lightJacketMat);
    drapedCoat.scale.set(1.22, 1.0, 0.42);
    drapedCoat.position.set(0, 0.72, -0.16);
    chairG.add(drapedCoat);
    g.add(chairG);

    let talkTimer = 0;
    let screwdriverDown = false;
    let turnIdx = 0;

    const RELAY_IDS = ['relay_phil', 'relay_stat', 'relay_eng', 'relay_hist'];
    let prevCoopScreen = false;
    animators.push((t, dt = 0.016) => {
      if (talkTimer > 0) talkTimer = Math.max(0, talkTimer - dt);
      const talking = talkTimer > 0;
      const activeSet = setpieces?.activeRelayIds;
      const allFour = RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
      if (allFour !== prevCoopScreen) {
        prevCoopScreen = allFour;
        latticeScreen.material = allFour ? coopLockScreenMat : this.abmLatticeMats[turnIdx % this.abmLatticeMats.length];
      }
      heldScrewdriver.visible = !screwdriverDown;
      benchScrewdriver.visible = screwdriverDown;
      if (screwdriverDown) {
        // Composed waiting-for-a-reference stance: screwdriver flat on bench, right hand resting calmly
        // on the corner of the canary Form 140-G sheet (zero phantom wrist twist!), chin lifted just
        // enough for the orange cap brim to clear his eyes even after talkTimer expires.
        torsoPivot.rotation.x = 0.07 + Math.sin(t * 1.4) * 0.008;
        torsoPivot.rotation.y = -0.06 + (talking ? Math.sin(t * 1.6) * 0.035 : 0);
        headPivot.rotation.x = -0.11 + (talking ? Math.sin(t * 3.8) * 0.024 : Math.sin(t * 0.9) * 0.01);
        headPivot.rotation.y = -0.05 + (talking ? Math.sin(t * 1.9) * 0.06 : Math.sin(t * 0.6) * 0.025);
        rShoulder.rotation.x = -0.18;
        rShoulder.rotation.z = -0.08;
        rElbow.rotation.x = 0.14;
        rElbow.rotation.y = 0.14;
        rElbow.rotation.z = 0.0;
        lShoulder.rotation.x = talking ? (-0.26 + Math.cos(t * 3.0) * 0.09) : -0.14;
        lElbow.rotation.y = talking ? (0.12 + Math.sin(t * 2.6) * 0.08) : 0.06;
        lElbow.rotation.z = talking ? (0.10 + Math.sin(t * 3.4) * 0.06) : 0.04;
      } else if (talking) {
        // Looks up warmly toward the visitor & gestures toward the agent lattice
        torsoPivot.rotation.x = 0.04 + Math.sin(t * 2.2) * 0.018;
        torsoPivot.rotation.y = -0.10 + Math.sin(t * 1.6) * 0.05;
        headPivot.rotation.x = -0.08 + Math.sin(t * 4.6) * 0.03;
        headPivot.rotation.y = -0.08 + Math.sin(t * 2.0) * 0.09;
        rShoulder.rotation.x = -0.22 + Math.sin(t * 3.8) * 0.10;
        rShoulder.rotation.z = 0;
        rElbow.rotation.x = 0;
        rElbow.rotation.y = Math.sin(t * 3.2) * 0.14;
        rElbow.rotation.z = 0;
        lShoulder.rotation.x = -0.30 + Math.cos(t * 3.5) * 0.14;
        lElbow.rotation.y = 0;
        lElbow.rotation.z = 0.14 + Math.sin(t * 4.0) * 0.10;
      } else {
        // Absorbed in fiddling with his apparatus: leaning over knobs, gentle screwdriver twist, glancing at CRT!
        const glanceCRT = Math.sin(t * 0.85) > 0.35;
        torsoPivot.rotation.x = 0.15 + Math.sin(t * 1.5) * 0.02;
        torsoPivot.rotation.y = glanceCRT ? -0.14 : 0.05;
        headPivot.rotation.x = glanceCRT ? 0.04 : 0.22;
        headPivot.rotation.y = glanceCRT ? -0.30 : (0.05 + Math.sin(t * 2.0) * 0.07);
        rShoulder.rotation.x = -0.14 + Math.sin(t * 2.5) * 0.06;
        rShoulder.rotation.z = Math.sin(t * 1.2) * 0.09;
        rElbow.rotation.x = 0;
        rElbow.rotation.y = 0;
        rElbow.rotation.z = Math.sin(t * 5.8) * 0.12;
        lShoulder.rotation.x = -0.10 + Math.cos(t * 1.8) * 0.07;
        lElbow.rotation.y = Math.sin(t * 2.0) * 0.09;
        lElbow.rotation.z = 0;
      }
      for (let k = 0; k < knobs.length; k++) {
        knobs[k].rotation.y = Math.sin(t * (1.2 + k * 0.4)) * 0.9;
        jewels[k].scale.setScalar(allFour ? (1.02 + 0.18 * Math.sin(t * 4.0)) : (0.82 + 0.28 * Math.sin(t * (3.2 + k * 1.1) + k)));
      }
    });

    const lines = [
      '“Hold on—you’re still aboard too? Look, they swore to me at the gate this shuttle connected through Santa Fe. Do the rings of Saturn look like Canyon Road to you?! I packed desert boots and a light jacket for New Mexico, and everybody else stampeded off to some ‘Miami Gaiasphere’!”',
      '“Honestly, I almost caught the last pod, except right when the evacuation klaxon went off my spatial Prisoner’s Dilemma lattice evolved cooperative border tribes at generation 4,200. You can’t pull the plug on an emergent phase transition just to catch a bus to Miami!”',
      '“See, the whole beauty of agent-based models—what Scott Page and I kept arguing from Porter 208 to Santa Fe—is you don’t pretend people are Olympian differential equations. Give a hundred bounded little finite-state agents two thumb-rules and a neighborhood, let them bump into each other, and boom: markets, norms, ecosystems.”',
      '“Take the El Farol Bar in Santa Fe—great music Thursday nights unless more than sixty people show up. If everyone uses the same ‘rational’ forecast, either nobody goes or all hundred cram the door! Give agents a messy pocketful of heuristics instead, and attendance self-organizes right around sixty.”',
      '“You know who saw all of this fifty years before the rest of us? Herb Simon, right upstairs in Baker 339. Herb would walk down this sloped corridor—never took the lift—poke his head into 208D, squint at my screen, and say: ‘John, your agents are still working too hard. Give them less memory and let the environment do half the thinking!’”',
      '“My favorite Herb Simon story: someone once asked him why he hadn’t read a daily newspaper in twenty years. Herb tapped his chalk and said if anything genuinely important happened in the world, somebody in the Baker Hall hallway would tell him before lunch—everything else was just high-frequency noise! Though… that may explain how we missed the evacuation.”',
      '“Herb loved that parable of an ant zig-zagging across a windswept beach: the complexity of its path isn’t locked inside the ant—it’s the geometry of the sand grains it’s navigating. Walk around Baker–Porter right now! Ten thousand years from Earth and you can still reconstruct Carnegie Mellon’s whole social mind from the chalkboards and coffee mugs.”',
      '“Anyway, if you get all four harmonic relays humming and flag down a passing skiff, ask if anybody’s heading toward Santa Fe—or at least an asteroid with decent green chile and a clean whiteboard. Meanwhile, watch what happens when I cut the agent interaction radius in half…”',
    ];

    const millerWorkingPaper = {
      id: 'miller_208d_coupled_automata_working_paper',
      from: 'John H. Miller · Room 208D (Social & Decision Sciences / Santa Fe Institute)',
      to: 'SFI / Carnegie Mellon Working Paper Draft #11,984-04 (Yellow Legal Pad)',
      date: 'Orbit 41,208 · 03:58 Station Time (Written Over Cold Santa Fe Coffee)',
      subject: 'EMERGENT EVACUATION PANIC IN COUPLED MASONRY AUTOMATA',
      salutation: 'Abstract Penciled Across Sheets 1–2 of Canary Legal Pad:',
      body: [
        '1. A TWO-STATE BEHAVIORAL MODEL (WRITTEN 03:58 IN PORTER 208D): Why did I dissent 4–1 in 319H and wave off Tug #3? Because at 03:34 I patched our corridor pickup into my bench counter and noticed the timing fits a coupled two-state Moore machine (cf. Miller 1996, JEBO). Whether our L4 counter-anchor is an automated relay or a purely passive mechanical mirror—I haven’t walked down to the sub-basement vaults to check its 1912 drawings—its observable transition rule is Tit-for-Tat: when Baker–Porter drives all four departmental forks (State C: 2 · 3 · 5 · 7 · 11), L4 returns 13 (State L).',
        '2. BOUNDED RATIONALITY & THE 03:49 STAMPEDE: When Pen 3 (A4) dropped flat at 03:30 (followed by Pen 4 D5 at 03:31), our outbound 11-carrier cut off immediately at 03:30 (State D), L4’s 13-return went silent (State Q) in that same minute, and our own unloaded 1420.405 MHz spine reference began ringing unquenched through the masonry. Under a ten-minute tug-severance deadline, four specialized departments aggregated private uncertainty into a textbook El Farol coordination failure—reading simultaneous 13-silence and local 1420 MHz hum as an external L4 lock-on or tether break!',
        '3. FALSIFIABLE INTERVENTION: My sketch on the pad could be wrong! Here is how to test it physically: return Agent A to State C by striking all four departmental tuning-fork relays (D4 · F#4 · A4 · D5). If L4 is ruptured or independent, nothing we do locally will bring 13 back (or toggle it when one fork is damped). If my coupled conjecture holds, restoring 4/4 forks will quench our 1420.405 MHz hash and lock Pen 6 straight back onto 13.',
      ],
      signoff: '— JOHN H. MILLER, PORTER 208D (STILL WAITING FOR THE SANTA FE CONNECTING SHUTTLE) —',
      postscript: 'Permanently logged in your personal investigation record.',
      sourceTitle: 'Handwritten on the canary-yellow legal pad on John H. Miller’s workbench (Floor 2 · Room 208D).',
    };

    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const millerWorldX = x + (-0.22) * cosY + (-0.08) * sinY;
    const millerWorldZ = z - (-0.22) * sinY + (-0.08) * cosY;
    const padWorldX = x + padLocalX * cosY + padLocalZ * sinY;
    const padWorldZ = z - padLocalX * sinY + padLocalZ * cosY;

    let coopTurnIdx = 0;
    const buildFallbackGradApp = (game) => {
      const dyn = game?._buildDynamicStationDoc?.('miller_portico_grad_application');
      if (dyn) return dyn;
      const choice = game?.millerResidencyChoice || 'unsigned';
      const refLine =
        choice === 'recommend'
          ? 'REFEREE ENDORSEMENT (SIGNED BY RESIDENT FELLOW, BH 161D): “Recommended without reservation for first-year doctoral admission. (Applicant asked Sub-Portico A60G to return one legal pad for Monday’s seminar.)”'
          : choice === 'self_first_term'
            ? 'REFEREE ENDORSEMENT (NOTE BY RESIDENT FELLOW, BH 161D): “Application held in reserve — current BH 161D fellow elects to take the autumn residency semester personally so Prof. Miller can catch Skiff #7.”'
            : 'REFEREE ENDORSEMENT (RESIDENT GRADUATE FELLOW, BH 161D): [Unsigned — decide with Prof. Miller in Porter 208D].';
      return {
        id: 'miller_portico_grad_application',
        from: 'Applicant: J. H. Miller · Porter Hall 208D',
        to: 'Dietrich College Graduate Admissions & University Registrar (Form 140-G)',
        date: 'Orbit 41,208 · Typed 03:56 Station Time',
        subject: 'FORM 140-G — Application for First-Year Graduate Admission',
        salutation: 'Canary Admissions Blank Pulled Free of Telegraph Platen:',
        body: [
          'APPLICANT — J. H. Miller, Porter Hall 208D.  DEGREE SOUGHT — First-Year Doctoral Residency (Course 88-899).',
          'QUESTION 4 — Please account for the interval since your last degree:  “Tenure.”',
          'APPLICANT STATEMENT: “Registrar Form 140-R protects the Hamerschlag cupola from administrative write-off only while a matriculated graduate student remains physically resident. Packet Skiff #7 has two berths; if I enroll, our BH 161D fellow is free to go home.”',
          refLine,
        ],
        signoff: '— J. H. MILLER, APPLICANT (PORTER 208D) —',
        postscript: 'Saved in your Evidence Notebook [J].',
        sourceTitle: 'Form 140-G Graduate Admissions Application (J. H. Miller · Porter 208D).',
      };
    };

    const setResidencyDecision = (sound, game, choice) => {
      screwdriverDown = true;
      heldScrewdriver.visible = false;
      benchScrewdriver.visible = true;
      talkTimer = 6.5;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      game?.recordDiscovery?.('miller_grad_application_seen');
      game?.recordDiscovery?.('miller_208d_grad_app_discussed');
      if (typeof game?.setMillerResidencyChoice === 'function') {
        game.setMillerResidencyChoice(choice);
      } else if (game) {
        game.millerResidencyChoice = choice;
      }
      if (choice === 'recommend') {
        return 'SIGNED REFERENCE ON FORM 140-G — Miller leaves his screwdriver resting on the oak bench and smiles beneath the orange brim: “A signed peer reference! Let’s see what the Registrar makes of ‘Interval since last degree: Tenure.’ I’ll send a tag down to A60G asking Delgado’s skiff crew to send back one canary pad—classes begin Monday.”';
      }
      if (choice === 'self_first_term') {
        return 'OFFERED TO TAKE FIRST SEMESTER YOURSELF — Miller blinks behind his wire frames, resting a thumb on the canary corner: “You’d stay on the autumn matriculation roll yourself so my 14.2 kilos of pads actually make it to Canyon Road? Hold onto Form 140-G anyway—if you change your mind before Skiff #7 docks, say the word.”';
      }
      return 'LEFT FORM 140-G UNSIGNED FOR NOW — Miller nods calmly beside his resting screwdriver: “Fair enough—no sense rushing graduate admissions while Saturn’s rings are right outside the window. The folder’s right here whenever you want to revisit it.”';
    };

    const askMillerAboutApplication = (sound, game) => {
      screwdriverDown = true;
      heldScrewdriver.visible = false;
      benchScrewdriver.visible = true;
      talkTimer = 6.5;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      const hasCosmo = Boolean(game?.hasDiscovery?.('cosmotheoros_miller_slip_seen'));
      const hasApp = Boolean(game?.hasDiscovery?.('miller_grad_application_seen'));
      game?.recordDiscovery?.('miller_grad_application_seen');
      game?.recordDiscovery?.('miller_208d_grad_app_discussed');
      const appDoc = buildFallbackGradApp(game);
      if (game?.savedDocs) {
        game.savedDocs.set(appDoc.id, appDoc);
        if (game.savedDocs.has('cosmotheoros_hunt_reserve_slip')) {
          game.savedDocs.set('cosmotheoros_hunt_reserve_slip', buildCosmotheorosReserveDoc(game));
        }
        game._saveInvestigationState?.();
      }
      if (hasCosmo) {
        return 'Miller sets his screwdriver flat on the oak bench and rests his thumb on a canary form: “Huygens wondered whether other worlds had inhabitants. I’m trying to make sure this one keeps one—I filled out Form 140-G thinking if I enrolled as a graduate student, you could leave on Skiff #7. I was rather hoping you’d write me a reference.”';
      }
      if (hasApp) {
        return 'Miller sets his screwdriver flat on the oak bench, lifts his chin so the orange cap brim clears his eyes, and rests a thumb on the canary corner: “Ah—you pulled Form 140-G out of the Portico platen? ‘Interval since last degree: Tenure.’ I thought if I enrolled, Form 140-R stays satisfied and you could leave. I was rather hoping you’d write me a reference.”';
      }
      return 'Miller sets his screwdriver flat on the oak bench, slides a canary Form 140-G forward under his thumb, and lifts his chin beneath his orange cap brim: “Form 140-R keeps the Hamerschlag cupola on the active roll only while a graduate student stays resident. I thought if I enrolled, you could leave on Skiff #7. I was rather hoping you’d write me a reference.”';
    };

    interactables.push({
      x: millerWorldX,
      y: y + 1.32,
      z: millerWorldZ,
      radius: 2.65,
      inspectObj: g,
      label: 'Talk to John Miller',
      customInspect: {
        fyOffset: 1.24,
        pitch: -0.07,
        dist: 1.28,
        kicker: 'JOHN MILLER · ROOM 208D (SOCIAL & DECISION SCIENCES / SFI)',
        title: 'John Miller & Adaptive Agent Lattice',
        operateLabel: 'Keep Talking [Space]',
      },
      minigame: {
        id: 'miller_208d_residency',
        getControls: (game) => {
          const choice = game?.millerResidencyChoice || 'unsigned';
          const askedAloud = Boolean(game?.hasDiscovery?.('miller_208d_grad_app_discussed'));
          const foundElsewhere = Boolean(
            game?.hasDiscovery?.('miller_grad_application_seen') ||
              game?.hasDiscovery?.('cosmotheoros_miller_slip_seen')
          );
          if (askedAloud) {
            screwdriverDown = true;
            heldScrewdriver.visible = false;
            benchScrewdriver.visible = true;
          }
          if (!askedAloud) {
            return {
              status: foundElsewhere
                ? 'BENCH CONVERSATION · BRING UP FORM 140-G / RESERVE SLIP'
                : 'BENCH CONVERSATION · ASK WHY MILLER STAYED ABOARD',
              buttons: [
                {
                  key: '1',
                  primary: true,
                  label: foundElsewhere
                    ? 'Ask About Form 140-G / Reserve Slip'
                    : 'Ask About Staying / Form 140-G',
                  onClick: (s, gm) => askMillerAboutApplication(s, gm),
                },
              ],
            };
          }
          const status =
            choice === 'recommend'
              ? 'FORM 140-G: RECOMMENDED BY 161D FELLOW · 1 PAD RETURNING FROM A60G'
              : choice === 'self_first_term'
                ? 'FORM 140-G: HELD IN RESERVE · 161D FELLOW TAKING AUTUMN TERM'
                : 'FORM 140-G ON BENCH (“Interval since last degree: Tenure.”) · UNSIGNED';
          return {
            status,
            buttons: [
              {
                key: '1',
                label: 'Read Form 140-G Application',
                onClick: (s, gm) => {
                  screwdriverDown = true;
                  heldScrewdriver.visible = false;
                  benchScrewdriver.visible = true;
                  s?.playPageTurn?.() || s?.playClockTick?.();
                  const appDoc = buildFallbackGradApp(gm);
                  gm?.openLetterModal?.(appDoc);
                  return 'Miller keeps his thumb lightly on the corner of Form 140-G while you read his graduate admissions blank.';
                },
              },
              {
                key: '2',
                primary: choice === 'recommend',
                label: choice === 'recommend' ? '✓ Recommended Miller' : 'Recommend Miller (Sign Reference)',
                onClick: (s, gm) => setResidencyDecision(s, gm, 'recommend'),
              },
              {
                key: '3',
                primary: choice === 'self_first_term',
                label: choice === 'self_first_term' ? '✓ Taking First Term Yourself' : 'Offer to Take First Semester',
                onClick: (s, gm) => setResidencyDecision(s, gm, 'self_first_term'),
              },
              {
                key: '4',
                label: choice === 'unsigned' ? '✓ Application Unsigned' : 'Leave Application Unsigned',
                onClick: (s, gm) => setResidencyDecision(s, gm, 'unsigned'),
              },
            ],
          };
        },
      },
      action: (sound, game) => {
        const activeSet = game?.activeRelays || setpieces?.activeRelayIds;
        const allFour = RELAY_IDS.every((id) => Boolean(activeSet?.has?.(id)));
        talkTimer = 6.5;
        sound.playClockTick();

        const hasCosmo = Boolean(game?.hasDiscovery?.('cosmotheoros_miller_slip_seen'));
        const hasApp = Boolean(game?.hasDiscovery?.('miller_grad_application_seen'));
        const alreadyDiscussed = Boolean(game?.hasDiscovery?.('miller_208d_grad_app_discussed'));
        if ((hasCosmo || hasApp) && !alreadyDiscussed) {
          return askMillerAboutApplication(sound, game);
        }
        if (screwdriverDown || alreadyDiscussed) {
          screwdriverDown = true;
          heldScrewdriver.visible = false;
          benchScrewdriver.visible = true;
        }

        if (allFour) {
          const fresh = Boolean(game?.recordDiscovery?.('miller_208d_coop_verified'));
          latticeScreen.material = coopLockScreenMat;
          const coopLines = [
            `“Hold everything—hear that D-major chord humming through the oak floorboards?!${fresh ? ' [Discovery Logged]' : ''} You actually put all four departmental forks back in phase! Look at my CRT: the second Agent A started singing 2-3-5-7-11 again, the 1420 MHz search noise dropped to zero and our partner at L4 snapped straight back into cooperative State L—returning thirteen clean pulses every cycle. An entire planetary evacuation over a two-state Moore machine waiting for one cooperative move!”`,
          ];
          if (game?.hasDiscovery?.('brashear_434_l4_silhouette')) {
            coopLines.push('“And you spotted our ‘alien aggressor’ in the Brashear projection glass upstairs in 434, didn’t you? Hornbostel’s old 1912 Hamerschlag machinery cupola parked at L4 like a patient sheepdog! Herb Simon would have laughed for a week: complex behavior on the outside, two-state brick-and-brass rule on the inside.”');
          }
          if (game?.hasDiscovery?.('b48_hornbostel_blueprint')) {
            coopLines.push('“Scaife’s 1914 blueprint down in B48 clinches it too—this whole 2.65-degree Baker Hall corridor slope is literally the optical bench aiming our cooperative move out through the Grad Lounge glass!”');
          }
          if (game?.hasDiscovery?.('registrar_140f_charter_slip')) {
            coopLines.push('“Plus I heard the Lamson pneumatic clock chime downstairs in 140F! As long as you and I remain on the Registrar’s active campus roll, neither building gets written off as scrap. That’s what I call a self-enforcing institutional equilibrium.”');
          }
          if (game?.hasDiscovery?.('b6_hyperfine_lag_plate')) {
            coopLines.push('“And Simpson’s hyperfine chronometer log down in Porter B6 solves how you missed Tug #3! Nineteen minutes of Bragg group delay holding the 161D window alcove behind hull time—so when Hornbostel checked the doorglass at 03:46, he was looking straight at 03:27 while you were over at the samovar pouring tea!”');
          }
          if (game?.hasDiscovery?.('a27b_polishing_docket')) {
            coopLines.push('“You even spotted Mestrovic’s abandoned jeweler’s-rouge trolley beside the A4 fork down on Level A?! Routine quarterly tine polishing at 03:30—two apprentices buffing tarnish off bronze forks so the chord wouldn’t drift two hundredths of a hertz, and twenty minutes later the whole campus evacuates to Miami!”');
          }
          if (game?.hasDiscovery?.('chronograph_319_hypothesis_tested')) {
            coopLines.push('“Wait—you even pulled the spring-return D5 gate clamp on the Leeds & Northrup recorder in Suite 319 to test my conjecture causally?! Watching Pens 5 and 6 drop together when one local fork is damped—and snap right back to thirteen on release—falsifies an independent L4 transmitter on the spot!”');
          } else if (game?.hasDiscovery?.('chronograph_319_p13_locked')) {
            coopLines.push('“And you watched Pen 6 on the Leeds & Northrup chronograph upstairs in Suite 319 ink thirteen live below the 03:49 tear bar, didn’t you?! Zero-point-zero millimeter drift! Pull its D5 test-clamp lever if you want to test the 4-of-4 gate directly.”');
          }
          if (game?.hasDiscovery?.('quorum_319h_ballot_plate')) {
            coopLines.push('“Seeing that 4–1 ballot sheet we left on the 319H seminar table right under Condorcet’s 1785 slate still cracks me up. Four brilliant colleagues, zero independent signals—every one of them conditioned on Pen 6 going quiet under an 04:00 tug clock! At least they passed my 5–0 rider to leave Discovery Pod 4 fuelled in Shaft 380.”');
          }
          if (game?.hasDiscovery?.('c2_sympathetic_jar_verified') || game?.hasDiscovery?.('c2_cupola_blueprint_observed')) {
            coopLines.push('“And that evacuated bell-jar demonstrator down in Tunnel Office C2 is the ultimate Herb Simon punchline! Nobody’s even sitting inside the Hamerschlag cupola at L4—no crew, no boiler, no transmitter, just a passive 1912 bronze Helmholtz mirror ringing back thirteen whenever we feed it eleven!”');
          }
          if (game?.hasDiscovery?.('w3vc_446g_skiff_ack_logged')) {
            coopLines.push('“Hold on—Lindqvist and Vance on Tug #3 copied your 4/4 all-clear up in 446G and flagged down the New Santa Fe ring-mail skiff?! Keep your voice down or everybody cramped onto that Miami Gaiasphere barge is going to demand a connecting ticket!”');
          }
          if (game?.hasDiscovery?.('bh254_sato_slip_read')) {
            coopLines.push('“And Sato’s oak library step-stool up in BH 254 seals his upper-archive run! Two hundredths of a hertz of winter tarnish at 03:31, he unbuckles Clamp #4 at 03:41 when the klaxon sounds, bolts down East Stair E-2 past your warm frosted transom in 161D, and arms the East Portico beacon on his sprint to Tug #3.”');
          } else if (game?.hasDiscovery?.('bh254_sato_clamp_stool')) {
            coopLines.push('“You spotted an unbuckled rubber service clamp and stroboscope card sitting on the step-stool beside Relay D5 up in BH 254?! Check the carbon slip clipped to that stairwell pass on the lower tread—whoever left it there was servicing the upper fork right before the alarm!”');
          }
          if (game?.hasDiscovery?.('foyer_176_skiff_beacon_lit')) {
            coopLines.push('“Wait—the Fresnel harbor lantern inside the East Portico glass in Foyer 176 is burning steady green on Azimuth 088° for Packet Skiff #7, with two berths logged for 161D and 208D?! He glances down at his desert boots for a quiet second: my legal pads are already strapped on the A60G scale downstairs… we just have to decide who’s actually boarding.”');
          }
          if (game?.hasDiscovery?.('bh145c_causal_cutout_observed')) {
            coopLines.push('“And checking the 2.0 g gravity-pendulum sustain cutout beside D4 in Philosophy 145C ties off why Floor 1 went quiet after 04:00! D4 kept singing right through our 03:49 vote—then the 2.4 g collar detonation tripped its breaker so the bronze tines rang down safely under Glymour’s causal-screening chalkboard.”');
          }
          if (game?.hasDiscovery?.('ph132_bayes_odds_observed')) {
            coopLines.push('“And Chakraborty’s DeGroot–Kadane log-odds scale over in Statistics 132 puts honest numbers on it—starting from the 03:39 corridor panic prior and updating strictly on verified physical evidence plus F#4’s 39-second ring-down!”');
          }
          if (game?.hasDiscovery?.('b50_severance_locker_observed')) {
            coopLines.push('“Ha! You inspected Scaife’s twin-key firing locker down in B50 right over Tunnel C4? Notice the fourth bus in B50 is solid un-squibbed brass—the 04:00:02 bolts only ever cut Miami Tugs #1–3 loose for their Hohmann window, leaving Baker–Porter’s L5 chord intact!”');
          }
          if (game?.hasDiscovery?.('shaft380_pod4_unlatch_observed')) {
            coopLines.push('“And seeing both red crane pins pulled on the Shaft 380 umbilical pedestal proves Hornbostel honored our unanimous 5–0 rider—Discovery Pod 4 sits fuelled at 2,400 PSI whenever you feel like taking a spacewalk around the masonry!”');
          }
          if (game?.hasDiscovery?.('b33_subrotunda_riser_observed')) {
            const a4Cause = game?.hasDiscovery?.('a27b_polishing_docket')
              ? 'Mestrovic’s 03:30 A4 clamp'
              : game?.hasDiscovery?.('quorum_319h_ballot_plate')
                ? 'losing Trunk A4 at 03:30'
                : 'losing any single upstream fork';
            coopLines.push(`“You traced all four tuning-fork conduits down into Milnes’s Sub-Rotunda Riser 219-0 in Basement B33?! That 4-of-4 coincidence gate is the exact mechanical reason ${a4Cause} blanked outbound eleven and silenced L4’s thirteen return.”`);
          }
          if (game?.hasDiscovery?.('bh360a_muster_board_observed')) {
            coopLines.push('“And Hornbostel’s 141-of-142 Holtzer-Cabot muster board up in the Dietrich Dean’s Suite 360A explains the red grease-pencil directive on your entry stand: Tug #3’s gangway tally came up one short, so Hornbostel sprinted back to 161D at 03:46, saw an empty bay sofa through the delayed doorway, and reached one arm inside the latch to slip the spare sheet beside your steaming cup!”');
          }
          if (game?.hasDiscovery?.('bh259_whipple_periscope_observed')) {
            coopLines.push('“And Whipple’s ballistic periscope up in Lunette 259 directly over 161D shows the electrostatic ring-dust curtain has Azimuth 088° swept clean of E-ring grains for Packet Skiff #7’s approach!”');
          }
          if (game?.hasDiscovery?.('a60g_mail_scale_observed')) {
            coopLines.push('“Haha—you spotted my 14.2-kilogram bundle of canary legal pads sitting on Delgado’s Toledo baggage scale down in Sub-Portico A60G?! I sent those down the service lift at 03:52 sharp marked HOLD FOR SANTA FE SKIFF so nobody tossed them onto the Miami barge!”');
          }
          const allPool = [...coopLines, ...lines];
          const chosen = allPool[coopTurnIdx % allPool.length];
          coopTurnIdx++;
          return chosen;
        }

        const prePool = game?.hasDiscovery?.('quorum_319h_ballot_plate')
          ? [
              '“Oh, you found the 03:49 ballot sheet upstairs in 319H? Four to one right under Condorcet’s 1785 jury slate! Look at the torn strip-chart pinned beside it—Pens 3 and 4 dropped dead flat right on the :30 and :31 minute marks, and the drum next door in Suite 319 is still turning. Get all four forks singing and see what Crimson Pen 6 inks!”',
              ...lines,
            ]
          : lines;
        const line = prePool[turnIdx % prePool.length];
        turnIdx++;
        latticeScreen.material = this.abmLatticeMats[turnIdx % this.abmLatticeMats.length];
        return line;
      },
    });

    interactables.push({
      x: padWorldX,
      y: y + 0.84,
      z: padWorldZ,
      radius: 2.15,
      isMiller208DPad: true,
      inspectObj: padGroup,
      label: 'Inspect John Miller’s Finite-State Legal Pad (208D)',
      customInspect: {
        kicker: 'COUPLED AUTOMATA SKETCH · ROOM 208D',
        title: 'John Miller’s Canary Legal Pad (Two-Automaton Handshake)',
        fyOffset: 0.84,
        pitch: -0.48,
        dist: 0.66,
        operateLabel: 'Read Working Paper Draft [Space]',
      },
      action: (sound, game) => {
        const fresh = Boolean(game?.recordDiscovery?.('miller_208d_automaton_pad'));
        const alreadyZoomed = Boolean(game?.inspectState?.active);
        if (game?.inspectState && !alreadyZoomed) {
          sound?.playClockTick?.();
          return `OBSERVED ON CANARY LEGAL PAD (ROOM 208D)${fresh ? ' [Discovery Logged]' : ''} — Beside a terracotta coffee-mug ring, black marker circles sketch a testable 2-state Moore-automaton conjecture: “AGENT A: BAKER-PORTER” (State C: 4/4 forks -> 2·3·5·7·11; State D: <4 forks -> unloaded 1420 MHz spine hum) coupled to “AGENT B: L4 REFLECTOR” (State L -> 13-reply; State P -> silent / nil). Below a 03:30 -> 03:49 trace, red ink asks: “CONJECTURE: COUPLED TIT-FOR-TAT MIRROR? TEST: DRIVE A -> STATE C (4/4 FORKS), WATCH B!” Press [Space] to read Miller’s working paper draft.`;
        }
        sound?.playPageTurn?.() || sound?.playClockTick?.();
        game?.openLetterModal?.(millerWorkingPaper);
        return `JOHN MILLER LEGAL PAD (ROOM 208D)${fresh ? ' [Discovery Logged]' : ''} — Opened SFI / CMU Working Paper Draft #11,984-04.`;
      },
    });
    group.add(g);
  }

  // =========================================================================
  // 24. ROOM 222D: GIANT WATER-POWERED HYDRAULIC COMPUTER (MONIAC-IX)
  // =========================================================================
  buildGiantWaterComputer222D(x, y, z, yaw, group, animators, interactables) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = yaw;

    // Custom borosilicate glass, illuminated fluid dyes, and chart materials
    const boroGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#bfefff',
      transparent: true,
      opacity: 0.28,
      roughness: 0.06,
      metalness: 0.08,
      depthWrite: false,
    });
    const sumpWaterMat = new THREE.MeshStandardMaterial({
      color: '#1b9eb8',
      emissive: '#0c5268',
      emissiveIntensity: 0.62,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.86,
    });
    const spillWaterMat = new THREE.MeshStandardMaterial({
      color: '#6cf0ff',
      emissive: '#1e8ca8',
      emissiveIntensity: 0.72,
      roughness: 0.12,
      transparent: true,
      opacity: 0.76,
    });
    const bubbleMat = new THREE.MeshBasicMaterial({
      color: '#dcffff',
      transparent: true,
      opacity: 0.78,
    });
    const valveRedMat = new THREE.MeshStandardMaterial({
      color: '#b82924',
      roughness: 0.36,
      metalness: 0.42,
    });
    const scalePlateMat = new THREE.MeshStandardMaterial({
      color: '#f2ead6',
      roughness: 0.42,
      metalness: 0.05,
    });
    const chartDrumMat = new THREE.MeshStandardMaterial({
      map: makeHydraulicChartTexture(),
      roughness: 0.72,
      metalness: 0.04,
    });
    const builderPlaqueMat = new THREE.MeshStandardMaterial({
      map: makeHydraulicPlaqueTexture(
        'MONIAC-IX HYDRAULIC COMPUTER',
        'FLUIDIC DIFFERENTIAL & MACROECONOMIC INTEGRATOR · ROOM 222D'
      ),
      roughness: 0.42,
      metalness: 0.35,
    });

    // -----------------------------------------------------------------------
    // 1. Cast-Iron & Riveted Brass Sump Basin (2.68m W x 0.44m H x 1.02m D)
    // -----------------------------------------------------------------------
    const sumpOuter = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.34, 1.02), this.mats.darkIron);
    sumpOuter.position.set(0, 0.17, 0);
    g.add(sumpOuter);

    // Four flared brass corner curb walls forming a real open-top water basin
    const rimFront = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.14, 0.08), this.mats.brass);
    rimFront.position.set(0, 0.39, 0.48);
    g.add(rimFront);
    const rimBack = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.14, 0.08), this.mats.brass);
    rimBack.position.set(0, 0.39, -0.48);
    g.add(rimBack);
    for (const sx of [-1.32, 1.32]) {
      const rimSide = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.90), this.mats.brass);
      rimSide.position.set(sx, 0.39, 0);
      g.add(rimSide);
    }

    // Shimmering illuminated water pool inside the sump basin
    const sumpSurface = new THREE.Mesh(new THREE.PlaneGeometry(2.54, 0.88), sumpWaterMat);
    sumpSurface.rotation.x = -Math.PI * 0.5;
    sumpSurface.position.set(0, 0.38, 0);
    g.add(sumpSurface);

    // Front engraved builder's nameplate & brass drain petcocks
    const mainPlaque = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.21), builderPlaqueMat);
    mainPlaque.position.set(0, 0.21, 0.515);
    g.add(mainPlaque);
    for (const px of [-0.92, 0.92]) {
      const petcock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.09, 8), this.mats.copper);
      petcock.rotation.x = Math.PI * 0.5;
      petcock.position.set(px, 0.18, 0.54);
      g.add(petcock);
    }

    // -----------------------------------------------------------------------
    // 2. Left-Flank Centrifugal Circulation Pump & Full-Height Copper Riser
    // -----------------------------------------------------------------------
    const pumpVolute = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 20), this.mats.darkIron);
    pumpVolute.rotation.x = Math.PI * 0.5;
    pumpVolute.position.set(-1.14, 0.66, 0.18);
    g.add(pumpVolute);

    const pumpRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.018, 8, 20), this.mats.brass);
    pumpRing.position.set(-1.14, 0.66, 0.265);
    g.add(pumpRing);

    // Spinning brass 6-vane impeller visible behind a borosilicate sight-port!
    const impellerPivot = new THREE.Group();
    impellerPivot.position.set(-1.14, 0.66, 0.255);
    g.add(impellerPivot);
    const impHub = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.03, 12), this.mats.brass);
    impHub.rotation.x = Math.PI * 0.5;
    impellerPivot.add(impHub);
    for (let v = 0; v < 6; v++) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.016), this.mats.copper);
      const va = (v / 6) * Math.PI * 2;
      vane.position.set(Math.cos(va) * 0.068, Math.sin(va) * 0.068, 0);
      vane.rotation.z = va + 0.38;
      impellerPivot.add(vane);
    }
    const pumpGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 18), boroGlassMat);
    pumpGlass.rotation.x = Math.PI * 0.5;
    pumpGlass.position.set(-1.14, 0.66, 0.272);
    g.add(pumpGlass);

    // Main vertical 1.5-inch copper return standpipe rising into the overhead tank
    const mainRiser = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 3.05, 14), this.mats.copper);
    mainRiser.position.set(-1.26, 2.02, -0.26);
    g.add(mainRiser);
    for (const fy of [0.95, 1.75, 2.55, 3.30]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 14), this.mats.brass);
      flange.position.set(-1.26, fy, -0.26);
      g.add(flange);
    }

    // -----------------------------------------------------------------------
    // 3. Towering Floor-to-Ceiling Structural Iron & Brass Gantry (0.44..4.14m)
    // -----------------------------------------------------------------------
    for (const gx of [-1.28, -0.44, 0.44, 1.28]) {
      for (const gz of [-0.36, 0.34]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.055, 3.72, 0.055), this.mats.darkIron);
        col.position.set(gx, 2.28, gz);
        g.add(col);
      }
      // Ceiling anchor collar at y = 4.14m
      const ceilFlange = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.84), this.mats.brass);
      ceilFlange.position.set(gx, 4.14, -0.01);
      g.add(ceilFlange);
    }

    // Horizontal riveted brass crossbeams & operator deck shelf
    for (const by of [0.92, 2.08, 3.20]) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.065, 0.08), this.mats.brass);
      beam.position.set(0, by, -0.36);
      g.add(beam);
      const frontTie = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.048, 0.05), this.mats.darkIron);
      frontTie.position.set(0, by, 0.34);
      g.add(frontTie);
    }
    const operatorDeck = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.045, 0.82), this.mats.mahogany);
    operatorDeck.position.set(0, 0.90, 0.02);
    g.add(operatorDeck);

    // -----------------------------------------------------------------------
    // 4. Overhead Copper & Brass Pressure Header Tank (y = 3.34..4.06m)
    // -----------------------------------------------------------------------
    const headerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 2.42, 24), this.mats.copper);
    headerDrum.rotation.z = Math.PI * 0.5;
    headerDrum.position.set(0, 3.56, -0.04);
    g.add(headerDrum);

    for (const endX of [-1.21, 1.21]) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), this.mats.brass);
      cap.scale.set(0.45, 1, 1);
      cap.position.set(endX, 3.56, -0.04);
      g.add(cap);
    }
    for (const bandX of [-0.92, -0.32, 0.32, 0.92]) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.244, 0.014, 8, 24), this.mats.brass);
      band.rotation.y = Math.PI * 0.5;
      band.position.set(bandX, 3.56, -0.04);
      g.add(band);
    }
    // Central air-cushion regulator dome atop header drum
    const domeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 16), this.mats.brass);
    domeBody.position.set(0, 3.88, -0.04);
    g.add(domeBody);
    const domeCap = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), this.mats.copper);
    domeCap.position.set(0, 3.99, -0.04);
    g.add(domeCap);

    // Three front-facing pressure dial gauges with animated needles on the header tank
    const gaugeNeedles = [];
    for (const gx of [-0.62, 0.0, 0.62]) {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 18), this.mats.brass);
      bezel.rotation.x = Math.PI * 0.5;
      bezel.position.set(gx, 3.56, 0.21);
      g.add(bezel);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.082, 18), this.mats.gaugeFace);
      face.position.set(gx, 3.56, 0.232);
      g.add(face);
      const needlePivot = new THREE.Group();
      needlePivot.position.set(gx, 3.56, 0.236);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.068, 0.004), valveRedMat);
      needle.position.y = 0.024;
      needlePivot.add(needle);
      g.add(needlePivot);
      gaugeNeedles.push(needlePivot);
    }

    // -----------------------------------------------------------------------
    // 5. Six Towering Illuminated Glass Water-Column Integrators (y = 0.94..3.14m)
    // -----------------------------------------------------------------------
    const colSpecs = [
      { x: -1.00, color: '#24bdf2', emissive: '#0b5678', name: 'TREASURY', base: 0.66, freq: 0.72, phase: 0.0 },
      { x: -0.64, color: '#2ce0b2', emissive: '#0c6850', name: 'CONSUMPTION', base: 0.54, freq: 0.95, phase: 1.1 },
      { x: -0.28, color: '#f2b63d', emissive: '#7a520e', name: 'SAVINGS', base: 0.72, freq: 0.61, phase: 2.3 },
      { x: 0.08,  color: '#3ad46e', emissive: '#10622c', name: 'INVESTMENT', base: 0.48, freq: 1.08, phase: 3.4 },
      { x: 0.44,  color: '#3498e8', emissive: '#104478', name: 'IMPORT WEIR', base: 0.41, freq: 0.83, phase: 4.5 },
      { x: 0.80,  color: '#e6556b', emissive: '#781828', name: 'EQUILIBRIUM', base: 0.60, freq: 0.77, phase: 5.2 },
    ];

    const TUBE_H = 2.08;
    const TUBE_BASE_Y = 0.98;
    const waterColumns = [];
    const bubbles = [];

    colSpecs.forEach((cs, idx) => {
      // Calibrated ivory metering scale behind column + horizontal tick bars
      const scaleBack = new THREE.Mesh(new THREE.BoxGeometry(0.19, TUBE_H + 0.06, 0.018), scalePlateMat);
      scaleBack.position.set(cs.x, TUBE_BASE_Y + TUBE_H * 0.5, -0.18);
      g.add(scaleBack);
      for (let tk = 1; tk <= 9; tk++) {
        const tick = new THREE.Mesh(
          new THREE.BoxGeometry(tk % 5 === 0 ? 0.16 : 0.09, 0.008, 0.006),
          this.mats.darkIron
        );
        tick.position.set(cs.x, TUBE_BASE_Y + (tk / 10) * TUBE_H, -0.168);
        g.add(tick);
      }

      // Top & bottom turned brass packing glands + downcomer feed pipe from header tank
      const botGland = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.104, 0.065, 18), this.mats.brass);
      botGland.position.set(cs.x, TUBE_BASE_Y - 0.02, -0.02);
      g.add(botGland);
      const topGland = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.065, 18), this.mats.brass);
      topGland.position.set(cs.x, TUBE_BASE_Y + TUBE_H + 0.02, -0.02);
      g.add(topGland);
      const feedPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 10), this.mats.copper);
      feedPipe.position.set(cs.x, 3.24, -0.02);
      g.add(feedPipe);

      // Outer borosilicate glass standpipe cylinder
      const glassCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.080, 0.080, TUBE_H, 20, 1, true), boroGlassMat);
      glassCyl.position.set(cs.x, TUBE_BASE_Y + TUBE_H * 0.5, -0.02);
      g.add(glassCyl);

      // Inner animated dyed-water column (unit height 1.0, scaled along Y from TUBE_BASE_Y!)
      const fluidMat = new THREE.MeshStandardMaterial({
        color: cs.color,
        emissive: cs.emissive,
        emissiveIntensity: 0.68,
        roughness: 0.16,
        metalness: 0.08,
        transparent: true,
        opacity: 0.86,
      });
      const fluidGeo = new THREE.CylinderGeometry(0.067, 0.067, 1.0, 18);
      fluidGeo.translate(0, 0.5, 0); // pivot at bottom of water column!
      const fluidMesh = new THREE.Mesh(fluidGeo, fluidMat);
      fluidMesh.position.set(cs.x, TUBE_BASE_Y, -0.02);
      g.add(fluidMesh);

      // Luminous meniscus ring + buoyant brass float-bob & counterweight rocker arm
      const floatBob = new THREE.Group();
      floatBob.position.set(cs.x, TUBE_BASE_Y + cs.base * TUBE_H, -0.02);
      const meniscus = new THREE.Mesh(
        new THREE.CylinderGeometry(0.068, 0.068, 0.014, 18),
        new THREE.MeshBasicMaterial({ color: '#e8ffff', transparent: true, opacity: 0.85 })
      );
      floatBob.add(meniscus);
      const brassFloat = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), this.mats.brass);
      brassFloat.scale.set(1, 0.72, 1);
      brassFloat.position.y = 0.018;
      floatBob.add(brassFloat);
      g.add(floatBob);

      // Overhead pulley & proportional rocker arm driven by float height
      const rocker = new THREE.Group();
      rocker.position.set(cs.x, 3.16, 0.10);
      const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.016, 14), this.mats.brass);
      pulley.rotation.z = Math.PI * 0.5;
      rocker.add(pulley);
      const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.26), this.mats.brass);
      rocker.add(armBar);
      g.add(rocker);

      // Three rising air bubbles inside each fluid column
      for (let b = 0; b < 3; b++) {
        const rad = 0.008 + (b % 2) * 0.004;
        const bMesh = new THREE.Mesh(new THREE.SphereGeometry(rad, 8, 6), bubbleMat);
        const angle = (b * 2.1) + idx;
        bMesh.position.set(cs.x + Math.cos(angle) * 0.026, TUBE_BASE_Y + 0.2, -0.02 + Math.sin(angle) * 0.026);
        g.add(bMesh);
        bubbles.push({
          mesh: bMesh,
          colIdx: idx,
          prog: (b / 3 + idx * 0.17) % 1.0,
          speed: 0.34 + b * 0.09 + (idx % 3) * 0.05,
        });
      }

      waterColumns.push({
        spec: cs,
        fluidMesh,
        floatBob,
        rocker,
        currentH: cs.base * TUBE_H,
        targetOffset: 0,
      });
    });

    // -----------------------------------------------------------------------
    // 6. Cascading Sluice-Weir Chambers, Siphons & 5 Gate-Valve Handwheels
    // -----------------------------------------------------------------------
    const spillRibbons = [];
    for (let w = 0; w < 5; w++) {
      const wx = (colSpecs[w].x + colSpecs[w + 1].x) * 0.5;
      const wy = 1.38 + (w % 2) * 0.44;
      // Clear acrylic/borosilicate sluice weir box bridging adjacent columns
      const weirBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.16), boroGlassMat);
      weirBox.position.set(wx, wy, 0.08);
      g.add(weirBox);
      const weirLip = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.18), this.mats.brass);
      weirLip.position.set(wx, wy - 0.09, 0.08);
      g.add(weirLip);

      // Visible cascading water ribbon pouring out of the sluice weir into a brass catch-funnel!
      const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 0.36, 10), spillWaterMat);
      ribbon.position.set(wx, wy - 0.27, 0.08);
      g.add(ribbon);
      spillRibbons.push(ribbon);

      const funnel = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.09, 14, 1, true), this.mats.copper);
      funnel.rotation.x = Math.PI;
      funnel.position.set(wx, wy - 0.46, 0.08);
      g.add(funnel);
      const drainTube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, wy - 0.52 - 0.38, 8), this.mats.copper);
      drainTube.position.set(wx, (wy - 0.50 + 0.38) * 0.5, 0.08);
      g.add(drainTube);
    }

    // Five spoked red-and-brass sluice gate-valve handwheels along the front operator rail!
    const handwheels = [];
    for (let v = 0; v < 5; v++) {
      const vx = -0.82 + v * 0.36;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.22, 10), this.mats.brass);
      stem.rotation.x = 0.55;
      stem.position.set(vx, 1.03, 0.36);
      g.add(stem);

      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(vx, 1.12, 0.43);
      wheelGroup.rotation.x = 0.55;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 8, 20), valveRedMat);
      wheelGroup.add(rim);
      for (let sp = 0; sp < 4; sp++) {
        const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.155, 0.010, 0.010), this.mats.brass);
        spoke.rotation.z = (sp / 4) * Math.PI;
        wheelGroup.add(spoke);
      }
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.024, 8), this.mats.brass);
      nut.rotation.x = Math.PI * 0.5;
      wheelGroup.add(nut);
      g.add(wheelGroup);
      handwheels.push(wheelGroup);
    }

    // -----------------------------------------------------------------------
    // 7. Right-Hand Mechanical Drum Chart-Recorder & Stylus (x = +1.10m)
    // -----------------------------------------------------------------------
    const chartStand = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.34), this.mats.brass);
    chartStand.position.set(1.10, 0.94, 0.12);
    g.add(chartStand);

    const chartDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.36, 24), chartDrumMat);
    chartDrum.position.set(1.10, 1.15, 0.12);
    g.add(chartDrum);

    const drumCap = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.02, 24), this.mats.brass);
    drumCap.position.set(1.10, 1.34, 0.12);
    g.add(drumCap);

    // Vertical stylus post & live brass recording pen tracking Column #6 (Equilibrium)!
    const stylusPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 8), this.mats.darkIron);
    stylusPost.position.set(0.95, 1.16, 0.24);
    g.add(stylusPost);

    const stylusCarriage = new THREE.Group();
    stylusCarriage.position.set(0.95, 1.15, 0.24);
    const penArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.010, 0.010), this.mats.brass);
    penArm.position.set(0.06, 0, -0.05);
    penArm.rotation.y = 0.42;
    stylusCarriage.add(penArm);
    const inkNib = new THREE.Mesh(new THREE.ConeGeometry(0.009, 0.024, 6), valveRedMat);
    inkNib.rotation.z = -Math.PI * 0.5;
    inkNib.position.set(0.11, 0, -0.08);
    stylusCarriage.add(inkNib);
    g.add(stylusCarriage);

    // -----------------------------------------------------------------------
    // 8. 5.0 dm Brass Equilibrium Datum Ring, Venturi Flowmeter Slate &
    //    1955 GSIA Modigliani–Simon Hydraulic Flow-Conservation Minigame
    // -----------------------------------------------------------------------
    const EQ_RING_Y = TUBE_BASE_Y + 0.50 * TUBE_H; // 2.02m = exact 5.0 dm mark on Column #6
    const eqRingMat = new THREE.MeshStandardMaterial({
      color: '#f4c85a',
      emissive: '#6e4e0c',
      emissiveIntensity: 0.42,
      roughness: 0.26,
      metalness: 0.82,
    });
    const eqDatumRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.011, 8, 24), eqRingMat);
    eqDatumRing.rotation.x = Math.PI * 0.5;
    eqDatumRing.position.set(colSpecs[5].x, EQ_RING_Y, -0.02);
    g.add(eqDatumRing);

    const eqFlagTab = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.044, 0.010), this.mats.brass);
    eqFlagTab.position.set(colSpecs[5].x + 0.145, EQ_RING_Y, 0.025);
    g.add(eqFlagTab);

    const eqFlagCanvas = makeCanvas(160, 64);
    const eqFlagCtx = eqFlagCanvas.getContext('2d');
    if (eqFlagCtx) {
      eqFlagCtx.fillStyle = '#241a0d';
      eqFlagCtx.fillRect(0, 0, 160, 64);
      eqFlagCtx.strokeStyle = '#f4c85a';
      eqFlagCtx.lineWidth = 4;
      eqFlagCtx.strokeRect(3, 3, 154, 58);
      eqFlagCtx.fillStyle = '#ffe596';
      eqFlagCtx.font = 'bold 24px "Courier New", monospace';
      eqFlagCtx.fillText('5.0 dm', 26, 40, 118);
    }
    const eqFlagTex = new THREE.CanvasTexture(eqFlagCanvas);
    eqFlagTex.colorSpace = THREE.SRGBColorSpace;
    const eqFlagFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.102, 0.038),
      new THREE.MeshBasicMaterial({
        map: eqFlagTex,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    eqFlagFace.position.set(colSpecs[5].x + 0.145, EQ_RING_Y, 0.032);
    g.add(eqFlagFace);

    const moniacLight = new THREE.PointLight('#5eead4', 0.30, 8.5);
    moniacLight.position.set(0, 2.35, 0.55);
    g.add(moniacLight);

    // Engraved 1955 GSIA Modigliani–Simon Hydraulic Rule Plate on front-right sump rail
    const ruleCanvas = makeCanvas(480, 256);
    const ruleCtx = ruleCanvas.getContext('2d');
    if (ruleCtx) {
      ruleCtx.fillStyle = '#1e160d';
      ruleCtx.fillRect(0, 0, 480, 256);
      ruleCtx.strokeStyle = '#d4a64a';
      ruleCtx.lineWidth = 4;
      ruleCtx.strokeRect(5, 5, 470, 246);
      ruleCtx.fillStyle = '#f8df95';
      ruleCtx.font = 'bold 15px "Courier New", monospace';
      ruleCtx.fillText('1955 GSIA HYDRAULIC STABILIZATION RULES', 18, 30, 444);
      ruleCtx.strokeStyle = 'rgba(212, 166, 74, 0.35)';
      ruleCtx.beginPath();
      ruleCtx.moveTo(18, 42);
      ruleCtx.lineTo(462, 42);
      ruleCtx.stroke();
      ruleCtx.fillStyle = '#fef3c7';
      ruleCtx.font = 'bold 13.5px "Courier New", monospace';
      ruleCtx.fillText('1. STEADY-STATE HEAD (1.0 dm per 1.0 L/min):', 18, 68, 444);
      ruleCtx.fillStyle = '#7dd3fc';
      ruleCtx.font = 'bold 15px "Courier New", monospace';
      ruleCtx.fillText('   H_eq = (G + I_pump) - (T + M_weir)', 18, 94, 444);
      ruleCtx.fillStyle = '#fef3c7';
      ruleCtx.font = 'bold 13.5px "Courier New", monospace';
      ruleCtx.fillText('2. DUAL EQUILIBRIUM CONDITIONS:', 18, 128, 444);
      ruleCtx.fillStyle = '#fde68a';
      ruleCtx.font = '13px "Courier New", monospace';
      ruleCtx.fillText('   * Col #6 Head must rest on 5.0 dm ring', 18, 154, 444);
      ruleCtx.fillText('     (H_eq = 5.0 dm steady net level)', 18, 175, 444);
      ruleCtx.fillText('   * Col #3 Savings Buffer needs T >= 3.0', 18, 200, 444);
      ruleCtx.fillText('     L/min (or Savings starves & cavitates)', 18, 221, 444);
    }
    const ruleTex = new THREE.CanvasTexture(ruleCanvas);
    ruleTex.colorSpace = THREE.SRGBColorSpace;

    const ruleMount = new THREE.Group();
    ruleMount.position.set(0.48, 0.68, 0.54);
    ruleMount.rotation.x = -0.24;
    const rulePost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10), this.mats.brass);
    rulePost.position.set(0, -0.17, -0.04);
    rulePost.rotation.x = 0.24;
    ruleMount.add(rulePost);
    const ruleBacking = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.30, 0.024), this.mats.brass);
    ruleMount.add(ruleBacking);
    const ruleFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.265),
      new THREE.MeshStandardMaterial({
        map: ruleTex,
        roughness: 0.42,
        metalness: 0.18,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    ruleFace.position.z = 0.016;
    ruleMount.add(ruleFace);
    g.add(ruleMount);

    // Interactive Flow-Conservation Minigame State
    const G_STEPS = [2.5, 5.0, 6.5, 9.0];
    const T_STEPS = [1.5, 3.0, 5.0];
    const I_PUMP_FIXED = 5.5;
    const M_WEIR_FIXED = 4.0;
    const PROBE_LINES = [
      { id: 'CH-A', short: 'CH-A · TREASURY LINE', desc: 'controlled inflow G' },
      { id: 'CH-B', short: 'CH-B · INVESTMENT PUMP', desc: 'uncontrolled pump inflow I_pump' },
      { id: 'CH-C', short: 'CH-C · IMPORT WEIR', desc: 'uncontrolled spillway drain M_weir' },
    ];

    const mState = {
      gameRef: null,
      probeIdx: 0,
      gIdx: 3, // starts at 9.0 L/min (expansionary overflow!)
      tIdx: 0, // starts at 1.5 L/min (under-siphoned savings!)
      probedPump: false,
      probedWeir: false,
      solved: false,
      latchedHead: null,
      cavitation: false,
      statusLine: 'PROBE CH-B & CH-C [1], SET G [2] & T [3], LATCH [4]',
      statusCol: '#fde68a',
    };
    this._resetHooks.push(() => {
      mState.probeIdx = 0;
      mState.gIdx = 3;
      mState.tIdx = 0;
      mState.probedPump = false;
      mState.probedWeir = false;
      mState.solved = false;
      mState.latchedHead = null;
      mState.cavitation = false;
      mState.statusLine = 'PROBE CH-B & CH-C [1], SET G [2] & T [3], LATCH [4]';
      mState.statusCol = '#fde68a';
      applyValvePreviewOffsets();
      drawVenturiSlate();
    });

    const isGsiaMemoUnlocked = (game) => Boolean(game?.hasDiscovery?.('moniac_222d_gsia_memo'));

    // Backlit Venturi Differential Flowmeter Slate on front-left sump rail
    const vCanvas = makeCanvas(512, 288);
    const vTex = new THREE.CanvasTexture(vCanvas);
    vTex.colorSpace = THREE.SRGBColorSpace;

    const drawVenturiSlate = () => {
      const vCtx = vCanvas.getContext('2d');
      if (!vCtx) return;
      // Strict C09: physical 3D slate reflects THIS traveler's personal discovery/solve state only!
      const verified = isGsiaMemoUnlocked(mState.gameRef) || mState.solved;
      const gVal = G_STEPS[mState.gIdx];
      const tVal = T_STEPS[mState.tIdx];
      const pLine = PROBE_LINES[mState.probeIdx];

      vCtx.fillStyle = '#07171a';
      vCtx.fillRect(0, 0, 512, 288);
      vCtx.strokeStyle = verified ? '#5eead4' : '#d4a64a';
      vCtx.lineWidth = 4;
      vCtx.strokeRect(4, 4, 504, 280);

      vCtx.fillStyle = '#a7f3d0';
      vCtx.font = 'bold 15.5px "Courier New", monospace';
      vCtx.fillText('VENTURI MANIFOLD FLOWMETER · MONIAC-IX', 18, 30, 476);

      vCtx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
      vCtx.beginPath();
      vCtx.moveTo(18, 42);
      vCtx.lineTo(494, 42);
      vCtx.stroke();

      // Raw physical L/min readings ONLY (never pre-summed before latch, zero right/wrong labels!)
      vCtx.font = 'bold 13.5px "Courier New", monospace';
      vCtx.fillStyle = '#7dd3fc';
      vCtx.fillText(`PROBE [1] ACTIVE : ${pLine.short}`, 18, 68, 476);

      vCtx.fillStyle = mState.probedPump ? '#86efac' : '#94a3b8';
      vCtx.fillText(
        `I_pump (CH-B)    : ${mState.probedPump ? `+${I_PUMP_FIXED.toFixed(1)} L/min (CENTRIFUGAL INFLOW)` : '—.- L/min (SELECT CH-B VIA [1])'}`,
        18,
        96,
        476
      );

      vCtx.fillStyle = mState.probedWeir ? '#93c5fd' : '#94a3b8';
      vCtx.fillText(
        `M_weir (CH-C)    : ${mState.probedWeir ? `-${M_WEIR_FIXED.toFixed(1)} L/min (SPILLWAY DRAIN)` : '—.- L/min (SELECT CH-C VIA [1])'}`,
        18,
        124,
        476
      );

      vCtx.fillStyle = '#fde68a';
      vCtx.fillText(`GATE G [2]       : +${gVal.toFixed(1)} L/min ARMED`, 18, 152, 476);
      vCtx.fillStyle = '#fcd34d';
      vCtx.fillText(`SIPHON T [3]     : -${tVal.toFixed(1)} L/min ARMED`, 18, 178, 476);

      vCtx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
      vCtx.beginPath();
      vCtx.moveTo(18, 194);
      vCtx.lineTo(494, 194);
      vCtx.stroke();

      vCtx.fillStyle = verified ? '#5eead4' : mState.statusCol;
      vCtx.font = 'bold 12.5px "Courier New", monospace';
      vCtx.fillText(
        verified ? '★ 5.0 dm EQUILIBRIUM LOCKED · SAVINGS BUFFER STABLE (T=3.0)' : mState.statusLine,
        18,
        220,
        476
      );

      vCtx.fillStyle = '#94a3b8';
      vCtx.font = 'italic 13px Georgia, serif';
      if (verified) {
        vCtx.fillText('1955 Simon–Modigliani drum memo unlocked — press [5] to read.', 18, 254, 476);
      } else if (mState.latchedHead !== null) {
        vCtx.fillText(
          `Last latched Col #6 head: ${mState.latchedHead.toFixed(1)} dm (target ring: 5.0 dm).`,
          18,
          254,
          476
        );
      } else {
        vCtx.fillText('Measure CH-B & CH-C via [1], then apply GSIA rules on right plate.', 18, 254, 476);
      }
      vTex.needsUpdate = true;
    };
    drawVenturiSlate();

    const ventMount = new THREE.Group();
    ventMount.position.set(-0.48, 0.68, 0.54);
    ventMount.rotation.x = -0.24;
    const ventPost = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.24, 10), this.mats.brass);
    ventPost.position.set(0, -0.17, -0.04);
    ventPost.rotation.x = 0.24;
    ventMount.add(ventPost);
    const ventBacking = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.31, 0.028), this.mats.darkIron);
    ventMount.add(ventBacking);
    const ventFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.275),
      new THREE.MeshStandardMaterial({
        map: vTex,
        emissive: '#ffffff',
        emissiveMap: vTex,
        emissiveIntensity: 0.54,
        roughness: 0.32,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      })
    );
    ventFace.position.z = 0.018;
    ventMount.add(ventFace);
    g.add(ventMount);

    const applyValvePreviewOffsets = () => {
      const gVal = G_STEPS[mState.gIdx];
      const tVal = T_STEPS[mState.tIdx];
      // Columns 1..5 preview valve openings organically; Column 6 commits its latched head on [4]
      waterColumns[0].targetOffset = ((gVal - 5.5) / 10) * 0.42; // Treasury
      waterColumns[1].targetOffset = ((gVal - 4.5) / 10) * 0.34; // Consumption
      waterColumns[2].targetOffset = mState.cavitation ? -0.56 : ((tVal - 3.0) / 5) * 0.36; // Savings
      waterColumns[3].targetOffset = +0.07; // Investment (+5.5 L/min steady)
      waterColumns[4].targetOffset = -0.05; // Import Weir (-4.0 L/min steady)
      if (mState.solved || isGsiaMemoUnlocked(mState.gameRef)) {
        waterColumns[5].targetOffset = 0.50 - colSpecs[5].base; // exact 0.50 = 5.0 dm brass ring!
      } else if (mState.latchedHead !== null) {
        const clampedFrac = Math.max(0.14, Math.min(0.92, mState.latchedHead / 10.0));
        waterColumns[5].targetOffset = clampedFrac - colSpecs[5].base;
      } else {
        waterColumns[5].targetOffset = +0.18; // uncalibrated initial surge (+7.8 dm drift)
      }
    };
    applyValvePreviewOffsets();

    const gsiaDrumMemo = CANONICAL_ANTIQUITY_DOCS.moniac_222d_gsia_stabilization_memo;

    let surgeTimer = 0;
    let wheelSpinLeft = 0;
    let wheelSpinRight = 0;
    let prevAquaVis = false;

    animators.push((t, dt = 0.016) => {
      const fx = mState.gameRef?.collab?.getWorldEffect('moniac_222d_aquamarine');
      const fxStr = fx?.active ? fx.strength : 0;
      const isAqua = fxStr > 0.02;
      if (isAqua !== prevAquaVis) {
        prevAquaVis = isAqua;
        if (!isAqua && mState.solved) {
          mState.solved = false;
        }
        applyValvePreviewOffsets();
        drawVenturiSlate();
      }
      moniacLight.intensity = 0.30 + fxStr * 1.45;

      if (surgeTimer > 0) surgeTimer = Math.max(0, surgeTimer - dt);
      const boost = 1.0 + (surgeTimer / 3.5) * 1.85;

      // Spin centrifugal impeller & recording chart-drum
      impellerPivot.rotation.z -= dt * 7.5 * boost;
      chartDrum.rotation.y += dt * 0.42 * boost;

      // Spin left (Treasury Gate G) & right (Savings Siphon T) handwheels independently
      if (Math.abs(wheelSpinLeft) > 0.01) {
        handwheels[0].rotation.z += wheelSpinLeft * dt;
        handwheels[1].rotation.z -= wheelSpinLeft * dt;
        wheelSpinLeft *= Math.pow(0.18, dt);
      }
      if (Math.abs(wheelSpinRight) > 0.01) {
        for (let v = 2; v < handwheels.length; v++) {
          handwheels[v].rotation.z += (v % 2 === 0 ? 1 : -1) * wheelSpinRight * dt;
        }
        wheelSpinRight *= Math.pow(0.18, dt);
      }

      // Oscillate pressure gauge needles on overhead copper header tank
      for (let k = 0; k < gaugeNeedles.length; k++) {
        gaugeNeedles[k].rotation.z = -0.35 + 0.25 * (surgeTimer / 3.5) + Math.sin(t * (2.4 + k * 0.7) + k) * 0.14;
      }

      const lockedSteady = mState.solved || isGsiaMemoUnlocked(mState.gameRef);

      // Update each of the 6 coupled water columns, floats, rocker arms & rising bubbles!
      for (let i = 0; i < waterColumns.length; i++) {
        const wc = waterColumns[i];
        const cs = wc.spec;
        // When Column #6 is locked on the 5.0 dm equilibrium ring, damp wave ripple so the float rests dead on the ring!
        const waveScale = lockedSteady && i === 5 ? 0.08 : 1.0;
        const wave =
          waveScale *
          (0.055 * Math.sin(t * cs.freq * boost + cs.phase) +
            0.022 * Math.cos(t * (cs.freq * 1.7) + i) +
            (surgeTimer > 0 ? 0.06 * Math.sin(t * 5.2 - i * 0.7) * (surgeTimer / 3.5) : 0));
        const targetFrac = Math.max(0.14, Math.min(0.93, cs.base + wc.targetOffset + wave));
        const targetH = targetFrac * TUBE_H;
        wc.currentH += (targetH - wc.currentH) * Math.min(1, dt * 3.8);

        wc.fluidMesh.scale.y = wc.currentH;
        wc.floatBob.position.y = TUBE_BASE_Y + wc.currentH;
        wc.rocker.rotation.x = ((wc.currentH / TUBE_H) - 0.55) * 0.65;
      }

      // Drive live ink stylus from Column #6 (Equilibrium) water level!
      const eqFrac = waterColumns[5].currentH / TUBE_H;
      stylusCarriage.position.y = 1.00 + eqFrac * 0.30;

      // Animate rising air bubbles inside each column
      for (const b of bubbles) {
        const colH = waterColumns[b.colIdx].currentH;
        b.prog += dt * b.speed * boost / Math.max(0.35, colH);
        if (b.prog >= 0.97) b.prog -= 0.95;
        b.mesh.position.y = TUBE_BASE_Y + 0.04 + b.prog * (colH - 0.06);
      }

      // Shimmer waterfall ribbons & sump surface
      for (let w = 0; w < spillRibbons.length; w++) {
        const s = 0.85 + 0.28 * (surgeTimer / 3.5) + 0.14 * Math.sin(t * 7.5 + w * 1.3);
        spillRibbons[w].scale.set(s, 1, s);
      }
      sumpSurface.position.y = 0.38 + Math.sin(t * 2.6) * 0.006;
    });

    const cycleVenturiProbe = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      mState.probeIdx = (mState.probeIdx + 1) % PROBE_LINES.length;
      if (mState.probeIdx === 1) mState.probedPump = true;
      if (mState.probeIdx === 2) mState.probedWeir = true;

      const gVal = G_STEPS[mState.gIdx];
      let rawFlow = '';
      if (mState.probeIdx === 0) {
        rawFlow = `+${gVal.toFixed(1)} L/min (controlled Treasury Gate inflow G)`;
        mState.statusLine = `CH-A MEASURED: G = +${gVal.toFixed(1)} L/min`;
      } else if (mState.probeIdx === 1) {
        rawFlow = `+${I_PUMP_FIXED.toFixed(1)} L/min (steady Investment Pump inflow I_pump)`;
        mState.statusLine = `CH-B MEASURED: I_pump = +${I_PUMP_FIXED.toFixed(1)} L/min`;
      } else {
        rawFlow = `-${M_WEIR_FIXED.toFixed(1)} L/min (steady Import Weir drain M_weir)`;
        mState.statusLine = `CH-C MEASURED: M_weir = -${M_WEIR_FIXED.toFixed(1)} L/min`;
      }
      mState.statusCol = '#7dd3fc';
      drawVenturiSlate();
      sound?.playClockTick?.();
      return `VENTURI PROBE [1] (${PROBE_LINES[mState.probeIdx].short}): Differential manometer reads ${rawFlow}.`;
    };

    const cycleTreasuryGate = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      mState.gIdx = (mState.gIdx + 1) % G_STEPS.length;
      mState.solved = false;
      mState.cavitation = false;
      mState.latchedHead = null;
      wheelSpinLeft = 8.5;
      const gVal = G_STEPS[mState.gIdx];
      mState.statusLine = `TREASURY GATE ARMED: G = +${gVal.toFixed(1)} L/min (PRESS [4] TO LATCH)`;
      mState.statusCol = '#fde68a';
      applyValvePreviewOffsets();
      drawVenturiSlate();
      sound?.playClockTick?.();
      return `TREASURY SLUICE GATE [2]: Armed at G = +${gVal.toFixed(1)} L/min inflow. Press [4] Release Sluice Latch to test coupled column equilibrium.`;
    };

    const cycleSavingsSiphon = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      mState.tIdx = (mState.tIdx + 1) % T_STEPS.length;
      mState.solved = false;
      mState.cavitation = false;
      mState.latchedHead = null;
      wheelSpinRight = 8.5;
      const tVal = T_STEPS[mState.tIdx];
      mState.statusLine = `SAVINGS SIPHON ARMED: T = -${tVal.toFixed(1)} L/min (PRESS [4] TO LATCH)`;
      mState.statusCol = '#fcd34d';
      applyValvePreviewOffsets();
      drawVenturiSlate();
      sound?.playClockTick?.();
      return `SAVINGS COUNTER-SIPHON [3]: Armed at T = -${tVal.toFixed(1)} L/min draw into Column #3 accumulator. Press [4] Release Sluice Latch to test equilibrium.`;
    };

    const releaseSluiceLatch = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      if (!mState.probedPump || !mState.probedWeir) {
        const missing = !mState.probedPump && !mState.probedWeir
          ? 'CH-B (Investment Pump) and CH-C (Import Weir)'
          : (!mState.probedPump ? 'CH-B (Investment Pump)' : 'CH-C (Import Weir)');
        mState.statusLine = 'INTERLOCK: MEASURE BOTH CH-B & CH-C VIA [1] FIRST!';
        mState.statusCol = '#fb923c';
        drawVenturiSlate();
        sound?.playLeverClunk?.();
        return `UNPROBED MANIFOLD LINES — Cycle [1] Venturi Probe to measure ${missing} before releasing the master sluice latch!`;
      }

      const gVal = G_STEPS[mState.gIdx];
      const tVal = T_STEPS[mState.tIdx];
      const hEq = (gVal + I_PUMP_FIXED) - (tVal + M_WEIR_FIXED);
      mState.latchedHead = hEq;
      surgeTimer = 3.5;
      wheelSpinLeft = 6.5;
      wheelSpinRight = 6.5;

      if (sound && typeof sound.playHydraulicSurge === 'function') {
        sound.playHydraulicSurge();
      } else {
        sound?.playLeverClunk?.();
      }

      if (Math.abs(hEq - 5.0) > 0.05) {
        mState.solved = false;
        mState.cavitation = false;
        const dirWord = hEq > 5.0 ? 'OVERFLOW ABOVE 5.0 dm RING' : 'RECESSION DROP BELOW 5.0 dm RING';
        mState.statusLine = `COL #6 SETTLED AT ${hEq.toFixed(1)} dm (${dirWord})!`;
        mState.statusCol = '#fbbf24';
        applyValvePreviewOffsets();
        drawVenturiSlate();
        return `EQUILIBRIUM OFFSET (H_eq = ${hEq.toFixed(1)} dm != 5.0 dm ring) — With G = +${gVal.toFixed(1)}, I_pump = +${I_PUMP_FIXED.toFixed(1)}, T = -${tVal.toFixed(1)}, M_weir = -${M_WEIR_FIXED.toFixed(1)} L/min, Column #6 settled at ${hEq.toFixed(1)} dm! Adjust [2] G and [3] T using Rule 1.`;
      }

      // H_eq === 5.0 dm! Check Constraint 2: Modigliani Savings Buffer (T >= 3.0 L/min)
      if (tVal < 3.0 - 0.05) {
        mState.solved = false;
        mState.cavitation = true;
        mState.statusLine = `CAVITATION IN COL #3: H_eq=5.0 dm BUT T=${tVal.toFixed(1)} < 3.0 L/min!`;
        mState.statusCol = '#f87171';
        applyValvePreviewOffsets();
        drawVenturiSlate();
        return `MODIGLIANI SAVINGS CAVITATION (H_eq = 5.0 dm, T = ${tVal.toFixed(1)} < 3.0 L/min) — Column #6 touched the 5.0 dm brass ring, but under-siphoning starved amber Column #3 (Savings)! Satisfy BOTH H_eq = 5.0 dm AND T >= 3.0 L/min.`;
      }

      // Unique dual-constraint solution: G = 6.5 L/min, T = 3.0 L/min -> H_eq = 5.0 dm & T >= 3.0!
      mState.solved = true;
      mState.cavitation = false;
      mState.statusLine = '★ 5.0 dm EQUILIBRIUM LOCKED · SAVINGS BUFFER STABLE!';
      mState.statusCol = '#5eead4';
      const newlyUnlocked = Boolean(game?.recordDiscovery?.('moniac_222d_gsia_memo'));
      applyValvePreviewOffsets();
      drawVenturiSlate();
      sound?.playDiscoveryMotif?.() || sound?.playLiftBell?.();

      if (game?.collab) {
        const who = game.travelerName ? ` (${game.travelerName})` : '';
        game.collab.triggerWorldEffect('moniac_222d_aquamarine', {
          preset: 'fluidic_aquamarine',
          level: 0.92,
          durSec: 420,
          mode: 1,
          floor: '2',
          room: '222D',
          label: 'MONIAC-IX Hydraulic Equilibrium (222D)',
          toast: `Fluidic Lab 222D${who} balanced MONIAC-IX’s sluice columns — cool aquamarine refraction shimmers across the halls…`,
          by: game.travelerName || '',
        });
      }
      return `MONIAC-IX EQUILIBRIUM LOCKED (G = 6.5, I_pump = 5.5, T = 3.0, M_weir = 4.0 L/min -> H_eq = 5.0 dm) — Column #6 settles dead on the 5.0 dm brass ring with amber Savings buffered, bathing the station in cool fluidic aquamarine light for 7 minutes AND${newlyUnlocked ? ' newly' : ''} unlatching the 1955 GSIA drum slip [5]!`;
    };

    const openGsiaMemo = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      sound?.playPageTurn?.() || sound?.playClockTick?.();
      if (!isGsiaMemoUnlocked(game)) {
        return 'Chart-recorder calibration clip is still latched — probe CH-B & CH-C [1], balance [2] G and [3] T for H_eq = 5.0 dm with T >= 3.0 L/min, and release [4]!';
      }
      if (game?.inspectState?.active) game.closeObjectInspect?.();
      game?.openLetterModal?.(gsiaDrumMemo);
      return 'Opened 1955 Simon & Modigliani GSIA Hydraulic Stabilization Memo.';
    };

    const inspectMoniacIntro = (sound, game) => {
      mState.gameRef = game || mState.gameRef;
      sound?.playClockTick?.();
      return 'MONIAC-IX FLUIDIC INTEGRATOR (ROOM 222D · 1955 GSIA) — Measure uncontrolled lines CH-B & CH-C via [1] Venturi Probe, then set [2] Treasury Gate G and [3] Savings Siphon T to satisfy both 1955 GSIA rules on the right brass plate before latching [4]!';
    };

    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
    interactables.push({
      x: x + sinY * 0.45,
      y: y + 1.48,
      z: z + cosY * 0.45,
      radius: 3.1,
      inspectObj: g,
      label: 'Operate Giant Water-Powered Computer',
      customInspect: {
        fyOffset: 1.62,
        pitch: -0.04,
        dist: 2.46,
        kicker: 'FLUIDIC FLOW-CONSERVATION MINIGAME · ROOM 222D (SDS / GSIA)',
        title: 'MONIAC-IX Giant Water-Powered Economic Integrator',
        operateLabel: 'Release Sluice Latch [Space]',
      },
      minigame: {
        id: 'moniac_222d',
        fxId: 'moniac_222d_aquamarine',
        getControls: (game) => {
          mState.gameRef = game || mState.gameRef;
          const fx = game?.collab?.getWorldEffect('moniac_222d_aquamarine');
          const fxActive = Boolean(fx?.active);
          const remSec = Math.max(0, Math.ceil(fx?.remainSec ?? fx?.remainingSec ?? 0));
          const myMemo = isGsiaMemoUnlocked(game);
          const verifiedNow = Boolean(myMemo || mState.solved);
          const gVal = G_STEPS[mState.gIdx];
          const tVal = T_STEPS[mState.tIdx];
          const pLine = PROBE_LINES[mState.probeIdx];
          const probedCnt = (mState.probedPump ? 1 : 0) + (mState.probedWeir ? 1 : 0);

          // Strict C05: pre-execution meter reflects ONLY manifold probe readiness (max 0.54 before latch, never >= 0.90!)
          const meterVal = verifiedNow ? 1.0 : (0.22 + probedCnt * 0.16);
          const btns = [
            {
              label: `[1] Probe: ${pLine.id}`,
              active: false,
              onClick: (s, gm) => cycleVenturiProbe(s, gm),
            },
            {
              label: `[2] Gate G: ${gVal.toFixed(1)}`,
              active: false,
              onClick: (s, gm) => cycleTreasuryGate(s, gm),
            },
            {
              label: `[3] Siphon T: ${tVal.toFixed(1)}`,
              active: false,
              onClick: (s, gm) => cycleSavingsSiphon(s, gm),
            },
            {
              label: verifiedNow ? '[4] 5.0 dm Locked' : '[4] Release Latch',
              active: !verifiedNow,
              onClick: (s, gm) => releaseSluiceLatch(s, gm),
            },
          ];
          if (myMemo) {
            btns.push({
              label: '[5] Read 1955 GSIA Slip',
              active: true,
              onClick: (s, gm) => openGsiaMemo(s, gm),
            });
          }
          const sharedTag = fxActive && !verifiedNow ? ` · [Shared Aquamarine Flow (${remSec}s)]` : '';
          return {
            kicker: '1955 GSIA FLUIDIC INTEGRATOR · VENTURI FLOW CONSERVATION',
            status: verifiedNow
              ? `5.0 dm EQUILIBRIUM LOCKED (${fxActive ? `${remSec}s` : 'Personal Log'}) — H_eq = 5.0 dm, Savings Buffer T = 3.0 L/min`
              : `Probe=${pLine.id} (${probedCnt}/2 fixed lines measured) · Armed G=+${gVal.toFixed(1)}, T=-${tVal.toFixed(1)} L/min${sharedTag}`,
            hint: '1–3: Probe Manifold & Set Valves G, T · 4 / Space: Release Sluice Latch' + (myMemo ? ' · 5: Read GSIA Slip' : ''),
            meter: {
              label: 'Equilibrium',
              value: meterVal,
              minTarget: 0.90,
              maxTarget: 1.0,
              text: verifiedNow
                ? '5.0 dm LOCK'
                : (mState.latchedHead !== null ? `${mState.latchedHead.toFixed(1)} dm` : `${probedCnt}/2 PROBED`),
              good: verifiedNow,
            },
            buttons: btns,
          };
        },
      },
      action: (sound, game) =>
        game?.inspectState?.active ? releaseSluiceLatch(sound, game) : inspectMoniacIntro(sound, game),
    });

    group.add(g);
  }

  resetSessionState() {
    for (const fn of this._resetHooks) {
      try { fn(); } catch (_) { /* ignore */ }
    }
  }
}
