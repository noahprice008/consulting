import { FONT } from "@/lib/phone-draw";

/** Static first frame for the apps phone: shown until the first slide is ready. */
export function paintScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#0d2a4a");
  bg.addColorStop(1, "#060d1c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 56px ${FONT}`;
  ctx.fillText("ELEVEX Apps", 48, 180);
  ctx.fillStyle = "rgba(248,250,252,0.55)";
  ctx.font = `700 28px ${FONT}`;
  ctx.fillText("Small, useful, free", 48, 232);
}
