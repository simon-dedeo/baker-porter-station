# Baker–Porter Station

*Carnegie Mellon Federation · Ten Thousand Years AD*

An in-browser, *Myst*-like walking simulator set inside Carnegie Mellon University's
**Baker Hall and Porter Hall**. It's rebuilt in 3D from the university's CAD floor plans
and reimagined as an abandoned starship drifting through the solar system.

> As Earth became increasingly uninhabitable, citizens of the **Pittsburgh Miracle** launched a
> mission into deep space, in a desperate attempt to escape the **Riemannians**: hyperadvanced
> aliens bombarding Earth's cities with unintelligible signals. When the various Colleges of
> **Carnegie Mellon University** connected their habitats together, however, the Alchemists,
> Alienists, and Theosophists of **Dietrich College** lost control of their building, and were
> forced to abandon ship.
>
> All were evacuated to the **Miami Gaiasphere**.
>
> All except you, because you were napping in the grad lounge.

You wake at the Baker Hall ground-floor entrance. Explore the halls on foot.

## Features

- **Eight levels (C, B, B.5, A, 1, 2, 3, 4) and nearly 1,000 rooms**, taken from the CAD
  plans — including Mezzanine Level B.5 and Sub-Basement Level C (with the Hamerschlag steam
  tunnel). Each room carries its real number, space type, and department. The famous
  Baker→Porter slope is built in.
- **Windows on the stars.** Every exterior wall has brass-mullioned windows that look out
  on a live solar system: the Sun, Saturn and its rings, Jupiter and its moons, Mars,
  Neptune, and a drifting asteroid belt.
- **Suite 219.** A vaulted rotunda on Floor 2 holds a massive glowing orb inside rotating
  armillary rings.
- **Room objects by department.** Instruments are themed on each department. They include
  Foucault pendulums, Galton boards, orreries, printing presses, alembics, Hooke
  microscopes, switchboards, and pipe organs. Rooms also hold magic-lantern projectors that
  show pre-20th-century public-domain texts.
- **Environmental storytelling.** The halls are littered with things left behind in the
  evacuation: steamer trunks, luggage, and crates. Field journals carry the story. Student-club
  notices hang on the corkboards, among them CMU KGB, the Go Club, WRCT, and the
  **CMU Lean Club**. A toppled sculpture of **ζ(½ + it)** lies near the entrance (with a
  shared **Station Visitor Logbook** tucked into its brass coils), and flyers for *Making
  Math* are scattered across the floor.
- **Shared logbook & classroom chalkboards.** Every classroom and lecture auditorium across
  Floors A, 1, 2, and 3 mounts a writable slate chalkboard synced live across visitors and
  persisted on the relay server, alongside the visitor logbook tucked into the ζ(½ + it)
  sculpture on Floor 1.
- **A small puzzle.** Four harmonic tuning-fork relays sit across the station. Strike all
  four to bring Suite 219 into resonance.
- **Spatial sound.** All audio is synthesized with the Web Audio API: shortwave radio,
  taped lectures, warning chimes, Riemannian prime-ratio pulses, telegraphs, and more.
- **Other visitors appear as shadows — and you can speak to them nearby.** A small Go
  WebSocket relay shares positions in a binary format (load-tested at 1,000 simultaneous
  visitors) and relays direct messages between visitors standing within speaking distance
  on the same floor.
- **Getting around.** Doors slide open as you approach. You can walk up and down the
  stairs, which open through real holes in the floors and ceilings. Lifts, a minimap, and
  a full floor-plan view are also available.

## Running locally

The client is plain static files. It has no build step and no dependencies; Three.js is
vendored in `vendor/`.

```sh
python3 -m http.server 8123
# open http://localhost:8123/
```

Without the relay, the game runs in solo mode.

### Controls

The game works on phones and tablets as well as desktops. Touch controls switch on
automatically. Add `?mobile` or `?desktop` to the URL to force one mode.

