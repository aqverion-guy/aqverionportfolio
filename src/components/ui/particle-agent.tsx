"use client";

/*
 * Particle Agent (Spider-Verse Edition): a faceless figure made of particles
 * rendered in Spider Crimson (#E62429), Electric Blue (#1E6BFF), and Neon
 * White (#F5F7FF) dual-rim lighting.
 *
 * Plain WebGL, no 3D library, no dependencies beyond React.
 * The head follows the cursor while idle and holds still (or softens) in
 * active states so each pattern reads clearly. Click to trigger a Spider-Sense
 * ripple and particle burst.
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* ───────────────────────────── Shapes ───────────────────────────── */

interface Shape {
  pos: Float32Array;
  nor: Float32Array;
}

type Vec3 = [number, number, number];

/** Seeded, so every visit draws the same figure. */
function mulberry(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Smoothstep; works with the edges in either order. */
function smooth(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** A max() that rounds the crease where two profiles meet. */
function smoothMax(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.max(a, b) + h * h * k * 0.25;
}

function normalize(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

function collect(count: number, each: (i: number) => [Vec3, Vec3]): Shape {
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const [p, n] = each(i);
    pos.set(p, i * 3);
    nor.set(n, i * 3);
  }
  return { pos, nor };
}

/* ───────────────────────────── Bust ───────────────────────────── */

const BUST_TOP = 1;
const BUST_BOTTOM = -1.1;
const BUST_LIFT = 0.05;

const NECK = 0.16;
const SHOULDER = 1.0;
const COLLAR = -0.1;

function section(y: number) {
  const t = (y - 0.5) / 0.5;
  let hx = 0;
  let hz = 0;
  if (Math.abs(t) < 1) {
    const c = Math.sqrt(1 - t * t);
    hx = 0.37 * c * (1 + 0.3 * t);
    hz = 0.42 * c * (1 + 0.2 * t);
  }

  let bx = 0;
  let bz = 0;
  if (y < 0.3) {
    const slope = NECK + (COLLAR - y) * 1.9;
    bx = -smoothMax(-smoothMax(NECK, slope, 0.16), -SHOULDER, 0.3);
    bz = NECK + 0.14 * smooth(COLLAR, COLLAR - 0.5, y);
  }

  return {
    rx: smoothMax(hx, bx, 0.03),
    rz: smoothMax(hz, bz, 0.03),
    cz: -0.03 + 0.07 * smooth(-0.1, 0.25, y),
    n: 2 + 0.6 * smooth(COLLAR - 0.05, COLLAR - 0.55, y),
  };
}

function bustPoint(y: number, theta: number): Vec3 {
  const { rx, rz, cz, n } = section(y);
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const e = 2 / n;
  return [
    rx * Math.sign(c) * Math.abs(c) ** e,
    y,
    cz + rz * Math.sign(s) * Math.abs(s) ** e,
  ];
}

function buildBust(count: number): Shape {
  const rand = mulberry(7);

  const STEPS = 600;
  const dy = (BUST_TOP - BUST_BOTTOM) / STEPS;
  const cdf = new Float32Array(STEPS);
  let total = 0;
  for (let i = 0; i < STEPS; i++) {
    const a = section(BUST_TOP - i * dy);
    const b = section(BUST_TOP - (i + 1) * dy);
    const girth = a.rx + a.rz + b.rx + b.rz;
    const slope = Math.hypot(dy, (b.rx + b.rz - a.rx - a.rz) / 2);
    total += girth * slope;
    cdf[i] = total;
  }

  const EPS = 0.004;

  return collect(count, () => {
    const pick = rand() * total;
    let lo = 0;
    let hi = STEPS - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < pick) lo = mid + 1;
      else hi = mid;
    }
    const y = BUST_TOP - (lo + rand()) * dy;

    const { rx, rz } = section(y);
    const big = Math.max(rx, rz) || 1;
    let theta = 0;
    for (let tries = 0; tries < 12; tries++) {
      theta = rand() * Math.PI * 2;
      const speed = Math.hypot(rx * Math.sin(theta), rz * Math.cos(theta));
      if (rand() * big <= speed) break;
    }

    const p = bustPoint(y, theta);

    const a = bustPoint(y, theta + EPS);
    const b = bustPoint(y, theta - EPS);
    const c = bustPoint(y + EPS, theta);
    const d = bustPoint(y - EPS, theta);
    const tu: Vec3 = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const tv: Vec3 = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
    let n = normalize([
      tu[1] * tv[2] - tu[2] * tv[1],
      tu[2] * tv[0] - tu[0] * tv[2],
      tu[0] * tv[1] - tu[1] * tv[0],
    ]);
    const out =
      p[0] * n[0] +
      (Math.max(0, y - 0.5) + 0.05) * n[1] +
      (p[2] - section(y).cz) * n[2];
    if (out < 0) n = [-n[0], -n[1], -n[2]];

    p[1] += BUST_LIFT;
    return [p, n];
  });
}

/* ───────────────────────────── Eyes ───────────────────────────── */

const EYE = {
  x: 0.15,
  y: BUST_LIFT + 0.47,
  halfWidth: 0.066,
  halfHeight: 0.026,
  cant: 0.012,
};

interface EyeShapeData extends Shape {
  uv: Float32Array;
}

function buildEyes(count: number): EyeShapeData {
  const rand = mulberry(83);
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const uv = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const side = i % 2 === 0 ? 1 : -1;

    let u = 0;
    let v = 0;
    do {
      u = rand() * 2 - 1;
      v = rand() * 2 - 1;
    } while (u * u + v * v > 1);

    const env = Math.sqrt(Math.max(0, 1 - u * u));
    const upperEnv = env * (1 + 0.14 * u);
    const lowerEnv = env * (1 - 0.08 * u);
    const tV = (v / Math.max(0.02, env)) * 0.5 + 0.5;
    const shapedV = lowerEnv * -1 + (upperEnv - lowerEnv * -1) * tV;

    const x = side * (EYE.x + u * EYE.halfWidth);
    const y = EYE.y + shapedV * EYE.halfHeight + EYE.cant * u;

    const { rx, rz, cz, n } = section(y - BUST_LIFT);
    const fx = Math.min(0.999, Math.abs(x) / rx);
    const depth = (1 - fx ** n) ** (1 / n);
    const z = cz + rz * depth + 0.007;

    pos.set([x, y, z], i * 3);
    nor.set(normalize([x / (rx * rx), 0, (rz * depth) / (rz * rz)]), i * 3);
    uv.set([u, v, side, Math.hypot(u, v)], i * 4);
  }

  return { pos, nor, uv };
}

/* ───────────────────────────── Engine ───────────────────────────── */

type FigureState =
  | "idle"
  | "listening"
  | "thinking"
  | "research"
  | "review"
  | "analyse"
  | "voice"
  | "reading"
  | "halo"
  | "speaking"
  | "error"
  | "asleep"
  | "streaming"
  | "greeting"
  | "excited"
  | "success"
  | "uploading"
  | "downloading"
  | "executing"
  | "connecting"
  | "waking";

const HUG_CUT = -0.72;
const HUG_GAIN = 1;

const VERT = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute vec3 aSeed;
attribute float aKind;
attribute vec3 aArm;
attribute vec4 aEye;

uniform vec2 uCenter;
uniform vec2 uScale;
uniform float uSize;
uniform float uTime;

uniform vec2 uBody;
uniform vec3 uBodyShift;
uniform vec2 uHead;
uniform float uRoll;
uniform vec3 uPointer;
uniform vec2 uRipple;

uniform float uListen;
uniform float uThink;
uniform float uGrid;
uniform float uRows;
uniform float uBars;
uniform float uVoice;
uniform float uEyes;
uniform float uHalo;
uniform float uHaloStyle;
uniform float uSpeak;
uniform float uGlitch;
uniform float uSleep;
uniform float uShed;
uniform float uLevel;
uniform vec2 uMouth;

// Expressive 3D eye lens uniforms
uniform vec2 uEyeLookL;
uniform vec2 uEyeLookR;
uniform vec4 uEyeShapeL; // (widthScale, topScale, botScale, blink)
uniform vec4 uEyeShapeR; // (widthScale, topScale, botScale, blink)
uniform vec2 uEyeTilt;   // (browTiltL, browTiltR): + focused, - arched
uniform float uEyeOpen;  // overall wakefulness 0..1

uniform vec4 uArmA0;
uniform vec4 uArmA1;
uniform vec4 uArmB0;
uniform vec4 uArmB1;
uniform vec4 uArmC0;
uniform vec4 uArmC1;
uniform vec4 uRect0;
uniform vec4 uRect1;
uniform vec4 uOcc;
uniform vec2 uOccOn;
uniform vec4 uHug;
uniform vec3 uHugOn;
uniform vec3 uHugFlow;
uniform float uPx;
uniform float uDpr;
uniform float uDensity;

varying float vAlpha;
varying vec3 vColor;

const float CAMERA = 5.0;
const float CHIN = ${BUST_LIFT.toFixed(3)};
const float HUG_CUT = ${HUG_CUT.toFixed(3)};
const float HUG_SINK = 0.3;
uniform float uHugGain;
const vec2 EYE = vec2(${EYE.x.toFixed(3)}, ${EYE.y.toFixed(3)});
const vec2 EYE_HALF = vec2(${EYE.halfWidth.toFixed(3)}, ${EYE.halfHeight.toFixed(3)});
const float EYE_CANT = ${EYE.cant.toFixed(3)};

// Spider-Verse palette
const vec3 SPIDER_CRIMSON = vec3(0.902, 0.141, 0.161);   // #E62429
const vec3 SPIDER_BLUE    = vec3(0.118, 0.420, 1.000);   // #1E6BFF
const vec3 SPIDER_WHITE   = vec3(0.961, 0.969, 1.000);   // #F5F7FF

