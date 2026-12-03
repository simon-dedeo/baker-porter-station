// Touch controls for phones & tablets.
// - Left half of the screen: floating analog joystick (appears under the thumb).
//   Pushing past ~85% of its radius strides (sprint).
// - Right half: drag to look around.
// Multi-touch aware: one thumb walks while the other looks.

export function isTouchDevice() {
  const q = new URLSearchParams(location.search);
  if (q.has('desktop')) return false;
  if (q.has('mobile')) return true;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const fine = window.matchMedia?.('(any-pointer: fine)').matches;
  return Boolean(coarse || (navigator.maxTouchPoints > 0 && !fine));
}

const JOY_RADIUS = 58;
const LOOK_SENS = 0.0052;

export class TouchControls {
  constructor(surface, { onLook, onActivity, isBlocked = null }) {
    this.surface = surface;
    this.onLook = onLook;
    this.onActivity = onActivity;
    this.isBlocked = isBlocked;
    this.enabled = false;

    this.moveX = 0; // strafe, -1..1 (right positive)
    this.moveY = 0; // forward, -1..1 (forward positive)
    this.sprint = false;

    this.joyId = null;
    this.joyOrigin = { x: 0, y: 0 };
    this.lookId = null;
    this.lookLast = { x: 0, y: 0 };

    this.base = document.getElementById('joy-base');
    this.knob = document.getElementById('joy-knob');

    this._onStart = this._onStart.bind(this);
    this._onMove = this._onMove.bind(this);
    this._onEnd = this._onEnd.bind(this);
    surface.addEventListener('touchstart', this._onStart, { passive: false });
    surface.addEventListener('touchmove', this._onMove, { passive: false });
    surface.addEventListener('touchend', this._onEnd, { passive: false });
    surface.addEventListener('touchcancel', this._onEnd, { passive: false });
    window.addEventListener('blur', () => this.reset());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.reset();
    });
  }

  setEnabled(on) {
    this.enabled = on;
    if (!on) this.reset();
  }

  reset() {
    this.joyId = null;
    this.lookId = null;
    this.moveX = 0;
    this.moveY = 0;
    this.sprint = false;
    this.base.classList.add('hidden');
  }

  _onStart(e) {
    if (!this.enabled || (this.isBlocked && this.isBlocked())) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.clientX < window.innerWidth * 0.5 && this.joyId === null) {
        this.joyId = t.identifier;
        // Keep the joystick fully on-screen even if the thumb lands near an edge
        const x = Math.max(JOY_RADIUS + 8, t.clientX);
        const y = Math.min(window.innerHeight - JOY_RADIUS - 8, Math.max(JOY_RADIUS + 8, t.clientY));
        this.joyOrigin = { x, y };
        this.base.style.left = `${x}px`;
        this.base.style.top = `${y}px`;
        this.knob.style.transform = 'translate(-50%, -50%)';
        this.base.classList.remove('hidden');
        this._updateJoy(t.clientX, t.clientY);
      } else if (this.lookId === null) {
        this.lookId = t.identifier;
        this.lookLast = { x: t.clientX, y: t.clientY };
      }
    }
    this.onActivity();
  }

  _onMove(e) {
    if (!this.enabled || (this.isBlocked && this.isBlocked())) return;
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === this.joyId) {
        this._updateJoy(t.clientX, t.clientY);
      } else if (t.identifier === this.lookId) {
        const dx = t.clientX - this.lookLast.x;
        const dy = t.clientY - this.lookLast.y;
        this.lookLast = { x: t.clientX, y: t.clientY };
        this.onLook(dx * LOOK_SENS, dy * LOOK_SENS);
      }
    }
    this.onActivity();
  }

  _onEnd(e) {
    for (const t of e.changedTouches) {
      if (t.identifier === this.joyId) {
        this.joyId = null;
        this.moveX = 0;
        this.moveY = 0;
        this.sprint = false;
        this.base.classList.add('hidden');
      } else if (t.identifier === this.lookId) {
        this.lookId = null;
      }
    }
  }

  _updateJoy(cx, cy) {
    let dx = cx - this.joyOrigin.x;
    let dy = cy - this.joyOrigin.y;
    const d = Math.hypot(dx, dy);
    if (d > JOY_RADIUS) {
      dx = (dx / d) * JOY_RADIUS;
      dy = (dy / d) * JOY_RADIUS;
    }
    this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    const mag = Math.min(1, d / JOY_RADIUS);
    // Small dead zone so a resting thumb doesn't drift
    const live = mag < 0.12 ? 0 : (mag - 0.12) / 0.88;
    const nx = d > 0 ? dx / Math.min(d, JOY_RADIUS) : 0;
    const ny = d > 0 ? dy / Math.min(d, JOY_RADIUS) : 0;
    this.moveX = nx * live;
    this.moveY = -ny * live;
    this.sprint = mag > 0.86;
    this.base.classList.toggle('sprint', this.sprint);
  }
}
