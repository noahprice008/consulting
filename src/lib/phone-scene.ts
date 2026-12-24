import { createToySpin } from "@/lib/toy-spin";
import { whenNearViewport } from "@/lib/lazy-visible";
import { makeCanvas } from "@/lib/phone-draw";
import type { PhoneSceneConfig } from "@/lib/phone-scene-types";

/**
 * The 3D phone scene, for every ELEVEX site: a floating phone whose screen plays a
 * slideshow of screens (no video), glass tabs orbiting it (each with its own little animated
 * graphic), rings, comet orbits, glow and particles.
 *
 * Built to be safe on a real phone and in a real browser:
 *  - three.js and the slide images only load when the scene is about to be seen
 *  - it only draws while it is on screen and the tab is open
 *  - reduced motion (system setting or the site's own switch) gets one still frame
 *  - if WebGL is missing or fails, it quietly renders nothing and calls onFail
 */

type ThreeNS = typeof import("three");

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

const smooth = (a: number, b: number, v: number) => {
  const x = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

export function mountPhoneScene(
  host: HTMLElement,
  config: PhoneSceneConfig,
  onFail: () => void,
): () => void {
  let disposed = false;
  let cleanup: (() => void) | null = null;

  const reducedMotion = () =>
    host.dataset["motionPaused"] === "true" ||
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
      if (!disposed) onFail();
      return;
    }
    if (disposed) return;

    const small = window.matchMedia("(max-width: 1023px)").matches;
    // People who asked their phone to save data get the lighter page without the 3D scene.
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) {
      onFail();
      return;
    }

    let renderer: import("three").WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !small,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onFail();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.25 : 2));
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
    const bodyMat = track(
      new THREE.MeshStandardMaterial({ color: 0x0a1226, metalness: 0.85, roughness: 0.28 }),
    );
    phone.add(new THREE.Mesh(bodyGeo, bodyMat));

    // The screen is a rounded rectangle, so a video (which has no see-through corners) still fits the glass.
    const screenW = 1010;
    const screenH = 2150;
    const sw = bodyW - 0.2;
    const sh = sw * (screenH / screenW);
    const screenGeo = track(
      new THREE.ShapeGeometry(roundedRectShape(THREE, sw, sh, 0.26), small ? 10 : 24),
    );
    {
      const pos = screenGeo.getAttribute("position");
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = pos.getX(i) / sw + 0.5;
        uv[i * 2 + 1] = pos.getY(i) / sh + 0.5;
      }
      screenGeo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    const stillTex = track(
      new THREE.CanvasTexture(
        makeCanvas(screenW, screenH, 0, (ctx) => config.paintScreen(ctx, screenW, screenH)),
      ),
    );
    stillTex.colorSpace = THREE.SRGBColorSpace;
    stillTex.anisotropy = 4;
    // One shader draws the screen: slide A, slide B pushing in behind it, and a pan down tall
    // slides, so a slide change reads like a thumb swipe on a real phone. `dir` picks the swipe:
    // 0 pushes up from below, 1 pushes in from the right. No extra meshes, no video.
    const uni = {
      tA: { value: stillTex as import("three").Texture },
      tB: { value: stillTex as import("three").Texture },
      push: { value: 0 },
      fA: { value: 1 },
      fB: { value: 1 },
      panA: { value: 0 },
      panB: { value: 0 },
      dir: { value: 0 },
    };
    const screenMat = track(
      new THREE.ShaderMaterial({
        uniforms: uni,
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: `
          uniform sampler2D tA; uniform sampler2D tB;
          uniform float push; uniform float fA; uniform float fB; uniform float panA; uniform float panB;
          uniform float dir;
          varying vec2 vUv;
          vec2 win(float x, float y, float f, float pan){ return vec2(x, (1.0 - (1.0 - f) * pan) - (1.0 - y) * f); }
          void main(){
            vec4 c;
            if (dir > 0.5) {
              float x = vUv.x + push;            // A leaves to the left, B arrives from the right
              c = x <= 1.0 ? texture2D(tA, win(x, vUv.y, fA, panA))
                           : texture2D(tB, win(x - 1.0, vUv.y, fB, panB));
            } else {
              float y = vUv.y - push;            // A leaves upward, B arrives from below
              c = y >= 0.0 ? texture2D(tA, win(vUv.x, y, fA, panA))
                           : texture2D(tB, win(vUv.x, y + 1.0, fB, panB));
            }
            gl_FragColor = c;
            #include <colorspace_fragment>
          }`,
      }),
    );
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.z = 0.125;
    phone.add(screen);
    phone.rotation.set(0.06, -0.38, 0.03);
    root.add(phone);

    // --- The screen slideshow: still screens that push up like a swipe; tall ones scroll down first.
    // The still painted above shows until the first slide is ready, and stays for reduced motion.
    const slideTextures: { tex: import("three").Texture; f: number }[] = [];
    const screenAspect = screenW / screenH;
    const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
    const PUSH_SECS = 0.85;
    const HOLD_TOP = 0.9;
    const HOLD_END = 1.1;
    const dwellFor = (f: number) => (f >= 0.999 ? 2.8 : HOLD_TOP + scrollSecs(f) + HOLD_END);
    const scrollSecs = (f: number) => 1.4 + (1 - f) * 3;
    let cur = { tex: stillTex as import("three").Texture, f: 1 };
    let slideIndex = -1; // index into slideTextures of what is on screen (-1 = the still)
    let nextIndex = 0;
    let slideClock = 0;
    let pushing = false;
    const panOf = (f: number, clock: number) =>
      f >= 0.999 ? 0 : easeInOut(Math.min(1, Math.max(0, (clock - HOLD_TOP) / scrollSecs(f))));
    // A screen that has to scroll always swipes upward, so the movement carries on the way the
    // eye was already going. Screens that fit take turns: up, sideways, up — the way a thumb
    // moves through a real app, instead of the same swipe every time.
    const FITS = 0.97;
    let sideways = false;
    const beginPush = () => {
      const next = slideTextures[nextIndex];
      if (!next) return;
      sideways = next.f >= FITS && cur.f >= FITS ? !sideways : false;
      uni.dir.value = sideways ? 1 : 0;
      uni.tB.value = next.tex;
      uni.fB.value = next.f;
      uni.panB.value = 0;
      pushing = true;
      slideClock = 0;
    };
    const advanceSlides = (dt: number) => {
      slideClock += dt;
      if (pushing) {
        const k = Math.min(1, slideClock / PUSH_SECS);
        uni.push.value = easeOut(k);
        if (k >= 1) {
          const next = slideTextures[nextIndex]!;
          cur = next;
          slideIndex = nextIndex;
          nextIndex = (slideIndex + 1) % slideTextures.length;
          uni.tA.value = next.tex;
          uni.fA.value = next.f;
          uni.panA.value = 0;
          uni.push.value = 0;
          pushing = false;
          slideClock = 0;
        }
        return;
      }
      if (slideTextures.length === 0) return;
      uni.panA.value = panOf(cur.f, slideClock);
      if (slideClock >= dwellFor(cur.f) && (slideTextures.length > 1 || slideIndex < 0))
        beginPush();
    };
    const resetSlides = () => {
      pushing = false;
      slideIndex = -1;
      nextIndex = 0;
      slideClock = 0;
      cur = { tex: stillTex, f: 1 };
      uni.tA.value = stillTex;
      uni.tB.value = stillTex;
      uni.fA.value = 1;
      uni.panA.value = 0;
      uni.push.value = 0;
      uni.dir.value = 0;
      sideways = false;
    };
    if (!reducedMotion() && config.slides?.length) {
      const slides = config.slides;
      const loadSlides = async () => {
        for (const src of slides) {
          if (disposed) return;
          try {
            let tex: import("three").Texture;
            if (typeof src === "string") {
              const img = new Image();
              img.decoding = "async";
              img.src = src;
              await img.decode();
              if (disposed) return;
              tex = track(new THREE.Texture(img));
            } else {
              tex = track(
                new THREE.CanvasTexture(
                  makeCanvas(screenW, screenH, 0, (ctx) => src(ctx, screenW, screenH)),
                ),
              );
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.generateMipmaps = true; // slides are static, so mipmaps are built once and keep text crisp in motion
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
            tex.needsUpdate = true;
            renderer.initTexture(tex); // upload now, off the animation path, so a slide never hitches
            const image = tex.image as { width: number; height: number };
            const f = Math.min(1, image.width / image.height / screenAspect);
            slideTextures.push({ tex, f });
            if (slideTextures.length === 1 && !reducedMotion()) beginPush();
          } catch {
            /* a slide that fails to load is simply skipped; the still stays if none load */
          }
        }
      };
      // Give the first paint a head start before the slides compete for the network.
      const idle = (
        window as unknown as {
          requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
        }
      ).requestIdleCallback;
      if (idle) idle(() => void loadSlides(), { timeout: 1200 });
      else window.setTimeout(() => void loadSlides(), 400);
    }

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

    // --- Orbiting tabs, each with its own looping graphic
    const tabDefs = config.tabs.slice(0, small ? config.smallTabs : config.tabs.length);
    const cw = 640;
    const ch = 300;
    const tabW = small ? 1.6 : 2.2;
    const rx = small ? 2.0 : 2.4;
    const rz = small ? 1.5 : 1.9;
    const tabs = tabDefs.map((def, i) => {
      const cvs = document.createElement("canvas");
      cvs.width = cw;
      cvs.height = ch;
      const ctx = cvs.getContext("2d")!;
      def.draw(ctx, cw, ch, 0);
      const tex = track(new THREE.CanvasTexture(cvs));
      tex.colorSpace = THREE.SRGBColorSpace;
      // Redrawn many times a second: skip mipmaps, which would be rebuilt on every upload.
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      const mat = track(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          toneMapped: false,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(tabW, tabW * (ch / cw))), mat);
      root.add(mesh);
      // Spread evenly around the phone; heights alternate so tabs never line up.
      const phase = (i / tabDefs.length) * Math.PI * 2 + 0.6;
      const lane = [1.2, -0.3, 1.85, -1.4, 0.5][i % 5]! * (small ? 0.8 : 1);
      return { def, ctx, tex, mat, mesh, phase, lane, clock: i * 1.1, lastDraw: -1 + i * 0.013 };
    });

    // --- Small chips on a wider orbit going the other way: a few little touches, never a crowd
    const chipDefs = (config.chips ?? []).slice(0, small ? 2 : 4);
    const kw = 360;
    const kh = 120;
    const chipW = small ? 1.0 : 1.25;
    const chipLanes = [-1.0, 1.55, 0.2, -1.75];
    const chips = chipDefs.map((def, i) => {
      const cvs = document.createElement("canvas");
      cvs.width = kw;
      cvs.height = kh;
      const ctx = cvs.getContext("2d")!;
      def.draw(ctx, kw, kh, 0);
      const tex = track(new THREE.CanvasTexture(cvs));
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      const mat = track(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          toneMapped: false,
          side: THREE.DoubleSide,
        }),
      );
      const mesh = new THREE.Mesh(track(new THREE.PlaneGeometry(chipW, chipW * (kh / kw))), mat);
      root.add(mesh);
      const phase = (i / chipDefs.length) * Math.PI * 2 + 2.2;
      return {
        def,
        ctx,
        tex,
        mat,
        mesh,
        phase,
        lane: chipLanes[i % 4]! * (small ? 0.8 : 1),
        lastDraw: -1,
      };
    });

    // --- Orbit rings
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: config.ring ?? 0x38bdf8,
        transparent: true,
        opacity: 0.32,
      }),
    );
    const ring = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.05, 0.008, 8, small ? 96 : 200)),
      ringMat,
    );
    ring.rotation.set(1.25, 0.2, 0.3);
    root.add(ring);
    const ring2Mat = track(
      new THREE.MeshBasicMaterial({
        color: config.ring2 ?? 0x818cf8,
        transparent: true,
        opacity: 0.22,
      }),
    );
    const ring2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(3.7, 0.006, 8, small ? 96 : 200)),
      ring2Mat,
    );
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

    // --- Comet orbits: bright points with a fading tail, each on its own tilted path round the phone.
    const dotTex = track(
      new THREE.CanvasTexture(
        makeCanvas(128, 128, 0, (ctx) => {
          const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
          g.addColorStop(0, "rgba(255,255,255,1)");
          g.addColorStop(0.25, "rgba(255,255,255,0.55)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, 128, 128);
        }),
      ),
    );
    dotTex.colorSpace = THREE.SRGBColorSpace;
    const cometSpecs = [
      { r: 3.15, tilt: [1.15, 0.2, 0.35], speed: 0.5, color: 0x7dd3fc, phase: 0.4 },
      { r: 3.7, tilt: [0.55, -0.3, -0.8], speed: -0.36, color: 0xa5b4fc, phase: 2.3 },
      { r: 2.75, tilt: [1.42, 0.1, 0.95], speed: 0.68, color: 0x5eead4, phase: 4.1 },
    ].slice(0, small ? 2 : 3);
    const TAIL = small ? 7 : 11;
    const cometGroup = new THREE.Group();
    root.add(cometGroup);
    const comets = cometSpecs.map((spec) => {
      const holder = new THREE.Group();
      holder.rotation.set(spec.tilt[0]!, spec.tilt[1]!, spec.tilt[2]!);
      cometGroup.add(holder);
      // The path itself, drawn as a very faint hairline so the orbit reads as an orbit.
      const pts: import("three").Vector3[] = [];
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * spec.r, 0, Math.sin(a) * spec.r * 0.82));
      }
      holder.add(
        new THREE.Line(
          track(new THREE.BufferGeometry().setFromPoints(pts)),
          track(
            new THREE.LineBasicMaterial({
              color: spec.color,
              transparent: true,
              opacity: 0.1,
              depthWrite: false,
            }),
          ),
        ),
      );
      const sprites = Array.from({ length: TAIL }, (_, i) => {
        const mat = track(
          new THREE.SpriteMaterial({
            map: dotTex,
            color: spec.color,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            opacity: 0.9 * Math.pow(1 - i / TAIL, 1.6),
            toneMapped: false,
          }),
        );
        const sprite = new THREE.Sprite(mat);
        const size = (i === 0 ? 0.34 : 0.26) * (1 - (i / TAIL) * 0.7);
        sprite.scale.set(size, size, 1);
        holder.add(sprite);
        return sprite;
      });
      return { spec, sprites };
    });
    const placeComets = (t: number) => {
      comets.forEach(({ spec, sprites }) => {
        sprites.forEach((sprite, i) => {
          const a = spec.phase + t * spec.speed - Math.sign(spec.speed) * i * 0.075;
          sprite.position.set(Math.cos(a) * spec.r, 0, Math.sin(a) * spec.r * 0.82);
        });
      });
    };
    placeComets(0);

    // --- Sizing
    const fit = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Stand far enough back that the phone fits the height and the orbit fits the width.
      const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
      const compact = window.innerWidth < 1024;
      const needWidth = (compact ? 6.4 : 7.9) / (2 * Math.tan(halfFov) * camera.aspect);
      camera.position.set(0, compact ? 0.05 : 0.15, Math.max(compact ? 7.6 : 8.6, needWidth));
      root.scale.setScalar(1);
      // The scene is centred in its own box; any cards that sit under it live outside the canvas.
      root.position.y = 0;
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
    let orbit = 0; // how far the tabs have travelled around the phone
    let orbitSpeed = 1;
    let frameGap = 1 / 24; // tab graphics redraw this often, not every frame
    const render = (time: number) => {
      const t = time / 1000;
      const still = reducedMotion();
      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0.016;
      if (!still) advanceSlides(dt);
      if (!still) {
        current.x += (target.x - current.x) * 0.06;
        current.y += (target.y - current.y) * 0.06;
      }
      const sway = still ? 0 : Math.sin(t * 0.45) * (small ? 0.16 : 0.07);
      // Set all three angles every frame: the toy spin below is applied on top of them,
      // and would otherwise leave a stray roll behind in the leftover angles.
      root.rotation.set(
        current.y * 0.18 - scrollProgress * 0.25,
        current.x * (small ? 0.6 : 0.35) + sway + scrollProgress * 0.9,
        0,
      );
      toy.update(dt);
      lastTime = time === 0 ? 0 : time;
      root.quaternion.premultiply(toy.quaternion);
      phone.position.y = still ? 0 : Math.sin(t * 0.9) * 0.09;

      // The tabs glide round the phone, and slow right down while someone is spinning it by hand.
      orbitSpeed += ((toy.dragging ? 0.2 : 1) - orbitSpeed) * Math.min(1, dt * 3);
      if (!still) orbit += dt * 0.26 * orbitSpeed;
      let drawn = 0;
      tabs.forEach((tab) => {
        const a = tab.phase + orbit;
        const x = Math.cos(a) * rx;
        const z = Math.sin(a) * rz + 0.2;
        const y = tab.lane + (still ? 0 : Math.sin(t * 0.8 + tab.phase) * 0.1);
        tab.mesh.position.set(x + current.x * z * 0.12, y, z);
        // Turn the tab a little towards the way it is travelling, so it feels like it is circling.
        tab.mesh.rotation.y = -Math.cos(a) * 0.35;
        // Passing in front of the phone, a tab fades back so the screen is never hidden for long.
        const covering = smooth(1.9, 1.1, Math.abs(x)) * smooth(0.1, 0.7, z);
        const depth = 0.72 + 0.28 * smooth(-1.9, 1.9, z);
        tab.mat.opacity = (1 - covering * 0.78) * (0.7 + 0.3 * smooth(-1.9, 1.0, z));
        tab.mesh.scale.setScalar(depth + 0.08);
        // Redraw its graphic a few times a second, never when it is out of sight.
        // At most two per frame, so the redraws never pile up into one long frame.
        if (!still && drawn < 2 && tab.mat.opacity > 0.12 && t - tab.lastDraw > frameGap) {
          drawn++;
          tab.lastDraw = t;

          tab.def.draw(tab.ctx, cw, ch, t + tab.clock);
          tab.tex.needsUpdate = true;
        }
      });

      chips.forEach((chip) => {
        const a = chip.phase - orbit * 0.7;
        const cx = Math.cos(a) * rx * (small ? 1.25 : 1.3);
        const cz = Math.sin(a) * rz * 1.3 - 0.3;
        const cy = chip.lane + (still ? 0 : Math.sin(t * 0.6 + chip.phase * 2) * 0.12);
        chip.mesh.position.set(cx + current.x * cz * 0.12, cy, cz);
        chip.mesh.rotation.y = Math.cos(a) * 0.3;
        const behind = smooth(-2.6, 1.2, cz);
        chip.mat.opacity = 0.35 + 0.55 * behind;
        chip.mesh.scale.setScalar(0.7 + 0.3 * behind);
        if (!still && drawn < 2 && t - chip.lastDraw > 0.12) {
          drawn++;
          chip.lastDraw = t;
          chip.def.draw(chip.ctx, kw, kh, t);
          chip.tex.needsUpdate = true;
        }
      });

      if (!still) {
        // A slow sweep of light across the metal edge of the phone, and a gentle glow pulse.
        rim.position.set(Math.cos(t * 0.5) * 3.8, 1.5 + Math.sin(t * 0.4) * 1.2, -3);
        glow.scale.setScalar(1 + Math.sin(t * 0.7) * 0.04);
      }
      ring.rotation.z = still ? 0.3 : t * 0.12 + 0.3;
      ring2.rotation.z = still ? -0.4 : -t * 0.09 - 0.4;
      particles.rotation.y = still ? 0 : t * 0.025;
      if (!still && cometGroup.visible) placeComets(t);
      renderer.render(scene, camera);
      host.dataset["sceneReady"] = "true";
    };

    let running = false;
    let frame = 0;
    // Slower phones: if frames keep taking too long, step the quality down a notch (sharpness first,
    // then the extra sparkle), so it always stays responsive.
    let level = 0;
    let sampleStart = 0;
    let sampleFrames = 0;
    let warmups = 0;
    let slow = 0;
    const steps = [
      () => renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1)),
      () => {
        renderer.setPixelRatio(0.85);
        frameGap = 1 / 15;
        particles.visible = false;
        cometGroup.visible = false;
      },
      () => {
        renderer.setPixelRatio(0.7);
        frameGap = 1 / 10;
        ring2.visible = false;
      },
    ];
    const adapt = (time: number) => {
      if (!sampleStart) sampleStart = time;
      sampleFrames++;
      if (sampleFrames < 60) return;
      const avg = (time - sampleStart) / sampleFrames;
      sampleStart = time;
      sampleFrames = 0;
      // The first two stretches include shader set-up and the first slide uploading, so they never count;
      // after that it takes two slow stretches in a row to step down.
      warmups++;
      slow = avg > 28 ? slow + 1 : 0;
      if (warmups > 2 && slow >= 2 && level < steps.length) {
        slow = 0;
        steps[level++]!();
        fit();
      }
    };
    const loop = (time: number) => {
      if (!running) return;
      frame = requestAnimationFrame(loop);
      adapt(time);
      render(time);
    };
    const start = () => {
      if (running || reducedMotion()) return;
      running = true;
      sampleStart = 0;
      sampleFrames = 0;
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };

    let onScreen = true;
    function sync() {
      const go = onScreen && !document.hidden;
      if (go) start();
      else stop();
    }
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
        resetSlides();
        render(0);
      } else sync();
    });
    motionWatcher.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    motionWatcher.observe(host, { attributes: true, attributeFilter: ["data-motion-paused"] });

    render(0);
    sync();

    // If the graphics card drops us, say nothing and let the page carry on.
    const onLost = (event: Event) => {
      event.preventDefault();
      stop();
      onFail();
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
      delete host.dataset["sceneReady"];
    };
  })();

  return () => {
    disposed = true;
    near.cancel();
    cleanup?.();
  };
}
