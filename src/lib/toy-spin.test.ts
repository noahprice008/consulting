import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { createToySpin } from "./toy-spin";

function setup() {
  const events = new EventTarget();
  vi.stubGlobal("window", Object.assign(events, { matchMedia: () => ({ matches: true }) }));
  const captured = new Set<number>();
  const area = {
    style: { touchAction: "auto", cursor: "" },
    contains: () => true,
    getBoundingClientRect: () => ({ left: 0, right: 240, top: 0, bottom: 240 }),
    setPointerCapture: (id: number) => captured.add(id),
    hasPointerCapture: (id: number) => captured.has(id),
    releasePointerCapture: (id: number) => captured.delete(id),
  };
  const toy = createToySpin(THREE, area as unknown as HTMLElement, area as unknown as HTMLElement, () => false);
  const send = (type: string, x = 100, y = 100, id = 1) => {
    const event = new Event(type);
    Object.defineProperties(event, {
      target: { value: { closest: () => null } },
      pointerId: { value: id }, button: { value: 0 },
      clientX: { value: x }, clientY: { value: y },
    });
    events.dispatchEvent(event);
  };
  return { area, captured, toy, send };
}

afterEach(() => vi.unstubAllGlobals());

describe("phone touch gestures", () => {
  it("reserves touch gestures inside the phone and restores them on disposal", () => {
    const { area, toy, captured, send } = setup();
    expect(area.style.touchAction).toBe("none");
    send("pointerdown");
    expect(captured.has(1)).toBe(true);
    toy.dispose();
    expect(captured.size).toBe(0);
    expect(area.style.touchAction).toBe("auto");
  });

  it("keeps a swipe that ends before the next animation frame", () => {
    const { toy, send, captured } = setup();
    send("pointerdown");
    send("pointermove", 160, 120);
    send("pointerup", 160, 120);
    toy.update(1 / 60);
    expect(toy.quaternion.angleTo(new THREE.Quaternion())).toBeGreaterThan(0.3);
    expect(toy.dragging).toBe(false);
    expect(captured.size).toBe(0);
    toy.dispose();
  });

  it("ignores other fingers and clears a cancelled gesture without a tap spin", () => {
    const { toy, send } = setup();
    send("pointerdown");
    send("pointermove", 200, 200, 2);
    toy.update(1 / 60);
    expect(toy.quaternion.angleTo(new THREE.Quaternion())).toBe(0);
    send("pointermove", 150);
    send("pointercancel", 150);
    toy.update(1 / 60);
    expect(toy.quaternion.angleTo(new THREE.Quaternion())).toBe(0);
    expect(toy.dragging).toBe(false);
    toy.dispose();
  });
});