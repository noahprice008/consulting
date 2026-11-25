import { clamp01, pill, pop, star, text, tick } from "@/lib/phone-draw";
import type { SceneTab } from "@/lib/phone-scene-types";

const LOOP = 5;

/** A chip: a round badge on the left, a short line of text, a little pulse. */
function chip(id: string, accent: string, label: string, badge: (ctx: CanvasRenderingContext2D, t: number) => void): SceneTab {
  return {
    id,
    draw(ctx, w, h, time) {
      pill(ctx, w, h, accent);
      const t = time % LOOP;
      const s = 1 + 0.06 * Math.sin(t * 2 * Math.PI * 0.8);
      ctx.save();
      ctx.translate(h / 2, h / 2);
      ctx.scale(s, s);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(0, 0, h * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      badge(ctx, t);
      ctx.restore();
      text(ctx, label, h + 6, h / 2 + 12, 34, "#f8fafc", 800);
    },
  };
}

const tickBadge = (color: string) => (ctx: CanvasRenderingContext2D, t: number) => {
  const p = pop(t / 0.5);
  ctx.save();
  ctx.scale(p, p);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  tick(ctx, 0, 0, 14);
  ctx.restore();
};
const starBadge = (color: string) => (ctx: CanvasRenderingContext2D, t: number) => {
  ctx.save();
  ctx.rotate(Math.sin(t * 1.6) * 0.18);
  ctx.fillStyle = color;
  star(ctx, 0, 0, 20);
  ctx.fill();
  ctx.restore();
};
const dotBadge = (color: string) => (ctx: CanvasRenderingContext2D, t: number) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  const r = clamp01((t % 2) / 2);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 1 - r;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 11 + r * 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
};

export const elevexChips: SceneTab[] = [
  chip("review", "#fcd34d", "5.0 review", starBadge("#fcd34d")),
  chip("booked", "#6ee7b7", "Booked", tickBadge("#6ee7b7")),
  chip("lead", "#38bdf8", "New lead", dotBadge("#38bdf8")),
  chip("posted", "#a5b4fc", "Post live", tickBadge("#a5b4fc")),
];

export const appsChips: SceneTab[] = [
  chip("saved", "#a78bfa", "Saved", tickBadge("#a78bfa")),
  chip("here", "#c6ff3d", "12 here now", dotBadge("#c6ff3d")),
  chip("safe", "#5eead4", "All clear", tickBadge("#5eead4")),
  chip("score", "#f5c542", "New best", starBadge("#f5c542")),
];
