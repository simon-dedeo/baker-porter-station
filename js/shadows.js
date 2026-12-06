// Myst-Like Visitor Shadows + High-Concurrency Binary WebSocket Presence Client
// Renders up to 64 nearby visitors on the current floor as eerie shadowy silhouettes
// using THREE.InstancedMesh (only 4 draw calls total!) with smooth 60 FPS interpolation.

import * as THREE from '../vendor/three.module.min.js';

const FLOOR_IDS = ['C', 'B', 'B.5', 'A', '1', '2', '3', '4'];
const MAX_SHADOWS = 64;
const SEND_INTERVAL_MS = 166; // 6 Hz max when moving
const HEARTBEAT_MS = 2500;    // 0.4 Hz keepalive when standing still

function makeShadowDiscTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  g.addColorStop(0, 'rgba(5, 4, 10, 0.85)');
  g.addColorStop(0.55, 'rgba(8, 7, 16, 0.45)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function makeSessionId() {
  try {
    const arr = new Uint8Array(6);
    crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  } catch (_) {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }
}

function getBasePath() {
  let basePath = location.pathname;
  if (!basePath.endsWith('/')) {
    const idx = basePath.lastIndexOf('/');
    basePath = idx >= 0 ? basePath.slice(0, idx + 1) : '/';
  }
  return basePath;
}

export class UsageTelemetry {
  constructor() {
    this.sessionId = makeSessionId();
    this.shadows = null;
    this._encoder = new TextEncoder();
    this._eventUrl = `${getBasePath()}event`;
  }

  attachShadows(shadows) {
    this.shadows = shadows;
  }

