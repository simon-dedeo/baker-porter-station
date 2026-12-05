// Living 3D Solar System Vista visible through every exterior window of Baker-Porter Hall!
// Features: twinkling starfield, nebula band, blazing Sun with corona, Saturn with tilted rings,
// Jupiter with Great Red Spot & moons, Mars, Neptune, drifting asteroid belt, and brass starship spars.
import * as THREE from '../vendor/three.module.min.js';

export function createSolarSystem(scene, textures) {
  const group = new THREE.Group();
  group.name = 'SolarSystemVista';
  scene.add(group);

  // 1. Deep-space starfield dome (4,500 stars with realistic spectral tints)
  const starCount = 4500;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#ffe8c2'),
    new THREE.Color('#c8deff'),
    new THREE.Color('#ffd0a0'),
    new THREE.Color('#a4c8ff'),
  ];
  for (let i = 0; i < starCount; i++) {
    // Concentrate 35% of stars along a tilted galactic band
    const inBand = i < starCount * 0.35;
    const u = Math.random() * Math.PI * 2;
    let v;
    if (inBand) {
      v = Math.PI * 0.5 + (Math.random() - 0.5) * 0.35 + Math.sin(u * 2) * 0.12;
    } else {
      v = Math.acos(2 * Math.random() - 1);
    }
    const r = 680 + Math.random() * 240;
    starPos[i * 3] = r * Math.sin(v) * Math.cos(u);
    starPos[i * 3 + 1] = r * Math.cos(v);
    starPos[i * 3 + 2] = r * Math.sin(v) * Math.sin(u);

    const c = palette[Math.floor(Math.random() * palette.length)];
    const bright = 0.5 + Math.random() * 0.5;
    starCol[i * 3] = c.r * bright;
    starCol[i * 3 + 1] = c.g * bright;
    starCol[i * 3 + 2] = c.b * bright;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 2.8,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    sizeAttenuation: true,
    depthWrite: false,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  group.add(stars);

  // Subtle colored space nebula clouds (additive sprites far out)
  const nebulaDefs = [
    { pos: [340, 120, -420], scale: 420, col: '#1f3668', op: 0.28 },
    { pos: [-400, 90, 320], scale: 460, col: '#4a2540', op: 0.24 },
    { pos: [120, -140, 480], scale: 380, col: '#1c4252', op: 0.22 },
    { pos: [-320, 180, -350], scale: 400, col: '#5c3c1e', op: 0.20 },
  ];
  nebulaDefs.forEach((n) => {
    const sm = new THREE.SpriteMaterial({
      map: textures.sunGlowMap,
      color: n.col,
      transparent: true,
      opacity: n.op,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    const sp = new THREE.Sprite(sm);
    sp.position.set(...n.pos);
    sp.scale.set(n.scale, n.scale * 0.65, 1);
    group.add(sp);
  });

  // 2. Blazing Sun (visible out the Baker Hall East Entrance & South-East windows!)
  const sunGroup = new THREE.Group();
  sunGroup.position.set(490, 88, 170);
  group.add(sunGroup);

  const sunCore = new THREE.Mesh(
    new THREE.SphereGeometry(42, 32, 24),
    new THREE.MeshBasicMaterial({ color: '#fff4cf', fog: false })
  );
  sunGroup.add(sunCore);

  const corona1 = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.sunGlowMap,
      color: '#ffd27a',
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  corona1.scale.set(220, 220, 1);
  sunGroup.add(corona1);

  const corona2 = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.sunGlowMap,
      color: '#ff8a2e',
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  corona2.scale.set(420, 420, 1);
  sunGroup.add(corona2);

  // Directional Sun light illuminating the planets & spilling golden light into windows
  const sunLight = new THREE.DirectionalLight('#ffe4b5', 1.75);
  sunLight.position.set(490, 140, 170);
  scene.add(sunLight);

  // 3. Saturn — towering golden gas giant with iconic tilted rings off the North Mall windows!
  const saturnPivot = new THREE.Group();
  saturnPivot.position.set(35, 42, -265);
  group.add(saturnPivot);

  const saturnBody = new THREE.Mesh(
    new THREE.SphereGeometry(54, 48, 32),
    new THREE.MeshStandardMaterial({
      map: textures.saturnMap,
      roughness: 0.78,
      metalness: 0.05,
      emissive: '#382c18',
      emissiveIntensity: 0.35,
      fog: false,
    })
  );
  saturnPivot.add(saturnBody);

  // Saturn Rings with proper radial UVs
  const ringGeo = new THREE.RingGeometry(68, 138, 96, 1);
  const rPos = ringGeo.attributes.position;
  const rUv = ringGeo.attributes.uv;
  for (let i = 0; i < rPos.count; i++) {
    const x = rPos.getX(i), y = rPos.getY(i);
    const rad = Math.hypot(x, y);
    rUv.setXY(i, (rad - 68) / (138 - 68), 0.5);
  }
  const saturnRings = new THREE.Mesh(
    ringGeo,
    new THREE.MeshBasicMaterial({
      map: textures.saturnRingMap,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      fog: false,
    })
  );
  saturnRings.rotation.x = Math.PI * 0.41;
  saturnRings.rotation.y = 0.28;
  saturnPivot.add(saturnRings);

  // Titan moon orbiting Saturn
  const titanOrbit = new THREE.Group();
  saturnPivot.add(titanOrbit);
  const titan = new THREE.Mesh(
    new THREE.SphereGeometry(7.5, 20, 16),
    new THREE.MeshStandardMaterial({ color: '#dfb268', roughness: 0.85, emissive: '#3a2810', emissiveIntensity: 0.3, fog: false })
  );
  titan.position.set(162, 18, 35);
  titanOrbit.add(titan);

  // 4. Jupiter — colossal swirling banded giant off the South (Frew St / Adamson) windows!
  const jupiterPivot = new THREE.Group();
  jupiterPivot.position.set(-45, 34, 310);
  group.add(jupiterPivot);

  const jupiterBody = new THREE.Mesh(
    new THREE.SphereGeometry(74, 48, 32),
    new THREE.MeshStandardMaterial({
      map: textures.jupiterMap,
      roughness: 0.8,
      metalness: 0.04,
      emissive: '#3a2216',
      emissiveIntensity: 0.35,
      fog: false,
    })
  );
  jupiterPivot.add(jupiterBody);

  // 3 Galilean moons orbiting Jupiter
  const jupMoons = [];
  [
    { r: 102, size: 5.5, col: '#e8d078', speed: 0.16, y: 8 },
    { r: 126, size: 4.8, col: '#cfd8e6', speed: 0.11, y: -12 },
    { r: 152, size: 6.8, col: '#b8a898', speed: 0.075, y: 15 },
  ].forEach((m, idx) => {
    const piv = new THREE.Group();
    piv.rotation.y = idx * 2.1;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(m.size, 18, 14),
      new THREE.MeshStandardMaterial({ map: textures.moonMap, color: m.col, roughness: 0.9, emissive: '#222222', emissiveIntensity: 0.3, fog: false })
    );
    mesh.position.set(m.r, m.y, 0);
    piv.add(mesh);
    jupiterPivot.add(piv);
    jupMoons.push({ piv, speed: m.speed });
  });

  // 5. Mars — rusty red planet right outside the Porter Hall West & 219 Suite windows!!
  const marsPivot = new THREE.Group();
  marsPivot.position.set(-290, 26, -42);
  group.add(marsPivot);

  const marsBody = new THREE.Mesh(
    new THREE.SphereGeometry(40, 40, 28),
    new THREE.MeshStandardMaterial({
      map: textures.marsMap,
      roughness: 0.88,
      metalness: 0.04,
      emissive: '#3e180c',
      emissiveIntensity: 0.38,
      fog: false,
    })
  );
  marsPivot.add(marsBody);

  const marsHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.sunGlowMap,
      color: '#e06c40',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    })
  );
  marsHalo.scale.set(112, 112, 1);
  marsPivot.add(marsHalo);

  // 6. Neptune — deep sapphire ice giant in the northwest quadrant
  const neptunePivot = new THREE.Group();
  neptunePivot.position.set(-285, 65, -245);
  group.add(neptunePivot);
  const neptuneBody = new THREE.Mesh(
    new THREE.SphereGeometry(36, 36, 24),
    new THREE.MeshStandardMaterial({
      map: textures.neptuneMap,
      roughness: 0.72,
      emissive: '#102452',
      emissiveIntensity: 0.45,
      fog: false,
    })
  );
  neptunePivot.add(neptuneBody);

  // 7. Drifting Solar System Asteroid Belt & Cosmic Dust sailing past the Baker-Porter Starship!
  // Station envelope (including wings & spars): X in [-160, +169], Z in [-58, +58], Y in [-11, +22].
  // Every east-to-west drift lane (y, z) stays strictly outside Z in [-82, +85] x Y in [-34, +46]
  // so no asteroid can ever clip or pass through any room, courtyard, roof, or navigation spar!
  const rockCount = 160;
  const rockGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: '#8b7e6d',
    roughness: 0.92,
    metalness: 0.12,
    emissive: '#1d1812',
    emissiveIntensity: 0.25,
    fog: false,
  });
  const asteroids = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const asteroidData = [];
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rockCount; i++) {
    const x = (Math.random() * 2 - 1) * 380;
    const scale = 0.8 + Math.random() * 3.8;
    const pad = scale * 1.2 + 2.0;
    let y;
    let z;
    if (i % 4 !== 0) {
      // Port (north, z <= -84) & starboard (south, z >= +87) horizon lanes clearly visible out windows
      const southSide = (i % 2 === 0);
      const radialZ = 86 + pad + Math.random() * 215;
      z = southSide ? radialZ : -radialZ;
      y = (Math.random() - 0.45) * 96 + 8;
    } else {
      // High-zenith (y >= +48) & deep-nadir (y <= -36) lanes passing safely over/under the hull
      z = (Math.random() * 2 - 1) * 190;
      y = (i % 8 === 0)
        ? -(36 + pad + Math.random() * 44)
        : (48 + pad + Math.random() * 52);
    }
    const rotSpeed = [(Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6];
    const driftSpeed = 2.5 + Math.random() * 5.0;
    asteroidData.push({ x, y, z, scale, rx: Math.random() * 6, ry: Math.random() * 6, rotSpeed, driftSpeed });
    dummy.position.set(x, y, z);
    dummy.scale.set(scale, scale * 0.78, scale * 1.15);
    dummy.updateMatrix();
    asteroids.setMatrixAt(i, dummy.matrix);
  }
  group.add(asteroids);

  // 8. Exterior Victorian Brass Starship Hull Spars & Running Beacon Lanterns outside the windows!
  const sparMat = new THREE.MeshStandardMaterial({
    map: textures.brassPlateMap,
    color: '#a37b3b',
    roughness: 0.42,
    metalness: 0.78,
    fog: false,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffae42', fog: false });
  const beacons = [];
  for (let x = -100; x <= 110; x += 42) {
    for (const side of [-1, 1]) {
      const spar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 28, 8), sparMat);
      spar.position.set(x, 6, side * 52);
      spar.rotation.x = side * 0.38;
      group.add(spar);

      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), beaconMat);
      beacon.position.set(x, 18.5, side * 57.5);
      group.add(beacon);
      beacons.push({ mesh: beacon, phase: x * 0.1 + side });
    }
  }

  return {
    group,
    update(t, dt, playerPos) {
      // Keep the celestial sphere subtly centered around ship with parallax on asteroids/planets
      stars.position.set(playerPos.x * 0.85, playerPos.y * 0.85, playerPos.z * 0.85);
      stars.rotation.y = t * 0.0025;

      // Gentle planet rotations & orbital drift
      saturnBody.rotation.y = t * 0.04;
      saturnPivot.position.x = 35 + Math.sin(t * 0.015) * 32;
      titanOrbit.rotation.y = t * 0.12;

      jupiterBody.rotation.y = t * 0.055;
      jupiterPivot.position.x = -45 + Math.cos(t * 0.012) * 38;
      jupMoons.forEach((m) => {
        m.piv.rotation.y += dt * m.speed;
      });

      marsBody.rotation.y = t * 0.06;
      marsPivot.position.z = -42 + Math.sin(t * 0.018) * 28;
      neptuneBody.rotation.y = t * 0.05;

      // Pulse Sun corona gently
      const pulse = 1 + Math.sin(t * 1.4) * 0.04;
      corona1.scale.set(220 * pulse, 220 * pulse, 1);
      corona2.scale.set(420 * (1 + Math.cos(t * 0.9) * 0.06), 420 * (1 + Math.cos(t * 0.9) * 0.06), 1);

      // Drift asteroids smoothly past the starship from east to west
      for (let i = 0; i < rockCount; i++) {
        const a = asteroidData[i];
        a.x -= a.driftSpeed * dt;
        if (a.x < -380) a.x = 380;
        a.rx += a.rotSpeed[0] * dt;
        a.ry += a.rotSpeed[1] * dt;
        dummy.position.set(a.x, a.y, a.z);
        dummy.rotation.set(a.rx, a.ry, 0);
        dummy.scale.set(a.scale, a.scale * 0.78, a.scale * 1.15);
        dummy.updateMatrix();
        asteroids.setMatrixAt(i, dummy.matrix);
      }
      asteroids.instanceMatrix.needsUpdate = true;

      // Blink exterior Victorian ship navigation beacons
      beacons.forEach((b) => {
        const glow = 0.45 + 0.55 * Math.sin(t * 2.2 + b.phase);
        b.mesh.scale.setScalar(0.8 + glow * 0.55);
      });
    },
  };
}
