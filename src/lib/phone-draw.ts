/**
 * Small drawing helpers shared by the 3D phone scene on every ELEVEX site.
 * Plain canvas code, no framework, so it can be bundled into a static page too.
 */
export const FONT = '"Manrope", Inter, system-ui, -apple-system, "Segoe UI", sans-serif';

/** A canvas with rounded corners, drawn by `paint`, ready to use as a texture. */
export function makeCanvas(w: number, h: number, radius: number, paint: (ctx: CanvasRenderingContext2D) => void) {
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

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
export const easeInOut = (v: number) => {
  const x = clamp01(v);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
/** A pop: grows past full size and settles. */
export const pop = (v: number) => {
  const x = clamp01(v);
  return x === 0 ? 0 : x === 1 ? 1 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
};

export function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    ctx.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

export function tick(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx - s, cy);
  ctx.lineTo(cx - s * 0.25, cy + s * 0.7);
  ctx.lineTo(cx + s, cy - s * 0.65);
  ctx.stroke();
}

export function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.7, cy - s * 1.1, cx, cy - s * 0.35);
  ctx.bezierCurveTo(cx + s * 0.7, cy - s * 1.1, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9);
  ctx.fill();
}

/** The frosted-glass card every tab sits on. */
export function glass(ctx: CanvasRenderingContext2D, w: number, h: number, label = "Sample") {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "rgba(18,34,62,0.94)");
  g.addColorStop(1, "rgba(8,18,38,0.94)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 44);
  ctx.fill();
  ctx.strokeStyle = "rgba(125,211,252,0.35)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, w - 3, h - 3, 43);
  ctx.stroke();
  if (label) {
    ctx.fillStyle = "rgba(248,250,252,0.38)";
    ctx.font = `700 20px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText(label, w - 30, h - 24);
    ctx.textAlign = "left";
  }
}

export const text = (
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  size: number,
  color = "#f8fafc",
  weight = 800,
) => {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillText(value, x, y);
};

/** A small frosted pill for the little chips that drift round the phone. */
export function pill(ctx: CanvasRenderingContext2D, w: number, h: number, accent: string) {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "rgba(18,34,62,0.94)");
  g.addColorStop(1, "rgba(8,18,38,0.94)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, w - 3, h - 3, h / 2 - 1.5);
  ctx.stroke();
  ctx.globalAlpha = 1;
}