| Touch | Action |
| --- | --- |
| Left thumb (anywhere on the left half) | Floating joystick: walk; push to the edge to stride |
| Right thumb | Drag to look |
| Tap the glowing prompt | Interact / message nearby ghost |
| On-screen buttons | Map, floors, Suite 219, sound |

On touch devices the renderer uses a lighter budget: no antialiasing, a pixel ratio
capped at 1.5, and fewer point lights.

| Key | Action |
| --- | --- |
| WASD / arrows | Walk |
| Mouse | Look (click to lock the pointer, or drag) |
| Shift | Walk faster |
| E / Space | Interact |
| C | Open chat with nearby ghost (within 8.5 m) |
| M | Full floor plan |
| F | Lift / floor selector |

## Shadow relay (optional multiplayer presence)

`server/` holds a Go WebSocket relay that uses only the standard library.

```sh
cd server
go build -o shadow-relay .
BP_LISTEN=127.0.0.1:8772 BP_MAX_CONNS=1000 ./shadow-relay
```

Put it behind a reverse proxy at the same path prefix as the static files. The client
connects to `<page path>/ws` and polls `<page path>/status`. The relay provides:

- `/ws`: binary position updates, sent at about 6 Hz, with a spatial-hash area of interest
  (nearest 48 visitors on the same floor)
- `/status`: online count, capacity, and whether the visitor's IP is on CMU's network
- `/healthz`: telemetry

The relay enforces a visitor cap; when it is reached, the title screen says
*"Station Full, Please Wait."* Visitors who have been idle for 30 minutes are returned to
the title screen. Visitors on CMU networks are exempt.

To load-test it:

```sh
go run ./cmd/loadtest -n 1000 -dur 8s
```

For production, serve the static files precompressed (`gzip -9` and `zstd -19`) with
long-lived caching on `vendor/`, `data/`, and `assets/`. Cache-busting is done with
`?v=N` query strings, so bump them when you change files.

## Floor-plan data

`data/meta.json` and `data/floor_*.json` hold room polygons, openings, stairs, and lifts.
They were extracted from CMU's ESIM floor-plan PDFs by `extract_floorplans.py`, which uses
pdfplumber and shapely. **The source PDFs are not included in this repository.** To
regenerate the data from your own copies:

```sh
pip install pdfplumber shapely numpy pillow
BP_PDF_DIR=/path/to/pdfs python3 extract_floorplans.py
```

Horizontal dimensions are scaled by 1.42× to make first-person navigation comfortable.

## Code map

| File | Purpose |
| --- | --- |
| `js/main.js` | Game loop, first-person controller, floor loading, stairs, HUD, maps, modals |
| `js/building.js` | Walls, floors, ceilings, windows, doorways, sliding doors, colliders |
| `js/steampunk.js` | Room objects, corridor debris, staircases, lifts, the Suite 219 orb, zeta sculpture |
| `js/setpieces.js` | Detailed set pieces, field journals, rugs, chalkboards |
| `js/media.js` | Poster, sign, and projector textures; archival texts |
| `js/textures.js` | Procedural and photographic material textures |
| `js/zeta.js` | ζ(½ + it) via the Borwein-accelerated η series (accurate to about 1e-10) |
| `js/audio.js` | Spatial Web Audio soundscape |
| `js/solarSystem.js` | The view outside the windows |
| `js/shadows.js` | Visitor shadows and the WebSocket client |
| `js/touch.js` | Touch joystick and look controls for phones and tablets |
| `server/` | Go presence relay and load tester |

## Credits

- Building geometry is derived from Carnegie Mellon University's floor plans. This is an
  unofficial fan project and is not affiliated with or endorsed by CMU.
- Archival plates (Kepler, Hooke, Kircher, Diderot, Cellarius, Fludd, Galileo, Vesalius)
  are public-domain scans from Wikimedia Commons.
- The illustrated journal art and some material textures were generated with an
  image model.
- [Three.js](https://threejs.org) is used under the MIT License.
- Club names and course details on in-game posters are used affectionately, as part of
  the fiction.
