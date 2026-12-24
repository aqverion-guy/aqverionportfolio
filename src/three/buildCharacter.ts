import * as THREE from 'three';
import type { ThemeMode } from '../data/portfolio';

export interface CharacterRig {
  root: THREE.Group;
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
  mouth: THREE.Mesh;
  orbitRing: THREE.Mesh;
  satellites: THREE.Group[];
  shadowPlane: THREE.Mesh;
  applyTheme: (theme: ThemeMode) => { bgHex: number; fogHex: number; keyColor: number; fillColor: number; rimColor: number; keyIntensity: number; fillIntensity: number; rimIntensity: number; hemiSky: number; hemiGround: number; hemiIntensity: number };
  dispose: () => void;
}

function createIrisTexture(maxAnisotropy: number, monochrome: boolean): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Sclera base
    ctx.fillStyle = monochrome ? '#f4f4f4' : '#f7f8fa';
    ctx.fillRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;

    // Soft iris shadow rim
    const outerRadius = 72;
    const rimGrad = ctx.createRadialGradient(cx, cy, outerRadius * 0.55, cx, cy, outerRadius + 8);
    if (monochrome) {
      rimGrad.addColorStop(0, '#3a3a3a');
      rimGrad.addColorStop(0.8, '#141414');
      rimGrad.addColorStop(1, 'rgba(20,20,20,0)');
    } else {
      rimGrad.addColorStop(0, '#3d281b');
      rimGrad.addColorStop(0.75, '#1d120c');
      rimGrad.addColorStop(1, 'rgba(29,18,12,0)');
    }
    ctx.fillStyle = rimGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius + 8, 0, Math.PI * 2);
    ctx.fill();

    // Rich radial iris striations
    const irisGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, outerRadius);
    if (monochrome) {
      irisGrad.addColorStop(0, '#0f0f0f');
      irisGrad.addColorStop(0.32, '#2d2d30');
      irisGrad.addColorStop(0.85, '#1e1e20');
      irisGrad.addColorStop(1, '#09090b');
    } else {
      irisGrad.addColorStop(0, '#190f09');
      irisGrad.addColorStop(0.32, '#4f3322');
      irisGrad.addColorStop(0.76, '#362115');
      irisGrad.addColorStop(1, '#1a0f09');
    }
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fill();

    // Subtle iris fibers
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 42; i++) {
      const a = (i / 42) * Math.PI * 2;
      ctx.rotate((Math.PI * 2) / 42);
      ctx.strokeStyle = monochrome
        ? i % 2 === 0
          ? 'rgba(255,255,255,0.12)'
          : 'rgba(0,0,0,0.22)'
        : i % 2 === 0
          ? 'rgba(182,130,86,0.22)'
          : 'rgba(24,12,6,0.22)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(28, 0);
      ctx.lineTo(66, 0);
      ctx.stroke();
      void a;
    }
    ctx.restore();

    // Deep pupil
    ctx.fillStyle = '#070709';
    ctx.beginPath();
    ctx.arc(cx, cy, 34, 0, Math.PI * 2);
    ctx.fill();

    // Primary catchlight
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.ellipse(cx - 18, cy - 20, 11, 8, -0.5, 0, Math.PI * 2);
    ctx.fill();

    // Secondary micro catchlight
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(cx + 15, cy + 16, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 12, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createFabricTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
      for (let x = 0; x < size; x += 2) {
        const checker = ((x + y) / 2) % 2 === 0;
        const n = checker ? 136 : 120;
        ctx.fillStyle = `rgb(${n},${n},${n})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildRoundedFrameShape(w: number, h: number, r: number, thickness: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const outer = new THREE.Shape();
  outer.moveTo(-hw + r, -hh);
  outer.lineTo(hw - r, -hh);
  outer.quadraticCurveTo(hw, -hh, hw, -hh + r);
  outer.lineTo(hw, hh - r);
  outer.quadraticCurveTo(hw, hh, hw - r, hh);
  outer.lineTo(-hw + r, hh);
  outer.quadraticCurveTo(-hw, hh, -hw, hh - r);
  outer.lineTo(-hw, -hh + r);
  outer.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const iw = hw - thickness;
  const ih = hh - thickness;
  const ir = Math.max(0.01, r - thickness * 0.6);
  const hole = new THREE.Path();
  hole.moveTo(-iw + ir, -ih);
  hole.lineTo(iw - ir, -ih);
  hole.quadraticCurveTo(iw, -ih, iw, -ih + ir);
  hole.lineTo(iw, ih - ir);
  hole.quadraticCurveTo(iw, ih, iw - ir, ih);
  hole.lineTo(-iw + ir, ih);
  hole.quadraticCurveTo(-iw, ih, -iw, ih - ir);
  hole.lineTo(-iw, -ih + ir);
  hole.quadraticCurveTo(-iw, -ih, -iw + ir, -ih);
  outer.holes.push(hole);
  return outer;
}

function buildSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.46, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Subtle vertical elongation for graceful stylized proportion
    y *= 1.14;
    // Slight cranial depth
    z *= 1.03;

    // Taper smoothly toward chin and sculpt gentle cheek softness
    if (y < 0) {
      const t = Math.min(1, Math.abs(y) / 0.52);
      const jawNarrow = 1 - t * 0.28;
      x *= jawNarrow;
      if (z > 0) {
        // Gentle forward chin balance
        z += t * 0.03 * Math.cos(Math.min(1, Math.abs(x) / 0.35) * (Math.PI / 2));
      } else {
        z *= 1 - t * 0.14;
      }
    } else {
      // Softly rounded forehead
      const t = Math.min(1, y / 0.52);
      x *= 1 - t * 0.04;
    }

    // Subtle cheek volume right around eye-to-midface zone
    const cheekBand = Math.exp(-Math.pow((y + 0.05) / 0.18, 2));
    if (z > 0.1) {
      z += cheekBand * 0.018 * Math.exp(-Math.pow((Math.abs(x) - 0.18) / 0.16, 2));
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

export function buildCharacter(maxAnisotropy: number): CharacterRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const irisColorTex = createIrisTexture(maxAnisotropy, false);
  const irisBwTex = createIrisTexture(maxAnisotropy, true);
  const shadowTex = createContactShadowTexture(maxAnisotropy);
  const fabricBumpTex = createFabricTexture(maxAnisotropy);
  disposables.push(irisColorTex, irisBwTex, shadowTex, fabricBumpTex);

  // Materials (calibrated roughness/metalness contrast across adjacent parts)
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xdca480,
    roughness: 0.48,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1b1d24,
    roughness: 0.78,
    metalness: 0.04,
  });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x1c2536,
    roughness: 0.84,
    metalness: 0.06,
    bumpMap: fabricBumpTex,
    bumpScale: 0.008,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0xe5e9f0,
    roughness: 0.72,
    metalness: 0.02,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.25,
    metalness: 0.68,
  });
  const metalTrimMat = new THREE.MeshStandardMaterial({
    color: 0x9aa4b2,
    roughness: 0.22,
    metalness: 0.88,
  });
  const pedestalMat = new THREE.MeshStandardMaterial({
    color: 0x121722,
    roughness: 0.36,
    metalness: 0.32,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    map: irisColorTex,
    roughness: 0.16,
    metalness: 0.04,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x5c6f8e,
    roughness: 0.24,
    metalness: 0.85,
    transparent: true,
    opacity: 0.68,
  });
  const mouthMat = new THREE.MeshStandardMaterial({
    color: 0x8f5642,
    roughness: 0.56,
    metalness: 0.0,
  });
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.55,
  });
  disposables.push(
    skinMat,
    hairMat,
    jacketMat,
    shirtMat,
    accentMat,
    metalTrimMat,
    pedestalMat,
    eyeMat,
    lensMat,
    ringMat,
    mouthMat,
    shadowMat,
  );

  // Soft grounded contact shadow plane
  const shadowGeo = new THREE.PlaneGeometry(3.2, 3.2);
  disposables.push(shadowGeo);
  const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.26;
  root.add(shadowPlane);

  // Architectural stepped pedestal base (LatheGeometry)
  const pedProfile = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.96, 0),
    new THREE.Vector2(0.96, 0.08),
    new THREE.Vector2(0.89, 0.14),
    new THREE.Vector2(0.82, 0.16),
    new THREE.Vector2(0.79, 0.22),
    new THREE.Vector2(0.001, 0.22),
  ];
  const pedGeo = new THREE.LatheGeometry(pedProfile, 48);
  disposables.push(pedGeo);
  const pedestal = new THREE.Mesh(pedGeo, pedestalMat);
  pedestal.position.y = -1.24;
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  root.add(pedestal);

  // Pedestal brushed metal chamfer ring
  const trimRingGeo = new THREE.TorusGeometry(0.87, 0.016, 12, 64);
  disposables.push(trimRingGeo);
  const trimRing = new THREE.Mesh(trimRingGeo, metalTrimMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = -1.1;
  root.add(trimRing);

  // Subtle decorative orbital ring behind the bust
  const orbitRingGeo = new THREE.TorusGeometry(1.38, 0.012, 12, 96);
  disposables.push(orbitRingGeo);
  const orbitRing = new THREE.Mesh(orbitRingGeo, ringMat);
  orbitRing.position.set(0, 0.15, -0.35);
  orbitRing.rotation.set(0.32, -0.25, 0.18);
  root.add(orbitRing);

  // Three refined geometric satellites drifting gently around the back
  const satellites: THREE.Group[] = [];
  const satConfigs = [
    { pos: [-1.22, 0.72, -0.45], scale: 0.11, kind: 'octa' },
    { pos: [1.26, 0.36, -0.38], scale: 0.095, kind: 'box' },
    { pos: [-1.05, -0.38, 0.18], scale: 0.085, kind: 'torus' },
  ] as const;

  const octaGeo = new THREE.OctahedronGeometry(1, 0);
  const boxGeo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
  const satTorusGeo = new THREE.TorusGeometry(0.95, 0.24, 12, 24);
  disposables.push(octaGeo, boxGeo, satTorusGeo);

  satConfigs.forEach((cfg, idx) => {
    const g = new THREE.Group();
    const mat = idx === 1 ? accentMat : metalTrimMat;
    const mesh = new THREE.Mesh(
      cfg.kind === 'octa' ? octaGeo : cfg.kind === 'box' ? boxGeo : satTorusGeo,
      mat,
    );
    mesh.scale.setScalar(cfg.scale);
    mesh.castShadow = true;
    g.add(mesh);
    g.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    g.userData.basePos = new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    g.userData.phase = idx * 2.1;
    satellites.push(g);
    root.add(g);
  });

  // Torso pivot anchored right above pedestal top
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = -1.04;
  root.add(torsoPivot);

  // Main jacket torso sculpted via LatheGeometry
  const torsoProfile = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.58, 0.16),
    new THREE.Vector2(0.62, 0.44),
    new THREE.Vector2(0.68, 0.68),
    new THREE.Vector2(0.56, 0.84),
    new THREE.Vector2(0.28, 0.92),
    new THREE.Vector2(0.2, 0.95),
    new THREE.Vector2(0.001, 0.95),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoProfile, 40);
  torsoGeo.scale(1.18, 1.0, 0.72);
  disposables.push(torsoGeo);
  const torsoMesh = new THREE.Mesh(torsoGeo, jacketMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoPivot.add(torsoMesh);

  // Rounded shoulder caps for crisp tailored silhouette
  const shoulderGeo = new THREE.SphereGeometry(0.28, 24, 20);
  disposables.push(shoulderGeo);
  [-1, 1].forEach((side) => {
    const sh = new THREE.Mesh(shoulderGeo, jacketMat);
    sh.position.set(side * 0.68, 0.66, -0.02);
    sh.scale.set(0.95, 1.08, 0.98);
    sh.castShadow = true;
    sh.receiveShadow = true;
    torsoPivot.add(sh);

    // Upper sleeve taper resting gently downward
    const sleeveGeo = new THREE.CapsuleGeometry(0.19, 0.36, 12, 20);
    disposables.push(sleeveGeo);
    const sleeve = new THREE.Mesh(sleeveGeo, jacketMat);
    sleeve.position.set(side * 0.79, 0.34, 0.01);
    sleeve.rotation.z = side * -0.18;
    sleeve.castShadow = true;
    torsoPivot.add(sleeve);
  });

  // Inner crisp shirt V-front & crew collar
  const shirtGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.28, 28);
  disposables.push(shirtGeo);
  const innerShirt = new THREE.Mesh(shirtGeo, shirtMat);
  innerShirt.position.set(0, 0.84, 0.14);
  innerShirt.rotation.x = 0.25;
  innerShirt.scale.set(1.0, 1.0, 0.56);
  torsoPivot.add(innerShirt);

  // Structured jacket collar rim
  const collarGeo = new THREE.TorusGeometry(0.265, 0.058, 16, 36, Math.PI * 1.62);
  disposables.push(collarGeo);
  const collar = new THREE.Mesh(collarGeo, jacketMat);
  collar.rotation.x = Math.PI / 2 + 0.12;
  collar.rotation.z = Math.PI * 0.69;
  collar.position.set(0, 0.91, -0.01);
  collar.scale.set(1.08, 0.9, 1.0);
  collar.castShadow = true;
  torsoPivot.add(collar);

  // Minimal center zipper seam & metallic pull tab
  const seamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, 0.42),
    new THREE.Vector3(0, 0.38, 0.46),
    new THREE.Vector3(0, 0.72, 0.39),
  ]);
  const seamGeo = new THREE.TubeGeometry(seamCurve, 20, 0.01, 8, false);
  disposables.push(seamGeo);
  const seam = new THREE.Mesh(seamGeo, metalTrimMat);
  torsoPivot.add(seam);

  // Subtle geometric chest lapel pin (brand accent)
  const pinGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.02, 24);
  disposables.push(pinGeo);
  const lapelPin = new THREE.Mesh(pinGeo, accentMat);
  lapelPin.rotation.x = Math.PI / 2 - 0.16;
  lapelPin.rotation.z = 0.12;
  lapelPin.position.set(0.32, 0.66, 0.44);
  torsoPivot.add(lapelPin);

  // Neck cylinder
  const neckGeo = new THREE.CylinderGeometry(0.165, 0.195, 0.32, 28);
  disposables.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.set(0, 1.02, 0);
  neck.castShadow = true;
  torsoPivot.add(neck);

  // Head pivot anchored at top of neck
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.18, 0.02);
  torsoPivot.add(headPivot);

  // Sculpted head mesh
  const headGeo = buildSculptedHeadGeometry();
  disposables.push(headGeo);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.y = 0.3;
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headPivot.add(headMesh);

  // Sculpted ears
  const earGeo = new THREE.SphereGeometry(0.105, 18, 16);
  disposables.push(earGeo);
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.435, 0.28, -0.02);
    ear.scale.set(0.45, 1.12, 0.78);
    ear.rotation.z = side * -0.14;
    ear.castShadow = true;
    headPivot.add(ear);
  });

  // Gentle nose sculpture
  const noseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.36, 0.46),
    new THREE.Vector3(0, 0.26, 0.515),
    new THREE.Vector3(0, 0.22, 0.49),
  ]);
  const noseGeo = new THREE.TubeGeometry(noseCurve, 12, 0.044, 14, false);
  disposables.push(noseGeo);
  const nose = new THREE.Mesh(noseGeo, skinMat);
  nose.scale.set(0.9, 1.0, 1.05);
  nose.castShadow = true;
  headPivot.add(nose);

  // Friendly subtle smiling mouth
  const mouthCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.1, 0.11, 0.425),
    new THREE.Vector3(0, 0.085, 0.455),
    new THREE.Vector3(0.1, 0.11, 0.425),
  ]);
  const mouthGeo = new THREE.TubeGeometry(mouthCurve, 16, 0.014, 10, false);
  disposables.push(mouthGeo);
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  headPivot.add(mouth);

  // Eyes + Eyelids + Eyebrows
  const eyeGeo = new THREE.SphereGeometry(0.088, 28, 22);
  const lidGeo = new THREE.SphereGeometry(0.095, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56);
  const browGeo = new THREE.CapsuleGeometry(0.021, 0.11, 6, 12);
  disposables.push(eyeGeo, lidGeo, browGeo);

  const createEyeAssembly = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.165, 0.335, 0.395);

    const eyeball = new THREE.Mesh(eyeGeo, eyeMat);
    // Align sphere texture pole toward +Z
    eyeball.rotation.y = -Math.PI / 2;
    pivot.add(eyeball);

    const upperLid = new THREE.Mesh(lidGeo, skinMat);
    upperLid.position.copy(pivot.position);
    upperLid.rotation.x = -Math.PI * 0.56; // Tucked cleanly behind brow (open)
    headPivot.add(upperLid);

    const lowerLid = new THREE.Mesh(lidGeo, skinMat);
    lowerLid.position.copy(pivot.position);
    lowerLid.rotation.x = Math.PI * 1.48; // Flipped beneath eye and tucked back (open)
    headPivot.add(lowerLid);

    const brow = new THREE.Mesh(browGeo, hairMat);
    brow.position.set(side * 0.168, 0.465, 0.428);
    brow.rotation.z = Math.PI / 2 + side * -0.07;
    brow.scale.set(1.0, 1.0, 0.68);
    headPivot.add(brow);

    headPivot.add(pivot);
    return { pivot, upperLid, lowerLid, brow };
  };

  const leftEye = createEyeAssembly(-1);
  const rightEye = createEyeAssembly(1);

  // Sleek modern optical glasses
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.332, 0.49);
  headPivot.add(glassesGroup);

  const frameShape = buildRoundedFrameShape(0.265, 0.19, 0.055, 0.022);
  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
  });
  const lensGeo = new THREE.PlaneGeometry(0.225, 0.15);
  const bridgeGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.085, 10);
  disposables.push(frameGeo, lensGeo, bridgeGeo);

  [-1, 1].forEach((side) => {
    const rim = new THREE.Mesh(frameGeo, metalTrimMat);
    rim.position.set(side * 0.165, 0, -0.01);
    rim.rotation.y = side * -0.06;
    rim.castShadow = true;
    glassesGroup.add(rim);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(side * 0.165, 0, 0.004);
    lens.rotation.y = side * -0.06;
    lens.renderOrder = 4;
    glassesGroup.add(lens);

    // Temple arm sweeping gently back to ear
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.295, 0.03, -0.01),
      new THREE.Vector3(side * 0.425, 0.03, -0.22),
      new THREE.Vector3(side * 0.438, -0.01, -0.49),
    ]);
    const armGeo = new THREE.TubeGeometry(armCurve, 14, 0.011, 8, false);
    disposables.push(armGeo);
    const arm = new THREE.Mesh(armGeo, metalTrimMat);
    glassesGroup.add(arm);
  });

  const bridge = new THREE.Mesh(bridgeGeo, metalTrimMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.035, 0.008);
  glassesGroup.add(bridge);

  // Stylized multi-layered swept hair
  const hairGroup = new THREE.Group();
  headPivot.add(hairGroup);

  const hairCapGeo = new THREE.SphereGeometry(0.49, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.62);
  disposables.push(hairCapGeo);
  const hairCap = new THREE.Mesh(hairCapGeo, hairMat);
  hairCap.position.set(0, 0.34, -0.03);
  hairCap.scale.set(1.01, 1.07, 1.06);
  hairCap.rotation.x = -0.34;
  hairCap.castShadow = true;
  hairGroup.add(hairCap);

  // Sculpted volume back-wrap hair shell
  const backHairGeo = new THREE.SphereGeometry(0.46, 32, 24);
  disposables.push(backHairGeo);
  const backHair = new THREE.Mesh(backHairGeo, hairMat);
  backHair.position.set(0, 0.26, -0.14);
  backHair.scale.set(0.95, 1.0, 0.85);
  hairGroup.add(backHair);

  // Swept front hair tufts for sharp charismatic silhouette
  const tuftSpecs = [
    { pos: [-0.22, 0.69, 0.22], rot: [0.22, -0.3, 0.45], scale: [0.18, 0.14, 0.26] },
    { pos: [-0.04, 0.77, 0.24], rot: [0.1, -0.15, 0.25], scale: [0.24, 0.16, 0.29] },
    { pos: [0.16, 0.76, 0.21], rot: [0.18, 0.18, -0.22], scale: [0.21, 0.15, 0.27] },
    { pos: [0.3, 0.66, 0.16], rot: [0.25, 0.4, -0.58], scale: [0.16, 0.12, 0.24] },
    { pos: [-0.39, 0.48, 0.08], rot: [0.05, 0, 0.22], scale: [0.11, 0.22, 0.2] },
    { pos: [0.39, 0.48, 0.08], rot: [0.05, 0, -0.22], scale: [0.11, 0.22, 0.2] },
  ];
  const tuftGeo = new THREE.SphereGeometry(1, 20, 16);
  disposables.push(tuftGeo);
  tuftSpecs.forEach((t) => {
    const tuft = new THREE.Mesh(tuftGeo, hairMat);
    tuft.position.set(t.pos[0], t.pos[1], t.pos[2]);
    tuft.rotation.set(t.rot[0], t.rot[1], t.rot[2]);
    tuft.scale.set(t.scale[0], t.scale[1], t.scale[2]);
    tuft.castShadow = true;
    hairGroup.add(tuft);
  });

  // Theme application handler
  const applyTheme = (theme: ThemeMode) => {
    if (theme === 'bw') {
      skinMat.color.setHex(0xe8e8ea);
      skinMat.roughness = 0.56;
      hairMat.color.setHex(0x141416);
      hairMat.roughness = 0.84;
      jacketMat.color.setHex(0x1e1e22);
      shirtMat.color.setHex(0xf4f4f5);
      accentMat.color.setHex(0xffffff);
      metalTrimMat.color.setHex(0x27272a);
      pedestalMat.color.setHex(0x0d0d0f);
      ringMat.color.setHex(0x27272a);
      ringMat.opacity = 0.4;
      mouthMat.color.setHex(0x4f4f55);
      lensMat.color.setHex(0xffffff);
      lensMat.opacity = 0.1;
      shadowMat.opacity = 0.26;
      eyeMat.map = irisBwTex;
      eyeMat.needsUpdate = true;

      return {
        bgHex: 0xf7f7f7,
        fogHex: 0xf7f7f7,
        keyColor: 0xffffff,
        fillColor: 0xd4d4d8,
        rimColor: 0xffffff,
        keyIntensity: 2.3,
        fillIntensity: 0.9,
        rimIntensity: 1.5,
        hemiSky: 0xffffff,
        hemiGround: 0xa1a1aa,
        hemiIntensity: 1.0,
      };
    }

    if (theme === 'light') {
      skinMat.color.setHex(0xdca480);
      skinMat.roughness = 0.48;
      hairMat.color.setHex(0x1d2028);
      hairMat.roughness = 0.78;
      jacketMat.color.setHex(0x1e293b);
      shirtMat.color.setHex(0xf8fafc);
      accentMat.color.setHex(0x1d4ed8);
      metalTrimMat.color.setHex(0x334155);
      pedestalMat.color.setHex(0xe2e8f0);
      ringMat.color.setHex(0x64748b);
      ringMat.opacity = 0.42;
      mouthMat.color.setHex(0x8f5642);
      lensMat.color.setHex(0xe0f2fe);
      lensMat.opacity = 0.16;
      shadowMat.opacity = 0.28;
      eyeMat.map = irisColorTex;
      eyeMat.needsUpdate = true;

      return {
        bgHex: 0xf5f6f8,
        fogHex: 0xf5f6f8,
        keyColor: 0xfff5e8,
        fillColor: 0xdbeafe,
        rimColor: 0xffffff,
        keyIntensity: 2.25,
        fillIntensity: 0.85,
        rimIntensity: 1.4,
        hemiSky: 0xeef2f6,
        hemiGround: 0xcbd5e1,
        hemiIntensity: 1.05,
      };
    }

    // Default: Dark studio mode
    skinMat.color.setHex(0xdca480);
    skinMat.roughness = 0.48;
    hairMat.color.setHex(0x181a22);
    hairMat.roughness = 0.78;
    jacketMat.color.setHex(0x192335);
    shirtMat.color.setHex(0xe6ebf3);
    accentMat.color.setHex(0x3b82f6);
    metalTrimMat.color.setHex(0xa8b3c4);
    pedestalMat.color.setHex(0x111722);
    ringMat.color.setHex(0x647ea8);
    ringMat.opacity = 0.6;
    mouthMat.color.setHex(0x8f5642);
    lensMat.color.setHex(0xdbeafe);
    lensMat.opacity = 0.14;
    shadowMat.opacity = 0.56;
    eyeMat.map = irisColorTex;
    eyeMat.needsUpdate = true;

    return {
      bgHex: 0x090c11,
      fogHex: 0x090c11,
      keyColor: 0xfff0dc,
      fillColor: 0x8bb6f2,
      rimColor: 0x6fa8ff,
      keyIntensity: 2.6,
      fillIntensity: 0.9,
      rimIntensity: 1.85,
      hemiSky: 0x9ab8e6,
      hemiGround: 0x1a2030,
      hemiIntensity: 0.72,
    };
  };

  return {
    root,
    torsoPivot,
    headPivot,
    leftEyePivot: leftEye.pivot,
    rightEyePivot: rightEye.pivot,
    leftUpperLid: leftEye.upperLid,
    rightUpperLid: rightEye.upperLid,
    leftLowerLid: leftEye.lowerLid,
    rightLowerLid: rightEye.lowerLid,
    leftBrow: leftEye.brow,
    rightBrow: rightEye.brow,
    mouth,
    orbitRing,
    satellites,
    shadowPlane,
    applyTheme,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
