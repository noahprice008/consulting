import { createToySpin } from "@/lib/toy-spin";
import { useEffect, useRef, useState } from "react";
import { whenNearViewport } from "@/lib/lazy-visible";

/**
 * The hero's 3D scene: a floating phone showing the ELEVEX app, glass cards
 * drifting around it, and a field of particles.
 *
 * Built to be safe on a real phone and in a real browser:
 *  - three.js is loaded on demand, so it never blocks the first paint
 *  - it only draws while it is on screen and the tab is open
 *  - reduced motion (system setting or the site's own switch) gets one still frame
 *  - if WebGL is missing or fails, it quietly renders nothing
 */

type ThreeNS = typeof import("three");

const FONT = '"Manrope", system-ui, -apple-system, "Segoe UI", sans-serif';

/** A canvas with rounded corners, drawn by `paint`, ready to use as a texture. */
function makeCanvas(w: number, h: number, radius: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, radius);
  ctx.clip();
  paint(ctx);
  ctx.restore();
  return canvas;
}

function roundedRectShape(THREE: ThreeNS, w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function tick(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx - s, cy);
  ctx.lineTo(cx - s * 0.25, cy + s * 0.7);
  ctx.lineTo(cx + s, cy - s * 0.65);
  ctx.stroke();
}

/** The phone's screen: a believable little app, drawn once. */
function paintScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0b1a33");
  bg.addColorStop(1, "#060d1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const glow = ctx.createRadialGradient(w * 0.8, h * 0.12, 10, w * 0.8, h * 0.12, w * 0.9);
  glow.addColorStop(0, "rgba(56,189,248,0.38)");
  glow.addColorStop(1, "rgba(56,189,248,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = "rgba(248,250,252,0.55)";
  ctx.font = `700 26px ${FONT}`;
  ctx.fillText("Good evening", 48, 118);
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 52px ${FONT}`;
  ctx.fillText("Your day, sorted", 48, 182);

  // Stat tiles
  const tiles: [string, string][] = [
    ["+3", "new leads"],
    ["2", "bookings"],
    ["0", "to chase"],
  ];
  tiles.forEach(([n, label], i) => {
    const x = 48 + i * 188;
    ctx.fillStyle = "rgba(248,250,252,0.07)";
    ctx.beginPath();
    ctx.roundRect(x, 224, 172, 128, 26);
    ctx.fill();
    ctx.strokeStyle = "rgba(248,250,252,0.12)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = i === 2 ? "#6ee7b7" : "#38bdf8";
    ctx.font = `800 52px ${FONT}`;
    ctx.fillText(n, x + 24, 290);
    ctx.fillStyle = "rgba(248,250,252,0.6)";
    ctx.font = `600 22px ${FONT}`;
    ctx.fillText(label, x + 24, 328);
  });

  // List rows
  const rows: [string, string, string][] = [
    ["Booking confirmed", "Thursday, 10:00", "#38bdf8"],
    ["Review request sent", "After the job was done", "#a5b4fc"],
    ["Post published", "Instagram and Facebook", "#6ee7b7"],
    ["Quote followed up", "Customer accepted", "#fcd34d"],
  ];
  rows.forEach(([title, sub, color], i) => {
    const y = 392 + i * 128;
    ctx.fillStyle = "rgba(248,250,252,0.06)";
    ctx.beginPath();
    ctx.roundRect(48, y, w - 96, 108, 28);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(104, y + 54, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    tick(ctx, 104, y + 54, 12);
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 28px ${FONT}`;
    ctx.fillText(title, 156, y + 50);
    ctx.fillStyle = "rgba(248,250,252,0.55)";
    ctx.font = `600 22px ${FONT}`;
    ctx.fillText(sub, 156, y + 82);
  });

  // Button
  const btn = ctx.createLinearGradient(48, 0, w - 48, 0);
  btn.addColorStop(0, "#2563eb");
  btn.addColorStop(1, "#38bdf8");
  ctx.fillStyle = btn;
  ctx.beginPath();
  ctx.roundRect(48, h - 190, w - 96, 108, 54);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 34px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText("Get my price", w / 2, h - 122);
  ctx.textAlign = "left";
}

