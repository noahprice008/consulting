/**
 * Makes a 3D object feel like a toy.
 *
 * Drag to turn it in any direction, flick it and it keeps spinning (a quick swipe
 * gives a full turn or more), tap it for a spin, and after it settles it glides
 * back to its resting pose so the layout never ends up with it sideways.
 *
 * The caller multiplies `quaternion` onto the object each frame:
 *   object.quaternion.premultiply(toy.quaternion)
 */
type ThreeNS = typeof import("three");

// Tuned so it feels like a heavy, real object: the picture stays readable while it turns.
const RAD_PER_PIXEL = 0.0065;
const MAX_SPIN = 6.5; // radians per second, a little over one turn a second at the very fastest
const DAMPING = 1.35; // how quickly a flick slows down
const RETURN_RATE = 1.1; // how quickly it glides home once it has nearly stopped
const MAX_PITCH_DESKTOP = 1.1; // about 63 degrees with a mouse
const MAX_PITCH = 0.85; // about 49 degrees: how far a phone can tip up or down

export type ToySpin = {
  quaternion: import("three").Quaternion;
  /** True while a finger or mouse is holding it. */
  readonly dragging: boolean;
  update: (dtSeconds: number) => void;
  dispose: () => void;
};

export function createToySpin(
  THREE: ThreeNS,
  scope: HTMLElement,
  area: HTMLElement,
  isDisabled: () => boolean,
): ToySpin {
  const quaternion = new THREE.Quaternion();
  // Phones and tablets: sideways spin plus a limited tip up or down, never upside down.
  const limited = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  let yaw = 0;
  let pitch = 0;
  const eulerQ = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  const yAxis = new THREE.Vector3(0, 1, 0);
  const xAxis = new THREE.Vector3(1, 0, 0);
  const identity = new THREE.Quaternion();
  const step = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const spin = new THREE.Vector3(); // angular velocity: x = about the X axis, y = about the Y axis
  let activeId: number | null = null;
  let dragging = false;
  let pendingX = 0;
  let pendingY = 0;
  let travel = 0;
  let downAt = 0;
  let lastX = 0;
  let lastY = 0;
  const previousTouchAction = area.style.touchAction;
  // Reserve gestures only inside the scene; the surrounding page still scrolls.
  area.style.touchAction = "none";
  scope.style.cursor = "grab";

  const rotate = (rx: number, ry: number) => {
    const angle = Math.hypot(rx, ry);
    if (angle < 1e-6) return;
    axis.set(rx, ry, 0).normalize();
    step.setFromAxisAngle(axis, angle);
    quaternion.premultiply(step);
  };

  const onDown = (event: PointerEvent) => {
    if (isDisabled() || activeId !== null || event.button > 0) return;
    const target = event.target as HTMLElement | null;
    if (!target || !scope.contains(target) || target.closest("a,button,input,textarea,select,label")) return;
    const rect = area.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
    activeId = event.pointerId;
    area.setPointerCapture?.(event.pointerId);
    dragging = true;
    pendingX = 0;
    pendingY = 0;
    travel = 0;
    lastX = event.clientX;
    lastY = event.clientY;
    downAt = performance.now();
    spin.set(0, 0, 0);
    scope.style.cursor = "grabbing";
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== activeId) return;
    const dx = event.clientX - lastX;
    const dy = event.clientY - lastY;
    lastX = event.clientX;
    lastY = event.clientY;
    pendingX += dx;
    pendingY += dy;
    travel += Math.abs(dx) + Math.abs(dy);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== activeId) return;
    if (area.hasPointerCapture?.(event.pointerId)) area.releasePointerCapture(event.pointerId);
    activeId = null;
    dragging = false;
    scope.style.cursor = "grab";
    if (event.type === "pointercancel") {
      pendingX = 0;
      pendingY = 0;
      spin.set(0, 0, 0);
      return;
    }
    // A tap (no real movement) gives it a spin, like flicking a toy.
    if (travel < 6 && performance.now() - downAt < 350 && event.type === "pointerup") {
      const dir = Math.random() < 0.5 ? -1 : 1;
      spin.set(limited ? 0 : (Math.random() - 0.5) * 2, dir * (3 + Math.random() * 1.5), 0);
    }
  };

  window.addEventListener("pointerdown", onDown, { passive: true });
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerup", onUp, { passive: true });
  window.addEventListener("pointercancel", onUp, { passive: true });

  return {
    quaternion,
    get dragging() {
      return dragging;
    },
    update(dt) {
      if (isDisabled()) {
        quaternion.copy(identity);
        spin.set(0, 0, 0);
        yaw = 0;
        pitch = 0;
        return;
      }
      if (dt <= 0) return;
      // Turn sideways without limit; tip up or down within a limit (never upside down),
      // so the picture never rolls over and stays recognisable while it moves.
      const maxPitch = limited ? MAX_PITCH : MAX_PITCH_DESKTOP;
      // A quick swipe can end between frames. Keep its final movement rather
      // than dropping it as soon as the finger lifts.
      if (dragging || pendingX !== 0 || pendingY !== 0) {
        const ry = pendingX * RAD_PER_PIXEL;
        const rx = pendingY * RAD_PER_PIXEL;
        yaw += ry;
        pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch + rx));
        spin.y += (ry / dt - spin.y) * 0.45;
        spin.x += (rx / dt - spin.x) * 0.45;
        pendingX = 0;
        pendingY = 0;
      } else {
        spin.y = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, spin.y));
        spin.x = Math.max(-MAX_SPIN / 2, Math.min(MAX_SPIN / 2, spin.x));
        yaw += spin.y * dt;
        pitch = Math.max(-maxPitch, Math.min(maxPitch, pitch + spin.x * dt));
        spin.y *= Math.exp(-DAMPING * dt);
        spin.x *= Math.exp(-DAMPING * 1.4 * dt);
        // The tip eases back level; once the turn has nearly stopped it eases home.
        pitch *= Math.exp(-1.2 * dt);
        if (Math.abs(spin.y) < 0.7) {
          const home = Math.round(yaw / (Math.PI * 2)) * Math.PI * 2;
          yaw += (home - yaw) * (1 - Math.exp(-RETURN_RATE * dt));
        }
      }
      eulerQ.setFromAxisAngle(xAxis, pitch);
      yawQ.setFromAxisAngle(yAxis, yaw);
      quaternion.copy(eulerQ).multiply(yawQ);
    },
    dispose() {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (activeId !== null && area.hasPointerCapture?.(activeId)) area.releasePointerCapture(activeId);
      area.style.touchAction = previousTouchAction;
      scope.style.cursor = "";
    },
  };
}
