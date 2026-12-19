// Baker–Porter Hall — Architectural Walking Simulator
// Begins at the Baker Hall ground floor entrance (Floor 1 east portico).

import * as THREE from '../vendor/three.module.min.js';
import { createTextures } from './textures.js?v=195';
import { createSolarSystem } from './solarSystem.js?v=96';
import { BuildingEngine } from './building.js?v=181';
import { SteampunkPropSystem, getCanonicalStationDoc } from './steampunk.js?v=197';
import { SoundEngine } from './audio.js?v=137';
import { AchievementSystem, readTravelerCookie, writeTravelerCookie, clearTravelerCookie } from './achievements.js?v=171';
import { ShadowVisitorSystem, UsageTelemetry, StationCollabStore } from './shadows.js?v=134';
import { CHALK_PALETTE, FIELD_JOURNALS, renderSharedChalkboardCanvas } from './setpieces.js?v=183';
import { TouchControls, isTouchDevice } from './touch.js?v=25';

const EYE_HEIGHT = 1.68;
const PLAYER_RADIUS = 0.24;
const INDOOR_CAMERA_NEAR = 0.07;
const EXTERIOR_ORBIT_NEAR = 0.28;
const INSPECT_CAMERA_NEAR = 0.05;
const WALK_SPEED = 5.6;
const SPRINT_SPEED = 11.4;
const CHAT_OPEN_RADIUS = 8.5;
const CHAT_KEEP_RADIUS = 14.0;

const _origUpdateMatrixWorld = THREE.Object3D.prototype.updateMatrixWorld;
function _cullableUpdateMatrixWorld(force) {
  if (!this.visible && !force) return;
  _origUpdateMatrixWorld.call(this, force);
}

const STATION_HIGHLIGHTS = [
  {
    id: 'w3vc_446h',
    floor: '4',
    room: '446H',
    shortTitle: 'W3VC Attic Radio Shack',
    title: 'W3VC Attic Radio Studio — Carnegie Tech Club Shack (446G/H)',
    badge: 'LEAD · FLOOR 4 · ROOM 446G/H',
    desc: 'Climb to the fourth-floor attic radio room where a punched Creed teleprinter tape and Collins tube receiver are still humming.',
    pinX: 91.67,
    pinZ: 4.10,
    jumpX: 90.01,
    jumpZ: 3.41,
    jumpYaw: Math.atan2(-1.66, -0.69),
  },
  {
    id: 'chronograph_319',
    floor: '3',
    room: '319',
    shortTitle: 'Suite 319 Chronograph',
    title: 'Suite 319 Overlook — Six-Pen Strip-Chart Bridge',
    badge: 'LEAD · FLOOR 3 · SUITE 319 / 319H',
    desc: 'Overlook the western rotunda from Floor 3’s glass bridge, where a six-pen Leeds & Northrup strip-chart recorder and adjacent lounge sit open.',
    pinX: -109.72,
    pinZ: -2.04,
    jumpX: -107.60,
    jumpZ: -2.04,
    jumpYaw: Math.PI * 0.5,
  },
  {
    id: 'stern_b6',
    floor: 'B',
    room: 'B6',
    shortTitle: 'Porter B6 Chronometer Vault',
    title: 'Porter B6 — Molecular-Beam & Dual-Chronometer Vault',
    badge: 'LEAD · BASEMENT B · ROOM B6',
    desc: 'Descend to Otto Stern and O. C. Simpson’s shielded basement vault housing the station’s paired master and slave chronometers.',
    pinX: -114.60,
    pinZ: 10.42,
    jumpX: -114.60,
    jumpZ: 12.60,
    jumpYaw: 0,
  },
  {
    id: 'a27b_trunk',
    floor: 'A',
    room: 'A27B',
    shortTitle: 'Level A Trunk & Reed Board',
    title: 'Room A27B — 1914 Frahm Vibrating-Reed Trunk Alcove',
    badge: 'LEAD · LEVEL A · ROOM A27B',
    desc: 'Inspect the brass vibrating-reed frequency monitor and acoustic maintenance alcove along Porter Level A’s main corridor.',
    pinX: -58.35,
    pinZ: -8.20,
    jumpX: -58.35,
    jumpZ: -8.60,
    jumpYaw: 0,
  },
  {
    id: 'suite_219',
    floor: '2',
    room: '278',
    shortTitle: 'Suite 219 Orb',
    title: 'Suite 219 — The Containment Rotunda & Meridian Ocular',
    badge: 'FLOOR 2 · SUITE 219',
    desc: 'Step inside the western rotunda where Dietrich College’s two-story Containment Orb focuses the East–West spine wave.',
    pinX: -117.08,
    pinZ: -2.49,
    jumpX: -111.40,
    jumpZ: -2.50,
    jumpYaw: Math.PI * 0.5,
  },
  {
    id: 'miller_208d',
    floor: '2',
    room: '208D',
    shortTitle: 'John Miller’s Lab',
    title: 'Porter 208D — Prof. John H. Miller’s SDS Workshop',
    badge: 'FLOOR 2 · ROOM 208D',
    desc: 'Visit Social & Decision Sciences’ south wing where a warm brass desk lamp and cellular-automaton CRT are still running.',
    pinX: -79.32,
    pinZ: 38.42,
    jumpX: -77.66,
    jumpZ: 37.73,
    jumpYaw: Math.atan2(1.66, -0.69),
  },
  {
    id: 'moniac_222d',
    floor: '2',
    room: '222D',
    shortTitle: 'MONIAC-IX Computer',
    title: 'MONIAC-IX — Giant Water-Powered Hydraulic Integrator',
    badge: 'FLOOR 2 · ROOM 222D',
    desc: 'Probe fixed Venturi head inflows and balance GSIA sluice gates on Phillips’s circulating fluidic computer.',
    pinX: -70.00,
    pinZ: 33.48,
    jumpX: -70.00,
    jumpZ: 35.28,
    jumpYaw: 0,
  },
  {
    id: 'foyer_176',
    floor: '1',
    room: '176',
    shortTitle: 'East Portico Foyer 176',
    title: 'Baker Foyer 176 — Hornbostel East Portico & Harbor Lantern',
    badge: 'FLOOR 1 · ROOM 176',
    desc: 'Return to Baker Hall’s glazed Beaux-Arts east entrance threshold looking out across the forecourt toward Saturn’s rings.',
    pinX: 152.72,
    pinZ: -1.70,
    jumpX: 149.80,
    jumpZ: -2.30,
    jumpYaw: -Math.PI * 0.5,
  },
  {
    id: 'eva_pod_4',
    floor: '3',
    room: '380',
    shortTitle: 'EVA Pod Bay 4',
    title: 'EVA Pod 4 — 6-DOF Spacewalk Outside the Hull',
    badge: 'FLOOR 3 · HOISTWAY 380',
    desc: 'Board Discovery Pod 4 at its exterior umbilical in Upper Hoistway 380 and pilot a free-flight spacewalk around all eight decks of Baker–Porter Hall.',
    pinX: -103.51,
    pinZ: -8.25,
    jumpX: -103.51,
    jumpZ: -8.25,
    jumpYaw: 0,
    on380Roof: true,
  },
];

const DISCOVERY_NOTEBOOK_CATALOG = {
  wakeup_161d_discrepancy: { badge: 'FL 1 · BH 161D', floor: '1', room: '161D', pinX: 147.55, pinZ: -16.95, docId: 'evacuation_warden_wakeup_161d', title: '03:46 Doorglass Discrepancy (BH 161D)', summary: 'Warden Hornbostel checked BH 161D through the south doorglass at 03:46:00 and wrote “sofa empty, mug still steaming”—yet you just woke up on that exact sofa.' },
  w3vc_severance_log: { badge: 'FL 4 · RM 446G/H', floor: '4', room: '446H', pinX: 91.67, pinZ: 4.10, docId: 'w3vc_severance_tape_decoded', title: 'Decoded 04:00:02 Tug-3 Severance Tape', summary: 'Collar bolts detonated at 04:00:02; at 04:00:19 Tug #3 logged a −1,127 s (−18m 47s) Doppler step along 219–B50–161D, and at 04:02:08 aft IR spotted a sleeper on the 161D sofa.' },
  w3vc_446g_ephemeris_observed: { badge: 'FL 4 · RM 446G', floor: '4', room: '446G', pinX: 96.36, pinZ: 5.10, title: 'W3VC 1420.405 MHz Guard-Band Ephemeris Plotter', summary: 'Tracked Tug #3’s outbound Hohmann coast to Miami Gaiasphere and Ring-Mail Packet Skiff #7’s Enceladus -> New Santa Fe postal arc.' },
  w3vc_446g_skiff_ack_logged: { badge: 'FL 4 · RM 446G', floor: '4', room: '446G', pinX: 96.36, pinZ: 5.10, docId: 'w3vc_446g_tug3_all_clear_ack', title: 'Tug #3 All-Clear CW Ack & Skiff #7 Diversion', summary: 'At 184,200 km, Lindqvist and Vance copied the 4/4 all-clear and diverted New Santa Fe Ring-Mail Packet Skiff #7.' },
  b6_hyperfine_lag_plate: { badge: 'LV B · RM B6', floor: 'B', room: 'B6', pinX: -114.60, pinZ: 9.74, docId: 'b6_simpson_hyperfine_group_delay_log', title: 'Porter B6 Bragg Slow-Light Group-Delay Slate', summary: 'The 1420.405 MHz coaxial end-node into BH 161D accumulated Δt = −18m 47s of Bragg group delay: at 03:46:00 hull time, corridor doorlight showed 03:27:13.' },
  b6_chronometer_equalized: { badge: 'LV B · RM B6', floor: 'B', room: 'B6', pinX: -114.60, pinZ: 10.42, docId: 'b6_simpson_hyperfine_group_delay_log', title: 'B6 Dual-Chronometer Phase Comparison', summary: 'Compared Hull Master Clock A against BH 161D Coaxial Tap B6-E (Δt = −18m 47s pre-lock -> 0.000 s once all 4/4 relays synchronize).' },
  b6_161d_clock_reconciled: { badge: 'FL 1 · BH 161D', floor: '1', room: '161D', pinX: 150.16, pinZ: -20.15, title: 'BH 161D Coaxial Slave Clock (Tap B6-E)', summary: 'Confirmed hair-cracked 3:27 slave dial on BH 161D’s east wall matches Porter B6’s −18m 47s group-delay log.' },
  a27b_polishing_docket: { badge: 'LV A · PH A27B', floor: 'A', room: 'A27B', pinX: -58.35, pinZ: -10.15, docId: 'a27b_mestrovic_quarterly_tine_docket', title: 'Work Order 41208-Q3 (03:30 Tine Buffing)', summary: 'Technicians Mestrovic and Sato clamped Relays A4 (A27B at 03:30) and D5 (BH 254 at 03:31) for routine rouge buffing, then pulled both clamps free at 03:41 before evacuating.' },
  a27b_reed_board_complete: { badge: 'LV A · PH A27B', floor: 'A', room: 'A27B', pinX: -58.40, pinZ: -6.29, title: '1914 Frahm Four-Relay Reed Board Locked', summary: 'All four departmental reeds (BH 145C · D4, PH 132 · F#4, PH A27B · A4, BH 254 · D5) and the fifth sum-comb reed oscillate in D-major phase.' },
  bh254_sato_clamp_stool: { badge: 'FL 2 · BH 254', floor: '2', room: '254', pinX: 103.98, pinZ: 12.68, title: 'BH 254 Step-Stool & Unbuckled D5 Clamp #4', summary: 'Observed an open rubber-lined service clamp (“CLAMP #4 · D5”), rouge buffing stick, and 03:31 587.31 Hz stroboscope card beside Upper Archive Relay D5 (press [Space] on the stool to read the clipped carbon slip).' },
  bh254_sato_slip_read: { badge: 'FL 2 · BH 254', floor: '2', room: '254', pinX: 103.98, pinZ: 12.68, docId: 'bh254_sato_east_stair_slip', title: 'Apprentice T. Sato’s 03:41 Maintenance Slip (BH 254)', summary: 'Sato clamped Relay D5 at 03:31 for Brashear-rouge tine buffing (while Mestrovic serviced A4 in PH A27B), unbuckled Clamp #4 at 03:41, and armed Foyer 176’s harbor beacon on his 03:42 descent.' },
  bh145c_causal_cutout_observed: { badge: 'FL 1 · BH 145C', floor: '1', room: '145C', pinX: 87.05, pinZ: -24.45, docId: 'bh145c_lindqvist_screening_note', title: 'BH 145C Spirtes–Glymour DAG & 04:00:02 D4 Cutout', summary: '2.0 g gravity-pendulum sustain cutout tripped on the 04:00:02 2.4 g collar detonation, letting Relay D4 ring down over τ = 49.3 s.' },
  bh145c_d4_sustain_latched: { badge: 'FL 1 · BH 145C', floor: '1', room: '145C', pinX: 87.05, pinZ: -24.45, docId: 'bh145c_lindqvist_screening_note', title: 'Philosophy Relay D4 Sustain Re-Latched (18.4 mA)', summary: 'Striking D4 reset its 2.0 g seismic drop-flag and restored 293.66 Hz regenerative hold.' },
  ph132_bayes_odds_observed: { badge: 'FL 1 · PH 132', floor: '1', room: '132', pinX: 4.18, pinZ: 8.42, docId: 'ph132_degroot_kadane_margin_slip', title: 'PH 132 DeGroot–Kadane Odds Model & F#4 Cutout', summary: 'Inspected Statistics Relay F#4’s 04:00:02 seismic cutout (τ = 39.1 s) and Chakraborty’s falsifiable log-odds model (H1 rupture vs. H2 local fork drop + passive mirror).' },
  ph132_fsharp_sustain_latched: { badge: 'FL 1 · PH 132', floor: '1', room: '132', pinX: 4.18, pinZ: 8.42, docId: 'ph132_degroot_kadane_margin_slip', title: 'Statistics Relay F#4 Sustain Re-Latched (19.2 mA)', summary: 'Striking F#4 reset its 04:00:02 seismic drop-flag and restored 369.99 Hz regenerative hold on trunk p2 = 3.' },
  ph132_posterior_converged: { badge: 'FL 1 · PH 132', floor: '1', room: '132', pinX: 4.18, pinZ: 8.42, docId: 'ph132_degroot_kadane_margin_slip', title: 'PH 132 Empirical Test Passed (H2 Unfalsified)', summary: 'Suite 319’s single-fork D5 gate intervention (+2.95 log-odds) passed Chakraborty’s falsification test, tipping the PH 132 log-odds balance firmly to H2.' },
  b33_subrotunda_riser_observed: { badge: 'LV B · RM B33', floor: 'B', room: 'B33', pinX: -114.34, pinZ: -2.61, docId: 'b33_milnes_coincidence_gate_card', title: 'Sub-Rotunda Riser 219-0 (4-of-4 Coincidence Gate)', summary: 'Directly beneath Suite 219, Milnes’s 4-of-4 coincidence gate blanks outbound carrier p5 = 11 whenever fewer than 4 forks oscillate.' },
  b33_p11_coincidence_locked: { badge: 'LV B · RM B33', floor: 'B', room: 'B33', pinX: -114.34, pinZ: -2.61, docId: 'b33_milnes_coincidence_gate_card', title: 'Riser 219-0 Outbound Carrier p5 = 11 Restored', summary: 'All four tuning-fork conduits closed the D-major Lissajous knot and re-energized p5 = 11 into the Orb above.' },
  chronograph_319_observed: { badge: 'FL 3 · SUITE 319', floor: '3', room: '319', pinX: -109.72, pinZ: -2.04, docId: 'chronograph_319_l4_reply_ledger', title: 'Suite 319 Six-Pen Harmonic Strip-Chart Observed', summary: 'Below the jagged 03:49 tear bar, the six-pen chart tracks D4 (2), F#4 (3), A4 (5), D5 (7), Sum (11), and L4 Reply (13).' },
  chronograph_319_p13_locked: { badge: 'FL 3 · SUITE 319', floor: '3', room: '319', pinX: -109.72, pinZ: -2.04, docId: 'chronograph_319_l4_reply_ledger', title: 'Crimson Pen 6 Locked (p6 = 13 L4 Reply · 0.000 mm/s)', summary: 'With 4/4 relays singing, Crimson Pen 6 resumed inking Station B’s p6 = 13 counter-phase reply.' },
  chronograph_319_hypothesis_tested: { badge: 'FL 3 · SUITE 319', floor: '3', room: '319', pinX: -109.72, pinZ: -2.04, docId: 'chronograph_319_l4_reply_ledger', title: '4-of-4 Gate Dependence Verified by D5 Intervention (319)', summary: 'Predicted and verified by clamping Pen 4 (D5, 4/4 -> 3/4) live: damping any single local fork blanks Pen 5 (11) and extinguishes Station B’s Pen 6 (13) reply.' },
  quorum_319h_ballot_plate: { badge: 'FL 3 · RM 319H', floor: '3', room: '319H', pinX: -101.60, pinZ: -1.58, docId: 'quorum_319h_evacuation_minutes', title: 'Torn 03:25–03:49 Strip-Chart & 4–1 Quorum Ballot', summary: 'Torn chart shows Pens 3 & 4 stepping flat on :30 and :31; Quorum voted 4–1 (Miller dissenting) to meet the 04:00:00 tug cast-off timer and 5–0 to leave Pod 4 fuelled in Shaft 380.' },
  orb_219_aperture_witnessed: { badge: 'FL 2 · SUITE 219', floor: '2', room: '278', pinX: -117.08, pinZ: -2.49, docId: 'orb_219_standing_wave_sightline_record', title: 'Suite 219 Meridian Ocular (Split 03:46 Lounge Sightline)', summary: 'Observed two divergent BH 161D views in the Meridian reticle—empty sofa along the corridor doorbeam vs. curled sleeper reflected in the North Mall windowpane; trace coaxial clock tap B6-E to Porter B6 to measure why the corridor beam lagged.' },
  miller_208d_automaton_pad: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, docId: 'miller_208d_coupled_automata_working_paper', title: 'John Miller’s Coupled-Automaton Conjecture Pad', summary: 'Sketches Baker–Porter (Agent A) and L4 Transponder (Agent B) as a testable 2-state Tit-for-Tat handshake.' },
  miller_208d_paper_read: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, docId: 'miller_208d_coupled_automata_working_paper', title: 'Miller’s SFI / CMU Working Paper #11,984-04 Read', summary: 'Read Prof. Miller’s full 03:58 working paper explaining why he dissented 4–1 in Lounge 319H and waved off Tug #3.' },
  nextcube_hunt_return_expected: { badge: 'HUNT LIBRARY · MY ACCOUNT', floor: '1', room: '143', pinX: 74.50, pinZ: -6.20, title: 'Hunt Library Expected Return (Oakland · Fines Suspended)', summary: 'Digital Librarian lists 0 items on loan and 1 expected return: RESIDENT GRADUATE FELLOW · BH 161D — Return to Hunt Library, Oakland. Fines suspended while in transit.' },
  miller_208d_oakland_walk_discussed: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: '“I used to walk there.” (Hunt Library Return Entry)', summary: 'Showed Prof. Miller the Hunt Library Oakland return notice; he read it twice and looked toward the dark glass: “I used to walk there.”' },
  miller_208d_coop_verified: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: 'Cooperative Equilibrium Verified with Prof. Miller', summary: 'Confirmed mutual 11 ⇄ 13 phase lock on Miller’s 208D lattice display.' },
  brashear_434_l4_silhouette: { badge: 'FL 4 · RM 434', floor: '4', room: '434', pinX: -1.20, pinZ: 3.44, title: 'Brashear 9-Inch Refractor Projection at Saturn L4', summary: 'Optical projection of Saturn L4 (λ + 60.00°) reveals the octagonal 1912 brick-and-copper Hamerschlag machinery cupola.' },
  brashear_434_blink_plates: { badge: 'FL 4 · RM 434', floor: '4', room: '434', pinX: 1.95, pinZ: 1.75, docId: 'brashear_434_keeler_plate_envelope', title: 'Keeler Blink-Comparator Occultation Plates', summary: 'Zero secular drift of the L4 Hamerschlag cupola across 10,000 orbits.' },
  c2_cupola_blueprint_observed: { badge: 'LV C · RM C2', floor: 'C', room: 'C2', pinX: -86.42, pinZ: -15.48, docId: 'c2_hamerschlag_passive_cupola_dossier', title: '1912 Station B Section Blueprint (Zero Crew / Zero Power)', summary: 'Cutaway DWG C2-1912/23 shows a sealed vacuum dome with no hatch, boiler, or battery—only coupled bronze tines 11 & 13.' },
  c2_sympathetic_jar_verified: { badge: 'LV C · RM C2', floor: 'C', room: 'C2', pinX: -86.42, pinZ: -15.48, docId: 'c2_hamerschlag_passive_cupola_dossier', title: 'Evacuated 11 ⇄ 13 Bell-Jar Prototype Verified', summary: 'Unwired Tine 11 and Crimson Tine 13 inside Room C2’s vacuum bell jar blurred into live counter-phase resonance upon 4/4 fork lock.' },
  b48_hornbostel_blueprint: { badge: 'LV B.5 · RM B48', floor: 'B.5', room: 'B48', pinX: -98.18, pinZ: -17.20, docId: 'b48_watch_engineer_inclined_chord_folio', title: 'Hornbostel 2.65° Inclined-Chord Blueprint 14-B', summary: '1914 cyanotype shows Baker–Porter’s +2.65° sloped spine aiming clear of E-ring scatter onto Station B at Saturn L4.' },
  b48_clinometer_equalized: { badge: 'LV B.5 · RM B48', floor: 'B.5', room: 'B48', pinX: -100.80, pinZ: -17.20, title: 'B48 U-Tube Mercury Clinometer Leveled (+2.650°)', summary: 'Both mercury columns in Watch-Engineer Scaife’s trim desk leveled onto the +2.650° Hornbostel grade mark once 4/4 relays locked.' },
  b50_severance_locker_observed: { badge: 'LV B.5 · RM B50', floor: 'B.5', room: 'B50', pinX: -100.40, pinZ: -34.20, docId: 'b50_scaife_severance_locker_log', title: 'STA. 3+80 N Twin-Key Severance Locker (Bus 4 Un-Squibbed)', summary: 'Pyro Buses 1–3 released Miami Tugs #1–3 at 04:00:02; Bus 4 (L4/L5 tether) is a solid un-squibbed brass bypass bar.' },
  b50_l4_zero_strain_verified: { badge: 'LV B.5 · RM B50', floor: 'B.5', room: 'B50', pinX: -100.40, pinZ: -34.20, docId: 'b50_scaife_severance_locker_log', title: 'STA. 3+80 N Foundation Strain Damped (0.000 mm/s)', summary: 'With 4/4 forks singing, Bus 4’s solid brass bypass bar holds zero longitudinal drift across the severed C-4 pier.' },
  bh360a_muster_board_observed: { badge: 'FL 3 · BH 360A', floor: '3', room: '360A', pinX: 139.35, pinZ: -2.66, docId: 'bh360a_hornbostel_muster_ledger', title: 'Holtzer-Cabot Muster Board (141 -> 142 Campus Roll)', summary: 'Found Hornbostel’s 03:54 muster tally (140 on Tugs #1–3 + Miller in 208D + 1 unaccounted in 161D) and red grease-pencil.' },
  bh360a_roll_142_reconciled: { badge: 'FL 3 · BH 360A', floor: '3', room: '360A', pinX: 139.35, pinZ: -2.66, docId: 'bh360a_hornbostel_muster_ledger', title: 'Campus Muster Roll Closed (142 / 142 Accounted)', summary: 'Holtzer-Cabot brass drop-shutters snapped upright to 142 / 142 (140 aboard Miami Tugs + 2 custodians logged aboard).' },
  bh259_whipple_periscope_observed: { badge: 'FL 2 · BH 259', floor: '2', room: '259', pinX: 148.10, pinZ: -8.95, docId: 'bh259_whipple_bolide_ledger', title: 'Whipple East-Facade Periscope & 161F Chondrite Log', summary: 'Logged Orbit 41,207’s 410 kg BH 161F chondrite bulkhead seal (0.4 s) and Azimuth 088° East micrometeoroid repeller curtain.' },
  bh259_glideslope_swept_clear: { badge: 'FL 2 · BH 259', floor: '2', room: '259', pinX: 148.10, pinZ: -8.95, docId: 'bh259_whipple_bolide_ledger', title: 'Azimuth 088° East Micrometeoroid Repeller Active', summary: 'Copper Whipple electrostatic vane unparked under 4/4 spine power, sweeping E-ring dust clear of Collar Berth #1.' },
  a60g_mail_scale_observed: { badge: 'LV A · RM A60G', floor: 'A', room: 'A60G', pinX: 153.80, pinZ: -2.65, docId: 'a60g_delgado_santa_fe_mail_manifest', title: 'Sub-Portico A60G Toledo Scale & 14.2 kg Legal Pads', summary: 'Miller’s 14.2 kg canary legal-pad bundle and Lamson Drop T-140F staged for New Santa Fe Packet Skiff #7.' },
  a60g_sfe_capsule_dropped: { badge: 'LV A · RM A60G', floor: 'A', room: 'A60G', pinX: 153.80, pinZ: -2.65, docId: 'a60g_delgado_santa_fe_mail_manifest', title: 'Lamson Custody Capsule #7-SFE Released (A60G)', summary: 'Sub-Portico Drop T-140F released brass Custody Capsule #7-SFE beside Miller’s 14.2 kg legal-pad bundle.' },
  shaft380_pod4_unlatch_observed: { badge: 'FL 3 · RM 319H', floor: '3', room: '319H', pinX: -102.95, pinZ: -3.65, docId: 'shaft380_pod4_quorum_unlatch_tag', title: 'Shaft 380 Discovery Pod 4 Magnetic Unlatch Pedestal', summary: 'Both red crane safety pins pulled per unanimous 5–0 Quorum rider; Pod 4 fuelled at 2,400 PSI.' },
  shaft380_zero_drift_corridor_verified: { badge: 'FL 3 · RM 319H', floor: '3', room: '319H', pinX: -102.95, pinZ: -3.65, docId: 'shaft380_pod4_quorum_unlatch_tag', title: 'Pod Bay 4 Zero-Drift Umbilical Corridor Verified', summary: 'Pod 4’s exterior launch corridor reads 0.000 mm/s hull shear under 4/4 harmonic custody.' },
  foyer_176_berth_observed: { badge: 'FL 1 · BH 176', floor: '1', room: '176', pinX: 152.72, pinZ: -1.70, title: 'East Portico Fresnel Harbor Pedestal Observed', summary: 'Sato’s 03:43 auto-clear latch holds Collar Berth #1 waiting on 4/4 harmonic relays.' },
  miller_grad_application_seen: { badge: 'FORM 140-G · ADMISSIONS', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, docId: 'miller_portico_grad_application', title: 'Form 140-G Graduate Application (J. H. Miller · “Tenure.”)', summary: 'Recovered Prof. J. H. Miller’s application for first-year doctoral residency (“Interval since last degree: Tenure.”) seeking a reference from the BH 161D graduate fellow.' },
  cosmotheoros_miller_slip_seen: { badge: 'HUNT RESERVE · QB54 .H98', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, docId: 'cosmotheoros_hunt_reserve_slip', title: 'Cosmotheoros Course-Reserve Slip (Borrower: J. H. Miller)', summary: 'Huygens’s 1698 Cosmotheoros lists J. H. Miller (Porter 208D) as last borrower: “Faculty loan expires on evacuation — how long may a student keep it?”' },
  miller_208d_grad_app_discussed: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, docId: 'miller_portico_grad_application', title: 'Residency & Reference Conversation With Prof. Miller (208D)', summary: 'Miller set down his tuning screwdriver to discuss Form 140-R, Skiff #7’s two berths, and whether he should enroll as a graduate student so you can leave.' },
  bh161d_mug_tally_seen: { badge: 'FL 1 · BH 161D', floor: '1', room: '161D', pinX: 147.55, pinZ: -16.95, title: 'Crimson Mug Tally (“Your turn. I did the last six. — M.L.”)', summary: 'Found M. Lindqvist’s six-stroke pencil tally and tiny samovar sketch tucked beneath the warm crimson mug beside your couch.' },
  bh161d_poured_lindqvist_tea: { badge: 'FL 1 · BH 161D', floor: '1', room: '161D', pinX: 144.48, pinZ: -17.55, title: 'Poured Second Cup From Graduate Lounge Samovar', summary: 'Filled a fresh porcelain teacup from the copper samovar behind the bookcase and set it steaming beside your crimson mug.' },
  w3vc_446g_lindqvist_tea_replied: { badge: 'FL 4 · RM 446G', floor: '4', room: '446G', pinX: 96.36, pinZ: 5.10, title: 'Guard-Key Exchange With M. Lindqvist (“SEVEN. I COUNTED.”)', summary: 'Keyed “I made yours.” across the Cassini gap on 446G’s guard link; after a two-second pause, Lindqvist tapped back: “SEVEN. I COUNTED. I’M GLAD YOU’RE AWAKE.”' },
  pod4_208d_window_three_blinks: { badge: 'EVA POD 4 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: 'Three-Blink Reply From Porter 208D Corner Window', summary: 'Flashing EVA Pod 4’s headlamps twice toward Porter 208D’s warm corner window drew two blinks back—and on a second flash, an unmistakable third blink.' },
  miller_208d_window_three_discussed: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: 'Miller’s Bench Knock & Window Recognition (“Considerably closer…”)', summary: 'After answering your two knocks on the 208D bench with a familiar third tap, Prof. Miller looked up beneath his orange cap: “Oh. You’re considerably closer than I estimated.”' },
  miller_208d_bench_knock_tested: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: 'Two-Knock Rhythm on Porter 208D Workbench', summary: 'Knocking twice on the oak bench in Porter 208D drew two quiet taps back from Prof. Miller—followed, just as you pulled away, by a third.' },
  miller_208d_first_author_tap: { badge: 'FL 2 · PH 208D', floor: '2', room: '208D', pinX: -79.32, pinZ: 38.42, title: 'First Author on Miller’s Yellow Legal Pad', summary: 'When you supplied the third tap on Porter 208D’s oak workbench, Prof. Miller drew a line above his own name on the yellow pad: “You’re first author. You started it.”' },
  foyer_176_skiff_beacon_lit: { badge: 'FL 1 · BH 176', floor: '1', room: '176', pinX: 152.72, pinZ: -1.70, docId: 'foyer_176_east_forecourt_berth_card', title: 'East Portico Fresnel Harbor Lantern Lit Green', summary: 'Caged Hornbostel harbor lens switched from amber standby to emerald lock on Azimuth 088° East.' },
  chapter1_custody_complete: { badge: 'HARBOR LOCK GREEN', floor: '1', room: '176', pinX: 152.72, pinZ: -1.70, docId: 'foyer_176_east_forecourt_berth_card', title: 'Collar Berth #1 Green — Packet Skiff #7 Harbor Clearance', summary: 'East Portico Fresnel beacon lit green on Azimuth 088° East under 4/4 harmonic lock (see Thread I & II above or re-read the berth record for verified vs. still-open leads).' },
  // Station Apparatus & Archival Bench Notes (All 8 Decks)
  seismo_c1_guillotine_trace: { badge: 'LV C · RM C1', floor: 'C', room: 'C1', pinX: -95.60, pinZ: -25.40, docId: 'seismo_c1_guillotine_recoil_record', title: 'Bosch–Omori Separation Seismograph Recoil Strip (C1)', summary: 'Triangulated the STA. 3+80 N steam-tunnel guillotine shear distance from P-to-S bedrock arrival lag.' },
  wheatstone_c1_ln_note: { badge: 'LV C · RM C1', floor: 'C', room: 'C1', pinX: -88.90, pinZ: -29.80, docId: 'wheatstone_c1_leeds_northrup_assay', title: 'Leeds & Northrup Wheatstone Bridge Trunk Assay (C1)', summary: 'Balanced the D’Arsonval mirror null across the mineral-insulated C2–B33 bedrock reference loop.' },
  flume_b7_flood_commission_memo: { badge: 'LV B · RM B7', floor: 'B', room: 'B7', pinX: -136.00, pinZ: 26.20, docId: 'flume_b7_harold_thomas_flood_memo', title: 'Harold A. Thomas Hydraulic Flume Standing Jump (B7)', summary: 'Stabilized the Froude hydraulic jump inside the glass-walled Monongahela weir channel.' },
  vacjar_b52_nichols_note: { badge: 'LV B.5 · RM B52', floor: 'B.5', room: 'B52', pinX: -103.20, pinZ: -41.90, docId: 'vacjar_b52_nichols_stern_foreline_memo', title: 'Nichols & Hull Foreline Torsion-Vane Assay (B52)', summary: 'Verified Knudsen molecular-vacuum hold-off and photon-recoil torsion balance on the B6 backing line.' },
  pluto_a7c_sonar_log: { badge: 'LV A · RM A7C', floor: 'A', room: 'A7C', pinX: -152.60, pinZ: 36.80, docId: 'pluto_a7c_custodian_occupancy_log', title: '1983 CMU “Pluto” Rover Occupancy-Grid Log (A7C)', summary: 'Reconciled 49 kHz Polaroid sonar range echoes against 34 cm sliding stereo disparity.' },
  pdp11_a55a_hydra_note: { badge: 'LV A · RM A55A', floor: 'A', room: 'A55A', pinX: 119.10, pinZ: 35.10, docId: 'pdp11_a55a_wulf_bell_cmmp_memo', title: 'C.mmp / PDP-11/45 HYDRA Relocation Memo (A55A)', summary: 'Verified Pc-07’s 03:30:04 local A27B maintenance-access bit in shared mailbox Mp-13 across Wulf & Bell’s 16×16 crossbar.' },
  chladni_107h_zener_note: { badge: 'FL 1 · RM 107H', floor: '1', room: '107H', pinX: -117.76, pinZ: 27.08, docId: 'chladni_107h_clarence_zener_assay', title: 'Clarence Zener Internal-Friction & Chladni Assay (107H)', summary: 'Matched Chladni sand-node eigenmodes on the phosphor-bronze tuning-fork alloy plate.' },
  registrar_140f_charter_slip: { badge: 'FL 1 · RM 140F', floor: '1', room: '140F', pinX: 51.88, pinZ: 30.80, docId: 'registrar_140f_twin_campus_custody_slip', title: 'Registrar Lamson Twin-Campus Custody Receipt (140F)', summary: 'Routed pneumatic carrier #19 and recovered the stamped Baker–Porter / Hamerschlag custody receipt.' },
  moniac_222d_gsia_memo: { badge: 'FL 2 · RM 222D', floor: '2', room: '222D', pinX: -70.00, pinZ: 33.48, docId: 'moniac_222d_gsia_stabilization_memo', title: 'MONIAC-IX GSIA Hydraulic Stabilization Memo (222D)', summary: 'Balanced Phillips’s water-integrator sluices to hold macroeconomic equilibrium head.' },
  albion_233a_garnett_colophon: { badge: 'FL 2 · RM 233A', floor: '2', room: '233A', pinX: 15.90, pinZ: -9.09, docId: 'albion_233a_porter_garnett_colophon', title: 'Porter Garnett Laboratory Press Indenture Proof (233A)', summary: 'Pulled a Whatman rag proof revealing the woven 2 · 3 · 5 · 7 · 11 : 13 twin-campus watermark.' },
  lt_321_l4_subgoal: { badge: 'FL 3 · RM 321', floor: '3', room: '321', pinX: -75.80, pinZ: -8.95, docId: 'lt_321_ipl_v_orbital_subgoal_trace', title: '1956 Logic Theorist IPL-V Prime-Cadence Proof (321)', summary: 'Chained Simon, Newell & Shaw’s detachment/chaining rules to derive the prime pointer sequence.' },
  tachisto_332p_chunking_slip: { badge: 'FL 3 · RM 332P', floor: '3', room: '332P', pinX: 5.40, pinZ: 32.20, docId: 'tachisto_332p_perceptual_chunking_slip', title: 'Dodge Mirror-Tachistoscope Chunking Protocol (332P)', summary: 'Measured brief-exposure perceptual chunk capacity in the South Glass Psychology Pavilion.' },
  lisp_340a_actr_note: { badge: 'FL 3 · BH 340A', floor: '3', room: '340A', pinX: 57.58, pinZ: 34.32, docId: 'lisp_340a_anderson_fahlman_memo', title: 'SPICE Lisp / ACT-R Blueprint Memory Trace (340A)', summary: 'Retrieved archival chunk :CUPOLA-1912-DWG above threshold τ, surfacing a candidate blueprint model to test physically.' },
  interferometer_436d_brashear_note: { badge: 'FL 4 · RM 436D', floor: '4', room: '436D', pinX: 35.80, pinZ: -11.10, docId: 'interferometer_436d_brashear_michelson_memo', title: 'Brashear–Michelson Zero-OPD Fringe Assay (436D)', summary: 'Locked the white-light achromatic central fringe on the folded-arm optical bench.' },
};

const HARMONIC_RELAY_LEADS = [
  { relayId: 'relay_phil', id: 'lead_relay_phil', floor: '1', room: '145C', shortTitle: 'Relay D4 · Philosophy BH 145C', badge: 'FL 1 · BH 145C', pinX: 87.05, pinZ: -24.45 },
  { relayId: 'relay_stat', id: 'lead_relay_stat', floor: '1', room: '132',  shortTitle: 'Relay F#4 · Statistics PH 132', badge: 'FL 1 · PH 132',  pinX: 4.18,  pinZ: 8.42 },
  { relayId: 'relay_eng',  id: 'lead_relay_eng',  floor: 'A', room: 'A27B', shortTitle: 'Relay A4 · Engineering PH A27B', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -10.15 },
  { relayId: 'relay_hist', id: 'lead_relay_hist', floor: '2', room: '254',  shortTitle: 'Relay D5 · Archive BH 254',     badge: 'FL 2 · BH 254',  pinX: 103.98, pinZ: 12.68 },
];

const RECORD_FOLLOW_LEADS = {
  evacuation_warden_wakeup_161d: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC 04:00 Tape', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  w3vc_severance_tape_garbled: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
  ],
  w3vc_severance_tape_decoded: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
  ],
  w3vc_446g_tug3_all_clear_ack: [
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
  ],
  b6_simpson_hyperfine_group_delay_log: [
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC 04:00 Tape', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
  ],
  a27b_mestrovic_quarterly_tine_docket: [
    { id: 'lead_relay_hist', relayId: 'relay_hist', floor: '2', room: '254', shortTitle: 'Relay D5 · Archive BH 254', badge: 'FL 2 · BH 254', pinX: 103.98, pinZ: 12.68 },
    { id: 'lead_relay_phil', relayId: 'relay_phil', floor: '1', room: '145C', shortTitle: 'Relay D4 · Philosophy BH 145C', badge: 'FL 1 · BH 145C', pinX: 87.05, pinZ: -24.45 },
    { id: 'lead_relay_stat', relayId: 'relay_stat', floor: '1', room: '132', shortTitle: 'Relay F#4 · Statistics PH 132', badge: 'FL 1 · PH 132', pinX: 4.18, pinZ: 8.42 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  bh254_sato_east_stair_slip: [
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  bh145c_lindqvist_screening_note: [
    { id: 'lead_relay_stat', relayId: 'relay_stat', floor: '1', room: '132', shortTitle: 'Relay F#4 · Statistics PH 132', badge: 'FL 1 · PH 132', pinX: 4.18, pinZ: 8.42 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Service Cart', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  ph132_degroot_kadane_margin_slip: [
    { id: 'lead_relay_phil', relayId: 'relay_phil', floor: '1', room: '145C', shortTitle: 'Relay D4 · Philosophy BH 145C', badge: 'FL 1 · BH 145C', pinX: 87.05, pinZ: -24.45 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
  ],
  quorum_319h_evacuation_minutes: [
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Service Cart', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
  ],
  chronograph_319_l4_reply_ledger: [
    { id: 'lead_319h_quorum', floor: '3', room: '319H', shortTitle: 'Room 319H Quorum Ballot', badge: 'FL 3 · RM 319H', pinX: -101.60, pinZ: -1.58 },
    { id: 'lead_b33_riser', floor: 'B', room: 'B33', shortTitle: 'Basement B33 Coincidence Gate', badge: 'LV B · RM B33', pinX: -114.34, pinZ: -2.61 },
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
  ],
  miller_208d_coupled_automata_working_paper: [
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'lead_a60g_mail', floor: 'A', room: 'A60G', shortTitle: 'Sub-Portico A60G Mail Scale', badge: 'LV A · RM A60G', pinX: 153.80, pinZ: -2.65 },
  ],
  b48_watch_engineer_inclined_chord_folio: [
    { id: 'lead_b50_locker', floor: 'B.5', room: 'B50', shortTitle: 'Mezzanine B50 Severance Locker', badge: 'LV B.5 · RM B50', pinX: -100.40, pinZ: -34.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  b50_scaife_severance_locker_log: [
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
    { id: 'lead_b33_riser', floor: 'B', room: 'B33', shortTitle: 'Basement B33 Coincidence Gate', badge: 'LV B · RM B33', pinX: -114.34, pinZ: -2.61 },
  ],
  c2_hamerschlag_passive_cupola_dossier: [
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'lead_434_refractor', floor: '4', room: '434', shortTitle: 'Attic 434 Brashear Refractor', badge: 'FL 4 · RM 434', pinX: -1.20, pinZ: 3.44 },
  ],
  bh360a_hornbostel_muster_ledger: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
  ],
  orb_219_standing_wave_sightline_record: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
  ],
  b33_milnes_coincidence_gate_card: [
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
  ],
  brashear_434_keeler_plate_envelope: [
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  bh259_whipple_bolide_ledger: [
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
    { id: 'lead_a60g_mail', floor: 'A', room: 'A60G', shortTitle: 'Sub-Portico A60G Mail Scale', badge: 'LV A · RM A60G', pinX: 153.80, pinZ: -2.65 },
  ],
  a60g_delgado_santa_fe_mail_manifest: [
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
    { id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 },
  ],
  shaft380_pod4_quorum_unlatch_tag: [
    { id: 'lead_319h_quorum', floor: '3', room: '319H', shortTitle: 'Room 319H Quorum Ballot', badge: 'FL 3 · RM 319H', pinX: -101.60, pinZ: -1.58 },
    { id: 'lead_b50_locker', floor: 'B.5', room: 'B50', shortTitle: 'Mezzanine B50 Severance Locker', badge: 'LV B.5 · RM B50', pinX: -100.40, pinZ: -34.20 },
  ],
  lt_321_ipl_v_orbital_subgoal_trace: [
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  lisp_340a_anderson_fahlman_memo: [
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  pdp11_a55a_wulf_bell_cmmp_memo: [
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  albion_233a_porter_garnett_colophon: [
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  registrar_140f_twin_campus_custody_slip: [
    { id: 'lead_a60g_mail', floor: 'A', room: 'A60G', shortTitle: 'Sub-Portico A60G Mail Scale', badge: 'LV A · RM A60G', pinX: 153.80, pinZ: -2.65 },
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
  ],
  seismo_c1_guillotine_recoil_record: [
    { id: 'lead_b50_locker', floor: 'B.5', room: 'B50', shortTitle: 'Mezzanine B50 Severance Locker', badge: 'LV B.5 · RM B50', pinX: -100.40, pinZ: -34.20 },
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
  ],
  wheatstone_c1_leeds_northrup_assay: [
    { id: 'lead_c2_cupola', floor: 'C', room: 'C2', shortTitle: 'Vault C2 1912 Cupola Section', badge: 'LV C · RM C2', pinX: -86.42, pinZ: -15.48 },
    { id: 'lead_b33_riser', floor: 'B', room: 'B33', shortTitle: 'Basement B33 Coincidence Gate', badge: 'LV B · RM B33', pinX: -114.34, pinZ: -2.61 },
  ],
  flume_b7_harold_thomas_flood_memo: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'lead_b33_riser', floor: 'B', room: 'B33', shortTitle: 'Basement B33 Coincidence Gate', badge: 'LV B · RM B33', pinX: -114.34, pinZ: -2.61 },
  ],
  vacjar_b52_nichols_stern_foreline_memo: [
    { id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 },
    { id: 'lead_b50_locker', floor: 'B.5', room: 'B50', shortTitle: 'Mezzanine B50 Severance Locker', badge: 'LV B.5 · RM B50', pinX: -100.40, pinZ: -34.20 },
  ],
  pluto_a7c_custodian_occupancy_log: [
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
  ],
  chladni_107h_clarence_zener_assay: [
    { id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B Reed Board', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  moniac_222d_gsia_stabilization_memo: [
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
  ],
  tachisto_332p_perceptual_chunking_slip: [
    { id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 },
    { id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 },
  ],
  interferometer_436d_brashear_michelson_memo: [
    { id: 'lead_434_refractor', floor: '4', room: '434', shortTitle: 'Attic 434 Brashear Refractor', badge: 'FL 4 · RM 434', pinX: -1.20, pinZ: 3.44 },
    { id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC 04:00 Tape', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 },
    { id: 'lead_b48_blueprint', floor: 'B.5', room: 'B48', shortTitle: 'Mezzanine B48 Chord Blueprint', badge: 'LV B.5 · RM B48', pinX: -98.18, pinZ: -17.20 },
  ],
  miller_portico_grad_application: [
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
    { id: 'lead_140f_registrar', floor: '1', room: '140F', shortTitle: 'Registrar Vault 140F', badge: 'FL 1 · RM 140F', pinX: 51.88, pinZ: 30.80 },
    { id: 'lead_a60g_mail', floor: 'A', room: 'A60G', shortTitle: 'Sub-Portico A60G Mail Scale', badge: 'LV A · RM A60G', pinX: 153.80, pinZ: -2.65 },
  ],
  cosmotheoros_hunt_reserve_slip: [
    { id: 'miller_208d', floor: '2', room: '208D', shortTitle: 'John Miller’s Lab', badge: 'FL 2 · PH 208D', pinX: -79.32, pinZ: 38.42 },
    { id: 'lead_140f_registrar', floor: '1', room: '140F', shortTitle: 'Registrar Vault 140F', badge: 'FL 1 · RM 140F', pinX: 51.88, pinZ: 30.80 },
  ],
};

class BakerPorterGame {
  constructor() {
    this._bootT0 = performance.now();
    this.telemetry = new UsageTelemetry();
    this._jsErrorCount = 0;
    this._visitedRooms = new Set();
    this._lastLoggedRoomKey = '';
    this._lastLoggedRoomId = '';
    this._roomEnteredAt = 0;
    this._floorChangeTimes = [];
    this._stuckAnchorInit = false;
    this._stuckAnchorX = 0;
    this._stuckAnchorZ = 0;
    this._stuckElapsed = 0;
    this._lastStuckReportAt = -30000;
    this._fpsWindowStart = performance.now();
    this._fpsFrames = 0;
    this._lastLowFpsAt = -60000;
    this._lastExitBeaconAt = -10000;
    this._pointerUnlockAt = -5000;
    this._dprReduced = false;
    this._contextLost = false;
    this._contextHalted = false;
    this._ctxLossTimes = [];
    this._lastCtxLostTelemetryAt = -30000;
    this._lastCtxRestoredTelemetryAt = -30000;
    this._ctxRestoreTimer = null;

    this.canvas = document.getElementById('game-canvas');
    // Phones/tablets and Safari/WebKit get conservative GPU & Canvas2D memory defaults
    // (avoids macOS Safari's 'high-performance' Metal GPU-switch context-loss loop)
    this.isTouch = isTouchDevice();
    this.isSafari =
      typeof navigator !== 'undefined' &&
      /safari/i.test(navigator.userAgent || '') &&
      !/chrome|chromium|crios|fxios|edgios|android/i.test(navigator.userAgent || '');
    this.isSmallViewport = Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 440;
    document.body.classList.toggle('touch', this.isTouch);
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: !this.isTouch && !this.isSafari,
        powerPreference: (this.isTouch || this.isSafari) ? 'default' : 'high-performance',
      });
    } catch (err) {
      const statusEl = document.getElementById('loading-status');
      if (statusEl) {
        statusEl.classList.add('warn');
        statusEl.textContent =
          'WebGL 3D rendering is disabled in this browser (for example, Tor Browser’s “Safer” or “Safest” security level). Switch your browser’s Shield / Security Level to Standard and reload to enter Baker–Porter Station.';
      }
      this.telemetry.send('webgl_unavailable', {
        msg: String(err?.message || err),
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
      this.stationFull = false;
      this.isCMU = false;
      this.statusPollTimer = null;
      this._startTitleStatusPolling();
      return;
    }
    // Skip synchronous gl.getProgramParameter/getProgramInfoLog shader stalls & lost-context null crashes
    this.renderer.debug.checkShaderErrors = false;
    this._gpuSummary = this._getGpuSummary();
    this.isIntegratedGpu = /\b(intel\b(?!.*\barc\b)|uhd graphics|hd graphics|iris|swiftshader|llvmpipe|mesa|microsoft basic render|software)/i.test(
      this._gpuSummary
    );
    this._perfTier = (this.isTouch || this.isIntegratedGpu) ? 1 : 0;
    this._dprReduced = this._perfTier >= 1;
    this._animFrameParity = 0;
    this._lastCullX = NaN;
    this._lastCullZ = NaN;
    this._lastCullRoomId = '';
    this._lastCullTier = -1;
    this._lightCandidatesScratch = [];
    this._targetPixelRatio = () => {
      if (this._perfTier >= 2) return this.isSmallViewport ? 0.75 : 0.85;
      if (this._perfTier === 1 || this._dprReduced) return 1.0;
      const raw = window.devicePixelRatio || 1;
      if (this.isTouch) return this.isSmallViewport ? 1.0 : Math.min(raw, 1.25);
      return Math.min(raw, 1.5);
    };
    this.renderer.setPixelRatio(this._targetPixelRatio());
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#04060d');
    // Subtle Myst-like warm atmospheric haze inside the long corridors (Solar system has fog:false so planets stay crystal clear!)
    this.scene.fog = new THREE.FogExp2('#1c1610', 0.0115);

    this.camera = new THREE.PerspectiveCamera(68, window.innerWidth / window.innerHeight, EXTERIOR_ORBIT_NEAR, 1250);
    this.camera.rotation.order = 'YXZ';

    // Warm Myst-style ambient + hemisphere interior lighting + player brass lantern
    this.hemiLight = new THREE.HemisphereLight('#ffe7c2', '#523c28', 0.92);
    this.ambientLight = new THREE.AmbientLight('#4a3c2e', 0.55);
    this.scene.add(this.hemiLight);
    this.scene.add(this.ambientLight);

    this.playerLantern = new THREE.PointLight('#ffcf86', 1.65, 18, 1.5);
    this.scene.add(this.playerLantern);
    // Keep inspectLight off-scene as a highest-priority virtual candidate driven by _lightPool!
    this.inspectLight = new THREE.PointLight('#fff0d2', 0, 4.8, 1.35);

    // Fixed-size spatial PointLight pool (6 on discrete desktop, 3 on integrated/touch) so distant corridor/room
    // lights never inflate per-fragment PBR shader light loops and NUM_POINT_LIGHTS stays constant while walking!
    this._lightPool = [];
    for (let i = 0; i < 6; i++) {
      const pt = new THREE.PointLight('#ffcf84', 0, 22, 1.55);
      pt.position.set(0, -9999, 0);
      this.scene.add(pt);
      this._lightPool.push(pt);
    }
    this._syncLightPoolSize();

    // Baseline lighting & fog palette (decays smoothly back here after shared atmospheric minigames)
    this._baseAtmo = {
      hemiSky: new THREE.Color('#ffe7c2'),
      hemiGround: new THREE.Color('#523c28'),
      hemiInt: 0.92,
      ambCol: new THREE.Color('#4a3c2e'),
      ambInt: 0.55,
      fogCol: new THREE.Color('#1c1610'),
      fogDens: 0.0115,
      lanternCol: new THREE.Color('#ffcf86'),
      lanternInt: 1.65,
    };
    this._atmoScratchA = new THREE.Color();
    this._atmoScratchB = new THREE.Color();
    this._lastAtmoHudSync = 0;
    this._lastMgUiSync = 0;
    this._mgBoundActions = [];

    this.textures = createTextures();
    this.solarSystem = createSolarSystem(this.scene, this.textures);
    this.sound = new SoundEngine();
    this.savedTraveler = readTravelerCookie();
    this.liftFloors = {
      baker_east: '1',
      porter_west: '1',
      adamson_lift: '1',
    };
    this._liftSummons = new Map();
    this.isReturningTraveler = Boolean(this.savedTraveler && Number(this.savedTraveler.n || 0) >= 1);
    this.travelerVisits = Number(this.savedTraveler?.n || 0);
    this.travelerName = String(this.savedTraveler?.nm || '').replace(/[\r\n\t]/g, ' ').trim().slice(0, 28);
    this.peerNames = new Map();
    this._lastCookieSaveAt = 0;

    this.achievements = new AchievementSystem(this.sound, this.telemetry);
    this.achievements.onOpenModalRequest = () => this.toggleBadgesModal();
    this.achievements.onStateChange = () => this._saveTravelerCookie();

    this.world = null;
    this.building = null;
    this.props = null;
    this.shadows = null;
    this.collab = new StationCollabStore();
    this.collab.onEffectChange((fx, fromSelf) => {
      if (!fromSelf && fx && fx.toast && this.started) {
        this.showToast(fx.toast);
        if (this.sound?.playHarmonicChord) this.sound.playHarmonicChord(1);
      }
      this._updateAtmosphere(0, true);
    });
    this.collab.onLiftSync((lifts) => {
      if (!lifts || typeof lifts !== 'object') return;
      for (const [lid, fl] of Object.entries(lifts)) {
        if (!lid || !fl) continue;
        this.liftFloors[lid] = fl;
        if (this.props?.setLiftFloor) this.props.setLiftFloor(lid, fl);
      }
    });
    this._activeChalkBoardId = null;
    this._chalkState = {
      mode: 'draw',
      color: 0,
      lastChalkColor: 0,
      width: 2,
      fontSize: 2,
      textX: 140,
      textY: 220,
      drawing: false,
      pts: [],
    };
    this.floorFetchPromises = new Map();
    this.lastShadowHudUpdate = 0;

    this.activeFloorId = '1';
    this.activeBuilding = null;
    this.activeProps = null;
    this._floorReqId = 0;
    this._changingFloor = false;
    this._changingTargetFloor = null;
    this._on380CabRoof = false;
    this._roofFallVel = 0;
    this._roofAirborne = false;
    this._roofZoneTag = '';
    this._curtainTimers = [];
    this._lastMinimapDraw = 0;

    // Pre-allocated scratch vectors (zero per-frame GC churn!)
    this._fwdVec = new THREE.Vector3();
    this._rightVec = new THREE.Vector3();
    this._moveVec = new THREE.Vector3();
    this._podLocalEye = new THREE.Vector3();

    this.podFlight = {
      active: false,
      vel: new THREE.Vector3(),
      autoHome: false,
      headlamps: true,
      clawTimer: 0,
      lastRcsSoundAt: 0,
      lastBumpAt: 0,
      vertBtn: 0,
    };
    this._evaVisiblePropFloors = new Set();
    this._lastEvaShadowFloor = '';

    // Player state (set from world.spawn on load — BH 161D Dietrich Graduate Lounge facing Saturn!)
    this.pos = new THREE.Vector3(146.55, EYE_HEIGHT, -17.15);
    this.yaw = 0.38;
    this.pitch = 0.04;
    this.bobPhase = 0;

    this.started = false;
    this.pointerLocked = false;
    this.isDragging = false;
    this.lastMouse = { x: 0, y: 0 };
    this.keys = new Set();
    this.machineryBoost = 1.0;

    this.nearestInteract = null;
    this.currentRoom = null;
    this.mapViewFloor = '1';
    this.toastTimer = 0;
    this.stairCooldown = 0;
    this.stairElevOffset = 0;
    this.stairArmed = true;
    this._shaftDrop = null;
    this.worldReady = false;
    this.stationFull = false;
    this.isCMU = false;
    this.idleLimitMs = 30 * 60 * 1000;
    this.lastActivityAt = performance.now();
    this.hadRecentInput = false;
    this.statusPollTimer = null;
    this.activeRelays = new Set();
    this.foundJournals = new Set();
    this.foundLetters = new Set();
    this.discoveries = new Set();
    this.pinnedHighlight = null;
    this.millerResidencyChoice = 'unsigned';
    this._getCanonicalStationDoc = getCanonicalStationDoc;
    this._loadInvestigationState();
    this._floorChangedInAction = false;
    this._lastStatusSnapshot = null;
    this._allowHoverLook = false;
    this._hoverMouseInit = false;
    this._hoverLastMouse = { x: 0, y: 0 };
    this._wakeUpProgress = 1.0;
    this._onboardActive = false;
    this._onboardDone = false;
    this._onboardLookDelta = 0;
    this._onboardStartPos = { x: 0, z: 0 };
    this.inspectState = {
      active: false,
      closing: false,
      blend: 0,
      item: null,
      fx: 0,
      fy: 0,
      fz: 0,
      baseAz: 0,
      basePitch: -0.14,
      baseDist: 0.88,
      orbitYaw: 0,
      orbitPitch: 0,
      zoomMul: 1.0,
      camPos: new THREE.Vector3(),
      camYaw: 0,
      camPitch: 0,
    };

    // Proximity shadow messaging state
    this.selfGhostId = 0;
    this.chatOpen = false;
    this.activeChatPeerId = null;
    this.chatThreads = new Map(); // peerId -> Array<{ fromMe, text }>
    this.unreadPeers = new Map(); // peerId -> lastPreviewText
    this._lastChatUiSync = 0;

    this._initFloatingDust();
    this._bindEvents();
    this._initCollabModals();
    this.touch = new TouchControls(this.canvas, {
      onLook: (dYaw, dPitch) => {
        if (!this.started || this._isModalOpen()) return;
        if (this.inspectState.active) {
          this.inspectState.orbitYaw = Math.max(-1.25, Math.min(1.25, this.inspectState.orbitYaw - dYaw * 1.1));
          this.inspectState.orbitPitch = Math.max(-0.52, Math.min(0.42, this.inspectState.orbitPitch - dPitch * 0.9));
          this.hadRecentInput = true;
          return;
        }
        this.yaw -= dYaw;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dPitch));
        this.hadRecentInput = true;
        this._recordOnboardingLook(Math.abs(dYaw) + Math.abs(dPitch));
      },
      onActivity: () => {
        this.lastActivityAt = performance.now();
        this.sound.init();
      },
      isBlocked: () => this._isModalOpen() || this._isTypingInInput(),
    });
    this.idleCheckTimer = setInterval(() => {
      if (this.started && !this.isCMU && (performance.now() - this.lastActivityAt > this.idleLimitMs)) {
        this._returnToMainScreen('Returned to the main screen after 30 minutes of stillness.');
      }
    }, 15000);
    this._startTitleStatusPolling();
    this._syncReturningTravelerUI();
    this._loadWorld();
  }

  _getEnterButtonLabel() {
    if (this.isReturningTraveler) {
      const fid = this.savedTraveler?.f || this.activeFloorId || '1';
      const rm = this.savedTraveler?.r ? ` · Room ${this.savedTraveler.r}` : '';
      return `Resume on Floor ${fid}${rm}`;
    }
    return 'Wake Up in the Grad Lounge';
  }

  _loadInvestigationState() {
    if (!this.savedDocs) this.savedDocs = new Map();
    this._guideTab = this._guideTab || 'directory';
    this._fieldJournalsCatalog = typeof FIELD_JOURNALS !== 'undefined' ? FIELD_JOURNALS : (this._fieldJournalsCatalog || null);
    this._getCanonicalStationDoc =
      typeof getCanonicalStationDoc !== 'undefined' ? getCanonicalStationDoc : (this._getCanonicalStationDoc || null);
    try {
      if (typeof localStorage === 'undefined') return;
      const raw = localStorage.getItem('bp_investigation_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          for (const id of (parsed.relays || [])) if (typeof id === 'string' && id) this.activeRelays.add(id);
          for (const id of (parsed.journals || [])) if (typeof id === 'string' && id) this.foundJournals.add(id);
          for (const id of (parsed.letters || [])) if (typeof id === 'string' && id) this.foundLetters.add(id);
          for (const id of (parsed.discoveries || [])) if (typeof id === 'string' && id) this.discoveries.add(id);
          if (this._visitedRooms && Array.isArray(parsed.visitedRooms)) {
            for (const rk of parsed.visitedRooms) if (typeof rk === 'string' && rk) this._visitedRooms.add(rk);
          }
          if (
            typeof parsed.millerResidencyChoice === 'string' &&
            (parsed.millerResidencyChoice === 'recommend' ||
              parsed.millerResidencyChoice === 'self_first_term' ||
              parsed.millerResidencyChoice === 'unsigned')
          ) {
            this.millerResidencyChoice = parsed.millerResidencyChoice;
          }
          if (
            parsed.pinnedHighlight &&
            typeof parsed.pinnedHighlight === 'object' &&
            typeof parsed.pinnedHighlight.id === 'string' &&
            typeof parsed.pinnedHighlight.floor === 'string' &&
            Number.isFinite(parsed.pinnedHighlight.pinX) &&
            Number.isFinite(parsed.pinnedHighlight.pinZ)
          ) {
            this.pinnedHighlight = {
              id: parsed.pinnedHighlight.id,
              floor: parsed.pinnedHighlight.floor,
              room: String(parsed.pinnedHighlight.room || ''),
              shortTitle: String(parsed.pinnedHighlight.shortTitle || 'Pinned Lead'),
              badge: String(parsed.pinnedHighlight.badge || `FL ${parsed.pinnedHighlight.floor}`),
              pinX: parsed.pinnedHighlight.pinX,
              pinZ: parsed.pinnedHighlight.pinZ,
            };
          }
        }
      }
      const rawDocs = localStorage.getItem('bp_investigation_docs_v1');
      if (rawDocs) {
        const docsArr = JSON.parse(rawDocs);
        if (Array.isArray(docsArr)) {
          for (const doc of docsArr) {
            if (doc && typeof doc.id === 'string') this.savedDocs.set(doc.id, doc);
          }
        }
      }
      if (this.sound && this.activeRelays.size > 0) {
        this.sound.setHarmonicCount(this.activeRelays.size);
      }
      const refreshed = Boolean(this._refreshDynamicSavedDocs?.());
      if (refreshed) {
        this._saveInvestigationState?.();
      }
      this._syncNotebookTabCount?.();
      this._updateBreadcrumbHUD?.();
    } catch (_) {
      /* ignore unavailable storage */
    }
  }

  _buildDynamicStationDoc(docId) {
    const has = (id) => this.hasDiscovery(id);
    if (docId === 'foyer_176_east_forecourt_berth_card') {
      const hasTest319 = has('chronograph_319_hypothesis_tested');
      const hasObsLock = has('chronograph_319_p13_locked') || has('c2_sympathetic_jar_verified') || has('miller_208d_coop_verified');
      const hasA27B = has('a27b_polishing_docket');
      const hasSatoSlip = has('bh254_sato_slip_read');
      const hasSatoStool = has('bh254_sato_clamp_stool');
      const hasQuorum = has('quorum_319h_ballot_plate');
      const hasHistOrigin = hasA27B || hasQuorum;
      const hasB6 = has('b6_hyperfine_lag_plate') || has('b6_chronometer_equalized');
      const hasW3vc = has('w3vc_severance_log');
      const has219 = has('orb_219_aperture_witnessed');

      let l4Para = '';
      if (hasTest319 && hasA27B) {
        l4Para = `1. VERIFIED GATE MECHANISM & CONFIRMED 03:30 MAINTENANCE CLAMPS: Your live D5 gate intervention in Suite 319 confirmed that damping any single fork blanks p5 = 11 and silences passive L4 return p6 = 13—explaining how Mestrovic’s 03:30 A4 buffing clamp in PH A27B first cut off L4’s reply (followed by Sato’s 03:31 D5 clamp in BH 254) and triggered ${hasQuorum ? 'the 03:49 4–1 evacuation vote' : 'the Directive 219-Omega evacuation'}.`;
      } else if (hasTest319 && hasQuorum && hasSatoSlip) {
        l4Para = '1. VERIFIED GATE MECHANISM, 03:30 A4-FIRST SEQUENCE & CONFIRMED BUFFING CLAMPS: Your live D5 gate intervention in Suite 319, Lounge 319H’s torn 03:25–03:49 strip, and Apprentice T. Sato’s BH 254 slip together establish that routine Brashear-rouge tine-buffing clamps silenced L4—with Pen 3 (A4) dropping first at 03:30 before Sato clamped D5 at 03:31 ahead of the 03:49 4–1 evacuation vote.';
      } else if (hasTest319 && hasQuorum) {
        l4Para = '1. VERIFIED GATE MECHANISM & 03:30 A4-FIRST SEQUENCE (CLAMPING INFERRED FROM 319H): Your live D5 gate intervention in Suite 319 confirmed that damping any single fork blanks p5 = 11 and silences passive L4 return p6 = 13. Combined with Lounge 319H’s torn 03:25–03:49 chart, this establishes that Pen 3 (A4) dropping first at 03:30 extinguished L4’s reply (before Pen 4 D5 dropped at 03:31) ahead of the 03:49 4–1 evacuation vote—supporting Prof. Miller’s inference of scheduled :30/:31 Facilities clamping (maintenance slips in Room A27B or BH 254 remain available for direct confirmation).';
      } else if (hasTest319 && hasSatoSlip) {
        l4Para = '1. VERIFIED GATE MECHANISM & 03:31 D5 BUFFING SLIP (03:30 FIRST DROP STILL OPEN): Your live D5 gate intervention in Suite 319 and Apprentice T. Sato’s BH 254 slip confirm 4-of-4 gate dependence and routine 03:31 Brashear-rouge tine-buffing on D5 while K. V. Mestrovic serviced A4 in PH A27B—though you have not yet checked Lounge 319H’s torn strip or Work Order 41208-Q3 in PH A27B to verify A4’s exact 03:30 first-drop timestamp.';
      } else if (hasTest319 && hasSatoStool) {
        l4Para = '1. VERIFIED 4-OF-4 GATE MECHANISM (UNREAD BH 254 SLIP & 03:30 SEQUENCE OPEN): Your live D5 gate intervention in Suite 319 proved 4-of-4 local gate dependence and you observed an unbuckled D5 clamp on BH 254’s step-stool, though you have not yet read the clipped BH 254 carbon slip or checked Room A27B / Lounge 319H for which fork dropped first at 03:30.';
      } else if (hasTest319) {
        l4Para = '1. VERIFIED 4-OF-4 GATE MECHANISM (03:30 ORIGIN UNINSPECTED): Your live D5 gate intervention in Suite 319 proved that L4’s p6 = 13 return depends on our 4-of-4 local fork gate rather than an active transmitter—though you have not yet inspected the historical records (Room A27B or Lounge 319H) showing which fork first dropped at 03:30.';
      } else if (hasObsLock || hasHistOrigin || hasSatoSlip || hasSatoStool) {
        l4Para = '1. HARMONIC LOCK RESTORED (CAUSAL GATE UNTESTED): Restoring all 4/4 departmental forks cleared hull libration and brought p6 = 13 back online, though you have not yet run the spring-return D5 gate intervention on Suite 319’s Six-Pen Chronograph to test competing L4 models directly.';
      } else {
        l4Para = '1. HARBOR CLEARANCE BY EQUIPMENT RESET (CAUSE UNINVESTIGATED): Striking all four departmental tuning-fork relays restored 0.000 mm/s hull trim and switched Collar Berth #1 green for Packet Skiff #7. Why the prime carrier failed at 03:30—and whether L4 is an active source or a passive mirror—remains open to investigate on Suite 319’s Six-Pen Chronograph.';
      }

      let loungePara = '';
      if (has219 && hasB6) {
        loungePara = '2. 03:46 LOUNGE DISCREPANCY RECONCILED: Comparing Porter B6’s dual chronometers with Suite 219’s Meridian Ocular established that BH 161D’s corridor doorlight lagged Hull Time by 18m 47s (showing the 03:27:13 empty sofa during Warden Hornbostel’s 03:46 sweep) while the North Mall pane reflected the real-time room.';
      } else if (has219 || hasB6 || hasW3vc) {
        const seen = [];
        if (has219) seen.push('Suite 219’s split corridor-doorbeam vs. North-Mall sleeper sightline');
        if (hasB6) seen.push('Porter B6’s −18m 47s coaxial group delay into BH 161D');
        if (hasW3vc) seen.push('W3VC’s 04:00:19 −1,127 s Doppler step and 04:02:08 aft IR scan');
        const nextStep = !hasB6
          ? 'Porter B6’s Chronometer Vault (Lv. B)'
          : 'Suite 219’s Meridian Ocular (Fl. 2)';
        loungePara = `2. 03:46 LOUNGE DISCREPANCY (PARTIALLY TRACED): You logged ${seen.join(' and ')}; inspect ${nextStep} to complete the optical account.`;
      } else {
        loungePara = '2. 03:46 LOUNGE DISCREPANCY (STILL OPEN): Why Warden Hornbostel saw an empty sofa beside a steaming mug in BH 161D at 03:46 remains uninvestigated—trace coaxial clock line B6-E to Porter B6 (Basement B) or check W3VC’s 04:00 tape (Floor 4 · 446H).';
      }

      const followLeads = [];
      if (!hasTest319) {
        followLeads.push({ id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph (Gate Test)', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 });
      }
      if (!hasHistOrigin) {
        followLeads.push({ id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B 03:30 Service Cart', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 });
      }
      if (!hasB6) {
        followLeads.push({ id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 });
      }
      if (!has219) {
        followLeads.push({ id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 });
      }

      const resChoice = this.millerResidencyChoice || 'unsigned';
      const skiffPara =
        resChoice === 'recommend'
          ? '3. PACKET SKIFF #7 MANIFEST & RESIDENCY REFERENCE: Ring-Mail Packet Skiff #7 (Enceladus -> Baker–Porter -> New Santa Fe postal circuit) is locked onto this green Fresnel lens with two berths held open while the Registrar reviews your signed reference on Prof. Miller’s Form 140-G (Sub-Portico A60G has tagged his 14.2 kg legal-pad bundle to return one canary pad for Monday’s seminar; 6h 15m is in-world orbital coast time—zero real-time wait). Close this record anytime to explore all eight decks, pin remaining leads below, or fly Discovery EVA Pod 4 from Shaft 380.'
          : resChoice === 'self_first_term'
            ? '3. PACKET SKIFF #7 MANIFEST & AUTUMN RESIDENCY: Ring-Mail Packet Skiff #7 (Enceladus -> Baker–Porter -> New Santa Fe postal circuit) is locked onto this green Fresnel lens for Prof. John H. Miller (PH 208D) and his 14.2 kg bundle of canary legal pads in Sub-Portico A60G, while you have offered to hold the BH 161D autumn matriculation term yourself (Form 140-G held in reserve; 6h 15m is in-world orbital coast time—zero real-time wait). Close this record anytime to explore all eight decks, pin remaining leads below, or fly Discovery EVA Pod 4 from Shaft 380.'
            : '3. PACKET SKIFF #7 MANIFEST & FREE CUSTODIAN ROAM: Ring-Mail Packet Skiff #7 (Enceladus -> Baker–Porter -> New Santa Fe postal circuit) is locked onto this green Fresnel lens for Resident #1 (BH 161D) and Prof. John H. Miller (PH 208D, whose 14.2 kg bundle of canary legal pads sits staged in Sub-Portico A60G; 6h 15m is in-world orbital coast time—zero real-time wait). Close this record anytime to explore all eight decks, pin remaining leads below, or fly Discovery EVA Pod 4 from Shaft 380.';

      const fullyVerified = hasTest319 && hasHistOrigin && hasB6 && has219;
      return {
        id: 'foyer_176_east_forecourt_berth_card',
        from: 'Dietrich East Portico Automatic Harbor Desk & Ring-Mail Packet Skiff #7 (Callsign W5SFE/7)',
        to: 'Baker Hall Grand Entrance Foyer (Room 176 · Collar Berth #1)',
        date: fullyVerified
          ? 'Orbit 41,208 · Chapter I Investigation Verified (4/4 Harmonic Phase Restored)'
          : 'Orbit 41,208 · Collar Berth #1 Green Readiness (4/4 Harmonic Phase Restored)',
        subject: fullyVerified
          ? 'CHAPTER I CONCLUSION — Investigation Verified & Collar Berth #1 Green'
          : 'CHAPTER I HARBOR CLEARANCE — Collar Berth #1 Green (Open Threads Remain)',
        salutation: 'Harbor-Master Berth Manifest & Personal Investigation Summary (East Portico Threshold):',
        body: [
          l4Para,
          loungePara,
          skiffPara,
        ],
        followLeads,
        signoff: fullyVerified
          ? '— CHAPTER I VERIFIED · GREEN HARBOR LOCK ACTIVE AT BAKER EAST PORTICO —'
          : '— GREEN HARBOR LOCK ACTIVE · OPEN INVESTIGATION LEADS PINNABLE BELOW —',
        postscript: 'Saved in your Evidence Notebook [J] and updated automatically as you verify additional leads.',
        sourceTitle: 'Printed at the 1914 Hornbostel East Portico Harbor-Lantern Pedestal inside the Grand East Entrance (Floor 1 · Room 176).',
      };
    }

    if (docId === 'chronograph_319_l4_reply_ledger') {
      const tested = has('chronograph_319_hypothesis_tested');
      const hasA27B = has('a27b_polishing_docket');
      const hasSatoSlip = has('bh254_sato_slip_read');
      const hasQuorum = has('quorum_319h_ballot_plate');
      const hasDirectA4 = hasA27B || (hasQuorum && hasSatoSlip);
      let body;
      if (tested) {
        let histPara;
        let verifPara;
        if (hasDirectA4) {
          histPara =
            '2. HISTORICAL 03:30 SEQUENCE & CONFIRMED MAINTENANCE CLAMPS: Maintenance records confirm that routine Brashear-rouge tine-buffing clamps damped Relay A4 first at 03:30 (taking the gate from 4/4 to 3/4) before Relay D5 was clamped at 03:31. From a restored 4/4 baseline, the spring-return D5 Test-Clamp Lever [2] performs an analogous 4/4 -> 3/4 single-fork test at this bridge.';
          verifPara =
            '3. [VERIFIED INTERVENTION LOGGED BY CUSTODIAN]: Pulling D5 Test-Clamp [2] under 4/4 lock silenced Pen 4 (D5), Cyan Pen 5 (11), and Crimson Pen 6 (13) together—confirming the exact 4-of-4 gate mechanism by which clamping A4 first extinguished L4’s reply at 03:30—and releasing [2] immediately restored p5 = 11 and counter-phase p6 = 13 (0.000 mm/s hull drift), falsifying Model A.';
        } else if (hasQuorum) {
          histPara =
            '2. HISTORICAL 03:30 SEQUENCE (FROM TORN 319H STRIP): On the torn 03:25–03:49 strip in Lounge 319H, Pen 3 (A4) stepped flat first at 03:30—coincident with Pen 5 (11) and Pen 6 (13) dropping—before Pen 4 (D5) fell at 03:31 (scheduled Facilities clamping inferred in Miller’s 4–1 dissent; read the maintenance records in PH A27B or BH 254 for direct confirmation).';
          verifPara =
            '3. [VERIFIED INTERVENTION LOGGED BY CUSTODIAN]: Pulling D5 Test-Clamp [2] under 4/4 lock silenced Pen 4 (D5), Cyan Pen 5 (11), and Crimson Pen 6 (13) together—reproducing the 4-of-4 gate dependence seen when Pen 3 (A4) fell first at 03:30 on 319H’s strip—and releasing [2] immediately restored p5 = 11 and counter-phase p6 = 13 (0.000 mm/s hull drift), falsifying Model A.';
        } else if (hasSatoSlip) {
          histPara =
            '2. CONFIRMED 03:31 D5 BUFFING CLAMP (03:30 FIRST DROP STILL OPEN): Apprentice T. Sato’s BH 254 slip confirms routine Brashear-rouge tine-buffing clamps on Relay D5 at 03:31 while K. V. Mestrovic serviced Relay A4 in PH A27B—though Sato’s slip alone does not timestamp when A4 dropped. Compare Lounge 319H’s torn strip or Work Order 41208-Q3 in PH A27B to establish which fork fell first at 03:30.';
          verifPara =
            '3. [VERIFIED INTERVENTION LOGGED BY CUSTODIAN]: Pulling D5 Test-Clamp [2] under 4/4 lock silenced Pen 4 (D5), Cyan Pen 5 (11), and Crimson Pen 6 (13) together, and releasing [2] immediately restored p5 = 11 and counter-phase p6 = 13 (0.000 mm/s hull drift)—confirming 4-of-4 gate dependence alongside Sato’s 03:31 D5 buffing slip while leaving A4’s exact first-drop timestamp to check in 319H or PH A27B.';
        } else {
          histPara =
            '2. SINGLE-FORK GATE PROCEDURE (HISTORICAL STRIP UNINSPECTED): The old strip above 03:49 was torn off at the serrated bar. Pulling the local D5 Test-Clamp Lever [2] tests how Pens 5 and 6 respond to a single 4/4 -> 3/4 local fork drop, while leaving open which pen fell first at 03:30—compare the torn sheet in Lounge 319H or inspect the relay benches in PH A27B / BH 254.';
          verifPara =
            '3. [VERIFIED INTERVENTION LOGGED BY CUSTODIAN]: Pulling D5 Test-Clamp [2] under 4/4 lock silenced Pen 4 (D5), Cyan Pen 5 (11), and Crimson Pen 6 (13) together, and releasing [2] immediately restored p5 = 11 and counter-phase p6 = 13 (0.000 mm/s hull drift)—falsifying Model A and proving 4-of-4 local gate dependence. Inspect Lounge 319H or PH A27B to identify which fork dropped first historically.';
        }
        body = [
          '1. CHANNEL ASSIGNMENT: Pens 1–4 record the four departmental bronze tuning-fork trunks (D4 = 2 · BH 145C, F#4 = 3 · PH 132, A4 = 5 · PH A27B, D5 = 7 · BH 254); Cyan Pen 5 records the Sub-Rotunda B33 / Suite 219 4-of-4 coincidence carrier (p5 = 11); Crimson Pen 6 records the narrowband signal (p6 = 13) on the Saturn L4 chord (λ + 60.00°).',
          histPara,
          verifPara,
        ];
      } else {
        let procPara;
        if (hasDirectA4) {
          procPara =
            '2. ANALOGOUS SINGLE-FORK GATE PROCEDURE (SPRING-RETURN D5 TEST-CLAMP): Your maintenance records confirm that A4 was clamped first at 03:30 (followed by D5 at 03:31). Once all 4/4 departmental forks are singing, commit a prediction [1] and pull the spring-return D5 Test-Clamp Lever [2] to test whether a single 4/4 -> 3/4 local fork drop blanks Pen 5 (11) and silences Pen 6 (13).';
        } else if (hasQuorum) {
          procPara =
            '2. ANALOGOUS SINGLE-FORK GATE PROCEDURE (SPRING-RETURN D5 TEST-CLAMP): On the torn 03:25–03:49 strip in Lounge 319H, Pen 3 (A4), Pen 5 (11), and Pen 6 (13) stepped flat together at 03:30 before Pen 4 (D5) fell at 03:31. Once all 4/4 departmental forks are singing, commit a prediction [1] and pull the spring-return D5 Test-Clamp Lever [2] to test an analogous 4/4 -> 3/4 single-fork drop locally at this bridge.';
        } else if (hasSatoSlip) {
          procPara =
            '2. SINGLE-FORK GATE PROCEDURE (SPRING-RETURN D5 TEST-CLAMP): Apprentice Sato’s BH 254 slip logs clamping D5 at 03:31 while Mestrovic serviced A4 in PH A27B; compare 319H’s torn strip or PH A27B to verify which pen fell first at 03:30. Once all 4/4 forks are singing, commit a prediction [1] and pull D5 Test-Clamp [2] to test Pens 5 and 6.';
        } else {
          procPara =
            '2. SINGLE-FORK GATE PROCEDURE (SPRING-RETURN D5 TEST-CLAMP): The old strip was torn off at 03:49—which pen fell first? Compare the sheet next door in Lounge 319H. Once all 4/4 departmental forks are singing, commit a prediction [1] and pull the spring-return D5 Test-Clamp Lever [2] to test what a single 4/4 -> 3/4 local fork drop does to Pens 5 and 6.';
        }
        body = [
          '1. CHANNEL ASSIGNMENT: Pens 1–4 record the four departmental bronze tuning-fork trunks (D4 = 2 · BH 145C, F#4 = 3 · PH 132, A4 = 5 · PH A27B, D5 = 7 · BH 254); Cyan Pen 5 records the Sub-Rotunda B33 / Suite 219 4-of-4 coincidence carrier (p5 = 11); Crimson Pen 6 records the narrowband signal (p6 = 13) on the Saturn L4 chord (λ + 60.00°).',
          procPara,
          '3. COMPETING PREDICTIONS TO OBSERVE ON PENS 5 & 6: Model A (Independent Active L4 Source) predicts only Pen 4 drops while external Pen 6 (13) continues pulsing; Model B (Passive L4 Mirror gated by 4-of-4 Coincidence) predicts damping any single fork drops both Cyan Pen 5 (11) and Crimson Pen 6 (13) until the clamp is released.',
        ];
      }
      return {
        id: 'chronograph_319_l4_reply_ledger',
        from: 'Leeds & Northrup Six-Pen Harmonic Chronograph · Card 319-E (Inside Recorder Lid)',
        to: 'Station Harmonic Governance & Orbital Trim Record',
        date: tested
          ? 'Orbit 41,208 · Operator Channel Card + Verified 4-of-4 Gate Intervention'
          : '1914 / Orbit 41,208 · Operator Channel Card & Bench Test Procedure',
        subject: tested
          ? 'CHANNEL CARD 319-E & VERIFIED 4-OF-4 COINCIDENCE GATE TEST'
          : 'CHANNEL CARD 319-E — Six-Pen Prime Assignments & D5 Gate-Test Procedure',
        salutation: 'Factory Channel Key & Diagnostic Procedure Mounted Inside Recorder Lid:',
        body,
        signoff: tested
          ? '— SUITE 319 HARMONIC CHRONOGRAPH (4-OF-4 GATE VERIFIED · CHANNELS 2 · 3 · 5 · 7 · 11 ⇄ 13) —'
          : '— SUITE 319 HARMONIC CHRONOGRAPH · OPERATOR CHANNEL CARD 319-E —',
        postscript: 'Saved in your Evidence Notebook [J] and updated automatically as you verify additional leads.',
        sourceTitle: 'Mounted inside the lid of the six-pen Leeds & Northrup strip-chart chronograph on the Suite 319 East Overlook (Floor 3).',
      };
    }

    if (docId === 'orb_219_standing_wave_sightline_record') {
      const has321 = has('lt_321_l4_subgoal');
      const hasB6 = has('b6_hyperfine_lag_plate') || has('b6_chronometer_equalized');
      const hasW3vc = has('w3vc_severance_log');
      let pathPara = '';
      if (hasB6 && hasW3vc) {
        pathPara = '2. TWO-PATH OPTICAL RECONCILIATION (03:46:00 → 04:00:02 → 04:02:08): Combining this ocular plate with Porter B6’s dual chronometers and W3VC’s 04:00 tape resolves both paths in BH 161D. Through the south corridor doorglass—fed along the Bragg-dispersed spine carrier (−18m 47s group delay logged in B6, showing 03:27:13)—the cordovan sofa still looks empty while tea was being poured at the west samovar. Simultaneously, five meters behind the sofa, direct grazing reflection in the North Mall windowpane holds the curled sleeper on the cushions, matching Tug #3’s 04:00:19 (−1,127 s) Doppler step and 04:02:08 aft IR scan.';
      } else if (hasB6) {
        pathPara = '2. TWO-PATH OPTICAL RECONCILIATION (COMBINED WITH PORTER B6): Pairing this ocular image with Porter B6’s −18m 47s coaxial group-delay measurement explains the split BH 161D sightline: the south corridor doorbeam carries the delayed 03:27:13 empty-sofa image, whereas direct grazing reflection in the North Mall windowpane behind the couch shows the curled sleeper in real time. (Check W3VC’s 04:00 tape in Attic 446H to trace what happened when the tug collars fired.)';
      } else if (hasW3vc) {
        pathPara = '2. TWO-PATH OPTICAL FIELD (COMBINED WITH W3VC 04:00 TAPE): Inside the ocular reticle, two images coexist in BH 161D: an amber corridor flashlight beam falls across empty sofa cushions beside a steaming crimson mug, while grazing cyan fringes in the North Mall windowpane behind the couch outline a curled sleeper—matching the −1,127 s Doppler step and 04:02:08 sleeper appearance on W3VC’s severance tape. (Trace coaxial clock line B6-E down to Porter B6 to measure the exact corridor delay.)';
      } else {
        pathPara = '2. SPLIT OPTICAL FIELD OBSERVED IN BH 161D (CLOCK LAG UNMEASURED): Inside the resolved reticle, two contradictory views coexist in the same room: an amber corridor beam from the south doorway illuminates empty sofa cushions beside a steaming crimson mug, while grazing cyan fringes in the dark North Mall windowpane behind the sofa outline a curled sleeper’s reflection! Trace BH 161D’s coaxial clock line down to Porter B6 (Basement B) or check W3VC’s 04:00 tape (Attic 446H) to measure why the doorway beam lagged behind the window reflection.';
      }
      const followLeads = [];
      if (!hasB6) {
        followLeads.push({ id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 });
      }
      if (!hasW3vc) {
        followLeads.push({ id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC 04:00 Tape', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 });
      }
      followLeads.push({ id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 });
      followLeads.push({ id: 'lead_foyer_176', floor: '1', room: '176', shortTitle: 'Foyer 176 Harbor Lantern', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 });
      return {
        id: 'orb_219_standing_wave_sightline_record',
        from: 'Meridian Interferometer Ocular · Suite 219 / 319 Containment Axis',
        to: 'Station Harmonic Survey Log (Personal Observation Plate)',
        date: 'Orbit 41,208 · Four-Relay Phase Coincidence (D4 · F#4 · A4 · D5)',
        subject: hasB6
          ? 'EAST–WEST STANDING-WAVE CAUSTIC — Axis 219 ⇄ B50 ⇄ BH 161D (Δt = −18m 47s)'
          : 'EAST–WEST STANDING-WAVE CAUSTIC — Split Corridor vs. Window Sightline in BH 161D',
        salutation: 'Optical Meridian Transit Survey Note (4/4 Departmental Relays Locked):',
        body: [
          '1. OBSERVED OPTICAL FIELD: With Philosophy (D4), Statistics (F#4), Level A Engineering (A4), and Upper Archive History (D5) humming in unison, the four equatorial rings damp flat and hold a stationary lens down the East–West spine into BH 161D.',
          pathPara,
          has321
            ? '3. RIM TICKS & EASTERN BEARING: Etched along the lower caustic are grouped vernier ticks (2 · 3 · 5 · 7 · 11)—matching the prime-spaced IPL-V pointer cadence you recovered in Sky-Gallery 321. Past BH 161D’s window glass, a faint collimated ray continues outward toward a crosshaired coordinate at Saturn L4 (λ + 60.00°).'
            : '3. UNEXPLAINED RIM MARKINGS & EASTERN BEARING: Etched along the lower caustic are unfamiliar grouped vernier ticks (••  •••  •••••  •••••••  ••••••••••• — counts of 2, 3, 5, 7, 11). Past BH 161D’s window glass, a faint collimated ray continues outward toward an unlabeled crosshair at Saturn L4 (λ + 60.00°).',
        ],
        followLeads,
        signoff: '— END OF MERIDIAN OCULAR SURVEY NOTE (AXIS LOCKED · 4 / 4 RELAYS) —',
        postscript: 'Saved in your Evidence Notebook [J] and updated automatically as you cross-check Porter B6 and W3VC.',
        sourceTitle: 'Recorded at the Brass Meridian Sightline Ocular in Suite 219 / 319 with all four Departmental Harmonic Relays active.',
      };
    }

    if (docId === 'miller_portico_grad_application') {
      const choice = this.millerResidencyChoice || 'unsigned';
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
        subject:
          choice === 'recommend'
            ? 'FORM 140-G — Application for First-Year Graduate Admission (RECOMMENDED)'
            : 'FORM 140-G — Application for First-Year Graduate Admission',
        salutation: 'Canary Admissions Blank Pulled Free of Telegraph Platen:',
        body: [
          'APPLICANT — J. H. Miller, Porter Hall 208D.  DEGREE SOUGHT — First-Year Doctoral Residency (Course 88-899).',
          'QUESTION 4 — Please account for the interval since your last degree:  “Tenure.”',
          'APPLICANT STATEMENT: “Registrar Form 140-R protects the Hamerschlag cupola from administrative write-off only while a matriculated graduate student remains physically resident. Packet Skiff #7 has two berths; if I enroll, our BH 161D fellow is free to go home.”',
          refLine,
        ],
        signoff: '— J. H. MILLER, APPLICANT (PORTER 208D) —',
        postscript: 'Saved in your Evidence Notebook [J] and updated if you sign or revise your reference in Porter 208D.',
        sourceTitle: 'Pulled from beneath the brass telegraph platen at the East Portico Harbor Pedestal (Floor 1 · Room 176) / Porter 208D.',
      };
    }

    if (docId === 'cosmotheoros_hunt_reserve_slip') {
      const choice = this.millerResidencyChoice || 'unsigned';
      const metMiller = Boolean(has('miller_208d_grad_app_discussed') || choice !== 'unsigned');
      const body = [
        'TITLE: COSMOTHEOROS (The Celestial Worlds Discover’d) — Christiaan Huygens (1698).',
        'LAST BORROWER: J. H. Miller · Porter Hall 208D (Social & Decision Sciences).',
        'CIRCULATION RULE: Faculty reserve loan expires automatically upon campus evacuation.',
        'PENCILED IN MARGIN: “How long may a student keep it?”',
      ];
      if (metMiller) {
        body.push(
          choice === 'recommend'
            ? 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee: Resident Fellow, BH 161D (Letter signed — student loan good for full doctoral residency).”'
            : choice === 'self_first_term'
              ? 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee: Resident Fellow, BH 161D (Staying autumn term personally; Miller’s application held in reserve).”'
              : 'SECOND PENCIL ENTRY (ADDED AFTER 208D): “Prospective graduate referee penciled in: Resident Fellow, BH 161D.”'
        );
      }
      return {
        id: 'cosmotheoros_hunt_reserve_slip',
        from: 'Hunt Library Rare-Book Circulation Desk · Call No. QB54 .H98 1698',
        to: 'Course-Reserve Clip Beside Christiaan Huygens’s Cosmotheoros Display',
        date: 'Orbit 41,208 · Penciled 03:51 Station Time',
        subject: 'COURSE-RESERVE SLIP — COSMOTHEOROS (Last Borrower: J. H. Miller · Porter 208D)',
        salutation: 'Cream Library Circulation Card Clipped Below Display Frame:',
        body,
        signoff: '— HUNT LIBRARY SPECIAL COLLECTIONS · DIETRICH ARCHIVE —',
        postscript: 'Saved in your Evidence Notebook [J].',
        sourceTitle: 'Clipped separately beside the projection of Christiaan Huygens’s Cosmotheoros (1698).',
      };
    }

    if (docId === 'a60g_delgado_santa_fe_mail_manifest') {
      const body = [
        '1. LOT 208D-SFE (14.2 kg CANARY LEGAL PADS): At 03:52—three minutes after dissenting 4–1 in Lounge 319H—Prof. J. H. Miller sent a strapped 14.2 kg bundle of canary yellow legal pads and Santa Fe Institute preprints down the service lift with instructions underlined three times: “DO NOT LOAD ABOARD MIAMI TUGS #1–3 — HOLD FOR NEXT NEW SANTA FE PACKET SKIFF.”',
        '2. AUTOMATIC LAMSON RELEASE (T-140F -> A60G): We locked Miami Pouches #1–3 at 03:55 and left Collar Vestibule A60G slaved to Apprentice Sato’s auto-clear relay upstairs in Foyer 176. As soon as all 4/4 tuning-fork trunks restore the green East Portico harbor lantern, Lamson Drop T-140F releases Brass Capsule #7-SFE into the catch-basket and equalizes the sub-portico collar for two outbound passengers (BH 161D and PH 208D).',
      ];
      if (this.millerResidencyChoice === 'recommend') {
        body.push(
          '3. [FORWARDING LABEL ADDED TO TOP STRAP]: “Still bound for Santa Fe—except please return one canary pad to Porter 208D. Classes begin Monday. — J.H.M.”'
        );
      }
      return {
        id: 'a60g_delgado_santa_fe_mail_manifest',
        from: 'P. R. Delgado · Sub-Portico Ring-Mail & Embarkation Clerk (Dietrich Room A60G)',
        to: 'East Portico Harbor Desk (Foyer 176) & Packet Skiff #7 Purser (W5SFE/7)',
        date: 'Orbit 41,208 · 03:55 Station Time (Closing Miami Pouch)',
        subject: 'PROF. MILLER’S 14.2 kg SANTA FE BUNDLE & LAMSON AUTO-DROP #7-SFE',
        salutation: 'Carbon Baggage Receipt Clipped to the 1914 Toledo Platform Scale:',
        body,
        signoff: '— P. R. DELGADO, DIETRICH SUB-PORTICO MAIL WATCH (A60G) —',
        postscript: 'Permanently logged in your personal investigation record.',
        sourceTitle: 'Clipped to the 1914 Toledo baggage scale in Dietrich Sub-Portico Mail Lock A60G (Level A East).',
      };
    }
    return null;
  }

  _isFollowLeadResolved(lead) {
    if (!lead) return false;
    if (lead.relayId) return Boolean(this.activeRelays?.has?.(lead.relayId));
    const has = (id) => this.hasDiscovery(id);
    switch (lead.id) {
      case 'stern_b6':
        return has('b6_hyperfine_lag_plate') || has('b6_chronometer_equalized');
      case 'w3vc_446h':
        return has('w3vc_severance_log');
      case 'chronograph_319':
        return has('chronograph_319_hypothesis_tested');
      case 'a27b_trunk':
        return has('a27b_polishing_docket');
      case 'suite_219':
        return has('orb_219_aperture_witnessed');
      case 'miller_208d':
        return has('miller_208d_automaton_pad') || has('miller_208d_coop_verified');
      case 'lead_319h_quorum':
        return has('quorum_319h_ballot_plate');
      case 'lead_b33_riser':
        return has('b33_subrotunda_riser_observed') || has('b33_p11_coincidence_locked');
      case 'lead_c2_cupola':
        return has('c2_cupola_blueprint_observed') || has('c2_sympathetic_jar_verified');
      case 'lead_b50_locker':
        return has('b50_severance_locker_observed') || has('b50_l4_zero_strain_verified');
      case 'lead_b48_blueprint':
        return has('b48_hornbostel_blueprint');
      case 'lead_434_refractor':
        return has('brashear_434_l4_silhouette') || has('brashear_434_blink_plates');
      case 'lead_a60g_mail':
        return has('a60g_mail_scale_observed') || has('a60g_sfe_capsule_dropped');
      case 'lead_140f_registrar':
        return has('registrar_140f_charter_slip');
      case 'lead_foyer_176':
        return has('foyer_176_skiff_beacon_lit') || has('chapter1_custody_complete');
      default:
        return false;
    }
  }

  _getDirectoryHighlightView(h) {
    const has = (id) => this.hasDiscovery(id);
    const visited = Boolean(this._visitedRooms?.has?.(`${h.floor}:${h.room}`) || this._visitedRooms?.has?.(h.room));
    let title = h.title;
    let desc = h.desc;
    let statusPill = '';

    if (h.id === 'w3vc_446h') {
      if (has('w3vc_severance_log')) {
        statusPill = '✓ Tape Decoded';
        title = 'W3VC Attic Radio Studio — Decoded 04:00:02 Tug-3 Tape';
        desc = 'Decoded Tug #3’s 04:00:02 cast-off log, −1,127 s Doppler step, and 04:02:08 aft IR scan on the Creed teleprinter.';
      } else if (visited) {
        statusPill = '○ Tune Pi-Network';
      }
    } else if (h.id === 'chronograph_319') {
      if (has('chronograph_319_hypothesis_tested')) {
        statusPill = '✓ Gate Verified';
        title = 'Suite 319 Overlook — Six-Pen Chronograph (4-of-4 Gate Verified)';
        desc = 'Verified via the spring-return D5 test-clamp that damping any single local fork blanks Pen 5 (11) and silences Pen 6 (13).';
      } else if (has('chronograph_319_observed') || has('quorum_319h_ballot_plate')) {
        statusPill = '○ Gate Test Open';
        if (has('quorum_319h_ballot_plate')) {
          title = 'Suite 319 Overlook — Six-Pen Strip-Chart & 319H Quorum Table';
          desc = 'Compare the live six-pen recorder overlooking the Orb against the torn 03:25–03:49 strip in 319H, and test the D5 clamp under 4/4 lock.';
        }
      }
    } else if (h.id === 'stern_b6') {
      if (has('b6_hyperfine_lag_plate') || has('b6_chronometer_equalized')) {
        statusPill = '✓ Delay Logged';
        title = 'Porter B6 — 1420.405 MHz Maser & Coaxial Tap B6-E (−18m 47s)';
        desc = 'Logged Dr. Simpson-VI’s −18m 47s Bragg group-delay comparison between Hull Master Clock A and BH 161D Coaxial Tap B6-E.';
      } else if (has('wakeup_161d_discrepancy') || has('b6_161d_clock_reconciled')) {
        desc = 'Trace the copper coaxial clock line stamped “PORTER B6” on BH 161D’s east wall down to Otto Stern and O. C. Simpson’s basement bench.';
      }
    } else if (h.id === 'a27b_trunk') {
      if (has('a27b_polishing_docket')) {
        statusPill = '✓ Docket Logged';
        title = 'Room A27B — 1914 Frahm Four-Relay Reed Board & 03:30 Trolley';
        desc = 'Logged Work Order 41208-Q3 (03:30 A4 & 03:31 D5 tine-polishing clamps) beside the four-relay Frahm vibrating-reed trunk board.';
      } else if (has('a27b_reed_board_complete')) {
        statusPill = '✓ Reeds Locked';
      }
    } else if (h.id === 'suite_219') {
      if (has('orb_219_aperture_witnessed')) {
        statusPill = (has('b6_hyperfine_lag_plate') || has('b6_chronometer_equalized')) ? '✓ Echo Reconciled' : '✓ Sightline Logged';
      } else if (this.activeRelays?.size === 4) {
        statusPill = '○ Ready to Inspect';
      }
    } else if (h.id === 'miller_208d') {
      if (has('miller_208d_coop_verified')) {
        statusPill = '✓ Equilibrium Verified';
        title = 'John Miller’s Workshop — Coupled-Automaton Equilibrium';
        desc = 'Verified 11 ⇄ 13 cooperative phase lock with Prof. John H. Miller in Social & Decision Sciences.';
      } else if (has('miller_208d_paper_read') || has('quorum_319h_ballot_plate')) {
        statusPill = has('miller_208d_paper_read') ? '✓ Paper Logged' : '○ Dissenting Voter';
        title = 'John Miller’s Workshop — The Dissenting 319H Quorum Voter';
        desc = 'Talk with Prof. John H. Miller in Social & Decision Sciences and inspect his coupled-automaton working paper.';
      } else if (has('miller_208d_automaton_pad')) {
        statusPill = '✓ Pad Observed';
      }
    } else if (h.id === 'foyer_176') {
      if (has('chapter1_custody_complete')) {
        if (this.isChapter1InvestigationVerified()) {
          statusPill = '✓ Chapter I Verified';
          title = 'Baker Foyer 176 — East Portico Harbor Berth #1 (Verified)';
          desc = 'Collar Berth #1 Fresnel beacon burns green on Azimuth 088° East for Packet Skiff #7 with all Chapter I threads verified.';
        } else {
          statusPill = '✓ Berth Green · Threads Open';
          title = 'Baker Foyer 176 — East Portico Harbor Berth #1 (Green)';
          desc = 'Collar Berth #1 Fresnel beacon burns green on Azimuth 088° East under 4/4 harmonic lock; open investigation threads remain.';
        }
      } else if (this.activeRelays?.size === 4) {
        statusPill = '○ Beacon Green · Ready';
        desc = 'All 4/4 tuning-fork relays are singing—return to the East Portico Harbor-Lantern Pedestal in Foyer 176 to clear Collar Berth #1.';
      }
    } else if (h.id === 'moniac_222d' && has('moniac_222d_gsia_memo')) {
      statusPill = '✓ Balanced';
    }
    if (!statusPill && visited) statusPill = 'Visited';
    return { title, desc, statusPill };
  }

  isChapter1InvestigationVerified() {
    const hasTest319 = this.hasDiscovery('chronograph_319_hypothesis_tested');
    const hasFirstForkOrigin =
      this.hasDiscovery('a27b_polishing_docket') ||
      this.hasDiscovery('quorum_319h_ballot_plate');
    const hasB6 = this.hasDiscovery('b6_hyperfine_lag_plate') || this.hasDiscovery('b6_chronometer_equalized');
    const has219 = this.hasDiscovery('orb_219_aperture_witnessed');
    return Boolean(hasTest319 && hasFirstForkOrigin && hasB6 && has219);
  }

  _getNotebookCardMeta(id) {
    const base = DISCOVERY_NOTEBOOK_CATALOG[id];
    if (!base) return null;
    if (id === 'miller_208d_window_three_discussed' && !this.hasDiscovery('miller_208d_bench_knock_tested')) {
      return {
        ...base,
        title: 'Miller’s Window-Blink Remark (“I wanted to see if you’d do three.”)',
        summary: 'Prof. Miller smiled toward his corner window in Porter 208D: “That was you flashing Pod 4’s headlamps at my window, wasn’t it? I wanted to see if you’d do three.”',
      };
    }
    if (id === 'orb_219_aperture_witnessed') {
      const hasB6 = this.hasDiscovery('b6_hyperfine_lag_plate') || this.hasDiscovery('b6_chronometer_equalized');
      const hasW3vc = this.hasDiscovery('w3vc_severance_log');
      if (hasB6) {
        return {
          ...base,
          title: 'Suite 219 Meridian Ocular (Two-Path 03:46 Echo Reconciled)',
          summary: 'Reconciled both 03:46 optical paths with Porter B6: corridor doorbeam (−18m 47s -> 03:27:13 empty sofa) vs. direct grazing sleeper reflection in the North Mall pane.',
        };
      }
      if (hasW3vc) {
        return {
          ...base,
          title: 'Suite 219 Meridian Ocular (Split 03:46 Lounge Sightline)',
          summary: 'Observed two divergent BH 161D views—empty sofa along the corridor doorbeam vs. curled sleeper in the North Mall pane (matching W3VC’s 04:02:08 IR log); trace coaxial clock tap B6-E to Porter B6 to measure the corridor line delay.',
        };
      }
      return {
        ...base,
        title: 'Suite 219 Meridian Ocular (Split 03:46 Lounge Sightline)',
        summary: 'Observed two divergent BH 161D views in the Meridian reticle—empty sofa along the corridor doorbeam vs. curled sleeper reflected in the North Mall windowpane; trace coaxial clock tap B6-E to Porter B6 to measure why the corridor beam lagged.',
      };
    }
    if (id === 'chronograph_319_hypothesis_tested') {
      const hasA27B = this.hasDiscovery('a27b_polishing_docket');
      const hasSatoSlip = this.hasDiscovery('bh254_sato_slip_read');
      const hasQuorum = this.hasDiscovery('quorum_319h_ballot_plate');
      if (hasA27B || (hasQuorum && hasSatoSlip)) {
        return {
          ...base,
          summary: 'Predicted and verified by clamping Pen 4 (D5, 4/4 -> 3/4) live: damping any single local fork blanks Pen 5 (11) and extinguishes Station B’s Pen 6 (13) reply—confirming the gate mechanism behind the 03:30 A4 / 03:31 D5 tine-buffing clamps.',
        };
      }
      if (hasQuorum) {
        return {
          ...base,
          summary: 'Predicted and verified by clamping Pen 4 (D5, 4/4 -> 3/4) live: damping any single local fork blanks Pen 5 (11) and extinguishes Station B’s Pen 6 (13) reply—matching the 03:30 Pen 3 (A4)-first drop on 319H’s torn strip (read PH A27B / BH 254 slips to confirm physical clamping).',
        };
      }
      if (hasSatoSlip) {
        return {
          ...base,
          summary: 'Predicted and verified by clamping Pen 4 (D5, 4/4 -> 3/4) live: damping any single local fork blanks Pen 5 (11) and extinguishes Station B’s Pen 6 (13) reply—matching Sato’s 03:31 D5 buffing slip, while A4’s exact 03:30 first-drop timestamp remains to check in 319H or PH A27B.',
        };
      }
      return {
        ...base,
        summary: 'Predicted and verified by clamping Pen 4 (D5, 4/4 -> 3/4) live: damping any single local fork blanks Pen 5 (11) and extinguishes Station B’s Pen 6 (13) reply. Which fork fell first at 03:30 remains open—compare 319H’s torn strip or PH A27B.',
      };
    }
    if (id === 'miller_grad_application_seen') {
      const choice = this.millerResidencyChoice || 'unsigned';
      if (choice === 'recommend') {
        return {
          ...base,
          badge: 'FORM 140-G · RECOMMENDED',
          summary: 'Signed peer recommendation for J. H. Miller’s first-year graduate admission (“Interval since last degree: Tenure.”); Miller tagged his A60G shipment to return one legal pad for Monday.',
        };
      }
      if (choice === 'self_first_term') {
        return {
          ...base,
          badge: 'FORM 140-G · ON HOLD',
          summary: 'Offered to take the autumn residency semester yourself so Prof. Miller can board Skiff #7 with his 14.2 kg legal pads; Form 140-G held in reserve in Porter 208D.',
        };
      }
      return base;
    }
    if (id === 'cosmotheoros_miller_slip_seen') {
      const choice = this.millerResidencyChoice || 'unsigned';
      if (this.hasDiscovery('miller_208d_grad_app_discussed') || choice !== 'unsigned') {
        return {
          ...base,
          summary: 'Huygens’s 1698 Cosmotheoros reserve card for J. H. Miller (“How long may a student keep it?”) now lists Resident Fellow, BH 161D in pencil as his prospective graduate referee.',
        };
      }
      return base;
    }
    if (id === 'a60g_mail_scale_observed' && this.millerResidencyChoice === 'recommend') {
      return {
        ...base,
        summary: 'Miller’s 14.2 kg canary legal-pad bundle bound for Santa Fe now carries a forwarding tag on top: “Please return one pad. Classes begin Monday.”',
      };
    }
    if (id === 'chapter1_custody_complete') {
      if (this.isChapter1InvestigationVerified()) {
        const hasDirectClamps =
          this.hasDiscovery('a27b_polishing_docket') ||
          (this.hasDiscovery('quorum_319h_ballot_plate') && this.hasDiscovery('bh254_sato_slip_read'));
        return {
          ...base,
          badge: 'CHAPTER I VERIFIED',
          title: 'Chapter I Investigation Verified & Collar Berth #1 Green',
          summary: hasDirectClamps
            ? 'East Portico Fresnel beacon lit green on Azimuth 088° East with the 4-of-4 gate mechanism, confirmed 03:30/03:31 tine-buffing clamps, and 03:46 two-path BH 161D discrepancy verified.'
            : 'East Portico Fresnel beacon lit green on Azimuth 088° East with the 4-of-4 gate mechanism, 319H’s 03:30 A4-first chart sequence (scheduled clamping inferred from Miller’s dissent), and 03:46 two-path BH 161D discrepancy verified.',
        };
      }
      return {
        ...base,
        badge: 'HARBOR LOCK GREEN',
        title: 'Collar Berth #1 Green — Packet Skiff #7 Harbor Clearance (Open Threads Remain)',
        summary: 'East Portico Fresnel beacon lit green on Azimuth 088° East under 4/4 harmonic lock; open investigation leads remain pinnable in the berth record and Thread I & II above.',
      };
    }
    return base;
  }

  _refreshDynamicSavedDocs() {
    if (!this.savedDocs || this.savedDocs.size === 0) return false;
    let changed = false;
    const dynIds = new Set([
      'foyer_176_east_forecourt_berth_card',
      'chronograph_319_l4_reply_ledger',
      'orb_219_standing_wave_sightline_record',
      'miller_portico_grad_application',
      'cosmotheoros_hunt_reserve_slip',
      'a60g_delgado_santa_fe_mail_manifest',
    ]);
    for (const dynId of dynIds) {
      if (this.savedDocs.has(dynId)) {
        const fresh = this._buildDynamicStationDoc(dynId);
        if (fresh) {
          this.savedDocs.set(dynId, fresh);
          changed = true;
        }
      }
    }
    if (this.savedDocs.has('miller_208d_coupled_automata_working_paper')) {
      const curPad = this.savedDocs.get('miller_208d_coupled_automata_working_paper');
      const isCoAuthor = this.hasDiscovery('miller_208d_first_author_tap');
      const targetFrom = isCoAuthor
        ? 'Resident Graduate Fellow (BH 161D) & John H. Miller (PH 208D) — [Penciled above Miller’s name: “First author — you started it.”]'
        : 'John H. Miller · Room 208D (Social & Decision Sciences / Santa Fe Institute)';
      const targetSignoff = isCoAuthor
        ? '— RESIDENT FELLOW (161D) & JOHN H. MILLER (208D), SFI / CMU DRAFT #11,984-04 —'
        : '— JOHN H. MILLER, PORTER 208D (STILL WAITING FOR THE SANTA FE CONNECTING SHUTTLE) —';
      if (curPad && (curPad.from !== targetFrom || curPad.signoff !== targetSignoff)) {
        this.savedDocs.set('miller_208d_coupled_automata_working_paper', {
          ...curPad,
          from: targetFrom,
          signoff: targetSignoff,
        });
        changed = true;
      }
    }
    const lookupCanon =
      typeof getCanonicalStationDoc !== 'undefined' ? getCanonicalStationDoc : this._getCanonicalStationDoc;
    if (typeof lookupCanon === 'function') {
      for (const [docId, existing] of [...this.savedDocs.entries()]) {
        if (dynIds.has(docId)) continue;
        const canon = lookupCanon(docId);
        if (canon && typeof canon === 'object') {
          const prevJson = JSON.stringify(existing);
          const merged = { ...existing, ...canon };
          if (JSON.stringify(merged) !== prevJson) {
            this.savedDocs.set(docId, merged);
            changed = true;
          }
        }
      }
    }
    if (
      this.hasDiscovery('w3vc_severance_log') &&
      this.savedDocs.has('w3vc_severance_tape_decoded') &&
      this.savedDocs.has('w3vc_severance_tape_garbled')
    ) {
      this.savedDocs.delete('w3vc_severance_tape_garbled');
      changed = true;
    }
    return changed;
  }

  _saveInvestigationState() {
    try {
      if (typeof localStorage === 'undefined') return;
      const payload = {
        v: 1,
        relays: [...this.activeRelays].slice(0, 16),
        journals: [...this.foundJournals].slice(0, 32),
        letters: [...this.foundLetters].slice(0, 128),
        discoveries: [...this.discoveries].slice(0, 96),
        visitedRooms: this._visitedRooms ? [...this._visitedRooms].slice(-256) : [],
        millerResidencyChoice: this.millerResidencyChoice || 'unsigned',
        pinnedHighlight: this.pinnedHighlight
          ? {
              id: this.pinnedHighlight.id,
              floor: this.pinnedHighlight.floor,
              room: this.pinnedHighlight.room || '',
              shortTitle: this.pinnedHighlight.shortTitle || '',
              badge: this.pinnedHighlight.badge || '',
              pinX: this.pinnedHighlight.pinX,
              pinZ: this.pinnedHighlight.pinZ,
            }
          : null,
      };
      localStorage.setItem('bp_investigation_v1', JSON.stringify(payload));
      if (this.savedDocs && this.savedDocs.size > 0) {
        const allDocs = [...this.savedDocs.values()];
        const stationDocs = allDocs.filter((d) => !(d?.sourceUrl || d?.verbatim));
        const histDocs = allDocs.filter((d) => Boolean(d?.sourceUrl || d?.verbatim));
        const kept = [...histDocs.slice(-Math.max(0, 96 - stationDocs.length)), ...stationDocs].slice(-96);
        localStorage.setItem('bp_investigation_docs_v1', JSON.stringify(kept));
      } else {
        localStorage.removeItem('bp_investigation_docs_v1');
      }
      this._syncNotebookTabCount?.();
    } catch (_) {
      /* ignore unavailable storage */
    }
  }

  recordDiscovery(id) {
    if (!id || typeof id !== 'string') return false;
    const isNew = !this.discoveries.has(id);
    this.discoveries.add(id);
    this._refreshDynamicSavedDocs?.();
    this._saveInvestigationState();
    if (isNew) {
      this.telemetry?.send?.('discovery_unlock', {
        discoveryId: id,
        totalDiscoveries: this.discoveries.size,
        floor: this.activeFloorId,
        room: this.currentRoom?.id || '',
      });
    }
    return isNew;
  }

  hasDiscovery(id) {
    return Boolean(id && this.discoveries.has(id));
  }

  _syncReturningTravelerUI() {
    const panel = document.getElementById('returning-panel');
    const sumEl = document.getElementById('returning-summary');
    const nameIn = document.getElementById('traveler-name-input');
    const enterBtn = document.getElementById('enter-btn');
    const hudName = document.getElementById('hud-traveler');
    const hudSep = document.getElementById('hud-traveler-sep');

    if (hudName && hudSep) {
      if (this.travelerName) {
        hudName.textContent = this.travelerName;
        hudName.classList.remove('hidden');
        hudSep.classList.remove('hidden');
      } else {
        hudName.textContent = '';
        hudName.classList.add('hidden');
        hudSep.classList.add('hidden');
      }
    }

    if (!panel) return;
    if (this.isReturningTraveler) {
      panel.classList.remove('hidden');
      if (nameIn && document.activeElement !== nameIn) {
        nameIn.value = this.travelerName;
      }
      const fid = this.savedTraveler?.f || this.activeFloorId || '1';
      const rm = this.savedTraveler?.r ? ` (Room ${this.savedTraveler.r})` : '';
      const badgeCnt = this.achievements ? this.achievements.unlocked.size : 0;
      const relayCnt = this.activeRelays ? this.activeRelays.size : 0;
      const clueCnt = this.discoveries ? this.discoveries.size : 0;
      const invTag = (relayCnt > 0 || clueCnt > 0)
        ? ` · ${relayCnt}/4 Relays · ${clueCnt} Clue${clueCnt === 1 ? '' : 's'} in Notebook [J]`
        : '';
      const greet = this.travelerName ? `Welcome back, ${this.travelerName}` : 'Welcome back';
      if (sumEl) {
        sumEl.textContent = `${greet} · Saved at Floor ${fid}${rm}${invTag} · ${badgeCnt}/32 Badges`;
      }
    } else {
      panel.classList.add('hidden');
      if (nameIn) nameIn.value = '';
    }

    if (enterBtn && !this.stationFull) {
      enterBtn.textContent = this._getEnterButtonLabel();
    }
  }

  _saveTravelerCookie() {
    if (this.travelerVisits < 1 && !this.started) return;
    const roomId = this.currentRoom?.id || this.savedTraveler?.r || '';
    const flStr = [...this.achievements.visitedFloors].join(',');
    const sb = (this.achievements.sawEastBaker ? 1 : 0) | (this.achievements.sawWestPorter ? 2 : 0);
    const payload = {
      v: 1,
      n: Math.max(1, this.travelerVisits),
      f: this.activeFloorId,
      x: Math.round(this.pos.x * 100) / 100,
      z: Math.round(this.pos.z * 100) / 100,
      y: Math.round(this.yaw * 1000) / 1000,
      r: String(roomId).slice(0, 12),
      a: this.achievements.toBitmaskHex(),
      fl: flStr,
      sb,
      nm: this.travelerName || '',
      lp: { ...this.liftFloors },
    };
    this.savedTraveler = payload;
    writeTravelerCookie(payload);
    this._lastCookieSaveAt = performance.now();
  }

  setMillerResidencyChoice(choice) {
    if (choice !== 'recommend' && choice !== 'self_first_term' && choice !== 'unsigned') return;
    this.millerResidencyChoice = choice;
    if (this.savedDocs && !this.savedDocs.has('miller_portico_grad_application')) {
      const app = this._buildDynamicStationDoc('miller_portico_grad_application');
      if (app) this.savedDocs.set(app.id, app);
    }
    this._refreshDynamicSavedDocs?.();
    this._saveInvestigationState();
  }

  async resetAllProgress() {
    clearTravelerCookie();
    this.achievements.resetAll();
    this.savedTraveler = null;
    this.isReturningTraveler = false;
    this.travelerVisits = 0;
    this.travelerName = '';
    this.foundJournals.clear();
    this.foundLetters.clear();
    this.activeRelays.clear();
    this.discoveries.clear();
    if (this.savedDocs) this.savedDocs.clear();
    this.pinnedHighlight = null;
    this.millerResidencyChoice = 'unsigned';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('bp_investigation_v1');
        localStorage.removeItem('bp_investigation_docs_v1');
      }
    } catch (_) { /* ignore */ }
    this._syncNotebookTabCount?.();
    this._updateBreadcrumbHUD?.();
    if (this._guideTab === 'notebook') this._renderNotebookCards?.();
    this._visitedRooms.clear();
    this.liftFloors = { baker_east: '1', porter_west: '1', adamson_lift: '1' };
    if (this.props) {
      this.props.liftFloors = { ...this.liftFloors };
      this.props.resetSessionState?.();
    }
    this.sound.setHarmonicCount(0);
    this._syncReturningTravelerUI();
    if (this.world?.spawn) {
      await this.setFloor(this.world.spawn.floor, this.world.spawn.x, this.world.spawn.z, this.world.spawn.yaw, true, 'spawn');
    }
    this.showToast('Cleared saved location, investigation notebook, relays, and achievements.');
  }

  _initFloatingDust() {
    // Myst-like sunlit floating dust motes around the player
    const count = this.isTouch ? 70 : 180;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = Math.random() * 3.6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 26;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.sunGlowMap,
      color: '#ffdf9e',
      size: 0.09,
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.dust = new THREE.Points(geo, mat);
    this.scene.add(this.dust);
  }

  _formatAgoShort(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '';
    if (sec < 90) return 'moments ago';
    if (sec < 3600) return `${Math.max(1, Math.round(sec / 60))}m ago`;
    if (sec < 86400) return `${Math.max(1, Math.round(sec / 3600))}h ago`;
    return `${Math.max(1, Math.round(sec / 86400))}d ago`;
  }

  _formatAsyncPresence(st, compact = false) {
    const snap = st || this._lastStatusSnapshot || {};
    const v24 = Number(snap.visitors24h || 0);
    const agoTxt = this._formatAgoShort(Number(snap.lastActiveAgoSec ?? -1));
    const localLogs = this.collab?.getLogbookEntries?.()?.length || 0;
    const localBoards = this.collab?.getActiveBoardCount?.() || 0;
    const logs = Math.max(Number(snap.logbookEntries || 0), localLogs);
    const boards = Math.max(Number(snap.chalkboardsActive || 0), localBoards);

    const bits = [];
    if (v24 > 0) bits.push(`${v24.toLocaleString()} traveler${v24 === 1 ? '' : 's'} today`);
    if (agoTxt && !compact) bits.push(`last ghost ${agoTxt}`);
    if (logs > 0) bits.push(`${logs} logbook note${logs === 1 ? '' : 's'}`);
    if (boards > 0) bits.push(`${boards} live chalkboard${boards === 1 ? '' : 's'}`);
    else if (!compact) bits.push('foyer chalkboard live');

    return bits.length > 0 ? `Quiet watch · ${bits.join(' · ')}` : 'Quiet watch aboard station';
  }

  _startTitleStatusPolling() {
    if (this.statusPollTimer) {
      clearTimeout(this.statusPollTimer);
      this.statusPollTimer = null;
    }
    const scheduleNext = () => {
      const baseMs = this.started ? 30000 : (this.stationFull ? 8000 : 5000);
      const jitterMs = Math.random() * (this.started ? 5000 : (this.stationFull ? 4000 : 2000));
      this.statusPollTimer = setTimeout(poll, baseMs + jitterMs);
    };
    const poll = async () => {
      this.statusPollTimer = null;
      if (typeof document !== 'undefined' && document.hidden) {
        scheduleNext();
        return;
      }
      const ghostEl = document.getElementById('ghost-status');
      const enterBtn = document.getElementById('enter-btn');
      const titleGuideBtn = document.getElementById('title-guide-btn');
      try {
        const res = await fetch('status', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const st = await res.json();
        this._lastStatusSnapshot = st;
        this.isCMU = Boolean(st.isCMU);
        if (st.idleLimitSec) this.idleLimitMs = st.idleLimitSec * 1000;
        const n = Number(st.online || 0);
        const cap = Number(st.maxConns || 1000);
        this.stationFull = Boolean(st.full) || n > cap;

        if (!this.started) {
          if (this.stationFull) {
            ghostEl.textContent = `Station Full, Please Wait (${n.toLocaleString()} ghosts aboard)`;
            ghostEl.classList.add('full');
            enterBtn.textContent = 'Station Full, Please Wait';
            enterBtn.disabled = true;
            if (titleGuideBtn) titleGuideBtn.disabled = true;
          } else {
            ghostEl.classList.remove('full');
            let floorSummary = '';
            const parts = [];
            if (n > 0 && st.byFloor && typeof st.byFloor === 'object') {
              for (const fid of ['4', '3', '2', '1', 'A', 'B.5', 'B', 'C']) {
                const cnt = Number(st.byFloor[fid] || 0);
                if (cnt > 0) parts.push(n === 1 ? `Floor ${fid}` : `Floor ${fid}: ${cnt}`);
              }
            }
            const evaN = Number(st.eva || 0);
            if (evaN > 0) parts.push(n === 1 ? 'EVA' : `EVA: ${evaN}`);
            if (parts.length > 0) floorSummary = ` (${parts.join(' · ')})`;
            if (n === 0) {
              ghostEl.textContent = this._formatAsyncPresence(st, false);
            } else {
              const v24 = Number(st.visitors24h || 0);
              const extra = v24 > n ? ` · ${v24.toLocaleString()} travelers today` : '';
              if (n === 1) ghostEl.textContent = `1 ghost currently wandering the station${floorSummary}${extra}`;
              else ghostEl.textContent = `${n.toLocaleString()} ghosts currently wandering the station${floorSummary}${extra}`;
            }
            enterBtn.textContent = this._getEnterButtonLabel();
            if (this.worldReady) {
              enterBtn.disabled = false;
              if (titleGuideBtn) titleGuideBtn.disabled = false;
            }
          }
        }
      } catch (_) {
        // Standalone local preview without relay
        if (!this.started) {
          ghostEl.textContent = this._formatAsyncPresence(null, false);
          this.stationFull = false;
          if (this.worldReady) {
            enterBtn.disabled = false;
            if (titleGuideBtn) titleGuideBtn.disabled = false;
          }
        }
      }
      scheduleNext();
    };

    if (!this._statusVisibilityBound && typeof document !== 'undefined') {
      this._statusVisibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && !this.started) {
          if (this.statusPollTimer) {
            clearTimeout(this.statusPollTimer);
            this.statusPollTimer = null;
          }
          poll();
        }
      });
    }
    poll();
  }

  _returnToMainScreen(reason) {
    if (this.podFlight.active) {
      if (this.shadows) this.shadows.sendPodReleaseHoming();
      this._abortLocalPodFlightToRoof();
    }
    if (this.started) {
      this._saveTravelerCookie();
      this.isReturningTraveler = this.travelerVisits >= 1;
    }
    this.started = false;
    this._allowHoverLook = false;
    this._hideMoveOnboarding(true);
    this.touch?.setEnabled(false);
    this._closeModals();
    document.exitPointerLock?.();
    if (this.shadows) this.shadows.disconnect();
    this._closeChatPanel();
    this._syncExteriorHull();
    document.getElementById('crosshair').classList.add('hidden');
    document.getElementById('location-plaque').classList.add('hidden');
    document.getElementById('minimap-wrap').classList.add('hidden');
    document.getElementById('controls-bar').classList.add('hidden');
    document.getElementById('eva-pod-hud')?.classList.add('hidden');
    document.getElementById('interact-prompt').classList.add('hidden');
    document.getElementById('shadow-chat-pill').classList.add('hidden');
    const notice = document.getElementById('idle-notice');
    if (notice && reason) {
      notice.textContent = reason;
      notice.classList.remove('hidden');
    }
    document.getElementById('title-overlay').classList.remove('hidden');
    this._syncReturningTravelerUI();
    this._startTitleStatusPolling();
  }

  async _loadWorld() {
    const statusEl = document.getElementById('loading-status');
    const enterBtn = document.getElementById('enter-btn');
    try {
      const resp = await fetch('data/meta.json?v=136');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      this.world = await resp.json();

      statusEl.textContent = 'Preparing Floor 1…';
      await this.ensureFloorLoaded(this.world.spawn.floor);

      this.building = new BuildingEngine(this.world, this.textures, { maxLights: this.isTouch ? 6 : 16 });
      this.props = new SteampunkPropSystem(this.world, this.building, this.textures, this.collab);
      this.props.gameRef = this;
      if (this.props.setpieces) {
        this.props.setpieces.activeRelayIds = this.activeRelays;
      }
      this.props.buildGlobalEvaPod4(this.scene);
      // All lifts default to Floor 1 (and sync live from the station relay on connect)
      for (const lf of (this.world.lifts || [])) {
        const cur = this.liftFloors[lf.id];
        if (!lf.stops.some((s) => s.floor === cur)) {
          this.liftFloors[lf.id] = '1';
        }
        this.props.setLiftFloor(lf.id, this.liftFloors[lf.id]);
      }
      this.shadows = new ShadowVisitorSystem(this.scene, this.building, {
        sessionId: this.telemetry.sessionId,
        onWelcome: (isCMU, selfId) => {
          this.isCMU = isCMU;
          if (selfId) this.selfGhostId = selfId;
        },
        onIdleBoot: () => this._returnToMainScreen('Returned to the main screen after 30 minutes of stillness.'),
        onChatMessage: (senderId, text) => this._handleIncomingChat(senderId, text),
        onPodState: (podMsg) => this._handleIncomingPodState(podMsg),
      });
      this.telemetry.attachShadows(this.shadows);
      this.collab.attachShadows(this.shadows);

      let startFloor = this.world.spawn.floor;
      let startX = this.world.spawn.x;
      let startZ = this.world.spawn.z;
      let startYaw = this.world.spawn.yaw;
      let restoreOn380Roof = false;

      const sv = this.savedTraveler;
      const validFloors = new Set(['C', 'B', 'B.5', 'A', '1', '2', '3', '4']);
      if (this.isReturningTraveler && sv && validFloors.has(sv.f) && Number.isFinite(sv.x) && Number.isFinite(sv.z)) {
        statusEl.textContent = `Restoring Floor ${sv.f}…`;
        await this.ensureFloorLoaded(sv.f);
        const onRoom =
          this.building.findRoomAt(sv.f, sv.x, sv.z) ||
          this.building.findRoomAt(sv.f, sv.x + 0.26, sv.z) ||
          this.building.findRoomAt(sv.f, sv.x - 0.26, sv.z) ||
          this.building.findRoomAt(sv.f, sv.x, sv.z + 0.26) ||
          this.building.findRoomAt(sv.f, sv.x, sv.z - 0.26);
        const in380RoofOrPod =
          sv.f === '3' && sv.x >= -104.60 && sv.x <= -102.42 && sv.z >= -12.25 && sv.z <= -6.32;
        if (in380RoofOrPod) {
          startFloor = '3';
          startX = sv.x;
          startZ = (sv.z < -8.98 && this.getLiftFloor('porter_west') !== '1') ? -7.40 : sv.z;
          if (Number.isFinite(sv.y)) startYaw = sv.y;
          restoreOn380Roof = true;
        } else if (onRoom) {
          startFloor = sv.f;
          startX = sv.x;
          startZ = sv.z;
          if (Number.isFinite(sv.y)) startYaw = sv.y;
          // If resuming inside an elevator cab, ensure that lift is parked at the resumed floor!
          for (const lf of (this.world.lifts || [])) {
            if (lf.stops.some((s) => s.floor === startFloor && s.roomId === onRoom.id)) {
              this.setLiftFloor(lf.id, startFloor, false);
            }
          }
        }
      }

      await this.setFloor(startFloor, startX, startZ, startYaw, true, 'spawn');
      if (restoreOn380Roof) {
        this._on380CabRoof = true;
        const cabY = this.building.getFloorY(this.getLiftFloor('porter_west'), -103.51);
        this.pos.y = cabY + 3.72 + EYE_HEIGHT;
        this._updateRoomHUD(true);
        this._syncIndoorDistanceCulling(true);
        this._syncSpatialLightPool();
      }
      this._syncReturningTravelerUI();

      this.worldReady = true;
      statusEl.textContent = '';
      statusEl.classList.add('hidden');
      if (!this.stationFull) {
        enterBtn.disabled = false;
        const tgBtn = document.getElementById('title-guide-btn');
        if (tgBtn) tgBtn.disabled = false;
      }

      this.telemetry.send('page_load', {
        loadMs: Math.round(performance.now() - this._bootT0),
        touch: this.isTouch,
        vw: window.innerWidth,
        vh: window.innerHeight,
        dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
        gpu: this._getGpuSummary(),
      });

      this.clock = new THREE.Clock();
      this._animate();
      this._initExteriorHull();
    } catch (err) {
      statusEl.textContent = `Error loading floor plans: ${err.message}`;
      this.telemetry.send('asset_error', { target: 'world_init', msg: String(err?.message || err) });
      console.error(err);
    }
  }

  _initExteriorHull() {
    Promise.all(['C', 'B', 'B.5', 'A', '1', '2', '3', '4'].map((f) => this.ensureFloorLoaded(f)))
      .then(() => {
        this._allFloorsLoadedForHull = true;
        this._syncExteriorHull();
      })
      .catch(() => {});
  }

  _syncExteriorHull() {
    const isExtView = !this.started || this.podFlight.active;
    if (!this._allFloorsLoadedForHull || !this.activeFloorId) {
      if (this.activeBuilding) this.activeBuilding.group.visible = !this.podFlight.active;
      return;
    }
    const visFloor = isExtView ? '__EXTERIOR__' : this.activeFloorId;
    const hull = this.building.getExteriorHullGroupForFloor(visFloor);
    if (hull && !hull.parent) {
      this.scene.add(hull);
    }
    if (hull && (isExtView || this._perfTier < 2)) {
      hull.visible = true;
    }
    if (this.activeBuilding) {
      this.activeBuilding.group.visible = !isExtView;
    }
    this._syncIndoorDistanceCulling(true);
  }

  _syncLightPoolSize() {
    const activeSlots = (this._perfTier >= 1 || this.isTouch) ? 3 : 6;
    this._activeLightPoolCount = activeSlots;
    if (!this._lightPool) return;
    for (let i = 0; i < this._lightPool.length; i++) {
      const slot = this._lightPool[i];
      slot.visible = i < activeSlots;
      if (i >= activeSlots) {
        slot.intensity = 0;
        slot.position.set(0, -9999, 0);
      }
    }
  }

  _setPerfTier(nextTier) {
    const clamped = Math.max(0, Math.min(2, nextTier | 0));
    if (clamped <= this._perfTier) return;
    this._perfTier = clamped;
    this._dprReduced = true;
    try {
      this.renderer.setPixelRatio(this._targetPixelRatio());
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    } catch (_) {}
    this._syncLightPoolSize();
    this._syncExteriorHull();
    this._syncIndoorDistanceCulling(true);
  }

  _ensureFloorSpatialIndex(floorId) {
    const bf = this.building?.builtFloors?.get(floorId);
    const pf = this.props?.builtFloors?.get(floorId);
    if (!bf || !pf || pf._spatialIndexed) return;
    pf._spatialIndexed = true;

    bf.group.updateMatrixWorld(true);
    pf.group.updateMatrixWorld(true);

    const extRoomIds = new Set();
    for (const r of (bf.rooms || [])) {
      const hasExtEdge = (r.edges || []).some((e) => Boolean(e.exterior));
      const cxR = Array.isArray(r.center) ? r.center[0] : 0;
      const czR = Array.isArray(r.center) ? r.center[1] : 0;
      const nearAtrium =
        Boolean(r.is219Suite) ||
        Math.hypot(cxR + 114.0, czR) < 16.0 ||
        (cxR > 133.0 && czR > -7.5 && czR < 3.5);
      if (hasExtEdge || nearAtrium) extRoomIds.add(r.id);
    }

    const adjRoomMap = new Map();
    const linkRooms = (a, b) => {
      if (!a || !b || a === b) return;
      if (!adjRoomMap.has(a)) adjRoomMap.set(a, new Set());
      if (!adjRoomMap.has(b)) adjRoomMap.set(b, new Set());
      adjRoomMap.get(a).add(b);
      adjRoomMap.get(b).add(a);
    };
    for (const dp of (bf.doorPassages || [])) {
      const rA = this.building.findRoomAt(floorId, dp.x + dp.nx * 0.45, dp.z + dp.nz * 0.45);
      const rB = this.building.findRoomAt(floorId, dp.x - dp.nx * 0.45, dp.z - dp.nz * 0.45);
      if (rA && rB) linkRooms(rA.id, rB.id);
    }
    bf._extRoomIds = extRoomIds;
    bf._adjRoomMap = adjRoomMap;

    for (const door of (bf.doors || [])) {
      if (door.group) door.group.updateMatrixWorld = _cullableUpdateMatrixWorld;
    }

    const wp = new THREE.Vector3();
    const propLights = [];
    pf.group.traverse((o) => {
      if (o.isPointLight) {
        o.getWorldPosition(wp);
        o.visible = false;
        propLights.push({ light: o, x: wp.x, y: wp.y, z: wp.z });
      }
    });
    pf._propLightSources = propLights;

    const box = new THREE.Box3();
    const clusters = [];
    for (const ch of pf.group.children) {
      if (ch.isLight) continue;
      box.setFromObject(ch);
      if (box.isEmpty()) continue;
      const cx = (box.min.x + box.max.x) * 0.5;
      const cz = (box.min.z + box.max.z) * 0.5;
      const rad = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z) * 0.5;
      const rm = this.building.findRoomAt(floorId, cx, cz);
      const isLandmarkAtrium =
        Boolean(rm && rm.is219Suite) ||
        Math.hypot(cx + 114.0, cz) < 16.0 ||
        (cx > 133.5 && cz > -7.5 && cz < 3.5) ||
        Math.hypot(cx + 103.5, cz + 7.7) < 8.5;
      const isOpenCirculation =
        isLandmarkAtrium ||
        !rm ||
        rm.spaceType === 'corridor' ||
        rm.spaceType === 'stairway' ||
        rm.spaceType === 'elevator';
      const hasExtWindow = isOpenCirculation || Boolean(rm && extRoomIds.has(rm.id));
      ch.updateMatrixWorld = _cullableUpdateMatrixWorld;
      clusters.push({
        obj: ch,
        baseVisible: ch.visible,
        cx,
        cz,
        rad,
        roomId: rm ? rm.id : '',
        isLandmarkAtrium,
        isOpenCirculation,
        hasExtWindow,
      });
    }
    pf._cullClusters = clusters;
    pf._allRestored = true;
    bf._allRestored = true;
  }

  _restoreFloorVisibility(floorId) {
    const bf = this.building?.builtFloors?.get(floorId);
    const pf = this.props?.builtFloors?.get(floorId);
    if (pf && pf._cullClusters && !pf._allRestored) {
      for (let i = 0; i < pf._cullClusters.length; i++) {
        const c = pf._cullClusters[i];
        if (c.obj.visible !== c.baseVisible) {
          c.obj.visible = c.baseVisible;
          if (c.baseVisible) c.obj.matrixWorldNeedsUpdate = true;
        }
      }
      pf._allRestored = true;
    }
    if (bf && !bf._allRestored) {
      for (const d of (bf.doors || [])) {
        if (d.group && !d.group.visible) {
          d.group.visible = true;
          d.group.matrixWorldNeedsUpdate = true;
        }
      }
      for (const sp of (bf.signPlates || [])) {
        if (!sp.mesh.visible) sp.mesh.visible = true;
      }
      bf._allRestored = true;
    }
  }

  _syncIndoorDistanceCulling(force = false) {
    if (this.props) {
      this.props._evaLightsNearCamera =
        !this.started ||
        this.podFlight.active ||
        (this.activeFloorId === '3' &&
          Math.hypot(this.camera.position.x + 103.51, this.camera.position.z + 11.6) < 28.0);
    }
    if (!this.activeFloorId || !this.activeBuilding || !this.activeProps) return;
    this._ensureFloorSpatialIndex(this.activeFloorId);

    if (!this.started || this.podFlight.active) {
      this._restoreFloorVisibility(this.activeFloorId);
      for (const fid of this._evaVisiblePropFloors) {
        this._restoreFloorVisibility(fid);
      }
      if (this.building?.exteriorHullRoot) {
        this.building.exteriorHullRoot.visible = true;
      }
      this._lastCullX = NaN;
      return;
    }

    const useCamPos = !this.started || this.podFlight.active || this.inspectState.active || this.inspectState.closing;
    const camX = useCamPos ? this.camera.position.x : this.pos.x;
    const camZ = useCamPos ? this.camera.position.z : this.pos.z;
    const curRoomId = this.currentRoom?.id || '';
    const tier = this._perfTier;
    if (
      !force &&
      tier === this._lastCullTier &&
      curRoomId === this._lastCullRoomId &&
      Math.hypot(camX - this._lastCullX, camZ - this._lastCullZ) < 0.65
    ) {
      return;
    }
    this._lastCullX = camX;
    this._lastCullZ = camZ;
    this._lastCullRoomId = curRoomId;
    this._lastCullTier = tier;

    const bf = this.activeBuilding;
    const pf = this.activeProps;
    const extIds = bf._extRoomIds;
    const adjSet = curRoomId && bf._adjRoomMap ? bf._adjRoomMap.get(curRoomId) : null;
    let curHasExtView =
      !curRoomId ||
      Boolean(extIds && extIds.has(curRoomId)) ||
      Boolean(this._on380CabRoof) ||
      camX > 130.0 ||
      Math.hypot(camX + 114.0, camZ) < 22.0;
    if (!curHasExtView && adjSet && extIds) {
      for (const nid of adjSet) {
        if (extIds.has(nid)) {
          curHasExtView = true;
          break;
        }
      }
    }

    if (this.building?.exteriorHullRoot) {
      this.building.exteriorHullRoot.visible = tier >= 2 ? curHasExtView : true;
    }

    const corrDist = tier >= 2 ? 38.0 : (tier === 1 ? 52.0 : 86.0);
    const extOfficeDist = tier >= 2 ? 22.0 : (tier === 1 ? 28.0 : 44.0);
    const intOfficeDist = tier >= 2 ? 15.0 : (tier === 1 ? 18.0 : 24.0);
    const doorDist = tier >= 2 ? 40.0 : (tier === 1 ? 54.0 : 86.0);
    const signDist = tier >= 2 ? 18.0 : (tier === 1 ? 24.0 : 36.0);
    const hyst = 1.6;

    const clusters = pf._cullClusters || [];
    for (let i = 0; i < clusters.length; i++) {
      const c = clusters[i];
      if (!c.baseVisible) {
        if (c.obj.visible) c.obj.visible = false;
        continue;
      }
      const d = Math.max(0, Math.hypot(c.cx - camX, c.cz - camZ) - c.rad);
      let lim = intOfficeDist;
      if (c.isLandmarkAtrium) lim = Math.max(corrDist, 96.0);
      else if (c.isOpenCirculation) lim = corrDist;
      else if (c.roomId && c.roomId === curRoomId) lim = Math.max(extOfficeDist, 32.0);
      else if (c.roomId && adjSet && adjSet.has(c.roomId)) lim = Math.max(intOfficeDist, tier >= 2 ? 18.0 : 24.0);
      else if (c.hasExtWindow && curHasExtView) lim = extOfficeDist;
      if (c.obj.visible) lim += hyst;
      const wantVis = d <= lim;
      if (c.obj.visible !== wantVis) {
        c.obj.visible = wantVis;
        if (wantVis) c.obj.matrixWorldNeedsUpdate = true;
      }
    }
    pf._allRestored = false;

    const doors = bf.doors || [];
    for (let i = 0; i < doors.length; i++) {
      const d = doors[i];
      const grp = d.group;
      if (!grp) continue;
      const dist = Math.hypot(d.x - camX, d.z - camZ);
      const lim = grp.visible ? doorDist + hyst : doorDist;
      const wantVis = d.openAmount > 0.001 || d.targetOpen > 0 || dist <= lim;
      if (grp.visible !== wantVis) {
        grp.visible = wantVis;
        if (wantVis) grp.matrixWorldNeedsUpdate = true;
      }
    }

    const signs = bf.signPlates || [];
    for (let i = 0; i < signs.length; i++) {
      const sp = signs[i];
      const dist = Math.hypot(sp.x - camX, sp.z - camZ);
      const lim = sp.mesh.visible ? signDist + hyst : signDist;
      const wantVis = dist <= lim;
      if (sp.mesh.visible !== wantVis) {
        sp.mesh.visible = wantVis;
      }
    }
    bf._allRestored = false;
  }

  _syncSpatialLightPool() {
    if (!this._lightPool || this._activeLightPoolCount <= 0) return;
    const kMax = this._activeLightPoolCount;
    const useCamPos = !this.started || this.podFlight.active || this.inspectState.active || this.inspectState.closing;
    const camX = useCamPos ? this.camera.position.x : this.pos.x;
    const camY = useCamPos ? this.camera.position.y : this.pos.y;
    const camZ = useCamPos ? this.camera.position.z : this.pos.z;
    const cands = this._lightCandidatesScratch;
    cands.length = 0;

    if (this.inspectLight && this.inspectLight.intensity > 0.001) {
      cands.push({
        score: -9999,
        x: this.inspectLight.position.x,
        y: this.inspectLight.position.y,
        z: this.inspectLight.position.z,
        colorHex: null,
        colorObj: this.inspectLight.color,
        intensity: this.inspectLight.intensity,
        distance: this.inspectLight.distance,
        decay: this.inspectLight.decay,
      });
    }

    const gatherFloorLights = (fid) => {
      const bf = this.building?.builtFloors?.get(fid);
      if (bf?.lightSources && (!this.podFlight.active || fid === this.activeFloorId)) {
        const ls = bf.lightSources;
        for (let i = 0; i < ls.length; i++) {
          const s = ls[i];
          const d = Math.hypot(s.x - camX, s.y - camY, s.z - camZ);
          if (d > s.distance + 46.0) continue;
          const fade = d <= s.distance + 28.0 ? 1.0 : Math.max(0, 1.0 - (d - (s.distance + 28.0)) / 18.0);
          if (fade <= 0.001) continue;
          cands.push({
            score: d - s.distance * 0.65,
            x: s.x,
            y: s.y,
            z: s.z,
            colorHex: s.colorHex,
            colorObj: null,
            intensity: s.intensity * fade,
            distance: s.distance,
            decay: s.decay,
          });
        }
      }
      const pf = this.props?.builtFloors?.get(fid);
      if (pf?._propLightSources) {
        const pls = pf._propLightSources;
        for (let i = 0; i < pls.length; i++) {
          const s = pls[i];
          const L = s.light;
          if (!L || L.intensity <= 0.001) continue;
          const rad = L.distance || 10.0;
          const d = Math.hypot(s.x - camX, s.y - camY, s.z - camZ);
          if (d > rad + 44.0) continue;
          const fade = d <= rad + 26.0 ? 1.0 : Math.max(0, 1.0 - (d - (rad + 26.0)) / 18.0);
          if (fade <= 0.001) continue;
          cands.push({
            score: d - rad * 0.75,
            x: s.x,
            y: s.y,
            z: s.z,
            colorHex: null,
            colorObj: L.color,
            intensity: L.intensity * fade,
            distance: rad,
            decay: L.decay ?? 2,
          });
        }
      }
    };

    if (this.podFlight.active && this._evaVisiblePropFloors.size > 0) {
      for (const fid of this._evaVisiblePropFloors) {
        this._ensureFloorSpatialIndex(fid);
        gatherFloorLights(fid);
      }
    } else if (this.activeFloorId) {
      gatherFloorLights(this.activeFloorId);
    }

    if (cands.length > 1) {
      cands.sort((a, b) => a.score - b.score);
    }

    for (let i = 0; i < kMax; i++) {
      const slot = this._lightPool[i];
      if (i < cands.length) {
        const c = cands[i];
        slot.position.set(c.x, c.y, c.z);
        if (c.colorObj) slot.color.copy(c.colorObj);
        else slot.color.setHex(c.colorHex);
        slot.intensity = c.intensity;
        slot.distance = c.distance;
        slot.decay = c.decay;
      } else {
        slot.intensity = 0;
        slot.position.set(0, -9999, 0);
      }
    }
  }

  async ensureFloorLoaded(floorId) {
    const flObj = this.world.floors.find((f) => f.id === floorId);
    if (!flObj || flObj.rooms) return flObj;
    if (!this.floorFetchPromises.has(floorId)) {
      const p = fetch(`data/floor_${floorId}.json?v=136`)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        })
        .then((data) => {
          flObj.rooms = data.rooms;
          return flObj;
        })
        .catch((err) => {
          // Clear cached rejection so transient network errors can be retried cleanly
          this.floorFetchPromises.delete(floorId);
          this.telemetry.send('asset_error', { target: `floor_${floorId}`, msg: String(err?.message || err) });
          throw err;
        });
      this.floorFetchPromises.set(floorId, p);
    }
    return this.floorFetchPromises.get(floorId);
  }

  _getGpuSummary() {
    try {
      const gl = this.renderer.getContext();
      if (!gl) return '';
      if (typeof gl.isContextLost === 'function' && gl.isContextLost()) return 'context_lost';
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const r = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      return String(r || '').slice(0, 120);
    } catch (_) {
      return '';
    }
  }

  async setFloor(floorId, x, z, yaw = null, instant = false, via = 'unknown', arrivalToast = '') {
    if (this._changingFloor && this._changingTargetFloor === floorId && via !== 'spawn') {
      this._floorChangedInAction = true;
      return;
    }
    this._floorChangedInAction = true;
    this._changingFloor = true;
    this._changingTargetFloor = floorId;
    this.closeObjectInspect(true);
    const prevFloor = this.activeFloorId;
    const reqId = ++this._floorReqId;
    const flMeta = this.world?.floors?.find((f) => f.id === floorId);
    if (via !== 'spawn' && flMeta && !flMeta.rooms) {
      this.showToast(`Loading Floor ${floorId}…`);
    }
    try {
      await this.ensureFloorLoaded(floorId);
    } catch (err) {
      if (reqId === this._floorReqId) {
        this._changingFloor = false;
        this._changingTargetFloor = null;
      }
      this.showToast(`Could not load Floor ${floorId}: ${err.message}`);
      return;
    }
    if (reqId !== this._floorReqId) return;

    const apply = () => {
      if (reqId !== this._floorReqId) return;
      if (this.podFlight.active) {
        if (this.shadows) this.shadows.sendPodReleaseHoming();
        this._abortLocalPodFlightToRoof();
      }
      this._changingFloor = false;
      this._changingTargetFloor = null;
      this._on380CabRoof = false;
      this._roofFallVel = 0;
      this._roofAirborne = false;
      this._roofZoneTag = '';
      if (this.activeBuilding) this.scene.remove(this.activeBuilding.group);
      if (this.activeProps) this.scene.remove(this.activeProps.group);

      this.activeFloorId = floorId;
      this.mapViewFloor = floorId;
      this.activeBuilding = this.building.buildFloor(floorId);
      this.activeProps = this.props.buildFloorProps(floorId);
      this.props?.setpieces?.setActiveFloor(floorId);
      this._ensureFloorSpatialIndex(floorId);

      this.scene.add(this.activeBuilding.group);
      this.scene.add(this.activeProps.group);
      this._syncExteriorHull();

      if (this.shadows) this.shadows.onFloorChanged();

      const fy = this.building.getFloorY(floorId, x);
      this.pos.set(x, fy + EYE_HEIGHT, z);
      if (yaw !== null) this.yaw = yaw;
      this.pitch = -0.02;
      // Disarm stairs until the player walks clear of every stair zone on the new floor
      this.stairArmed = false;
      this.stairCooldown = 1.2;
      this.stairElevOffset = 0;

      this._stuckAnchorInit = false;
      this._stuckElapsed = 0;
      this._fpsWindowStart = performance.now();
      this._fpsFrames = 0;

      if (via !== 'spawn' && this.started) {
        this.achievements.onFloorArrival(floorId, via);
        this._saveTravelerCookie();
        const rx = Math.round(x * 100) / 100;
        const rz = Math.round(z * 100) / 100;
        this.telemetry.send('floor_change', {
          fromFloor: prevFloor,
          toFloor: floorId,
          via,
          x: rx,
          z: rz,
        });
        const now = performance.now();
        this._floorChangeTimes.push(now);
        while (this._floorChangeTimes.length > 0 && now - this._floorChangeTimes[0] > 12000) {
          this._floorChangeTimes.shift();
        }
        if (this._floorChangeTimes.length >= 3) {
          this.telemetry.send('rapid_floor_flip', {
            fromFloor: prevFloor,
            toFloor: floorId,
            via,
            flipsIn12s: this._floorChangeTimes.length,
            x: rx,
            z: rz,
          });
        }
      }

      this._updateRoomHUD(true);
      this._syncIndoorDistanceCulling(true);
      this._syncSpatialLightPool();
      if ((via === 'lift' || via === 'compass_219') && this.activeBuilding?.doors) {
        // Start destination elevator doors shut so they glide open right in front of you upon arrival!
        const arrivalDoor = this.activeBuilding.doors.find(
          (d) => d.isElevator && Math.hypot(d.x - x, d.z - z) < 2.6
        );
        if (arrivalDoor) {
          arrivalDoor.openAmount = 0.0;
          arrivalDoor.targetOpen = 0;
          arrivalDoor.slid = false;
          arrivalDoor.forceClosedUntil = performance.now() + 180;
          if (arrivalDoor.leftLeaf && arrivalDoor.rightLeaf) {
            arrivalDoor.leftLeaf.scale.x = 1;
            arrivalDoor.rightLeaf.scale.x = 1;
            arrivalDoor.leftLeaf.position.x = -arrivalDoor.halfW * 0.5;
            arrivalDoor.rightLeaf.position.x = arrivalDoor.halfW * 0.5;
          }
        }
      }
      if (this.started) {
        this.achievements.onPositionSample(this.activeFloorId, this.pos.x, this.pos.z, this.currentRoom, this._visitedRooms.size);
      }
      this._drawMinimap();
      if (arrivalToast) {
        this.showToast(arrivalToast);
      }
    };

    for (const id of this._curtainTimers) clearTimeout(id);
    this._curtainTimers.length = 0;

    if (instant) {
      apply();
    } else {
      const curtain = document.getElementById('fade-curtain');
      curtain.classList.add('active');
      const t1 = setTimeout(() => {
        apply();
        this.sound.playLiftBell();
        const t2 = setTimeout(() => {
          if (reqId === this._floorReqId) curtain.classList.remove('active');
        }, 160);
        this._curtainTimers.push(t2);
      }, 280);
      this._curtainTimers.push(t1);
    }
  }

  toggleMachineryBoost(on) {
    this.machineryBoost = on ? 2.6 : 1.0;
  }

  showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    this.toastTimer = 3.8;
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.isSmallViewport = Math.min(window.innerWidth || 1024, window.innerHeight || 768) <= 440;
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(this._targetPixelRatio());
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Clear held movement keys if window loses focus so avatar never walks endlessly
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.isDragging = false;
    });
    window.addEventListener('focus', () => {
      this._fpsWindowStart = performance.now();
      this._fpsFrames = 0;
    });

    // Graceful WebGL context-loss handling with 3-strike circuit breaker & restore settle delay
    this.canvas.addEventListener('webglcontextlost', (e) => {
      this._contextLost = true;
      if (this._ctxRestoreTimer) {
        clearTimeout(this._ctxRestoreTimer);
        this._ctxRestoreTimer = null;
      }
      const now = performance.now();
      this._ctxLossTimes.push(now);
      while (this._ctxLossTimes.length > 0 && now - this._ctxLossTimes[0] > 20000) {
        this._ctxLossTimes.shift();
      }
      const recentLosses = this._ctxLossTimes.length;

      // Step down performance tier & pixel ratio immediately so any subsequent restore uses minimal VRAM
      this._dprReduced = true;
      if (this._perfTier < 1) this._setPerfTier(1);
      try {
        this.renderer.setPixelRatio(Math.min(1.0, this._targetPixelRatio()));
      } catch (_) {}

      if (recentLosses >= 3) {
        // Circuit breaker: stop calling e.preventDefault() so Safari/WebKit breaks out of infinite crash-restore loops
        this._contextHalted = true;
        const statusEl = document.getElementById('loading-status');
        if (statusEl && !this.started) {
          statusEl.textContent = 'Graphics context reset repeatedly — please reload the page or close other GPU-heavy tabs.';
          statusEl.classList.remove('hidden');
        }
        this.showToast('Graphics hardware reset repeatedly — reload tab to retry in safe mode.');
      } else {
        e.preventDefault();
        if (now - this._lastCtxLostTelemetryAt > 10000) {
          this.showToast('Graphics context paused — recovering GPU…');
        }
      }

      if (now - this._lastCtxLostTelemetryAt > 10000 || recentLosses === 3) {
        this._lastCtxLostTelemetryAt = now;
        this.telemetry.send('webgl_context_lost', {
          floor: this.activeFloorId,
          room: this.currentRoom?.id || '',
          x: Math.round(this.pos.x * 100) / 100,
          z: Math.round(this.pos.z * 100) / 100,
          losses20s: recentLosses,
          halted: this._contextHalted,
        }, { beacon: true });
      }
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      if (this._contextHalted) return;
      if (this._ctxRestoreTimer) clearTimeout(this._ctxRestoreTimer);
      // Let Safari's Metal GPU process settle briefly before resuming frame submission
      this._ctxRestoreTimer = setTimeout(() => {
        this._ctxRestoreTimer = null;
        this._contextLost = false;
        this._fpsWindowStart = performance.now();
        this._fpsFrames = 0;
        try {
          this.renderer.setPixelRatio(Math.min(1.0, this._targetPixelRatio()));
          this.renderer.setSize(window.innerWidth, window.innerHeight);
        } catch (_) {}
        if (this.worldReady && !this.stationFull) {
          const enterBtn = document.getElementById('enter-btn');
          if (enterBtn) enterBtn.disabled = false;
          const tgBtn = document.getElementById('title-guide-btn');
          if (tgBtn) tgBtn.disabled = false;
        }
        const now = performance.now();
        if (now - this._lastCtxRestoredTelemetryAt > 10000) {
          this._lastCtxRestoredTelemetryAt = now;
          this.telemetry.send('webgl_context_restored', { floor: this.activeFloorId });
          this.showToast('Graphics context restored.');
        }
      }, 450);
    });

    // Runtime error & unhandled rejection diagnostics
    window.addEventListener('error', (ev) => {
      if (this._jsErrorCount >= 6) return;
      this._jsErrorCount++;
      this.telemetry.send('js_error', {
        kind: 'error',
        msg: String(ev.message || 'Unknown error').slice(0, 180),
        file: String(ev.filename || '').split('/').pop().slice(0, 60),
        line: Number(ev.lineno || 0),
        floor: this.activeFloorId,
        room: this.currentRoom?.id || '',
      }, { beacon: true });
    });
    window.addEventListener('unhandledrejection', (ev) => {
      if (this._jsErrorCount >= 6) return;
      this._jsErrorCount++;
      const reason = ev.reason?.message || String(ev.reason || 'Unhandled rejection');
      this.telemetry.send('js_error', {
        kind: 'promise',
        msg: String(reason).slice(0, 180),
        floor: this.activeFloorId,
        room: this.currentRoom?.id || '',
      }, { beacon: true });
    });

    const emitPageExit = () => {
      if (!this.started) return;
      this._saveTravelerCookie();
      const now = performance.now();
      if (now - this._lastExitBeaconAt < 5000) return;
      this._lastExitBeaconAt = now;
      this.telemetry.send('page_exit', {
        floor: this.activeFloorId,
        room: this.currentRoom?.id || '',
        x: Math.round(this.pos.x * 100) / 100,
        z: Math.round(this.pos.z * 100) / 100,
        uniqueRooms: this._visitedRooms.size,
        journalsFound: this.foundJournals.size,
        relaysActivated: this.activeRelays.size,
      }, { beacon: true });
    };
    window.addEventListener('pagehide', emitPageExit);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        emitPageExit();
      } else {
        this._fpsWindowStart = performance.now();
        this._fpsFrames = 0;
      }
    });

    // Returning traveler name input & Clear reset button
    const nameInput = document.getElementById('traveler-name-input');
    if (nameInput) {
      const applyName = () => {
        this.travelerName = nameInput.value.replace(/[\r\n\t]/g, ' ').trim().slice(0, 28);
        this._syncReturningTravelerUI();
        if (this.travelerVisits >= 1) this._saveTravelerCookie();
      };
      nameInput.addEventListener('input', applyName);
      nameInput.addEventListener('change', applyName);
      nameInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          applyName();
          const enterBtn = document.getElementById('enter-btn');
          if (enterBtn && !enterBtn.disabled) enterBtn.click();
        }
      });
    }
    const clearBtn = document.getElementById('clear-progress-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.sound.init();
        this.resetAllProgress();
      });
    }

    // Enter button & Title Station Directory shortcut
    const enterStationNow = ({ lockPointer = true, showWelcomeToast = true, wakeUpRise = true } = {}) => {
      if (this.stationFull || this.started) return false;
      // Request pointer lock synchronously FIRST inside user gesture before hiding focused button!
      if (lockPointer && !this.isTouch) {
        this._tryPointerLock(true);
      }
      const wasReturning = this.isReturningTraveler;
      if (nameInput && !nameInput.closest('.hidden')) {
        this.travelerName = nameInput.value.replace(/[\r\n\t]/g, ' ').trim().slice(0, 28);
      }
      this.travelerVisits = Math.max(1, this.travelerVisits + 1);
      document.getElementById('title-overlay').classList.add('hidden');
      document.getElementById('idle-notice').classList.add('hidden');
      document.getElementById('crosshair').classList.remove('hidden');
      document.getElementById('location-plaque').classList.remove('hidden');
      document.getElementById('minimap-wrap').classList.remove('hidden');
      document.getElementById('controls-bar').classList.remove('hidden');
      this.started = true;
      this.camera.fov = 68;
      this.camera.near = INDOOR_CAMERA_NEAR;
      this.camera.updateProjectionMatrix();
      this._syncExteriorHull();
      this._allowHoverLook = !this.isTouch && lockPointer;
      this._hoverMouseInit = false;
      this._wakeUpProgress = (!wasReturning && wakeUpRise && this.activeFloorId === '1') ? 0.0 : 1.0;
      if (!wasReturning && wakeUpRise && this.activeFloorId === '1') {
        this.pitch = 0.04;
      }
      this._startMoveOnboarding();
      this.lastActivityAt = performance.now();
      this._fpsWindowStart = performance.now();
      this._fpsFrames = 0;
      this.sound.init();
      if (this.shadows) this.shadows.connect();
      this.telemetry.send('enter_station', {
        titleSec: Math.round((performance.now() - this._bootT0) / 100) / 10,
        touch: this.isTouch,
        floor: this.activeFloorId,
        room: this.currentRoom?.id || '',
        visitNum: this.travelerVisits,
      });
      this._updateRoomHUD(true);
      this._syncIndoorDistanceCulling(true);
      this._syncSpatialLightPool();
      this._syncReturningTravelerUI();
      this.achievements.onEnterStation();
      this.achievements.onPositionSample(this.activeFloorId, this.pos.x, this.pos.z, this.currentRoom, this._visitedRooms.size);
      this._saveTravelerCookie();
      if (this.isTouch) {
        this.touch.setEnabled(true);
        const el = document.documentElement;
        const fs = el.requestFullscreen || el.webkitRequestFullscreen;
        if (fs) {
          Promise.resolve(fs.call(el))
            .then(() => screen.orientation?.lock?.('landscape'))
            .catch(() => {});
        }
      }
      if (showWelcomeToast) {
        if (wasReturning) {
          const who = this.travelerName ? `, ${this.travelerName}` : '';
          const rmTxt = this.currentRoom?.id ? ` · Room ${this.currentRoom.id}` : '';
          this.showToast(`Welcome back${who} — resumed on Floor ${this.activeFloorId}${rmTxt}.`);
        } else {
          this.showToast('You blink awake in the Dietrich Grad Lounge (161D) as Saturn drifts outside the windows — read the Evacuation Note [E] or step out the east door toward the Atrium.');
        }
      }
      return true;
    };
    this._enterStationNow = enterStationNow;

    document.getElementById('enter-btn').addEventListener('click', () => {
      enterStationNow({ lockPointer: true, showWelcomeToast: true, wakeUpRise: true });
    });
    document.getElementById('title-guide-btn')?.addEventListener('click', () => {
      if (this.stationFull || !this.worldReady) return;
      this.sound.init();
      this.openGuideModal();
    });

    // Pointer lock & drag-look fallback (track unlock timestamp so we respect Chrome's ~1.25s post-Escape cooldown)
    document.addEventListener('pointerlockchange', () => {
      const wasLocked = this.pointerLocked;
      this.pointerLocked = document.pointerLockElement === this.canvas;
      if (this.pointerLocked) {
        this._allowHoverLook = false;
      } else if (wasLocked && !this.pointerLocked) {
        this._pointerUnlockAt = performance.now();
        this._allowHoverLook = false;
      }
    });
    document.addEventListener('pointerlockerror', () => {
      this.pointerLocked = false;
    });

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.started || this._isModalOpen() || this.isTouch) return;
      this.sound.init();
      if (this.inspectState.active) {
        if (e.button === 0) {
          this.isDragging = true;
          this.lastMouse = { x: e.clientX, y: e.clientY };
        }
        return;
      }
      if (!this.pointerLocked && e.button === 0) {
        this.isDragging = true;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        this._tryPointerLock();
      }
    });

    this.canvas.addEventListener('wheel', (e) => {
      if (!this.inspectState.active) return;
      e.preventDefault();
      const delta = Math.sign(e.deltaY) * 0.09;
      this.inspectState.zoomMul = Math.max(0.46, Math.min(1.60, this.inspectState.zoomMul + delta));
      this.lastActivityAt = performance.now();
    }, { passive: false });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.started || this._isModalOpen()) return;
      if (this.inspectState.active) {
        if (this.pointerLocked) {
          this.inspectState.orbitYaw = Math.max(-1.25, Math.min(1.25, this.inspectState.orbitYaw - e.movementX * 0.0032));
          this.inspectState.orbitPitch = Math.max(-0.52, Math.min(0.42, this.inspectState.orbitPitch - e.movementY * 0.0028));
          this.lastActivityAt = performance.now();
        } else if (this.isDragging) {
          const dx = e.clientX - this.lastMouse.x;
          const dy = e.clientY - this.lastMouse.y;
          this.lastMouse = { x: e.clientX, y: e.clientY };
          this.inspectState.orbitYaw = Math.max(-1.25, Math.min(1.25, this.inspectState.orbitYaw - dx * 0.0055));
          this.inspectState.orbitPitch = Math.max(-0.52, Math.min(0.42, this.inspectState.orbitPitch - dy * 0.0045));
          this.lastActivityAt = performance.now();
        }
        return;
      }
      if (this.pointerLocked) {
        const dYaw = e.movementX * 0.0022;
        const dPitch = e.movementY * 0.0022;
        this.yaw -= dYaw;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dPitch));
        if (Math.abs(e.movementX) > 1 || Math.abs(e.movementY) > 1) {
          this.lastActivityAt = performance.now();
          this.hadRecentInput = true;
          this._recordOnboardingLook(Math.abs(dYaw) + Math.abs(dPitch));
        }
      } else if (this.isDragging) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.lastMouse = { x: e.clientX, y: e.clientY };
        const dYaw = dx * 0.0042;
        const dPitch = dy * 0.0042;
        this.yaw -= dYaw;
        this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch - dPitch));
        this.lastActivityAt = performance.now();
        this.hadRecentInput = true;
        this._recordOnboardingLook(Math.abs(dYaw) + Math.abs(dPitch));
      } else if (this._allowHoverLook && e.target === this.canvas) {
        // Gentle cursor-delta look if browser refused pointer lock on #enter-btn so look never feels frozen!
        if (!this._hoverMouseInit) {
          this._hoverMouseInit = true;
          this._hoverLastMouse = { x: e.clientX, y: e.clientY };
          return;
        }
        const dx = Math.max(-48, Math.min(48, e.clientX - this._hoverLastMouse.x));
        const dy = Math.max(-48, Math.min(48, e.clientY - this._hoverLastMouse.y));
        this._hoverLastMouse = { x: e.clientX, y: e.clientY };
        const dYaw = dx * 0.0028;
        const dPitch = dy * 0.0024;
        this.yaw -= dYaw;
        this.pitch = Math.max(-1.25, Math.min(1.25, this.pitch - dPitch));
        if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
          this.lastActivityAt = performance.now();
          this.hadRecentInput = true;
          this._recordOnboardingLook(Math.abs(dYaw) + Math.abs(dPitch));
        }
      }
    });

    // Keyboard
    window.addEventListener('keydown', (e) => {
      // Allow Esc on title screen when Station Directory modal is open
      if (!this.started) {
        if (e.code === 'Escape' && !document.getElementById('guide-modal').classList.contains('hidden')) {
          e.preventDefault();
          this._closeModals();
        }
        return;
      }
      this.lastActivityAt = performance.now();
      this.hadRecentInput = true;

      if (this._isTypingInInput()) {
        if (e.code === 'Escape') {
          e.preventDefault();
          document.activeElement?.blur?.();
          if (this.chatOpen) this._closeChatPanel();
          else this._closeModals();
        }
        return;
      }

      if (
        !document.getElementById('logbook-modal').classList.contains('hidden') ||
        !document.getElementById('chalkboard-modal').classList.contains('hidden')
      ) {
        if (e.code === 'Escape') {
          e.preventDefault();
          this._closeModals();
        }
        return;
      }

      const code = e.code;
      this.keys.add(code);

      if (this.inspectState.active) {
        if (code === 'Escape' || code === 'KeyE') {
          e.preventDefault();
          this.closeObjectInspect();
          return;
        }
        if (code === 'Space') {
          e.preventDefault();
          this.operateInspectedObject();
          return;
        }
        if (code === 'Equal' || code === 'NumpadAdd') {
          this.inspectState.zoomMul = Math.max(0.46, this.inspectState.zoomMul - 0.10);
          return;
        }
        if (code === 'Minus' || code === 'NumpadSubtract') {
          this.inspectState.zoomMul = Math.min(1.60, this.inspectState.zoomMul + 0.10);
          return;
        }
        if (this.inspectState.item?.minigame) {
          const keysArr = this._mgBoundKeys || [];
          let wantedKey = '';
          if (/^Digit[1-9]$/.test(code)) {
            wantedKey = code.slice(5);
          } else if (/^Key[A-Z]$/.test(code)) {
            const letter = code.slice(3);
            if (keysArr.includes(letter)) wantedKey = letter;
          }
          if (wantedKey) {
            let idx = keysArr.indexOf(wantedKey);
            const hasExplicitKeys = keysArr.some((k) => Boolean(k));
            if (idx < 0 && !hasExplicitKeys && /^Digit[1-6]$/.test(code)) idx = Number(wantedKey) - 1;
            const fn = idx >= 0 ? this._mgBoundActions[idx] : null;
            if (typeof fn === 'function') {
              e.preventDefault();
              this._triggerMinigameAction(idx);
              return;
            }
          }
        }
      }

      if (this.podFlight.active) {
        if (code === 'KeyX') {
          e.preventDefault();
          this._triggerEvaPodClaws();
          return;
        }
        if (code === 'KeyL') {
          e.preventDefault();
          this._toggleEvaPodHeadlamps();
          return;
        }
        if (code === 'KeyH') {
          e.preventDefault();
          this._toggleEvaPodAutopilot();
          return;
        }
        if (code === 'KeyE') {
          const st = this.props?.evaPodState;
          const hm = this.props?.evaPodHome;
          if (st && hm && Math.hypot(st.x - hm.x, st.y - hm.y, st.z - hm.z) <= 3.85) {
            e.preventDefault();
            this.dockAndExitEvaPod();
          }
          return;
        }
        if (code === 'KeyF') {
          this.showToast('Fly EVA Pod 4 back to Pod Bay 4 (or press [H]) to dock before using interior lifts.');
          return;
        }
      }

      if (code === 'KeyG') {
        e.preventDefault();
        this.toggleGuideModal();
      } else if (code === 'KeyJ') {
        e.preventDefault();
        this.toggleNotebookModal();
      } else if (code === 'KeyM') {
        e.preventDefault();
        this.toggleFullMap();
      } else if (code === 'KeyB') {
        e.preventDefault();
        this.toggleBadgesModal();
      } else if (code === 'KeyF') {
        e.preventDefault();
        this.openQuickLiftModal();
      } else if (code === 'KeyC') {
        if (!this._isModalOpen()) {
          e.preventDefault();
          this._openNearestOrUnreadChat();
        }
      } else if (code === 'KeyE' || code === 'Space') {
        if (this._chairRide) {
          e.preventDefault();
          this._dismountChair();
        } else if (!this._isModalOpen() && this.nearestInteract) {
          e.preventDefault();
          this._interact();
        }
      } else if (code === 'Escape') {
        this._allowHoverLook = false;
        if (this._chairRide) this._dismountChair();
        else if (this.chatOpen) this._closeChatPanel();
        else this._closeModals();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // HUD buttons
    document.getElementById('minimap-wrap').addEventListener('click', () => this.toggleFullMap());
    document.getElementById('btn-guide')?.addEventListener('click', () => this.openGuideModal('directory'));
    document.getElementById('btn-notebook')?.addEventListener('click', () => this.toggleNotebookModal());
    document.getElementById('letter-open-notebook')?.addEventListener('click', () => this.openGuideModal('notebook'));
    document.getElementById('guide-tab-dir')?.addEventListener('click', () => this._setGuideTab('directory'));
    document.getElementById('guide-tab-notes')?.addEventListener('click', () => this._setGuideTab('notebook'));
    document.getElementById('close-guide')?.addEventListener('click', () => this._closeModals());
    document.getElementById('guide-clear-pin')?.addEventListener('click', () => {
      this.pinnedHighlight = null;
      this._saveInvestigationState();
      this._updateBreadcrumbHUD();
      this._renderGuideCards();
      this._drawMinimap();
    });
    document.getElementById('btn-map').addEventListener('click', () => this.toggleFullMap());
    document.getElementById('close-fullmap').addEventListener('click', () => this._closeModals());
    document.getElementById('btn-lift').addEventListener('click', () => this.openQuickLiftModal());
    document.getElementById('close-lift').addEventListener('click', () => this._closeModals());
    document.getElementById('btn-badges').addEventListener('click', () => this.toggleBadgesModal());
    document.getElementById('close-badges').addEventListener('click', () => this._closeModals());
    document.getElementById('close-reader').addEventListener('click', () => this._closeModals());
    document.getElementById('close-journal').addEventListener('click', () => this._closeModals());
    document.getElementById('close-letter').addEventListener('click', () => this._closeModals());
    document.getElementById('close-logbook').addEventListener('click', () => this._closeModals());
    document.getElementById('close-chalkboard').addEventListener('click', () => this._closeModals());
    document.getElementById('inspect-operate-btn').addEventListener('click', () => this.operateInspectedObject());
    document.getElementById('inspect-close-btn').addEventListener('click', () => this.closeObjectInspect());

    document.getElementById('btn-mute').addEventListener('click', (e) => {
      this.sound.init();
      const muted = this.sound.toggleMute();
      e.target.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    // Compass / shortcut toward Floor 2 and the 219 Suite
    document.getElementById('btn-orb-compass').addEventListener('click', () => {
      if (this.podFlight.active) {
        this.showToast('Dock EVA Pod 4 at Pod Bay 4 first ([H] Fly Home) before jumping inside to Suite 219.');
        return;
      }
      if (!this.world?.orb219) return;
      if (this.activeFloorId !== '2') {
        const porterLift = this.world.lifts.find((l) => l.id === 'porter_west');
        const stop2 = porterLift?.stops.find((s) => s.floor === '2');
        const destX = stop2 ? stop2.x : this.world.orb219.x + 18;
        const destZ = stop2 ? stop2.z : this.world.orb219.z;
        const destYaw = stop2 ? Math.atan2(-(stop2.outNx || 0), -(stop2.outNz || 1)) : Math.PI * 0.5;
        this.setLiftFloor('porter_west', '2');
        this.setFloor('2', destX, destZ, destYaw, false, 'compass_219');
        this.showToast('Floor 2, Porter West Lift. Step out and continue west into the 219 suite.');
      } else {
        const dx = this.world.orb219.x - this.pos.x;
        const dz = this.world.orb219.z - this.pos.z;
        const dist = Math.round(Math.hypot(dx, dz));
        this.yaw = Math.atan2(-dx, -dz);
        this.telemetry.send('compass_219', { floor: '2', distM: dist, room: this.currentRoom?.id || '' });
        this.showToast(`219 Suite is ${dist}m ahead.`);
      }
    });

    // Tap/click the interaction prompt to interact (primary method on touch screens)
    document.getElementById('interact-prompt').addEventListener('click', () => {
      this.sound.init();
      if (this.podFlight.active) {
        this.dockAndExitEvaPod();
        return;
      }
      if (this._chairRide) {
        this._dismountChair();
        return;
      }
      this._interact();
    });

    // EVA Pod 4 Flight Helm UI Buttons (blur immediately so Space/keys always control flight!)
    document.getElementById('eva-btn-claws')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.sound.init();
      this._triggerEvaPodClaws();
    });
    document.getElementById('eva-btn-lamps')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.sound.init();
      this._toggleEvaPodHeadlamps();
    });
    document.getElementById('eva-btn-home')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.sound.init();
      this._toggleEvaPodAutopilot();
    });
    document.getElementById('eva-btn-dock')?.addEventListener('click', (e) => {
      e.currentTarget.blur();
      this.sound.init();
      this.dockAndExitEvaPod();
    });
    const bindHoldVert = (btnId, dir) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;
      const start = (ev) => { ev.preventDefault(); this.podFlight.vertBtn = dir; };
      const stop = () => { if (this.podFlight.vertBtn === dir) this.podFlight.vertBtn = 0; };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', stop);
      btn.addEventListener('pointercancel', stop);
      btn.addEventListener('pointerleave', stop);
    };
    bindHoldVert('eva-btn-up', 1);
    bindHoldVert('eva-btn-down', -1);

    // Proximity shadow messaging UI events
    document.getElementById('shadow-chat-pill').addEventListener('click', () => {
      this.sound.init();
      this._openNearestOrUnreadChat();
    });
    document.getElementById('close-chat').addEventListener('click', () => {
      this._closeChatPanel();
    });
    const chatInput = document.getElementById('chat-input');
    chatInput.addEventListener('focus', () => {
      this.keys.clear();
      this.touch?.reset();
      document.exitPointerLock?.();
    });
    document.getElementById('chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this._submitChatMessage();
    });

    // Room inspection on the full floor plan (hover with a mouse, tap on touch screens)
    const fCanvas = document.getElementById('fullmap-canvas');
    const inspect = (e) => {
      if (!this._fullMapTransform) return;
      const rect = fCanvas.getBoundingClientRect();
      const cx = (e.clientX - rect.left) * (fCanvas.width / rect.width);
      const cy = (e.clientY - rect.top) * (fCanvas.height / rect.height);
      const { minX, minZ, scale, padX, padY } = this._fullMapTransform;
      const wx = (cx - padX) / scale + minX;
      const wz = (cy - padY) / scale + minZ;
      const r = this.building.findRoomAt(this.mapViewFloor, wx, wz);
      const infoEl = document.getElementById('fullmap-hover-info');
      const nearPin = STATION_HIGHLIGHTS.find(
        (h) => h.floor === this.mapViewFloor && Math.hypot((h.pinX - minX) * scale + padX - cx, (h.pinZ - minZ) * scale + padY - cy) <= 13
      );
      if (nearPin) {
        infoEl.textContent = `✦ LANDMARK: ${nearPin.title} (${nearPin.badge}) — Press [G] to pin or step there`;
      } else if (r) {
        const tag = r.is219Suite ? '219 Suite · ' : '';
        const isGenCls =
          r.dept === 'Classroom' ||
          ((r.spaceType === 'classroom' || r.spaceType === 'auditorium') && /enrollment/i.test(r.dept || ''));
        const dClean = !r.dept
          ? 'Baker–Porter Common'
          : (isGenCls ? (r.spaceType === 'auditorium' ? 'Lecture Auditorium' : 'University Classroom') : r.dept);
        infoEl.textContent = `${tag}Room ${r.id} · ${this._prettyType(r.spaceType)} · ${dClean} (${r.areaSqFt} sf)`;
      } else {
        infoEl.textContent = 'Exterior — Solar System';
      }
    };
    fCanvas.addEventListener('mousemove', inspect);
    fCanvas.addEventListener('pointerdown', inspect);
  }

  _interact() {
    if (!this.started || this._changingFloor || this._isModalOpen() || this.inspectState.active || !this.nearestInteract) return;
    this.lastActivityAt = performance.now();
    this.hadRecentInput = true;
    const item = this.nearestInteract;
    const label = String(item.label || '');
    this.telemetry.send('interact', {
      label: label.slice(0, 100),
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
      x: Math.round(this.pos.x * 100) / 100,
      z: Math.round(this.pos.z * 100) / 100,
    });
    this._floorChangedInAction = false;
    if (item.chairRide) {
      this._mountChair(item.chairRide);
      return;
    }
    const msg = item.action(this.sound, this);
    this.achievements.onInteract(label);
    // Ladders change floors; books, photos, letters, text screens, and lifts open their own modals.
    // Every other 3D computer, instrument, cabinet, diagram screen, chalkboard, or apparatus opens Close-Up 3D View!
    const isLadder = /^(Climb|Descend) Ladder/i.test(label);
    if (!this._isModalOpen() && !this._floorChangedInAction && !isLadder && !item.isShaftDrop) {
      this.openObjectInspect(item, msg || '');
    } else if (msg) {
      this.showToast(msg);
    }
  }

  _mountChair(chairState) {
    if (!chairState || this.podFlight?.active) return;
    this._chairRide = chairState;
    this._chairCasterTimer = 0;
    this.pos.x = chairState.x;
    this.pos.z = chairState.z;
    const fy = this.building.getFloorY(this.activeFloorId, chairState.x);
    this.pos.y = fy + 1.18;
    // Face downhill (-x, west) and give a clean initial kick-off down the Baker Hall grade!
    if (Math.hypot(chairState.vx, chairState.vz) < 0.25) {
      this.yaw = Math.PI * 0.5;
      chairState.vx = -1.85;
      chairState.vz = 0;
    }
    this.sound.playClockTick?.();
    this.showToast('Coasting down the Baker Hall slope! [W] Kick Off · [A/D] Steer · [S] Heel Brake · [E] Stand Up');
  }

  _dismountChair(silent = false) {
    const c = this._chairRide;
    if (!c) return;
    this._chairRide = null;
    c.vx = 0;
    c.vz = 0;
    const fy = this.building.getFloorY(this.activeFloorId, this.pos.x);
    this.pos.y = fy + EYE_HEIGHT;
    c.chairGroup.position.set(c.x, fy, c.z);
    const promptEl = document.getElementById('interact-prompt');
    if (promptEl) promptEl.classList.add('hidden');
    if (!silent) {
      this.sound.playClockTick?.();
      this.showToast('Stood up from the Baker Hall swivel chair.');
    }
  }

  _getEffectiveColliders() {
    const baseCols = this.activeBuilding ? this.activeBuilding.colliders : [];
    if (!this.activeBuilding?.doors || (this.currentRoom && this.currentRoom.spaceType === 'elevator')) {
      return baseCols;
    }
    const nowMs = performance.now();
    let extra = null;
    for (const d of this.activeBuilding.doors) {
      const forceShut = Boolean(d.forceClosedUntil && nowMs < d.forceClosedUntil && (d.openAmount ?? 0) < 0.35);
      const liftClosed = Boolean(
        d.isElevator && d.liftId && this.getLiftFloor(d.liftId) !== this.activeFloorId && (d.openAmount ?? 0) < 0.35
      );
      if (d.isSealed || forceShut || liftClosed) {
        if (!extra) extra = [];
        const hw = (d.halfW || 0.65) + 0.12;
        const ddx = d.dx ?? 1;
        const ddz = d.dz ?? 0;
        extra.push({
          x1: d.x - ddx * hw,
          z1: d.z - ddz * hw,
          x2: d.x + ddx * hw,
          z2: d.z + ddz * hw,
        });
      }
    }
    return extra ? baseCols.concat(extra) : baseCols;
  }

  _stepCircleAgainstColliders(curX, curZ, dxTotal, dzTotal, radius = PLAYER_RADIUS) {
    const dist = Math.hypot(dxTotal, dzTotal);
    const subSteps = Math.max(1, Math.min(12, Math.ceil(dist / 0.08)));
    const subDx = dxTotal / subSteps;
    const subDz = dzTotal / subSteps;
    const cols = this._getEffectiveColliders();
    let x = curX;
    let z = curZ;
    let blockedX = false;
    let blockedZ = false;

    for (let step = 0; step < subSteps; step++) {
      let nx = x + subDx;
      let nz = z + subDz;
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < cols.length; i++) {
          const col = cols[i];
          const minX = Math.min(col.x1, col.x2) - radius;
          const maxX = Math.max(col.x1, col.x2) + radius;
          if (nx < minX || nx > maxX) continue;
          const minZ = Math.min(col.z1, col.z2) - radius;
          const maxZ = Math.max(col.z1, col.z2) + radius;
          if (nz < minZ || nz > maxZ) continue;

          const vx = col.x2 - col.x1;
          const vz = col.z2 - col.z1;
          const l2 = vx * vx + vz * vz;
          if (l2 < 1e-6) continue;
          let t = ((nx - col.x1) * vx + (nz - col.z1) * vz) / l2;
          t = Math.max(0, Math.min(1, t));
          const px = col.x1 + t * vx;
          const pz = col.z1 + t * vz;
          const ddx = nx - px;
          const ddz = nz - pz;
          const d2 = ddx * ddx + ddz * ddz;
          if (d2 < radius * radius && d2 > 1e-8) {
            const d = Math.sqrt(d2);
            const push = radius - d;
            const pxPush = (ddx / d) * push;
            const pzPush = (ddz / d) * push;
            if (Math.abs(pxPush) > 0.002) blockedX = true;
            if (Math.abs(pzPush) > 0.002) blockedZ = true;
            nx += pxPush;
            nz += pzPush;
          }
        }
      }
      if (this._isInsideStationEnvelope(this.activeFloorId, nx, nz) || !this._isInsideStationEnvelope(this.activeFloorId, x, z)) {
        x = nx;
        z = nz;
      } else {
        blockedX = true;
        blockedZ = true;
      }
    }
    return { x, z, blockedX, blockedZ };
  }

  getLiftFloor(liftId) {
    return this.liftFloors?.[liftId] || '1';
  }

  setLiftFloor(liftId, floorId, persist = true, broadcast = true) {
    if (!liftId || !floorId) return;
    this.liftFloors[liftId] = floorId;
    if (this.props?.setLiftFloor) this.props.setLiftFloor(liftId, floorId);
    if (broadcast && this.collab?.setSharedLiftFloor) {
      this.collab.setSharedLiftFloor(liftId, floorId);
    }
    if (persist) this._saveTravelerCookie();
  }

  isLiftSummoning(liftId) {
    return this._liftSummons.has(liftId);
  }

  callLift(liftId, targetFloor, elevDoor = null, manual = false) {
    if (!liftId || !targetFloor) return;
    const lift = this.world?.lifts?.find((l) => l.id === liftId);
    if (!lift) return;
    const curFloor = this.getLiftFloor(liftId);
    if (curFloor === targetFloor) {
      if (manual) {
        this.sound?.playLiftBell?.();
        if (elevDoor) {
          elevDoor.forceClosedUntil = 0;
          elevDoor.targetOpen = 1;
          elevDoor.openAmount = Math.max(elevDoor.openAmount, 0.35);
        }
        this.showToast(`${lift.name} doors open — step inside the cab to select a floor.`);
      }
      return;
    }
    if (this._liftSummons.has(liftId)) return;

    const fromIdx = Math.max(0, lift.stops.findIndex((s) => s.floor === curFloor));
    const toIdx = Math.max(0, lift.stops.findIndex((s) => s.floor === targetFloor));
    const hops = Math.max(1, Math.abs(toIdx - fromIdx));
    const travelMs = 850 + hops * 550;

    if (this.props) {
      if (!this.props._liftSummonTargets) this.props._liftSummonTargets = {};
      this.props._liftSummonTargets[liftId] = targetFloor;
    }
    if (this.sound?.playLiftCallTravel) this.sound.playLiftCallTravel(travelMs / 1000);
    else this.sound?.playLeverClunk?.();
    this.showToast(`Calling ${lift.name} from Floor ${curFloor}…`);

    const timer = setTimeout(() => {
      this._liftSummons.delete(liftId);
      if (this.props?._liftSummonTargets) delete this.props._liftSummonTargets[liftId];
      this.setLiftFloor(liftId, targetFloor, true, true);
      if (this.activeFloorId === targetFloor) {
        this.sound?.playLiftBell?.();
        const doorObj = elevDoor || this.activeBuilding?.doors?.find((d) => d.isElevator && d.liftId === liftId);
        if (doorObj) {
          doorObj.forceClosedUntil = 0;
          doorObj.targetOpen = 1;
          doorObj.openAmount = Math.max(doorObj.openAmount, 0.35);
        }
        this.showToast(`${lift.name} arrived at Floor ${targetFloor} — step inside!`);
      }
    }, travelMs);
    this._liftSummons.set(liftId, { targetFloor, timer });
  }

  async dropDown380ElevatorShaft() {
    if (this._shaftDrop?.active || this._changingFloor || this.activeFloorId !== '3') return;
    this.closeObjectInspect(true);
    this._floorChangedInAction = true;
    const destFloor = this.getLiftFloor('porter_west');
    const pwLift = this.world?.lifts?.find((l) => l.id === 'porter_west');
    const destStop = pwLift?.stops?.find((s) => s.floor === destFloor) || pwLift?.stops?.find((s) => s.floor === '2');
    const actualFloor = destStop?.floor || '2';
    try {
      await this.ensureFloorLoaded(actualFloor);
    } catch (err) {
      this.showToast(`Could not load Floor ${actualFloor} shaft cab: ${err.message}`);
      return;
    }
    if (this.activeFloorId !== '3') return;
    this._on380CabRoof = false;
    this._roofFallVel = 0;
    this._roofAirborne = false;
    const yDest = this.building.getFloorY(actualFloor, destStop?.x ?? -103.71);
    const curFeetY = this.pos.y - EYE_HEIGHT;
    const dropMeters = Math.max(2.2, curFeetY - yDest);
    // Crisp drop through the 0.94m × 0.94m open roof escape hatch into the elevator cab below!
    const phase1Dur = Math.max(0.28, Math.min(1.25, Math.sqrt((2 * Math.max(1.2, dropMeters - 1.65)) / 15.5)));
    if (this.sound?.playCabHatchDrop) this.sound.playCabHatchDrop(phase1Dur);
    const stories = dropMeters > 7.0 ? 2 : 1;
    this._shaftDrop = {
      active: true,
      elapsed: 0,
      phase1Dur,
      totalDur: phase1Dur + 0.28,
      switchedFloor: false,
      destFloor: actualFloor,
      stories,
      destX: destStop?.x ?? -103.71,
      destZ: destStop?.z ?? -7.35,
      startX: this.pos.x,
      startY: this.pos.y,
      startZ: this.pos.z,
      targetX: destStop?.x ?? -103.71,
      targetZ: (destStop?.z ?? -7.35) - 0.04,
    };
  }

  _isValid380CabRoofOrPodPos(px, pz) {
    const parked = this.getLiftFloor('porter_west');
    const maxCabZ = parked === '2' ? -6.12 : -6.46;
    // 1. Walkable copper-and-iron elevator cab roof inside shaft 380 (>= 0.34m from shaft walls -> zero camera clipping!)
    if (px >= -104.32 && px <= -102.68 && pz >= -8.88 && pz <= maxCabZ) {
      return true;
    }
    // 2. When Porter West Lift is parked on Floor 1 AND EVA Pod 4 is docked at Bay 4,
    // its roof aligns flush with the 1.18m Pod Bay 4 umbilical airlock door (z = -9.18) and spherical cabin!
    if (parked === '1' && this.props?.evaPodState?.status === 0) {
      if (px >= -103.82 && px <= -103.20 && pz >= -10.80 && pz <= -8.78) {
        return true;
      }
      if (pz >= -11.96 && Math.hypot(px + 103.51, pz + 11.34) <= 0.84) {
        return true;
      }
    }
    return false;
  }

  _handleIncomingPodState(msg) {
    if (!msg || !this.props) return;
    const st = this.props.evaPodState;

    if (this.podFlight.active) {
      // Rare simultaneous launch contention: another visitor claimed Pod 4 first!
      if (msg.status === 1 && msg.pilotId !== 0 && this.selfGhostId !== 0 && msg.pilotId !== this.selfGhostId) {
        this._abortLocalPodFlightToRoof();
        this.showToast('Another visitor launched EVA Pod 4 moments before you!');
      } else {
        // Ignore our own pose echoes & any stale pre-launch docked/homing packets while piloting!
        return;
      }
    }

    const prevStatus = st.status;
    st.status = msg.status;
    st.pilotId = msg.pilotId;
    st.pilotName = msg.pilotName || '';
    st.flags = msg.flags;
    st.tx = msg.x;
    st.ty = msg.y;
    st.tz = msg.z;
    st.tyaw = msg.yaw;
    st.tpitch = msg.pitch;
    st.troll = msg.roll;

    // If not yet initialized or transitioning from docked, keep smooth continuity
    if (prevStatus === 0 && msg.status !== 0 && Math.hypot(st.tx - st.x, st.ty - st.y, st.tz - st.z) > 8.0) {
      st.x = st.tx;
      st.y = st.ty;
      st.z = st.tz;
      st.yaw = st.tyaw;
      st.pitch = st.tpitch;
      st.roll = st.troll;
    }

    // If another bystander was standing inside docked Pod 4 when a pilot launched it, step them safely behind the airlock seal!
    if (st.status !== 0 && !this.podFlight.active && this.activeFloorId === '3' && this._on380CabRoof && this.pos.z < -8.96) {
      this.pos.x = -103.51;
      this.pos.z = -8.35;
      this.showToast('Vacuum bulkhead sealed as EVA Pod 4 detached from Pod Bay 4!');
    }
  }

  _abortLocalPodFlightToRoof() {
    this.podFlight.active = false;
    this.podFlight.autoHome = false;
    this.podFlight.vel.set(0, 0, 0);
    this.podFlight.vertBtn = 0;
    if (this.props?.evaPodState) {
      this.props.evaPodState.isLocalPilot = false;
      this.props.evaPodState.speed = 0;
    }
    this.camera.rotation.z = 0;
    this._clearEvaExteriorProps();
    document.getElementById('eva-pod-hud')?.classList.add('hidden');
    document.getElementById('minimap-wrap')?.classList.remove('hidden');
    if (this.activeBuilding) this.activeBuilding.group.visible = true;
    if (this.activeProps) this.activeProps.group.visible = true;
    this._syncExteriorHull();
    this.setLiftFloor('porter_west', '1', false);
    const roofY = this.building.getFloorY('1', -103.51) + 3.72 + EYE_HEIGHT;
    this.pos.set(-103.51, roofY, -7.40);
    this._on380CabRoof = true;
  }

  async enterAndUndockEvaPod() {
    if (this.podFlight.active || !this.props) return;
    if (this.props.evaPodState.status !== 0) {
      this.showToast('EVA Pod 4 is currently away from Pod Bay 4.');
      return;
    }
    this.closeObjectInspect(true);
    this._closeModals();
    // Request pointer lock synchronously inside the user gesture (before any await) so Safari/Chrome
    // immediately keep mouse-look + WASD pod steering active without needing an extra canvas click!
    if (!this.isTouch) this._tryPointerLock();
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }

    // Ensure all 8 exterior hull floors & 3D exterior wall colliders are ready before undocking!
    if (!this._allFloorsLoadedForHull) {
      try {
        await Promise.all(['C', 'B', 'B.5', 'A', '1', '2', '3', '4'].map((f) => this.ensureFloorLoaded(f)));
        this._allFloorsLoadedForHull = true;
      } catch (_) {}
    }
    this.building._ensureEvaPodColliderCache();

    if (this.props.evaPodState.status !== 0) return;

    const st = this.props.evaPodState;
    const hm = this.props.evaPodHome;

    // Anchor walking avatar safely on the cab roof while piloting outside
    this.pos.set(hm.x, hm.floorY + EYE_HEIGHT, -7.40);
    this._on380CabRoof = true;

    this.podFlight.active = true;
    this.podFlight.autoHome = false;
    this.podFlight.headlamps = true;
    this.podFlight.clawTimer = 0;
    this.podFlight.vertBtn = 0;
    this.podFlight.vel.set(0, 0, -3.6); // Smooth RCS push clear of the umbilical collar!

    st.isLocalPilot = true;
    st.status = 1;
    st.pilotId = this.selfGhostId || 1;
    st.pilotName = this.travelerName || '';
    st.flags = 1 | 4;
    st.x = hm.x;
    st.y = hm.y;
    st.z = hm.z - 0.72;
    st.yaw = 0;
    st.pitch = 0;
    st.roll = 0;
    st.speed = 3.6;

    this.yaw = 0;
    this.pitch = -0.02;

    if (this.activeBuilding) this.activeBuilding.group.visible = false;
    if (this.activeProps) this.activeProps.group.visible = false;
    this._syncExteriorHull();

    if (this.shadows) {
      this.shadows.sendPodUndock(this.travelerName);
      this.shadows.sendPodPose(st.flags, st.x, st.y, st.z, st.yaw, st.pitch, st.roll, true);
    }
    if (this.sound?.playEvaPodLatch) this.sound.playEvaPodLatch(false);

    document.getElementById('eva-pod-hud')?.classList.remove('hidden');
    document.getElementById('eva-btn-lamps')?.classList.add('active');
    document.getElementById('eva-btn-home')?.classList.remove('active');
    document.getElementById('minimap-wrap')?.classList.add('hidden');
    this._updateRoomHUD(true);
    this._updateAtmosphere(0, true);
    this.telemetry.send('pod_undock_local', { floor: '3' });
    this.showToast('EVA Pod 4 detached! Steer with Mouse + WASD (Shift to boost). Return to Pod Bay 4 (or press [H]) and press [E] to dock.');
  }

  dockAndExitEvaPod(force = false) {
    if (!this.podFlight.active || !this.props) return;
    const st = this.props.evaPodState;
    const hm = this.props.evaPodHome;
    if (!force && Math.hypot(st.x - hm.x, st.y - hm.y, st.z - hm.z) > 4.2) {
      this.showToast('Fly closer to Pod Bay 4 (or press [H] Fly Home) to engage the docking ring.');
      return;
    }

    this.podFlight.active = false;
    this.podFlight.autoHome = false;
    this.podFlight.vel.set(0, 0, 0);
    this.podFlight.vertBtn = 0;

    st.isLocalPilot = false;
    st.status = 0;
    st.pilotId = 0;
    st.pilotName = '';
    st.flags = 1;
    st.x = st.tx = hm.x;
    st.y = st.ty = hm.y;
    st.z = st.tz = hm.z;
    st.yaw = st.tyaw = 0;
    st.pitch = st.tpitch = 0;
    st.roll = st.troll = 0;
    st.speed = 0;
    this.camera.rotation.z = 0;

    // Guarantee Porter West Lift is waiting at Floor 1 so its cab roof sits flush outside the Pod Bay 4 airlock!
    this.setLiftFloor('porter_west', '1');
    this._clearEvaExteriorProps();
    if (this.activeBuilding) this.activeBuilding.group.visible = true;
    if (this.activeProps) this.activeProps.group.visible = true;
    this._syncExteriorHull();

    // Stand inside docked Pod 4 facing south toward the open umbilical doorway!
    this._on380CabRoof = true;
    this._roofAirborne = false;
    this._roofFallVel = 0;
    this.pos.set(hm.x, hm.floorY + EYE_HEIGHT, hm.z + 0.14);
    this.yaw = Math.PI;
    this.pitch = -0.02;

    if (this.shadows) this.shadows.sendPodDock();
    if (this.sound?.playEvaPodLatch) this.sound.playEvaPodLatch(true);

    document.getElementById('eva-pod-hud')?.classList.add('hidden');
    document.getElementById('interact-prompt')?.classList.add('hidden');
    document.getElementById('minimap-wrap')?.classList.remove('hidden');
    this._updateRoomHUD(true);
    this._updateAtmosphere(0, true);
    this.telemetry.send('pod_dock_local', { floor: '3' });
    this.showToast('Mated & pressurized at Pod Bay 4 — walk forward through the airlock collar onto the lift cab roof.');
  }

  _nearestFloorForElevation(worldY, worldX = 0) {
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    let bestId = '2';
    let bestDiff = Infinity;
    for (const fid of order) {
      const midY = this.building.getFloorY(fid, worldX) + 2.1;
      const d = Math.abs(worldY - midY);
      if (d < bestDiff) {
        bestDiff = d;
        bestId = fid;
      }
    }
    return bestId;
  }

  _syncEvaExteriorProps(worldY, worldX = 0) {
    if (!this.podFlight.active || !this.props || !this.building) return;
    const order = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    const scored = order.map((fid) => ({
      fid,
      d: Math.abs(worldY - (this.building.getFloorY(fid, worldX) + 2.1)),
    }));
    scored.sort((a, b) => a.d - b.d);

    // Always render the 2 floors nearest to the EVA Pod's altitude PLUS Floor 2 (so the two-story
    // Suite 219 / Suite 319 Glowing Orb & containment spire is always blazing through the windows!)
    const want = new Set([scored[0].fid, scored[1].fid, '2']);

    for (const oldFid of [...this._evaVisiblePropFloors]) {
      if (!want.has(oldFid)) {
        const built = this.props.builtFloors.get(oldFid);
        if (built?.group) {
          built.group.visible = false;
          if (built.group !== this.activeProps?.group && built.group.parent === this.scene) {
            this.scene.remove(built.group);
          }
        }
        this._evaVisiblePropFloors.delete(oldFid);
      }
    }

    let builtUncachedThisFrame = false;
    for (const fid of want) {
      if (!this._evaVisiblePropFloors.has(fid)) {
        const flObj = this.world?.floors?.find((f) => f.id === fid);
        if (!flObj || !flObj.rooms) continue;
        const alreadyBuilt = this.props.builtFloors.has(fid);
        if (!alreadyBuilt && builtUncachedThisFrame) continue;
        if (!alreadyBuilt) builtUncachedThisFrame = true;
        const built = this.props.buildFloorProps(fid);
        this._ensureFloorSpatialIndex(fid);
        this._restoreFloorVisibility(fid);
        if (built?.group) {
          built.group.visible = true;
          if (!built.group.parent) this.scene.add(built.group);
          this._evaVisiblePropFloors.add(fid);
        }
      }
    }
  }

  _clearEvaExteriorProps() {
    for (const fid of [...this._evaVisiblePropFloors]) {
      const built = this.props?.builtFloors?.get(fid);
      if (built?.group && built.group !== this.activeProps?.group) {
        built.group.visible = false;
        if (built.group.parent === this.scene) {
          this.scene.remove(built.group);
        }
      }
    }
    this._evaVisiblePropFloors.clear();
    this._lastEvaShadowFloor = '';
  }

  _triggerEvaPodClaws() {
    if (!this.props) return;
    this.podFlight.clawTimer = 1.6;
    this.props.evaPodState.manualClawFlex = 1.35;
    if (this.sound?.playEvaPodTelemetry) this.sound.playEvaPodTelemetry();
  }

  _toggleEvaPodHeadlamps() {
    this.podFlight.headlamps = !this.podFlight.headlamps;
    document.getElementById('eva-btn-lamps')?.classList.toggle('active', this.podFlight.headlamps);
    if (this.sound?.playClockTick) this.sound.playClockTick();
    this.showToast(this.podFlight.headlamps ? 'EVA Pod 4 Xenon Work-Headlamps: ON' : 'EVA Pod 4 Xenon Work-Headlamps: OFF');

    // Quiet wonder: flashing Pod 4's headlamps twice toward an unobstructed Porter 208D exterior
    // window pane inside the headlamp cone (~28 deg) draws 2 blinks first, then 3 blinks—recording
    // privately only when the third blink actually plays while the pilot is still watching!
    const mw = this.props?.miller208DWindow;
    if (this.podFlight.active && this.podFlight.headlamps && mw && typeof this.props?.evaluateMiller208DWindowSightline === 'function') {
      const st = this.props.evaPodState;
      const sight = this.props.evaluateMiller208DWindowSightline(
        { x: st.x, y: st.y, z: st.z },
        st.yaw,
        st.pitch,
        0.88,
        115
      );
      if (sight.visible) {
        const nowMs = performance.now();
        if (!Array.isArray(this.podFlight.millerBlinkStamps)) this.podFlight.millerBlinkStamps = [];
        this.podFlight.millerBlinkStamps = this.podFlight.millerBlinkStamps.filter((ts) => nowMs - ts <= 4500);
        this.podFlight.millerBlinkStamps.push(nowMs);
        if (this.podFlight.millerBlinkStamps.length >= 2 && mw.replyQueue.length === 0) {
          this.podFlight.millerBlinkStamps = [];
          if (mw.stage === 0) {
            mw.stage = 1;
            this.props.triggerMiller208DWindowReply(2, null);
          } else {
            this.props.triggerMiller208DWindowReply(3, () => {
              mw.stage = 2;
              this.discoveries?.add?.('pod4_208d_window_three_blinks');
              this._saveInvestigationState?.();
            });
          }
        }
      }
    }
  }

  _toggleEvaPodAutopilot() {
    if (!this.podFlight.active) return;
    this.podFlight.autoHome = !this.podFlight.autoHome;
    document.getElementById('eva-btn-home')?.classList.toggle('active', this.podFlight.autoHome);
    if (this.sound?.playEvaPodTelemetry) this.sound.playEvaPodTelemetry();
    this.showToast(
      this.podFlight.autoHome
        ? 'Autopilot engaged — guiding EVA Pod 4 safely back around the hull to Pod Bay 4…'
        : 'Autopilot disengaged — manual 6-DOF RCS helm control.'
    );
  }

  _updateEvaPodFlight(dt) {
    const st = this.props.evaPodState;
    const hm = this.props.evaPodHome;
    const pf = this.podFlight;
    if (pf.clawTimer > 0) pf.clawTimer = Math.max(0, pf.clawTimer - dt);

    // Optional keyboard yaw turn with ArrowLeft/ArrowRight
    if (this.keys.has('ArrowLeft')) this.yaw += dt * 1.65;
    if (this.keys.has('ArrowRight')) this.yaw -= dt * 1.65;

    const manualW = this.keys.has('KeyW') || this.keys.has('ArrowUp');
    const manualS = this.keys.has('KeyS') || this.keys.has('ArrowDown');
    const manualA = this.keys.has('KeyA');
    const manualD = this.keys.has('KeyD');
    const joyMag = this.touch ? Math.hypot(this.touch.moveX || 0, this.touch.moveY || 0) : 0;
    const anyManual = manualW || manualS || manualA || manualD || joyMag > 0.08;

    if (anyManual && pf.autoHome) {
      pf.autoHome = false;
      document.getElementById('eva-btn-home')?.classList.remove('active');
    }

    let thrusting = false;

    if (pf.autoHome) {
      // Building-safe 3D homing trajectory back to Pod Bay 4!
      const px = st.x, py = st.y, pz = st.z;
      const alignedSlot = Math.abs(px - hm.x) < 2.2 && Math.abs(py - hm.y) < 2.2 && pz <= hm.z + 0.15;
      const clearNorth = pz <= -17.0 || alignedSlot;
      let tx = hm.x, ty = hm.y, tz = hm.z, maxSpd = 12.0;

      if (!clearNorth) {
        const overFootprint = px > -168.0 && px < 176.0 && pz > -17.0 && pz < 38.0;
        if (overFootprint && py < 26.5) {
          tx = px; ty = 28.5; tz = pz; maxSpd = 16.0;
        } else {
          tx = hm.x; ty = 28.5; tz = -21.0; maxSpd = 21.0;
        }
      } else if (Math.hypot(px - hm.x, py - hm.y) > 0.72 && pz < -14.0) {
        tx = hm.x; ty = hm.y; tz = -19.0; maxSpd = 15.0;
      } else {
        const rem = Math.hypot(px - hm.x, py - hm.y, pz - hm.z);
        maxSpd = Math.max(2.4, Math.min(11.0, rem * 1.45));
      }

      const dx = tx - px, dy = ty - py, dz = tz - pz;
      const dist = Math.hypot(dx, dy, dz);
      const totalRem = Math.hypot(px - hm.x, py - hm.y, pz - hm.z);
      if (totalRem <= 0.48) {
        this.dockAndExitEvaPod(true);
        return true;
      }
      if (dist > 1e-4) {
        const goalVx = (dx / dist) * maxSpd;
        const goalVy = (dy / dist) * maxSpd;
        const goalVz = (dz / dist) * maxSpd;
        const blend = Math.min(1, dt * 5.5);
        pf.vel.x += (goalVx - pf.vel.x) * blend;
        pf.vel.y += (goalVy - pf.vel.y) * blend;
        pf.vel.z += (goalVz - pf.vel.z) * blend;
        thrusting = true;

        const rotAlpha = Math.min(1, dt * 4.5);
        if (totalRem < 7.0 && clearNorth) {
          // Face north (yaw = 0) so the rear umbilical hatch backs neatly into Pod Bay 4!
          let dyaw = -this.yaw;
          while (dyaw > Math.PI) dyaw -= Math.PI * 2;
          while (dyaw < -Math.PI) dyaw += Math.PI * 2;
          this.yaw += dyaw * rotAlpha;
          this.pitch += (-0.02 - this.pitch) * rotAlpha;
        } else if (Math.hypot(dx, dz) > 0.25) {
          const gYaw = Math.atan2(-dx, -dz);
          let dyaw = gYaw - this.yaw;
          while (dyaw > Math.PI) dyaw -= Math.PI * 2;
          while (dyaw < -Math.PI) dyaw += Math.PI * 2;
          this.yaw += dyaw * rotAlpha;
          const gPitch = Math.max(-0.55, Math.min(0.55, Math.asin(dy / dist) * 0.55));
          this.pitch += (gPitch - this.pitch) * rotAlpha;
        }
      }
      st.yaw = this.yaw;
      st.pitch = this.pitch;
      st.roll += (0 - st.roll) * Math.min(1, dt * 6.0);
    } else {
      st.yaw = this.yaw;
      st.pitch = Math.max(-1.28, Math.min(1.28, this.pitch));

      const cosP = Math.cos(st.pitch);
      const fwdX = -Math.sin(st.yaw) * cosP;
      const fwdY = Math.sin(st.pitch);
      const fwdZ = -Math.cos(st.yaw) * cosP;
      const rgtX = Math.cos(st.yaw);
      const rgtZ = -Math.sin(st.yaw);

      let inFwd = (manualW ? 1 : 0) - (manualS ? 1 : 0);
      let inStr = (manualD ? 1 : 0) - (manualA ? 1 : 0);
      if (this.touch) {
        inFwd += this.touch.moveY || 0;
        inStr += this.touch.moveX || 0;
      }

      let ax = fwdX * inFwd + rgtX * inStr;
      let ay = fwdY * inFwd;
      let az = fwdZ * inFwd + rgtZ * inStr;
      const aLen = Math.hypot(ax, ay, az);
      const isBoost = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Boolean(this.touch?.sprint);
      this._sprinting = isBoost;
      const maxSpeed = isBoost ? 24.0 : 12.5;

      if (aLen > 0.04) {
        thrusting = true;
        const scale = Math.min(1, aLen) / aLen;
        const accel = isBoost ? 34.0 : 22.0;
        pf.vel.x += ax * scale * accel * dt;
        pf.vel.y += ay * scale * accel * dt;
        pf.vel.z += az * scale * accel * dt;
        const vMag = pf.vel.length();
        if (vMag > maxSpeed) pf.vel.multiplyScalar(maxSpeed / vMag);
      } else {
        // Attitude-control station-keeping damping
        const damp = Math.exp(-2.85 * dt);
        pf.vel.multiplyScalar(damp);
        if (pf.vel.lengthSq() < 0.0004) pf.vel.set(0, 0, 0);
      }

      const goalRoll = Math.max(-0.18, Math.min(0.18, -inStr * 0.12));
      st.roll += (goalRoll - st.roll) * Math.min(1, dt * 6.5);
    }

    // Sub-stepped 3D exterior hull collision (guarantees Pod 4 can NEVER enter Baker–Porter Hall!)
    const stepX = pf.vel.x * dt;
    const stepY = pf.vel.y * dt;
    const stepZ = pf.vel.z * dt;
    const stepDist = Math.hypot(stepX, stepY, stepZ);
    if (stepDist > 1e-6) {
      const subs = Math.max(1, Math.min(10, Math.ceil(stepDist / 0.34)));
      let cx = st.x, cy = st.y, cz = st.z;
      let bumped = false;
      for (let s = 0; s < subs; s++) {
        const wantX = cx + stepX / subs;
        const wantY = cy + stepY / subs;
        const wantZ = cz + stepZ / subs;
        const [rx, ry, rz, hardBlocked] = this.building.resolveEvaPodCollision(cx, cy, cz, wantX, wantY, wantZ);
        if (Math.hypot(rx - wantX, ry - wantY, rz - wantZ) > 0.008 || hardBlocked) {
          bumped = true;
        }
        cx = rx; cy = ry; cz = rz;
      }
      if (bumped) {
        pf.vel.multiplyScalar(0.55);
        const now = performance.now();
        if (now - pf.lastBumpAt > 420 && pf.vel.length() > 1.2) {
          pf.lastBumpAt = now;
          this.sound?.playFootstep?.('metal');
        }
      }
      st.x = cx;
      st.y = cy;
      st.z = cz;
    }

    st.speed = pf.vel.length();
    st.flags = (pf.headlamps ? 1 : 0) | (pf.clawTimer > 0 ? 2 : 0) | (thrusting ? 4 : 0);

    if (thrusting) {
      const now = performance.now();
      if (now - pf.lastRcsSoundAt > 210) {
        pf.lastRcsSoundAt = now;
        if (this.sound?.playRcsPuff) this.sound.playRcsPuff(this._sprinting ? 1.0 : 0.68);
      }
    }

    if (this.shadows) {
      this.shadows.sendPodPose(st.flags, st.x, st.y, st.z, st.yaw, st.pitch, st.roll, false);
    }

    // Docking proximity prompt & HUD telemetry strip
    const distHome = Math.hypot(st.x - hm.x, st.y - hm.y, st.z - hm.z);
    const telemEl = document.getElementById('eva-pod-telem');
    if (telemEl) {
      telemEl.textContent = `BAY 4: ${distHome.toFixed(1)}m · ${st.speed.toFixed(1)} m/s`;
    }
    const dockBtn = document.getElementById('eva-btn-dock');
    const promptEl = document.getElementById('interact-prompt');
    if (distHome <= 3.85) {
      dockBtn?.classList.remove('hidden');
      if (promptEl && !this._isModalOpen()) {
        document.getElementById('interact-text').textContent = `Dock EVA Pod 4 at Pod Bay 4 & Exit Helm (${distHome.toFixed(1)}m)`;
        promptEl.classList.remove('hidden');
      }
      // Gentle magnetic soft-capture when creeping slowly right into the umbilical collar!
      if (distHome <= 0.62 && st.speed <= 1.8 && st.z >= hm.z - 0.55) {
        this.dockAndExitEvaPod();
        return true;
      }
    } else {
      dockBtn?.classList.add('hidden');
      promptEl?.classList.add('hidden');
    }

    return thrusting || st.speed > 0.05;
  }

  _step380CabRoofOrPod(curX, curZ, dx, dz) {
    const nx = curX + dx;
    const nz = curZ + dz;
    if (this._isValid380CabRoofOrPodPos(nx, nz)) return [nx, nz];
    if (this._isValid380CabRoofOrPodPos(nx, curZ)) return [nx, curZ];
    if (this._isValid380CabRoofOrPodPos(curX, nz)) return [curX, nz];
    // Smooth radial slide along the curved inner wall of the spherical EVA Pod
    if (this.getLiftFloor('porter_west') === '1' && curZ < -10.55) {
      const rx = nx + 103.51;
      const rz = Math.max(-12.14, nz) + 11.38;
      const r = Math.hypot(rx, rz);
      if (r > 1e-5) {
        const clampedX = -103.51 + (rx / r) * Math.min(0.935, r);
        const clampedZ = Math.max(-12.14, -11.38 + (rz / r) * Math.min(0.935, r));
        if (this._isValid380CabRoofOrPodPos(clampedX, clampedZ)) return [clampedX, clampedZ];
      }
    }
    return [curX, curZ];
  }

  _maxInspectRayDist(fx, fz, dirX, dirZ, desiredDist) {
    const cols = this._getEffectiveColliders();
    const bx = fx + dirX * (desiredDist + 0.30);
    const bz = fz + dirZ * (desiredDist + 0.30);
    const minX = Math.min(fx, bx), maxX = Math.max(fx, bx);
    const minZ = Math.min(fz, bz), maxZ = Math.max(fz, bz);
    const rx = bx - fx, rz = bz - fz;
    const rayLen = Math.hypot(rx, rz);
    if (rayLen < 1e-5) return desiredDist;
    let maxAllowed = desiredDist;
    let hitWall = false;
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i];
      if (fz < -9.35 && Math.abs(c.z1 + 9.187) < 0.12 && Math.abs(c.z2 + 9.187) < 0.12) continue;
      if (Math.max(c.x1, c.x2) < minX || Math.min(c.x1, c.x2) > maxX) continue;
      if (Math.max(c.z1, c.z2) < minZ || Math.min(c.z1, c.z2) > maxZ) continue;
      const sx = c.x2 - c.x1, sz = c.z2 - c.z1;
      const denom = rx * sz - rz * sx;
      if (Math.abs(denom) < 1e-8) continue;
      const qx = c.x1 - fx, qz = c.z1 - fz;
      const t = (qx * sz - qz * sx) / denom;
      const u = (qx * rz - qz * rx) / denom;
      if (t > 0.002 && t <= 1.0 && u >= -0.02 && u <= 1.02) {
        const rawDist = t * rayLen;
        const hitDist = rawDist > 0.24 ? (rawDist - 0.18) : Math.max(0.01, rawDist * 0.25);
        if (hitDist < maxAllowed) {
          maxAllowed = hitDist;
          hitWall = true;
        }
      }
    }
    return hitWall ? Math.max(0.01, maxAllowed) : Math.max(0.36, maxAllowed);
  }

  _cleanInspectTitle(rawLabel) {
    return String(rawLabel || 'Station Apparatus')
      .replace(/^(Inspect|Examine|Operate|Cycle|Bow|Feed|Spin|Flip|Pull|Toggle|Tune|Strike|Play|Tap|Read|Check|Wind| crank)\s+/i, '')
      .trim() || String(rawLabel || 'Station Apparatus');
  }

  openObjectInspect(item, statusMsg = '') {
    this._closeModals();
    document.exitPointerLock?.();
    this.keys.clear();
    document.getElementById('toast').classList.add('hidden');
    this.toastTimer = 0;

    const obj = item.inspectObj;
    const box = new THREE.Box3();
    if (obj) {
      obj.updateWorldMatrix(true, true);
      box.setFromObject(obj);
    }
    if (!obj || box.isEmpty()) {
      const iy = Number.isFinite(item.y) ? item.y : this.pos.y - 0.5;
      box.min.set(item.x - 0.42, iy - 0.42, item.z - 0.42);
      box.max.set(item.x + 0.42, iy + 0.42, item.z + 0.42);
    }

    const fx = (box.min.x + box.max.x) * 0.5;
    const fz = (box.min.z + box.max.z) * 0.5;
    const floorY = this.building.getFloorY(this.activeFloorId, fx);
    const totalH = Math.max(0.22, box.max.y - box.min.y);
    const spanXZ = Math.max(0.32, Math.min(2.4, Math.max(box.max.x - box.min.x, box.max.z - box.min.z)));
    const lbl = String(item.label || '');

    let fy = item.y || (box.min.y + totalH * 0.6);
    let basePitch = -0.14;
    let baseDist = 0.88;

    if (item.customInspect) {
      fy = Number.isFinite(item.customInspect.worldFy)
        ? item.customInspect.worldFy
        : floorY + (item.customInspect.fyOffset ?? 1.22);
      basePitch = item.customInspect.pitch ?? -0.08;
      baseDist = item.customInspect.dist ?? 1.25;
    } else if (/Schematic Screen|Chalkboard|Easel|Poster|Plate/i.test(lbl) && !/Chladni|Broken Plates/i.test(lbl)) {
      fy = Number.isFinite(item.y) ? item.y : floorY + 1.58;
      basePitch = -0.03;
      baseDist = 1.24;
    } else if (/Folio|Lectern/i.test(lbl)) {
      fy = box.min.y + totalH * 0.82;
      basePitch = -0.38;
      baseDist = 0.78;
    } else if (
      box.min.y - floorY < 0.25 &&
      totalH >= 0.96 &&
      totalH <= 1.74 &&
      !/Cabinet|Flat-File|Catalog|Sorter|Rack|PDP-11|Samovar|Clock|Relay|Diorama|Lounge/i.test(lbl)
    ) {
      // Desktop computers, CRTs, oscilloscopes & benchtop scientific apparatus: frame the instrument above the tabletop!
      const deskY = floorY + 0.68;
      fy = deskY + Math.max(0.22, box.max.y - deskY) * 0.52;
      basePitch = -0.15;
      baseDist = Math.max(0.64, Math.min(0.96, spanXZ * 0.74));
    } else if (totalH <= 1.06 || /Flat-File|Archive Boxes|Cart|Detritus|Broken Plates|Luggage|Sculpture/i.test(lbl)) {
      // Flat-file blueprint drawers, Hollinger boxes & low floor pieces: look down across top & open drawers!
      fy = box.min.y + totalH * 0.72;
      basePitch = -0.36;
      baseDist = Math.max(0.76, Math.min(1.16, spanXZ * 0.86));
    } else {
      // Tall racks (PDP-11, magnetic tape), pendulums, orreries, relays & consoles
      fy = Math.min(floorY + 1.52, box.min.y + Math.min(totalH, 2.5) * 0.56);
      basePitch = -0.08;
      baseDist = Math.max(1.02, Math.min(2.15, spanXZ * 0.85 + 0.36));
    }

    const playerAz = Math.atan2(this.pos.x - fx, this.pos.z - fz);
    const isSymmetric = /Orrery|Pendulum|Polyhedron|Relay|219|Lounge|Zeta/i.test(lbl);
    const objAz = (obj && typeof obj.rotation?.y === 'number' && !isSymmetric) ? obj.rotation.y : playerAz;

    let chosenAz = objAz;
    let bestClear = -1;
    const cands = [objAz, objAz + 0.36, objAz - 0.36, objAz + 0.72, objAz - 0.72, playerAz];
    for (const az of cands) {
      const clear = this._maxInspectRayDist(fx, fz, Math.sin(az), Math.cos(az), baseDist + 0.18);
      if (clear >= Math.min(baseDist, 0.62)) {
        chosenAz = az;
        break;
      }
      if (clear > bestClear) {
        bestClear = clear;
        chosenAz = az;
      }
    }

    const st = this.inspectState;
    st.active = true;
    st.closing = false;
    st.item = item;
    st.fx = fx;
    st.fy = fy;
    st.fz = fz;
    st.baseAz = chosenAz;
    st.basePitch = basePitch;
    st.baseDist = baseDist;
    st.orbitYaw = 0;
    st.orbitPitch = 0;
    st.zoomMul = 1.0;

    const rawRmDept = this.currentRoom?.dept || '';
    const isCurCls = this.currentRoom?.spaceType === 'classroom' || this.currentRoom?.spaceType === 'auditorium';
    const cleanRmDept = (isCurCls && /enrollment/i.test(rawRmDept)) ? 'Classroom' : rawRmDept;
    const deptLabel = item.customInspect?.kicker || (cleanRmDept ? `CLOSE-UP · ${cleanRmDept.toUpperCase()}` : 'CLOSE-UP INSPECTION');
    document.getElementById('inspect-kicker').textContent = deptLabel;
    document.getElementById('inspect-title').textContent = item.customInspect?.title || this._cleanInspectTitle(lbl);
    document.getElementById('inspect-desc').textContent = statusMsg || 'Inspecting station apparatus up close.';
    document.getElementById('inspect-operate-btn').textContent = item.customInspect?.operateLabel || 'Operate [Space]';
    this._syncInspectMinigameUI(true);
    document.getElementById('inspect-hud').classList.remove('hidden');
    document.getElementById('crosshair').classList.add('hidden');
    document.getElementById('interact-prompt').classList.add('hidden');
  }

  _triggerMinigameAction(idx) {
    if (!this.inspectState.active || !this.inspectState.item?.minigame) return;
    const fn = this._mgBoundActions[idx];
    if (typeof fn !== 'function') return;
    this.lastActivityAt = performance.now();
    this.hadRecentInput = true;
    const msg = fn(this.sound, this);
    if (typeof msg === 'string' && msg) {
      document.getElementById('inspect-desc').textContent = msg;
    }
    this._syncInspectMinigameUI(false);
  }

  _syncInspectMinigameUI(rebuildButtons = false) {
    const wrap = document.getElementById('inspect-minigame');
    if (!wrap) return;
    const mg = this.inspectState.active ? this.inspectState.item?.minigame : null;
    if (!mg || typeof mg.getControls !== 'function') {
      wrap.classList.add('hidden');
      this._mgBoundActions = [];
      return;
    }
    const spec = mg.getControls(this);
    if (!spec) {
      wrap.classList.add('hidden');
      this._mgBoundActions = [];
      return;
    }
    wrap.classList.remove('hidden');
    const stEl = document.getElementById('inspect-mg-status');
    if (stEl) stEl.textContent = spec.status || '';

    const meterWrap = document.getElementById('inspect-mg-meter-wrap');
    if (meterWrap) {
      if (spec.meter) {
        meterWrap.classList.remove('hidden');
        const fill = document.getElementById('inspect-mg-fill');
        const zone = document.getElementById('inspect-mg-zone');
        const mLbl = document.getElementById('inspect-mg-meter-label');
        const val = Math.max(0, Math.min(1, Number(spec.meter.value) || 0));
        if (fill) {
          fill.style.width = `${(val * 100).toFixed(1)}%`;
          if (spec.meter.color) fill.style.background = spec.meter.color;
        }
        if (zone) {
          if (Number.isFinite(spec.meter.zoneMin) && Number.isFinite(spec.meter.zoneMax)) {
            const z0 = Math.max(0, Math.min(1, spec.meter.zoneMin));
            const z1 = Math.max(z0, Math.min(1, spec.meter.zoneMax));
            zone.style.display = 'block';
            zone.style.left = `${(z0 * 100).toFixed(1)}%`;
            zone.style.width = `${((z1 - z0) * 100).toFixed(1)}%`;
          } else {
            zone.style.display = 'none';
          }
        }
        if (mLbl) mLbl.textContent = spec.meter.label || '';
      } else {
        meterWrap.classList.add('hidden');
      }
    }

    const btnsEl = document.getElementById('inspect-mg-btns');
    const buttons = Array.isArray(spec.buttons) ? spec.buttons : [];
    this._mgBoundActions = buttons.map((b) => (b.disabled ? null : b.onClick));
    this._mgBoundKeys = buttons.map((b) => String(b.key || '').toUpperCase());
    if (btnsEl) {
      if (rebuildButtons || btnsEl.children.length !== buttons.length) {
        btnsEl.textContent = '';
        buttons.forEach((b, i) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `brass-btn inspect-mg-btn${b.active ? ' active' : ''}`;
          btn.disabled = Boolean(b.disabled);
          btn.textContent = b.key ? `[${b.key}] ${b.label}` : b.label;
          btn.addEventListener('click', () => this._triggerMinigameAction(i));
          btnsEl.appendChild(btn);
        });
      } else {
        buttons.forEach((b, i) => {
          const btn = btnsEl.children[i];
          if (!btn) return;
          const txt = b.key ? `[${b.key}] ${b.label}` : b.label;
          if (btn.textContent !== txt) btn.textContent = txt;
          btn.disabled = Boolean(b.disabled);
          btn.classList.toggle('active', Boolean(b.active));
        });
      }
    }
  }

  operateInspectedObject() {
    if (!this.inspectState.active || !this.inspectState.item) return;
    this.lastActivityAt = performance.now();
    this._floorChangedInAction = false;
    const msg = this.inspectState.item.action(this.sound, this);
    if (this._isModalOpen() || this._floorChangedInAction) {
      this.closeObjectInspect(true);
      return;
    }
    if (msg) {
      document.getElementById('inspect-desc').textContent = msg;
    }
    this._syncInspectMinigameUI(false);
  }

  _updateAtmosphere(t, forceHud = false) {
    const active = this.collab ? this.collab.getActiveWorldEffects() : [];
    const base = this._baseAtmo;
    if (!base) return;

    // Outside in EVA Pod 4: crisp deep-space vacuum clarity so the entire 330m Baker-Porter campus gleams!
    if (this.podFlight?.active) {
      this.hemiLight.color.set('#e8f1ff');
      this.hemiLight.groundColor.set('#38465e');
      this.hemiLight.intensity = 1.18;
      this.ambientLight.color.set('#455268');
      this.ambientLight.intensity = 0.72;
      this.scene.fog.color.set('#050811');
      this.scene.fog.density = 0.00065;
      this.playerLantern.intensity = 0.0;
      return;
    }

    const PRESETS = {
      amber_hearth: {
        hemiSky: '#ffbe6b', hemiGround: '#6e3518', hemiDelta: 0.26,
        ambCol: '#6b3b1e', ambDelta: 0.18,
        fogCol: '#2d180c', fogDens: 0.0132,
        lanternCol: '#ffb156', lanternDelta: 0.35,
      },
      aurora_shield: {
        hemiSky: '#b8f2ff', hemiGround: '#264858', hemiDelta: 0.20,
        ambCol: '#2c4a58', ambDelta: 0.14,
        fogCol: '#0e1d26', fogDens: 0.0095,
        lanternCol: '#b4ecff', lanternDelta: 0.22,
      },
      ion_clear: {
        hemiSky: '#e4f0ff', hemiGround: '#3d485c', hemiDelta: 0.18,
        ambCol: '#3d465a', ambDelta: 0.12,
        fogCol: '#131824', fogDens: 0.0082,
        lanternCol: '#ffe8b8', lanternDelta: 0.20,
      },
      harmonic_gold: {
        hemiSky: '#fff0b8', hemiGround: '#5e4a24', hemiDelta: 0.24,
        ambCol: '#5c4926', ambDelta: 0.16,
        fogCol: '#241d10', fogDens: 0.0102,
        lanternCol: '#ffe28a', lanternDelta: 0.30,
      },
      vacuum_violet: {
        hemiSky: '#dcc8ff', hemiGround: '#3e2d54', hemiDelta: 0.18,
        ambCol: '#433058', ambDelta: 0.15,
        fogCol: '#1c1326', fogDens: 0.0120,
        lanternCol: '#e6c6ff', lanternDelta: 0.24,
      },
      trim_steady: {
        hemiSky: '#d8f5df', hemiGround: '#354d3c', hemiDelta: 0.16,
        ambCol: '#384d3e', ambDelta: 0.12,
        fogCol: '#121c16', fogDens: 0.0092,
        lanternCol: '#ffe6a8', lanternDelta: 0.18,
      },
      bedrock_copper: {
        hemiSky: '#ffd8a6', hemiGround: '#4d2f1c', hemiDelta: 0.21,
        ambCol: '#543521', ambDelta: 0.15,
        fogCol: '#1f140d', fogDens: 0.0106,
        lanternCol: '#ffc87a', lanternDelta: 0.26,
      },
      archival_parchment: {
        hemiSky: '#fff6dc', hemiGround: '#544632', hemiDelta: 0.22,
        ambCol: '#574936', ambDelta: 0.15,
        fogCol: '#211c14', fogDens: 0.0096,
        lanternCol: '#ffebc2', lanternDelta: 0.26,
      },
      fluidic_aquamarine: {
        hemiSky: '#b8fff0', hemiGround: '#1f4c4d', hemiDelta: 0.21,
        ambCol: '#245254', ambDelta: 0.15,
        fogCol: '#0d2224', fogDens: 0.0094,
        lanternCol: '#a6ffeb', lanternDelta: 0.25,
      },
      tachisto_indigo: {
        hemiSky: '#d8dcff', hemiGround: '#312e59', hemiDelta: 0.21,
        ambCol: '#383466', ambDelta: 0.15,
        fogCol: '#131126', fogDens: 0.0094,
        lanternCol: '#ffe2ad', lanternDelta: 0.26,
      },
      monongahela_riverglass: {
        hemiSky: '#c7f9ff', hemiGround: '#1e424f', hemiDelta: 0.21,
        ambCol: '#244b59', ambDelta: 0.15,
        fogCol: '#0d1d24', fogDens: 0.0094,
        lanternCol: '#b5f5ff', lanternDelta: 0.25,
      },
      vermilion_broadside: {
        hemiSky: '#fff0dc', hemiGround: '#59332a', hemiDelta: 0.22,
        ambCol: '#5e382e', ambDelta: 0.15,
        fogCol: '#241512', fogDens: 0.0095,
        lanternCol: '#ffd8b0', lanternDelta: 0.26,
      },
      chladni_gold: {
        hemiSky: '#fff5cc', hemiGround: '#4f3d1e', hemiDelta: 0.22,
        ambCol: '#574423', ambDelta: 0.15,
        fogCol: '#1f180c', fogDens: 0.0094,
        lanternCol: '#ffe599', lanternDelta: 0.26,
      },
      hydra_crimson: {
        hemiSky: '#ffe3d1', hemiGround: '#4d2633', hemiDelta: 0.22,
        ambCol: '#572c39', ambDelta: 0.15,
        fogCol: '#211017', fogDens: 0.0094,
        lanternCol: '#ffc9a8', lanternDelta: 0.26,
      },
      cadmium_fringe: {
        hemiSky: '#ffe6ee', hemiGround: '#3d2238', hemiDelta: 0.22,
        ambCol: '#4a2842', ambDelta: 0.15,
        fogCol: '#1c0f1b', fogDens: 0.0093,
        lanternCol: '#ffd4e2', lanternDelta: 0.26,
      },
      nichols_silver: {
        hemiSky: '#eef6ff', hemiGround: '#263449', hemiDelta: 0.22,
        ambCol: '#31425c', ambDelta: 0.15,
        fogCol: '#101824', fogDens: 0.0092,
        lanternCol: '#dbeafe', lanternDelta: 0.26,
      },
      galvano_emerald: {
        hemiSky: '#e4fff3', hemiGround: '#213d30', hemiDelta: 0.22,
        ambCol: '#294a3a', ambDelta: 0.15,
        fogCol: '#0e1d16', fogDens: 0.0092,
        lanternCol: '#a7f3d0', lanternDelta: 0.26,
      },
      spice_ivory: {
        hemiSky: '#fff8ea', hemiGround: '#2b3550', hemiDelta: 0.22,
        ambCol: '#36415e', ambDelta: 0.15,
        fogCol: '#131826', fogDens: 0.0092,
        lanternCol: '#fef3c7', lanternDelta: 0.26,
      },
    };

    if (active.length === 0) {
      if (this.sound?.setIonosphericClarity) this.sound.setIonosphericClarity(0);
      this.hemiLight.color.copy(base.hemiSky);
      this.hemiLight.groundColor.copy(base.hemiGround);
      this.hemiLight.intensity = base.hemiInt;
      this.ambientLight.color.copy(base.ambCol);
      this.ambientLight.intensity = base.ambInt;
      this.scene.fog.color.copy(base.fogCol);
      this.scene.fog.density = base.fogDens;
      this.playerLantern.color.copy(base.lanternCol);
      this.playerLantern.intensity = base.lanternInt;
      const hudEl = document.getElementById('hud-atmosphere');
      if (hudEl && !hudEl.classList.contains('hidden')) {
        hudEl.classList.add('hidden');
        hudEl.textContent = '';
      }
      return;
    }

    // Pick strongest active decaying world effect (or blend sequentially)
    this.hemiLight.color.copy(base.hemiSky);
    this.hemiLight.groundColor.copy(base.hemiGround);
    this.ambientLight.color.copy(base.ambCol);
    this.scene.fog.color.copy(base.fogCol);
    this.playerLantern.color.copy(base.lanternCol);

    let hemiInt = base.hemiInt;
    let ambInt = base.ambInt;
    let fogDens = base.fogDens;
    let lanternInt = base.lanternInt;
    let ionClear = 0;
    const pulse = 0.94 + 0.06 * Math.sin(t * 1.6);

    for (const fx of active) {
      if (fx.preset === 'ion_clear') ionClear = Math.max(ionClear, fx.strength);
      const p = PRESETS[fx.preset] || PRESETS.harmonic_gold;
      const w = Math.max(0, Math.min(1, fx.strength * pulse));
      this.hemiLight.color.lerp(this._atmoScratchA.set(p.hemiSky), w * 0.78);
      this.hemiLight.groundColor.lerp(this._atmoScratchB.set(p.hemiGround), w * 0.78);
      this.ambientLight.color.lerp(this._atmoScratchA.set(p.ambCol), w * 0.78);
      this.scene.fog.color.lerp(this._atmoScratchA.set(p.fogCol), w * 0.82);
      this.playerLantern.color.lerp(this._atmoScratchA.set(p.lanternCol), w * 0.72);
      hemiInt += p.hemiDelta * w;
      ambInt += p.ambDelta * w;
      fogDens += (p.fogDens - base.fogDens) * w;
      lanternInt += p.lanternDelta * w;
    }

    this.hemiLight.intensity = hemiInt;
    this.ambientLight.intensity = ambInt;
    this.scene.fog.density = Math.max(0.004, fogDens);
    this.playerLantern.intensity = lanternInt;
    if (this.sound?.setIonosphericClarity) this.sound.setIonosphericClarity(ionClear);

    if (forceHud || t - this._lastAtmoHudSync > 0.9) {
      this._lastAtmoHudSync = t;
      const hudEl = document.getElementById('hud-atmosphere');
      if (hudEl) {
        const top = active.reduce((a, b) => (b.strength > a.strength ? b : a), active[0]);
        const mins = Math.floor(top.remainSec / 60);
        const secs = String(top.remainSec % 60).padStart(2, '0');
        const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${top.remainSec}s`;
        const title = top.label || 'Station Harmonic Shift';
        hudEl.textContent = `✦ ${title} · cooling ${timeStr}`;
        hudEl.classList.remove('hidden');
      }
    }
  }

  closeObjectInspect(instant = false) {
    const st = this.inspectState;
    if (!st.active && !st.closing) return;
    st.active = false;
    document.getElementById('inspect-hud').classList.add('hidden');
    if (this.started && !this._isModalOpen()) {
      document.getElementById('crosshair').classList.remove('hidden');
    }
    if (instant) {
      st.closing = false;
      st.blend = 0;
      this.inspectLight.intensity = 0;
      const targetNear = (!this.started && this._allFloorsLoadedForHull) ? EXTERIOR_ORBIT_NEAR : INDOOR_CAMERA_NEAR;
      if (this.camera.near !== targetNear || this.camera.fov !== 68) {
        this.camera.near = targetNear;
        this.camera.fov = 68;
        this.camera.updateProjectionMatrix();
      }
      if (!this.isTouch && this.started && !this._isModalOpen()) {
        this._tryPointerLock();
      }
    } else {
      st.closing = true;
      if (!this.isTouch && this.started && !this._isModalOpen()) {
        this._tryPointerLock();
      }
    }
  }

  _isTypingInInput() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || Boolean(el.isContentEditable);
  }

  _ghostLabel(id) {
    const nm = this.peerNames.get(id);
    return nm ? `${nm} (#${id})` : `Ghost #${id}`;
  }

  _getThread(peerId) {
    if (!this.chatThreads.has(peerId)) {
      this.chatThreads.set(peerId, []);
    }
    return this.chatThreads.get(peerId);
  }

  _handleIncomingChat(senderId, text) {
    let cleanText = text;
    const m = /^\[([^\[\]]{1,28})\]\s+([\s\S]+)$/.exec(text);
    if (m) {
      this.peerNames.set(senderId, m[1].trim());
      cleanText = m[2];
    }
    const thread = this._getThread(senderId);
    thread.push({ fromMe: false, text: cleanText });
    if (thread.length > 80) thread.shift();

    this.sound.playShadowWhisper();

    if (this.chatOpen && this.activeChatPeerId === senderId) {
      this.unreadPeers.delete(senderId);
      this._renderChatMessages();
      this._syncChatHeaderAndPeers();
    } else {
      this.unreadPeers.set(senderId, text);
      this._syncProximityChatUI(true);
    }
  }

  _openNearestOrUnreadChat() {
    if (!this.shadows || !this.started) return;
    const nearby = this.shadows.getClosestShadows(this.pos.x, this.pos.z, CHAT_OPEN_RADIUS);
    // Prioritize a nearby ghost who has sent us an unread message
    for (const s of nearby) {
      if (this.unreadPeers.has(s.id)) {
        this.openChatWith(s.id);
        return;
      }
    }
    // Or any unread peer still within keep-alive range
    for (const [peerId] of this.unreadPeers) {
      if (this.shadows.getShadowDistance(peerId, this.pos.x, this.pos.z) <= CHAT_KEEP_RADIUS) {
        this.openChatWith(peerId);
        return;
      }
    }
    if (nearby.length > 0) {
      this.openChatWith(nearby[0].id);
    } else if (this.chatOpen) {
      this._closeChatPanel();
    } else {
      this.showToast('Walk closer to another ghost (within 8m) to message them.');
    }
  }

  openChatWith(peerId) {
    this._closeModals();
    document.exitPointerLock?.();
    this.keys.clear();
    this.touch?.reset();
    this.chatOpen = true;
    this.activeChatPeerId = peerId;
    this.unreadPeers.delete(peerId);
    document.getElementById('chat-panel').classList.remove('hidden');
    document.getElementById('shadow-chat-pill').classList.add('hidden');
    this._renderChatMessages();
    this._syncChatHeaderAndPeers();
    const input = document.getElementById('chat-input');
    if (!input.disabled) {
      setTimeout(() => input.focus(), 20);
    }
  }

  _closeChatPanel() {
    this.chatOpen = false;
    const input = document.getElementById('chat-input');
    if (document.activeElement === input) input.blur();
    document.getElementById('chat-panel').classList.add('hidden');
    this._syncProximityChatUI(true);
  }

  _submitChatMessage() {
    if (!this.chatOpen || !this.activeChatPeerId || !this.shadows) return;
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;

    const dist = this.shadows.getShadowDistance(this.activeChatPeerId, this.pos.x, this.pos.z);
    if (dist > CHAT_KEEP_RADIUS) {
      this._syncChatHeaderAndPeers();
      return;
    }
    const wireText = this.travelerName ? `[${this.travelerName}] ${text}` : text;
    if (this.shadows.sendChat(this.activeChatPeerId, wireText)) {
      const thread = this._getThread(this.activeChatPeerId);
      thread.push({ fromMe: true, text });
      if (thread.length > 80) thread.shift();
      input.value = '';
      this.lastActivityAt = performance.now();
      this.hadRecentInput = true;
      this.sound.playClockTick();
      this._renderChatMessages();
      if (!this.isTouch) input.focus();
    }
  }

  _renderChatMessages() {
    const box = document.getElementById('chat-messages');
    box.innerHTML = '';
    const peerId = this.activeChatPeerId;
    const hint = document.createElement('div');
    hint.className = 'chat-hint';
    hint.textContent = `Proximity channel with ${this._ghostLabel(peerId)} (carries up to 14m).`;
    box.appendChild(hint);

    const thread = this.chatThreads.get(peerId) || [];
    for (const m of thread) {
      const row = document.createElement('div');
      row.className = 'chat-msg ' + (m.fromMe ? 'me' : 'them');
      const who = document.createElement('div');
      who.className = 'chat-msg-sender';
      who.textContent = m.fromMe ? (this.travelerName || 'You') : this._ghostLabel(peerId);
      const body = document.createElement('div');
      body.textContent = m.text;
      row.appendChild(who);
      row.appendChild(body);
      box.appendChild(row);
    }
    box.scrollTop = box.scrollHeight;
  }

  _syncChatHeaderAndPeers() {
    if (!this.chatOpen || !this.activeChatPeerId || !this.shadows) return;
    const peerId = this.activeChatPeerId;
    const dist = this.shadows.getShadowDistance(peerId, this.pos.x, this.pos.z);
    const inRange = dist <= CHAT_KEEP_RADIUS;

    document.getElementById('chat-peer-title').textContent = this._ghostLabel(peerId);
    const statusEl = document.getElementById('chat-peer-status');
    const selfName = this.travelerName ? `${this.travelerName} (#${this.selfGhostId})` : `Ghost #${this.selfGhostId}`;
    const selfTag = this.selfGhostId ? ` · You: ${selfName}` : '';
    if (inRange) {
      statusEl.textContent = `${dist.toFixed(1)}m away${selfTag}`;
      statusEl.classList.remove('out-of-range');
    } else {
      statusEl.textContent = `Out of range — walk closer to talk${selfTag}`;
      statusEl.classList.add('out-of-range');
    }

    const input = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send');
    input.disabled = !inRange;
    sendBtn.disabled = !inRange;
    input.placeholder = inRange ? `Speak to ${this._ghostLabel(peerId)}…` : `${this._ghostLabel(peerId)} drifted out of range…`;

    // Show peer switcher chips if multiple ghosts are nearby or have unread messages
    const nearby = this.shadows.getClosestShadows(this.pos.x, this.pos.z, CHAT_KEEP_RADIUS);
    const peerIds = [];
    const addPeer = (id) => { if (id && !peerIds.includes(id)) peerIds.push(id); };
    addPeer(peerId);
    for (const s of nearby) addPeer(s.id);
    for (const [uid] of this.unreadPeers) {
      if (this.shadows.getShadowDistance(uid, this.pos.x, this.pos.z) <= CHAT_KEEP_RADIUS) addPeer(uid);
    }

    const peersWrap = document.getElementById('chat-peers');
    if (peerIds.length > 1) {
      peersWrap.innerHTML = '';
      for (const id of peerIds) {
        const chip = document.createElement('button');
        chip.type = 'button';
        const unread = this.unreadPeers.has(id);
        chip.className = 'chat-peer-chip' + (id === peerId ? ' active' : '') + (unread ? ' unread' : '');
        const d = this.shadows.getShadowDistance(id, this.pos.x, this.pos.z);
        const dTxt = Number.isFinite(d) ? ` (${Math.round(d)}m)` : '';
        chip.textContent = `${this._ghostLabel(id)}${dTxt}${unread ? ' •' : ''}`;
        chip.addEventListener('click', () => this.openChatWith(id));
        peersWrap.appendChild(chip);
      }
      peersWrap.classList.remove('hidden');
    } else {
      peersWrap.classList.add('hidden');
    }
  }

  _syncProximityChatUI(force = false) {
    if (!this.started || !this.shadows || this._isModalOpen()) {
      document.getElementById('shadow-chat-pill').classList.add('hidden');
      return;
    }
    const now = performance.now();
    if (!force && now - this._lastChatUiSync < 220) return;
    this._lastChatUiSync = now;

    if (this.chatOpen) {
      document.getElementById('shadow-chat-pill').classList.add('hidden');
      this._syncChatHeaderAndPeers();
      return;
    }

    const pill = document.getElementById('shadow-chat-pill');
    const label = document.getElementById('shadow-chat-label');
    const nearby = this.shadows.getClosestShadows(this.pos.x, this.pos.z, CHAT_OPEN_RADIUS);

    // Check for any unread message from a ghost still within keep-alive range
    let unreadTarget = null;
    for (const [uid, msg] of this.unreadPeers) {
      const d = this.shadows.getShadowDistance(uid, this.pos.x, this.pos.z);
      if (d <= CHAT_KEEP_RADIUS) {
        unreadTarget = { id: uid, msg, dist: d };
        break;
      } else {
        this.unreadPeers.delete(uid);
      }
    }

    if (unreadTarget) {
      const preview = unreadTarget.msg.length > 34 ? `${unreadTarget.msg.slice(0, 34)}…` : unreadTarget.msg;
      label.textContent = `${this._ghostLabel(unreadTarget.id)}: “${preview}”`;
      pill.classList.add('unread');
      pill.classList.remove('hidden');
    } else if (nearby.length > 0) {
      const c = nearby[0];
      const extra = nearby.length > 1 ? ` (+${nearby.length - 1})` : '';
      label.textContent = `Message ${this._ghostLabel(c.id)} (${c.dist.toFixed(1)}m)${extra}`;
      pill.classList.remove('unread');
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }

  _isModalOpen() {
    return (
      !document.getElementById('guide-modal').classList.contains('hidden') ||
      !document.getElementById('fullmap-modal').classList.contains('hidden') ||
      !document.getElementById('lift-modal').classList.contains('hidden') ||
      !document.getElementById('reader-modal').classList.contains('hidden') ||
      !document.getElementById('journal-modal').classList.contains('hidden') ||
      !document.getElementById('letter-modal').classList.contains('hidden') ||
      !document.getElementById('badges-modal').classList.contains('hidden') ||
      !document.getElementById('logbook-modal').classList.contains('hidden') ||
      !document.getElementById('chalkboard-modal').classList.contains('hidden')
    );
  }

  _closeModals() {
    this.closeObjectInspect(true);
    this._activeChalkBoardId = null;
    this._chalkState.drawing = false;
    this._chalkState.pts = [];
    document.getElementById('guide-modal').classList.add('hidden');
    document.getElementById('fullmap-modal').classList.add('hidden');
    document.getElementById('lift-modal').classList.add('hidden');
    document.getElementById('reader-modal').classList.add('hidden');
    document.getElementById('journal-modal').classList.add('hidden');
    document.getElementById('letter-modal').classList.add('hidden');
    document.getElementById('badges-modal').classList.add('hidden');
    document.getElementById('logbook-modal').classList.add('hidden');
    document.getElementById('chalkboard-modal').classList.add('hidden');
  }

  _startMoveOnboarding() {
    const el = document.getElementById('move-onboarding');
    if (!el || this._onboardDone) return;
    this._onboardActive = true;
    this._onboardLookDelta = 0;
    this._onboardStartPos = { x: this.pos.x, z: this.pos.z };
    el.classList.remove('hidden', 'fade-out');
  }

  _recordOnboardingLook(radDelta) {
    if (!this._onboardActive || this._onboardDone) return;
    this._onboardLookDelta += Math.abs(radDelta || 0);
    this._checkMoveOnboarding();
  }

  _checkMoveOnboarding() {
    if (!this._onboardActive || this._onboardDone) return;
    if (this._isModalOpen() || this.podFlight.active || this.inspectState.active) {
      this._hideMoveOnboarding(false);
      return;
    }
    const walked = Math.hypot(this.pos.x - this._onboardStartPos.x, this.pos.z - this._onboardStartPos.z);
    if (this._onboardLookDelta >= 0.12 && walked >= 1.4) {
      this._hideMoveOnboarding(false);
    }
  }

  _hideMoveOnboarding(immediate = false) {
    const el = document.getElementById('move-onboarding');
    this._onboardActive = false;
    if (immediate) {
      el?.classList.add('hidden');
      el?.classList.remove('fade-out');
      return;
    }
    this._onboardDone = true;
    if (!el) return;
    el.classList.add('fade-out');
    setTimeout(() => {
      if (!this._onboardActive) el.classList.add('hidden');
    }, 580);
  }

  _syncNotebookTabCount() {
    const discSet = this.discoveries || new Set();
    const attachedDocIds = new Set();
    for (const id of discSet) {
      const docId = DISCOVERY_NOTEBOOK_CATALOG[id]?.docId;
      if (docId) attachedDocIds.add(docId);
    }
    let extraDocs = 0;
    if (this.savedDocs) {
      for (const docId of this.savedDocs.keys()) {
        if (!attachedDocIds.has(docId)) extraDocs++;
      }
    }
    const journalCount = this.foundJournals ? this.foundJournals.size : 0;
    const total = discSet.size + extraDocs + journalCount;
    const notesBtn = document.getElementById('guide-tab-notes');
    if (notesBtn) notesBtn.textContent = `Evidence Notebook (${total})`;
    const hudBtn = document.getElementById('btn-notebook');
    if (hudBtn) hudBtn.innerHTML = `<b>J</b> Notes ${total}`;
  }

  _setGuideTab(tab = 'directory') {
    this._guideTab = tab === 'notebook' ? 'notebook' : 'directory';
    const isNotes = this._guideTab === 'notebook';
    document.getElementById('guide-tab-dir')?.classList.toggle('active', !isNotes);
    document.getElementById('guide-tab-notes')?.classList.toggle('active', isNotes);
    document.getElementById('guide-grid')?.classList.toggle('hidden', isNotes);
    document.getElementById('guide-notebook')?.classList.toggle('hidden', !isNotes);
    const hEl = document.getElementById('guide-heading');
    const sEl = document.getElementById('guide-subtitle');
    if (hEl) {
      hEl.textContent = isNotes
        ? 'Personal Investigation Notebook & Collected Records'
        : 'Investigation Leads & Notable Apparatus';
    }
    if (sEl) {
      sEl.textContent = isNotes
        ? 'Every physical observation and station document you have personally logged—persisted across sessions (shortcut [J])'
        : 'Pin a compass bearing to walk there through the halls, step directly to a deck, or switch to your Evidence Notebook';
    }
    this._syncNotebookTabCount();
    if (isNotes) this._renderNotebookCards();
    else this._renderGuideCards();
  }

  toggleGuideModal() {
    const modal = document.getElementById('guide-modal');
    if (!modal.classList.contains('hidden')) {
      if (this._guideTab === 'notebook') {
        this._setGuideTab('directory');
        return;
      }
      modal.classList.add('hidden');
      if (this.started && !this.isTouch) this._tryPointerLock();
      return;
    }
    this.openGuideModal('directory');
  }

  toggleNotebookModal() {
    const modal = document.getElementById('guide-modal');
    if (!modal.classList.contains('hidden')) {
      if (this._guideTab === 'notebook') {
        modal.classList.add('hidden');
        if (this.started && !this.isTouch) this._tryPointerLock();
        return;
      }
      this._setGuideTab('notebook');
      return;
    }
    this.openGuideModal('notebook');
  }

  openGuideModal(tab = null) {
    this._closeModals();
    document.exitPointerLock?.();
    this._setGuideTab(tab || this._guideTab || 'directory');
    document.getElementById('guide-modal').classList.remove('hidden');
    this.telemetry.send('guide_open', {
      started: this.started,
      tab: this._guideTab,
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
  }

  _pinCompassTarget(target) {
    if (!target) return;
    const samePin = this.pinnedHighlight?.id === target.id;
    if (!this.started && this._enterStationNow) {
      this._enterStationNow({ lockPointer: true, showWelcomeToast: false, wakeUpRise: true });
    } else if (!this.isTouch) {
      this._tryPointerLock();
    }
    this.pinnedHighlight = samePin ? null : target;
    this._saveInvestigationState();
    this._closeModals();
    this._updateBreadcrumbHUD();
    this._drawMinimap();
    if (this.pinnedHighlight) {
      if (this.activeFloorId === target.floor && Number.isFinite(target.pinX) && Number.isFinite(target.pinZ)) {
        this.yaw = Math.atan2(-(target.pinX - this.pos.x), -(target.pinZ - this.pos.z));
      }
      this.showToast(`Pinned compass breadcrumb: ${target.shortTitle} (${target.badge}).`);
      this.telemetry.send('guide_pin', { target: target.id, floor: target.floor });
    } else {
      this.showToast('Cleared compass breadcrumb.');
    }
  }

  _renderNotebookCards() {
    const box = document.getElementById('guide-notebook');
    if (!box) return;
    box.innerHTML = '';
    if (!this.savedDocs) this.savedDocs = new Map();
    this._refreshDynamicSavedDocs?.();

    const activeRelayCount = this.activeRelays ? this.activeRelays.size : 0;
    const hasB6 = this.hasDiscovery('b6_hyperfine_lag_plate') || this.hasDiscovery('b6_chronometer_equalized');
    const hasW3vc = this.hasDiscovery('w3vc_severance_log');
    const has219 = this.hasDiscovery('orb_219_aperture_witnessed');
    const has161d = this.hasDiscovery('wakeup_161d_discrepancy') || this.hasDiscovery('b6_161d_clock_reconciled');
    const hasGradJournal = Boolean(this.foundJournals?.has?.('grad_lounge'));

    let thread1Text = 'Unread — check the 03:46 Warden Note beside the Grad Lounge sofa and the secondary brass clock on BH 161D’s east wall.';
    if (has219 && hasB6) {
      thread1Text = 'Reconciled across B6 & Suite 219: corridor doorlight through BH 161D lagged Hull Time by 18m 47s (showing 03:27:13 empty sofa at 03:46:00), while the exterior North Mall pane reflected the real-time room.';
    } else if (has219 && hasW3vc) {
      thread1Text = 'Suite 219’s Meridian Ocular showed the split empty-sofa corridor doorbeam vs. curled-sleeper North Mall reflection, matching W3VC’s 04:02:08 aft IR log. Trace coaxial clock line B6-E to Porter B6 (Basement B) to measure the corridor line delay directly.';
    } else if (has219) {
      thread1Text = 'Suite 219’s Meridian Ocular resolved two divergent BH 161D images (empty sofa along the corridor doorbeam vs. curled sleeper in the North Mall pane). Trace coaxial clock line B6-E to Porter B6 (Basement B) to measure why the corridor beam lagged.';
    } else if (hasB6 && hasW3vc) {
      thread1Text = 'Porter B6 measured Tap B6-E trailing Hull Time by 18m 47s (03:27:13 vs 03:46:00), matching Tug #3’s 04:00:19 −1,127 s Doppler step and 04:02:08 aft IR scan. Inspect Suite 219’s Meridian Ocular under 4/4 phase to compare both optical paths.';
    } else if (hasB6) {
      thread1Text = 'Porter B6 shows coaxial tap B6-E (BH 161D) lagging Hull Master Clock A by 18m 47s (03:27:13 at 03:46:00 Hull Time). Check W3VC (Fl. 4 · 446H) or Suite 219 (Fl. 2) to test how 04:00 severance affected the lounge.';
    } else if (hasW3vc) {
      thread1Text = 'W3VC’s 04:00 tape logged a −1,127 s (−18m 47s) Doppler step at 04:00:19 and a sleeper appearing on aft IR at 04:02:08. Trace coaxial clock line B6-E down to Porter B6 (Basement B).';
    } else if (has161d && hasGradJournal) {
      thread1Text = 'Open question: M. Lindqvist (03:38) and Warden Hornbostel (03:46) both saw an empty bay sofa from the doorway—yet Lindqvist spotted your sleeping reflection in the dark North Mall windowpane while W3VC chattered in 446H, and BH 161D’s cracked 3:27 slave clock leads to Porter B6.';
    } else if (has161d) {
      thread1Text = 'Open question: Warden Hornbostel saw an empty bay sofa at 03:46:00 beside your steaming mug, while BH 161D’s east slave clock—cracked across 3:27—is wired to “1420.405 MHz <- PORTER B6”.';
    } else if (hasGradJournal) {
      thread1Text = 'Open question: M. Lindqvist’s 03:38 atlas note in BH 161D says the bay sofa looked empty from the doorway while the dark North Mall glass reflected you fast asleep (and W3VC’s teleprinter chattered upstairs in Attic 446H). Check the 03:46 note beside the couch and BH 161D’s east wall-clock.';
    }

    const hasTest319 = this.hasDiscovery('chronograph_319_hypothesis_tested');
    const hasObsLock319 = this.hasDiscovery('chronograph_319_p13_locked') || this.hasDiscovery('c2_sympathetic_jar_verified') || this.hasDiscovery('miller_208d_coop_verified');
    const hasA27B = this.hasDiscovery('a27b_polishing_docket');
    const hasSatoSlip = this.hasDiscovery('bh254_sato_slip_read');
    const hasSatoStool = this.hasDiscovery('bh254_sato_clamp_stool');
    const hasDirectClamps = hasA27B || hasSatoSlip;
    const hasQuorum319H = this.hasDiscovery('quorum_319h_ballot_plate');
    const hasMillerPad = this.hasDiscovery('miller_208d_automaton_pad');
    const hasQuorum = hasQuorum319H || hasMillerPad;
    const hasClamps = hasDirectClamps || hasSatoStool;
    const hasCutouts = this.hasDiscovery('bh145c_causal_cutout_observed') || this.hasDiscovery('ph132_bayes_odds_observed');
    const harborDone = this.hasDiscovery('chapter1_custody_complete');
    const harborPrefix = harborDone ? 'East Portico Harbor Beacon is green for Packet Skiff #7. ' : '';

    let thread2Text = 'Open question: Why did the prime-harmonic carrier into Suite 219 collapse prior to the 04:00:02 tug-collar cast-off?';
    if (hasTest319 && hasA27B) {
      thread2Text = `${harborPrefix}Verified by live D5 gate intervention in Suite 319 + Room A27B Work Order 41208-Q3: damping any single fork blanks p5 = 11 and silences L4’s p6 = 13 return, confirming that Mestrovic’s 03:30 A4 buffing clamp (and Sato’s 03:31 D5 clamp) silenced L4.${harborDone ? '' : ' Visit Foyer 176’s East Portico Harbor Lantern to clear Collar Berth #1.'}`;
    } else if (hasTest319 && hasQuorum319H && hasSatoSlip) {
      thread2Text = `${harborPrefix}Verified by live D5 gate intervention in Suite 319 + Lounge 319H’s torn strip + Sato’s BH 254 slip: Pen 3 (A4) dropping first at 03:30 silenced L4’s p6 = 13 return, and Sato’s 03:31 D5 slip confirms routine Brashear-rouge tine-buffing clamps across BH 254 and PH A27B.${harborDone ? '' : ' Visit Foyer 176’s East Portico Harbor Lantern to clear Collar Berth #1.'}`;
    } else if (hasTest319 && hasQuorum319H) {
      thread2Text = `${harborPrefix}Verified by live D5 gate intervention in Suite 319 + Lounge 319H’s torn 03:25–03:49 chart: Pen 3 (A4) dropping first at 03:30 blanked p5 = 11 and silenced passive L4 return p6 = 13 (before Pen 4 D5 dropped at 03:31), supporting Miller’s 4–1 dissent that scheduled :30/:31 clamping silenced L4 (maintenance slips in Room A27B / BH 254 optional for direct confirmation).${harborDone ? '' : ' Visit Foyer 176’s East Portico Harbor Lantern to clear Collar Berth #1.'}`;
    } else if (hasTest319 && hasSatoSlip) {
      thread2Text = `${harborPrefix}Verified 4-of-4 gate dependence in Suite 319 + Sato’s BH 254 slip (03:31 D5 tine-buffing clamp while Mestrovic serviced A4 in PH A27B). Still uninspected: A4’s exact 03:30 first-drop timestamp (check Room A27B or Lounge 319H).`;
    } else if (hasTest319 && hasSatoStool) {
      thread2Text = `${harborPrefix}Verified 4-of-4 gate dependence in Suite 319 and observed an unbuckled D5 clamp on BH 254’s step-stool. Still uninspected: read the clipped carbon slip in BH 254 and check Room A27B or Lounge 319H for which fork dropped first at 03:30.`;
    } else if (hasTest319) {
      thread2Text = `${harborPrefix}Verified by live D5 gate intervention in Suite 319: L4’s p6 = 13 return depends on our 4-of-4 local fork gate rather than an active transmitter. Still uninspected: which fork first dropped at 03:30 (check Room A27B or Lounge 319H).`;
    } else if (activeRelayCount === 4 || harborDone) {
      const clueNote = (hasClamps || hasCutouts || hasQuorum || hasObsLock319)
        ? '4/4 forks restored, though you have not yet run the spring-return D5 gate intervention on Suite 319’s Six-Pen Chronograph (Fl. 3) to test competing L4 models causally.'
        : '4/4 forks restored by equipment reset; why the carrier failed at 03:30 and how L4 responds to a single damped fork remain open to test on Suite 319’s Six-Pen Chronograph (Fl. 3).';
      thread2Text = `${harborPrefix}${clueNote}`;
    } else if (hasClamps || hasCutouts || hasQuorum) {
      const parts = [];
      if (hasA27B) parts.push('A4 (:30) & D5 (:31) were clamped for routine tine buffing and left unstruck');
      else if (hasSatoSlip && hasQuorum319H) parts.push('319H shows A4 dropping first at 03:30 and Sato’s BH 254 slip confirms 03:31 D5 tine-buffing clamps');
      else if (hasSatoSlip) parts.push('Sato’s BH 254 slip confirms 03:31 D5 tine-buffing while Mestrovic serviced A4 in PH A27B');
      else if (hasQuorum319H) parts.push('319H’s torn chart shows A4 dropping first at 03:30 (then D5 at 03:31), with Miller dissenting 4–1 that scheduled clamping silenced L4');
      else if (hasSatoStool) parts.push('an unbuckled rubber clamp lies beside Relay D5 on BH 254’s step-stool');
      if (hasCutouts) parts.push('D4 & F#4 tripped 2.0 g seismic cutouts on 04:00:02 collar shear');
      if (hasMillerPad && !hasQuorum319H) parts.push('Miller’s 208D pad models L4 as a passive coupled mirror');
      thread2Text = `Observed so far: ${parts.join('; ')}. Restore ${4 - activeRelayCount} remaining tuning-fork relay${4 - activeRelayCount === 1 ? '' : 's'} and test the 4-of-4 gate on Suite 319’s Chronograph.`;
    }

    const summaryCard = document.createElement('div');
    summaryCard.className = 'guide-item';
    summaryCard.innerHTML = `
      <div>
        <div class="guide-item-meta"><span>PERSONAL INVESTIGATION STATUS · STRICTLY YOUR OWN OBSERVATIONS</span></div>
        <div class="guide-item-title">Harmonic Relays Restored: ${activeRelayCount} / 4 · Logged Clues: ${this.discoveries.size}</div>
        <div class="notebook-threads">
          <div class="notebook-thread-box">
            <div class="notebook-thread-kicker">THREAD I · 03:46 LOUNGE DISCREPANCY</div>
            <div class="notebook-thread-text">${thread1Text}</div>
          </div>
          <div class="notebook-thread-box">
            <div class="notebook-thread-kicker">THREAD II · 04:00:02 EVACUATION &amp; L4 SILENCE</div>
            <div class="notebook-thread-text">${thread2Text}</div>
          </div>
        </div>
      </div>
    `;

    const relayContextKnown =
      activeRelayCount > 0 ||
      hasClamps ||
      hasCutouts ||
      hasQuorum ||
      this.hasDiscovery('chronograph_319_observed') ||
      this.hasDiscovery('b33_subrotunda_riser_observed') ||
      this.hasDiscovery('foyer_176_berth_observed');
    if (relayContextKnown) {
      const relayActions = document.createElement('div');
      relayActions.className = 'guide-item-actions';
      for (const rl of HARMONIC_RELAY_LEADS) {
        const ringing = Boolean(this.activeRelays?.has?.(rl.relayId));
        const isPinned = this.pinnedHighlight?.id === rl.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'brass-btn guide-pin-btn' + (isPinned ? ' active' : '');
        btn.textContent = `${ringing ? '✓' : '○'} ${rl.shortTitle}${isPinned ? ' (Pinned)' : ''}`;
        btn.addEventListener('click', () => this._pinCompassTarget(rl));
        relayActions.appendChild(btn);
      }
      summaryCard.appendChild(relayActions);
    }

    // Surface context-earned open-lead compass pins right below Thread I & II (never shown on a blank 0-clue start!)
    const nextLeads = [];
    if ((has161d || hasW3vc || has219) && !hasB6) {
      nextLeads.push({ id: 'stern_b6', floor: 'B', room: 'B6', shortTitle: 'Porter B6 Clock Tap', badge: 'LV B · RM B6', pinX: -114.60, pinZ: 10.42 });
    }
    if ((hasGradJournal || has161d) && !hasW3vc && !has219) {
      nextLeads.push({ id: 'w3vc_446h', floor: '4', room: '446H', shortTitle: 'W3VC Attic Radio Shack', badge: 'FL 4 · RM 446H', pinX: 91.67, pinZ: 4.10 });
    }
    if ((hasB6 || hasW3vc) && !has219) {
      nextLeads.push({ id: 'suite_219', floor: '2', room: '278', shortTitle: 'Suite 219 Meridian Ocular', badge: 'FL 2 · SUITE 219', pinX: -117.08, pinZ: -2.49 });
    }
    if ((activeRelayCount === 4 || hasQuorum || hasDirectClamps || hasCutouts || this.hasDiscovery('chronograph_319_observed')) && !hasTest319) {
      nextLeads.push({ id: 'chronograph_319', floor: '3', room: '319', shortTitle: 'Suite 319 Chronograph', badge: 'FL 3 · SUITE 319', pinX: -109.72, pinZ: -2.04 });
    }
    if (hasTest319 && !hasA27B && !hasQuorum319H) {
      nextLeads.push({ id: 'a27b_trunk', floor: 'A', room: 'A27B', shortTitle: 'Room A27B 03:30 Alcove', badge: 'LV A · PH A27B', pinX: -58.35, pinZ: -8.20 });
      nextLeads.push({ id: 'lead_319h_quorum', floor: '3', room: '319H', shortTitle: 'Lounge 319H Table', badge: 'FL 3 · RM 319H', pinX: -101.60, pinZ: -1.58 });
    }
    if (activeRelayCount === 4 && (!harborDone || (this.isChapter1InvestigationVerified() && this.currentRoom?.id !== '176'))) {
      nextLeads.push({ id: 'foyer_176', floor: '1', room: '176', shortTitle: 'East Portico · Foyer 176', badge: 'FL 1 · BH 176', pinX: 152.72, pinZ: -1.70 });
    }
    if (nextLeads.length > 0) {
      const leadActions = document.createElement('div');
      leadActions.className = 'guide-item-actions';
      for (const nl of nextLeads) {
        const isPinned = this.pinnedHighlight?.id === nl.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'brass-btn guide-pin-btn' + (isPinned ? ' active' : '');
        btn.textContent = `${isPinned ? '✦ Pinned: ' : '✦ Pin '}${nl.shortTitle} (${nl.badge})`;
        btn.addEventListener('click', () => this._pinCompassTarget(nl));
        leadActions.appendChild(btn);
      }
      summaryCard.appendChild(leadActions);
    }
    box.appendChild(summaryCard);

    const shownDocIds = new Set();
    const discList = [...this.discoveries].reverse();
    for (const id of discList) {
      const meta = this._getNotebookCardMeta(id);
      const pinId = `note_${id}`;
      const isPinned = this.pinnedHighlight?.id === pinId;
      const card = document.createElement('div');
      card.className = 'guide-item' + (isPinned ? ' pinned' : '');
      const top = document.createElement('div');
      const metaRow = document.createElement('div');
      metaRow.className = 'guide-item-meta';
      const bSpan = document.createElement('span');
      bSpan.textContent = meta?.badge || 'LOGGED DISCOVERY';
      metaRow.appendChild(bSpan);

      const titleEl = document.createElement('div');
      titleEl.className = 'guide-item-title';
      titleEl.textContent = meta?.title || id.replace(/_/g, ' ').toUpperCase();

      const descEl = document.createElement('div');
      descEl.className = 'guide-item-desc';
      descEl.textContent = meta?.summary || 'Recorded in your personal station investigation log.';
      top.append(metaRow, titleEl, descEl);
      card.appendChild(top);

      const actions = document.createElement('div');
      actions.className = 'guide-item-actions';
      if (meta?.docId && this.savedDocs.has(meta.docId)) {
        shownDocIds.add(meta.docId);
        const doc = this.savedDocs.get(meta.docId);
        const readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'brass-btn guide-jump-btn';
        readBtn.textContent = 'Re-Read Record';
        readBtn.addEventListener('click', () => this.openLetterModal(doc));
        actions.appendChild(readBtn);
      }
      if (meta?.floor && Number.isFinite(meta.pinX)) {
        const pinBtn = document.createElement('button');
        pinBtn.type = 'button';
        pinBtn.className = 'brass-btn guide-pin-btn' + (isPinned ? ' active' : '');
        pinBtn.textContent = isPinned ? '✦ Pinned' : 'Pin Room';
        pinBtn.addEventListener('click', () => {
          this._pinCompassTarget({
            id: pinId,
            floor: meta.floor,
            room: meta.room || '',
            shortTitle: meta.title,
            badge: meta.badge,
            pinX: meta.pinX,
            pinZ: meta.pinZ,
          });
        });
        actions.appendChild(pinBtn);
      }
      if (actions.childNodes.length > 0) card.appendChild(actions);
      box.appendChild(card);
    }

    // Also list any saved station records/letters not already attached to a discovery card above
    for (const [docId, doc] of [...this.savedDocs.entries()].reverse()) {
      if (shownDocIds.has(docId)) continue;
      const card = document.createElement('div');
      card.className = 'guide-item';
      const top = document.createElement('div');
      const metaRow = document.createElement('div');
      metaRow.className = 'guide-item-meta';
      const bSpan = document.createElement('span');
      bSpan.textContent = doc.sourceUrl ? 'ARCHIVAL CORRESPONDENCE' : 'STATION RECORD';
      metaRow.appendChild(bSpan);
      const titleEl = document.createElement('div');
      titleEl.className = 'guide-item-title';
      titleEl.textContent = doc.subject || docId;
      const descEl = document.createElement('div');
      descEl.className = 'guide-item-desc';
      descEl.textContent = `${doc.from || ''} · ${doc.date || ''}`;
      top.append(metaRow, titleEl, descEl);

      const actions = document.createElement('div');
      actions.className = 'guide-item-actions';
      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'brass-btn guide-jump-btn';
      readBtn.textContent = 'Re-Read Record';
      readBtn.addEventListener('click', () => this.openLetterModal(doc));
      actions.appendChild(readBtn);
      card.append(top, actions);
      box.appendChild(card);
    }

    // Also list any recovered Illustrated Field Folios so players can re-open them from [J] anytime
    const fjCatalog = this._fieldJournalsCatalog || {};
    const journalIds = this.foundJournals ? [...this.foundJournals].reverse() : [];
    for (const jid of journalIds) {
      const j = fjCatalog[jid];
      if (!j) continue;
      const card = document.createElement('div');
      card.className = 'guide-item';
      const top = document.createElement('div');
      const metaRow = document.createElement('div');
      metaRow.className = 'guide-item-meta';
      const bSpan = document.createElement('span');
      bSpan.textContent = `ILLUSTRATED FIELD FOLIO · ${j.dept || 'STATION ARCHIVE'}`;
      metaRow.appendChild(bSpan);
      const titleEl = document.createElement('div');
      titleEl.className = 'guide-item-title';
      titleEl.textContent = j.title || jid;
      const descEl = document.createElement('div');
      descEl.className = 'guide-item-desc';
      descEl.textContent = j.author || '';
      top.append(metaRow, titleEl, descEl);

      const actions = document.createElement('div');
      actions.className = 'guide-item-actions';
      const readBtn = document.createElement('button');
      readBtn.type = 'button';
      readBtn.className = 'brass-btn guide-jump-btn';
      readBtn.textContent = 'Re-Open Folio';
      readBtn.addEventListener('click', () => this.openJournalModal(j));
      actions.appendChild(readBtn);
      card.append(top, actions);
      box.appendChild(card);
    }

    if (this.discoveries.size === 0 && this.savedDocs.size === 0 && journalIds.length === 0) {
      const emptyCard = document.createElement('div');
      emptyCard.className = 'guide-item';
      emptyCard.innerHTML = `
        <div>
          <div class="guide-item-meta"><span>NO ENTRIES LOGGED YET</span></div>
          <div class="guide-item-title">Start Beside the Grad Lounge Settee (BH 161D)</div>
          <div class="guide-item-desc">Read Warden Hornbostel’s 03:46 note beside the steaming mug on the side table and inspect the secondary brass clock on BH 161D’s east wall—every physical clue and record you uncover will appear here.</div>
        </div>
      `;
      box.appendChild(emptyCard);
    }
  }

  _renderGuideCards() {
    const grid = document.getElementById('guide-grid');
    const clearBtn = document.getElementById('guide-clear-pin');
    if (!grid) return;
    if (clearBtn) {
      clearBtn.classList.toggle('hidden', !this.pinnedHighlight);
    }
    grid.innerHTML = '';
    const floorCounts = this.shadows?.connected
      ? this.shadows.getOtherFloorCounts(this.activeFloorId)
      : (this._lastStatusSnapshot?.byFloor || {});

    for (const h of STATION_HIGHLIGHTS) {
      const isPinned = this.pinnedHighlight?.id === h.id;
      const view = this._getDirectoryHighlightView(h);
      const card = document.createElement('div');
      card.className = 'guide-item' + (isPinned ? ' pinned' : '');

      const top = document.createElement('div');
      const metaRow = document.createElement('div');
      metaRow.className = 'guide-item-meta';
      const badgeSpan = document.createElement('span');
      badgeSpan.textContent = h.badge;
      metaRow.appendChild(badgeSpan);

      if (view.statusPill) {
        const sp = document.createElement('span');
        sp.className = 'guide-ghost-pill';
        sp.textContent = view.statusPill;
        metaRow.appendChild(sp);
      }

      const gc = Number(floorCounts?.[h.floor] || 0);
      if (gc > 0) {
        const gp = document.createElement('span');
        gp.className = 'guide-ghost-pill';
        gp.textContent = `${gc} ghost${gc === 1 ? '' : 's'} on Fl. ${h.floor}`;
        metaRow.appendChild(gp);
      }

      const titleEl = document.createElement('div');
      titleEl.className = 'guide-item-title';
      titleEl.textContent = view.title;

      const descEl = document.createElement('div');
      descEl.className = 'guide-item-desc';
      descEl.textContent = view.desc;

      top.append(metaRow, titleEl, descEl);

      const actions = document.createElement('div');
      actions.className = 'guide-item-actions';

      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'brass-btn guide-pin-btn' + (isPinned ? ' active' : '');
      pinBtn.textContent = isPinned ? '✦ Pinned' : 'Pin Compass';
      pinBtn.addEventListener('click', () => {
        if (!this.started && this._enterStationNow) {
          this._enterStationNow({ lockPointer: true, showWelcomeToast: false, wakeUpRise: true });
        } else if (!this.isTouch) {
          this._tryPointerLock();
        }
        this.pinnedHighlight = isPinned ? null : h;
        this._saveInvestigationState();
        this._closeModals();
        this._updateBreadcrumbHUD();
        this._drawMinimap();
        if (this.pinnedHighlight) {
          // Gently orient toward pinned landmark if already on the same floor
          if (this.activeFloorId === h.floor) {
            this.yaw = Math.atan2(-(h.pinX - this.pos.x), -(h.pinZ - this.pos.z));
          }
          this.showToast(`Pinned compass breadcrumb: ${h.shortTitle} (${h.badge}).`);
          this.telemetry.send('guide_pin', { target: h.id, floor: h.floor });
        } else {
          this.showToast('Cleared compass breadcrumb.');
        }
      });

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'brass-btn guide-jump-btn';
      jumpBtn.textContent = 'Step There ↗';
      jumpBtn.addEventListener('click', () => {
        this._jumpToHighlight(h);
      });

      actions.append(pinBtn, jumpBtn);
      card.append(top, actions);
      grid.appendChild(card);
    }
  }

  async _jumpToHighlight(h) {
    if (!h) return;
    if (this.podFlight.active) {
      if (this.shadows) this.shadows.sendPodReleaseHoming();
      this._abortLocalPodFlightToRoof();
    }
    if (!this.started && this._enterStationNow) {
      this._enterStationNow({ lockPointer: true, showWelcomeToast: false, wakeUpRise: false });
    } else if (!this.isTouch) {
      this._tryPointerLock();
    }
    this._closeModals();
    this.pinnedHighlight = h;
    this.telemetry.send('guide_jump', { target: h.id, toFloor: h.floor, room: h.room });

    if (h.on380Roof) {
      // Ensure Porter West cab is parked at Floor 1 so its roof forms the Pod Bay 4 boarding deck in Shaft 380!
      this.setLiftFloor('porter_west', '1');
      await this.setFloor('3', h.jumpX, h.jumpZ, h.jumpYaw, false, 'guide_jump');
      // Wait for curtain swap so _on380CabRoof & cab-roof elevation apply cleanly after apply()
      setTimeout(() => {
        if (this.activeFloorId === '3') {
          this._on380CabRoof = true;
          const cabY = this.building.getFloorY(this.getLiftFloor('porter_west'), -103.51);
          this.pos.set(h.jumpX, cabY + 3.72 + EYE_HEIGHT, h.jumpZ);
          this.yaw = h.jumpYaw;
          this._updateRoomHUD(true);
          this._syncIndoorDistanceCulling(true);
          this._syncSpatialLightPool();
          this.showToast(`${h.shortTitle} — walk forward to Pod Bay 4 and press [E] to launch your spacewalk!`);
        }
      }, 310);
      return;
    }

    await this.setFloor(
      h.floor,
      h.jumpX,
      h.jumpZ,
      h.jumpYaw,
      false,
      'guide_jump',
      `Arrived at ${h.shortTitle} (${h.badge}) — press [E] to inspect.`
    );
  }

  _updateBreadcrumbHUD() {
    const el = document.getElementById('hud-breadcrumb');
    if (!el) return;
    const h = this.pinnedHighlight;
    if (!h || this.podFlight.active) {
      el.classList.add('hidden');
      return;
    }
    const floorOrder = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
    if (this.activeFloorId !== h.floor) {
      const curIdx = floorOrder.indexOf(this.activeFloorId);
      const tgtIdx = floorOrder.indexOf(h.floor);
      const arrow = tgtIdx > curIdx ? '↑' : '↓';
      el.textContent = `✦ Pin: ${h.shortTitle} · Floor ${h.floor} (${arrow} use [F] Floors or Ladder, or [G] Jump)`;
      el.classList.remove('hidden');
      return;
    }
    const dx = h.pinX - this.pos.x;
    const dz = h.pinZ - this.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 4.4) {
      this.pinnedHighlight = null;
      this._saveInvestigationState();
      el.classList.add('hidden');
      this.showToast(`Reached ${h.shortTitle}!`);
      return;
    }
    const targetYaw = Math.atan2(-dx, -dz);
    let rel = ((targetYaw - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const turn = Math.abs(rel) < 0.45 ? 'ahead' : (Math.abs(rel) > 2.55 ? 'behind you' : (rel > 0 ? 'to your left' : 'to your right'));
    const card = Math.abs(dx) >= Math.abs(dz) ? (dx < 0 ? 'W' : 'E') : (dz < 0 ? 'N' : 'S');
    el.textContent = `✦ Pin: ${h.shortTitle} (${h.room}) · ${Math.round(dist)}m ${card} (${turn})`;
    el.classList.remove('hidden');
  }

  _initCollabModals() {
    // 1. Station Visitor Logbook (tucked in Floor 1 Riemann Zeta Sculpture)
    const logModal = document.getElementById('logbook-modal');
    const logForm = document.getElementById('logbook-form');
    const logAuthor = document.getElementById('logbook-author');
    const logText = document.getElementById('logbook-text');
    const logCharCount = document.getElementById('logbook-char-count');

    const syncLogCount = () => {
      logCharCount.textContent = `${logText.value.length} / 400`;
    };
    logText.addEventListener('input', syncLogCount);
    logText.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        logForm.requestSubmit();
      }
    });
    for (const inp of [logAuthor, logText]) {
      inp.addEventListener('focus', () => {
        this.keys.clear();
        this.touch?.reset();
        document.exitPointerLock?.();
      });
    }

    logForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = logText.value.trim();
      if (!text) return;
      const author = logAuthor.value.trim() || this.travelerName || 'Anonymous Traveler';
      if (logAuthor.value.trim() && !this.travelerName) {
        this.travelerName = logAuthor.value.trim().slice(0, 28);
        this._updateRoomHUD(true);
        this._saveTravelerCookie();
      }
      if (this.collab.addLogEntry(author, text)) {
        logText.value = '';
        syncLogCount();
        this.lastActivityAt = performance.now();
        this.hadRecentInput = true;
        this.sound.playPenInscribe();
      }
    });

    this.collab.onLogbookChange(() => {
      if (!logModal.classList.contains('hidden')) {
        this._renderLogbookEntries(true);
      }
    });

    // 2. Shared Classroom Chalkboard Modal
    const paletteBar = document.getElementById('chalk-palette-bar');
    const modeDrawBtn = document.getElementById('chalk-mode-draw');
    const modeTextBtn = document.getElementById('chalk-mode-text');
    const widthGroup = document.getElementById('chalk-width-group');
    const textBar = document.getElementById('chalk-text-bar');
    const textInput = document.getElementById('chalk-text-input');
    const textPlaceBtn = document.getElementById('chalk-text-place');
    const symbolsRow = document.getElementById('chalk-symbols-row');
    const boardCanvas = document.getElementById('chalkboard-canvas');
    const boardCtx = boardCanvas.getContext('2d');
    this._chalkModalCtx = boardCtx;
    this._chalkModalCanvas = boardCanvas;

    const syncToolbarUI = () => {
      const st = this._chalkState;
      modeDrawBtn.classList.toggle('active', st.mode === 'draw');
      modeTextBtn.classList.toggle('active', st.mode === 'text');
      textBar.classList.toggle('hidden', st.mode !== 'text');
      widthGroup.classList.toggle('hidden', st.mode !== 'draw');

      for (const el of paletteBar.querySelectorAll('[data-color]')) {
        el.classList.toggle('active', Number(el.dataset.color) === st.color);
      }
      for (const el of widthGroup.querySelectorAll('[data-width]')) {
        el.classList.toggle('active', Number(el.dataset.width) === st.width);
      }
      for (const el of textBar.querySelectorAll('[data-sz]')) {
        el.classList.toggle('active', Number(el.dataset.sz) === st.fontSize);
      }
      this._redrawActiveChalkboardModal();
    };
    this._syncChalkToolbarUI = syncToolbarUI;

    for (const pal of CHALK_PALETTE) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.color = String(pal.id);
      if (pal.isEraser) {
        btn.className = 'chalk-eraser-btn';
        btn.textContent = 'Felt Eraser';
        btn.title = 'Rub locally over chalk to smudge & erase';
      } else {
        btn.className = 'chalk-swatch';
        btn.style.background = pal.hex;
        btn.title = pal.name;
      }
      btn.addEventListener('click', () => {
        this._chalkState.color = pal.id;
        if (!pal.isEraser) {
          this._chalkState.lastChalkColor = pal.id;
        } else if (this._chalkState.mode === 'text') {
          this._chalkState.mode = 'draw';
        }
        syncToolbarUI();
      });
      paletteBar.appendChild(btn);
    }

    modeDrawBtn.addEventListener('click', () => {
      this._chalkState.mode = 'draw';
      syncToolbarUI();
    });
    modeTextBtn.addEventListener('click', () => {
      this._chalkState.mode = 'text';
      if (this._chalkState.color === 5) {
        this._chalkState.color = this._chalkState.lastChalkColor || 0;
      }
      syncToolbarUI();
      if (!this.isTouch) setTimeout(() => textInput.focus(), 20);
    });

    for (const btn of widthGroup.querySelectorAll('[data-width]')) {
      btn.addEventListener('click', () => {
        this._chalkState.width = Number(btn.dataset.width) || 2;
        syncToolbarUI();
      });
    }
    for (const btn of textBar.querySelectorAll('[data-sz]')) {
      btn.addEventListener('click', () => {
        this._chalkState.fontSize = Number(btn.dataset.sz) || 2;
        syncToolbarUI();
      });
    }

    const symbols = ['ζ', 'Σ', 'Π', '∫', '∮', '∞', 'π', '∂', '∇', '√', '→', '≈', '≠', '≤', '≥', '½', '²'];
    for (const sym of symbols) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chalk-sym-btn';
      b.textContent = sym;
      b.addEventListener('click', () => {
        const start = textInput.selectionStart ?? textInput.value.length;
        const end = textInput.selectionEnd ?? textInput.value.length;
        const next = textInput.value.slice(0, start) + sym + textInput.value.slice(end);
        if (next.length <= 140) {
          textInput.value = next;
          const pos = start + sym.length;
          textInput.focus();
          textInput.setSelectionRange(pos, pos);
          this._redrawActiveChalkboardModal();
        }
      });
      symbolsRow.appendChild(b);
    }

    textInput.addEventListener('focus', () => {
      this.keys.clear();
      this.touch?.reset();
      document.exitPointerLock?.();
    });
    textInput.addEventListener('input', () => {
      this._redrawActiveChalkboardModal();
    });

    const commitTypedChalk = () => {
      if (!this._activeChalkBoardId) return;
      const txt = textInput.value.trim();
      if (!txt) return;
      const st = this._chalkState;
      const op = {
        k: 't',
        c: Math.min(4, Math.max(0, st.color)),
        x: Math.round(st.textX),
        y: Math.round(st.textY),
        sz: st.fontSize,
        txt: txt.slice(0, 140),
        by: this.travelerName || '',
      };
      this.collab.addChalkOp(this._activeChalkBoardId, op);
      textInput.value = '';
      st.textY = Math.min(910, st.textY + (st.fontSize === 3 ? 78 : 58));
      this.lastActivityAt = performance.now();
      this.hadRecentInput = true;
      this.sound.playChalkStroke(false);
      this._redrawActiveChalkboardModal();
    };
    textPlaceBtn.addEventListener('click', commitTypedChalk);
    textInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitTypedChalk();
      }
    });

    const getNormCoords = (ev) => {
      const rect = boardCanvas.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1000, Math.round(((ev.clientX - rect.left) / Math.max(1, rect.width)) * 1000)));
      const ny = Math.max(0, Math.min(1000, Math.round(((ev.clientY - rect.top) / Math.max(1, rect.height)) * 1000)));
      return [nx, ny];
    };

    const flushCurrentStroke = (continueFromEnd = false) => {
      const st = this._chalkState;
      if (!this._activeChalkBoardId || st.pts.length < 2) {
        st.pts = [];
        return;
      }
      const pts = st.pts.slice();
      if (pts.length === 2) {
        pts.push(Math.min(1000, pts[0] + 2), pts[1]);
      }
      const op = {
        k: 's',
        c: st.color,
        w: st.color === 5 ? (st.width + 1) : st.width,
        p: pts,
      };
      const lastX = pts[pts.length - 2];
      const lastY = pts[pts.length - 1];
      st.pts = continueFromEnd ? [lastX, lastY] : [];
      this.collab.addChalkOp(this._activeChalkBoardId, op);
      this.lastActivityAt = performance.now();
      this.hadRecentInput = true;
    };

    boardCanvas.addEventListener('pointerdown', (ev) => {
      if (!this._activeChalkBoardId) return;
      ev.preventDefault();
      this.sound.init();
      const [nx, ny] = getNormCoords(ev);
      const st = this._chalkState;
      if (st.mode === 'text') {
        st.textX = Math.max(30, Math.min(940, nx));
        st.textY = Math.max(70, Math.min(930, ny));
        this._redrawActiveChalkboardModal();
        if (!this.isTouch) textInput.focus();
        return;
      }
      try { boardCanvas.setPointerCapture(ev.pointerId); } catch (_) {}
      st.drawing = true;
      st.pts = [nx, ny];
      this.sound.playChalkStroke(st.color === 5);
      this._redrawActiveChalkboardModal();
    });

    boardCanvas.addEventListener('pointermove', (ev) => {
      const st = this._chalkState;
      if (!st.drawing || !this._activeChalkBoardId) return;
      ev.preventDefault();
      const [nx, ny] = getNormCoords(ev);
      const prevX = st.pts[st.pts.length - 2];
      const prevY = st.pts[st.pts.length - 1];
      if (Math.hypot(nx - prevX, ny - prevY) < 5) return;
      st.pts.push(nx, ny);
      this.sound.playChalkStroke(st.color === 5);
      if (st.pts.length >= 184) {
        flushCurrentStroke(true);
      }
      this._redrawActiveChalkboardModal();
    });

    const endPointerStroke = (ev) => {
      const st = this._chalkState;
      if (!st.drawing) return;
      st.drawing = false;
      try { boardCanvas.releasePointerCapture(ev.pointerId); } catch (_) {}
      flushCurrentStroke(false);
      this._redrawActiveChalkboardModal();
    };
    boardCanvas.addEventListener('pointerup', endPointerStroke);
    boardCanvas.addEventListener('pointercancel', endPointerStroke);

    this.collab.onBoardChange((boardId) => {
      if (this._activeChalkBoardId === boardId) {
        this._redrawActiveChalkboardModal();
      }
    });
  }

  _renderLogbookEntries(scrollToBottom = false) {
    const wrap = document.getElementById('logbook-entries');
    const sub = document.getElementById('logbook-subtitle');
    const entries = this.collab.logbook || [];
    sub.textContent = `${entries.length} ${entries.length === 1 ? 'inscription' : 'inscriptions'} recorded across belt orbit`;
    wrap.innerHTML = '';

    for (const item of entries) {
      const row = document.createElement('div');
      row.className = 'logbook-entry';

      const meta = document.createElement('div');
      meta.className = 'logbook-entry-meta';
      const authorEl = document.createElement('span');
      authorEl.className = 'logbook-entry-author';
      authorEl.textContent = item.author || 'Anonymous Traveler';
      const tsEl = document.createElement('span');
      tsEl.className = 'logbook-entry-ts';
      tsEl.textContent = item.ts || '';
      meta.appendChild(authorEl);
      meta.appendChild(tsEl);

      const body = document.createElement('div');
      body.className = 'logbook-entry-text';
      body.textContent = item.text || '';

      row.appendChild(meta);
      row.appendChild(body);
      wrap.appendChild(row);
    }
    if (scrollToBottom) {
      wrap.scrollTop = wrap.scrollHeight;
    }
  }

  openLogbookModal() {
    this._closeModals();
    document.exitPointerLock?.();
    this.keys.clear();
    this.touch?.reset();

    const authorIn = document.getElementById('logbook-author');
    if (this.travelerName && !authorIn.value.trim()) {
      authorIn.value = this.travelerName;
    }
    this._renderLogbookEntries(true);
    document.getElementById('logbook-modal').classList.remove('hidden');
    this.telemetry.send('logbook_open', { floor: this.activeFloorId });
    if (!this.isTouch) {
      setTimeout(() => document.getElementById('logbook-text').focus(), 25);
    }
  }

  openChalkboardModal(boardId) {
    if (!boardId) return;
    this._closeModals();
    document.exitPointerLock?.();
    this.keys.clear();
    this.touch?.reset();

    this._activeChalkBoardId = boardId;
    const meta = this.props?.setpieces?.getSharedBoardMeta(boardId) || {
      boardId,
      floorId: boardId.split(':')[0] || this.activeFloorId,
      roomId: boardId.split(':')[1] || '',
      deptLabel: 'University Classroom',
    };
    document.getElementById('chalkboard-kicker').textContent =
      `SHARED CLASSROOM SLATE · FLOOR ${meta.floorId} · LIVE ACROSS ALL VISITORS`;
    document.getElementById('chalkboard-title').textContent =
      `Room ${meta.roomId} Chalkboard`;
    document.getElementById('chalkboard-subtitle').textContent =
      `${meta.deptLabel} — Draw freehand with colored chalk or switch to Type Chalk for crisp equations`;

    document.getElementById('chalkboard-modal').classList.remove('hidden');
    this._syncChalkToolbarUI?.();
    this.telemetry.send('chalkboard_open', { board: boardId, floor: meta.floorId, room: meta.roomId });
  }

  _redrawActiveChalkboardModal() {
    const boardId = this._activeChalkBoardId;
    if (!boardId || !this._chalkModalCtx || !this._chalkModalCanvas) return;
    const W = this._chalkModalCanvas.width;
    const H = this._chalkModalCanvas.height;
    const meta = this.props?.setpieces?.getSharedBoardMeta(boardId) || {
      boardId,
      roomId: boardId.split(':')[1] || '',
      deptLabel: 'University Classroom',
    };
    const ops = this.collab.getBoardOps(boardId);
    const st = this._chalkState;

    let liveOp = null;
    if (st.mode === 'draw' && st.drawing && st.pts.length >= 2) {
      const p = st.pts.length >= 4 ? st.pts : [st.pts[0], st.pts[1], Math.min(1000, st.pts[0] + 2), st.pts[1]];
      liveOp = {
        k: 's',
        c: st.color,
        w: st.color === 5 ? (st.width + 1) : st.width,
        p,
      };
    } else if (st.mode === 'text') {
      const previewTxt = document.getElementById('chalk-text-input')?.value?.trim();
      if (previewTxt) {
        liveOp = {
          k: 't',
          c: Math.min(4, Math.max(0, st.color)),
          x: st.textX,
          y: st.textY,
          sz: st.fontSize,
          txt: previewTxt,
          by: this.travelerName || '',
        };
      }
    }

    renderSharedChalkboardCanvas(this._chalkModalCtx, W, H, meta, ops, liveOp);

    // Subtle target reticle when in Type Chalk mode so visitor sees exactly where text will land
    if (st.mode === 'text') {
      const ctx = this._chalkModalCtx;
      const cx = (st.textX / 1000) * W;
      const cy = (st.textY / 1000) * H;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy);
      ctx.lineTo(cx + 12, cy);
      ctx.moveTo(cx, cy - 12);
      ctx.lineTo(cx, cy + 12);
      ctx.stroke();
      ctx.restore();
    }
  }

  toggleBadgesModal() {
    const modal = document.getElementById('badges-modal');
    if (!modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      return;
    }
    this._closeModals();
    document.exitPointerLock?.();
    this.achievements.renderModalGrid();
    modal.classList.remove('hidden');
  }

  activateHarmonicRelay(relayId) {
    this.activeRelays.add(relayId);
    this.sound.setHarmonicCount(this.activeRelays.size);
    this.achievements.onRelayActivated(this.activeRelays.size);
    this._saveInvestigationState();
    return this.activeRelays.size;
  }

  openPortraitModal(portrait) {
    this._closeModals();
    document.exitPointerLock?.();
    document.getElementById('journal-dept').textContent = portrait.dept || 'HISTORICAL PHOTOGRAPH';
    document.getElementById('journal-title').textContent = portrait.title;
    document.getElementById('journal-author').textContent = portrait.author;
    document.getElementById('journal-img').src = portrait.artUrl;
    document.getElementById('journal-text').textContent = portrait.text;
    document.getElementById('journal-modal').classList.remove('hidden');
    this.achievements.onPortraitViewed(portrait.id || portrait.key || portrait.title);
    this.telemetry.send('portrait_open', {
      portraitId: String(portrait.id || ''),
      title: String(portrait.title || '').slice(0, 80),
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
  }

  openLetterModal(letter) {
    this._closeModals();
    document.exitPointerLock?.();
    if (!this.savedDocs) this.savedDocs = new Map();
    const dynResolved = letter?.id ? this._buildDynamicStationDoc?.(letter.id) : null;
    if (dynResolved) letter = dynResolved;
    if (letter?.id === 'w3vc_severance_tape_decoded' && this.savedDocs.has('w3vc_severance_tape_garbled')) {
      this.savedDocs.delete('w3vc_severance_tape_garbled');
    }
    const isHistoricalLetter = Boolean(letter?.sourceUrl || letter?.verbatim);
    if (letter?.id) {
      this.savedDocs.set(letter.id, {
        id: letter.id,
        from: letter.from || '',
        to: letter.to || '',
        date: letter.date || '',
        subject: letter.subject || '',
        salutation: letter.salutation || '',
        body: Array.isArray(letter.body) ? letter.body : [],
        signoff: letter.signoff || '',
        postscript: letter.postscript || '',
        sourceTitle: letter.sourceTitle || '',
        sourceUrl: letter.sourceUrl || '',
        verbatim: Boolean(letter.verbatim),
        followLeads: Array.isArray(letter.followLeads) ? letter.followLeads : undefined,
      });
    }
    if (isHistoricalLetter) {
      this.foundLetters.add(letter.id);
    }
    this._saveInvestigationState();
    document.getElementById('letter-kicker').textContent = isHistoricalLetter
      ? `DROPPED CORRESPONDENCE · (${this.foundLetters.size} FOUND)`
      : `STATION INVESTIGATION RECORD · SAVED TO NOTEBOOK [J]`;
    const openNotesBtn = document.getElementById('letter-open-notebook');
    if (openNotesBtn) {
      openNotesBtn.textContent = isHistoricalLetter ? 'Notebook [J]' : 'Leads & Notebook [J]';
    }
    document.getElementById('letter-subject').textContent = letter.subject || 'Correspondence';
    document.getElementById('letter-meta').textContent = `From ${letter.from}  →  To ${letter.to}  ·  ${letter.date}`;
    document.getElementById('letter-salutation').textContent = letter.salutation || '';
    const bodyEl = document.getElementById('letter-body');
    bodyEl.innerHTML = '';
    for (const para of (letter.body || [])) {
      const p = document.createElement('p');
      p.textContent = para;
      bodyEl.appendChild(p);
    }
    document.getElementById('letter-signoff').textContent = letter.signoff || '';
    const psEl = document.getElementById('letter-postscript');
    if (letter.postscript) {
      psEl.textContent = letter.postscript;
      psEl.classList.remove('hidden');
    } else {
      psEl.classList.add('hidden');
    }

    const leadsBar = document.getElementById('letter-leads-bar');
    const leadsActions = document.getElementById('letter-leads-actions');
    if (leadsBar && leadsActions) {
      leadsActions.innerHTML = '';
      const followList = Array.isArray(letter?.followLeads)
        ? letter.followLeads
        : (RECORD_FOLLOW_LEADS[letter?.id] || []);
      if (!isHistoricalLetter && followList.length > 0) {
        const orderedLeads = [...followList].sort((a, b) => Number(this._isFollowLeadResolved(a)) - Number(this._isFollowLeadResolved(b)));
        for (const lead of orderedLeads) {
          const isPinned = this.pinnedHighlight?.id === lead.id;
          const resolved = this._isFollowLeadResolved(lead);
          const pinBtn = document.createElement('button');
          pinBtn.type = 'button';
          pinBtn.className = 'brass-btn guide-pin-btn' + (isPinned ? ' active' : '');
          const prefix = isPinned ? '✦ Pinned: ' : (resolved ? '✓ ' : '✦ Pin ');
          pinBtn.textContent = `${prefix}${lead.shortTitle} (${lead.badge})`;
          pinBtn.addEventListener('click', () => this._pinCompassTarget(lead));
          leadsActions.appendChild(pinBtn);
        }
        const dirBtn = document.createElement('button');
        dirBtn.type = 'button';
        dirBtn.className = 'brass-btn guide-jump-btn';
        dirBtn.textContent = 'Directory & Free Travel [G]';
        dirBtn.addEventListener('click', () => this.openGuideModal('directory'));
        leadsActions.appendChild(dirBtn);
        leadsBar.classList.remove('hidden');
      } else {
        leadsBar.classList.add('hidden');
      }
    }

    const srcBar = document.getElementById('letter-source-bar');
    const srcBadge = document.getElementById('letter-source-badge');
    const srcNote = document.getElementById('letter-source-note');
    const srcLink = document.getElementById('letter-source-link');
    if (srcBar && srcBadge && srcNote && srcLink) {
      srcBadge.classList.remove('vignette', 'lore');
      if (letter.verbatim && letter.sourceUrl) {
        srcBadge.textContent = 'VERBATIM ARCHIVAL TEXT';
        srcNote.textContent = `Direct verbatim text — ${letter.sourceTitle || 'Primary Archival Document'}`;
        srcLink.href = letter.sourceUrl;
        srcLink.textContent = 'View Original Source ↗';
        srcLink.classList.remove('hidden');
        srcBar.classList.remove('hidden');
      } else if (letter.sourceUrl) {
        srcBadge.textContent = 'HISTORICAL VIGNETTE';
        srcBadge.classList.add('vignette');
        srcNote.textContent = `Dramatized vignette (not a verbatim quote) · Historical inspiration: ${letter.sourceTitle || 'Original Source'}`;
        srcLink.href = letter.sourceUrl;
        srcLink.textContent = 'Historical Inspiration / Original Source ↗';
        srcLink.classList.remove('hidden');
        srcBar.classList.remove('hidden');
      } else {
        srcBadge.textContent = 'STATION LOG · 10,000 AD';
        srcBadge.classList.add('lore');
        srcNote.textContent = letter.sourceTitle || 'In-universe Baker–Porter Station evacuation log.';
        srcLink.classList.add('hidden');
        srcBar.classList.remove('hidden');
      }
    }

    document.getElementById('letter-modal').classList.remove('hidden');
    if (isHistoricalLetter) {
      this.achievements.onLetterRead(letter.id, this.foundLetters.size);
    }
    this.telemetry.send('letter_open', {
      letterId: String(letter.id || ''),
      from: String(letter.from || '').slice(0, 60),
      foundCount: this.foundLetters.size,
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
  }

  openJournalModal(journal) {
    this._closeModals();
    document.exitPointerLock?.();
    this.foundJournals.add(journal.id);
    this._saveInvestigationState();
    this._syncNotebookTabCount?.();
    document.getElementById('journal-dept').textContent = `${journal.dept} · (${this.foundJournals.size}/5 journals found)`;
    document.getElementById('journal-title').textContent = journal.title;
    document.getElementById('journal-author').textContent = journal.author;
    document.getElementById('journal-img').src = journal.artUrl;
    document.getElementById('journal-text').textContent = journal.text;
    document.getElementById('journal-modal').classList.remove('hidden');
    this.achievements.onJournalRead(journal.id, this.foundJournals.size);
    this.telemetry.send('journal_open', {
      journalId: String(journal.id || ''),
      title: String(journal.title || '').slice(0, 80),
      foundCount: this.foundJournals.size,
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
  }

  openTextReader(entry, deptLabel) {
    this._closeModals();
    document.exitPointerLock?.();
    document.getElementById('reader-dept').textContent = `ARCHIVE · ${deptLabel}`;
    document.getElementById('reader-work').textContent = entry.work;
    document.getElementById('reader-author').textContent = entry.author;
    document.getElementById('reader-excerpt').textContent = `“${entry.excerpt}”`;
    const rBar = document.getElementById('reader-source-bar');
    const rNote = document.getElementById('reader-source-note');
    const rLink = document.getElementById('reader-source-link');
    if (rBar && rNote && rLink) {
      if (entry.sourceUrl || entry.sourceNote) {
        rNote.textContent = entry.sourceNote || 'Verbatim from original historical source.';
        if (entry.sourceUrl) {
          rLink.href = entry.sourceUrl;
          rLink.classList.remove('hidden');
        } else {
          rLink.classList.add('hidden');
        }
        rBar.classList.remove('hidden');
      } else {
        rBar.classList.add('hidden');
      }
    }
    document.getElementById('reader-modal').classList.remove('hidden');
    this.achievements.onScreenRead(`${entry.author}|${entry.work}`);
    this.telemetry.send('reader_open', {
      work: String(entry.work || '').slice(0, 90),
      dept: String(deptLabel || '').slice(0, 60),
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
  }

  toggleFullMap() {
    const modal = document.getElementById('fullmap-modal');
    if (!modal.classList.contains('hidden')) {
      modal.classList.add('hidden');
      return;
    }
    this._closeModals();
    document.exitPointerLock?.();
    this.mapViewFloor = this.activeFloorId;
    modal.classList.remove('hidden');
    this.telemetry.send('map_open', {
      floor: this.activeFloorId,
      room: this.currentRoom?.id || '',
    });
    this._buildFullMapTabs();
    this._drawFullMap();
  }

  _buildFullMapTabs() {
    const wrap = document.getElementById('fullmap-tabs');
    wrap.innerHTML = '';
    const otherCounts = this.shadows ? this.shadows.getOtherFloorCounts(this.activeFloorId) : {};
    for (const fl of this.world.floors) {
      const btn = document.createElement('button');
      btn.className = 'floor-tab' + (fl.id === this.mapViewFloor ? ' active' : '');
      const base = fl.id === '2' ? `Floor ${fl.id} · 219` : `Floor ${fl.id}`;
      const gc = otherCounts[fl.id] || 0;
      btn.textContent = gc > 0 ? `${base} (${gc} ${gc === 1 ? 'ghost' : 'ghosts'})` : base;
      btn.addEventListener('click', async () => {
        this.mapViewFloor = fl.id;
        this._buildFullMapTabs();
        await this.ensureFloorLoaded(fl.id);
        this._drawFullMap();
      });
      wrap.appendChild(btn);
    }
  }

  openQuickLiftModal() {
    // Pick nearest lift to current player position for HUD floor quick-jump
    let bestLift = this.world.lifts[0];
    let bestD = Infinity;
    for (const lift of this.world.lifts) {
      const stop = lift.stops.find((s) => s.floor === this.activeFloorId) || lift.stops[0];
      const d = Math.hypot(stop.x - this.pos.x, stop.z - this.pos.z);
      if (d < bestD) {
        bestD = d;
        bestLift = lift;
      }
    }
    this.openLiftModal(bestLift, false);
  }

  openLiftModal(lift, physicalOnly = false) {
    this._closeModals();
    document.exitPointerLock?.();
    const modal = document.getElementById('lift-modal');
    document.getElementById('lift-title').textContent = physicalOnly ? lift.name : 'Station Floor Directory';
    document.getElementById('lift-desc').textContent = physicalOnly
      ? `Serves Floors ${lift.stops.map((s) => s.floor).join(', ')}`
      : 'Select a floor to travel between levels';

    const wrap = document.getElementById('lift-buttons');
    wrap.innerHTML = '';
    const ordered = [...this.world.floors].reverse();
    const otherCounts = this.shadows ? this.shadows.getOtherFloorCounts(this.activeFloorId) : {};
    for (const fl of ordered) {
      const directStop = lift.stops.find((s) => s.floor === fl.id);
      if (physicalOnly && !directStop) continue;
      const stop = directStop || this._fallbackStop(fl.id);
      const btn = document.createElement('button');
      btn.className = 'lift-floor-btn' + (fl.id === this.activeFloorId ? ' current' : '');
      const special = fl.id === '2' ? ' · 219 Suite' : (fl.id === '1' ? ' · Ground Entrance' : '');
      const gc = otherCounts[fl.id] || 0;
      const ghostTag = gc > 0 ? ` · ${gc} ${gc === 1 ? 'ghost' : 'ghosts'}` : '';
      btn.innerHTML = `<span class="lf-code">Floor ${fl.id}${special}${ghostTag}</span><span class="lf-desc">${fl.name}</span>`;
      btn.addEventListener('click', () => {
        modal.classList.add('hidden');
        if (!this.isTouch) this._tryPointerLock();
        if (fl.id === this.activeFloorId) {
          this.showToast(`Already on Floor ${fl.id}.`);
          return;
        }
        const exitYaw = (stop.outNx != null || stop.outNz != null)
          ? Math.atan2(-(stop.outNx || 0), -(stop.outNz || 0))
          : null;
        if (directStop) {
          this.setLiftFloor(lift.id, fl.id);
        } else {
          for (const otherLift of (this.world.lifts || [])) {
            if (otherLift.stops.some((s) => s.floor === fl.id && s.roomId === stop.roomId)) {
              this.setLiftFloor(otherLift.id, fl.id);
              break;
            }
          }
        }
        if (physicalOnly && this.activeBuilding?.doors) {
          const curStop = lift.stops.find((s) => s.floor === this.activeFloorId);
          const departDoor = curStop && this.activeBuilding.doors.find(
            (d) => d.isElevator && Math.hypot(d.x - (curStop.doorX ?? curStop.x), d.z - (curStop.doorZ ?? curStop.z)) < 1.8
          );
          if (departDoor) {
            departDoor.forceClosedUntil = performance.now() + 560;
            this.sound.playDoorSlide();
            const depTimer = setTimeout(() => {
              this.setFloor(fl.id, stop.x, stop.z, exitYaw, false, 'lift');
              this.showToast(`Arrived at ${fl.name} — step forward to exit the lift.`);
            }, 260);
            this._curtainTimers.push(depTimer);
            return;
          }
        }
        this.setFloor(fl.id, stop.x, stop.z, exitYaw, false, 'lift');
        this.showToast(`Arrived at ${fl.name}.`);
      });
      wrap.appendChild(btn);
    }
    modal.classList.remove('hidden');
  }

  _fallbackStop(floorId) {
    for (const l of this.world.lifts) {
      const s = l.stops.find((st) => st.floor === floorId);
      if (s) return s;
    }
    for (const st of (this.world.stairs || [])) {
      const ld = st.landings.find((l) => l.floor === floorId);
      if (ld) return ld;
    }
    const fl = this.world.floors.find((f) => f.id === floorId);
    if (fl && fl.rooms && fl.rooms.length > 0) {
      const corr = fl.rooms.find((r) => r.spaceType === 'corridor') || fl.rooms[0];
      return { floor: floorId, x: corr.center[0], z: corr.center[1] };
    }
    return { floor: floorId, x: 8.0, z: 0.0 };
  }

  _tryPointerLock(immediate = false) {
    if (this.isTouch || document.pointerLockElement === this.canvas) return;
    if (!immediate && performance.now() - this._pointerUnlockAt < 1300) return;
    try {
      const p = this.canvas.requestPointerLock?.();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  _isInsideStationEnvelope(floorId, px, pz) {
    if (!this.building) return true;
    if (this.building.findRoomAt(floorId, px, pz)) return true;
    for (const [ox, oz] of [[0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42], [0.30, 0.30], [-0.30, 0.30], [0.30, -0.30], [-0.30, -0.30]]) {
      if (this.building.findRoomAt(floorId, px + ox, pz + oz)) return true;
    }
    const passages = this.activeBuilding?.doorPassages;
    if (passages) {
      for (let i = 0; i < passages.length; i++) {
        const p = passages[i];
        const u = Math.abs((px - p.x) * p.dx + (pz - p.z) * p.dz);
        const v = Math.abs((px - p.x) * p.nx + (pz - p.z) * p.nz);
        if (u <= p.hw + 0.16 && v <= (p.halfCav || 0.2) + 0.26) return true;
      }
    }
    return false;
  }

  _prettyType(st) {
    const map = {
      corridor: 'Public Corridor',
      office: 'Faculty / Dept. Office',
      classroom: 'Classroom',
      lab: 'Laboratory',
      stairway: 'Ladder Shaft',
      elevator: 'Passenger Lift',
      restroom: 'Public Rest Room',
      food: 'Food Facility',
      lounge: 'Lounge',
      study: 'Study Room',
      conference: 'Conference Room',
      meeting: 'Meeting Room',
      mechanical: 'Mechanical & Utility',
      telecom: 'Telecommunications',
      auditorium: 'Auditorium',
      utility: 'Service Room',
    };
    return map[st] || 'Room';
  }

  _updateRoomHUD(force = false) {
    let r = this.building.findRoomAt(this.activeFloorId, this.pos.x, this.pos.z);
    if (!r) {
      // Doorway jambs are ~14–22cm thick between adjacent CAD room polygons:
      // prefer retaining currentRoom on the same floor, else snap within 0.26m so
      // crossing a doorway never flickers to 'Hallway' or logs a 0.1s 'hallway' hop.
      if (this.currentRoom && this.currentRoomFloor === this.activeFloorId) {
        for (const [ox, oz] of [[0.28, 0], [-0.28, 0], [0, 0.28], [0, -0.28]]) {
          const nr = this.building.findRoomAt(this.activeFloorId, this.pos.x + ox, this.pos.z + oz);
          if (nr && nr.id === this.currentRoom.id) {
            r = nr;
            break;
          }
        }
      }
      if (!r) {
        for (const [ox, oz] of [[0.26, 0], [-0.26, 0], [0, 0.26], [0, -0.26]]) {
          const nr = this.building.findRoomAt(this.activeFloorId, this.pos.x + ox, this.pos.z + oz);
          if (nr) {
            r = nr;
            break;
          }
        }
      }
    }
    if (this.podFlight.active && this.props?.evaPodState) {
      const pst = this.props.evaPodState;
      document.getElementById('hud-floor').textContent = 'Exterior EVA';
      document.getElementById('hud-room').textContent = 'Discovery Pod 4';
      document.getElementById('hud-type').textContent = this.podFlight.autoHome ? 'Autopilot Homing' : '6-DOF Free Flight';
      document.getElementById('hud-dept').textContent = 'Baker–Porter Hull Inspection';
      const side = pst.z < -12 ? 'North Facade' : (pst.z > 14 ? 'South Facade' : (pst.x > 40 ? 'Baker East' : 'Porter West'));
      document.getElementById('hud-wing').textContent = `${side} · Alt ${pst.y >= 0 ? '+' : ''}${pst.y.toFixed(1)}m`;
      this._roofZoneTag = 'eva_flight';
      return;
    }

    const roofZoneTag = this._on380CabRoof ? (this.pos.z < -9.22 ? 'pod4' : 'roof380') : '';
    if (Math.abs(this.pos.x - (this._lastGradeHudX ?? -999)) > 0.8 && !roofZoneTag) {
      this._lastGradeHudX = this.pos.x;
      const wingLive = this.pos.x > 40 ? 'Baker Hall (East)' : (this.pos.x < -42 ? 'Porter Hall (West)' : 'Baker–Porter Spine');
      const slopeLive = this.building.getSlopeY(this.pos.x).toFixed(2);
      const wingEl = document.getElementById('hud-wing');
      if (wingEl) wingEl.textContent = `${wingLive} · Grade +${slopeLive}m`;
    }
    if (!force && r && this.currentRoom && r.id === this.currentRoom.id && this.currentRoomFloor === this.activeFloorId && roofZoneTag === this._roofZoneTag) return;
    this.currentRoom = r;
    this.currentRoomFloor = this.activeFloorId;
    this._roofZoneTag = roofZoneTag;

    const flObj = this.world.floors.find((f) => f.id === this.activeFloorId);
    document.getElementById('hud-floor').textContent = `Floor ${this.activeFloorId}`;
    document.getElementById('minimap-floor-label').textContent = `FLOOR ${this.activeFloorId} PLAN`;

    if (roofZoneTag === 'pod4') {
      document.getElementById('hud-room').textContent = 'EVA Pod 4 (Hull Bay)';
      document.getElementById('hud-type').textContent = 'Discovery-Class Lifeboat';
      document.getElementById('hud-dept').textContent = 'Porter West Hoistway Exterior';
    } else if (roofZoneTag === 'roof380') {
      document.getElementById('hud-room').textContent = 'Room 380 · Lift Cab Roof';
      document.getElementById('hud-type').textContent = 'Hoistway Shaft';
      document.getElementById('hud-dept').textContent = `Porter West Lift (Parked at Floor ${this.getLiftFloor('porter_west')})`;
    } else if (r) {
      if (r.is219Suite) {
        document.getElementById('hud-room').textContent = `Room ${r.id} (219 Suite)`;
      } else {
        document.getElementById('hud-room').textContent = `Room ${r.id}`;
      }
      document.getElementById('hud-type').textContent = this._prettyType(r.spaceType);
      const isGenClassroom =
        r.dept === 'Classroom' ||
        ((r.spaceType === 'classroom' || r.spaceType === 'auditorium') && /enrollment/i.test(r.dept || ''));
      document.getElementById('hud-dept').textContent = isGenClassroom
        ? 'University Classroom'
        : (r.dept || 'Baker–Porter Common');
    } else {
      document.getElementById('hud-room').textContent = 'Baker–Porter Corridor';
      document.getElementById('hud-type').textContent = 'Hallway';
      document.getElementById('hud-dept').textContent = flObj ? flObj.name : '';
    }

    const wing = this.pos.x > 40 ? 'Baker Hall (East)' : (this.pos.x < -42 ? 'Porter Hall (West)' : 'Baker–Porter Spine');
    const slopeM = this.building.getSlopeY(this.pos.x).toFixed(2);
    document.getElementById('hud-wing').textContent = `${wing} · Grade +${slopeM}m`;

    if (this.started) {
      const roomId = r ? r.id : 'hallway';
      const roomKey = `${this.activeFloorId}:${roomId}`;
      const isNewUnique = !this._visitedRooms.has(roomKey);
      this._visitedRooms.add(roomKey);
      if (isNewUnique) this._saveInvestigationState();
      this.achievements.onPositionSample(this.activeFloorId, this.pos.x, this.pos.z, r, this._visitedRooms.size);
      if (roomKey !== this._lastLoggedRoomKey) {
        const now = performance.now();
        const prevDwellSec = this._roomEnteredAt > 0 ? Math.round((now - this._roomEnteredAt) / 100) / 10 : 0;
        const prevRoom = this._lastLoggedRoomId;
        this._lastLoggedRoomKey = roomKey;
        this._lastLoggedRoomId = roomId;
        this._roomEnteredAt = now;
        if (isNewUnique || prevDwellSec >= 1.2 || !prevRoom) {
          this.telemetry.send('room_enter', {
            floor: this.activeFloorId,
            room: roomId,
            spaceType: r ? r.spaceType : 'hallway',
            dept: r ? String(r.dept || '').slice(0, 60) : '',
            prevRoom,
            prevDwellSec,
            uniqueRooms: this._visitedRooms.size,
          });
        }
      }
    }
  }

  _movePlayer(dt) {
    this._sprinting = false;
    if (!this.started || this._isModalOpen()) return false;
    if (this.podFlight.active) {
      return this._updateEvaPodFlight(dt);
    }
    if (this.inspectState.active) {
      // Allow WASD / Arrow keys to gently orbit & tilt around the inspected 3D object!
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.keys.has('KeyQ')) {
        this.inspectState.orbitYaw = Math.max(-1.25, this.inspectState.orbitYaw - dt * 1.45);
      }
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) {
        this.inspectState.orbitYaw = Math.min(1.25, this.inspectState.orbitYaw + dt * 1.45);
      }
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
        this.inspectState.orbitPitch = Math.max(-0.52, this.inspectState.orbitPitch - dt * 1.05);
      }
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
        this.inspectState.orbitPitch = Math.min(0.42, this.inspectState.orbitPitch + dt * 1.05);
      }
      document.getElementById('interact-prompt').classList.add('hidden');
      return false;
    }

    // Smooth non-fatal gravity drop from Floor 3 Room 380 open hoistway into whichever floor (2, 1, or A) Porter West Lift is parked on!
    if (this._shaftDrop?.active) {
      const sd = this._shaftDrop;
      sd.elapsed += dt;
      if (!sd.switchedFloor) {
        const u = Math.min(1, sd.elapsed / sd.phase1Dur);
        this.pos.x = sd.startX + (sd.targetX - sd.startX) * Math.min(1, u * 1.45);
        this.pos.z = sd.startZ + (sd.targetZ - sd.startZ) * Math.min(1, u * 1.45);
        this.pos.y = sd.startY - 0.5 * 15.5 * sd.elapsed * sd.elapsed;
        this.pitch += (-0.42 - this.pitch) * Math.min(1, dt * 8);
        if (sd.elapsed >= sd.phase1Dur) {
          sd.switchedFloor = true;
          this.setFloor(sd.destFloor, sd.destX, sd.destZ, Math.PI, true, 'shaft_drop');
          const yDest = this.building.getFloorY(sd.destFloor, sd.destX);
          this.pos.y = yDest + 3.45;
        }
        return true;
      } else {
        const u2 = Math.min(1, (sd.elapsed - sd.phase1Dur) / 0.30);
        const yDest = this.building.getFloorY(sd.destFloor, this.pos.x);
        const landY = yDest + EYE_HEIGHT;
        const fallPart = (yDest + 3.45) * (1 - u2) + landY * u2;
        const kneeBounce = u2 > 0.45 ? -0.24 * Math.sin(((u2 - 0.45) / 0.55) * Math.PI) : 0;
        this.pos.y = fallPart + kneeBounce;
        this.pitch += (-0.04 - this.pitch) * Math.min(1, dt * 10);
        if (sd.elapsed >= sd.totalDur) {
          this._shaftDrop = null;
          this.pos.y = landY;
          const dropDesc = sd.stories > 1 ? `${sd.stories} stories down the shaft` : 'through the roof escape hatch';
          this.showToast(`Dropped ${dropDesc} into the Porter Hall West Lift cab (Floor ${sd.destFloor})!`);
        }
        return true;
      }
    }

    // Baker Hall downhill swivel chair coasting physics
    if (this._chairRide && this._chairRide.floorId !== this.activeFloorId) {
      this._dismountChair(true);
    }
    if (this._chairRide) {
      const c = this._chairRide;
      if (this.keys.has('KeyQ') || this.keys.has('ArrowLeft')) this.yaw += dt * 1.65;
      if (this.keys.has('ArrowRight')) this.yaw -= dt * 1.65;

      const fwdX = -Math.sin(this.yaw);
      const fwdZ = -Math.cos(this.yaw);
      const rightX = Math.cos(this.yaw);
      const rightZ = -Math.sin(this.yaw);

      // Real downhill floor gradient from BuildingEngine.getSlopeY (east -> west downhill!)
      const slope = this.building.getSlopeY(c.x + 0.5) - this.building.getSlopeY(c.x - 0.5);
      c.vx -= slope * 265.0 * dt;

      // [W] kick-off push along look direction
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
        c.vx += fwdX * 4.4 * dt;
        c.vz += fwdZ * 4.4 * dt;
      }
      // [A/D] lean & steer laterally down the corridor
      if (this.keys.has('KeyA')) {
        c.vx -= rightX * 4.6 * dt;
        c.vz -= rightZ * 4.6 * dt;
      }
      if (this.keys.has('KeyD')) {
        c.vx += rightX * 4.6 * dt;
        c.vz += rightZ * 4.6 * dt;
      }
      if (this.touch && (this.touch.moveX || this.touch.moveY)) {
        c.vx += (fwdX * this.touch.moveY + rightX * this.touch.moveX) * 4.4 * dt;
        c.vz += (fwdZ * this.touch.moveY + rightZ * this.touch.moveX) * 4.4 * dt;
      }

      // [S] drag heels to brake; otherwise low ball-bearing caster resistance (~7.2 m/s hands-free coast!)
      const braking = this.keys.has('KeyS') || this.keys.has('ArrowDown');
      const drag = Math.exp((braking ? -6.2 : -0.20) * dt);
      c.vx *= drag;
      c.vz *= drag;

      const maxSpd = 9.4;
      const spd = Math.hypot(c.vx, c.vz);
      if (spd > maxSpd) {
        c.vx = (c.vx / spd) * maxSpd;
        c.vz = (c.vz / spd) * maxSpd;
      }

      const res = this._stepCircleAgainstColliders(c.x, c.z, c.vx * dt, c.vz * dt, 0.24);
      if (res.blockedX) c.vx = -c.vx * 0.25;
      if (res.blockedZ) c.vz = -c.vz * 0.25;
      if ((res.blockedX || res.blockedZ) && spd > 1.2) {
        this.sound.playClockTick?.();
      }

      const stepDist = Math.hypot(res.x - c.x, res.z - c.z);
      c.x = res.x;
      c.z = res.z;

      const fy = this.building.getFloorY(this.activeFloorId, c.x);
      // Offset chair slightly behind camera eye so the backrest never clips camera.near!
      c.chairGroup.position.set(c.x - fwdX * 0.14, fy, c.z - fwdZ * 0.14);
      c.chairGroup.rotation.y = this.yaw + Math.PI;
      if (c.wheelMeshes) {
        for (const wm of c.wheelMeshes) wm.rotation.x += stepDist * 28;
      }
      if (c.item) {
        c.item.x = c.x;
        c.item.y = fy + 0.65;
        c.item.z = c.z;
      }

      const curSpd = Math.hypot(c.vx, c.vz);
      const vib = Math.sin(performance.now() * 0.032) * Math.min(0.012, curSpd * 0.0022);
      this.pos.set(c.x, fy + 1.18 + vib, c.z);

      // Soft rhythmic caster clicks across terrazzo expansion joints
      if (curSpd > 0.45) {
        this._chairCasterTimer = (this._chairCasterTimer || 0) - dt * curSpd;
        if (this._chairCasterTimer <= 0) {
          this._chairCasterTimer = 1.65;
          this.sound.playClockTick?.();
        }
      }

      // Let corridor doors open ahead of the rolling chair!
      if (this.activeBuilding) {
        const nowMs = performance.now();
        for (const door of this.activeBuilding.doors) {
          const d = Math.hypot(door.x - this.pos.x, door.z - this.pos.z);
          const forceShut = door.forceClosedUntil && nowMs < door.forceClosedUntil;
          const liftAway =
            door.isElevator &&
            door.liftId &&
            this.getLiftFloor(door.liftId) !== this.activeFloorId &&
            !(this.currentRoom && this.currentRoom.spaceType === 'elevator');
          door.targetOpen = (!door.isSealed && !forceShut && !liftAway && d < (door.isElevator ? 2.15 : 2.65)) ? 1 : 0;
          if (door.targetOpen !== 0 || door.openAmount > 0) {
            door.openAmount += (door.targetOpen - door.openAmount) * Math.min(1, dt * 8.5);
            if (door.targetOpen === 0 && door.openAmount < 1e-4) door.openAmount = 0;
            if (door.leftLeaf && door.rightLeaf) {
              const remain = Math.max(0.05, 1 - door.openAmount * 0.93);
              door.leftLeaf.scale.x = remain;
              door.rightLeaf.scale.x = remain;
              door.leftLeaf.position.x = -door.halfW * (1 - remain * 0.5);
              door.rightLeaf.position.x = door.halfW * (1 - remain * 0.5);
            }
          }
        }
      }

      // Preserve #interact-text span (never overwrite promptEl.innerHTML!)
      this.nearestInteract = null;
      const promptEl = document.getElementById('interact-prompt');
      const textEl = document.getElementById('interact-text');
      if (promptEl && textEl && !this._isModalOpen()) {
        textEl.textContent = `Coasting Baker Slope (${curSpd.toFixed(1)} m/s) · [W] Push · [A/D] Steer · [S] Brake · Stand Up`;
        promptEl.classList.remove('hidden');
      }
      return curSpd > 0.15;
    }

    // Optional keyboard turn (Q/E or Left/Right arrow keys!)
    if (this.keys.has('KeyQ') || this.keys.has('ArrowLeft')) this.yaw += dt * 1.9;
    if (this.keys.has('ArrowRight')) this.yaw -= dt * 1.9;

    const forward = this._fwdVec.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = this._rightVec.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    const move = this._moveVec.set(0, 0, 0);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.add(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.sub(forward);
    if (this.keys.has('KeyD')) move.add(right);
    if (this.keys.has('KeyA')) move.sub(right);
    // Analog touch joystick (partial push = slower walk)
    if (this.touch && (this.touch.moveX || this.touch.moveY)) {
      move.addScaledVector(forward, this.touch.moveY);
      move.addScaledVector(right, this.touch.moveX);
    }

    const moveMag = Math.min(1, move.length());
    const isMoving = moveMag > 0.01;
    const isSprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || Boolean(this.touch?.sprint);
    this._sprinting = isSprinting;

    if (isMoving) {
      move.normalize();
      const speed = (isSprinting ? SPRINT_SPEED : WALK_SPEED) * moveMag;
      const totalStepX = move.x * speed * dt;
      const totalStepZ = move.z * speed * dt;
      // Sub-step so single-step displacement never exceeds 0.08m (<= 0.33 * PLAYER_RADIUS),
      // preventing sprint wall-tunneling or corner peeking even at 15-20 FPS (dt = 0.05s -> 0.57m total step)!
      const totalDist = Math.hypot(totalStepX, totalStepZ);
      const subSteps = Math.max(1, Math.min(12, Math.ceil(totalDist / 0.08)));
      const subDx = totalStepX / subSteps;
      const subDz = totalStepZ / subSteps;
      // Keep sealed rooms, latched doors, and closed hoistway doors solid across all movement paths
      const cols = this._getEffectiveColliders();

      let curX = this.pos.x;
      let curZ = this.pos.z;
      if (this._on380CabRoof && this.activeFloorId === '3') {
        for (let step = 0; step < subSteps; step++) {
          const [sx, sz] = this._step380CabRoofOrPod(curX, curZ, subDx, subDz);
          curX = sx;
          curZ = sz;
        }
        // When Porter West Lift is parked on Floor 2, its roof is only 0.68m below the Room 380 sill,
        // allowing you to step back south onto the Floor 3 inspection ledge without clipping the door jambs!
        if (this.getLiftFloor('porter_west') === '2' && curZ > -6.20) {
          this._on380CabRoof = false;
          this._roofFallVel = 0;
          this._roofAirborne = false;
          curZ = -6.14;
        }
      } else {
        for (let step = 0; step < subSteps; step++) {
          let nx = curX + subDx;
          let nz = curZ + subDz;

          // Smooth circle-vs-segment wall sliding collision (4 passes for zero-gap acute corners!)
          for (let pass = 0; pass < 4; pass++) {
            for (let i = 0; i < cols.length; i++) {
              const c = cols[i];
              const minX = Math.min(c.x1, c.x2) - PLAYER_RADIUS;
              const maxX = Math.max(c.x1, c.x2) + PLAYER_RADIUS;
              if (nx < minX || nx > maxX) continue;
              const minZ = Math.min(c.z1, c.z2) - PLAYER_RADIUS;
              const maxZ = Math.max(c.z1, c.z2) + PLAYER_RADIUS;
              if (nz < minZ || nz > maxZ) continue;

              const vx = c.x2 - c.x1;
              const vz = c.z2 - c.z1;
              const l2 = vx * vx + vz * vz;
              if (l2 < 1e-6) continue;
              let t = ((nx - c.x1) * vx + (nz - c.z1) * vz) / l2;
              t = Math.max(0, Math.min(1, t));
              const px = c.x1 + t * vx;
              const pz = c.z1 + t * vz;
              const dx = nx - px;
              const dz = nz - pz;
              const d2 = dx * dx + dz * dz;
              if (d2 < PLAYER_RADIUS * PLAYER_RADIUS && d2 > 1e-8) {
                const d = Math.sqrt(d2);
                const push = PLAYER_RADIUS - d;
                nx += (dx / d) * push;
                nz += (dz / d) * push;
              }
            }
          }

          // Belt-and-suspenders envelope guard: never allow stepping outside room + doorway polygons
          if (this._isInsideStationEnvelope(this.activeFloorId, nx, nz) || !this._isInsideStationEnvelope(this.activeFloorId, curX, curZ)) {
            curX = nx;
            curZ = nz;
          }
        }
      }

      this.pos.x = curX;
      this.pos.z = curZ;
      this.bobPhase += dt * (isSprinting ? 11.5 : 7.5);
    }

    // Stuck / blocked doorway or obstacle detector: sustained movement input (>= 3.5s) with < 0.42m progress
    if (isMoving && moveMag > 0.45) {
      if (!this._stuckAnchorInit) {
        this._stuckAnchorInit = true;
        this._stuckAnchorX = this.pos.x;
        this._stuckAnchorZ = this.pos.z;
        this._stuckElapsed = 0;
      } else {
        const netDisp = Math.hypot(this.pos.x - this._stuckAnchorX, this.pos.z - this._stuckAnchorZ);
        if (netDisp > 0.42) {
          this._stuckAnchorX = this.pos.x;
          this._stuckAnchorZ = this.pos.z;
          this._stuckElapsed = 0;
        } else {
          this._stuckElapsed += dt;
          if (this._stuckElapsed >= 3.5) {
            this._stuckElapsed = 0;
            this._stuckAnchorX = this.pos.x;
            this._stuckAnchorZ = this.pos.z;
            const now = performance.now();
            if (now - this._lastStuckReportAt > 20000) {
              this._lastStuckReportAt = now;
              let nearestDoorM = -1;
              if (this.activeBuilding?.doors?.length) {
                let bestDoor = Infinity;
                for (const d of this.activeBuilding.doors) {
                  const dist = Math.hypot(d.x - this.pos.x, d.z - this.pos.z);
                  if (dist < bestDoor) bestDoor = dist;
                }
                if (Number.isFinite(bestDoor)) nearestDoorM = Math.round(bestDoor * 100) / 100;
              }
              this.telemetry.send('stuck_bump', {
                floor: this.activeFloorId,
                room: this.currentRoom?.id || '',
                spaceType: this.currentRoom?.spaceType || '',
                x: Math.round(this.pos.x * 100) / 100,
                z: Math.round(this.pos.z * 100) / 100,
                yawDeg: Math.round((((this.yaw * 180) / Math.PI) % 360 + 360) % 360),
                nearestDoorM,
              });
            }
          }
        }
      }
    } else {
      this._stuckAnchorInit = false;
      this._stuckElapsed = 0;
      this._fpsWindowStart = performance.now();
      this._fpsFrames = 0;
    }

    // Walkable staircases. A zone only triggers once "armed": after any floor change
    // (lift, stairs, compass), the player must first step OUT of every stair zone.
    // This prevents arriving inside the opposite flight and bouncing straight back.
    if (this.stairCooldown > 0) this.stairCooldown -= dt;
    let stairOffset = 0;
    let insideAnyZone = false;
    if (this.activeProps && this.activeProps.stairZones) {
      for (const sz of this.activeProps.stairZones) {
        const rx = this.pos.x - sz.x;
        const rz = this.pos.z - sz.z;
        const along = rx * sz.dirX + rz * sz.dirZ;
        const perp = Math.abs(-rx * sz.dirZ + rz * sz.dirX);
        if (along >= 0 && along <= sz.length && perp <= sz.width * 0.5) {
          insideAnyZone = true;
          if (!this.stairArmed) break;
          const prog = along / sz.length;
          stairOffset = prog * sz.maxRise;
          if (prog >= (sz.triggerProg || 0.28) && this.stairCooldown <= 0 && !this._changingFloor) {
            this.stairCooldown = 1.2;
            this.stairElevOffset = 0;
            this.stairArmed = false;
            const arriveMsg = `${sz.direction === 'up' ? 'Climbed' : 'Descended'} ladder to ${sz.label}.`;
            this.setFloor(
              sz.targetFloor,
              sz.targetX,
              sz.targetZ,
              null,
              false,
              sz.direction === 'up' ? 'ladder_up' : 'ladder_down',
              arriveMsg
            );
            return isMoving;
          }
          break;
        }
      }
    }
    if (!insideAnyZone && this.stairCooldown <= 0) this.stairArmed = true;
    this.stairElevOffset += (stairOffset - this.stairElevOffset) * Math.min(1, dt * 12);

    // Stepping off the Floor 3 Room 380 inspection sill lands you atop the solid elevator cab roof
    // (never auto-dropping through the escape hatch — press [E] explicitly to drop inside the cab,
    // or walk north into EVA Pod 4 when the Porter West Lift is parked on Floor 1!).
    if (
      this.activeFloorId === '3' &&
      !this._on380CabRoof &&
      !this._changingFloor &&
      !this._shaftDrop?.active &&
      this.pos.x >= -104.88 &&
      this.pos.x <= -102.15 &&
      this.pos.z <= -6.32 &&
      this.pos.z >= -9.20
    ) {
      this._on380CabRoof = true;
      this._roofFallVel = 0;
      this.pos.x = Math.max(-104.32, Math.min(-102.68, this.pos.x));
      this.pos.z = Math.max(-8.86, Math.min(-6.48, this.pos.z));
      const parked = this.getLiftFloor('porter_west');
      const roofEyeY = this.building.getFloorY(parked, -103.51) + 3.72 + EYE_HEIGHT;
      this._roofAirborne = this.pos.y > roofEyeY + 0.35;
      if (!this._roofAirborne) {
        this.sound?.playFootstep?.('metal');
        this.showToast('On top of the Porter West Lift cab — press [E] at the open hatch to drop inside.');
      }
    }

    let fallingInShaft = false;
    if (this._on380CabRoof && this.activeFloorId === '3') {
      const parked = this.getLiftFloor('porter_west');
      const cabRoofEyeY = this.building.getFloorY(parked, -103.51) + 3.72 + EYE_HEIGHT;
      if (this.pos.y > cabRoofEyeY + 0.04) {
        this._roofFallVel = Math.min(20.0, this._roofFallVel + 16.5 * dt);
        this.pos.y -= this._roofFallVel * dt;
        fallingInShaft = true;
        if (this.pos.y <= cabRoofEyeY) {
          this.pos.y = cabRoofEyeY;
          this._roofFallVel = 0;
          if (this._roofAirborne) {
            this._roofAirborne = false;
            this.sound?.playLeverClunk?.();
            if (parked === '1') {
              this.showToast('Landed atop the lift cab at Floor 2 height — EVA Pod 4 airlock ahead, or press [E] at the hatch to drop into the cab.');
            } else {
              this.showToast(`Landed atop the Porter West Lift cab (above Floor ${parked}) — press [E] at the hatch to drop into the cab.`);
            }
          }
        }
      } else {
        this.pos.y += (cabRoofEyeY - this.pos.y) * Math.min(1, dt * 14);
        this._roofFallVel = 0;
        this._roofAirborne = false;
      }
    } else {
      // Smoothly follow Baker-Porter Hall's sloped floor + stair climb!
      const targetY = this.building.getFloorY(this.activeFloorId, this.pos.x) + EYE_HEIGHT + this.stairElevOffset;
      this.pos.y += (targetY - this.pos.y) * Math.min(1, dt * 14);
    }

    // Update pocket-sliding frosted-glass doors (retract cleanly into jambs without sticking past frame!)
    if (this.activeBuilding) {
      const nowMs = performance.now();
      for (const door of this.activeBuilding.doors) {
        const d = Math.hypot(door.x - this.pos.x, door.z - this.pos.z);
        const forceShut = door.forceClosedUntil && nowMs < door.forceClosedUntil;
        const liftAway =
          door.isElevator &&
          door.liftId &&
          this.getLiftFloor(door.liftId) !== this.activeFloorId &&
          !(this.currentRoom && this.currentRoom.spaceType === 'elevator');
        // Automatically summon the lift with a brief wait whenever a visitor walks up to a closed lift door!
        if (liftAway && d < 2.15 && !forceShut && !this._liftSummons.has(door.liftId)) {
          this.callLift(door.liftId, this.activeFloorId, door, false);
        }
        door.targetOpen = (!door.isSealed && !forceShut && !liftAway && d < (door.isElevator ? 2.15 : 2.25)) ? 1 : 0;
        if (door.targetOpen === 1 && !door.slid && door.openAmount < 0.1) {
          door.slid = true;
          this.sound.playDoorSlide();
        } else if (door.targetOpen === 0 && door.openAmount < 0.05) {
          door.slid = false;
        }
        if (door.targetOpen !== 0 || door.openAmount > 0) {
          door.openAmount += (door.targetOpen - door.openAmount) * Math.min(1, dt * 8.5);
          if (door.targetOpen === 0 && door.openAmount < 1e-4) door.openAmount = 0;
          if (door.leftLeaf && door.rightLeaf) {
            const remain = Math.max(0.05, 1 - door.openAmount * 0.93);
            door.leftLeaf.scale.x = remain;
            door.rightLeaf.scale.x = remain;
            door.leftLeaf.position.x = -door.halfW * (1 - remain * 0.5);
            door.rightLeaf.position.x = door.halfW * (1 - remain * 0.5);
          }
        }
      }
    }

    // Check nearest interactive lever, lift, projector, or 219 Orb console (require line-of-sight, never through solid walls!)
    let best = null;
    let bestD = Infinity;
    if (this.activeProps) {
      const cols = this.activeBuilding ? this.activeBuilding.colliders : [];
      const hasLineOfSight = (tx, tz) => {
        const dx = tx - this.pos.x;
        const dz = tz - this.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.30) return true;
        // Trim last 0.24m near target so wall-mounted posters/plaques/levers don't self-occlude on their own wall
        const trimFrac = Math.max(0.15, (dist - 0.24) / dist);
        const bx = this.pos.x + dx * trimFrac;
        const bz = this.pos.z + dz * trimFrac;
        const ax = this.pos.x;
        const az = this.pos.z;
        const minX = Math.min(ax, bx), maxX = Math.max(ax, bx);
        const minZ = Math.min(az, bz), maxZ = Math.max(az, bz);
        const rx = bx - ax, rz = bz - az;
        for (let i = 0; i < cols.length; i++) {
          const c = cols[i];
          if ((this._on380CabRoof || this.pos.z < -9.15) && Math.abs(c.z1 + 9.187) < 0.12 && Math.abs(c.z2 + 9.187) < 0.12) continue;
          if (Math.max(c.x1, c.x2) < minX || Math.min(c.x1, c.x2) > maxX) continue;
          if (Math.max(c.z1, c.z2) < minZ || Math.min(c.z1, c.z2) > maxZ) continue;
          const sx = c.x2 - c.x1, sz = c.z2 - c.z1;
          const denom = rx * sz - rz * sx;
          if (Math.abs(denom) < 1e-8) continue;
          const qx = c.x1 - ax, qz = c.z1 - az;
          const t = (qx * sz - qz * sx) / denom;
          const u = (qx * rz - qz * rx) / denom;
          if (t > 0.02 && t < 0.98 && u >= -0.01 && u <= 1.01) return false;
        }
        return true;
      };

      for (const item of this.activeProps.interactables) {
        if (item.cabOnly && this.currentRoom?.id !== item.cabRoomId) continue;
        if (item.corrOnly && this.currentRoom?.id === item.cabRoomId) continue;
        if (Number.isFinite(item.y) && Math.abs((this.pos.y - 0.50) - item.y) > 2.35) continue;
        const d = Math.hypot(item.x - this.pos.x, item.z - this.pos.z);
        if (d < Math.min(item.radius, 2.75) && d < bestD && hasLineOfSight(item.x, item.z)) {
          bestD = d;
          best = item;
        }
      }
    }
    this.nearestInteract = best;
    const promptEl = document.getElementById('interact-prompt');
    if (best && !this._isModalOpen()) {
      const dynLbl = typeof best.getDynamicLabel === 'function'
        ? best.getDynamicLabel(this)
        : (typeof best.getLabel === 'function' ? best.getLabel(this) : best.label);
      document.getElementById('interact-text').textContent = dynLbl || best.label;
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
    }

    if (isMoving) {
      this._checkMoveOnboarding();
    }
    return isMoving || fallingInShaft;
  }

  _updateSpatialAudio(dt, isMoving) {
    if (!this.started) return;
    // Runs continuously EVERY frame (both during Close-Up Inspection AND while walking unfocused!),
    // so switching a radio's station immediately updates the room/hallway audio and keeps playing as you walk away!
    let orbProx = 0;
    if (this.activeFloorId === '2' && this.world.orb219) {
      const dOrb = Math.hypot(this.pos.x - this.world.orb219.x, this.pos.z - this.world.orb219.z);
      orbProx = Math.max(0, 1 - dOrb / 42.0);
    }
    const signalProx = {
      radio: 0, radio_bach: 0, radio_modern: 0, radio_ambient: 0, radio_ebs: 0,
      lecture: 0, warning: 0, riemann: 0,
      organ: 0, telegraph: 0, harmonica: 0, hydraulic: 0,
    };
    if (this.activeProps && this.activeProps.soundBeacons) {
      for (const b of this.activeProps.soundBeacons) {
        if (b.active === false) continue;
        const d = Math.hypot(this.pos.x - b.x, this.pos.z - b.z);
        if (d < b.radius) {
          const p = Math.pow(1 - d / b.radius, 1.15);
          if (p > (signalProx[b.kind] || 0)) signalProx[b.kind] = p;
        }
      }
    }
    // Faint unintelligible Riemannian signal near the outermost perimeter windows
    if (Math.abs(this.pos.z) > 20) {
      signalProx.riemann = Math.max(signalProx.riemann, Math.min(0.65, (Math.abs(this.pos.z) - 20) / 32));
    }
    const surf = this.currentRoom?.spaceType === 'corridor' ? 'terrazzo' : (this.currentRoom?.spaceType === 'mechanical' ? 'metal' : 'wood');
    this.sound.update(dt, isMoving && !this._chairRide, Boolean(this._sprinting), surf, orbProx, signalProx);
  }

  _drawFloorCanvas(canvas, floorId, showFull = false) {
    const fl = this.world.floors.find((f) => f.id === floorId);
    if (!fl || !fl.rooms) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#090c14';
    ctx.fillRect(0, 0, W, H);

    // Compute bounds
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const r of fl.rooms) {
      for (const [x, z] of r.polygon) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
    const pad = showFull ? 20 : 8;
    const scale = Math.min((W - pad * 2) / Math.max(1, maxX - minX), (H - pad * 2) / Math.max(1, maxZ - minZ));
    const padX = (W - (maxX - minX) * scale) * 0.5;
    const padY = (H - (maxZ - minZ) * scale) * 0.5;

    if (showFull) {
      this._fullMapTransform = { minX, minZ, scale, padX, padY };
    }

    const toPx = (x, z) => [(x - minX) * scale + padX, (z - minZ) * scale + padY];

    // Draw rooms
    for (const r of fl.rooms) {
      ctx.beginPath();
      r.polygon.forEach(([x, z], i) => {
        const [px, py] = toPx(x, z);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      if (r.is219Suite) ctx.fillStyle = 'rgba(225, 175, 55, 0.55)';
      else if (r.spaceType === 'elevator') ctx.fillStyle = 'rgba(93, 255, 158, 0.34)';
      else if (r.spaceType === 'corridor') ctx.fillStyle = 'rgba(135, 118, 92, 0.42)';
      else if (r.spaceType === 'auditorium') ctx.fillStyle = 'rgba(145, 72, 78, 0.45)';
      else if (r.spaceType === 'lab') ctx.fillStyle = 'rgba(72, 112, 148, 0.42)';
      else if (r.spaceType === 'restroom') ctx.fillStyle = 'rgba(76, 132, 128, 0.44)';
      else if (r.spaceType === 'food') ctx.fillStyle = 'rgba(168, 116, 62, 0.48)';
      else ctx.fillStyle = 'rgba(84, 72, 58, 0.36)';
      ctx.fill();

      ctx.strokeStyle = 'rgba(192, 165, 118, 0.35)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Highlight exterior spaceship window walls in luminous sky cyan
      for (const e of r.edges) {
        if (!e.exterior || r.spaceType === 'elevator' || r.spaceType === 'restroom') continue;
        const [x1, y1] = toPx(e.x1, e.z1);
        const [x2, y2] = toPx(e.x2, e.z2);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#62d4ff';
        ctx.lineWidth = showFull ? 1.8 : 1.1;
        ctx.stroke();
      }
    }

    // Draw Stairwell markers
    for (const st of (this.world.stairs || [])) {
      const ld = st.landings.find((l) => l.floor === floorId);
      if (!ld) continue;
      const [sx, sy] = toPx(ld.x, ld.z);
      ctx.fillStyle = '#f2a654';
      const r = showFull ? 5.5 : 3.2;
      ctx.fillRect(sx - r, sy - r, r * 2, r * 2);
    }

    // Draw Lift markers
    for (const lift of (this.world.lifts || [])) {
      const st = lift.stops.find((s) => s.floor === floorId);
      if (!st) continue;
      const [lx, ly] = toPx(st.x, st.z);
      ctx.fillStyle = '#5dff9e';
      ctx.beginPath();
      ctx.arc(lx, ly, showFull ? 5.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Station Highlight Landmark diamond pins (plus gold beacon halo when pinned!)
    let drewPinnedHighlight = false;
    for (const h of STATION_HIGHLIGHTS) {
      if (h.floor !== floorId) continue;
      const [hx, hy] = toPx(h.pinX, h.pinZ);
      const isPinned = this.pinnedHighlight?.id === h.id;
      if (isPinned) drewPinnedHighlight = true;
      const rad = showFull ? (isPinned ? 7.5 : 5.8) : (isPinned ? 4.8 : 3.4);
      if (isPinned) {
        ctx.strokeStyle = 'rgba(255, 224, 114, 0.85)';
        ctx.lineWidth = showFull ? 2.0 : 1.4;
        ctx.beginPath();
        ctx.arc(hx, hy, rad + (showFull ? 4.5 : 2.8), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(Math.PI * 0.25);
      ctx.fillStyle = isPinned ? '#ffe066' : '#38bdf8';
      ctx.fillRect(-rad * 0.72, -rad * 0.72, rad * 1.44, rad * 1.44);
      ctx.strokeStyle = '#09111e';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-rad * 0.72, -rad * 0.72, rad * 1.44, rad * 1.44);
      ctx.restore();
    }

    // Draw active pinned lead marker when its ID is not in STATION_HIGHLIGHTS (e.g. bench follow-leads & room pins)
    if (
      !drewPinnedHighlight &&
      this.pinnedHighlight &&
      this.pinnedHighlight.floor === floorId &&
      Number.isFinite(this.pinnedHighlight.pinX) &&
      Number.isFinite(this.pinnedHighlight.pinZ)
    ) {
      const [pxPin, pyPin] = toPx(this.pinnedHighlight.pinX, this.pinnedHighlight.pinZ);
      const rad = showFull ? 7.5 : 4.8;
      ctx.strokeStyle = 'rgba(255, 224, 114, 0.85)';
      ctx.lineWidth = showFull ? 2.0 : 1.4;
      ctx.beginPath();
      ctx.arc(pxPin, pyPin, rad + (showFull ? 4.5 : 2.8), 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.translate(pxPin, pyPin);
      ctx.rotate(Math.PI * 0.25);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-rad * 0.72, -rad * 0.72, rad * 1.44, rad * 1.44);
      ctx.strokeStyle = '#09111e';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(-rad * 0.72, -rad * 0.72, rad * 1.44, rad * 1.44);
      ctx.restore();
    }

    // Draw 219 Suite Orb beacon on Floor 2
    if (floorId === '2' && this.world.orb219) {
      const [ox, oy] = toPx(this.world.orb219.x, this.world.orb219.z);
      ctx.fillStyle = '#ffe56b';
      ctx.beginPath();
      ctx.arc(ox, oy, showFull ? 8 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#74f0ff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw other ghosts on the same floor as vivid red dots (nearby AOI + full-floor relay beacons)
    if (this.shadows && floorId === this.activeFloorId) {
      const near = this.shadows.getShadowsForMap(floorId, this.activeFloorId);
      for (const s of near) {
        const [sx, sy] = toPx(s.x, s.z);
        ctx.fillStyle = 'rgba(255, 46, 56, 0.32)';
        ctx.beginPath();
        ctx.arc(sx, sy, showFull ? 8.2 : 4.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff333b';
        ctx.beginPath();
        ctx.arc(sx, sy, showFull ? 5.0 : 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 232, 232, 0.9)';
        ctx.lineWidth = showFull ? 1.1 : 0.8;
        ctx.stroke();
      }
    }

    // Draw Player marker & view cone if on this floor
    if (floorId === this.activeFloorId) {
      const [px, py] = toPx(this.pos.x, this.pos.z);
      const dirX = -Math.sin(this.yaw);
      const dirZ = -Math.cos(this.yaw);
      ctx.strokeStyle = 'rgba(255, 224, 130, 0.9)';
      ctx.lineWidth = showFull ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + dirX * (showFull ? 22 : 12), py + dirZ * (showFull ? 22 : 12));
      ctx.stroke();

      ctx.fillStyle = '#ffd859';
      ctx.beginPath();
      ctx.arc(px, py, showFull ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  _drawMinimap() {
    const c = document.getElementById('minimap-canvas');
    if (c) this._drawFloorCanvas(c, this.activeFloorId, false);
  }

  _drawFullMap() {
    const c = document.getElementById('fullmap-canvas');
    if (c) this._drawFloorCanvas(c, this.mapViewFloor, true);
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    const moved = this._movePlayer(dt);
    if (this.props?.updateGlobalEvaPod4) {
      this.props.updateGlobalEvaPod4(t, dt);
    }
    this._updateSpatialAudio(dt, moved);

    // Camera transform with subtle gentle walking head-bob, EVA Pod 4 6-DOF cockpit helm, or Close-Up Inspection!
    // Keep camera.near strictly smaller than PLAYER_RADIUS (0.07m vs 0.24m -> 16:9 frustum corner reach 0.119m < 0.24m)
    // so walking right up to any wall or thin partition at any angle can never clip through to the other side.
    if (!this.inspectState.active && !this.inspectState.closing) {
      const wantNear = (!this.started && this._allFloorsLoadedForHull) ? EXTERIOR_ORBIT_NEAR : INDOOR_CAMERA_NEAR;
      if (Math.abs(this.camera.near - wantNear) > 0.005) {
        this.camera.near = wantNear;
        this.camera.updateProjectionMatrix();
      }
    }

    if (!this.started) {
      if (this._allFloorsLoadedForHull) {
        // Scenic deep-space orbit framing the illuminated Dietrich Beaux-Arts East Pavilion & solar system!
        const exX = 177.5 + Math.cos(t * 0.13) * 3.8;
        const exY = 8.6 + Math.sin(t * 0.17) * 1.25;
        const exZ = 10.6 + Math.sin(t * 0.11) * 5.4;
        this.camera.position.set(exX, exY, exZ);
        this.camera.lookAt(153.5, 5.8, -3.0);
      } else {
        this.camera.position.copy(this.pos);
        this.camera.rotation.y = this.yaw + Math.sin(t * 0.28) * 0.14;
        this.camera.rotation.x = Math.sin(t * 0.22) * 0.04;
        this.camera.rotation.z = 0;
      }
    } else if (this.podFlight.active && this.props?.evaPodRig) {
      const pst = this.props.evaPodState;
      const podGrp = this.props.evaPodRig.podGrp;
      this._podLocalEye.set(0, 0.22, -0.16).applyEuler(podGrp.rotation);
      this.camera.position.set(
        pst.x + this._podLocalEye.x,
        pst.y + this._podLocalEye.y,
        pst.z + this._podLocalEye.z
      );
      this.camera.rotation.set(pst.pitch, pst.yaw, pst.roll);
    } else {
      const bobY = this._chairRide ? 0 : (moved ? Math.sin(this.bobPhase) * 0.042 : Math.sin(t * 1.4) * 0.006);
      const walkX = this.pos.x;
      const walkY = this.pos.y + bobY;
      const walkZ = this.pos.z;
      const st = this.inspectState;

      if (st.active || st.closing) {
        const targetBlend = st.active ? 1.0 : 0.0;
        const rate = st.active ? 10.5 : 13.5;
        st.blend += (targetBlend - st.blend) * Math.min(1, dt * rate);

        const az = st.baseAz + st.orbitYaw;
        const pitch = Math.max(-0.68, Math.min(0.42, st.basePitch + st.orbitPitch));
        const rawDist = st.baseDist * st.zoomMul;
        const wantDist = st.item?.customInspect?.maxDist ? Math.min(st.item.customInspect.maxDist, rawDist) : rawDist;
        const cosP = Math.cos(pitch);
        const maxHoriz = this._maxInspectRayDist(st.fx, st.fz, Math.sin(az), Math.cos(az), wantDist * cosP + 0.12);
        const effDist = Math.min(wantDist, maxHoriz / Math.max(0.35, cosP));
        const rHoriz = cosP * effDist;
        const tgtX = st.fx + Math.sin(az) * rHoriz;
        const tgtY = st.fy - Math.sin(pitch) * effDist;
        const tgtZ = st.fz + Math.cos(az) * rHoriz;

        const b = st.blend;
        const smooth = b * b * (3 - 2 * b);
        let camX = walkX + (tgtX - walkX) * smooth;
        const camY = walkY + (tgtY - walkY) * smooth;
        let camZ = walkZ + (tgtZ - walkZ) * smooth;
        const inspCols = this._getEffectiveColliders();
        const inspRad = 0.16;
        for (let pass = 0; pass < 2; pass++) {
          for (let i = 0; i < inspCols.length; i++) {
            const c = inspCols[i];
            if (camZ < -9.35 && Math.abs(c.z1 + 9.187) < 0.12 && Math.abs(c.z2 + 9.187) < 0.12) continue;
            if (camX < Math.min(c.x1, c.x2) - inspRad || camX > Math.max(c.x1, c.x2) + inspRad) continue;
            if (camZ < Math.min(c.z1, c.z2) - inspRad || camZ > Math.max(c.z1, c.z2) + inspRad) continue;
            const vx = c.x2 - c.x1, vz = c.z2 - c.z1;
            const l2 = vx * vx + vz * vz;
            if (l2 < 1e-6) continue;
            const tCol = Math.max(0, Math.min(1, ((camX - c.x1) * vx + (camZ - c.z1) * vz) / l2));
            const ddx = camX - (c.x1 + tCol * vx), ddz = camZ - (c.z1 + tCol * vz);
            const d2 = ddx * ddx + ddz * ddz;
            if (d2 < inspRad * inspRad && d2 > 1e-8) {
              const d = Math.sqrt(d2);
              camX += (ddx / d) * (inspRad - d);
              camZ += (ddz / d) * (inspRad - d);
            }
          }
        }
        this.camera.position.set(camX, camY, camZ);
        // Shortest-angle yaw interpolation
        let dYaw = ((az - this.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        this.camera.rotation.y = this.yaw + dYaw * smooth;
        this.camera.rotation.x = this.pitch + (pitch - this.pitch) * smooth;

        const wantFov = 68 + (50 - 68) * smooth;
        const wantNear = st.blend > 0.02 ? INSPECT_CAMERA_NEAR : INDOOR_CAMERA_NEAR;
        if (Math.abs(this.camera.fov - wantFov) > 0.05 || this.camera.near !== wantNear) {
          this.camera.fov = wantFov;
          this.camera.near = wantNear;
          this.camera.updateProjectionMatrix();
        }
        this.inspectLight.intensity = 1.45 * smooth;
        this.inspectLight.position.set(
          this.camera.position.x + Math.cos(az) * 0.28,
          this.camera.position.y + 0.24,
          this.camera.position.z - Math.sin(az) * 0.28
        );

        if (st.closing && st.blend < 0.015) {
          st.closing = false;
          st.blend = 0;
          this.inspectLight.intensity = 0;
          this.camera.fov = 68;
          this.camera.near = INDOOR_CAMERA_NEAR;
          this.camera.updateProjectionMatrix();
        }
      } else {
        let wakeDrop = 0;
        if (this._wakeUpProgress < 1.0) {
          this._wakeUpProgress = Math.min(1.0, this._wakeUpProgress + dt / 0.85);
          const u = 1.0 - this._wakeUpProgress;
          wakeDrop = 0.48 * u * u * u;
        }
        this.camera.position.set(walkX, walkY - wakeDrop, walkZ);
        this.camera.rotation.y = this.yaw;
        this.camera.rotation.x = this.pitch;
        this.camera.rotation.z = 0;
      }
    }

    // Move personal brass lantern & floating dust motes with player
    this.playerLantern.position.set(this.pos.x, this.pos.y + 0.35, this.pos.z);
    this.dust.visible = !this.podFlight.active;
    this.dust.position.set(this.pos.x, this.pos.y - 1.5, this.pos.z);
    this.dust.rotation.y = t * 0.03;

    // Update living 3D solar system exterior & decaying shared atmospheric phenomena!
    this.solarSystem.update(t, dt, (!this.started || this.podFlight.active) ? this.camera.position : this.pos);
    this._updateAtmosphere(t, false);
    if (this.inspectState.active && this.inspectState.item?.minigame && t - this._lastMgUiSync > 0.08) {
      this._lastMgUiSync = t;
      this._syncInspectMinigameUI(false);
    }

    // Update animated instruments, lifts, projectors & 219 Suite Orb
    this._animFrameParity = (this._animFrameParity + 1) & 1;
    if (this.podFlight.active && this.props) {
      const pst = this.props.evaPodState;
      this._syncEvaExteriorProps(pst.y, pst.x);
      for (const fid of this._evaVisiblePropFloors) {
        const fp = this.props.builtFloors.get(fid);
        if (fp?.animators) {
          for (let i = 0; i < fp.animators.length; i++) {
            fp.animators[i](t, dt, this.machineryBoost);
          }
        }
      }
    } else if (this.activeProps) {
      const anims = this.activeProps.animators;
      const throttleBg = this._perfTier >= 2 && !this.inspectState.active && !this.inspectState.closing;
      const stepDt = throttleBg ? Math.min(0.1, dt * 2) : dt;
      const parity = this._animFrameParity;
      for (let i = 0; i < anims.length; i++) {
        if (throttleBg && (i & 1) !== parity) continue;
        anims[i](t, stepDt, this.machineryBoost);
      }
    }

    // Distance-cull occluded interior rooms/doors/plaques & update fixed-size nearest PointLight pool
    this._syncIndoorDistanceCulling(false);
    this._syncSpatialLightPool();

    // Client-side 30-minute idle eviction guard for non-CMU visitors (mirrors server enforcement)
    if (this.started && !this.isCMU && (performance.now() - this.lastActivityAt > this.idleLimitMs)) {
      this._returnToMainScreen('Returned to the main screen after 30 minutes of stillness.');
    }

    // Update other visitor shadows (instanced silhouettes + 6 Hz binary position sync!)
    if (this.shadows && this.started) {
      const isSprinting = Boolean(this._sprinting);
      let shadowFloor = this.activeFloorId;
      let sendX = this.pos.x;
      let sendZ = this.pos.z;
      let sendYaw = this.yaw;
      if (this.podFlight.active && this.props?.evaPodState) {
        const pst = this.props.evaPodState;
        shadowFloor = this._nearestFloorForElevation(pst.y, pst.x);
        if (shadowFloor !== this._lastEvaShadowFloor) {
          this._lastEvaShadowFloor = shadowFloor;
          this.shadows.onFloorChanged();
        }
        sendX = pst.x;
        sendZ = pst.z;
        sendYaw = pst.yaw;
      }
      this.shadows.sendState(
        shadowFloor,
        sendX,
        sendZ,
        sendYaw,
        moved,
        isSprinting,
        Boolean(this.currentRoom && this.currentRoom.is219Suite),
        this.hadRecentInput,
        this.podFlight.active
      );
      this.hadRecentInput = false;
      this.shadows.update(t, dt, shadowFloor);
      this._syncProximityChatUI(false);
      if (t - this.lastShadowHudUpdate > 0.8) {
        this.lastShadowHudUpdate = t;
        const shEl = document.getElementById('hud-shadows');
        if (shEl) {
          let txt = this.shadows.getStatusText(this.activeFloorId);
          if (txt === 'Quiet watch' || txt === 'Solo walk') {
            txt = this._formatAsyncPresence(this._lastStatusSnapshot, true);
          }
          const podActive = this.props?.evaPodState?.status === 1;
          if (this.podFlight.active) {
            txt += ' · You: EVA';
          } else if (podActive) {
            const pWho = this.props.evaPodState.pilotName ? ` (${this.props.evaPodState.pilotName})` : '';
            txt += ` · 1 ghost EVA${pWho}`;
          }
          shEl.textContent = `· ${txt}`;
        }
        this._updateBreadcrumbHUD();
      }
    }

    // Update HUD & minimap (plus expanded floor plan if open) when moving, or at 2 Hz for nearby ghosts
    if (moved) {
      this._updateRoomHUD(false);
      this._updateBreadcrumbHUD();
      this._drawMinimap();
      if (!document.getElementById('fullmap-modal')?.classList.contains('hidden')) {
        this._drawFullMap();
      }
      this._lastMinimapDraw = t;
      if (performance.now() - this._lastCookieSaveAt > 2500) {
        this._saveTravelerCookie();
      }
    } else if (this.started && t - this._lastMinimapDraw > 0.5) {
      this._drawMinimap();
      if (!document.getElementById('fullmap-modal')?.classList.contains('hidden')) {
        this._drawFullMap();
      }
      this._lastMinimapDraw = t;
    }

    // Toast countdown
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        document.getElementById('toast').classList.add('hidden');
      }
    }

    if (!this._contextLost && !this._contextHalted) {
      this.renderer.render(this.scene, this.camera);
    }

    // Sustained low-FPS diagnostic & tiered GPU fallback (4s rolling window while active, visible, focused & context healthy)
    if (!this._contextLost && !this._contextHalted && this.started && document.visibilityState === 'visible' && (!document.hasFocus || document.hasFocus())) {
      this._fpsFrames++;
      const now = performance.now();
      const elapsedSec = (now - this._fpsWindowStart) / 1000;
      if (elapsedSec >= 4.0) {
        const avgFps = this._fpsFrames / elapsedSec;
        this._fpsFrames = 0;
        this._fpsWindowStart = now;
        if (avgFps < 22 && this._perfTier === 0) {
          this._setPerfTier(1);
        } else if (avgFps < 19.5 && this._perfTier === 1) {
          this._setPerfTier(2);
        } else if (avgFps < 22 && !this._dprReduced && this.renderer.getPixelRatio() > 1.01) {
          this._dprReduced = true;
          this.renderer.setPixelRatio(this._targetPixelRatio());
          this.renderer.setSize(window.innerWidth, window.innerHeight);
        }
        if (avgFps < 20 && now - this._lastLowFpsAt > 60000) {
          this._lastLowFpsAt = now;
          this.telemetry.send('low_fps', {
            avgFps: Math.round(avgFps * 10) / 10,
            floor: this.activeFloorId,
            room: this.currentRoom?.id || '',
            x: Math.round(this.pos.x * 100) / 100,
            z: Math.round(this.pos.z * 100) / 100,
            touch: this.isTouch,
            tier: this._perfTier,
            pr: Math.round(this.renderer.getPixelRatio() * 100) / 100,
          });
        }
      }
    }
  }
}

new BakerPorterGame();
