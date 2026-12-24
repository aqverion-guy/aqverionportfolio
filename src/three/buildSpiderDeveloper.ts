import * as THREE from 'three';

export interface SpiderDeveloperRig {
  root: THREE.Group;
  hipsPivot: THREE.Group;
  torsoPivot: THREE.Group;
  headPivot: THREE.Group;
  leftEyePivot: THREE.Group;
  rightEyePivot: THREE.Group;
  leftUpperLid: THREE.Mesh;
  rightUpperLid: THREE.Mesh;
  leftLowerLid: THREE.Mesh;
  rightLowerLid: THREE.Mesh;
  leftBrow: THREE.Mesh;
  rightBrow: THREE.Mesh;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  dispose: () => void;
}

/**
 * High-resolution procedural crimson fabric with dark radial/grid webbing pattern
 * and subtle athletic suit micro-weave.
 */
function createCrimsonWebTexture(maxAnisotropy: number, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich deep crimson base
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, '#dc1f26');
    grad.addColorStop(0.5, '#b8141c');
    grad.addColorStop(1, '#d81b24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle athletic micro-weave
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < size; y += 6) {
      for (let x = (y / 6) % 2 === 0 ? 0 : 3; x < size; x += 6) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Crisp dark webbed grid with gentle curved horizontal arcs
    ctx.strokeStyle = 'rgba(12, 14, 22, 0.86)';
    ctx.lineWidth = 3.2;

    const cols = 8;
    const rows = 8;
    const cellW = size / cols;
    const cellH = size / rows;

    // Vertical web strands
    for (let c = 0; c <= cols; c++) {
      const x = c * cellW;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }

    // Curved scalloped horizontal web strands
    for (let r = 0; r <= rows; r++) {
      const y = r * cellH;
      for (let c = 0; c < cols; c++) {
        const x0 = c * cellW;
        const x1 = x0 + cellW;
        const xm = (x0 + x1) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x0, y);
        ctx.quadraticCurveTo(xm, y + cellH * 0.22, x1, y);
        ctx.stroke();
      }
    }

    // Fine inner highlight along web edges for tactile relief
    ctx.strokeStyle = 'rgba(255, 110, 115, 0.16)';
    ctx.lineWidth = 1.2;
    for (let c = 0; c <= cols; c++) {
      const x = c * cellW + 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedural radial spider-web texture specifically centered for the mask front.
 */
function createMaskWebTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c81920';
    ctx.fillRect(0, 0, size, size);

    // Subtle fabric dimple texture
    ctx.fillStyle = 'rgba(0,0,0,0.09)';
    for (let y = 0; y < size; y += 6) {
      for (let x = (y / 6) % 2 === 0 ? 0 : 3; x < size; x += 6) {
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Center of mask face aligned with sphere UV u = 0.5, v = 0.5
    const cx = size * 0.5;
    const cy = size * 0.52;

    ctx.strokeStyle = 'rgba(11, 13, 20, 0.88)';
    ctx.lineWidth = 3.0;

    // Radial spokes emanating from bridge of nose
    const spokes = 16;
    const maxR = size * 0.65;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }

    // Concentric slightly scalloped rings
    const rings = [38, 76, 118, 162, 208, 256, 308];
    rings.forEach((r) => {
      for (let i = 0; i < spokes; i++) {
        const a0 = (i / spokes) * Math.PI * 2;
        const a1 = ((i + 1) / spokes) * Math.PI * 2;
        const am = (a0 + a1) * 0.5;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a0) * r, cy + Math.sin(a0) * r);
        ctx.quadraticCurveTo(
          cx + Math.cos(am) * (r * 0.92),
          cy + Math.sin(am) * (r * 0.92),
          cx + Math.cos(a1) * r,
          cy + Math.sin(a1) * r,
        );
        ctx.stroke();
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Midnight blue athletic weave texture for side torso, upper sleeves, and tights.
 */
function createSuitBlueTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f2857';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(30, 107, 255, 0.14)';
    for (let y = 0; y < size; y += 8) {
      for (let x = (y / 8) % 2 === 0 ? 0 : 4; x < size; x += 8) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.strokeStyle = 'rgba(6, 12, 28, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < size; i += 32) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Crisp geometric obsidian chest spider emblem on transparent background.
 */
function createChestSpiderEmblem(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    ctx.strokeStyle = '#090b12';
    ctx.fillStyle = '#090b12';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Subtle crisp edge shadow for pop against crimson suit
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 6;

    // Angular segmented legs (4 pairs, sharp heroic silhouette)
    ctx.lineWidth = 9.5;
    [-1, 1].forEach((s) => {
      // Upper front pair reaching up
      ctx.beginPath();
      ctx.moveTo(cx + s * 10, cy - 22);
      ctx.lineTo(cx + s * 44, cy - 52);
      ctx.lineTo(cx + s * 56, cy - 94);
      ctx.stroke();

      // Upper mid pair
      ctx.beginPath();
      ctx.moveTo(cx + s * 14, cy - 10);
      ctx.lineTo(cx + s * 58, cy - 28);
      ctx.lineTo(cx + s * 86, cy - 56);
      ctx.stroke();

      // Lower mid pair
      ctx.beginPath();
      ctx.moveTo(cx + s * 14, cy + 6);
      ctx.lineTo(cx + s * 58, cy + 22);
      ctx.lineTo(cx + s * 82, cy + 56);
      ctx.stroke();

      // Lower back pair reaching downward
      ctx.beginPath();
      ctx.moveTo(cx + s * 10, cy + 20);
      ctx.lineTo(cx + s * 42, cy + 58);
      ctx.lineTo(cx + s * 48, cy + 100);
      ctx.stroke();
    });

    // Sleek angular thorax & abdomen
    ctx.beginPath();
    ctx.moveTo(cx, cy - 38);
    ctx.lineTo(cx + 15, cy - 12);
    ctx.lineTo(cx, cy + 4);
    ctx.lineTo(cx - 15, cy - 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy - 2);
    ctx.lineTo(cx + 21, cy + 24);
    ctx.lineTo(cx, cy + 58);
    ctx.lineTo(cx - 21, cy + 24);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Iconic swept angular white mask eye lens shape (dark outer rim + glossy white core).
 */
function buildMaskLensShape(side: -1 | 1, inset = 0): THREE.Shape {
  const s = new THREE.Shape();
  const mx = (x: number) => x * side;
  const i = inset;
  s.moveTo(mx(0.025 + i), -0.02 + i * 0.8);
  s.quadraticCurveTo(mx(0.09), -0.072 + i * 1.1, mx(0.165 - i), -0.028 + i * 0.6);
  s.quadraticCurveTo(mx(0.2 - i * 1.1), 0.028, mx(0.185 - i), 0.082 - i * 1.1);
  s.quadraticCurveTo(mx(0.11), 0.068 - i, mx(0.042 + i * 0.7), 0.022 - i * 0.5);
  s.quadraticCurveTo(mx(0.018 + i), 0.002, mx(0.025 + i), -0.02 + i * 0.8);
  return s;
}

function buildHeadShape(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.295, 44, 34);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    y *= 1.16;
    z *= 1.05;
    if (y < 0) {
      const t = Math.min(1, Math.abs(y) / 0.34);
      x *= 1 - t * 0.31;
      if (z > 0) z += t * 0.03 * Math.cos(Math.min(1, Math.abs(x) / 0.25) * (Math.PI / 2));
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildSpiderDeveloper(maxAnisotropy: number): SpiderDeveloperRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const redWebTex = createCrimsonWebTexture(maxAnisotropy, 2, 2);
  const redWebBootTex = createCrimsonWebTexture(maxAnisotropy, 1.5, 1.5);
  const maskWebTex = createMaskWebTexture(maxAnisotropy);
  const blueTex = createSuitBlueTexture(maxAnisotropy);
  const emblemTex = createChestSpiderEmblem(maxAnisotropy);
  disposables.push(redWebTex, redWebBootTex, maskWebTex, blueTex, emblemTex);

  // Calibrated athletic suit PBR materials
  const crimsonSuitMat = new THREE.MeshStandardMaterial({
    map: redWebTex,
    roughness: 0.44,
    metalness: 0.14,
  });
  const crimsonBootMat = new THREE.MeshStandardMaterial({
    map: redWebBootTex,
    roughness: 0.42,
    metalness: 0.16,
  });
  const maskMat = new THREE.MeshStandardMaterial({
    map: maskWebTex,
    roughness: 0.42,
    metalness: 0.14,
  });
  const blueSuitMat = new THREE.MeshStandardMaterial({
    map: blueTex,
    color: 0x1a56db,
    roughness: 0.48,
    metalness: 0.16,
  });
  const trimBlackMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e17,
    roughness: 0.34,
    metalness: 0.35,
  });
  const whiteLensMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fbff,
    emissive: 0x9ec5ff,
    emissiveIntensity: 0.18,
    roughness: 0.08,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });
  const emblemMat = new THREE.MeshBasicMaterial({
    map: emblemTex,
    transparent: true,
    depthWrite: false,
  });
  disposables.push(
    crimsonSuitMat,
    crimsonBootMat,
    maskMat,
    blueSuitMat,
    trimBlackMat,
    whiteLensMat,
    emblemMat,
  );

  // Athletic Legs & Crimson Webbed Superhero Boots (grounded flush on rooftop y = 0)
  const thighGeo = new THREE.CapsuleGeometry(0.112, 0.34, 10, 20);
  const calfGeo = new THREE.CapsuleGeometry(0.095, 0.32, 10, 20);
  const bootBandGeo = new THREE.TorusGeometry(0.098, 0.015, 8, 22);
  const footGeo = new THREE.BoxGeometry(0.175, 0.095, 0.34);
  const soleGeo = new THREE.BoxGeometry(0.185, 0.032, 0.355);
  disposables.push(thighGeo, calfGeo, bootBandGeo, footGeo, soleGeo);

  [-1, 1].forEach((side) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.185, 0, 0);
    legGroup.rotation.y = side * -0.15;
    root.add(legGroup);

    // Boot sole grounded cleanly at y = 0
    const sole = new THREE.Mesh(soleGeo, trimBlackMat);
    sole.position.set(0, 0.016, 0.05);
    sole.receiveShadow = true;
    legGroup.add(sole);

    // Crimson webbed boot foot
    const foot = new THREE.Mesh(footGeo, crimsonBootMat);
    foot.position.set(0, 0.078, 0.045);
    foot.castShadow = true;
    foot.receiveShadow = true;
    legGroup.add(foot);

    // Crimson calf boot
    const calf = new THREE.Mesh(calfGeo, crimsonBootMat);
    calf.position.set(0, 0.31, -0.01);
    calf.castShadow = true;
    legGroup.add(calf);

    // Crisp black chevron trim band between boot and blue thigh
    const band = new THREE.Mesh(bootBandGeo, trimBlackMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 0.49, -0.01);
    legGroup.add(band);

    // Midnight-blue athletic thigh
    const thigh = new THREE.Mesh(thighGeo, blueSuitMat);
    thigh.position.set(0, 0.69, -0.01);
    thigh.castShadow = true;
    legGroup.add(thigh);
  });

  // Hips / Waist Pivot
  const hipsPivot = new THREE.Group();
  hipsPivot.position.y = 0.9;
  root.add(hipsPivot);

  const pelvisGeo = new THREE.BoxGeometry(0.49, 0.16, 0.3);
  const beltGeo = new THREE.TorusGeometry(0.24, 0.036, 10, 32);
  disposables.push(pelvisGeo, beltGeo);

  const pelvis = new THREE.Mesh(pelvisGeo, blueSuitMat);
  pelvis.position.y = 0.03;
  pelvis.castShadow = true;
  hipsPivot.add(pelvis);

  // Crimson webbed waist belt accent
  const belt = new THREE.Mesh(beltGeo, crimsonSuitMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.08, 0.72, 1.0);
  belt.position.y = 0.11;
  hipsPivot.add(belt);

  // Torso Pivot (Athletic V-Taper Heroic Silhouette)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 0.12;
  hipsPivot.add(torsoPivot);

  // Blue athletic core sides
  const torsoProfile = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.245, 0),
    new THREE.Vector2(0.265, 0.14),
    new THREE.Vector2(0.31, 0.4),
    new THREE.Vector2(0.365, 0.58),
    new THREE.Vector2(0.305, 0.69),
    new THREE.Vector2(0.14, 0.73),
    new THREE.Vector2(0.001, 0.73),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 40);
  torsoGeo.scale(1.16, 1.0, 0.74);
  disposables.push(torsoGeo);
  const torsoBlue = new THREE.Mesh(torsoGeo, blueSuitMat);
  torsoBlue.castShadow = true;
  torsoBlue.receiveShadow = true;
  torsoPivot.add(torsoBlue);

  // Crimson webbed chest & back armor overlay panel
  const chestPlateGeo = new THREE.LatheGeometry(torsoProfile, 40, -Math.PI * 0.24, Math.PI * 0.48);
  chestPlateGeo.scale(1.19, 1.005, 0.775);
  disposables.push(chestPlateGeo);
  const chestFront = new THREE.Mesh(chestPlateGeo, crimsonSuitMat);
  chestFront.castShadow = true;
  torsoPivot.add(chestFront);

  // Crimson webbed yoke over shoulders & neck collar
  const yokeGeo = new THREE.TorusGeometry(0.23, 0.085, 16, 36);
  disposables.push(yokeGeo);
  const yoke = new THREE.Mesh(yokeGeo, crimsonSuitMat);
  yoke.rotation.x = Math.PI / 2;
  yoke.scale.set(1.52, 0.92, 0.75);
  yoke.position.set(0, 0.64, 0);
  yoke.castShadow = true;
  torsoPivot.add(yoke);

  // Iconic Obsidian Spider Emblem centered cleanly hugging the crimson chest
  const emblemGeo = new THREE.PlaneGeometry(0.32, 0.34);
  disposables.push(emblemGeo);
  const emblem = new THREE.Mesh(emblemGeo, emblemMat);
  emblem.position.set(0, 0.45, 0.268);
  emblem.rotation.x = -0.06;
  torsoPivot.add(emblem);

  // Subtle shoulder caps blending into arms
  const shCapGeo = new THREE.SphereGeometry(0.135, 20, 16);
  disposables.push(shCapGeo);
  [-1, 1].forEach((side) => {
    const cap = new THREE.Mesh(shCapGeo, crimsonSuitMat);
    cap.position.set(side * 0.39, 0.61, 0);
    cap.scale.set(1.05, 0.92, 0.95);
    cap.castShadow = true;
    torsoPivot.add(cap);
  });

  // Articulated Arms (Blue upper sleeves -> Crimson webbed forearms & gloves)
  const upperArmGeo = new THREE.CapsuleGeometry(0.092, 0.27, 10, 18);
  const forearmGeo = new THREE.CapsuleGeometry(0.078, 0.26, 10, 18);
  const cuffGeo = new THREE.TorusGeometry(0.082, 0.013, 8, 20);
  const handGeo = new THREE.SphereGeometry(0.076, 16, 14);
  disposables.push(upperArmGeo, forearmGeo, cuffGeo, handGeo);

  // Left arm (relaxed heroic stance angled outward naturally)
  const leftShoulderPivot = new THREE.Group();
  leftShoulderPivot.position.set(-0.4, 0.6, 0);
  leftShoulderPivot.rotation.z = -0.2;
  torsoPivot.add(leftShoulderPivot);

  const lUpper = new THREE.Mesh(upperArmGeo, blueSuitMat);
  lUpper.position.y = -0.18;
  lUpper.castShadow = true;
  leftShoulderPivot.add(lUpper);

  const lElbow = new THREE.Group();
  lElbow.position.set(0, -0.34, 0);
  lElbow.rotation.x = -0.36;
  leftShoulderPivot.add(lElbow);

  const lBand = new THREE.Mesh(cuffGeo, trimBlackMat);
  lBand.rotation.x = Math.PI / 2;
  lBand.position.y = -0.02;
  lElbow.add(lBand);

  const lForearm = new THREE.Mesh(forearmGeo, crimsonSuitMat);
  lForearm.position.y = -0.16;
  lForearm.castShadow = true;
  lElbow.add(lForearm);

  const lHand = new THREE.Mesh(handGeo, crimsonSuitMat);
  lHand.position.y = -0.35;
  lHand.scale.set(0.86, 1.05, 0.72);
  lElbow.add(lHand);

  // Right arm (articulated for friendly overhead wave on click!)
  const rightShoulderPivot = new THREE.Group();
  rightShoulderPivot.position.set(0.4, 0.6, 0);
  rightShoulderPivot.rotation.z = 0.2;
  torsoPivot.add(rightShoulderPivot);

  const rUpper = new THREE.Mesh(upperArmGeo, blueSuitMat);
  rUpper.position.y = -0.18;
  rUpper.castShadow = true;
  rightShoulderPivot.add(rUpper);

  const rightElbowPivot = new THREE.Group();
  rightElbowPivot.position.set(0, -0.34, 0);
  rightElbowPivot.rotation.x = -0.32;
  rightShoulderPivot.add(rightElbowPivot);

  const rBand = new THREE.Mesh(cuffGeo, trimBlackMat);
  rBand.rotation.x = Math.PI / 2;
  rBand.position.y = -0.02;
  rightElbowPivot.add(rBand);

  const rForearm = new THREE.Mesh(forearmGeo, crimsonSuitMat);
  rForearm.position.y = -0.16;
  rForearm.castShadow = true;
  rightElbowPivot.add(rForearm);

  const rHand = new THREE.Mesh(handGeo, crimsonSuitMat);
  rHand.position.y = -0.35;
  rHand.scale.set(0.86, 1.05, 0.72);
  rightElbowPivot.add(rHand);

  // Webbed Masked Neck
  const neckGeo = new THREE.CylinderGeometry(0.095, 0.118, 0.19, 24);
  disposables.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, crimsonSuitMat);
  neck.position.set(0, 0.75, 0.01);
  neck.castShadow = true;
  torsoPivot.add(neck);

  // Masked Hero Head Pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.85, 0.02);
  torsoPivot.add(headPivot);

  const headGeo = buildHeadShape();
  disposables.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, maskMat);
  // Rotate so radial web center u=0.5 faces +Z toward viewer!
  headMesh.rotation.y = -Math.PI / 2;
  headMesh.position.y = 0.21;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Iconic Expressive Angular White Mask Lenses (dark outer frame + glowing glossy white core)
  const buildLens = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.02, 0.23, 0.292);

    const frameShape = buildMaskLensShape(side, 0);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.009,
      bevelSegments: 3,
    });
    const frameMesh = new THREE.Mesh(frameGeo, trimBlackMat);
    frameMesh.rotation.y = side * 0.26;
    pivot.add(frameMesh);

    const innerShape = buildMaskLensShape(side, 0.014);
    const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.002,
      bevelSegments: 2,
    });
    const innerMesh = new THREE.Mesh(innerGeo, whiteLensMat);
    innerMesh.position.z = 0.014;
    innerMesh.rotation.y = side * 0.26;
    pivot.add(innerMesh);

    headPivot.add(pivot);
    return pivot;
  };

  const leftEyePivot = buildLens(-1);
  const rightEyePivot = buildLens(1);

  // Keep lightweight invisible helper lids/brows in the rig interface for smooth expressive squinting on blink/wave
  const tinyGeo = new THREE.BoxGeometry(0.001, 0.001, 0.001);
  const invisibleMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(tinyGeo, invisibleMat);
  const leftUpperLid = new THREE.Mesh(tinyGeo, invisibleMat);
  const rightUpperLid = new THREE.Mesh(tinyGeo, invisibleMat);
  const leftLowerLid = new THREE.Mesh(tinyGeo, invisibleMat);
  const rightLowerLid = new THREE.Mesh(tinyGeo, invisibleMat);
  const leftBrow = new THREE.Mesh(tinyGeo, invisibleMat);
  const rightBrow = new THREE.Mesh(tinyGeo, invisibleMat);

  return {
    root,
    hipsPivot,
    torsoPivot,
    headPivot,
    leftEyePivot,
    rightEyePivot,
    leftUpperLid,
    rightUpperLid,
    leftLowerLid,
    rightLowerLid,
    leftBrow,
    rightBrow,
    leftShoulderPivot,
    rightShoulderPivot,
    rightElbowPivot,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
