// Baker–Porter Station — 32-Badge Achievement & Steam-Style Medal Toast System
// Tracks floor exploration, landmarks, vintage CMU computers, laboratory apparatus,
// historical photographs, dropped correspondence, harmonic relays, and Linking Books.

const STORAGE_KEY = 'bp_station_achievements_v1';
const COOKIE_NAME = 'bp_traveler';
const TRAVELER_FALLBACK_KEY = 'bp_traveler_cookie_v1';

export function readTravelerCookie() {
  try {
    const cookies = typeof document !== 'undefined' && document.cookie ? document.cookie.split(';') : [];
    for (const raw of cookies) {
      const trimmed = raw.trim();
      if (trimmed.startsWith(`${COOKIE_NAME}=`)) {
        const val = decodeURIComponent(trimmed.slice(COOKIE_NAME.length + 1));
        const parsed = JSON.parse(val);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    }
  } catch (_) {}
  try {
    const fb = localStorage.getItem(TRAVELER_FALLBACK_KEY);
    if (fb) {
      const parsed = JSON.parse(fb);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch (_) {}
  return null;
}

export function writeTravelerCookie(payload) {
  const json = JSON.stringify(payload);
  try {
    if (typeof document !== 'undefined') {
      const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${COOKIE_NAME}=${encodeURIComponent(json)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
    }
  } catch (_) {}
  try {
    localStorage.setItem(TRAVELER_FALLBACK_KEY, json);
  } catch (_) {}
}

export function clearTravelerCookie() {
  try {
    if (typeof document !== 'undefined') {
      const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${COOKIE_NAME}=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; SameSite=Lax${secure}`;
    }
  } catch (_) {}
  try {
    localStorage.removeItem(TRAVELER_FALLBACK_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch (_) {}
}

// Crisp engraved brass & enamel medallion SVG icons (keyed by motif)
function badgeSvg(motif, hue = '#e6bd68', bg = '#1c2838') {
  const glyphs = {
    watch: '<circle cx="24" cy="26" r="11" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M24 20v6l4 3M21 12h6M24 12v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    slope: '<path d="M11 33L37 19v14H11z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="23" cy="22" r="2.6" fill="currentColor"/>',
    deck: '<path d="M12 20l12-6 12 6-12 6-12-6zm0 6l12 6 12-6m-24 6l12 6 12-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    vault: '<path d="M13 34V22a11 11 0 0122 0v12M10 34h28M18 34V23a6 6 0 0112 0v11" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>',
    compass: '<circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,14 27,24 24,34 21,24" fill="currentColor"/><polygon points="14,24 24,21 34,24 24,27" fill="currentColor" opacity="0.55"/>',
    sofa: '<path d="M12 27v-5a3 3 0 013-3h18a3 3 0 013 3v5M10 25h3v7h22v-7h3v9H10v-9zm4 9v2m20-2v2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    podium: '<path d="M15 17h18l-2 17H17l-2-17zm-3 0h24M13 34h22M24 12v5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    orb: '<circle cx="24" cy="24" r="8.5" fill="currentColor" opacity="0.28"/><circle cx="24" cy="24" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><ellipse cx="24" cy="24" rx="14" ry="5.5" transform="rotate(-24 24 24)" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    fork: '<path d="M19 13v9a5 5 0 0010 0v-9M24 27v9M15 17c-2 3-2 7 0 10M33 17c2 3 2 7 0 10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    book: '<path d="M12 16c4-1.5 8-1.5 12 1 4-2.5 8-2.5 12-1v17c-4-1.5-8-1.5-12 1-4-2.5-8-2.5-12-1V16zm12 1v17" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>',
    crt: '<rect x="12" y="14" width="24" height="17" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 35h16M21 31v4m6-4v4M16 20h9m-9 4h13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    cube: '<polygon points="24,12 35,18 35,30 24,36 13,30 13,18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 18l11 6 11-6M24 24v12" fill="none" stroke="currentColor" stroke-width="2"/>',
    reel: '<circle cx="18" cy="24" r="6.5" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="31" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M18 30.5h13M18 24h.01M31 24h.01" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    wave: '<rect x="11" y="14" width="26" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M14 24c2.5-7 5-7 7.5 0s5 7 7.5 0 3.5-4 5 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    gear: '<circle cx="24" cy="24" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M24 12v3m0 18v3M12 24h3m18 0h3m-20.5-8.5l2.2 2.2m12.6 12.6l2.2 2.2m0-17l-2.2 2.2M17.7 30.3l-2.2 2.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    camera: '<rect x="11" y="17" width="26" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.1"/><circle cx="24" cy="26" r="5.2" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M18 17l2-3h8l2 3" fill="none" stroke="currentColor" stroke-width="2"/>',
    letter: '<rect x="11" y="16" width="26" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M12 17l12 9 12-9" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/><circle cx="24" cy="26" r="2.3" fill="currentColor"/>',
    screen: '<rect x="12" y="15" width="24" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M17 11v4m14-4v4M16 21h16M16 25h11M19 35h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    ladder: '<path d="M18 11v26M30 11v26M18 16h12M18 22h12M18 28h12M18 34h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    lift: '<rect x="14" y="13" width="20" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M24 13v22M19 21l2.5-3 2.5 3m2 6l2.5 3 2.5-3" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    blueprint: '<rect x="12" y="15" width="24" height="18" rx="1.5" fill="none" stroke="currentColor" stroke-width="2.1"/><path d="M16 20h16M16 25h10M28 24v5h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
    flask: '<path d="M20 13h8M22 13v6l-7 12a2 2 0 001.7 3h14.6a2 2 0 001.7-3l-7-12v-6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>',
    radio: '<path d="M16 34l8-18 8 18M19 28h10M15 16a12 12 0 0118 0M18 19a7.5 7.5 0 0112 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    zeta: '<path d="M17 14h14l-11 10c5 0 9 2.5 9 6.5S25 36 20 35" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>',
    key: '<circle cx="18" cy="24" r="5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M23 24h13m-3 0v4m-4-4v3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    tea: '<path d="M14 20h16v8a6 6 0 01-6 6h-4a6 6 0 01-6-6v-8zm16 2h3a3 3 0 010 6h-3M12 36h20M19 15c0-2 2-2 2-4m5 4c0-2 2-2 2-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const body = glyphs[motif] || glyphs.compass;
  return `<svg viewBox="0 0 48 48" class="ach-svg" style="color:${hue}">
    <polygon points="24,2 39.5,8.5 46,24 39.5,39.5 24,46 8.5,39.5 2,24 8.5,8.5" fill="${bg}" stroke="${hue}" stroke-width="2"/>
    <circle cx="24" cy="24" r="17.5" fill="none" stroke="${hue}" stroke-width="0.9" stroke-dasharray="2.5 2"/>
    ${body}
  </svg>`;
}

export const ACHIEVEMENTS = [
  // I. Decks & Station Exploration (1–8)
  { id: 'overslept_evacuation', title: 'Overslept the Evacuation', desc: 'Wake up alone aboard Baker–Porter Station after the departure for the Miami Gaiasphere.', cat: 'Exploration', motif: 'watch', hue: '#f0c66e', bg: '#261e14' },
  { id: 'baker_slope', title: 'Hornbostel’s Inclined Plane', desc: 'Walk the full sloped spine from Baker Hall East all the way into Porter Hall West.', cat: 'Exploration', motif: 'slope', hue: '#eab864', bg: '#241d15' },
  { id: 'subterranean_a', title: 'Industries Hall Lower Deck', desc: 'Reach Level A along the subterranean engineering & computation spine.', cat: 'Exploration', motif: 'deck', hue: '#79c8e8', bg: '#132430' },
  { id: 'deep_subbasement', title: 'Sub-Basement Vaults', desc: 'Descend to Levels B, B.5, or C beneath Porter Hall.', cat: 'Exploration', motif: 'vault', hue: '#6bb8de', bg: '#12202c' },
  { id: 'second_deck', title: 'Upper Dietrich Promenade', desc: 'Reach Floor 2 of Baker–Porter Station.', cat: 'Exploration', motif: 'deck', hue: '#e6bd68', bg: '#251e16' },
  { id: 'third_deck_cognitivist', title: 'Third-Floor Cognitivist', desc: 'Reach Floor 3, historic home of CMU Psychology and Social & Decision Sciences.', cat: 'Exploration', motif: 'deck', hue: '#d9a9ff', bg: '#22182d' },
  { id: 'attic_observatory', title: 'Attic & Shortwave Aerie', desc: 'Climb to Floor 4 at the top of Baker–Porter Station.', cat: 'Exploration', motif: 'radio', hue: '#90e0b8', bg: '#142922' },
  { id: 'all_six_decks', title: 'Master of Every Deck', desc: 'Set foot on every level of the station: Levels C, B, B.5, A, 1, 2, 3, and 4.', cat: 'Exploration', motif: 'compass', hue: '#ffd978', bg: '#2c2210' },

  // II. Landmarks, Relays & Linking Books (9–15)
  { id: 'grad_lounge_napper', title: 'Scene of the Nap', desc: 'Visit the Floor 1 Grad Lounge where you slept through the Dietrich evacuation.', cat: 'Landmarks', motif: 'sofa', hue: '#f29e8e', bg: '#2b1718' },
  { id: 'porter_100', title: 'Porter Hall 100', desc: 'Step inside the grand Porter 100 Lecture Auditorium.', cat: 'Landmarks', motif: 'podium', hue: '#ebb475', bg: '#281d14' },
  { id: 'suite_219_pilgrim', title: 'The Anomaly in 219', desc: 'Enter the double-height vaulted Suite 219 Containment Rotunda on Floor 2.', cat: 'Landmarks', motif: 'orb', hue: '#7cf2ff', bg: '#102830' },
  { id: 'first_harmonic_relay', title: 'First Harmonic Locked', desc: 'Strike your first departmental Tuning-Fork Relay into resonance.', cat: 'Landmarks', motif: 'fork', hue: '#82e6c2', bg: '#132923' },
  { id: 'grand_tetrad_chord', title: 'Chord of the Four Colleges', desc: 'Synchronize all four departmental Harmonic Relays across Floors A, 1, and 2.', cat: 'Landmarks', motif: 'fork', hue: '#ffe47a', bg: '#2d2410' },
  { id: 'linking_book_scholar', title: 'Reader of Linking Books', desc: 'Open an illustrated Field Journal lectern.', cat: 'Landmarks', motif: 'book', hue: '#a6d4ff', bg: '#152233' },
  { id: 'chronicler_of_ages', title: 'Chronicler of the Gaiasphere', desc: 'Discover and read at least four Field Journals across the station.', cat: 'Landmarks', motif: 'book', hue: '#ffd275', bg: '#2a2012' },

  // III. Vintage CMU Computing Heritage (16–22)
  { id: 'personal_computing_80s', title: '8-Bit & 68k Club', desc: 'Inspect an Apple IIe, Macintosh Classic, Acorn BBC Micro, or Commodore PET 2001.', cat: 'Computing', motif: 'crt', hue: '#8ef0a4', bg: '#132819' },
  { id: 'andrew_pioneer', title: '3M Workstation Pioneer', desc: 'Use a campus CMU Andrew Project workstation or DEC VT100 terminal.', cat: 'Computing', motif: 'crt', hue: '#7ed4ff', bg: '#132330' },
  { id: 'mach_and_lisp', title: 'Symbolic & Microkernel', desc: 'Inspect a matte-black CMU Mach NeXTcube or CMU Spice Lisp Machine console.', cat: 'Computing', motif: 'cube', hue: '#d4b2ff', bg: '#21182e' },
  { id: 'big_iron_pdp', title: 'Blinkenlights & Paper Tape', desc: 'Operate a DEC PDP-11/45 rack, 8-channel paper-tape reader, keypunch, or card sorter.', cat: 'Computing', motif: 'reel', hue: '#f4a872', bg: '#2b1b13' },
  { id: 'vector_phosphor', title: 'Green-Phosphor Traces', desc: 'Trigger a Tektronix 4014 vector storage tube or dual-trace cathode-ray oscilloscope.', cat: 'Computing', motif: 'wave', hue: '#6ff7b8', bg: '#10291e' },
  { id: 'curta_and_leibniz', title: 'Mechanical Reckoner', desc: 'Turn the crank of a Curta Type II calculator or stepped-drum Leibniz reckoner.', cat: 'Computing', motif: 'gear', hue: '#ebd078', bg: '#282213' },
  { id: 'silicon_historian', title: 'Computer Museum Curator', desc: 'Inspect six distinct vintage computer or terminal models across Baker–Porter.', cat: 'Computing', motif: 'crt', hue: '#ffe07d', bg: '#2c2410' },

  // IV. Archival Photographs, Letters & Projections (23–27)
  { id: 'first_photograph', title: 'Silver & Kodachrome', desc: 'Examine a framed historical CMU archival photograph.', cat: 'Archives', motif: 'camera', hue: '#e8c488', bg: '#261f16' },
  { id: 'gallery_fellow', title: 'University Portraitist', desc: 'Examine ten unique historical CMU photographs across the station.', cat: 'Archives', motif: 'camera', hue: '#ffe082', bg: '#2c2312' },
  { id: 'dead_letter_office', title: 'Dead Letter Office', desc: 'Pick up and read a dropped correspondence letter between famous CMU figures.', cat: 'Archives', motif: 'letter', hue: '#f2be8c', bg: '#2a1d15' },
  { id: 'epistolary_archivist', title: 'Keeper of the Correspondence', desc: 'Find and read eight dropped letters scattered across offices and hallways.', cat: 'Archives', motif: 'letter', hue: '#ffd97a', bg: '#2d2310' },
  { id: 'lantern_philosopher', title: 'Treatises in Amber Light', desc: 'Read five projected or standalone archival text and schematic screens.', cat: 'Archives', motif: 'screen', hue: '#8cd8ff', bg: '#132432' },

  // V. Vertical Shafts, Apparatus & Deep Exploration (28–32)
  { id: 'rung_by_rung', title: 'Rung by Rung', desc: 'Climb or descend a vertical brass hatch ladder between decks.', cat: 'Apparatus', motif: 'ladder', hue: '#e8b66b', bg: '#261d13' },
  { id: 'cage_lift_operator', title: 'Brass Cage Navigator', desc: 'Travel between decks aboard a Baker–Porter vertical lift.', cat: 'Apparatus', motif: 'lift', hue: '#7ef0b2', bg: '#12281e' },
  { id: 'hornbostel_blueprints', title: 'My Heart Is in the Blueprints', desc: 'Pull open a 10-drawer architectural blueprint flat-file or Hollinger archive box.', cat: 'Apparatus', motif: 'blueprint', hue: '#74c2ff', bg: '#112234' },
  { id: 'experimentalist', title: 'Natural Philosopher’s Bench', desc: 'Operate five distinct laboratory instruments across the station.', cat: 'Apparatus', motif: 'flask', hue: '#90f0d0', bg: '#122924' },
  { id: 'flaneur_of_dietrich', title: 'Grand Flâneur of Baker–Porter', desc: 'Explore forty distinct rooms and corridors across the station.', cat: 'Apparatus', motif: 'key', hue: '#ffe27a', bg: '#2e2410' },
];

const ACH_BY_ID = new Map(ACHIEVEMENTS.map((a) => [a.id, a]));

export class AchievementSystem {
  constructor(sound, telemetry) {
    this.sound = sound;
    this.telemetry = telemetry;
    this.unlocked = new Set();
    this.unlockTimes = {};

    // Session & persistent sub-progress sets
    this.visitedFloors = new Set(['1']);
    this.sawEastBaker = false;
    this.sawWestPorter = false;
    this.leftWakeSuiteOnce = false;
    this.computerKinds = new Set();
    this.labKinds = new Set();
    this.viewedPortraits = new Set();
    this.readScreens = new Set();

    // Toast popup queue (Steam-style one-at-a-time or twin-stacked slide-ins)
    this.queue = [];
    this.activeToasts = 0;
    this.onStateChange = null;

    this._load();
    const ck = readTravelerCookie();
    if (ck?.a) this.mergeBitmaskHex(ck.a);
    if (typeof ck?.fl === 'string') {
      const validSet = new Set(['C', 'B', 'B.5', 'A', '1', '2', '3', '4']);
      const parts = ck.fl.includes(',') ? ck.fl.split(',') : [...ck.fl];
      for (const ch of parts) {
        if (validSet.has(ch)) this.visitedFloors.add(ch);
      }
    }
    if (typeof ck?.sb === 'number') {
      if (ck.sb & 1) this.sawEastBaker = true;
      if (ck.sb & 2) this.sawWestPorter = true;
    }
    this._syncHudButton();
  }

  toBitmaskHex() {
    let mask = 0;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      if (this.unlocked.has(ACHIEVEMENTS[i].id)) {
        mask = (mask | (1 << i)) >>> 0;
      }
    }
    return mask.toString(16).padStart(8, '0');
  }

  mergeBitmaskHex(hex) {
    const mask = Number.parseInt(String(hex || '0'), 16) >>> 0;
    if (!Number.isFinite(mask) || mask === 0) return;
    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      if ((mask >>> i) & 1) {
        this.unlocked.add(ACHIEVEMENTS[i].id);
      }
    }
  }

  resetAll() {
    this.unlocked.clear();
    this.unlockTimes = {};
    this.visitedFloors = new Set(['1']);
    this.sawEastBaker = false;
    this.sawWestPorter = false;
    this.leftWakeSuiteOnce = false;
    this.computerKinds.clear();
    this.labKinds.clear();
    this.viewedPortraits.clear();
    this.readScreens.clear();
    this.queue = [];
    clearTravelerCookie();
    this._syncHudButton();
    if (!document.getElementById('badges-modal')?.classList.contains('hidden')) {
      this.renderModalGrid();
    }
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (Array.isArray(data?.unlocked)) {
        for (const id of data.unlocked) {
          if (ACH_BY_ID.has(id)) this.unlocked.add(id);
        }
      }
      if (data?.unlockTimes && typeof data.unlockTimes === 'object') {
        this.unlockTimes = { ...data.unlockTimes };
      }
      if (Array.isArray(data?.visitedFloors)) {
        for (const f of data.visitedFloors) this.visitedFloors.add(f);
      }
      if (Array.isArray(data?.computerKinds)) {
        for (const k of data.computerKinds) this.computerKinds.add(k);
      }
      if (Array.isArray(data?.labKinds)) {
        for (const k of data.labKinds) this.labKinds.add(k);
      }
      if (Array.isArray(data?.viewedPortraits)) {
        for (const k of data.viewedPortraits) this.viewedPortraits.add(k);
      }
      if (Array.isArray(data?.readScreens)) {
        for (const k of data.readScreens) this.readScreens.add(k);
      }
      this.sawEastBaker = Boolean(data?.sawEastBaker);
      this.sawWestPorter = Boolean(data?.sawWestPorter);
    } catch (_) {}
  }

  _save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlocked: [...this.unlocked],
          unlockTimes: this.unlockTimes,
          visitedFloors: [...this.visitedFloors],
          computerKinds: [...this.computerKinds],
          labKinds: [...this.labKinds],
          viewedPortraits: [...this.viewedPortraits],
          readScreens: [...this.readScreens],
          sawEastBaker: this.sawEastBaker,
          sawWestPorter: this.sawWestPorter,
        })
      );
    } catch (_) {}
  }

  _syncHudButton() {
    const btn = document.getElementById('btn-badges');
    if (btn) {
      btn.innerHTML = `<b>B</b> Badges ${this.unlocked.size}/${ACHIEVEMENTS.length}`;
    }
    const sub = document.getElementById('badges-subtitle');
    if (sub) {
      sub.textContent = `${this.unlocked.size} of ${ACHIEVEMENTS.length} station commendations unlocked`;
    }
  }

  unlock(id) {
    const ach = ACH_BY_ID.get(id);
    if (!ach || this.unlocked.has(id)) return false;
    this.unlocked.add(id);
    this.unlockTimes[id] = Date.now();
    this._save();
    this._syncHudButton();
    if (this.onStateChange) this.onStateChange();

    if (this.telemetry) {
      this.telemetry.send('achievement_unlock', {
        id: ach.id,
        title: ach.title,
        unlockedCount: this.unlocked.size,
      });
    }

    this.queue.push(ach);
    this._pumpQueue();
    if (!document.getElementById('badges-modal')?.classList.contains('hidden')) {
      this.renderModalGrid();
    }
    return true;
  }

  _pumpQueue() {
    const stack = document.getElementById('achievement-toast-stack');
    if (!stack || this.activeToasts >= 2 || this.queue.length === 0) return;

    const ach = this.queue.shift();
    this.activeToasts++;
    if (this.sound?.playAchievementChime) {
      this.sound.playAchievementChime();
    }

    const card = document.createElement('div');
    card.className = 'ach-toast';
    card.innerHTML = `
      <div class="ach-toast-medal">${badgeSvg(ach.motif, ach.hue, ach.bg)}</div>
      <div class="ach-toast-body">
        <div class="ach-toast-kicker">ACHIEVEMENT UNLOCKED · ${this.unlocked.size}/${ACHIEVEMENTS.length}</div>
        <div class="ach-toast-title">${ach.title}</div>
        <div class="ach-toast-desc">${ach.desc}</div>
      </div>
    `;
    card.addEventListener('click', () => {
      if (this.onOpenModalRequest) this.onOpenModalRequest();
    });
    stack.appendChild(card);

    requestAnimationFrame(() => {
      card.classList.add('visible');
    });

    setTimeout(() => {
      card.classList.remove('visible');
      card.classList.add('leaving');
      setTimeout(() => {
        card.remove();
        this.activeToasts = Math.max(0, this.activeToasts - 1);
        this._pumpQueue();
      }, 420);
    }, 4500);

    if (this.activeToasts < 2 && this.queue.length > 0) {
      setTimeout(() => this._pumpQueue(), 550);
    }
  }

  renderModalGrid() {
    const grid = document.getElementById('badges-grid');
    if (!grid) return;
    this._syncHudButton();
    grid.innerHTML = '';
    for (const ach of ACHIEVEMENTS) {
      const won = this.unlocked.has(ach.id);
      const item = document.createElement('div');
      item.className = 'ach-card' + (won ? ' unlocked' : ' locked');
      item.innerHTML = `
        <div class="ach-card-medal">${badgeSvg(ach.motif, won ? ach.hue : '#6f6656', won ? ach.bg : '#141316')}</div>
        <div class="ach-card-info">
          <div class="ach-card-cat">${ach.cat.toUpperCase()}${won ? ' · EARNED' : ''}</div>
          <div class="ach-card-title">${ach.title}</div>
          <div class="ach-card-desc">${ach.desc}</div>
        </div>
      `;
      grid.appendChild(item);
    }
  }

  // -------------------------------------------------------------------------
  // GAMEPLAY HOOKS
  // -------------------------------------------------------------------------
  onEnterStation() {
    // Defer 'overslept_evacuation' until the traveler steps out of Suite 161 into the vacated station
    // so the opening wake-up scene & 03:46 discrepancy note are never drowned out by premature badge toasts.
  }

  onFloorArrival(floorId, via) {
    this.visitedFloors.add(floorId);
    if (floorId === 'A') this.unlock('subterranean_a');
    if (floorId === 'B' || floorId === 'B.5' || floorId === 'C') this.unlock('deep_subbasement');
    if (floorId === '2') this.unlock('second_deck');
    if (floorId === '3') this.unlock('third_deck_cognitivist');
    if (floorId === '4') this.unlock('attic_observatory');
    if (['C', 'B', 'B.5', 'A', '1', '2', '3', '4'].every((f) => this.visitedFloors.has(f))) {
      this.unlock('all_six_decks');
    }
    if (via === 'ladder_up' || via === 'ladder_down') {
      this.unlock('rung_by_rung');
    } else if (via === 'lift') {
      this.unlock('cage_lift_operator');
    }
    this._save();
  }

  onPositionSample(floorId, x, z, room, uniqueRoomCount) {
    let dirty = false;
    if (x > 120 && !this.sawEastBaker) {
      this.sawEastBaker = true;
      dirty = true;
    }
    if (x < -60 && !this.sawWestPorter) {
      this.sawWestPorter = true;
      dirty = true;
    }
    if (this.sawEastBaker && this.sawWestPorter) {
      this.unlock('baker_slope');
    }

    if (room) {
      if (floorId !== '1' || (room.id !== '161D' && room.id !== '161')) {
        this.leftWakeSuiteOnce = true;
        this.unlock('overslept_evacuation');
      }
      if (room.is219Suite) this.unlock('suite_219_pilgrim');
      if (floorId === '1' && (room.id === '100' || room.spaceType === 'auditorium')) {
        this.unlock('porter_100');
      }
      if (floorId === '1' && room.spaceType === 'lounge' && x > 95 && this.leftWakeSuiteOnce) {
        this.unlock('grad_lounge_napper');
      }
    }

    if (uniqueRoomCount >= 40) {
      this.unlock('flaneur_of_dietrich');
    }
    if (dirty) this._save();
  }

  onRelayActivated(count) {
    if (count >= 1) this.unlock('first_harmonic_relay');
    if (count >= 4) this.unlock('grand_tetrad_chord');
  }

  onJournalRead(journalId, totalFound) {
    if (journalId === 'grad_lounge') this.unlock('grad_lounge_napper');
    if (totalFound >= 1) this.unlock('linking_book_scholar');
    if (totalFound >= 4) this.unlock('chronicler_of_ages');
  }

  onPortraitViewed(portraitId) {
    if (portraitId) this.viewedPortraits.add(portraitId);
    this._save();
    if (this.viewedPortraits.size >= 1) this.unlock('first_photograph');
    if (this.viewedPortraits.size >= 10) this.unlock('gallery_fellow');
  }

  onLetterRead(letterId, totalFound) {
    const n = Math.max(totalFound || 0, letterId ? 1 : 0);
    if (n >= 1) this.unlock('dead_letter_office');
    if (n >= 8) this.unlock('epistolary_archivist');
  }

  onScreenRead(screenKey) {
    if (screenKey) this.readScreens.add(screenKey);
    this._save();
    if (this.readScreens.size >= 5) this.unlock('lantern_philosopher');
  }

  onInteract(rawLabel) {
    const lbl = String(rawLabel || '');

    // Blueprint flat-file & archive boxes
    if (/Blueprint Flat-File|University Archive Boxes/i.test(lbl)) {
      this.unlock('hornbostel_blueprints');
    }

    // Schematic screens count toward screen reading too
    if (/Archival Schematic Screen/i.test(lbl)) {
      this.onScreenRead(`schematic_${this.readScreens.size + 1}`);
    }

    // Vintage computing categories
    let compTag = null;
    if (/Apple IIe/i.test(lbl)) { compTag = 'apple2e'; this.unlock('personal_computing_80s'); }
    else if (/Macintosh Classic/i.test(lbl)) { compTag = 'mac_classic'; this.unlock('personal_computing_80s'); }
    else if (/BBC Microcomputer/i.test(lbl)) { compTag = 'bbc_micro'; this.unlock('personal_computing_80s'); }
    else if (/Commodore PET/i.test(lbl)) { compTag = 'pet_2001'; this.unlock('personal_computing_80s'); }
    else if (/Andrew Workstation/i.test(lbl)) { compTag = 'andrew_ws'; this.unlock('andrew_pioneer'); }
    else if (/VT100/i.test(lbl)) { compTag = 'vt100'; this.unlock('andrew_pioneer'); }
    else if (/NeXTcube/i.test(lbl)) { compTag = 'nextcube'; this.unlock('mach_and_lisp'); }
    else if (/Lisp Machine/i.test(lbl)) { compTag = 'lisp_machine'; this.unlock('mach_and_lisp'); }
    else if (/PDP-11/i.test(lbl)) { compTag = 'pdp11'; this.unlock('big_iron_pdp'); }
    else if (/Paper Tape/i.test(lbl)) { compTag = 'paper_tape'; this.unlock('big_iron_pdp'); }
    else if (/IBM 029|Punched-Card Sorter/i.test(lbl)) { compTag = 'punch_card'; this.unlock('big_iron_pdp'); }
    else if (/Tektronix 4014/i.test(lbl)) { compTag = 'tek4014'; this.unlock('vector_phosphor'); }
    else if (/Oscilloscope/i.test(lbl)) { compTag = 'oscilloscope'; this.unlock('vector_phosphor'); }
    else if (/Water-Powered Computer|Hydraulic Computer/i.test(lbl)) { compTag = 'moniac_hydraulic'; }

    if (compTag) {
      this.computerKinds.add(compTag);
      this._save();
      if (this.computerKinds.size >= 6) this.unlock('silicon_historian');
    }

    // Mechanical reckoners
    if (/Curta Type II|Stepped Reckoner/i.test(lbl)) {
      this.unlock('curta_and_leibniz');
    }

    // Laboratory & scientific apparatus
    let labTag = null;
    if (/Chladni/i.test(lbl)) labTag = 'chladni';
    else if (/Wheatstone/i.test(lbl)) labTag = 'wheatstone';
    else if (/Cloud Chamber/i.test(lbl)) labTag = 'cloud_chamber';
    else if (/Vacuum Pump/i.test(lbl)) labTag = 'bell_jar';
    else if (/Spectrophotometer/i.test(lbl)) labTag = 'spectro';
    else if (/Interferometer/i.test(lbl)) labTag = 'interferometer';
    else if (/Tachistoscope/i.test(lbl)) labTag = 'tachistoscope';
    else if (/Foucault Pendulum/i.test(lbl)) labTag = 'foucault';
    else if (/Orrery/i.test(lbl)) labTag = 'orrery';
    else if (/Galton/i.test(lbl)) labTag = 'galton';
    else if (/Water-Powered Computer|Hydraulic Computer/i.test(lbl)) labTag = 'moniac_hydraulic';
    else if (/Microscope|Telescope|Barometer|Electrostatic|Seismograph|Flume|Truss/i.test(lbl)) labTag = lbl.slice(0, 18);

    if (labTag) {
      this.labKinds.add(labTag);
      this._save();
      if (this.labKinds.size >= 5) this.unlock('experimentalist');
    }
  }
}
