import { useEffect, useRef, useState } from "react";
import { whenNearViewport } from "@/lib/lazy-visible";

/**
 * The closing call to action's 3D moment: the real ELEVEX mark, with depth,
 * slowly turning object inside a pair of orbit rings.
 * Same safety rules as the hero scene: loads on demand, draws only while
 * visible, one still frame for reduced motion, and quietly nothing if WebGL fails.
 */
type ThreeNS = typeof import("three");

export function CtaScene({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;

    const reducedMotion = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("a11y-reduce-motion");

    const near = whenNearViewport(host);

    (async () => {
      await near.promise;
      if (disposed) return;
      let THREE: ThreeNS;
      try {
        THREE = await import("three");
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;

      const small = window.matchMedia("(max-width: 1023px)").matches;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      const canvas = renderer.domElement;
      canvas.style.cssText = "width:100%;height:100%;display:block";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);

      scene.add(new THREE.AmbientLight(0x7c9dff, 0.7));
      const key = new THREE.DirectionalLight(0xffffff, 2.6);
      key.position.set(-3, 4, 6);
      scene.add(key);
      const rim = new THREE.PointLight(0x38bdf8, 55, 20, 1.5);
      rim.position.set(3.5, 2, -2.5);
      scene.add(rim);
      const fill = new THREE.PointLight(0x6366f1, 26, 16, 1.7);
      fill.position.set(-3.5, -2.5, 3);
      scene.add(fill);

      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      const root = new THREE.Group();
      scene.add(root);

      // The ELEVEX mark itself. The logo artwork is stacked in thin layers to give
      // it real thickness: the true logo on the front and back, darker blue between.
      let logo: import("three").Texture;
      try {
        logo = track(await new THREE.TextureLoader().loadAsync("/elevex-x.png"));
      } catch {
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        canvas.remove();
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) {
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        canvas.remove();
        return;
      }
      logo.colorSpace = THREE.SRGBColorSpace;
      logo.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      const markW = 3.9;
      const markH = (markW * 873) / 986;
      const plane = track(new THREE.PlaneGeometry(markW, markH));
      const faceMat = track(
        new THREE.MeshPhysicalMaterial({
          map: logo,
          alphaTest: 0.5,
          side: THREE.DoubleSide,
          metalness: 0.25,
          roughness: 0.28,
          clearcoat: 1,
          clearcoatRoughness: 0.15,
          emissive: 0xffffff,
          emissiveMap: logo,
          emissiveIntensity: small ? 0.26 : 0.36,
        }),
      );
      const edgeMat = track(
        new THREE.MeshBasicMaterial({ map: logo, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x3a5fc4 }),
      );
      const mark = new THREE.Group();
      const depth = 0.46;
      const layers = small ? 18 : 26;
      for (let i = 0; i <= layers; i++) {
        const face = i === 0 || i === layers;
        const layer = new THREE.Mesh(plane, face ? faceMat : edgeMat);
        layer.position.z = -depth / 2 + (depth * i) / layers;
        mark.add(layer);
      }
      root.add(mark);

      const ringMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 }));
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.1, 0.012, 8, small ? 96 : 220)), ringMat);
      ring.rotation.set(1.3, 0.25, 0);
      root.add(ring);
      const ring2Mat = track(new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.28 }));
      const ring2 = new THREE.Mesh(track(new THREE.TorusGeometry(3.7, 0.01, 8, small ? 96 : 220)), ring2Mat);
      ring2.rotation.set(1.0, -0.6, 0.5);
      root.add(ring2);

      const count = small ? 120 : 320;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 3 + Math.random() * 5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75;
        positions[i * 3 + 2] = r * Math.cos(phi) - 1;
      }
      const pGeo = track(new THREE.BufferGeometry());
      pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const pMat = track(
        new THREE.PointsMaterial({
          color: 0x7dd3fc,
          size: small ? 0.045 : 0.035,
          transparent: true,
          opacity: 0.7,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      const fit = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const needWidth = 8.2 / (2 * Math.tan(halfFov) * camera.aspect);
        camera.position.set(0, 0, Math.max(9, needWidth));
        camera.updateProjectionMatrix();
      };
      fit();
      const resizeObserver = new ResizeObserver(() => {
        fit();
        if (!running) render(0);
      });
      resizeObserver.observe(host);

      const target = { x: 0, y: 0 };
      const current = { x: 0, y: 0 };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = host.getBoundingClientRect();
        target.x = Math.max(-1.2, Math.min(1.2, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
        target.y = Math.max(-1.2, Math.min(1.2, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // Phones: a finger moving over the scene turns it, and so does tilting the
      // phone. Listeners are passive, so scrolling is never held up.
      let touching = false;
      const onTouch = (event: TouchEvent) => {
        const touch = event.touches[0];
        if (!touch) return;
        const rect = host.getBoundingClientRect();
        if (touch.clientY < rect.top - 40 || touch.clientY > rect.bottom + 40) return;
        touching = true;
        target.x = Math.max(-1, Math.min(1, ((touch.clientX - rect.left) / rect.width - 0.5) * 2.4));
        target.y = Math.max(-1, Math.min(1, ((touch.clientY - rect.top) / rect.height - 0.5) * 1.6));
      };
      const onTouchEnd = () => {
        touching = false;
        target.x = 0;
        target.y = 0;
      };
      let tiltBase: number | null = null;
      const onTilt = (event: DeviceOrientationEvent) => {
        if (touching || event.gamma == null || event.beta == null) return;
        if (tiltBase === null) tiltBase = event.beta;
        target.x = Math.max(-1, Math.min(1, event.gamma / 28));
        target.y = Math.max(-1, Math.min(1, (event.beta - tiltBase) / 32));
      };
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
      window.addEventListener("deviceorientation", onTilt, { passive: true });

      const render = (time: number) => {
        const t = time / 1000;
        const still = reducedMotion();
        if (!still) {
          current.x += (target.x - current.x) * 0.06;
          current.y += (target.y - current.y) * 0.06;
        }
        mark.rotation.y = still ? -0.35 : Math.sin(t * 0.55) * 0.55 + current.x * 0.5;
        mark.rotation.x = still ? 0.12 : Math.sin(t * 0.4) * 0.12 + current.y * 0.3;
        mark.position.y = still ? 0 : Math.sin(t * 0.9) * 0.1;
        ring.rotation.z = still ? 0 : t * 0.14;
        ring2.rotation.z = still ? 0.5 : -t * 0.1 + 0.5;
        particles.rotation.y = still ? 0 : t * 0.03;
        renderer.render(scene, camera);
      };

      let running = false;
      let frame = 0;
      const loop = (time: number) => {
        if (!running) return;
        render(time);
        frame = requestAnimationFrame(loop);
      };
      const start = () => {
        if (running || reducedMotion()) return;
        running = true;
        frame = requestAnimationFrame(loop);
      };
      const stop = () => {
        running = false;
        cancelAnimationFrame(frame);
      };
      let onScreen = false;
      const sync = () => (onScreen && !document.hidden ? start() : stop());
      const observer = new IntersectionObserver(
        ([entry]) => {
          onScreen = Boolean(entry?.isIntersecting);
          sync();
        },
        { threshold: 0 },
      );
      observer.observe(host);
      document.addEventListener("visibilitychange", sync);
      const motionWatcher = new MutationObserver(() => {
        if (reducedMotion()) {
          stop();
          render(0);
        } else sync();
      });
      motionWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      render(0);

      const onLost = (event: Event) => {
        event.preventDefault();
        stop();
        setFailed(true);
      };
      canvas.addEventListener("webglcontextlost", onLost);

      cleanup = () => {
        stop();
        observer.disconnect();
        motionWatcher.disconnect();
        resizeObserver.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("touchcancel", onTouchEnd);
        window.removeEventListener("deviceorientation", onTilt);
        canvas.removeEventListener("webglcontextlost", onLost);
        disposables.forEach((d) => d.dispose());
        renderer.dispose();
        canvas.remove();
      };
    })();

    return () => {
      disposed = true;
      near.cancel();
      cleanup?.();
    };
  }, []);

  if (failed) return null;
  return <div ref={hostRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
