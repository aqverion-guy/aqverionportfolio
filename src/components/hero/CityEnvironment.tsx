import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildSpiderCity } from '../../three/buildSpiderCity';
import { buildSpiderDeveloper } from '../../three/buildSpiderDeveloper';

export function CityEnvironment() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);

    // Detect software WebGL strictly for rendering cost / frame pacing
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
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 280);
    const height = Math.max(container.clientHeight, 380);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'pointer';
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D Spider-Verse rooftop featuring Akash Singh overlooking a midnight city skyline',
    );
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07090f);
    scene.fog = new THREE.FogExp2(0x07090f, 0.068);

    // Studio environment map for crisp metallic glasses & rooftop puddle reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
    camera.position.set(0.15, 1.58, 5.15);
    camera.lookAt(0, 1.15, 0);

    // Spider-Verse Cinematic Lighting Rig (warm front key + crimson left rim + electric-blue right rim)
    const keyLight = new THREE.DirectionalLight(0xf6f0e8, 1.9);
    keyLight.position.set(1.8, 4.2, 4.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.4;
    keyLight.shadow.camera.right = 3.4;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -1.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Spider Crimson rim light (left silhouette)
    const crimsonRim = new THREE.DirectionalLight(0xe62429, 2.35);
    crimsonRim.position.set(-4.2, 2.6, -1.8);
    scene.add(crimsonRim);

    // Electric Blue rim light (right silhouette)
    const blueRim = new THREE.DirectionalLight(0x1e6bff, 2.45);
    blueRim.position.set(4.2, 2.4, -1.6);
    scene.add(blueRim);

    // Cool midnight hemisphere ambient fill
    const hemi = new THREE.HemisphereLight(0x52699e, 0x0b0e18, 0.72);
    scene.add(hemi);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const city = buildSpiderCity(maxAnisotropy, isMobile);
    scene.add(city.root);

    const hero = buildSpiderDeveloper(maxAnisotropy);
    hero.root.position.set(0, 0, 0.15);
    scene.add(hero.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Interaction state
    const targetLook = { x: 0, y: 0 };
    const currentEyes = { x: 0, y: 0 };
    const currentHead = { x: 0, y: 0 };
    const currentTorso = { x: 0, y: 0 };
    let hovered = false;
    let hoverWeight = 0;
    let waveTimer = -1;
    let nextBlinkAt = 2.8;
    let blinkTimer = -1;
    let doubleBlinkPending = false;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.34;
      targetLook.x = THREE.MathUtils.clamp(
        (clientX - cx) / Math.max(window.innerWidth * 0.45, 220),
        -1,
        1,
      );
      targetLook.y = THREE.MathUtils.clamp(
        (clientY - cy) / Math.max(window.innerHeight * 0.45, 220),
        -1,
        1,
      );
    };

    const handlePointerMove = (e: PointerEvent) => updatePointer(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleLeave = () => {
      targetLook.x = 0;
      targetLook.y = 0;
    };
    const handleEnter = () => {
      hovered = true;
    };
    const handleExit = () => {
      hovered = false;
    };
    const triggerWave = () => {
      waveTimer = 0;
      if (blinkTimer < 0) {
        blinkTimer = 0;
        doubleBlinkPending = true;
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    renderer.domElement.addEventListener('pointerenter', handleEnter);
    renderer.domElement.addEventListener('pointerleave', handleExit);
    renderer.domElement.addEventListener('click', triggerWave);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const handleContextRestored = () => scheduleNextFrame();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 260);
      const h = Math.max(container.clientHeight, 340);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;
    const motionScale = prefersReducedMotion ? 0.3 : 1.0;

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
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      // Damped biomechanical follow hierarchy
      currentEyes.x = THREE.MathUtils.damp(currentEyes.x, targetLook.x, 14, dt);
      currentEyes.y = THREE.MathUtils.damp(currentEyes.y, targetLook.y, 14, dt);
      currentHead.x = THREE.MathUtils.damp(currentHead.x, targetLook.x, 6.2, dt);
      currentHead.y = THREE.MathUtils.damp(currentHead.y, targetLook.y, 6.2, dt);
      currentTorso.x = THREE.MathUtils.damp(currentTorso.x, targetLook.x, 2.8, dt);
      currentTorso.y = THREE.MathUtils.damp(currentTorso.y, targetLook.y, 2.8, dt);

      // Hover reaction (subtle lean closer + energy boost on crimson/blue rim)
      hoverWeight = THREE.MathUtils.damp(hoverWeight, hovered ? 1 : 0, 5.5, dt);
      crimsonRim.intensity = 2.35 + hoverWeight * 0.75;
      blueRim.intensity = 2.45 + hoverWeight * 0.75;

      // Natural idle breathing & slight weight sway
      const breath = Math.sin(elapsed * 1.6) * 0.016 * motionScale;
      const sway = Math.sin(elapsed * 0.85) * 0.015 * motionScale;
      hero.hipsPivot.position.y = 0.88 + breath * 0.55 + hoverWeight * 0.025;
      hero.hipsPivot.rotation.z = sway * 0.6;
      hero.torsoPivot.position.y = 0.1 + breath;
      hero.torsoPivot.rotation.y = currentTorso.x * 0.2;
      hero.torsoPivot.rotation.x = currentTorso.y * 0.06 + hoverWeight * 0.05;

      // Friendly wave animation on click
      let waveAmount = 0;
      let waveSwing = 0;
      if (waveTimer >= 0) {
        waveTimer += dt;
        const total = 1.65;
        if (waveTimer < total) {
          const p = waveTimer / total;
          // Smooth ramp up & down envelope
          waveAmount = p < 0.2 ? p / 0.2 : p > 0.78 ? (1 - p) / 0.22 : 1;
          waveAmount = waveAmount * waveAmount * (3 - 2 * waveAmount);
          waveSwing = Math.sin(waveTimer * 13.5) * 0.28 * waveAmount;
        } else {
          waveTimer = -1;
        }
      }

      // Smooth right-arm wave + subtle hover readiness
      const targetShoulderZ = 0.2 + hoverWeight * 0.14 + waveAmount * 2.15;
      const targetShoulderX = -0.04 - waveAmount * 0.24;
      const targetElbowX = -0.3 - waveAmount * 0.35;
      const targetElbowZ = waveSwing;

      hero.rightShoulderPivot.rotation.z = THREE.MathUtils.damp(
        hero.rightShoulderPivot.rotation.z,
        targetShoulderZ,
        9.5,
        dt,
      );
      hero.rightShoulderPivot.rotation.x = THREE.MathUtils.damp(
        hero.rightShoulderPivot.rotation.x,
        targetShoulderX,
        9.5,
        dt,
      );
      hero.rightElbowPivot.rotation.x = THREE.MathUtils.damp(
        hero.rightElbowPivot.rotation.x,
        targetElbowX,
        10,
        dt,
      );
      hero.rightElbowPivot.rotation.z = THREE.MathUtils.damp(
        hero.rightElbowPivot.rotation.z,
        targetElbowZ,
        14,
        dt,
      );

      // Gentle breathing counter-motion on left arm
      hero.leftShoulderPivot.rotation.z = -0.2 - breath * 0.8 - hoverWeight * 0.06;

      // Head orientation tracking cursor + playful tilt during wave
      hero.headPivot.rotation.y = currentHead.x * 0.54;
      hero.headPivot.rotation.x = currentHead.y * 0.28 - hoverWeight * 0.04;
      hero.headPivot.rotation.z = -currentHead.x * 0.07 + waveAmount * 0.12;

      // Expressive mask lens gaze shift & subtle squint on blink/wave
      if (blinkTimer < 0 && elapsed >= nextBlinkAt) blinkTimer = 0;
      let blinkAmount = 0;
      if (blinkTimer >= 0) {
        blinkTimer += dt;
        const dur = 0.18;
        if (blinkTimer < dur) {
          blinkAmount = Math.sin((blinkTimer / dur) * Math.PI);
        } else {
          blinkTimer = -1;
          if (doubleBlinkPending) {
            doubleBlinkPending = false;
            nextBlinkAt = elapsed + 0.12;
          } else {
            nextBlinkAt = elapsed + 3.0 + Math.random() * 2.8;
          }
        }
      }
      const squintY = Math.max(0.22, 1 - blinkAmount * 0.72 - hoverWeight * 0.14);
      const eyeYaw = (currentEyes.x - currentHead.x * 0.5) * 0.12;
      hero.leftEyePivot.scale.set(1, squintY, 1);
      hero.rightEyePivot.scale.set(1, squintY, 1);
      hero.leftEyePivot.rotation.y = eyeYaw;
      hero.rightEyePivot.rotation.y = eyeYaw;

      // Camera subtle parallax
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        0.15 + currentTorso.x * 0.28,
        2.5,
        dt,
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        1.58 - currentTorso.y * 0.12,
        2.5,
        dt,
      );
      camera.lookAt(0, 1.16, 0);

      city.update(elapsed, dt, currentTorso.x, currentTorso.y, motionScale);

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
      document.removeEventListener('mouseleave', handleLeave);
      renderer.domElement.removeEventListener('pointerenter', handleEnter);
      renderer.domElement.removeEventListener('pointerleave', handleExit);
      renderer.domElement.removeEventListener('click', triggerWave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      city.dispose();
      hero.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#10131d] p-8 text-center">
        <div className="w-24 h-24 rounded-full border border-[#e62429]/50 bg-[#07090f] flex items-center justify-center text-2xl font-display font-bold text-[#f5f7ff] mb-4">
          AS/
        </div>
        <p className="text-sm text-[#9299aa]">Interactive 3D rooftop scene requires WebGL.</p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full min-h-[420px] sm:min-h-[480px] lg:min-h-[560px] select-none"
      title="Move cursor to guide his gaze — Click to wave!"
    />
  );
}

export default CityEnvironment;
