import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ThemeMode } from '../data/portfolio';
import { buildCharacter, type CharacterRig } from '../three/buildCharacter';

interface CharacterCanvasProps {
  theme: ThemeMode;
}

export function CharacterCanvas({ theme }: CharacterCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const rigRef = useRef<CharacterRig | null>(null);
  const lightsRef = useRef<{
    scene: THREE.Scene;
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    hemi: THREE.HemisphereLight;
  } | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Sync theme changes without recreating the WebGL context
  useEffect(() => {
    themeRef.current = theme;
    const rig = rigRef.current;
    const lightSet = lightsRef.current;
    if (!rig || !lightSet) return;
    const p = rig.applyTheme(theme);
    lightSet.scene.background = new THREE.Color(p.bgHex);
    lightSet.scene.fog = new THREE.FogExp2(p.fogHex, 0.085);
    lightSet.key.color.setHex(p.keyColor);
    lightSet.key.intensity = p.keyIntensity;
    lightSet.fill.color.setHex(p.fillColor);
    lightSet.fill.intensity = p.fillIntensity;
    lightSet.rim.color.setHex(p.rimColor);
    lightSet.rim.intensity = p.rimIntensity;
    lightSet.hemi.color.setHex(p.hemiSky);
    lightSet.hemi.groundColor.setHex(p.hemiGround);
    lightSet.hemi.intensity = p.hemiIntensity;
  }, [theme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL strictly for rendering cost / pacing
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D character portrait of Akash Singh that looks at your cursor');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Studio environment map for crisp metallic glasses & pedestal trim reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.28, 4.95);
    camera.lookAt(0, 0.08, 0);

    // 3-point warm/cool studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff0dc, 2.6);
    keyLight.position.set(3.2, 4.4, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.8;
    keyLight.shadow.camera.right = 2.8;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8bb6f2, 0.9);
    fillLight.position.set(-4.0, 1.8, 3.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x6fa8ff, 1.85);
    rimLight.position.set(-1.6, 3.1, -3.8);
    scene.add(rimLight);

    const hemiLight = new THREE.HemisphereLight(0x9ab8e6, 0x1a2030, 0.72);
    scene.add(hemiLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const rig = buildCharacter(maxAnisotropy);
    rig.root.position.y = -0.06;
    scene.add(rig.root);

    rigRef.current = rig;
    lightsRef.current = {
      scene,
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
      hemi: hemiLight,
    };

    // Apply initial theme
    const initialPalette = rig.applyTheme(themeRef.current);
    scene.background = new THREE.Color(initialPalette.bgHex);
    scene.fog = new THREE.FogExp2(initialPalette.fogHex, 0.085);
    keyLight.color.setHex(initialPalette.keyColor);
    keyLight.intensity = initialPalette.keyIntensity;
    fillLight.color.setHex(initialPalette.fillColor);
    fillLight.intensity = initialPalette.fillIntensity;
    rimLight.color.setHex(initialPalette.rimColor);
    rimLight.intensity = initialPalette.rimIntensity;
    hemiLight.color.setHex(initialPalette.hemiSky);
    hemiLight.groundColor.setHex(initialPalette.hemiGround);
    hemiLight.intensity = initialPalette.hemiIntensity;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Tracking state (normalized -1..1 relative to canvas center)
    const targetLook = { x: 0, y: 0 };
    const currentHead = { x: 0, y: 0 };
    const currentEyes = { x: 0, y: 0 };
    const currentTorso = { x: 0, y: 0 };

    // Blink & click-nod state
    let nextBlinkAt = 2.6;
    let blinkTimer = -1;
    let doubleBlinkPending = false;
    let nodBoost = 0;

    const updateTargetFromClient = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.44;
      const nx = THREE.MathUtils.clamp((clientX - cx) / Math.max(window.innerWidth * 0.48, 220), -1, 1);
      const ny = THREE.MathUtils.clamp((clientY - cy) / Math.max(window.innerHeight * 0.48, 220), -1, 1);
      targetLook.x = nx;
      targetLook.y = ny;
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateTargetFromClient(e.clientX, e.clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateTargetFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handlePointerLeave = () => {
      targetLook.x = 0;
      targetLook.y = 0;
    };
    const handleCanvasClick = () => {
      nodBoost = 1.0;
      if (blinkTimer < 0) {
        blinkTimer = 0;
        doubleBlinkPending = true;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    renderer.domElement.addEventListener('click', handleCanvasClick);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const handleContextRestored = () => {
      scheduleNextFrame();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Zero-GC animation loop with software WebGL pacing
    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNextFrame() {
      if (disposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    const motionScale = prefersReducedMotion ? 0.35 : 1.0;

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      // Damped biomechanical follow hierarchy: eyes lead -> head follows -> torso leans subtly
      const headLambda = prefersReducedMotion ? 3.0 : 6.2;
      const eyeLambda = prefersReducedMotion ? 5.0 : 14.0;
      const torsoLambda = prefersReducedMotion ? 1.8 : 2.8;

      currentEyes.x = THREE.MathUtils.damp(currentEyes.x, targetLook.x, eyeLambda, dt);
      currentEyes.y = THREE.MathUtils.damp(currentEyes.y, targetLook.y, eyeLambda, dt);

      currentHead.x = THREE.MathUtils.damp(currentHead.x, targetLook.x, headLambda, dt);
      currentHead.y = THREE.MathUtils.damp(currentHead.y, targetLook.y, headLambda, dt);

      currentTorso.x = THREE.MathUtils.damp(currentTorso.x, targetLook.x, torsoLambda, dt);
      currentTorso.y = THREE.MathUtils.damp(currentTorso.y, targetLook.y, torsoLambda, dt);

      // Gentle breathing idle
      const breath = Math.sin(elapsed * 1.45) * 0.012 * motionScale;

      // Friendly nod impulse decay
      nodBoost = THREE.MathUtils.damp(nodBoost, 0, 5.2, dt);
      const nodAngle = Math.sin(nodBoost * Math.PI * 2.2) * nodBoost * 0.16;

      // Apply torso subtle lean & breath
      rig.torsoPivot.rotation.y = currentTorso.x * 0.18;
      rig.torsoPivot.rotation.x = currentTorso.y * 0.075;
      rig.torsoPivot.position.y = -1.04 + breath;

      // Apply head orientation tracking cursor
      rig.headPivot.rotation.y = currentHead.x * 0.56;
      rig.headPivot.rotation.x = currentHead.y * 0.34 + nodAngle;
      rig.headPivot.rotation.z = -currentHead.x * 0.07;

      // Independent eye tracking leading the head slightly
      const eyeYaw = (currentEyes.x - currentHead.x * 0.52) * 0.38;
      const eyePitch = (currentEyes.y - currentHead.y * 0.52) * 0.28;
      rig.leftEyePivot.rotation.y = THREE.MathUtils.clamp(eyeYaw, -0.34, 0.34);
      rig.leftEyePivot.rotation.x = THREE.MathUtils.clamp(eyePitch, -0.22, 0.22);
      rig.rightEyePivot.rotation.y = rig.leftEyePivot.rotation.y;
      rig.rightEyePivot.rotation.x = rig.leftEyePivot.rotation.x;

      // Expressive subtle eyebrow lift when looking up
      const browOffset = -currentHead.y * 0.022 + nodBoost * 0.018;
      rig.leftBrow.position.y = 0.465 + browOffset;
      rig.rightBrow.position.y = 0.465 + browOffset;
      rig.leftBrow.rotation.z = Math.PI / 2 + 0.07 + currentHead.y * 0.04;
      rig.rightBrow.rotation.z = Math.PI / 2 - 0.07 - currentHead.y * 0.04;

      // Natural randomized blinking
      if (blinkTimer < 0 && elapsed >= nextBlinkAt) {
        blinkTimer = 0;
      }
      let blinkAmount = 0;
      if (blinkTimer >= 0) {
        blinkTimer += dt;
        const duration = 0.16;
        if (blinkTimer < duration) {
          blinkAmount = Math.sin((blinkTimer / duration) * Math.PI);
        } else {
          blinkTimer = -1;
          if (doubleBlinkPending) {
            doubleBlinkPending = false;
            nextBlinkAt = elapsed + 0.12;
          } else {
            nextBlinkAt = elapsed + 2.8 + Math.random() * 2.8;
          }
        }
      }
      const upperRest = -Math.PI * 0.56;
      const upperClosed = Math.PI * 0.44;
      const lowerRest = Math.PI * 1.48;
      const lowerClosed = Math.PI * 0.58;
      const uRot = THREE.MathUtils.lerp(upperRest, upperClosed, blinkAmount);
      const lRot = THREE.MathUtils.lerp(lowerRest, lowerClosed, blinkAmount);
      rig.leftUpperLid.rotation.x = uRot;
      rig.rightUpperLid.rotation.x = uRot;
      rig.leftLowerLid.rotation.x = lRot;
      rig.rightLowerLid.rotation.x = lRot;

      // Subtle floating orbital ring & micro-satellites
      rig.orbitRing.rotation.z = 0.18 + Math.sin(elapsed * 0.4) * 0.08 * motionScale;
      rig.orbitRing.rotation.y = -0.25 + currentTorso.x * 0.25;
      rig.satellites.forEach((sat, idx) => {
        const base = sat.userData.basePos as THREE.Vector3;
        const phase = sat.userData.phase as number;
        sat.position.y = base.y + Math.sin(elapsed * 0.9 + phase) * 0.065 * motionScale;
        sat.position.x = base.x + currentTorso.x * -0.14 * (idx % 2 === 0 ? 1 : -0.8);
        sat.rotation.x = elapsed * 0.35 * motionScale + phase;
        sat.rotation.y = elapsed * 0.48 * motionScale;
      });

      renderer.render(scene, camera);
      scheduleNextFrame();
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
      renderer.domElement.removeEventListener('click', handleCanvasClick);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      rig.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      rigRef.current = null;
      lightsRef.current = null;
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center rounded-2xl border p-8 text-center"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="w-28 h-28 rounded-full flex items-center justify-center text-3xl font-display font-bold mb-4"
          style={{
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent)',
          }}
        >
          AS/
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Interactive 3D portrait requires WebGL.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full min-h-[380px] sm:min-h-[440px] lg:min-h-[520px] select-none"
      title="Move your cursor — Akash's 3D character tracks your gaze. Click to say hi!"
    />
  );
}