/** A floating glass notification card. */
function paintCard(ctx: CanvasRenderingContext2D, w: number, h: number, kind: "review" | "booking" | "post" | "lead") {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "rgba(18,34,62,0.92)");
  g.addColorStop(1, "rgba(8,18,38,0.92)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(125,211,252,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, w - 3, h - 3, 40);
  ctx.stroke();

  const accent = { review: "#fcd34d", booking: "#38bdf8", post: "#a5b4fc", lead: "#6ee7b7" }[kind];
  ctx.fillStyle = accent;
  ctx.globalAlpha = 0.2;
  ctx.beginPath();
  ctx.arc(72, h / 2, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = accent;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (kind === "review") star(ctx, 72, h / 2 + 2, 22);
  else tick(ctx, 72, h / 2, 15);

  const copy = {
    review: ["New 5-star review", "Sent after the job was done"],
    booking: ["Booking confirmed", "Thursday at 10:00"],
    post: ["Post published", "Instagram, Facebook, TikTok"],
    lead: ["3 new leads today", "Sorted and ready for you"],
  }[kind];
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 36px ${FONT}`;
  ctx.fillText(copy[0]!, 140, h / 2 - 6);
  ctx.fillStyle = "rgba(248,250,252,0.62)";
  ctx.font = `600 27px ${FONT}`;
  ctx.fillText(copy[1]!, 140, h / 2 + 38);
}

export function HeroScene({ className = "" }: { className?: string }) {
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
        if (document.fonts?.ready) await document.fonts.ready;
      } catch {
        if (!disposed) setFailed(true);
        return;
      }
      if (disposed) return;

      const small = window.matchMedia("(max-width: 1023px)").matches;

      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "high-performance" });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
      renderer.setClearColor(0x000000, 0);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);

      // Lights: cool key from the upper left, electric rim from behind.
      scene.add(new THREE.AmbientLight(0x6b8cff, 0.55));
      const key = new THREE.DirectionalLight(0xdbeafe, 2.2);
      key.position.set(-4, 5, 6);
      scene.add(key);
      const rim = new THREE.PointLight(0x38bdf8, 38, 18, 1.6);
      rim.position.set(3.5, 1.5, -3);
      scene.add(rim);
      const fill = new THREE.PointLight(0x4f46e5, 18, 16, 1.8);
      fill.position.set(-3, -2.5, 2.5);
      scene.add(fill);

      const disposables: { dispose: () => void }[] = [];
      const track = <T extends { dispose: () => void }>(item: T): T => {
        disposables.push(item);
        return item;
      };

      const root = new THREE.Group();
      scene.add(root);

      // --- The phone
      const phone = new THREE.Group();
      const bodyW = 2.2;
      const bodyH = 4.5;
      const bodyGeo = track(
        new THREE.ExtrudeGeometry(roundedRectShape(THREE, bodyW, bodyH, 0.34), {
          depth: 0.14,
          bevelEnabled: true,
          bevelThickness: 0.045,
          bevelSize: 0.045,
          bevelSegments: 5,
          curveSegments: small ? 12 : 28,
        }),
      );
      bodyGeo.translate(0, 0, -0.07);
      const bodyMat = track(new THREE.MeshStandardMaterial({ color: 0x0a1226, metalness: 0.85, roughness: 0.28 }));
      phone.add(new THREE.Mesh(bodyGeo, bodyMat));

      const screenW = 1010;
      const screenH = 2150;
      const screenTex = track(
        new THREE.CanvasTexture(
          makeCanvas(screenW, screenH, 132, (ctx) => paintScreen(ctx, screenW, screenH)),
        ),
      );
      screenTex.colorSpace = THREE.SRGBColorSpace;
      screenTex.anisotropy = 4;
      const screenMat = track(new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, toneMapped: false }));
      const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(bodyW - 0.2, (bodyW - 0.2) * (screenH / screenW))), screenMat);
      screen.position.z = 0.125;
      phone.add(screen);
      phone.rotation.set(0.06, -0.38, 0.03);
      root.add(phone);

      // A soft glow behind the phone lifts it off the page.
      const glowTex = track(
        new THREE.CanvasTexture(
          makeCanvas(256, 256, 0, (ctx) => {
            const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 128);
            g.addColorStop(0, "rgba(56,189,248,0.6)");
            g.addColorStop(0.4, "rgba(37,99,235,0.22)");
            g.addColorStop(1, "rgba(37,99,235,0)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, 256, 256);
          }),
        ),
      );
      glowTex.colorSpace = THREE.SRGBColorSpace;
      const glow = new THREE.Mesh(
        track(new THREE.PlaneGeometry(8.5, 8.5)),
        track(
          new THREE.MeshBasicMaterial({
            map: glowTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            toneMapped: false,
          }),
        ),
      );
      glow.position.set(0.2, 0, -1.4);
      root.add(glow);

      // --- Floating glass cards
      const cardDefs: {
        kind: "review" | "booking" | "post" | "lead";
        pos: [number, number, number];
        rot: number;
        phase: number;
      }[] = [
        { kind: "booking", pos: [-1.95, 1.45, 0.95], rot: 0.22, phase: 0 },
        { kind: "review", pos: [1.85, 0.45, 1.25], rot: -0.26, phase: 1.7 },
        { kind: "post", pos: [-1.85, -1.1, 0.55], rot: 0.18, phase: 3.1 },
        { kind: "lead", pos: [1.75, -1.65, 0.35], rot: -0.2, phase: 4.6 },
      ];
      const cards = cardDefs.map((def) => {
        const w = 760;
        const h = 190;
        const tex = track(new THREE.CanvasTexture(makeCanvas(w, h, 44, (ctx) => paintCard(ctx, w, h, def.kind))));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        const mat = track(
          new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide }),
        );
        const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(2.0, 2.0 * (h / w))), mat);
        // On a phone the cards sit closer in, so everything can be drawn bigger.
        const k = small ? 0.8 : 1;
        const base = new THREE.Vector3(def.pos[0] * k, def.pos[1] * k, def.pos[2]);
        mesh.position.copy(base);
        mesh.rotation.y = def.rot;
        root.add(mesh);
        return { mesh, base, phase: def.phase };
      });

      // --- Orbit rings
      const ringMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32 }));
      const ring = new THREE.Mesh(track(new THREE.TorusGeometry(3.05, 0.008, 8, small ? 96 : 200)), ringMat);
      ring.rotation.set(1.25, 0.2, 0.3);
      root.add(ring);
      const ring2Mat = track(new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.22 }));
      const ring2 = new THREE.Mesh(track(new THREE.TorusGeometry(3.7, 0.006, 8, small ? 96 : 200)), ring2Mat);
      ring2.rotation.set(1.05, -0.5, -0.4);
      root.add(ring2);

      // --- Particles
      const count = small ? 160 : 420;
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = 2.6 + Math.random() * 5.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
        positions[i * 3 + 2] = r * Math.cos(phi) - 1.5;
      }
      const pGeo = track(new THREE.BufferGeometry());
      pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const pMat = track(
        new THREE.PointsMaterial({
          color: 0x7dd3fc,
          size: small ? 0.045 : 0.035,
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          sizeAttenuation: true,
        }),
      );
      const particles = new THREE.Points(pGeo, pMat);
      scene.add(particles);

      // --- Sizing
      const fit = () => {
        const w = host.clientWidth || 1;
        const h = host.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        // Stand far enough back that the phone fits the height and the cards fit the width.
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const compact = window.innerWidth < 1024;
        const needWidth = (compact ? 6.2 : 7.6) / (2 * Math.tan(halfFov) * camera.aspect);
        camera.position.set(0, compact ? 0.05 : 0.15, Math.max(compact ? 7.6 : 8.6, needWidth));
        root.scale.setScalar(1);
        // On a wide screen the activity feed sits along the bottom, so lift the scene clear of it.
        root.position.y = (host.clientWidth || 0) >= 560 && window.innerWidth >= 1024 ? 0.7 : 0;
        camera.updateProjectionMatrix();
      };
      fit();
      const resizeObserver = new ResizeObserver(() => {
        fit();
        if (!running) render(0);
      });
      resizeObserver.observe(host);

      // --- Pointer and scroll
      // Drag, flick or tap the scene to spin it in any direction.
      const toy = createToySpin(THREE, host.parentElement ?? host, host, reducedMotion);
      let lastTime = 0;
      const target = { x: 0, y: 0 };
      const current = { x: 0, y: 0 };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const rect = host.getBoundingClientRect();
        target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      // Phones: a finger moving over the scene turns it, and so does tilting the
      // phone. Listeners are passive, so scrolling is never held up.
      let touching = false;
      const onTouch = (event: TouchEvent) => {
        const touch = event.touches[0];
        if (!touch || toy.dragging) return;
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
        if (touching || toy.dragging || event.gamma == null || event.beta == null) return;
        if (tiltBase === null) tiltBase = event.beta;
        target.x = Math.max(-1, Math.min(1, event.gamma / 28));
        target.y = Math.max(-1, Math.min(1, (event.beta - tiltBase) / 32));
      };
      window.addEventListener("touchstart", onTouch, { passive: true });
      window.addEventListener("touchmove", onTouch, { passive: true });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
      window.addEventListener("touchcancel", onTouchEnd, { passive: true });
      window.addEventListener("deviceorientation", onTilt, { passive: true });

      let scrollProgress = 0;
      const onScroll = () => {
        const rect = host.getBoundingClientRect();
        scrollProgress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      };
      window.addEventListener("scroll", onScroll, { passive: true });

      // --- Draw
      const render = (time: number) => {
        const t = time / 1000;
        const still = reducedMotion();
        if (!still) {
          current.x += (target.x - current.x) * 0.06;
          current.y += (target.y - current.y) * 0.06;
        }
        const sway = still ? 0 : Math.sin(t * 0.45) * (small ? 0.16 : 0.07);
        // Set all three angles every frame: the toy spin below is applied on top of them,
        // and would otherwise leave a stray roll behind in the leftover angles.
        root.rotation.set(current.y * 0.18 - scrollProgress * 0.25, current.x * (small ? 0.6 : 0.35) + sway + scrollProgress * 0.9, 0);
        toy.update(lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016);
        lastTime = time === 0 ? 0 : time;
        root.quaternion.premultiply(toy.quaternion);
        phone.position.y = still ? 0 : Math.sin(t * 0.9) * 0.09;
        cards.forEach((c) => {
          c.mesh.position.y = c.base.y + (still ? 0 : Math.sin(t * 0.8 + c.phase) * 0.12);
          // Nearer cards slide further with the pointer, which reads as real depth.
          c.mesh.position.x = c.base.x + (still ? 0 : Math.cos(t * 0.5 + c.phase) * 0.05) + current.x * c.base.z * 0.2;
        });
        if (!still) {
          // A slow sweep of light across the metal edge of the phone, and a gentle glow pulse.
          rim.position.set(Math.cos(t * 0.5) * 3.8, 1.5 + Math.sin(t * 0.4) * 1.2, -3);
          glow.scale.setScalar(1 + Math.sin(t * 0.7) * 0.04);
        }
        ring.rotation.z = still ? 0.3 : t * 0.12 + 0.3;
        ring2.rotation.z = still ? -0.4 : -t * 0.09 - 0.4;
        particles.rotation.y = still ? 0 : t * 0.025;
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

      let onScreen = true;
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

      // Honour the site's own "reduce motion" switch the moment it is flipped.
      const motionWatcher = new MutationObserver(() => {
        if (reducedMotion()) {
          stop();
          render(0);
        } else sync();
      });
      motionWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      render(0);
      sync();

      // If the graphics card drops us, say nothing and let the page carry on.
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
        toy.dispose();
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("touchstart", onTouch);
        window.removeEventListener("touchmove", onTouch);
        window.removeEventListener("touchend", onTouchEnd);
        window.removeEventListener("touchcancel", onTouchEnd);
        window.removeEventListener("deviceorientation", onTilt);
        window.removeEventListener("scroll", onScroll);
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
