import * as THREE from 'three';

export interface SpiderCityRig {
  root: THREE.Group;
  skylineGroup: THREE.Group;
  beaconMesh: THREE.Mesh;
  beaconLight: THREE.PointLight;
  particles: THREE.Points;
  twinkleWindows: THREE.InstancedMesh;
  twinkleIndices: number[];
  twinkleBaseColors: THREE.Color[];
  update: (elapsed: number, dt: number, parallaxX: number, parallaxY: number, motionScale: number) => void;
  dispose: () => void;
}

function createConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#181c26';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const v = 18 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgba(${v},${v + 2},${v + 8},0.45)`;
      ctx.fillRect(x, y, 2, 2);
    }
    // Subtle rooftop seam lines
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createWoodSlatTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#252126';
    ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 8) {
      ctx.fillStyle = x % 16 === 0 ? '#2b2528' : '#1e1a1e';
      ctx.fillRect(x, 0, 7, size);
      ctx.fillStyle = '#120f12';
      ctx.fillRect(x + 7, 0, 1, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildSpiderCity(maxAnisotropy: number, isMobile: boolean): SpiderCityRig {
  const root = new THREE.Group();
  const skylineGroup = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const concreteTex = createConcreteTexture(maxAnisotropy);
  const woodTex = createWoodSlatTexture(maxAnisotropy);
  disposables.push(concreteTex, woodTex);

  // Foreground Rooftop slab (character stands solidly on y = 0)
  const roofMat = new THREE.MeshStandardMaterial({
    map: concreteTex,
    color: 0x222838,
    roughness: 0.84,
    metalness: 0.14,
  });
  const ledgeMat = new THREE.MeshStandardMaterial({
    color: 0x161b28,
    roughness: 0.72,
    metalness: 0.25,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x3a4358,
    roughness: 0.34,
    metalness: 0.82,
  });
  const tankWoodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0x453a42,
    roughness: 0.9,
    metalness: 0.05,
  });
  const buildingDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0c101b,
    roughness: 0.68,
    metalness: 0.32,
  });
  const buildingMidMat = new THREE.MeshStandardMaterial({
    color: 0x111728,
    roughness: 0.62,
    metalness: 0.38,
  });
  disposables.push(roofMat, ledgeMat, steelMat, tankWoodMat, buildingDarkMat, buildingMidMat);

  // Main rooftop slab
  const slabGeo = new THREE.BoxGeometry(5.6, 0.7, 3.8);
  disposables.push(slabGeo);
  const slab = new THREE.Mesh(slabGeo, roofMat);
  slab.position.set(0, -0.35, -0.2);
  slab.receiveShadow = true;
  root.add(slab);

  // Subtle wet rooftop reflection patch catching crimson & blue light
  const puddleGeo = new THREE.CircleGeometry(1.15, 28);
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x101829,
    roughness: 0.08,
    metalness: 0.85,
    transparent: true,
    opacity: 0.36,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  disposables.push(puddleGeo, puddleMat);
  const puddle = new THREE.Mesh(puddleGeo, puddleMat);
  puddle.rotation.x = -Math.PI / 2;
  puddle.position.set(0.35, 0.008, 0.25);
  root.add(puddle);

  // Parapet ledge behind the character (overlooking city)
  const backLedgeGeo = new THREE.BoxGeometry(5.6, 0.34, 0.32);
  const capGeo = new THREE.BoxGeometry(5.72, 0.07, 0.4);
  disposables.push(backLedgeGeo, capGeo);

  const backLedge = new THREE.Mesh(backLedgeGeo, ledgeMat);
  backLedge.position.set(0, 0.17, -1.94);
  backLedge.receiveShadow = true;
  backLedge.castShadow = true;
  root.add(backLedge);

  const backCap = new THREE.Mesh(capGeo, steelMat);
  backCap.position.set(0, 0.36, -1.94);
  backCap.receiveShadow = true;
  root.add(backCap);

  // Subtle crimson/blue edge rim strips along back rooftop coping
  const redStripGeo = new THREE.BoxGeometry(1.8, 0.025, 0.04);
  const redStripMat = new THREE.MeshBasicMaterial({ color: 0xe62429 });
  const blueStripMat = new THREE.MeshBasicMaterial({ color: 0x1e6bff });
  disposables.push(redStripGeo, redStripMat, blueStripMat);

  const redStrip = new THREE.Mesh(redStripGeo, redStripMat);
  redStrip.position.set(-1.3, 0.395, -1.82);
  root.add(redStrip);

  const blueStrip = new THREE.Mesh(redStripGeo, blueStripMat);
  blueStrip.position.set(1.3, 0.395, -1.82);
  root.add(blueStrip);

  // Iconic New York rooftop water tank (left background)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(-1.95, 0, -1.25);
  root.add(tankGroup);

  const legGeo = new THREE.CylinderGeometry(0.032, 0.036, 0.85, 8);
  disposables.push(legGeo);
  [
    [-0.24, -0.24],
    [0.24, -0.24],
    [-0.24, 0.24],
    [0.24, 0.24],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, steelMat);
    leg.position.set(lx, 0.425, lz);
    leg.castShadow = true;
    tankGroup.add(leg);
  });

  const tankBodyGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.82, 20);
  const tankRoofGeo = new THREE.ConeGeometry(0.47, 0.32, 20);
  const tankBandGeo = new THREE.TorusGeometry(0.428, 0.015, 6, 28);
  disposables.push(tankBodyGeo, tankRoofGeo, tankBandGeo);

  const tankBody = new THREE.Mesh(tankBodyGeo, tankWoodMat);
  tankBody.position.y = 1.24;
  tankBody.castShadow = true;
  tankGroup.add(tankBody);

  const tankRoof = new THREE.Mesh(tankRoofGeo, steelMat);
  tankRoof.position.y = 1.81;
  tankGroup.add(tankRoof);

  [0.98, 1.24, 1.5].forEach((by) => {
    const band = new THREE.Mesh(tankBandGeo, steelMat);
    band.rotation.x = Math.PI / 2;
    band.position.y = by;
    tankGroup.add(band);
  });

  // Rooftop AC unit (right side)
  const acGeo = new THREE.BoxGeometry(0.75, 0.46, 0.52);
  const ventGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.04, 16);
  disposables.push(acGeo, ventGeo);
  const acUnit = new THREE.Mesh(acGeo, ledgeMat);
  acUnit.position.set(1.88, 0.23, -1.2);
  acUnit.castShadow = true;
  acUnit.receiveShadow = true;
  root.add(acUnit);

  const acVent = new THREE.Mesh(ventGeo, steelMat);
  acVent.position.set(1.88, 0.48, -1.2);
  root.add(acVent);

  // Tall rooftop antenna mast + crimson aviation beacon (right back corner)
  const mastGeo = new THREE.CylinderGeometry(0.025, 0.05, 3.1, 8);
  const armGeo = new THREE.BoxGeometry(0.55, 0.03, 0.03);
  const beaconGeo = new THREE.SphereGeometry(0.065, 14, 12);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xe62429 });
  disposables.push(mastGeo, armGeo, beaconGeo, beaconMat);

  const mast = new THREE.Mesh(mastGeo, steelMat);
  mast.position.set(2.15, 1.55, -1.65);
  root.add(mast);

  [2.1, 2.55].forEach((ay, idx) => {
    const arm = new THREE.Mesh(armGeo, steelMat);
    arm.position.set(2.15, ay, -1.65);
    arm.scale.x = idx === 0 ? 1.0 : 0.65;
    root.add(arm);
  });

  const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
  beaconMesh.position.set(2.15, 3.12, -1.65);
  root.add(beaconMesh);

  const beaconLight = new THREE.PointLight(0xe62429, 1.8, 6.5, 2);
  beaconLight.position.set(2.15, 3.12, -1.55);
  root.add(beaconLight);

  // Subtle geometric web-line catenary linking water tank to antenna
  const webCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.55, 1.58, -1.28),
    new THREE.Vector3(0.25, 1.18, -1.55),
    new THREE.Vector3(2.12, 2.08, -1.65),
  ]);
  const webLineGeo = new THREE.TubeGeometry(webCurve, 28, 0.006, 5, false);
  const webLineMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5f5,
    transparent: true,
    opacity: 0.16,
  });
  disposables.push(webLineGeo, webLineMat);
  root.add(new THREE.Mesh(webLineGeo, webLineMat));

  // Layered midnight skyscraper skyline + single-draw-call InstancedMesh windows
  const rand = seededRand(202607);
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  disposables.push(towerGeo);

  const windowMatrices: THREE.Matrix4[] = [];
  const windowColors: THREE.Color[] = [];
  const tempMat = new THREE.Matrix4();
  const tempQuat = new THREE.Quaternion();
  const tempPos = new THREE.Vector3();
  const tempScale = new THREE.Vector3();

  const palette = [
    new THREE.Color(0xfef3c7), // warm amber window
    new THREE.Color(0xdbeafe), // cool ice window
    new THREE.Color(0x1e6bff), // electric blue accent window
    new THREE.Color(0xe62429), // occasional crimson glow
    new THREE.Color(0x93c5fd), // soft twilight blue
  ];

  const towerCount = isMobile ? 16 : 26;
  for (let i = 0; i < towerCount; i++) {
    const spread = (i / Math.max(towerCount - 1, 1)) * 2 - 1;
    const isFar = i % 2 === 0;
    const z = isFar ? -10.5 - rand() * 5.0 : -5.8 - rand() * 3.8;
    const x = spread * (isFar ? 11.5 : 8.2) + (rand() - 0.5) * 1.1;
    const w = 1.0 + rand() * (isFar ? 1.5 : 1.15);
    const d = 1.0 + rand() * 1.2;
    const h = (isFar ? 5.2 : 3.6) + rand() * (isFar ? 6.8 : 4.8);
    const baseY = -3.8;

    const tower = new THREE.Mesh(towerGeo, isFar ? buildingDarkMat : buildingMidMat);
    tower.scale.set(w, h, d);
    tower.position.set(x, baseY + h / 2, z);
    skylineGroup.add(tower);

    // Optional architectural setback / spire on taller towers
    if (h > 6.5 && rand() > 0.35) {
      const top = new THREE.Mesh(towerGeo, isFar ? buildingDarkMat : buildingMidMat);
      top.scale.set(w * 0.58, 0.9, d * 0.58);
      top.position.set(x, baseY + h + 0.45, z);
      skylineGroup.add(top);

      if (rand() > 0.5) {
        const spire = new THREE.Mesh(towerGeo, steelMat);
        spire.scale.set(0.05, 1.3, 0.05);
        spire.position.set(x, baseY + h + 1.45, z);
        skylineGroup.add(spire);
      }
    }

    // Populate glowing windows facing +Z
    const cols = Math.max(2, Math.floor(w / 0.34));
    const rows = Math.max(4, Math.floor(h / 0.44));
    const maxWindowsPerTower = isMobile ? 20 : 38;
    let added = 0;

    for (let r = 1; r < rows - 1 && added < maxWindowsPerTower; r++) {
      for (let c = 0; c < cols && added < maxWindowsPerTower; c++) {
        if (rand() > 0.58) continue;
        const wx = x - w / 2 + ((c + 0.5) / cols) * w;
        const wy = baseY + ((r + 0.5) / rows) * h;
        const wz = z + d / 2 + 0.015;
        tempPos.set(wx, wy, wz);
        tempScale.set(0.11, 0.16, 1);
        tempMat.compose(tempPos, tempQuat, tempScale);
        windowMatrices.push(tempMat.clone());

        const pick = rand();
        let col = palette[0];
        if (pick > 0.88) col = palette[3]; // rare crimson
        else if (pick > 0.72) col = palette[2]; // electric blue
        else if (pick > 0.42) col = palette[1]; // crisp cool white
        else if (pick > 0.25) col = palette[4]; // twilight blue
        const bright = 0.55 + rand() * 0.45;
        windowColors.push(col.clone().multiplyScalar(bright));
        added++;
      }
    }
  }

  const winPlaneGeo = new THREE.PlaneGeometry(1, 1);
  const winMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    toneMapped: false,
  });
  disposables.push(winPlaneGeo, winMat);

  const twinkleWindows = new THREE.InstancedMesh(
    winPlaneGeo,
    winMat,
    Math.max(1, windowMatrices.length),
  );
  const twinkleIndices: number[] = [];
  const twinkleBaseColors: THREE.Color[] = [];

  windowMatrices.forEach((m, i) => {
    twinkleWindows.setMatrixAt(i, m);
    twinkleWindows.setColorAt(i, windowColors[i]);
    if (i % 13 === 0) {
      twinkleIndices.push(i);
      twinkleBaseColors.push(windowColors[i].clone());
    }
  });
  twinkleWindows.instanceMatrix.needsUpdate = true;
  if (twinkleWindows.instanceColor) twinkleWindows.instanceColor.needsUpdate = true;
  twinkleWindows.computeBoundingSphere();
  skylineGroup.add(twinkleWindows);

  root.add(skylineGroup);

  // Subtle midnight wind particles drifting past the rooftop
  const pCount = isMobile ? 42 : 95;
  const pPositions = new Float32Array(pCount * 3);
  const pColors = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPositions[i * 3] = (rand() - 0.5) * 9.5;
    pPositions[i * 3 + 1] = rand() * 4.5;
    pPositions[i * 3 + 2] = -4.5 + rand() * 6.5;

    const cPick = rand();
    if (cPick > 0.72) {
      pColors[i * 3] = 0.9;
      pColors[i * 3 + 1] = 0.14;
      pColors[i * 3 + 2] = 0.16;
    } else if (cPick > 0.4) {
      pColors[i * 3] = 0.12;
      pColors[i * 3 + 1] = 0.42;
      pColors[i * 3 + 2] = 1.0;
    } else {
      pColors[i * 3] = 0.9;
      pColors[i * 3 + 1] = 0.92;
      pColors[i * 3 + 2] = 1.0;
    }
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  disposables.push(pGeo, pMat);
  const particles = new THREE.Points(pGeo, pMat);
  root.add(particles);

  const _tmpColor = new THREE.Color();

  const update = (
    elapsed: number,
    dt: number,
    parallaxX: number,
    parallaxY: number,
    motionScale: number,
  ) => {
    // Subtle city skyline depth parallax
    skylineGroup.position.x = THREE.MathUtils.damp(skylineGroup.position.x, -parallaxX * 0.45, 3.2, dt);
    skylineGroup.position.y = THREE.MathUtils.damp(skylineGroup.position.y, parallaxY * 0.12, 3.2, dt);

    // Subtle aviation beacon pulse on rooftop antenna
    const beaconPulse = 0.65 + 0.35 * Math.sin(elapsed * 2.8);
    beaconLight.intensity = 1.1 + beaconPulse * 1.4;
    beaconMat.color.setRGB(0.95 * beaconPulse + 0.25, 0.14 * beaconPulse, 0.16 * beaconPulse);

    // Gentle twinkling on selected skyscraper windows
    if (twinkleWindows.instanceColor && motionScale > 0.2) {
      let dirty = false;
      for (let i = 0; i < twinkleIndices.length; i++) {
        const idx = twinkleIndices[i];
        const wave = 0.68 + 0.32 * Math.sin(elapsed * (0.9 + (i % 5) * 0.25) + i * 1.7);
        _tmpColor.copy(twinkleBaseColors[i]).multiplyScalar(wave);
        twinkleWindows.setColorAt(idx, _tmpColor);
        dirty = true;
      }
      if (dirty) twinkleWindows.instanceColor.needsUpdate = true;
    }

    // Wind drift across rooftop
    if (motionScale > 0.1) {
      const attr = particles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pCount; i++) {
        let px = attr.getX(i) + dt * (0.28 + (i % 4) * 0.08) * motionScale;
        let py = attr.getY(i) + Math.sin(elapsed * 0.8 + i) * dt * 0.08 * motionScale;
        if (px > 4.8) px = -4.8;
        if (py > 4.6) py = 0.2;
        if (py < 0.05) py = 4.4;
        attr.setXY(i, px, py);
      }
      attr.needsUpdate = true;
    }
  };

  return {
    root,
    skylineGroup,
    beaconMesh,
    beaconLight,
    particles,
    twinkleWindows,
    twinkleIndices,
    twinkleBaseColors,
    update,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