float hash(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

vec2 roundRect(float s, vec4 r, float k) {
  vec2 c = vec2(r.x + r.z, r.y + r.w) * 0.5;
  vec2 h = max(vec2(r.z - r.x, r.y - r.w) * 0.5, vec2(0.0001));
  k = min(k, min(h.x, h.y));
  float sx = h.x - k;
  float sy = h.y - k;
  float arc = 1.5708 * k;
  float total = 4.0 * sx + 4.0 * sy + 4.0 * arc;
  float d = fract(s) * total;
  float e1 = sy;
  float e2 = e1 + arc;
  float e3 = e2 + 2.0 * sx;
  float e4 = e3 + arc;
  float e5 = e4 + 2.0 * sy;
  float e6 = e5 + arc;
  float e7 = e6 + 2.0 * sx;
  float e8 = e7 + arc;
  vec2 q = vec2(-h.x, -sy + d - e8);
  if (d < e1) q = vec2(-h.x, d);
  else if (d < e2) q = vec2(-sx, sy) + k * vec2(cos(3.1416 - (d - e1) / k), sin(3.1416 - (d - e1) / k));
  else if (d < e3) q = vec2(-sx + d - e2, h.y);
  else if (d < e4) q = vec2(sx, sy) + k * vec2(cos(1.5708 - (d - e3) / k), sin(1.5708 - (d - e3) / k));
  else if (d < e5) q = vec2(h.x, sy - (d - e4));
  else if (d < e6) q = vec2(sx, -sy) + k * vec2(cos(-(d - e5) / k), sin(-(d - e5) / k));
  else if (d < e7) q = vec2(sx - (d - e6), -h.y);
  else if (d < e8) q = vec2(-sx, -sy) + k * vec2(cos(-1.5708 - (d - e7) / k), sin(-1.5708 - (d - e7) / k));
  return c + q;
}

vec3 turn(vec3 v, vec2 by) {
  float cy = cos(by.x);
  float sy = sin(by.x);
  float cp = cos(by.y);
  float sp = sin(by.y);
  vec3 a = vec3(cy * v.x + sy * v.z, v.y, -sy * v.x + cy * v.z);
  return vec3(a.x, cp * a.y - sp * a.z, sp * a.y + cp * a.z);
}

void main() {
  vec3 n0 = normalize(aNor + 0.0001);

  float surface = 1.0 - step(0.5, aKind);
  float isEye = step(0.5, aKind) * (1.0 - step(1.5, aKind));
  float isRing = step(1.5, aKind) * (1.0 - step(2.5, aKind));
  float isTube = step(2.5, aKind) * (1.0 - step(3.5, aKind));
  float isHand = step(3.5, aKind);
  float isLimb = isTube + isHand;

  float hy = aPos.y - CHIN;
  float head = smoothstep(0.08, 0.26, hy);
  float front = smoothstep(0.0, 0.6, n0.z);
  float around = atan(aPos.x, aPos.z);

  float glow = 0.0;
  float lift = 0.0;

  // LISTENING
  glow += uListen * head * front * 0.16;

  // RIPPLE (Spider-Sense pulse)
  float reach = distance(aPos, vec3(0.0, CHIN + 0.5, 0.35));
  float ring = exp(-pow((reach - uRipple.x * 1.7) * 8.0, 2.0)) * exp(-uRipple.x * 2.2) * uRipple.y;
  glow += ring * 0.85;
  lift += ring * 0.055;

  // THINKING
  float band = floor(hy * 10.0);
  float speed = (hash(band) - 0.5) * 5.0;
  float streak = pow(0.5 + 0.5 * sin(around * 2.0 + uTime * speed + hash(band + 7.0) * 6.283), 5.0);
  float climb = pow(0.5 + 0.5 * sin(aPos.y * 7.0 - uTime * 4.5), 10.0);
  glow += uThink * mix(climb * 0.55, streak * 1.1, head);
  lift += uThink * head * streak * 0.035 * (0.5 + aSeed.z);

  // RESEARCH
  float lat = smoothstep(0.9, 1.0, abs(sin(hy * 22.0)));
  float lon = smoothstep(0.9, 1.0, abs(sin(around * 4.0 + uTime * 0.5)));
  glow += uGrid * max(lat, lon) * mix(0.35, 1.0, head) * 0.9;

  // REVIEW
  float row = floor(aPos.y * 14.0);
  float inked = step(fract(aPos.y * 14.0), 0.3) * step(0.12, hash(row + 3.0));
  float belowChin = CHIN - aPos.y;
  float pageHalf = max(
    0.4 * smoothstep(0.1, -0.05, belowChin),
    clamp(0.16 + (belowChin - 0.1) * 1.9, 0.2, 1.0)
  );
  float across = mix(aPos.x / (pageHalf * 1.8), around / 3.7, head) + 0.5;
  float text = inked * step(0.0, across) * step(across, 0.7 + 0.3 * hash(row));
  float page = mix(front, smoothstep(-0.45, 0.0, n0.z), head);
  float pass = min(fract(uTime * 0.28) / 0.6, 1.0);
  float beamY = 1.15 - pass * 2.4;
  float beam = exp(-pow((aPos.y - beamY) * 14.0, 2.0));
  float ink = mix(0.62, 0.34, head);
  glow += uRows * page * (text * smoothstep(beamY, beamY + 0.05, aPos.y) * ink + beam * 0.5);

  // ANALYSE
  float cell = aPos.x * 8.0 + 0.5;
  float level = -1.0 + (0.45 + 0.55 * (0.5 + 0.5 * sin(uTime * 1.6 + hash(floor(cell)) * 6.283))) * 2.0;
  float inColumn = step(0.18, fract(cell));
  float cap = exp(-pow((aPos.y - level) * 18.0, 2.0));
  glow += uBars * front * inColumn * (step(aPos.y, level) * 0.4 + cap * 0.9);

  // VOICE
  float heard = distance(vec3(abs(aPos.x), aPos.yz), vec3(0.34, CHIN + 0.5, 0.0));
  float spread = pow(0.5 + 0.5 * sin(heard * 26.0 - uTime * 6.0), 4.0) * exp(-heard * 0.9);
  float entry = exp(-heard * heard * 40.0);
  glow += uVoice * (spread * (1.1 + uLevel * 1.5) + entry * (0.4 + uLevel * 0.9));
  lift += uVoice * spread * uLevel * 0.08;

  // EXPRESSIVE 3D EYES & SPIDER-VERSE LENS MORPHING
  vec3 home = aPos;
  float eyeVis = uEyeOpen;
  float eyeCore = 1.0;
  float socketShade = 1.0;

  if (isEye > 0.5) {
    float eu = aEye.x;
    float ev = aEye.y;
    float eSide = aEye.z;
    float isRightEye = step(0.0, eSide);

    vec2 eLook = mix(uEyeLookL, uEyeLookR, isRightEye);
    vec4 eShape = mix(uEyeShapeL, uEyeShapeR, isRightEye);
    float eTilt = mix(uEyeTilt.x, uEyeTilt.y, isRightEye);

    float env = sqrt(max(0.0004, 1.0 - eu * eu));
    float tV = clamp(ev / max(0.02, env), -1.0, 1.0) * 0.5 + 0.5;

    // Rest reference position so initial particle assembly & click bursts stay exact
    float restTop = env * (1.0 + 0.14 * eu);
    float restBot = env * (1.0 - 0.08 * eu);
    float restV = mix(-restBot, restTop, tV);
    float restX = eSide * (EYE.x + eu * EYE_HALF.x);
    float restY = EYE.y + restV * EYE_HALF.y + EYE_CANT * eu;
    float tRest = clamp((restY - CHIN - 0.5) * 2.0, -0.92, 0.92);
    float cRest = sqrt(max(0.001, 1.0 - tRest * tRest));
    float rxRest = 0.37 * cRest * (1.0 + 0.3 * tRest);
    float rzRest = 0.42 * cRest * (1.0 + 0.2 * tRest);
    float fxRest = min(0.999, abs(restX) / max(0.05, rxRest));
    float depthRest = sqrt(max(0.0, 1.0 - fxRest * fxRest));
    vec3 restPos = vec3(restX, restY, 0.04 + rzRest * depthRest + 0.007);

    // Animated morph shape: widthScale (.x), topScale (.y), botScale (.z), blink (.w)
    float taper = max(0.0, 0.5 - 0.5 * eu);
    float topShape = restTop * eShape.y * mix(1.0, 0.65 + 0.48 * (eu * 0.5 + 0.5), clamp(eTilt, 0.0, 1.0));
    topShape *= 1.0 + max(0.0, -eTilt) * 0.26 * (1.0 - taper * 0.6);
    float botShape = restBot * eShape.z;

    // Anatomical blink: upper eyelid sweeps down faster to meet lower lid crease
    float crease = -0.22 * env;
    float blink = clamp(eShape.w, 0.0, 1.0);
    float upperEdge = mix(topShape, crease + 0.035 * env, blink);
    float lowerEdge = mix(-botShape, crease - 0.035 * env, blink);
    float shapedV = mix(lowerEdge, upperEdge, tV);

    // Project animated eye particles onto curved 3D head mask geometry
    float cantShift = EYE_CANT * eu * (1.0 + 0.42 * clamp(eTilt, 0.0, 1.0) - 0.35 * clamp(-eTilt, 0.0, 1.0));
    float mx = eSide * (EYE.x + eu * EYE_HALF.x * eShape.x) + eLook.x;
    float my = EYE.y + shapedV * EYE_HALF.y + cantShift + eLook.y;

    float tHead = clamp((my - CHIN - 0.5) * 2.0, -0.92, 0.92);
    float cHead = sqrt(max(0.001, 1.0 - tHead * tHead));
    float rxHead = 0.37 * cHead * (1.0 + 0.3 * tHead);
    float rzHead = 0.42 * cHead * (1.0 + 0.2 * tHead);
    float fxHead = clamp(abs(mx) / max(0.05, rxHead), 0.0, 0.992);
    float depthHead = sqrt(max(0.0001, 1.0 - fxHead * fxHead));
    float mz = 0.04 + rzHead * depthHead + 0.008;

    home = vec3(mx, my, mz) + (aPos - restPos);
    n0 = normalize(vec3(
      mx / max(0.01, rxHead * rxHead),
      tHead * 0.22,
      depthHead / max(0.01, rzHead)
    ));

    // Crisp Spider-Verse lens shading: bright core with sculpted rim contrast
    float rad2 = clamp(eu * eu * 0.65 + ev * ev * 0.85, 0.0, 1.0);
    float blinkBright = 1.0 - 0.45 * blink;
    eyeCore = mix(1.0, 0.72, pow(max(rad2, 0.0001), 1.45)) * blinkBright * mix(0.26, 1.0, eyeVis);
  } else if (surface > 0.5 && front * head > 0.01) {
    // Subtle dark Spider-Man mask lens frame & indented eye socket on bust
    float isRightSurf = step(0.0, aPos.x);
    vec2 sLook = mix(uEyeLookL, uEyeLookR, isRightSurf);
    vec4 sShape = mix(uEyeShapeL, uEyeShapeR, isRightSurf);
    float surfSide = isRightSurf * 2.0 - 1.0;

    float ctrX = surfSide * EYE.x + sLook.x;
    float ctrY = EYE.y + sLook.y;
    float uSurf = (aPos.x - ctrX) * surfSide / max(0.02, EYE_HALF.x * sShape.x);
    float vScale = mix(sShape.z, sShape.y, step(0.0, aPos.y - ctrY));
    float vSurf = (aPos.y - (ctrY + EYE_CANT * clamp(uSurf, -1.0, 1.0))) / max(0.01, EYE_HALF.y * vScale);

    float dist = sqrt(uSurf * uSurf + vSurf * vSurf);
    float dRim = dist - 1.06;
    float socketFrame = exp(-(dRim * dRim) * 6.5) * (1.0 - sShape.w * 0.65);
    float socketBowl = exp(-dist * dist * 0.85);
    float activeMask = front * head * eyeVis;

    lift -= activeMask * socketBowl * 0.016;
    socketShade = 1.0 - 0.64 * activeMask * socketFrame;
    glow += uEyes * activeMask * socketFrame * 0.24;
  }

  // SPEAKING & VOICE MOUTH
  float spoken = step(0.0, uMouth.x);
  float babble = abs(sin(uTime * 7.0) * sin(uTime * 2.3 + 1.0)) * (0.6 + 0.4 * sin(uTime * 13.0));
  float mouthHalf = mix(0.21, 0.095 * mix(1.0, uMouth.y, 0.42), spoken);
  float mouthX = aPos.x / mouthHalf;
  float lips = max(0.0, 1.0 - abs(mouthX));
  float waveform = (0.01 + 0.075 * babble * abs(sin(aPos.x * 46.0 + uTime * 9.0))) * lips;
  float slit = (0.004 + 0.026 * max(uMouth.x, 0.0)) * max(0.0, 1.0 - mouthX * mouthX);
  float wave = mix(waveform, slit, spoken);
  float mouthY = abs(aPos.y - (CHIN + 0.3));
  float mouthStrength = max(uSpeak, step(0.01, uMouth.x) * 0.92);
  glow += mouthStrength * step(mouthY, wave) * front * surface * mix(1.3, 0.85, spoken);

  // ERROR (Spider-Verse glitch slices)
  float slice = floor(aPos.y * 16.0);
  float beat = floor(uTime * 7.0);
  float slip = (hash(slice + beat * 1.7) - 0.5) * step(0.72, hash(slice * 3.1 + beat));
  home.x += uGlitch * slip * 0.22 * surface;
  glow += uGlitch * abs(slip) * 0.9;

  // ASLEEP
  home *= 1.0 + uSleep * 0.012 * sin(uTime * 1.2);

  // STREAMING
  float leaving = uShed * step(aSeed.x, 0.32) * head * surface * smoothstep(0.1, 0.3, abs(aPos.x));
  float trip = fract(uTime * 0.25 + aSeed.y);
  home += leaving * 0.9 * vec3(
    sign(aPos.x) * trip * (0.5 + aSeed.z),
    trip * trip * 0.35 + (aSeed.z - 0.5) * trip * 0.3,
    (aSeed.x - 0.16) * trip
  );
  glow += leaving * (1.0 - trip) * 0.6;
  float fade = 1.0 - leaving * trip;

  // HALO
  float isDisc = step(0.5, uHaloStyle) * step(uHaloStyle, 1.5);
  float isComet = step(1.5, uHaloStyle) * step(uHaloStyle, 2.5);
  float isCrown = step(2.5, uHaloStyle);
  float ringTip = 0.22 - 0.02 * isDisc - 0.14 * isCrown;
  float ringSwing = uTime * (0.45 - 0.15 * isDisc - 0.2 * isComet - 0.15 * isCrown);
  vec3 ringAxis = vec3(sin(ringTip) * cos(ringSwing), cos(ringTip), sin(ringTip) * sin(ringSwing));
  vec3 ringU = normalize(cross(vec3(0.0, 1.0, 0.0), ringAxis));
  vec3 ringV = cross(ringAxis, ringU);
  vec3 ringC = vec3(0.0, CHIN + 1.17 + 0.04 * isDisc + 0.03 * isCrown + 0.015 * sin(uTime * 0.9), 0.0);
  float ringR = uHalo * (0.42 + 0.08 * isDisc - 0.15 * isCrown);
  float ringHalf = 0.016 + 0.08 * isDisc - 0.004 * isCrown;
  float cometSpeed = 0.32;

  vec3 fromRing = aPos - ringC;
  float off = dot(fromRing, ringAxis);
  vec3 inPlane = fromRing - off * ringAxis;
  float gap = max(abs(length(inPlane) - ringR) - ringHalf, 0.0);
  float shine = exp(-(gap * gap + off * off) / 0.03);
  float castTail = pow(fract(atan(dot(inPlane, ringV), dot(inPlane, ringU)) / 6.283 - uTime * cometSpeed), 2.5);
  glow += uHalo * surface * shine * mix(0.45, 1.3 * castTail, isComet);

  float trail = 0.0;
  if (isRing > 0.5) {
    float angle = aSeed.x * 6.283;
    float across = aSeed.y * 2.0 - 1.0;
    float run = fract(aSeed.x - uTime * cometSpeed);
    float tail = pow(run, 2.5);
    float width = ringHalf * mix(1.0, (0.25 + 1.5 * tail) * sqrt(smoothstep(1.0, 0.965, run)), isComet);
    float radius = ringR + uHalo * across * width;
    home = ringC
      + radius * (cos(angle) * ringU + sin(angle) * ringV)
      + ringAxis * (aSeed.z - 0.5) * 0.008;

    float body = 1.0 - across * across;
    float bandH = body * (0.7 + 0.2 * sin(angle - uTime * 1.1));
    float groove = smoothstep(-0.2, 0.3, sin(across * 11.0 + 1.0));
    float disc = (0.05 + 0.17 * groove) * (1.0 - 0.45 * aSeed.y) * smoothstep(1.0, 0.8, abs(across));
    float comet = body * (0.04 + 1.5 * tail);
    float crown = body * (0.8 + 0.15 * sin(uTime * 1.6));
    trail = uHalo * mix(mix(mix(bandH, disc, isDisc), comet, isComet), crown, isCrown);

    vec2 inHead = vec2(home.x / 0.48, (home.y - CHIN - 0.52) / 0.56);
    float hidden = smoothstep(0.02, -0.06, home.z) * smoothstep(1.0, 0.86, dot(inHead, inHead));
    trail *= (1.0 - hidden) * mix(0.55, 1.0, smoothstep(-0.3, 0.2, home.z));
  }

  // LIMBS
  float side = aArm.z;
  float sx = 1.0 - 2.0 * side;
  vec4 armA = mix(uArmA0, uArmA1, side);
  vec4 armB = mix(uArmB0, uArmB1, side);
  vec4 armC = mix(uArmC0, uArmC1, side);
  vec4 armR = mix(uRect0, uRect1, side);
  vec2 shoulder = turn(vec3(sx * 0.8, CHIN - 0.66, 0.0), uBody).xy + uBodyShift.xy;
  vec2 restHand = shoulder + vec2(sx * 0.12, -1.1);
  vec2 hand = mix(restHand, armA.xy, armA.z);
  vec2 limb = hand - shoulder;
  float reachLen = max(length(limb), 0.0001);
  vec2 outward = vec2(-limb.y, limb.x) / reachLen * sx;
  vec2 elbow = (shoulder + hand) * 0.5 + outward * mix(0.06, armA.w, armA.z) * reachLen;
  float along = aArm.x;
  vec2 spine = mix(mix(shoulder, elbow, along), mix(elbow, hand, along), along);
  vec2 heading = normalize(mix(elbow - shoulder, hand - elbow, along) + 0.00001);
  vec2 sideways = vec2(-heading.y, heading.x);
  float phi = aArm.y * 6.283;
  float girth = mix(0.075, 0.05, along);
  vec3 tubeP = vec3(spine + sideways * cos(phi) * girth, 0.05 + sin(phi) * girth);
  vec3 tubeN = vec3(sideways * cos(phi), sin(phi));

  vec3 knotDir = normalize(aSeed - 0.5 + 0.0001);
  vec3 knot = knotDir * 0.05 * pow(aArm.y, 0.33);
  vec2 handP = hand + knot.xy;
  float dusty = step(0.45, aSeed.x) * armC.x;
  float lineW = smoothstep(along * 0.5, along * 0.5 + 0.5, armB.z) * (1.0 - dusty);
  vec2 run = armB.xy - hand;
  vec2 runN = vec2(-run.y, run.x) / max(length(run), 0.0001);
  float glowGrain = step(aSeed.z, 0.25);
  vec2 lineP = hand + run * along + runN * (aArm.y - 0.5) * uPx * mix(2.2, 16.0, glowGrain);
  float ringW = smoothstep(along * 0.6, along * 0.6 + 0.4, armB.w);
  vec2 ringP = roundRect(along + 0.01 * sin(uTime * 0.6), armR, 10.0 * uPx)
    + (vec2(aArm.y, aSeed.z) - 0.5) * uPx * 4.0;
  float age = fract(uTime * 1.3 + aSeed.y * 5.0);
  vec2 puff = (vec2(aSeed.z, aArm.y) - 0.5) * 2.0;
  vec2 dustP = hand + (puff * 14.0 + vec2(-22.0, 12.0) * age) * age * uPx;
  vec2 extP = mix(mix(handP, lineP, lineW), ringP, ringW);
  extP = mix(extP, dustP, dusty);

  vec3 drift = vec3(
    sin(uTime * (0.5 + aSeed.x) + aSeed.y * 6.283),
    cos(uTime * (0.4 + aSeed.y) + aSeed.z * 6.283),
    sin(uTime * (0.45 + aSeed.z) + aSeed.x * 6.283)
  );
  vec3 p = home + (drift * 0.007 + n0 * lift) * surface;

  float bend = smoothstep(-0.05, 0.3, hy);
  vec3 pivot = vec3(0.0, CHIN + 0.02, 0.0);
  p = turn(p - pivot, uHead * bend);
  vec3 n = turn(n0, uHead * bend);
  float cr = cos(uRoll * bend);
  float sr = sin(uRoll * bend);
  p = vec3(cr * p.x - sr * p.y, sr * p.x + cr * p.y, p.z) + pivot;
  n = vec3(cr * n.x - sr * n.y, sr * n.x + cr * n.y, n.z);
  p = turn(p, uBody) + uBodyShift;
  n = turn(n, uBody);

  vec3 limbP = mix(tubeP + vec3(drift.xy * 0.004, 0.0), vec3(extP, knot.z * (1.0 - max(lineW, ringW))), isHand) + vec3(0.0, 0.0, uBodyShift.z) + aPos;
  p = mix(p, limbP, isLimb);
  n = mix(n, mix(tubeN, knotDir, isHand), isLimb);

  const float FILLET_X = 0.4;
  const float FILLET_Y = 0.26;
  const float BUST_HALF = 1.1;
  float filletU = clamp(1.0 - (p.y - HUG_CUT) / FILLET_Y, 0.0, 1.0);
  float flare = FILLET_X * (1.0 - sqrt(1.0 - filletU * filletU));
  p.x *= 1.0 + flare / BUST_HALF * surface * (1.0 - isLimb) * uHugOn.x;

  float persp = CAMERA / (CAMERA - p.z);
  vec2 screen = p.xy * persp;

  float hugPick = fract(aSeed.x * 17.3 + aSeed.y * 5.1);
  float hugGrain = surface * max(step(aPos.y, HUG_CUT - HUG_SINK), step(hugPick, 0.26));
  vec2 hugMid = vec2(uHug.x + uHug.z, uHug.y + uHug.w) * 0.5;
  vec2 hugHalf = max(vec2(uHug.z - uHug.x, uHug.y - uHug.w) * 0.5, vec2(0.0001));
  float hugK = min(uHugFlow.z, min(hugHalf.x, hugHalf.y));
  float hugPer = 4.0 * (hugHalf.x - hugK) + 4.0 * (hugHalf.y - hugK) + 6.2832 * hugK;
  float hugTop = ((hugHalf.y - hugK) + 1.5708 * hugK + (hugHalf.x - hugK)) / hugPer;
  float hugTurn = fract(aSeed.y * 3.7 + aSeed.z);
  float hugGo = clamp(uHugOn.x * 1.6 - hugTurn * 0.6, 0.0, 1.0);
  float hugSide = mix(-1.0, 1.0, step(0.0, aPos.x));
  float hugFrom = clamp(abs(aPos.x) / (hugPer * 0.5), 0.0, 1.0);
  float hugTo = fract(abs(aSeed.x - 0.5) * 2.0 + uHugFlow.y * 0.016);
  float hugFar = mix(hugFrom, hugTo, smoothstep(0.25, 1.0, hugGo));
  float hugW = hugGrain * smoothstep(0.0, 0.3, hugGo);
  float hugSoft = step(aSeed.z, 0.4);
  vec2 hugJit = vec2(sin(aSeed.y * 91.7), cos(aSeed.y * 57.3)) * fract(aSeed.z * 7.31);
  vec2 hugP = roundRect(hugTop + hugSide * hugFar * 0.5, uHug, uHugFlow.z);
  vec2 hugQ = (hugP - hugMid) / hugHalf;
  float hugUpright = step(abs(hugQ.y), abs(hugQ.x));
  vec2 hugIn = -mix(vec2(0.0, sign(hugQ.y)), vec2(sign(hugQ.x), 0.0), hugUpright);
  hugIn *= mix(1.0, 0.0, (1.0 - hugUpright) * step(0.0, hugQ.y));
  float hugDeep = fract(aSeed.z * 23.7);
  hugDeep *= hugDeep;
  hugP += (hugJit * mix(1.4, mix(3.5, 7.0, uHugFlow.x), hugSoft) + drift.xy * 1.2 * uHugFlow.x
    + hugIn * hugSoft * hugDeep * mix(16.0, 24.0, uHugFlow.x)) * uPx;
  float scanW = uHugOn.y * step(0.84, aSeed.z);
  float scanWake = step(aSeed.y, 0.45) * fract(aSeed.y * 13.7);
  vec2 scanP = vec2(mix(uHug.x, uHug.z, fract(aSeed.x * 3.0 + aSeed.y)), uHugOn.z)
    + vec2(0.0, (hugJit.y * 1.2 + scanWake * 30.0) * uPx);
  hugP = mix(hugP, scanP, scanW);
  screen = mix(screen, hugP, hugW);

  // POINTER parting (preserve crisp 3D eye lenses when hovering near face)
  vec2 away = screen - uPointer.xy;
  float near = exp(-dot(away, away) * 14.0) * uPointer.z * (1.0 - isLimb) * (1.0 - isEye * 0.92);
  screen += normalize(away + 0.0001) * near * 0.09;

  gl_Position = vec4(uCenter + screen * uScale, 0.0, 1.0);

  // DUAL-RIM SPIDER-VERSE LIGHTING
  vec3 toCamera = normalize(vec3(-p.xy, CAMERA - p.z));
  float facing = dot(n, toCamera);
  float rim = pow(1.0 - clamp(abs(facing), 0.0, 1.0), 2.3);
  float key = max(dot(n, normalize(vec3(-0.55, 0.78, 0.55))), 0.0);
  float blueKey = max(dot(n, normalize(vec3(0.75, 0.25, 0.45))), 0.0);
  float bounce = max(dot(n, normalize(vec3(0.0, -0.85, 0.5))), 0.0);
  float light = 0.08 + 0.48 * key * key + 0.34 * blueKey * blueKey + 1.18 * rim + 0.72 * pow(bounce, 3.0);
  light *= 1.0 - 0.28 * max(max(uGrid, uRows), max(uBars, max(uThink, max(uVoice, uEyes))));
  light = max(0.02, (light + glow + near * 0.48) * socketShade);
  light = mix(light, 0.94 * eyeCore * (0.85 + 0.15 * clamp(facing, 0.0, 1.0)), isEye);
  light *= mix(1.0, 0.3 + 0.14 * sin(uTime * 1.2), uSleep);
  light *= fade;
  light *= mix(0.1, 1.0, smoothstep(-0.2, 0.15, facing));

  float hemY = mix(aPos.y, mix(tubeP.y, hand.y, isHand) - uBodyShift.y, isLimb);
  float hem = smoothstep(-1.0, -0.3, hemY);
  hem = mix(hem, smoothstep(-0.92, -0.62, hemY), uRows);
  float heldDepth = (HUG_CUT - p.y) / HUG_SINK;
  float heldOval = length(vec2(p.x / (BUST_HALF + FILLET_X), max(heldDepth, 0.0)));
  float heldHem = mix(mix(0.6, 1.0, smoothstep(HUG_CUT, HUG_CUT + 0.3, hemY)),
    0.6 * (1.0 - smoothstep(0.15, 1.0, heldOval)), step(0.0, heldDepth));
  hem = mix(hem, max(hem * step(heldDepth, 0.0), heldHem), uHugOn.x * surface);
  float reaching = smoothstep(0.0, 0.25, armA.z);
  light *= mix(hem, mix(hem, 1.0, armA.z) * reaching, isLimb);
  light *= 0.85 + 0.15 * sin(uTime * 1.3 + aSeed.x * 40.0);
  light = mix(light, trail, isRing);
  light *= mix(uDensity, 1.0, isHand);

  float lineLight = mix(0.85, 0.16, glowGrain);
  float ringLight = 0.42 + 0.2 * sin(uTime * 2.2 + along * 18.0);
  float handLight = mix(light * 0.22, mix(lineLight, ringLight, ringW), max(lineW, ringW));
  handLight = mix(handLight, (1.0 - age) * 0.75, dusty);
  light = mix(light, handLight, isHand);

  float hugDense = clamp(hugPer / uPx / 2400.0, 0.3, 1.8) * uHugGain;
  float hugLight = (0.3 + 0.18 * uHugFlow.x * sin(hugFar * 16.0 - uHugFlow.y * 2.2)) * mix(1.0, 0.3 * (1.0 - hugDeep), hugSoft) * hugDense;
  hugLight *= mix(1.0, smoothstep(0.0, 0.05, hugTo) * smoothstep(1.0, 0.95, hugTo), uHugFlow.x);
  hugLight = mix(0.5, hugLight, smoothstep(0.5, 1.0, hugGo));
  hugLight = mix(hugLight, mix(0.5, 0.16 * (1.0 - scanWake), step(0.001, scanWake)), scanW);
  float hugUnder = (1.0 - hugUpright) * step(0.0, hugQ.y)
    * smoothstep(BUST_HALF + FILLET_X + 0.1, BUST_HALF - 0.1, abs(hugP.x)) * (1.0 - scanW);
  hugLight *= 1.0 - 0.85 * hugUnder;
  light = mix(light, hugLight, hugW);

  float inside = step(uOcc.x, screen.x) * step(screen.x, uOcc.z) * step(uOcc.w, screen.y) * step(screen.y, uOcc.y);
  vec4 core4 = uOcc + vec4(uOccOn.y, -uOccOn.y, -uOccOn.y, uOccOn.y);
  float deep = step(core4.x, screen.x) * step(screen.x, core4.z) * step(core4.w, screen.y) * step(screen.y, core4.y);
  light *= 1.0 - mix(inside * uOccOn.x * (1.0 - hugW), deep * armC.z, isLimb);

  // SPIDER-MAN / SPIDER-VERSE COLORING:
  // Crimson rim on the left side, Electric Blue rim on the right side,
  // crisp Neon White for front sheen, eyes, and Spider-Sense ripples.
  float sideBlend = smoothstep(-0.32, 0.32, n.x * 0.65 + p.x * 0.55);
  vec3 suitRim = mix(SPIDER_CRIMSON, SPIDER_BLUE, sideBlend);
  // Subtle suit-chest crimson/blue wave on active state patterns
  float stateTint = clamp(glow * 0.85, 0.0, 1.0);
  float whiteSpec = clamp(
    pow(key, 3.2) * 0.65 +
    rim * smoothstep(0.65, 1.0, 1.0 - abs(sideBlend - 0.5) * 2.0) * 0.32 +
    ring * 0.85 +
    near * 0.45,
    0.0,
    1.0
  );
  vec3 baseColor = mix(suitRim, SPIDER_WHITE, whiteSpec * 0.68);
  // Alternate sharp crimson / electric blue aberration on error glitch slices
  vec3 glitchColor = mix(SPIDER_CRIMSON, SPIDER_BLUE, step(0.0, slip));
  baseColor = mix(baseColor, glitchColor, clamp(uGlitch * abs(slip) * 4.0, 0.0, 0.9));
  // Subtle electric blue shimmer on research/analyse/voice/thinking glows
  vec3 glowColor = mix(SPIDER_CRIMSON, SPIDER_BLUE, clamp(0.5 + 0.5 * sin(uTime * 1.4 + p.y * 3.0 + p.x * 2.0), 0.0, 1.0));
  baseColor = mix(baseColor, mix(glowColor, SPIDER_WHITE, 0.38), stateTint * 0.55);
  // Iconic Spider-Man white glowing eyes & crisp halo rings
  baseColor = mix(baseColor, SPIDER_WHITE, max(isEye, isRing * 0.45));
  // Crisp highlight on Spider-Sense click ripple
  baseColor = mix(baseColor, SPIDER_WHITE, clamp(ring * 0.72, 0.0, 1.0));
  vColor = baseColor;

  float bodySize = max(1.0, uSize * (0.8 + 0.7 * light) * persp * (0.75 + 0.5 * aSeed.y) * (1.0 + isRing * (1.0 + 3.0 * isDisc)));
  float eyeSize = max(1.25, uSize * (0.95 + 0.45 * light) * persp * (0.85 + 0.3 * aSeed.y));
  bodySize = mix(bodySize, eyeSize, isEye);
  float fxSize = uDpr * (1.0 + 0.8 * aSeed.y);
  gl_PointSize = mix(bodySize, max(bodySize, fxSize), isHand * max(max(lineW, ringW), dusty));
  gl_PointSize = mix(gl_PointSize, fxSize, hugW);
  vAlpha = clamp(light, 0.0, 1.0);
}
`;

const FRAG = `
precision mediump float;
varying float vAlpha;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.24, d) * vAlpha;
  gl_FragColor = vec4(vColor * a, a);
}
`;

const PATTERNS = {
  listening: "uListen",
  thinking: "uThink",
  research: "uGrid",
  review: "uRows",
  analyse: "uBars",
  voice: "uVoice",
  reading: "uEyes",
  halo: "uHalo",
  speaking: "uSpeak",
  error: "uGlitch",
  asleep: "uSleep",
  streaming: "uShed",
} as const;

type PatternState = keyof typeof PATTERNS;

const POSE: Partial<
  Record<FigureState, { yaw: number; pitch: number; roll: number; follow: number }>
> = {
  listening: { yaw: 0.06, pitch: 0.14, roll: 0.05, follow: 0.65 },
  thinking: { yaw: 0.28, pitch: -0.18, roll: 0.12, follow: 0.2 },
  voice: { yaw: 0, pitch: 0.04, roll: 0.06, follow: 0.35 },
  reading: { yaw: 0, pitch: 0.16, roll: 0, follow: 0.35 },
  research: { yaw: 0, pitch: 0.06, roll: -0.04, follow: 0.45 },
  review: { yaw: 0, pitch: 0.1, roll: 0, follow: 0.35 },
  analyse: { yaw: -0.08, pitch: 0.06, roll: 0.03, follow: 0.4 },
  speaking: { yaw: 0, pitch: -0.02, roll: 0, follow: 0.55 },
  halo: { yaw: 0, pitch: -0.06, roll: 0, follow: 0.6 },
  error: { yaw: -0.1, pitch: 0.08, roll: -0.22, follow: 0.2 },
  asleep: { yaw: 0.08, pitch: 0.38, roll: 0.14, follow: 0 },
  streaming: { yaw: 0, pitch: 0.12, roll: 0, follow: 0.25 },
  greeting: { yaw: 0.06, pitch: -0.02, roll: -0.06, follow: 0.7 },
  excited: { yaw: 0, pitch: -0.1, roll: 0, follow: 0.5 },
  success: { yaw: 0.04, pitch: 0.04, roll: 0.03, follow: 0.65 },
  uploading: { yaw: 0.16, pitch: -0.12, roll: -0.04, follow: 0.3 },
  downloading: { yaw: 0.08, pitch: -0.06, roll: 0.04, follow: 0.35 },
  executing: { yaw: 0, pitch: 0.14, roll: 0, follow: 0.25 },
  connecting: { yaw: 0, pitch: 0.02, roll: 0.04, follow: 0.35 },
  waking: { yaw: 0, pitch: 0.04, roll: 0, follow: 0.4 },
};
const REST = { yaw: 0, pitch: 0, roll: 0, follow: 1 };

interface ActionRigPose {
  bodyYaw: number;
  bodyPitch: number;
  bodyShiftX: number;
  bodyShiftY: number;
  bodyShiftZ: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  mouthOpen: number;
  mouthWide: number;
  eyeX: number;
  eyeY: number;
  eyeBlend: number;
  focus: number;
  surprise: number;
  suspicion: number;
  wake: number;
  rReach: number;
  rHx: number;
  rHy: number;
  rBend: number;
  rEx: number;
  rEy: number;
  rLine: number;
  rRing: number;
  rRectL: number;
  rRectT: number;
  rRectR: number;
  rRectB: number;
  rDust: number;
  lReach: number;
  lHx: number;
  lHy: number;
  lBend: number;
  lEx: number;
  lEy: number;
  lLine: number;
  lRing: number;
  lRectL: number;
  lRectT: number;
  lRectR: number;
  lRectB: number;
  lDust: number;
}

function createZeroPose(): ActionRigPose {
  return {
    bodyYaw: 0,
    bodyPitch: 0,
    bodyShiftX: 0,
    bodyShiftY: 0,
    bodyShiftZ: 0,
    headYaw: 0,
    headPitch: 0,
    headRoll: 0,
    mouthOpen: -1,
    mouthWide: 1,
    eyeX: 0,
    eyeY: 0,
    eyeBlend: 0,
    focus: 0,
    surprise: 0,
    suspicion: 0,
    wake: 1,
    rReach: 0,
    rHx: 0.92,
    rHy: -1.7,
    rBend: 0.06,
    rEx: 0.92,
    rEy: -1.7,
    rLine: 0,
    rRing: 0,
    rRectL: 0,
    rRectT: 0,
    rRectR: 0,
    rRectB: 0,
    rDust: 0,
    lReach: 0,
    lHx: -0.92,
    lHy: -1.7,
    lBend: 0.06,
    lEx: -0.92,
    lEy: -1.7,
    lLine: 0,
    lRing: 0,
    lRectL: 0,
    lRectT: 0,
    lRectR: 0,
    lRectB: 0,
    lDust: 0,
  };
}

function resetPose(p: ActionRigPose) {
  p.bodyYaw = 0;
  p.bodyPitch = 0;
  p.bodyShiftX = 0;
  p.bodyShiftY = 0;
  p.bodyShiftZ = 0;
  p.headYaw = 0;
  p.headPitch = 0;
  p.headRoll = 0;
  p.mouthOpen = -1;
  p.mouthWide = 1;
  p.eyeX = 0;
  p.eyeY = 0;
  p.eyeBlend = 0;
  p.focus = 0;
  p.surprise = 0;
  p.suspicion = 0;
  p.wake = 1;
  p.rReach = 0;
  p.rHx = 0.92;
  p.rHy = -1.7;
  p.rBend = 0.06;
  p.rEx = 0.92;
  p.rEy = -1.7;
  p.rLine = 0;
  p.rRing = 0;
  p.rRectL = 0;
  p.rRectT = 0;
  p.rRectR = 0;
  p.rRectB = 0;
  p.rDust = 0;
  p.lReach = 0;
  p.lHx = -0.92;
  p.lHy = -1.7;
  p.lBend = 0.06;
  p.lEx = -0.92;
  p.lEy = -1.7;
  p.lLine = 0;
  p.lRing = 0;
  p.lRectL = 0;
  p.lRectT = 0;
  p.lRectR = 0;
  p.lRectB = 0;
  p.lDust = 0;
}

function computeActionPose(
  out: ActionRigPose,
  state: FigureState,
  t: number,
  sinceState: number,
  loud: number,
) {
  resetPose(out);
  const breathe = Math.sin(t * 1.35);

  switch (state) {
    case "idle": {
      out.bodyShiftY = breathe * 0.014;
      out.bodyPitch = breathe * 0.012;
      break;
    }

    case "listening": {
      // Turn head slightly, lean forward, cup viewer-right hand near ear
      out.bodyShiftY = -0.02 + breathe * 0.01;
      out.bodyShiftZ = 0.16;
      out.bodyYaw = -0.06;
      out.bodyPitch = 0.08;
      out.headYaw = 0.04 * Math.sin(t * 1.1);
      out.headPitch = 0.03 * Math.sin(t * 1.8);
      out.headRoll = 0.04;
      out.surprise = 0.3;
      out.rReach = 1;
      out.rHx = 0.48 + 0.02 * Math.sin(t * 1.7);
      out.rHy = 0.46 + 0.02 * Math.cos(t * 1.5);
      out.rBend = -0.34;
      out.rDust = 0.18;
      out.lReach = 0.25;
      out.lHx = -0.78;
      out.lHy = -1.2;
      out.lBend = 0.12;
      break;
    }

    case "thinking": {
      // Hand under chin, other arm supporting lower torso, eyes upward, gentle tilt
      out.bodyShiftY = breathe * 0.012;
      out.bodyYaw = 0.08;
      out.bodyPitch = -0.03;
      out.headYaw = 0.05 * Math.sin(t * 0.85);
      out.headPitch = -0.04 * Math.cos(t * 0.7);
      out.headRoll = 0.04 * Math.sin(t * 0.9);
      out.eyeX = 0.48 + 0.12 * Math.sin(t * 1.2);
      out.eyeY = 0.5 + 0.08 * Math.cos(t * 0.9);
      out.eyeBlend = 0.85;
      out.suspicion = 0.88;
      out.rReach = 1;
      out.rHx = 0.08 + 0.02 * Math.sin(t * 1.3);
      out.rHy = -0.02 + 0.015 * Math.cos(t * 1.6);
      out.rBend = -0.38;
      out.lReach = 0.82;
      out.lHx = -0.22;
      out.lHy = -0.58;
      out.lBend = 0.28;
      break;
    }

    case "voice": {
      // Prepare to speak, animated mouth, subtle expressive hand gestures
      const talk = clamp(loud * 1.35 + 0.18 * (0.5 + 0.5 * Math.sin(t * 5.2)), 0, 1);
      out.bodyShiftY = 0.01 + breathe * 0.012;
      out.bodyShiftZ = 0.06;
      out.mouthOpen = clamp(0.12 + loud * 0.85, 0, 1);
      out.mouthWide = 0.92 + 0.35 * loud;
      out.surprise = 0.14 + loud * 0.45;
      out.headPitch = -0.03 * talk;
      out.rReach = 0.92;
      out.rHx = 0.52 + 0.1 * Math.sin(t * 3.1);
      out.rHy = -0.38 + 0.14 * talk + 0.06 * Math.sin(t * 4.2);
      out.rBend = 0.26;
      out.lReach = 0.92;
      out.lHx = -0.52 - 0.08 * Math.cos(t * 2.8);
      out.lHy = -0.4 + 0.12 * talk + 0.05 * Math.cos(t * 3.7);
      out.lBend = 0.26;
      break;
    }

    case "research": {
      // Virtual magnifying glass scanning floating info panels
      const scanX = 0.34 + 0.26 * Math.sin(t * 1.35);
      const scanY = 0.18 + 0.18 * Math.sin(t * 2.1);
      out.bodyShiftY = breathe * 0.012;
      out.bodyShiftZ = 0.08;
      out.headYaw = 0.22 * Math.sin(t * 1.35);
      out.headPitch = -0.08 * Math.sin(t * 2.1);
      out.eyeX = 0.5 * Math.sin(t * 1.35);
      out.eyeY = 0.3 * Math.sin(t * 2.1);
      out.eyeBlend = 0.75;
      out.focus = 0.72;
      // Right hand holds magnifying lens handle projecting circular lens ring
      out.rReach = 1;
      out.rHx = scanX - 0.06;
      out.rHy = scanY - 0.24;
      out.rBend = -0.3;
      out.rEx = scanX;
      out.rEy = scanY;
      out.rLine = 1;
      out.rRing = 1;
      out.rRectL = scanX - 0.17;
      out.rRectT = scanY + 0.17;
      out.rRectR = scanX + 0.17;
      out.rRectB = scanY - 0.17;
      // Left hand holds floating data panel
      out.lReach = 0.95;
      out.lHx = -0.58;
      out.lHy = -0.04 + 0.03 * Math.sin(t * 1.8);
      out.lBend = -0.25;
      out.lRing = 1;
      out.lRectL = -1.04;
      out.lRectT = 0.42;
      out.lRectR = -0.44;
      out.lRectB = -0.14;
      break;
    }

    case "review": {
      // Hold virtual document with both hands, scan carefully and nod
      const nod = Math.max(0, Math.sin(t * 2.3)) * 0.09;
      const lineScan = ((t * 0.55) % 1) * 2 - 1;
      out.bodyShiftY = -0.02 + breathe * 0.01;
      out.bodyShiftZ = 0.06;
      out.headPitch = 0.08 + nod;
      out.eyeX = lineScan * 0.45;
      out.eyeY = -0.22;
      out.eyeBlend = 0.85;
      out.focus = 0.65;
      out.rReach = 1;
      out.rHx = 0.4;
      out.rHy = -0.22 + 0.015 * Math.sin(t * 2.3);
      out.rBend = 0.22;
      out.rRing = 1;
      out.rRectL = -0.36;
      out.rRectT = 0.14;
      out.rRectR = 0.36;
      out.rRectB = -0.46;
      out.lReach = 1;
      out.lHx = -0.4;
      out.lHy = -0.22 + 0.015 * Math.sin(t * 2.3);
      out.lBend = 0.22;
      break;
    }

    case "analyse": {
      // Display virtual chart on left side, point carefully to peaks with right hand
      const col = Math.floor(t * 0.9) % 3;
      const ptX = -0.82 + col * 0.18;
      const ptY = -0.02 + (col === 1 ? 0.26 : col === 2 ? 0.14 : 0.06);
      out.bodyShiftY = breathe * 0.01;
      out.bodyYaw = -0.1;
      out.headYaw = -0.28 + col * 0.08;
      out.headPitch = -ptY * 0.25;
      out.eyeX = -0.55 + col * 0.18;
      out.eyeY = ptY * 0.6;
      out.eyeBlend = 0.8;
      out.focus = 0.72;
      // Left hand displays chart frame
      out.lReach = 1;
      out.lHx = -0.48;
      out.lHy = -0.26;
      out.lBend = 0.25;
      out.lRing = 1;
      out.lRectL = -1.06;
      out.lRectT = 0.44;
      out.lRectR = -0.28;
      out.lRectB = -0.24;
      // Right hand points across chart with holographic laser
      out.rReach = 1;
      out.rHx = 0.16;
      out.rHy = -0.16 + 0.03 * Math.sin(t * 2.4);
      out.rBend = 0.24;
      out.rEx = ptX;
      out.rEy = ptY;
      out.rLine = 1;
      out.rDust = 0.35;
      break;
    }

    case "reading": {
      // Reach to grab a nearby book (0..0.65s), open both covers side-by-side, read across pages
      const reachPhase = smooth(0, 0.55, sinceState);
      const openPhase = smooth(0.45, 0.95, sinceState);
      const scanRow = Math.floor(((t * 0.42) % 1) * 5) / 4;
      out.bodyShiftY = -0.02 + breathe * 0.01;
      out.bodyShiftZ = 0.08;
      out.headYaw = 0.12 * (1 - openPhase) + (scanRow - 0.5) * 0.12;
      out.headPitch = 0.14 * openPhase;
      out.eyeX = (scanRow - 0.5) * 1.1;
      out.eyeY = -0.24;
      out.eyeBlend = 0.88;
      out.focus = 0.78;
      // Right hand reaches to right side book first, then holds open right page
      out.rReach = 1;
      out.rHx = 0.92 * (1 - openPhase) + 0.46 * openPhase;
      out.rHy = -0.26 * reachPhase - 0.08 * openPhase;
      out.rBend = -0.24 * (1 - openPhase) + 0.24 * openPhase;
      out.rRing = openPhase;
      out.rRectL = 0.03;
      out.rRectT = 0.12;
      out.rRectR = 0.46;
      out.rRectB = -0.38;
      // Left hand comes in to open left cover
      out.lReach = smooth(0.25, 0.8, sinceState);
      out.lHx = -0.46;
      out.lHy = -0.34;
      out.lBend = 0.24;
      out.lRing = openPhase;
      out.lRectL = -0.46;
      out.lRectT = 0.12;
      out.lRectR = -0.03;
      out.lRectB = -0.38;
      break;
    }

    case "speaking": {
      // Stand confidently, animated mouth, expressive gestures & periodic point toward user
      const pointCycle = Math.max(0, Math.sin(t * 1.15));
      const gesturing = 0.5 + 0.5 * Math.sin(t * 3.4);
      out.bodyShiftY = 0.03 + breathe * 0.012;
      out.bodyShiftZ = 0.06;
      out.bodyPitch = -0.02;
      out.headYaw = 0.12 * Math.sin(t * 0.95);
      out.headPitch = -0.03 + 0.05 * Math.sin(t * 2.8);
      out.mouthOpen = clamp(0.18 + 0.65 * Math.abs(Math.sin(t * 6.5) * Math.sin(t * 2.1)), 0, 1);
      out.mouthWide = 0.95 + 0.35 * Math.sin(t * 3.2);
      out.surprise = 0.18;
      // Right arm gestures openly and occasionally points cleanly toward user
      out.rReach = 1;
      out.rHx = 0.58 * (1 - pointCycle) + 0.28 * pointCycle;
      out.rHy = -0.32 + 0.44 * pointCycle + 0.08 * gesturing;
      out.rBend = 0.25 * (1 - pointCycle) - 0.3 * pointCycle;
      out.rEx = out.rHx + 0.06;
      out.rEy = out.rHy + 0.14;
      out.rLine = pointCycle * 0.65;
      // Left hand balances conversationally
      out.lReach = 0.95;
      out.lHx = -0.58 - 0.08 * Math.sin(t * 2.6);
      out.lHy = -0.38 + 0.14 * Math.cos(t * 3.1);
      out.lBend = 0.28;
      break;
    }

    case "streaming": {
      // Sit at virtual workstation, type quickly on holographic keyboard, monitor feed
      const typeR = Math.sin(t * 14.0);
      const typeL = Math.sin(t * 14.0 + Math.PI);
      out.bodyShiftY = -0.2 + breathe * 0.008;
      out.bodyShiftZ = 0.06;
      out.bodyPitch = 0.08;
      out.headYaw = 0.18 * Math.sin(t * 1.4);
      out.headPitch = -0.02 + 0.04 * Math.sin(t * 2.2);
      out.eyeX = 0.55 * Math.sin(t * 1.4);
      out.eyeY = 0.22;
      out.eyeBlend = 0.78;
      out.focus = 0.45;
      out.suspicion = -0.35;
      // Hands typing across holographic keyboard
      out.rReach = 1;
      out.rHx = 0.26 + 0.14 * Math.sin(t * 4.5);
      out.rHy = -0.62 + 0.06 * Math.max(0, typeR);
      out.rBend = 0.26;
      out.rDust = 0.45;
      out.rRing = 1;
      out.rRectL = -0.52;
      out.rRectT = 0.26;
      out.rRectR = 0.52;
      out.rRectB = -0.18;
      out.lReach = 1;
      out.lHx = -0.26 + 0.14 * Math.cos(t * 4.1);
      out.lHy = -0.62 + 0.06 * Math.max(0, typeL);
      out.lBend = 0.26;
      out.lDust = 0.45;
      out.lRing = 1;
      out.lRectL = -0.58;
      out.lRectT = -0.5;
      out.lRectR = 0.58;
      out.lRectB = -0.74;
      break;
    }

    case "error": {
      // Stop abruptly, tilt confused/frustrated, one hand near temple, other hand helplessly out
      const shake = Math.sin(t * 10) * Math.exp(-sinceState * 1.8) * 0.08;
      out.bodyShiftY = -0.04;
      out.bodyPitch = 0.06;
      out.headYaw = shake - 0.12;
      out.headPitch = 0.08;
      out.headRoll = -0.22;
      out.eyeX = -0.3;
      out.eyeY = 0.2;
      out.eyeBlend = 0.65;
      out.surprise = 0.9;
      out.suspicion = -0.55;
      out.mouthOpen = 0.08;
      out.mouthWide = 0.65;
      out.rReach = 1;
      out.rHx = 0.4;
      out.rHy = 0.46 + 0.02 * Math.sin(t * 4);
      out.rBend = -0.36;
      out.lReach = 0.92;
      out.lHx = -0.72;
      out.lHy = -0.22;
      out.lBend = 0.28;
      break;
    }

    case "asleep": {
      // Comfortable lowered resting pose, folded arms, closed eyes, slow deep breathing
      const slowBreathe = Math.sin(t * 1.05);
      out.bodyShiftY = -0.14 + slowBreathe * 0.018;
      out.bodyPitch = 0.22;
      out.bodyYaw = 0.05;
      out.headPitch = 0.34 + slowBreathe * 0.02;
      out.headRoll = 0.14;
      out.wake = 0.14;
      out.rReach = 0.85;
      out.rHx = -0.14;
      out.rHy = -0.74 + slowBreathe * 0.015;
      out.rBend = 0.28;
      out.lReach = 0.85;
      out.lHx = 0.14;
      out.lHy = -0.78 + slowBreathe * 0.015;
      out.lBend = 0.28;
      break;
    }

    case "greeting": {
      // Friendly upright stance, raise right hand and wave smoothly toward user
      const wave = Math.sin(t * 5.2);
      out.bodyShiftY = 0.02 + breathe * 0.015;
      out.bodyYaw = 0.08;
      out.headYaw = 0.06;
      out.headRoll = -0.08;
      out.surprise = 0.25;
      out.mouthOpen = 0.22;
      out.mouthWide = 1.25;
      out.rReach = 1;
      out.rHx = 0.86 + 0.24 * wave;
      out.rHy = 0.64 + 0.06 * Math.cos(t * 5.2);
      out.rBend = -0.36;
      out.lReach = 0.35;
      out.lHx = -0.82;
      out.lHy = -1.05;
      out.lBend = 0.14;
      break;
    }

    case "excited": {
      // Jump energetically, raise both hands overhead, joyful wide expression + sparks
      const bounce = Math.abs(Math.sin(t * 4.6));
      const jumpY = 0.06 + bounce * 0.15;
      out.bodyShiftY = jumpY;
      out.bodyPitch = -0.06;
      out.headPitch = -0.12 - 0.05 * bounce;
      out.surprise = 0.88;
      out.mouthOpen = 0.55 + 0.25 * bounce;
      out.mouthWide = 1.35;
      out.rReach = 1;
      out.rHx = 0.68 + 0.08 * Math.sin(t * 6.0);
      out.rHy = 0.86 + jumpY + 0.08 * Math.cos(t * 6.0);
      out.rBend = -0.38;
      out.rDust = 0.85;
      out.lReach = 1;
      out.lHx = -0.68 - 0.08 * Math.sin(t * 6.0);
      out.lHy = 0.86 + jumpY + 0.08 * Math.cos(t * 6.0);
      out.lBend = -0.38;
      out.lDust = 0.85;
      break;
    }

    case "success": {
      // Confident thumbs-up (upward thumb ray) and reassuring nod
      const nod = Math.max(0, Math.sin(t * 2.8)) * 0.11;
      out.bodyShiftY = 0.03 + breathe * 0.012;
      out.bodyYaw = 0.06;
      out.headPitch = 0.02 + nod;
      out.focus = 0.25;
      out.surprise = 0.25;
      out.mouthOpen = 0.18;
      out.mouthWide = 1.25;
      out.rReach = 1;
      out.rHx = 0.44;
      out.rHy = 0.14 + 0.02 * Math.sin(t * 2.8);
      out.rBend = -0.26;
      out.rEx = 0.44;
      out.rEy = 0.34 + 0.02 * Math.sin(t * 2.8);
      out.rLine = 1;
      out.rDust = 0.42;
      out.lReach = 0.7;
      out.lHx = -0.64;
      out.lHy = -0.66;
      out.lBend = 0.24;
      break;
    }

    case "uploading": {
      // Pick up virtual file from lower center and place it cleanly into floating portal
      const cycle = (sinceState * 0.42) % 1;
      const lift = smooth(0.15, 0.75, cycle);
      const release = smooth(0.75, 0.96, cycle);
      const fx = -0.1 * (1 - lift) + 0.62 * lift;
      const fy = -0.48 * (1 - lift) + 0.48 * lift;
      out.bodyShiftY = -0.02 + lift * 0.06;
      out.bodyYaw = 0.14 * lift;
      out.headYaw = 0.22 * lift;
      out.headPitch = 0.12 * (1 - lift) - 0.18 * lift;
      out.eyeX = 0.48 * lift;
      out.eyeY = -0.3 * (1 - lift) + 0.48 * lift;
      out.eyeBlend = 0.75;
      out.focus = 0.5;
      // Floating portal ring stays fixed at upper right
      out.rReach = 1;
      out.rHx = fx;
      out.rHy = fy;
      out.rBend = lift > 0.45 ? -0.34 : 0.24;
      out.rDust = release > 0.05 ? 0.95 : 0.25;
      out.rRing = 1;
      out.rRectL = 0.34;
      out.rRectT = 0.72;
      out.rRectR = 0.92;
      out.rRectB = 0.28;
      // Virtual file rectangle tracks hand until entering portal
      const fileScale = 1 - release * 0.6;
      out.lReach = 0.85;
      out.lHx = -0.38;
      out.lHy = -0.42;
      out.lBend = 0.24;
      out.lRing = 1 - release * 0.85;
      out.lRectL = fx - 0.14 * fileScale;
      out.lRectT = fy + 0.16 * fileScale;
      out.lRectR = fx + 0.14 * fileScale;
      out.lRectB = fy - 0.16 * fileScale;
      break;
    }

    case "downloading": {
      // Reach up toward incoming floating file, grab it with both hands, draw close to chest
      const cycle = (sinceState * 0.42) % 1;
      const reachUp = smooth(0.0, 0.35, cycle);
      const pullIn = smooth(0.45, 0.88, cycle);
      const fileY = 0.72 * (1 - pullIn) + -0.32 * pullIn;
      const fileX = 0.18 * (1 - pullIn);
      out.bodyShiftY = 0.05 * reachUp * (1 - pullIn) - 0.02 * pullIn;
      out.headPitch = -0.18 * (1 - pullIn) + 0.12 * pullIn;
      out.eyeX = fileX * 1.4;
      out.eyeY = 0.55 * (1 - pullIn) - 0.28 * pullIn;
      out.eyeBlend = 0.8;
      out.focus = 0.45 * pullIn;
      out.surprise = 0.35 * reachUp * (1 - pullIn);
      out.rReach = 1;
      out.rHx = fileX + 0.24;
      out.rHy = fileY * reachUp - 0.55 * (1 - reachUp);
      out.rBend = fileY > 0 ? -0.34 : 0.24;
      out.rDust = pullIn > 0.7 ? 0.75 : 0.2;
      out.rRing = 1;
      out.rRectL = fileX - 0.2;
      out.rRectT = fileY + 0.18;
      out.rRectR = fileX + 0.2;
      out.rRectB = fileY - 0.18;
      out.lReach = 1;
      out.lHx = fileX - 0.24;
      out.lHy = out.rHy;
      out.lBend = out.rBend;
      break;
    }

    case "executing": {
      // Sit down focused at holographic console, brisk intentional typing cadence
      const keyR = Math.sin(t * 11.5);
      const keyL = Math.cos(t * 11.5);
      out.bodyShiftY = -0.22 + breathe * 0.008;
      out.bodyShiftZ = 0.08;
      out.bodyPitch = 0.12;
      out.headPitch = 0.06;
      out.eyeX = 0.22 * Math.sin(t * 2.1);
      out.eyeY = -0.12;
      out.eyeBlend = 0.85;
      out.focus = 0.82;
      out.rReach = 1;
      out.rHx = 0.24 + 0.1 * Math.sin(t * 3.3);
      out.rHy = -0.58 + 0.05 * Math.max(0, keyR);
      out.rBend = 0.25;
      out.rRing = 1;
      out.rRectL = -0.46;
      out.rRectT = 0.2;
      out.rRectR = 0.46;
      out.rRectB = -0.22;
      out.lReach = 1;
      out.lHx = -0.24 + 0.1 * Math.cos(t * 3.7);
      out.lHy = -0.58 + 0.05 * Math.max(0, keyL);
      out.lBend = 0.25;
      out.lRing = 1;
      out.lRectL = -0.44;
      out.lRectT = -0.46;
      out.lRectR = 0.44;
      out.lRectB = -0.7;
      break;
    }

    case "connecting": {
      // Look curiously left & right, extend hand to touch & sync floating node UI
      const scan = Math.sin(t * 1.35);
      const syncPulse = 0.5 + 0.5 * Math.sin(t * 3.6);
      out.bodyShiftY = breathe * 0.012;
      out.bodyYaw = 0.08 * scan;
      out.headYaw = 0.34 * scan;
      out.headRoll = 0.05 * scan;
      out.eyeX = 0.65 * scan;
      out.eyeY = 0.15;
      out.eyeBlend = 0.72;
      out.suspicion = 0.25 * scan;
      out.surprise = 0.2 * syncPulse;
      out.rReach = 1;
      out.rHx = 0.68 + 0.04 * Math.cos(t * 2.2);
      out.rHy = 0.08 + 0.05 * Math.sin(t * 2.4);
      out.rBend = -0.28;
      out.rEx = 0.84;
      out.rEy = 0.12;
      out.rLine = 1;
      out.rDust = 0.68;
      out.rRing = 1;
      out.rRectL = 0.58;
      out.rRectT = 0.34;
      out.rRectR = 1.08;
      out.rRectB = -0.14;
      out.lReach = 0.45;
      out.lHx = -0.76;
      out.lHy = -0.9;
      out.lBend = 0.18;
      break;
    }

    case "waking": {
      // Multi-beat awakening: slumped -> slowly lift head, yawn/stretch both arms up -> upright stand
      const phase = clamp(sinceState / 2.8, 0, 1);
      const liftHead = smooth(0.05, 0.55, phase);
      const stretchPeak = smooth(0.15, 0.45, phase) * (1 - smooth(0.65, 0.98, phase));
      const settle = smooth(0.7, 1.0, phase);
      out.bodyShiftY = -0.14 * (1 - liftHead) + 0.07 * stretchPeak + breathe * 0.014 * settle;
      out.bodyPitch = 0.22 * (1 - liftHead) - 0.1 * stretchPeak;
      out.headPitch = 0.34 * (1 - liftHead) - 0.14 * stretchPeak;
      out.headRoll = 0.12 * (1 - liftHead);
      out.wake = 0.22 + 0.78 * smooth(0.15, 0.65, phase);
      out.surprise = 0.45 * stretchPeak;
      out.mouthOpen = stretchPeak * 0.36;
      out.mouthWide = 0.8;
      out.rReach = 1 - settle * 0.85;
      out.rHx = -0.14 * (1 - liftHead) + 0.76 * stretchPeak + 0.88 * settle;
      out.rHy = -0.74 * (1 - liftHead) + 0.76 * stretchPeak - 1.45 * settle;
      out.rBend = -0.38 * stretchPeak + 0.12 * (1 - stretchPeak);
      out.lReach = 1 - settle * 0.85;
      out.lHx = 0.14 * (1 - liftHead) - 0.76 * stretchPeak - 0.88 * settle;
      out.lHy = -0.74 * (1 - liftHead) + 0.76 * stretchPeak - 1.45 * settle;
      out.lBend = out.rBend;
      break;
    }

    default:
      break;
  }
}

interface FigureEngine {
  setState(state: FigureState): void;
  ripple(strength: number): void;
  setHaloStyle(index: number): void;
  pulse(): void;
  refresh(): void;
  setFrame(
    width: number,
    height: number,
    cx: number,
    cy: number,
    unit: number,
  ): void;
  destroy(): void;
}

interface PointerState {
  x: number;
  y: number;
  on: boolean;
  localOn: boolean;
}

interface Rig {
  x: number;
  y: number;
  u: number;
  yaw: number;
  pitch: number;
  roll: number;
  occL: number;
  occT: number;
  occR: number;
  occB: number;
  occOn: number;
  occInset: number;
  hug: number;
  hugL: number;
  hugT: number;
  hugR: number;
  hugB: number;
  hugScan: number;
  hugScanY: number;
  hugFlow: number;
  hugRad: number;
  rReach: number;
  rHx: number;
  rHy: number;
  rBend: number;
  rEx: number;
  rEy: number;
  rLine: number;
  rRing: number;
  rRectL: number;
  rRectT: number;
  rRectR: number;
  rRectB: number;
  rDust: number;
  rWarm: number;
  rOcclude: number;
  lReach: number;
  lHx: number;
  lHy: number;
  lBend: number;
  lEx: number;
  lEy: number;
  lLine: number;
  lRing: number;
  lRectL: number;
  lRectT: number;
  lRectR: number;
  lRectB: number;
  lDust: number;
  lWarm: number;
  lOcclude: number;
}

interface MouthShape {
  open: number;
  wide: number;
}

interface Options {
  reduced: boolean;
  pointer: { readonly current: PointerState };
  level: { readonly current: number };
  mouth?: { readonly current: MouthShape | null };
  rig?: { readonly current: Rig | null };
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const clamp = (x: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, x));

function createFigure(
  canvas: HTMLCanvasElement,
  { reduced, pointer, level, rig, mouth }: Options,
): FigureEngine | null {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
  });
  if (!gl) return null;

  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const program = gl.createProgram();
  if (!vert || !frag || !program) {
    if (vert) gl.deleteShader(vert);
    if (frag) gl.deleteShader(frag);
    if (program) gl.deleteProgram(program);
    return null;
  }
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);

  const surface = window.innerWidth < 640 ? 30000 : 70000;
  const eyes = 2400;
  const rings = 18000;
  const tube = 3600;
  const handGrains = 5000;
  const limbs = 2 * (tube + handGrains);
  const count = surface + eyes + rings + limbs;
  const limbStart = surface + eyes + rings;

  const bust = buildBust(surface);
  const eyeShape = buildEyes(eyes);
  const target = {
    pos: new Float32Array(count * 3),
    nor: new Float32Array(count * 3),
  };
  target.pos.set(bust.pos);
  target.pos.set(eyeShape.pos, surface * 3);
  target.nor.set(bust.nor);
  target.nor.set(eyeShape.nor, surface * 3);
  for (let i = surface + eyes; i < limbStart; i++) {
    target.pos[i * 3 + 1] = BUST_LIFT + 0.86;
    target.nor[i * 3 + 1] = 1;
  }
  const kind = new Float32Array(count);
  kind.fill(1, surface, surface + eyes);
  kind.fill(2, surface + eyes, limbStart);
  const eyeAttr = new Float32Array(count * 4);
  eyeAttr.set(eyeShape.uv, surface * 4);

  const arm = new Float32Array(count * 3);
  for (let side = 0; side < 2; side++) {
    const base = limbStart + side * (tube + handGrains);
    for (let i = 0; i < tube + handGrains; i++) {
      const at = base + i;
      const isHand = i >= tube;
      kind[at] = isHand ? 4 : 3;
      arm[at * 3] = isHand
        ? (i - tube + Math.random()) / handGrains
        : Math.random();
      arm[at * 3 + 1] = Math.random();
      arm[at * 3 + 2] = side;
      const a = Math.random() * Math.PI * 2;
      target.nor[at * 3] = Math.cos(a);
      target.nor[at * 3 + 1] = Math.sin(a);
    }
  }

  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  const vel = new Float32Array(count * 3);
  const stiff = new Float32Array(count);
  const seed = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    stiff[i] = 14 + Math.random() * 26;
    for (let k = 0; k < 3; k++) seed[i * 3 + k] = Math.random();
  }

  nor.set(target.nor);
  if (reduced) {
    pos.set(target.pos);
  } else {
    for (let i = 0; i < count * 3; i++) pos[i] = (Math.random() - 0.5) * 6;
  }

  const buffers: (WebGLBuffer | null)[] = [];
  const attribute = (
    name: string,
    data: Float32Array,
    usage: number,
    size = 3,
  ) => {
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    const location = gl.getAttribLocation(program, name);
    if (location >= 0) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    }
    return buffer;
  };
  const posBuffer = attribute("aPos", pos, gl.DYNAMIC_DRAW);
  attribute("aNor", nor, gl.STATIC_DRAW);
  attribute("aSeed", seed, gl.STATIC_DRAW);
  attribute("aKind", kind, gl.STATIC_DRAW, 1);
  attribute("aArm", arm, gl.STATIC_DRAW);
  attribute("aEye", eyeAttr, gl.STATIC_DRAW, 4);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uCenter = uniform("uCenter");
  const uScale = uniform("uScale");
  const uSize = uniform("uSize");
  const uTime = uniform("uTime");
  const uBody = uniform("uBody");
  const uBodyShift = uniform("uBodyShift");
  const uHead = uniform("uHead");
  const uRoll = uniform("uRoll");
  const uPointer = uniform("uPointer");
  const uRipple = uniform("uRipple");
  const uLevel = uniform("uLevel");
  const uMouth = uniform("uMouth");
  const uEyeLookL = uniform("uEyeLookL");
  const uEyeLookR = uniform("uEyeLookR");
  const uEyeShapeL = uniform("uEyeShapeL");
  const uEyeShapeR = uniform("uEyeShapeR");
  const uEyeTilt = uniform("uEyeTilt");
  const uEyeOpen = uniform("uEyeOpen");
  const uHaloStyle = uniform("uHaloStyle");
  const uArm = [
    "uArmA0",
    "uArmA1",
    "uArmB0",
    "uArmB1",
    "uArmC0",
    "uArmC1",
    "uRect0",
    "uRect1",
  ].map(uniform);
  const uOcc = uniform("uOcc");
  const uOccOn = uniform("uOccOn");
  const uHug = uniform("uHug");
  const uHugOn = uniform("uHugOn");
  const uHugFlow = uniform("uHugFlow");
  let hugPhase = 0;
  const uHugGain = uniform("uHugGain");
  const uPx = uniform("uPx");
  const uDpr = uniform("uDpr");
  const uDensity = uniform("uDensity");
  const patternNames = Object.keys(PATTERNS) as PatternState[];
  const patternUniforms = patternNames.map((name) => uniform(PATTERNS[name]));
  const weights = patternNames.map(() => 0);

  gl.disable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let state: FigureState = "idle";
  let stateStartTime = 0;
  let frame = { width: 0, height: 0, cx: 0, cy: 0, unit: 100 };
  let dpr = 1;
  let time = 0;

  let headYaw = 0;
  let headPitch = 0;
  let headRoll = 0;
  let follow = 1;
  let lookX = 0;
  let lookY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let presence = 0;
  let rippleAge = 100;
  let rippleStrength = 0;
  let loud = 0;

  const actionTarget = createZeroPose();
  const actionCur = createZeroPose();

  // Expressive 3D Eye & Facial Expression state
  let eyeGazeX = 0;
  let eyeGazeY = 0;
  let exprFocus = 0;
  let exprSurprise = 0;
  let exprSuspicion = 0;
  let surpriseImpulse = 0;
  let dwellFocus = 0;
  let sideSuspicion = 0;
  let wakeOpen = 1;

  // Random natural blinking & occasional double-blink
  let blinkElapsed = 1;
  let blinkDuration = 0.16;
  let nextBlinkIn = 1.9 + Math.random() * 2.4;
  let pendingDoubleBlink = false;
  let blinkVal = 0;

  // Visitor activity & idle eye saccades
  let lastRawX = Number.NaN;
  let lastRawY = Number.NaN;
  let lastMoveTime = 0;
  let prevUx = 0;
  let prevUy = 0;
  let idleBlend = 0;
  let idleTargetX = 0;
  let idleTargetY = 0;
  let idleTimer = 1.4;
  let idleMoodTimer = 2.6;
  let idleFocusTarget = 0;
  let idleSuspicionTarget = 0;
  let idleSurpriseTarget = 0;

  const step = (dt: number) => {
    const damp = Math.exp(-dt * 7);
    const tp = target.pos;
    for (let i = 0; i < count; i++) {
      const k = stiff[i] * dt;
      for (let j = i * 3, end = j + 3; j < end; j++) {
        const v = (vel[j] + (tp[j] - pos[j]) * k) * damp;
        vel[j] = v;
        pos[j] += v * dt;
      }
    }

    const ease = Math.min(1, dt * 2.6);
    patternNames.forEach((name, i) => {
      weights[i] += ((state === name ? 1 : 0) - weights[i]) * ease;
    });
    const pose = POSE[state] ?? REST;
    headYaw += (pose.yaw - headYaw) * ease;
    headPitch += (pose.pitch - headPitch) * ease;
    headRoll += (pose.roll - headRoll) * ease;
    follow += (pose.follow - follow) * ease;

    const heard = state === "voice" ? clamp(level.current, 0, 1) : 0;
    loud += (heard - loud) * Math.min(1, dt * (heard > loud ? 20 : 6));

    const { x, y, on, localOn } = pointer.current;
    const rect = canvas.getBoundingClientRect();
    const ux = (x - rect.left - frame.cx) / frame.unit;
    const uy = -(y - rect.top - frame.cy) / frame.unit;
    const eyeSpaceY = uy - (EYE.y - 0.02);

    // Detect real pointer movement & cursor velocity for natural reactions
    const moved =
      on &&
      (Number.isNaN(lastRawX) || Math.hypot(x - lastRawX, y - lastRawY) > 1.2);
    let cursorSpeed = 0;
    if (moved) {
      if (!Number.isNaN(lastRawX) && dt > 0.001) {
        cursorSpeed = Math.hypot(ux - prevUx, uy - prevUy) / dt;
      }
      lastRawX = x;
      lastRawY = y;
      prevUx = ux;
      prevUy = uy;
      lastMoveTime = time;
    } else if (on && Number.isNaN(lastRawX)) {
      lastRawX = x;
      lastRawY = y;
      prevUx = ux;
      prevUy = uy;
    }

    presence += ((localOn ? 1 : 0) - presence) * Math.min(1, dt * 5);
    if (localOn) {
      const quick = Math.min(1, dt * 12);
      pointerX += (ux - pointerX) * quick;
      pointerY += (uy - pointerY) * quick;
    }

    // Idle eye movement when visitor is inactive (> 2.2s) or pointer off canvas
    const isAsleep = state === "asleep";
    const inactive = !on || time - lastMoveTime > 2.2;
    idleBlend +=
      ((inactive && !isAsleep ? 1 : 0) - idleBlend) *
      Math.min(1, dt * (inactive ? 1.8 : 9));

    idleTimer -= dt;
    if (idleTimer <= 0) {
      const wide = Math.random() < 0.25 ? 0.85 : 0.48;
      const nextX = (Math.random() * 2 - 1) * wide;
      const nextY = (Math.random() * 2 - 1) * 0.44 + 0.05;
      // Trigger realistic orienting blink on larger saccades
      if (
        idleBlend > 0.4 &&
        Math.hypot(nextX - idleTargetX, nextY - idleTargetY) > 0.65 &&
        nextBlinkIn > 0.35
      ) {
        nextBlinkIn = 0.02;
      }
      idleTargetX = nextX;
      idleTargetY = nextY;
      idleTimer = 1.2 + Math.random() * 2.4;
    }

    idleMoodTimer -= dt;
    if (idleMoodTimer <= 0) {
      const roll = Math.random();
      if (roll < 0.38) {
        idleFocusTarget = 0;
        idleSuspicionTarget = 0;
        idleSurpriseTarget = 0;
      } else if (roll < 0.66) {
        idleFocusTarget = 0.45 + Math.random() * 0.35;
        idleSuspicionTarget = 0;
        idleSurpriseTarget = 0;
      } else if (roll < 0.9) {
        idleFocusTarget = 0.15;
        idleSuspicionTarget =
          (idleTargetX >= 0 ? 1 : -1) * (0.65 + Math.random() * 0.3);
        idleSurpriseTarget = 0;
      } else {
        idleFocusTarget = 0;
        idleSuspicionTarget = 0;
        idleSurpriseTarget = 0.55;
      }
      idleMoodTimer = 2.4 + Math.random() * 3.0;
    }

    // Update full-body choreographed action rig and damp transitions smoothly
    computeActionPose(actionTarget, state, time, time - stateStartTime, loud);
    const rigEase = 1 - Math.exp(-dt * 8.2);
    const limbEase = 1 - Math.exp(-dt * 9.5);
    const mixNum = (cur: number, dst: number, a: number) => cur + (dst - cur) * a;
    actionCur.bodyYaw = mixNum(actionCur.bodyYaw, actionTarget.bodyYaw, rigEase);
    actionCur.bodyPitch = mixNum(actionCur.bodyPitch, actionTarget.bodyPitch, rigEase);
    actionCur.bodyShiftX = mixNum(actionCur.bodyShiftX, actionTarget.bodyShiftX, rigEase);
    actionCur.bodyShiftY = mixNum(actionCur.bodyShiftY, actionTarget.bodyShiftY, rigEase);
    actionCur.bodyShiftZ = mixNum(actionCur.bodyShiftZ, actionTarget.bodyShiftZ, rigEase);
    actionCur.headYaw = mixNum(actionCur.headYaw, actionTarget.headYaw, rigEase);
    actionCur.headPitch = mixNum(actionCur.headPitch, actionTarget.headPitch, rigEase);
    actionCur.headRoll = mixNum(actionCur.headRoll, actionTarget.headRoll, rigEase);
    actionCur.mouthOpen =
      actionTarget.mouthOpen < 0
        ? actionCur.mouthOpen < 0.01
          ? -1
          : mixNum(actionCur.mouthOpen, 0, rigEase)
        : actionCur.mouthOpen < 0
          ? actionTarget.mouthOpen * rigEase
          : mixNum(actionCur.mouthOpen, actionTarget.mouthOpen, 1 - Math.exp(-dt * 14));
    actionCur.mouthWide = mixNum(actionCur.mouthWide, actionTarget.mouthWide, rigEase);

    actionCur.rReach = mixNum(actionCur.rReach, actionTarget.rReach, limbEase);
    actionCur.rHx = mixNum(actionCur.rHx, actionTarget.rHx, limbEase);
    actionCur.rHy = mixNum(actionCur.rHy, actionTarget.rHy, limbEase);
    actionCur.rBend = mixNum(actionCur.rBend, actionTarget.rBend, limbEase);
    actionCur.rEx = mixNum(actionCur.rEx, actionTarget.rEx, limbEase);
    actionCur.rEy = mixNum(actionCur.rEy, actionTarget.rEy, limbEase);
    actionCur.rLine = mixNum(actionCur.rLine, actionTarget.rLine, limbEase);
    actionCur.rRing = mixNum(actionCur.rRing, actionTarget.rRing, limbEase);
    actionCur.rRectL = mixNum(actionCur.rRectL, actionTarget.rRectL, limbEase);
    actionCur.rRectT = mixNum(actionCur.rRectT, actionTarget.rRectT, limbEase);
    actionCur.rRectR = mixNum(actionCur.rRectR, actionTarget.rRectR, limbEase);
    actionCur.rRectB = mixNum(actionCur.rRectB, actionTarget.rRectB, limbEase);
    actionCur.rDust = mixNum(actionCur.rDust, actionTarget.rDust, limbEase);

    actionCur.lReach = mixNum(actionCur.lReach, actionTarget.lReach, limbEase);
    actionCur.lHx = mixNum(actionCur.lHx, actionTarget.lHx, limbEase);
    actionCur.lHy = mixNum(actionCur.lHy, actionTarget.lHy, limbEase);
    actionCur.lBend = mixNum(actionCur.lBend, actionTarget.lBend, limbEase);
    actionCur.lEx = mixNum(actionCur.lEx, actionTarget.lEx, limbEase);
    actionCur.lEy = mixNum(actionCur.lEy, actionTarget.lEy, limbEase);
    actionCur.lLine = mixNum(actionCur.lLine, actionTarget.lLine, limbEase);
    actionCur.lRing = mixNum(actionCur.lRing, actionTarget.lRing, limbEase);
    actionCur.lRectL = mixNum(actionCur.lRectL, actionTarget.lRectL, limbEase);
    actionCur.lRectT = mixNum(actionCur.lRectT, actionTarget.lRectT, limbEase);
    actionCur.lRectR = mixNum(actionCur.lRectR, actionTarget.lRectR, limbEase);
    actionCur.lRectB = mixNum(actionCur.lRectB, actionTarget.lRectB, limbEase);
    actionCur.lDust = mixNum(actionCur.lDust, actionTarget.lDust, limbEase);

    // Cursor gaze tracking merged cleanly with choreographed action focus
    const cursorGazeX = on ? clamp(ux / 2.6, -1, 1) : 0;
    const cursorGazeY = on ? clamp(eyeSpaceY / 2.2, -1, 1) : 0;

    let targetEyeX = cursorGazeX * (1 - idleBlend) + idleTargetX * idleBlend;
    let targetEyeY = cursorGazeY * (1 - idleBlend) + idleTargetY * idleBlend;

    if (actionTarget.eyeBlend > 0) {
      targetEyeX =
        targetEyeX * (1 - actionTarget.eyeBlend) +
        actionTarget.eyeX * actionTarget.eyeBlend;
      targetEyeY =
        targetEyeY * (1 - actionTarget.eyeBlend) +
        actionTarget.eyeY * actionTarget.eyeBlend;
    } else if (isAsleep) {
      targetEyeX = 0;
      targetEyeY = -0.35;
    }

    // Eyes dart smoothly & ahead of head follow-through
    const eyeEase = 1 - Math.exp(-dt * (state === "reading" ? 16 : 13.5));
    eyeGazeX += (targetEyeX - eyeGazeX) * eyeEase;
    eyeGazeY += (targetEyeY - eyeGazeY) * eyeEase;

    const headLookTargetX = targetEyeX * 0.85;
    const headLookTargetY = -targetEyeY * 0.85;
    const headEase = 1 - Math.exp(-dt * 4.2);
    lookX += (headLookTargetX - lookX) * headEase;
    lookY += (headLookTargetY - lookY) * headEase;

    // Interactive expression triggers: focus, surprise, suspicious asymmetry
    const distToFace = Math.hypot(ux, eyeSpaceY);
    if (on && localOn && distToFace < 1.25 && cursorSpeed < 1.8 && !inactive) {
      dwellFocus = Math.min(1, dwellFocus + dt * 0.85);
    } else {
      dwellFocus = Math.max(0, dwellFocus - dt * 1.4);
    }

    if (on && cursorSpeed > 8.5 && distToFace < 2.8) {
      surpriseImpulse = Math.max(surpriseImpulse, clamp((cursorSpeed - 8.5) / 8, 0.45, 0.92));
    }
    surpriseImpulse = Math.max(0, surpriseImpulse - dt * 1.35);

    if (on && !inactive && Math.abs(ux) > 1.1 && cursorSpeed < 1.5 && state === "idle") {
      const dir = ux >= 0 ? 1 : -1;
      sideSuspicion += (dir * 0.88 - sideSuspicion) * Math.min(1, dt * 1.8);
    } else {
      sideSuspicion += (0 - sideSuspicion) * Math.min(1, dt * 2.6);
    }

    const isQuietIdle = state === "idle";
    const targetFocus = isAsleep
      ? 0
      : clamp(
          actionTarget.focus +
            dwellFocus * 0.65 +
            (isQuietIdle ? idleFocusTarget * idleBlend * 0.45 : 0),
          0,
          1,
        );
    const targetSurprise = isAsleep
      ? 0
      : clamp(
          actionTarget.surprise +
            surpriseImpulse +
            (isQuietIdle ? idleSurpriseTarget * idleBlend * 0.5 : 0),
          0,
          1,
        );
    const targetSuspicion = isAsleep
      ? 0
      : clamp(
          actionTarget.suspicion +
            sideSuspicion * (1 - idleBlend) +
            (isQuietIdle ? idleSuspicionTarget * idleBlend * 0.5 : 0),
          -1,
          1,
        );

    const exprEase = 1 - Math.exp(-dt * 7.5);
    exprFocus += (targetFocus - exprFocus) * exprEase;
    exprSurprise += (targetSurprise - exprSurprise) * exprEase;
    exprSuspicion += (targetSuspicion - exprSuspicion) * exprEase;
    wakeOpen += (actionTarget.wake - wakeOpen) * (1 - Math.exp(-dt * 5.5));

    // Randomized natural blinking (with occasional quick double-blink)
    if (isAsleep) {
      blinkVal += (0.94 - blinkVal) * Math.min(1, dt * 5);
    } else if (actionTarget.wake < 0.9) {
      const wakeBlink = 1 - clamp((actionTarget.wake - 0.14) / 0.86, 0, 1);
      blinkVal += (wakeBlink * 0.9 - blinkVal) * Math.min(1, dt * 7);
    } else {
      nextBlinkIn -= dt;
      if (nextBlinkIn <= 0 && blinkElapsed >= blinkDuration) {
        blinkElapsed = 0;
        blinkDuration = 0.145 + Math.random() * 0.04;
        if (!pendingDoubleBlink && Math.random() < 0.18) {
          pendingDoubleBlink = true;
          nextBlinkIn = 0.24;
        } else {
          pendingDoubleBlink = false;
          nextBlinkIn = 2.1 + Math.random() * 3.5;
        }
      }
      if (blinkElapsed < blinkDuration) {
        blinkElapsed += dt;
        const tB = clamp(blinkElapsed / blinkDuration, 0, 1);
        const rawBlink =
          tB < 0.35
            ? smooth(0, 0.35, tB)
            : 1 - smooth(0.35, 1, tB);
        blinkVal = rawBlink;
      } else {
        blinkVal += (0 - blinkVal) * Math.min(1, dt * 18);
      }
    }

    rippleAge += dt;
  };

  const place = () => {
    const r = rig?.current;
    if (r) {
      frame.cx = r.x;
      frame.cy = r.y;
      frame.unit = Math.max(1, r.u);
    }
    const { width, height, cx, cy, unit } = frame;
    gl.uniform2f(uCenter, (cx / width) * 2 - 1, 1 - (cy / height) * 2);
    gl.uniform2f(uScale, (unit * 2) / width, (unit * 2) / height);
    gl.uniform1f(uSize, Math.max(1, unit * 0.0054) * dpr);
    gl.uniform1f(uPx, 1 / unit);
    gl.uniform1f(uDpr, dpr);
    gl.uniform1f(uDensity, clamp((unit / 150) ** 0.9, 0.16, 1));

    const ux = (px: number) => (px - cx) / unit;
    const uy = (py: number) => -(py - cy) / unit;
    if (!r) {
      for (const location of uArm) gl.uniform4f(location, 0, 0, 0, 0);
      gl.uniform2f(uOccOn, 0, 0);
      gl.uniform3f(uHugOn, 0, 0, 0);
      gl.uniform3f(uHugFlow, 0, 0, 14 / unit);
      return;
    }
    (["r", "l"] as const).forEach((p, i) => {
      const v = (k: string) =>
        (r as unknown as Record<string, number>)[p + k] ?? 0;
      gl.uniform4f(uArm[i], ux(v("Hx")), uy(v("Hy")), v("Reach"), v("Bend"));
      gl.uniform4f(
        uArm[2 + i],
        ux(v("Ex")),
        uy(v("Ey")),
        v("Line"),
        v("Ring"),
      );
      gl.uniform4f(uArm[4 + i], v("Dust"), v("Warm"), v("Occlude"), 0);
      gl.uniform4f(
        uArm[6 + i],
        ux(v("RectL")),
        uy(v("RectT")),
        ux(v("RectR")),
        uy(v("RectB")),
      );
    });
    gl.uniform4f(uOcc, ux(r.occL), uy(r.occT), ux(r.occR), uy(r.occB));
    gl.uniform2f(uOccOn, r.occOn, r.occInset / unit);
    gl.uniform4f(uHug, ux(r.hugL), uy(r.hugT), ux(r.hugR), uy(r.hugB));
    gl.uniform3f(uHugOn, r.hug, r.hugScan, uy(r.hugScanY));
    gl.uniform3f(uHugFlow, r.hugFlow ?? 0, hugPhase, (r.hugRad ?? 14) / unit);
    gl.uniform1f(uHugGain, HUG_GAIN);
  };

  const draw = () => {
    if (!frame.width) return;
    gl.clear(gl.COLOR_BUFFER_BIT);
    place();
    gl.uniform1f(uTime, time);
    const r = rig?.current;
    const headFollow = Math.max(follow, 0.25 * (1 - (state === "asleep" ? 1 : 0)));
    const gazeRoll = lookX * 0.036 * headFollow + exprSuspicion * 0.045;
    gl.uniform2f(
      uHead,
      headYaw + actionCur.headYaw + lookX * 0.42 * headFollow + (r?.yaw ?? 0),
      headPitch +
        actionCur.headPitch +
        lookY * 0.2 * headFollow -
        exprSurprise * 0.04 +
        (r?.pitch ?? 0),
    );
    gl.uniform2f(
      uBody,
      actionCur.bodyYaw + lookX * 0.09 * headFollow + Math.sin(time * 0.4) * 0.035,
      actionCur.bodyPitch + lookY * 0.04 * headFollow + Math.sin(time * 0.31) * 0.015,
    );
    gl.uniform3f(
      uBodyShift,
      actionCur.bodyShiftX,
      actionCur.bodyShiftY,
      actionCur.bodyShiftZ,
    );
    gl.uniform1f(uRoll, headRoll + actionCur.headRoll + gazeRoll + (r?.roll ?? 0));
    gl.uniform1f(uLevel, loud);
    const lipsNow = mouth?.current;
    gl.uniform2f(
      uMouth,
      lipsNow
        ? clamp(lipsNow.open, 0, 1)
        : actionCur.mouthOpen >= 0
          ? clamp(actionCur.mouthOpen, 0, 1)
          : -1,
      lipsNow ? lipsNow.wide : actionCur.mouthWide,
    );

    // Synchronized left (-1) and right (+1) 3D eye lens geometry uniforms
    const baseShiftX = clamp(eyeGazeX * 0.044, -0.044, 0.044);
    const baseShiftY = clamp(eyeGazeY * 0.034, -0.034, 0.038);
    const baseW = 1 + 0.08 * exprFocus + 0.09 * exprSurprise;
    const baseTop = 1 - 0.36 * exprFocus + 0.62 * exprSurprise;
    const baseBot = 1 - 0.24 * exprFocus + 0.32 * exprSurprise;
    const baseTilt = 0.42 * exprFocus - 0.28 * exprSurprise;

    // Asymmetric suspicious expression: one eye squints sharply, the other arches
    const susp = exprSuspicion;
    const squintL = Math.max(0, susp);
    const raiseL = Math.max(0, -susp);
    const squintR = Math.max(0, -susp);
    const raiseR = Math.max(0, susp);

    const wL = baseW * (1 + 0.08 * squintL - 0.03 * raiseL);
    const topL = baseTop * (1 - 0.48 * squintL + 0.3 * raiseL);
    const botL = baseBot * (1 - 0.3 * squintL + 0.1 * raiseL);
    const tiltL = baseTilt + 0.44 * squintL - 0.3 * raiseL;
    const shiftYL = baseShiftY - 0.004 * squintL + 0.006 * raiseL;

    const wR = baseW * (1 + 0.08 * squintR - 0.03 * raiseR);
    const topR = baseTop * (1 - 0.48 * squintR + 0.3 * raiseR);
    const botR = baseBot * (1 - 0.3 * squintR + 0.1 * raiseR);
    const tiltR = baseTilt + 0.44 * squintR - 0.3 * raiseR;
    const shiftYR = baseShiftY - 0.004 * squintR + 0.006 * raiseR;

    gl.uniform2f(uEyeLookL, baseShiftX, shiftYL);
    gl.uniform2f(uEyeLookR, baseShiftX, shiftYR);
    gl.uniform4f(uEyeShapeL, wL, topL, botL, blinkVal);
    gl.uniform4f(uEyeShapeR, wR, topR, botR, blinkVal);
    gl.uniform2f(uEyeTilt, tiltL, tiltR);
    gl.uniform1f(uEyeOpen, wakeOpen);

    gl.uniform3f(uPointer, pointerX, pointerY, presence);
    gl.uniform2f(uRipple, rippleAge, rippleStrength);
    patternUniforms.forEach((location, i) =>
      gl.uniform1f(location, weights[i]),
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos);
    gl.drawArrays(gl.POINTS, 0, count);
  };

  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    time += dt;
    hugPhase += dt * clamp(rig?.current?.hugFlow ?? 0, 0, 1);
    step(dt);
    draw();
    raf = requestAnimationFrame(tick);
  };
  const start = () => {
    if (raf || reduced) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const watcher = new IntersectionObserver(([entry]) =>
    entry.isIntersecting ? start() : stop(),
  );
  watcher.observe(canvas);

  return {
    setState(next) {
      if (state !== next) {
        stateStartTime = time;
      }
      state = next;
      if (!reduced) return;
      patternNames.forEach((name, i) => (weights[i] = next === name ? 1 : 0));
      const pose = POSE[next] ?? REST;
      headYaw = pose.yaw;
      headPitch = pose.pitch;
      headRoll = pose.roll;
      computeActionPose(actionCur, next, time, 1.4, 0.45);
      exprFocus = actionCur.focus;
      exprSurprise = actionCur.surprise;
      exprSuspicion = actionCur.suspicion;
      wakeOpen = actionCur.wake;
      blinkVal = next === "asleep" ? 0.94 : 0;
      draw();
    },

    setHaloStyle(index) {
      gl.uniform1f(uHaloStyle, index);
      if (reduced) draw();
    },

    ripple(strength) {
      if (reduced) return;
      rippleAge = 0;
      rippleStrength = strength;
      surpriseImpulse = 1;
    },

    refresh() {
      draw();
    },

    pulse() {
      if (reduced) return;
      const tn = target.nor;
      for (let i = 0; i < count; i++) {
        const kick = 0.5 + Math.random() * 1.1;
        for (let j = i * 3, end = j + 3; j < end; j++) vel[j] += tn[j] * kick;
      }
    },

    setFrame(width, height, cx, cy, unit) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      frame = { width, height, cx, cy, unit };
      if (reduced) draw();
    },

    destroy() {
      stop();
      watcher.disconnect();
      for (const b of buffers) {
        if (b) gl.deleteBuffer(b);
      }
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      gl.deleteProgram(program);
    },
  };
}

/* ───────────────────────────── React ───────────────────────────── */

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
}

export type ParticleAgentState = Exclude<FigureState, "halo">;

export const PARTICLE_AGENT_STATES: {
  id: ParticleAgentState;
  label: string;
  note: string;
}[] = [
  {
    id: "idle",
    label: "Idle",
    note: "Stands calmly at rest, breathing subtly and blinking naturally.",
  },
  {
    id: "listening",
    label: "Listening",
    note: "Leans forward attentively with a subtle head turn and widened gaze.",
  },
  {
    id: "thinking",
    label: "Thinking",
    note: "Looks upward and tilts thoughtfully while pondering.",
  },
  {
    id: "voice",
    label: "Voice",
    note: "Animates the mouth and vocal energy ripples while preparing to speak.",
  },
  {
    id: "research",
    label: "Research",
    note: "Sweeps focused eyes and head steadily across a scanning coordinate grid.",
  },
  {
    id: "review",
    label: "Review",
    note: "Scans downward line by line and nods attentively.",
  },
  {
    id: "analyse",
    label: "Analyse",
    note: "Examines rising data columns across the torso with focused eyes.",
  },
  {
    id: "reading",
    label: "Reading",
    note: "Tilts slightly forward and moves focused eyes cleanly across rows.",
  },
  {
    id: "speaking",
    label: "Speaking",
    note: "Stands upright and confident with animated speech movement.",
  },
  {
    id: "streaming",
    label: "Streaming",
    note: "Lowers posture into an active workstation stance while monitoring streams.",
  },
  {
    id: "error",
    label: "Error",
    note: "Pauses abruptly with a confused head tilt and frustrated expression.",
  },
  {
    id: "asleep",
    label: "Asleep",
    note: "Lowers the head, closes the eyes, and breathes slowly.",
  },
  {
    id: "greeting",
    label: "Greeting",
    note: "Perks upright with a warm head tilt and welcoming expression.",
  },
  {
    id: "excited",
    label: "Excited",
    note: "Bounces energetically with a wide, joyful expression.",
  },
  {
    id: "success",
    label: "Success",
    note: "Gives a confident approving nod with bright eyes.",
  },
  {
    id: "uploading",
    label: "Uploading",
    note: "Lifts gaze and posture upward while tracking outgoing transfer.",
  },
  {
    id: "downloading",
    label: "Downloading",
    note: "Tracks incoming transfer downward with focused eyes.",
  },
  {
    id: "executing",
    label: "Executing",
    note: "Lowers into a steady, focused posture while executing tasks.",
  },
  {
    id: "connecting",
    label: "Connecting",
    note: "Looks smoothly side-to-side while establishing a connection.",
  },
  {
    id: "waking",
    label: "Waking Up",
    note: "Slowly raises the head, opens the eyes, and returns upright.",
  },
];

const UNITS_PER_SLOT = 2.25;

export interface ParticleAgentProps {
  /** What the agent is doing. Changes cross-fade. Default "idle". */
  state?: ParticleAgentState;
  /** Loudness 0..1 for the "voice" state. */
  level?: number;
  /** Turn the head toward the cursor while idle. Default true. */
  followCursor?: boolean;
  /** Size and place it with this, e.g. "h-[560px] w-full" or "absolute inset-0". */
  className?: string;
}

export function ParticleAgent({
  state = "idle",
  level,
  followCursor = true,
  className,
}: ParticleAgentProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const engine = useRef<FigureEngine | null>(null);
  const pointer = useRef<PointerState>({
    x: 0,
    y: 0,
    on: false,
    localOn: false,
  });
  const loudness = useRef(0);
  const reduced = useReducedMotion();
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const resting = followCursor && state !== "asleep";

  useEffect(() => {
    const el = canvas.current;
    const home = slot.current;
    if (!el || !home) return;
    const figure = createFigure(el, { reduced, pointer, level: loudness });
    if (!figure) {
      setWebglUnavailable(true);
      return;
    }
    setWebglUnavailable(false);
    engine.current = figure;

    const measure = () => {
      const c = el.getBoundingClientRect();
      const s = home.getBoundingClientRect();
      if (!c.width || !c.height) return;
      figure.setFrame(
        c.width,
        c.height,
        s.left - c.left + s.width / 2,
        s.top - c.top + s.height / 2,
        s.height / UNITS_PER_SLOT,
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(home);
    measure();

    return () => {
      observer.disconnect();
      figure.destroy();
      engine.current = null;
    };
  }, [reduced]);

  useEffect(() => {
    engine.current?.setState(state);
  }, [state, reduced]);

  // Global cursor gaze tracking across awake states
  useEffect(() => {
    if (!resting) {
      pointer.current = { ...pointer.current, on: false, localOn: false };
      return;
    }
    const handleGlobalMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.current = {
        ...pointer.current,
        x: event.clientX,
        y: event.clientY,
        on: true,
      };
    };
    const handleGlobalLeave = () => {
      pointer.current = { ...pointer.current, on: false, localOn: false };
    };
    window.addEventListener("pointermove", handleGlobalMove, { passive: true });
    document.addEventListener("pointerleave", handleGlobalLeave);
    return () => {
      window.removeEventListener("pointermove", handleGlobalMove);
      document.removeEventListener("pointerleave", handleGlobalLeave);
    };
  }, [resting]);

  // Loudness: caller prop, or a simulated speech envelope
  useEffect(() => {
    if (state !== "voice") {
      loudness.current = 0;
      return;
    }
    if (level !== undefined) {
      loudness.current = level;
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const phrase = Math.max(0, Math.sin(t * 1.3)) ** 0.4;
      const syllable = 0.5 + 0.5 * Math.sin(t * 17 + Math.sin(t * 5.3) * 2);
      loudness.current = 0.12 + 0.55 * phrase * syllable;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state, level]);

  const handleClick = () => {
    engine.current?.ripple(1.6);
    engine.current?.pulse();
  };

  if (webglUnavailable) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#07090f] text-center p-6 ${className ?? "relative h-[560px] w-full"}`}
      >
        <span className="font-display text-3xl font-extrabold tracking-tight text-[#f5f7ff] spider-title-edge mb-2">
          AQVERION
        </span>
        <span className="font-mono-tech text-xs text-[#9299aa]">
          Spider-Verse Neural Agent
        </span>
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden bg-transparent cursor-pointer select-none ${className ?? "relative h-[560px] w-full"}`}
      onPointerMove={(event) => {
        if (event.pointerType === "touch") return;
        pointer.current = {
          x: event.clientX,
          y: event.clientY,
          on: resting,
          localOn: resting,
        };
      }}
      onPointerLeave={() => {
        pointer.current = { ...pointer.current, localOn: false };
      }}
      onClick={handleClick}
    >
      <div className="relative h-full w-full">
        <canvas
          ref={canvas}
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        <div className="absolute inset-0 grid place-items-center pointer-events-none">
          <div ref={slot} className="h-[82%] w-full" />
        </div>
      </div>
    </div>
  );
}