  send(event, fields = {}, { beacon = false } = {}) {
    if (!event) return;
    const payloadObj = { sid: this.sessionId, event, ...fields };
    let json = '';
    try {
      json = JSON.stringify(payloadObj);
    } catch (_) {
      return;
    }

    if (!beacon && this.shadows && this.shadows.sendTelemetryJson(json)) {
      return;
    }

    try {
      if (beacon && navigator.sendBeacon) {
        const blob = new Blob([json], { type: 'application/json' });
        if (navigator.sendBeacon(this._eventUrl, blob)) return;
      }
      fetch(this._eventUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  }
}

export class ShadowVisitorSystem {
  constructor(scene, building, { onIdleBoot = null, onWelcome = null, onChatMessage = null, onCollabMessage = null, onPodState = null, sessionId = '' } = {}) {
    this.scene = scene;
    this.building = building;
    this.onIdleBoot = onIdleBoot;
    this.onWelcome = onWelcome;
    this.onChatMessage = onChatMessage;
    this.onCollabMessage = onCollabMessage;
    this.onPodState = onPodState;
    this.sessionId = sessionId;

    this.ws = null;
    this.connected = false;
    this.shouldStayConnected = false;
    this.isCMU = false;
    this.selfId = 0;
    this.reconnectDelay = 1500;
    this.reconnectTimer = null;
    this.keepaliveTimer = null;
    this._lastPayloadCopy = null;
    this._textEncoder = new TextEncoder();
    this._textDecoder = new TextDecoder('utf-8');

    this.totalOnline = 1;
    this.floorOnline = 1;
    this.byFloor = { C: 0, B: 0, 'B.5': 0, A: 0, '1': 0, '2': 0, '3': 0, '4': 0 };
    this.hasByFloor = false;
    this.globalBeacons = [];

    this.shadows = new Map();
    this.sendBuf = new ArrayBuffer(10);
    this.sendView = new DataView(this.sendBuf);
    this.podSendBuf = new ArrayBuffer(27);
    this.podSendView = new DataView(this.podSendBuf);
    this.lastPodSendTime = 0;
    this.lastSendTime = 0;
    this.lastSentKey = '';

    this.group = new THREE.Group();
    this.group.name = 'VisitorShadows';
    this.scene.add(this.group);

    this._initInstancedMeshes();
  }

  connect() {
    this.shouldStayConnected = true;
    this._connect();
  }

  disconnect() {
    this.shouldStayConnected = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.keepaliveTimer) {
      clearInterval(this.keepaliveTimer);
      this.keepaliveTimer = null;
    }
    if (this.ws) {
      try { this.ws.close(); } catch (_) {}
      this.ws = null;
    }
    this.connected = false;
    this.shadows.clear();
    if (this.cloakMesh) {
      this.cloakMesh.count = 0;
      this.shroudMesh.count = 0;
      this.headMesh.count = 0;
      this.poolMesh.count = 0;
      this.wispMesh.count = 0;
    }
  }

  _initInstancedMeshes() {
    // 1. Tall draped shadow silhouette cloak (deep translucent obsidian-violet)
    const cloakGeo = new THREE.CylinderGeometry(0.15, 0.34, 1.48, 12, 1, false);
    cloakGeo.translate(0, 0.78, 0);
    const cloakMat = new THREE.MeshBasicMaterial({
      color: '#070812',
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.cloakMesh = new THREE.InstancedMesh(cloakGeo, cloakMat, MAX_SHADOWS);
    this.cloakMesh.frustumCulled = false;
    this.cloakMesh.count = 0;
    this.group.add(this.cloakMesh);

    // 2. Outer ghostly smoky shroud (slightly larger translucent indigo mist)
    const shroudGeo = new THREE.CylinderGeometry(0.24, 0.48, 1.72, 10, 1, true);
    shroudGeo.translate(0, 0.88, 0);
    const shroudMat = new THREE.MeshBasicMaterial({
      color: '#1b2038',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.shroudMesh = new THREE.InstancedMesh(shroudGeo, shroudMat, MAX_SHADOWS);
    this.shroudMesh.frustumCulled = false;
    this.shroudMesh.count = 0;
    this.group.add(this.shroudMesh);

    // 3. Shadowed hooded head silhouette
    const headGeo = new THREE.SphereGeometry(0.165, 12, 10);
    const headMat = new THREE.MeshBasicMaterial({
      color: '#05060c',
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    });
    this.headMesh = new THREE.InstancedMesh(headGeo, headMat, MAX_SHADOWS);
    this.headMesh.frustumCulled = false;
    this.headMesh.count = 0;
    this.group.add(this.headMesh);

    // 4. Soft dark floor shadow pool hugging the terrazzo/wood floor
    const poolGeo = new THREE.PlaneGeometry(1.35, 1.35);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({
      map: makeShadowDiscTexture(),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.poolMesh = new THREE.InstancedMesh(poolGeo, poolMat, MAX_SHADOWS);
    this.poolMesh.frustumCulled = false;
    this.poolMesh.count = 0;
    this.group.add(this.poolMesh);

    // 5. Faint Myst-like spectral wisp pinpoint inside each shadow (gives subtle depth in dim corridors!)
    const wispGeo = new THREE.SphereGeometry(0.045, 8, 6);
    const wispMat = new THREE.MeshBasicMaterial({
      color: '#a8d8ff',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.wispMesh = new THREE.InstancedMesh(wispGeo, wispMat, MAX_SHADOWS);
    this.wispMesh.frustumCulled = false;
    this.wispMesh.count = 0;
    this.group.add(this.wispMesh);

    this._dummy = new THREE.Object3D();
  }

  _buildWSUrl() {
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = getBasePath();
    const qs = this.sessionId ? `?sid=${encodeURIComponent(this.sessionId)}` : '';
    return `${proto}//${location.host}${basePath}ws${qs}`;
  }

  _connect() {
    if (this.ws) return;
    try {
      const url = this._buildWSUrl();
      const ws = new WebSocket(url);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      ws.onopen = () => {
        this.connected = true;
        this.reconnectDelay = 1500;
        this.lastSentKey = '';
        if (this.keepaliveTimer) clearInterval(this.keepaliveTimer);
        // Keep WebSocket alive when browser pauses requestAnimationFrame in background tabs
        this.keepaliveTimer = setInterval(() => {
          if (this.connected && this.ws && this.ws.readyState === WebSocket.OPEN && this._lastPayloadCopy) {
            if (performance.now() - this.lastSendTime > 18000) {
              this.lastSendTime = performance.now();
              try { this.ws.send(this._lastPayloadCopy); } catch (_) {}
            }
          }
        }, 15000);
      };

      ws.onmessage = (ev) => {
        if (ev.data instanceof ArrayBuffer) {
          this._handleBinarySnapshot(ev.data);
        }
      };

      ws.onclose = () => {
        this.connected = false;
        this.ws = null;
        if (this.keepaliveTimer) {
          clearInterval(this.keepaliveTimer);
          this.keepaliveTimer = null;
        }
        if (this.shouldStayConnected) this._scheduleReconnect();
      };

      ws.onerror = () => {
        try { ws.close(); } catch (_) {}
      };
    } catch (_) {
      this._scheduleReconnect();
    }
  }

  _scheduleReconnect() {
    if (this.reconnectTimer) return;
    // Jittered exponential backoff prevents thundering-herd reconnects at 1k users!
    const jitter = 0.65 + Math.random() * 0.7;
    const wait = Math.min(20000, this.reconnectDelay * jitter);
    this.reconnectDelay = Math.min(20000, this.reconnectDelay * 1.6);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this._connect();
    }, wait);
  }

  _handleBinarySnapshot(buf) {
    if (buf.byteLength < 2) return;
    const dv = new DataView(buf);
    const op = dv.getUint8(0);
    if (op === 0x04) {
      // Welcome frame: [0x04, isCMU, selfIdLo, selfIdHi]
      this.isCMU = dv.getUint8(1) === 1;
      if (buf.byteLength >= 4) {
        this.selfId = dv.getUint16(2, true);
      }
      if (this.onWelcome) this.onWelcome(this.isCMU, this.selfId);
      return;
    }
    if (op === 0x05) {
      // Incoming proximity chat frame: [0x05, senderId (uint16 LE), utf8 text...]
      if (buf.byteLength < 4) return;
      const senderId = dv.getUint16(1, true);
      const text = this._textDecoder.decode(new Uint8Array(buf, 3)).trim();
      if (!text) return;
      const s = this.shadows.get(senderId);
      if (s) s.spokeUntil = performance.now() + 3500;
      if (this.onChatMessage) this.onChatMessage(senderId, text);
      return;
    }
    if (op === 0x07) {
      // Collaborative station state (Logbook + Classroom Chalkboards): [0x07, utf8 JSON...]
      if (buf.byteLength < 3) return;
      try {
        const jsonText = this._textDecoder.decode(new Uint8Array(buf, 1));
        const msg = JSON.parse(jsonText);
        if (msg && this.onCollabMessage) this.onCollabMessage(msg);
      } catch (_) {}
      return;
    }
    if (op === 0x08) {
      // Authoritative EVA Pod 4 state: [0x08, status, pilotId (u16), flags, x, y, z, yaw, pitch, roll (6x f32 LE), nameLen, utf8...]
      if (buf.byteLength < 30) return;
      const status = dv.getUint8(1);
      const pilotId = dv.getUint16(2, true);
      const flags = dv.getUint8(4);
      const x = dv.getFloat32(5, true);
      const y = dv.getFloat32(9, true);
      const z = dv.getFloat32(13, true);
      const yaw = dv.getFloat32(17, true);
      const pitch = dv.getFloat32(21, true);
      const roll = dv.getFloat32(25, true);
      const nameLen = Math.min(28, dv.getUint8(29));
      let pilotName = '';
      if (nameLen > 0 && 30 + nameLen <= buf.byteLength) {
        pilotName = this._textDecoder.decode(new Uint8Array(buf, 30, nameLen)).trim();
      }
      if (this.onPodState) {
        this.onPodState({ status, pilotId, flags, x, y, z, yaw, pitch, roll, pilotName });
      }
      return;
    }
    if (op === 0x03) {
      // Idle eviction from server (>30m idle on non-CMU IP)
      this.disconnect();
      if (this.onIdleBoot) this.onIdleBoot();
      return;
    }
    if (op !== 0x02 || buf.byteLength < 6) return;

    this.totalOnline = Math.max(1, dv.getUint16(1, true));
    this.floorOnline = Math.max(1, dv.getUint16(3, true));
    const count = dv.getUint8(5);
    const now = performance.now();

    const seen = new Set();
    let off = 6;
    for (let i = 0; i < count && off + 10 <= buf.byteLength; i++) {
      const id = dv.getUint16(off, true);
      const x = dv.getInt16(off + 2, true) / 100.0;
      const z = dv.getInt16(off + 4, true) / 100.0;
      const yaw = (dv.getUint16(off + 6, true) / 65535.0) * Math.PI * 2.0;
      const flags = dv.getUint8(off + 8);
      off += 10;

      seen.add(id);
      let s = this.shadows.get(id);
      if (!s) {
        s = {
          id,
          x, z,
          tx: x, tz: z,
          yaw, tyaw: yaw,
          moving: (flags & 1) !== 0,
          sprinting: (flags & 2) !== 0,
          in219: (flags & 4) !== 0,
          alpha: 0.0,
          lastSeen: now,
          phase: (id * 1.618) % (Math.PI * 2),
        };
        this.shadows.set(id, s);
      } else {
        // Snap if teleported far (e.g. lift), else smooth interpolate
        if (Math.hypot(x - s.x, z - s.z) > 12.0) {
          s.x = x;
          s.z = z;
        }
        s.tx = x;
        s.tz = z;
        s.tyaw = yaw;
        s.moving = (flags & 1) !== 0;
        s.sprinting = (flags & 2) !== 0;
        s.in219 = (flags & 4) !== 0;
        s.lastSeen = now;
      }
    }

    // Optional trailing per-floor counts (FLOOR_IDS.length × uint16) + cross-floor map beacons (bCount × 5)
    const floorBytes = FLOOR_IDS.length * 2;
    if (off + floorBytes <= buf.byteLength) {
      for (let f = 0; f < FLOOR_IDS.length; f++) {
        this.byFloor[FLOOR_IDS[f]] = dv.getUint16(off + f * 2, true);
      }
      this.hasByFloor = true;
      off += floorBytes;
      if (off + 1 <= buf.byteLength) {
        const bCount = dv.getUint8(off);
        off += 1;
        const nextBeacons = [];
        for (let b = 0; b < bCount && off + 5 <= buf.byteLength; b++) {
          const flIdx = dv.getUint8(off);
          const bx = dv.getInt16(off + 1, true) / 100.0;
          const bz = dv.getInt16(off + 3, true) / 100.0;
          off += 5;
          nextBeacons.push({
            floorId: FLOOR_IDS[flIdx] || '1',
            x: bx,
            z: bz,
            alpha: 0.85,
          });
        }
        this.globalBeacons = nextBeacons;
      }
    }

    // Mark shadows no longer in AOI to fade out cleanly
    for (const [id, s] of this.shadows.entries()) {
      if (!seen.has(id) && now - s.lastSeen > 600) {
        s.fadingOut = true;
      } else {
        s.fadingOut = false;
      }
    }
  }

  onFloorChanged() {
    // Clear shadows from previous floor immediately
    this.shadows.clear();
    this.lastSentKey = '';
  }

  sendState(floorId, x, z, yaw, isMoving, isSprinting, in219Suite, activeInput = false, inEvaPod = false) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    const now = performance.now();
    const idx = FLOOR_IDS.indexOf(floorId);
    const flIdx = idx >= 0 ? idx : 4;
    const xCm = Math.max(-32000, Math.min(32000, Math.round(x * 100)));
    const zCm = Math.max(-32000, Math.min(32000, Math.round(z * 100)));
    const normYaw = ((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const yawU16 = Math.round((normYaw / (Math.PI * 2)) * 65535) & 0xFFFF;
    const flags = (isMoving ? 1 : 0) | (isSprinting ? 2 : 0) | (in219Suite ? 4 : 0) | (activeInput ? 8 : 0) | (inEvaPod ? 16 : 0);

    const key = `${flIdx}:${Math.round(xCm / 4)}:${Math.round(zCm / 4)}:${Math.round(yawU16 / 256)}:${flags}`;
    const elapsed = now - this.lastSendTime;
    if (key === this.lastSentKey && elapsed < HEARTBEAT_MS) return;
    if (elapsed < SEND_INTERVAL_MS) return;

    this.lastSendTime = now;
    this.lastSentKey = key;

    this.sendView.setUint8(0, 0x01);
    this.sendView.setUint8(1, flIdx);
    this.sendView.setInt16(2, xCm, true);
    this.sendView.setInt16(4, zCm, true);
    this.sendView.setUint16(6, yawU16, true);
    this.sendView.setUint8(8, flags);
    this.sendView.setUint8(9, 0);
    if (!this._lastPayloadCopy) this._lastPayloadCopy = new ArrayBuffer(10);
    new Uint8Array(this._lastPayloadCopy).set(new Uint8Array(this.sendBuf));
    new DataView(this._lastPayloadCopy).setUint8(8, flags & ~9);

    try {
      this.ws.send(this.sendBuf);
    } catch (_) {}
  }

  update(t, dt, activeFloorId) {
    const dummy = this._dummy;
    let idx = 0;

    for (const [id, s] of this.shadows.entries()) {
      if (s.fadingOut) {
        s.alpha -= dt * 2.2;
        if (s.alpha <= 0.01) {
          this.shadows.delete(id);
          continue;
        }
      } else {
        s.alpha = Math.min(1.0, s.alpha + dt * 2.6);
      }

      // Smooth position & shortest-arc yaw interpolation
      const lerp = Math.min(1, dt * 8.5);
      s.x += (s.tx - s.x) * lerp;
      s.z += (s.tz - s.z) * lerp;
      let dy = s.tyaw - s.yaw;
      while (dy > Math.PI) dy -= Math.PI * 2;
      while (dy < -Math.PI) dy += Math.PI * 2;
      s.yaw += dy * lerp;

      if (idx >= MAX_SHADOWS) continue;

      const floorY = this.building.getFloorY(activeFloorId, s.x);
      const stride = s.moving ? Math.sin(t * (s.sprinting ? 10.5 : 6.8) + s.phase) : Math.sin(t * 1.6 + s.phase) * 0.25;
      const bobY = Math.abs(stride) * (s.moving ? 0.075 : 0.025);
      const sway = stride * (s.moving ? 0.06 : 0.018);
      const sc = s.alpha;

      // 1. Draped shadow cloak
      dummy.position.set(s.x, floorY + bobY, s.z);
      dummy.rotation.set(s.moving ? 0.06 : 0, s.yaw, sway);
      dummy.scale.set(sc, sc * (1.0 + Math.sin(t * 2.1 + s.phase) * 0.02), sc);
      dummy.updateMatrix();
      this.cloakMesh.setMatrixAt(idx, dummy.matrix);

      // 2. Smoky outer shroud (gently drifting)
      dummy.position.set(s.x, floorY + bobY * 0.6, s.z);
      dummy.rotation.set(0, s.yaw + Math.sin(t * 0.9 + s.phase) * 0.35, -sway * 0.7);
      dummy.scale.set(sc * (1 + Math.sin(t * 2.4 + s.phase) * 0.08), sc, sc * (1 + Math.cos(t * 2.1 + s.phase) * 0.08));
      dummy.updateMatrix();
      this.shroudMesh.setMatrixAt(idx, dummy.matrix);

      // 3. Hooded head silhouette
      dummy.position.set(s.x, floorY + 1.62 + bobY, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.set(sc, sc * 1.12, sc);
      dummy.updateMatrix();
      this.headMesh.setMatrixAt(idx, dummy.matrix);

      // 4. Floor shadow pool
      dummy.position.set(s.x, floorY + 0.025, s.z);
      dummy.rotation.set(0, s.phase + t * 0.15, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      this.poolMesh.setMatrixAt(idx, dummy.matrix);

      // 5. Faint spectral wisp at chest height (pulses brightly when speaking or in 219 Suite!)
      const isSpeaking = s.spokeUntil && performance.now() < s.spokeUntil;
      const speakPulse = isSpeaking ? (1.9 + 0.45 * Math.sin(t * 10.0)) : 1.0;
      const wispScale = sc * (s.in219 ? 1.45 : (s.moving ? 1.05 : 0.72)) * speakPulse;
      dummy.position.set(s.x - Math.sin(s.yaw) * 0.14, floorY + 1.24 + bobY, s.z - Math.cos(s.yaw) * 0.14);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(wispScale);
      dummy.updateMatrix();
      this.wispMesh.setMatrixAt(idx, dummy.matrix);

      idx++;
    }

    this.cloakMesh.count = idx;
    this.shroudMesh.count = idx;
    this.headMesh.count = idx;
    this.poolMesh.count = idx;
    this.wispMesh.count = idx;

    if (idx > 0) {
      this.cloakMesh.instanceMatrix.needsUpdate = true;
      this.shroudMesh.instanceMatrix.needsUpdate = true;
      this.headMesh.instanceMatrix.needsUpdate = true;
      this.poolMesh.instanceMatrix.needsUpdate = true;
      this.wispMesh.instanceMatrix.needsUpdate = true;
    }
  }

  sendPodUndock(pilotName = '') {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    const nameBytes = this._textEncoder.encode(String(pilotName || '').trim().slice(0, 28));
    const len = Math.min(28, nameBytes.byteLength);
    const frame = new Uint8Array(2 + len);
    frame[0] = 0x08;
    frame[1] = 1;
    if (len > 0) frame.set(nameBytes.subarray(0, len), 2);
    try {
      this.ws.send(frame.buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendPodPose(flags, x, y, z, yaw, pitch, roll, force = false) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    const now = nowPerfMs();
    if (!force && now - this.lastPodSendTime < 95) return false;
    this.lastPodSendTime = now;
    const dv = this.podSendView;
    dv.setUint8(0, 0x08);
    dv.setUint8(1, 2);
    dv.setUint8(2, flags & 0x07);
    dv.setFloat32(3, x, true);
    dv.setFloat32(7, y, true);
    dv.setFloat32(11, z, true);
    dv.setFloat32(15, yaw, true);
    dv.setFloat32(19, pitch, true);
    dv.setFloat32(23, roll, true);
    try {
      this.ws.send(this.podSendBuf);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendPodDock() {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(new Uint8Array([0x08, 3]).buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendPodReleaseHoming() {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(new Uint8Array([0x08, 4]).buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendCollabMessage(obj) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    let json = '';
    try {
      json = JSON.stringify(obj);
    } catch (_) {
      return false;
    }
    const encoded = this._textEncoder.encode(json);
    if (encoded.byteLength === 0 || encoded.byteLength > 15800) return false;
    const frame = new Uint8Array(1 + encoded.byteLength);
    frame[0] = 0x07;
    frame.set(encoded, 1);
    try {
      this.ws.send(frame.buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendTelemetryJson(json) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    const encoded = this._textEncoder.encode(json);
    if (encoded.byteLength === 0 || encoded.byteLength > 960) return false;
    const frame = new Uint8Array(1 + encoded.byteLength);
    frame[0] = 0x06;
    frame.set(encoded, 1);
    try {
      this.ws.send(frame.buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  sendChat(targetId, text) {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    const trimmed = String(text || '').trim();
    if (!trimmed || !targetId) return false;
    // Encode valid UTF-8 up to 240 bytes without splitting multi-byte code points
    let encoded = this._textEncoder.encode(trimmed);
    if (encoded.byteLength > 240) {
      const sliced = Array.from(trimmed);
      while (sliced.length > 0) {
        sliced.pop();
        encoded = this._textEncoder.encode(sliced.join(''));
        if (encoded.byteLength <= 240) break;
      }
    }
    if (encoded.byteLength === 0) return false;
    const frame = new Uint8Array(3 + encoded.byteLength);
    frame[0] = 0x05;
    frame[1] = targetId & 0xff;
    frame[2] = (targetId >> 8) & 0xff;
    frame.set(encoded, 3);
    try {
      this.ws.send(frame.buffer);
      return true;
    } catch (_) {
      return false;
    }
  }

  getClosestShadows(px, pz, maxDist = 8.5) {
    const out = [];
    for (const s of this.shadows.values()) {
      if (s.fadingOut || s.alpha < 0.08) continue;
      const dist = Math.hypot(s.x - px, s.z - pz);
      if (dist <= maxDist) {
        out.push({ id: s.id, dist, x: s.x, z: s.z, in219: s.in219 });
      }
    }
    out.sort((a, b) => a.dist - b.dist);
    return out;
  }

  getShadowDistance(id, px, pz) {
    const s = this.shadows.get(id);
    if (!s || s.fadingOut || s.alpha < 0.05) return Infinity;
    return Math.hypot(s.x - px, s.z - pz);
  }

  getNearbyForMap() {
    const out = [];
    for (const s of this.shadows.values()) {
      if (s.alpha > 0.1) out.push(s);
    }
    return out;
  }

  getShadowsForMap(floorId, activeFloorId) {
    if (floorId !== activeFloorId) return [];
    const out = [];
    for (const s of this.shadows.values()) {
      if (!s.fadingOut) out.push(s);
    }
    for (const b of this.globalBeacons) {
      if (b.floorId === floorId) out.push(b);
    }
    return out;
  }

  getOtherFloorCounts(selfFloorId) {
    const counts = {};
    for (const fid of FLOOR_IDS) {
      const raw = this.hasByFloor ? (this.byFloor[fid] || 0) : (fid === selfFloorId ? this.floorOnline : 0);
      counts[fid] = fid === selfFloorId ? Math.max(0, raw - 1) : Math.max(0, raw);
    }
    return counts;
  }

  getStatusText(floorId) {
    if (!this.connected) return 'Solo walk';
    const otherTotal = Math.max(0, this.totalOnline - 1);
    if (otherTotal === 0) return 'Quiet watch';
    const noun = otherTotal === 1 ? 'ghost' : 'ghosts';

    if (!this.hasByFloor) {
      const otherFloor = Math.max(0, this.floorOnline - 1);
      return `${otherTotal} other ${noun} aboard · ${otherFloor} on Floor ${floorId}`;
    }

    const counts = this.getOtherFloorCounts(floorId);
    const activeEntries = [];
    // Put current floor first if another ghost is here, then remaining floors top-to-bottom
    const order = [floorId, ...['4', '3', '2', '1', 'A', 'B.5', 'B', 'C'].filter((f) => f !== floorId)];
    for (const fid of order) {
      const c = counts[fid] || 0;
      if (c > 0) activeEntries.push([fid, c]);
    }
    if (activeEntries.length === 0) {
      return `${otherTotal} other ${noun} aboard`;
    }
    if (otherTotal === 1 && activeEntries.length === 1) {
      const [fid] = activeEntries[0];
      return fid === floorId
        ? `1 other ghost aboard · here on Floor ${fid}`
        : `1 other ghost aboard · on Floor ${fid}`;
    }
    const breakdown = activeEntries
      .map(([fid, c]) => (fid === floorId ? `Floor ${fid}: ${c} here` : `Floor ${fid}: ${c}`))
      .join(', ');
    return `${otherTotal} other ${noun} aboard (${breakdown})`;
  }
}

const COLLAB_STORAGE_KEY = 'bp_station_collab_v1';
const MAX_LOCAL_OPS_PER_BOARD = 120;

function defaultSeedLogbook() {
  return [
    {
      id: 1,
      author: "M. Vance · Wardens' Watch",
      text: "Left this ledger tucked inside the fallen critical-line coil before boarding Pod 4 for the Miami Gaiasphere. If anyone walks these halls after the tug settles Baker-Porter into belt orbit — sign your name so the old bricks know they are not empty.",
      ts: 'Departure Day +0',
    },
    {
      id: 2,
      author: 'K. Subramanian (255A)',
      text: 'Checked the chalk ledges across Floors A, 1, 2, and 3 before lockup. Plenty of white Hagoromo and colored sticks left in every classroom. Feel free to add to the boards — or fix my contour integral in 154A if you spot the dropped minus sign.',
      ts: 'Belt Orbit · Year 1',
    },
  ];
}

function nowPerfMs() {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now();
}

function formatUTCStamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export class StationCollabStore {
  constructor() {
    this.shadows = null;
    this.logbook = defaultSeedLogbook();
    this.boards = new Map();
    this.effects = new Map();
    this._logListeners = new Set();
    this._boardListeners = new Set();
    this._effectListeners = new Set();
    this._liftListeners = new Set();
    this._pendingLogs = [];
    this._pendingChalk = [];
    this._selfChalkEchoCredits = new Map();
    this._saveTimer = null;
    this._loadLocalCache();
  }

  _loadLocalCache() {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(COLLAB_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.logbook) && parsed.logbook.length > 0) {
        this.logbook = parsed.logbook;
      }
      if (parsed && parsed.boards && typeof parsed.boards === 'object') {
        for (const [bid, ops] of Object.entries(parsed.boards)) {
          if (Array.isArray(ops) && ops.length > 0) {
            this.boards.set(bid, ops.slice(-MAX_LOCAL_OPS_PER_BOARD));
          }
        }
      }
    } catch (_) {}
  }

  _scheduleSaveLocalCache() {
    if (typeof localStorage === 'undefined') return;
    if (this._saveTimer) return;
    this._saveTimer = setTimeout(() => {
      this._saveTimer = null;
      try {
        const boardsObj = {};
        for (const [bid, ops] of this.boards.entries()) {
          if (ops && ops.length > 0) boardsObj[bid] = ops;
        }
        localStorage.setItem(COLLAB_STORAGE_KEY, JSON.stringify({
          logbook: this.logbook.filter((e) => !e._optimistic).slice(-300),
          boards: boardsObj,
        }));
      } catch (_) {}
    }, 350);
  }

  attachShadows(shadows) {
    this.shadows = shadows;
    if (!shadows) return;
    shadows.onCollabMessage = (msg) => this._handleServerMessage(msg);
  }

  onLogbookChange(fn) {
    this._logListeners.add(fn);
    return () => this._logListeners.delete(fn);
  }

  onBoardChange(fn) {
    this._boardListeners.add(fn);
    return () => this._boardListeners.delete(fn);
  }

  onEffectChange(fn) {
    this._effectListeners.add(fn);
    return () => this._effectListeners.delete(fn);
  }

  onLiftSync(fn) {
    this._liftListeners.add(fn);
    return () => this._liftListeners.delete(fn);
  }

  _emitLiftSync(lifts, fromSelf = false) {
    for (const fn of this._liftListeners) {
      try { fn(lifts, fromSelf); } catch (_) {}
    }
  }

  setSharedLiftFloor(liftId, floorId) {
    if (!liftId || !floorId) return false;
    if (this.shadows && this.shadows.connected) {
      return this.shadows.sendCollabMessage({ t: 'lift_move', id: liftId, floor: floorId });
    }
    return false;
  }

  _emitEffect(fx, fromSelf = false) {
    for (const fn of this._effectListeners) {
      try { fn(fx, fromSelf); } catch (_) {}
    }
  }

  _emitLogbook(newEntry = null) {
    for (const fn of this._logListeners) {
      try { fn(this.logbook, newEntry); } catch (_) {}
    }
  }

  _emitBoard(boardId, newOp = null) {
    const ops = this.boards.get(boardId) || [];
    for (const fn of this._boardListeners) {
      try { fn(boardId, ops, newOp); } catch (_) {}
    }
  }

  getBoardOps(boardId) {
    return this.boards.get(boardId) || [];
  }

  getActiveBoardCount() {
    let count = 0;
    for (const ops of this.boards.values()) {
      if (Array.isArray(ops) && ops.length > 0) count++;
    }
    return count;
  }

  _handleServerMessage(msg) {
    if (!msg || typeof msg.t !== 'string') return;
    if (msg.t === 'sync_init') {
      if (Array.isArray(msg.logbook) && msg.logbook.length > 0) {
        this.logbook = msg.logbook;
      }
      const prevBoards = new Set(this.boards.keys());
      this.boards.clear();
      this._selfChalkEchoCredits.clear();
      if (msg.boards && typeof msg.boards === 'object') {
        for (const [bid, ops] of Object.entries(msg.boards)) {
          if (Array.isArray(ops) && ops.length > 0) {
            this.boards.set(bid, ops.slice(-MAX_LOCAL_OPS_PER_BOARD));
            prevBoards.add(bid);
          }
        }
      }
      this._scheduleSaveLocalCache();
      this._emitLogbook(null);
      for (const bid of prevBoards) {
        this._emitBoard(bid, null);
      }

      // Replay any items authored while briefly offline
      if (this.shadows && this.shadows.connected) {
        while (this._pendingLogs.length > 0) {
          const item = this._pendingLogs.shift();
          this.shadows.sendCollabMessage({ t: 'log_add', author: item.author, text: item.text });
        }
        while (this._pendingChalk.length > 0) {
          const item = this._pendingChalk.shift();
          this._creditSelfEcho(item.board);
          const arr = (this.boards.get(item.board) || []).slice();
          arr.push(item.op);
          if (arr.length > MAX_LOCAL_OPS_PER_BOARD) arr.splice(0, arr.length - MAX_LOCAL_OPS_PER_BOARD);
          this.boards.set(item.board, arr);
          this._emitBoard(item.board, item.op);
          this.shadows.sendCollabMessage({ t: 'chalk_add', board: item.board, op: item.op });
        }
      }
      return;
    }

    if (msg.t === 'log_entry' && msg.entry) {
      const entry = msg.entry;
      // Remove matching optimistic placeholder if authored by this client
      if (this.shadows && msg.from && msg.from === this.shadows.selfId) {
        const optIdx = this.logbook.findIndex((e) => e._optimistic);
        if (optIdx >= 0) this.logbook.splice(optIdx, 1);
      }
      if (!this.logbook.some((e) => !e._optimistic && e.id === entry.id)) {
        this.logbook.push(entry);
      }
      this._scheduleSaveLocalCache();
      this._emitLogbook(entry);
      return;
    }

    if (msg.t === 'chalk_op' && msg.board && msg.op) {
      const bid = msg.board;
      if (this.shadows && msg.from && msg.from === this.shadows.selfId) {
        const cred = this._selfChalkEchoCredits.get(bid) || 0;
        if (cred > 0) {
          if (cred <= 1) this._selfChalkEchoCredits.delete(bid);
          else this._selfChalkEchoCredits.set(bid, cred - 1);
          return;
        }
      }
      const arr = (this.boards.get(bid) || []).slice();
      arr.push(msg.op);
      if (arr.length > MAX_LOCAL_OPS_PER_BOARD) {
        arr.splice(0, arr.length - MAX_LOCAL_OPS_PER_BOARD);
      }
      this.boards.set(bid, arr);
      this._scheduleSaveLocalCache();
      this._emitBoard(bid, msg.op);
      return;
    }

    if (msg.t === 'fx_sync' && Array.isArray(msg.effects)) {
      const now = nowPerfMs();
      for (const fx of msg.effects) {
        if (!fx || !fx.id) continue;
        const durMs = Math.max(1000, Number(fx.durMs) || 360000);
        const remMs = Math.max(0, Math.min(durMs, Number(fx.remainMs) || 0));
        if (remMs <= 250) continue;
        this.effects.set(fx.id, {
          id: fx.id,
          preset: fx.preset || '',
          level: Math.max(0.05, Math.min(1, Number(fx.level) || 1)),
          durMs,
          endsAtPerfMs: now + remMs,
          mode: Number(fx.mode) || 0,
          floor: fx.floor || '',
          room: fx.room || '',
          label: fx.label || '',
          toast: '',
          by: fx.by || '',
        });
      }
      this._emitEffect(null, false);
      return;
    }

    if (msg.t === 'fx_update' && msg.fx && msg.fx.id) {
      const fx = msg.fx;
      const now = nowPerfMs();
      const durMs = Math.max(1000, Number(fx.durMs) || 360000);
      const remMs = Math.max(0, Math.min(durMs, Number(fx.remainMs ?? durMs)));
      const fromSelf = Boolean(this.shadows && msg.from && msg.from === this.shadows.selfId);
      const entry = {
        id: fx.id,
        preset: fx.preset || '',
        level: Math.max(0.05, Math.min(1, Number(fx.level) || 1)),
        durMs,
        endsAtPerfMs: now + remMs,
        mode: Number(fx.mode) || 0,
        floor: fx.floor || '',
        room: fx.room || '',
        label: fx.label || '',
        toast: fx.toast || '',
        by: fx.by || '',
      };
      this.effects.set(fx.id, entry);
      this._emitEffect(entry, fromSelf);
      return;
    }

    if (msg.t === 'lift_sync' && msg.lifts && typeof msg.lifts === 'object') {
      const fromSelf = Boolean(this.shadows && msg.from && msg.from === this.shadows.selfId);
      this._emitLiftSync(msg.lifts, fromSelf);
    }
  }

  _creditSelfEcho(boardId) {
    const prev = this._selfChalkEchoCredits.get(boardId) || 0;
    this._selfChalkEchoCredits.set(boardId, prev + 1);
  }

  addLogEntry(authorRaw, textRaw) {
    const text = String(textRaw || '').replace(/\r\n/g, '\n').trim().slice(0, 400);
    if (!text) return false;
    const author = String(authorRaw || '').trim().slice(0, 36) || 'Anonymous Traveler';

    const sent = this.shadows ? this.shadows.sendCollabMessage({ t: 'log_add', author, text }) : false;
    const localEntry = {
      id: sent ? -Date.now() : (this.logbook.reduce((m, e) => Math.max(m, e.id || 0), 2) + 1),
      author,
      text,
      ts: formatUTCStamp(),
      _optimistic: sent,
    };
    this.logbook.push(localEntry);
    if (!sent) {
      if (this._pendingLogs.length < 12) this._pendingLogs.push({ author, text });
      this._scheduleSaveLocalCache();
    }
    this._emitLogbook(localEntry);
    return true;
  }

  addChalkOp(boardId, op) {
    if (!boardId || !op) return false;
    const arr = (this.boards.get(boardId) || []).slice();
    arr.push(op);
    if (arr.length > MAX_LOCAL_OPS_PER_BOARD) {
      arr.splice(0, arr.length - MAX_LOCAL_OPS_PER_BOARD);
    }
    this.boards.set(boardId, arr);
    this._scheduleSaveLocalCache();
    this._emitBoard(boardId, op);

    if (this.shadows && this.shadows.connected) {
      this._creditSelfEcho(boardId);
      if (!this.shadows.sendCollabMessage({ t: 'chalk_add', board: boardId, op })) {
        const prev = this._selfChalkEchoCredits.get(boardId) || 0;
        if (prev <= 1) this._selfChalkEchoCredits.delete(boardId);
        else this._selfChalkEchoCredits.set(boardId, prev - 1);
      }
    } else if (this._pendingChalk.length < 80) {
      this._pendingChalk.push({ board: boardId, op });
    }
    return true;
  }

  triggerWorldEffect(id, {
    preset = '',
    level = 1.0,
    durSec = 360,
    mode = 0,
    floor = '',
    room = '',
    label = '',
    toast = '',
    by = '',
  } = {}) {
    if (!id) return false;
    const clampedDur = Math.max(15, Math.min(1200, Number(durSec) || 360));
    const clampedLevel = Math.max(0.05, Math.min(1.0, Number(level) || 1.0));
    const durMs = Math.round(clampedDur * 1000);
    const now = nowPerfMs();
    const localEntry = {
      id,
      preset: String(preset || '').slice(0, 32),
      level: clampedLevel,
      durMs,
      endsAtPerfMs: now + durMs,
      mode: Number(mode) || 0,
      floor: String(floor || '').slice(0, 8),
      room: String(room || '').slice(0, 16),
      label: String(label || '').slice(0, 120),
      toast: String(toast || '').slice(0, 160),
      by: String(by || '').slice(0, 28),
    };
    this.effects.set(id, localEntry);
    this._emitEffect(localEntry, true);

    if (this.shadows && this.shadows.connected) {
      this.shadows.sendCollabMessage({
        t: 'fx_set',
        id,
        preset: localEntry.preset,
        level: clampedLevel,
        durSec: clampedDur,
        mode: localEntry.mode,
        floor: localEntry.floor,
        room: localEntry.room,
        label: localEntry.label,
        toast: localEntry.toast,
        by: localEntry.by,
      });
    }
    return true;
  }

  getWorldEffect(id) {
    const fx = this.effects.get(id);
    if (!fx) return { active: false, strength: 0, rawFraction: 0, remainSec: 0, mode: 0 };
    const remMs = fx.endsAtPerfMs - nowPerfMs();
    if (remMs <= 0) {
      this.effects.delete(id);
      return { active: false, strength: 0, rawFraction: 0, remainSec: 0, mode: 0 };
    }
    const rawFraction = Math.max(0, Math.min(1, remMs / fx.durMs));
    const strength = fx.level * Math.pow(rawFraction, 0.85);
    return {
      active: true,
      id: fx.id,
      preset: fx.preset,
      strength,
      rawFraction,
      remainSec: Math.ceil(remMs / 1000),
      mode: fx.mode,
      floor: fx.floor,
      room: fx.room,
      label: fx.label,
      by: fx.by,
    };
  }

  getActiveWorldEffects() {
    const now = nowPerfMs();
    const out = [];
    for (const [id, fx] of this.effects.entries()) {
      const remMs = fx.endsAtPerfMs - now;
      if (remMs <= 0) {
        this.effects.delete(id);
        continue;
      }
      const rawFraction = Math.max(0, Math.min(1, remMs / fx.durMs));
      out.push({
        id,
        preset: fx.preset,
        strength: fx.level * Math.pow(rawFraction, 0.85),
        rawFraction,
        remainSec: Math.ceil(remMs / 1000),
        mode: fx.mode,
        floor: fx.floor,
        room: fx.room,
        label: fx.label,
        by: fx.by,
      });
    }
    return out;
  }
}
