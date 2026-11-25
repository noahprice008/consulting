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

const RAD_PER_PIXEL = 0.012;
const MAX_SPIN = 30; // radians per second
const DAMPING = 1.9; // how quickly a flick slows down
const RETURN_RATE = 1.3; // how quickly it glides home once it has nearly stopped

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
    dragging = true;
    pendingX = 0;
    pendingY = 0;
    travel = 0;
    downAt = performance.now();
    spin.set(0, 0, 0);
    scope.style.cursor = "grabbing";
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== activeId) return;
    pendingX += event.movementX || 0;
    pendingY += event.movementY || 0;
    travel += Math.abs(event.movementX || 0) + Math.abs(event.movementY || 0);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== activeId) return;
    activeId = null;
    dragging = false;
    scope.style.cursor = "grab";
    // A tap (no real movement) gives it a spin, like flicking a toy.
    if (travel < 6 && performance.now() - downAt < 350 && event.type === "pointerup") {
      const dir = Math.random() < 0.5 ? -1 : 1;
      spin.set((Math.random() - 0.5) * 5, dir * (8 + Math.random() * 4), 0);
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
        return;
      }
      if (dt <= 0) return;
      if (dragging) {
        // Finger down: follow it exactly, and remember how fast it was moving.
        const rx = pendingY * RAD_PER_PIXEL;
        const ry = pendingX * RAD_PER_PIXEL;
        rotate(rx, ry);
        const fresh = new THREE.Vector3(rx / dt, ry / dt, 0);
        spin.lerp(fresh, 0.45);
        pendingX = 0;
        pendingY = 0;
        return;
      }
      const speed = spin.length();
      if (speed > MAX_SPIN) spin.multiplyScalar(MAX_SPIN / speed);
      rotate(spin.x * dt, spin.y * dt);
      spin.multiplyScalar(Math.exp(-DAMPING * dt));
      if (spin.length() < 0.8) {
        quaternion.slerp(identity, 1 - Math.exp(-RETURN_RATE * dt));
      }
    },
    dispose() {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      scope.style.cursor = "";
    },
  };
}
