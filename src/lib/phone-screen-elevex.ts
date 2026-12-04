import { FONT, tick } from "@/lib/phone-draw";

/** The phone's screen: a believable little app, drawn once. */
export function paintScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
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
  ctx.fillText("Get your price", w / 2, h - 122);
  ctx.textAlign = "left";
}

