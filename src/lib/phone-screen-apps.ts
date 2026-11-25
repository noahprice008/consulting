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

/* ---- Slides for the apps phone: five calm, drawn-once screens (no video, no image files). ---- */

const bgFill = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  top: string,
  bottom = "#060d1c",
) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
};

const appHeader = (ctx: CanvasRenderingContext2D, name: string, tag: string, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(48, 96, 96, 96, 26);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 46px ${FONT}`;
  ctx.fillText(name, 170, 138);
  ctx.fillStyle = "rgba(248,250,252,0.5)";
  ctx.font = `700 24px ${FONT}`;
  ctx.fillText(tag, 170, 180);
};

const card = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r = 30,
) => {
  ctx.fillStyle = "rgba(248,250,252,0.07)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = "rgba(248,250,252,0.13)";
  ctx.lineWidth = 2;
  ctx.stroke();
};

const dots = (ctx: CanvasRenderingContext2D, w: number, h: number, active: number) => {
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i === active ? "#38bdf8" : "rgba(248,250,252,0.25)";
    ctx.beginPath();
    ctx.roundRect(w / 2 - 80 + i * 36, h - 110, i === active ? 28 : 12, 12, 6);
    ctx.fill();
  }
};

const heading = (ctx: CanvasRenderingContext2D, text: string, y: number, size = 76, x = 48) => {
  ctx.fillStyle = "#f8fafc";
  ctx.font = `800 ${size}px ${FONT}`;
  ctx.fillText(text, x, y);
};

const button = (
  ctx: CanvasRenderingContext2D,
  w: number,
  y: number,
  label: string,
  fill: string,
  text = "#0b1220",
) => {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(48, y, w - 96, 130, 65);
  ctx.fill();
  ctx.fillStyle = text;
  ctx.font = `800 44px ${FONT}`;
  ctx.textAlign = "center";
  ctx.fillText(label, w / 2, y + 82);
  ctx.textAlign = "left";
};

export const appsSlides: ((ctx: CanvasRenderingContext2D, w: number, h: number) => void)[] = [
  // Travel Safety Watch
  (ctx, w, h) => {
    bgFill(ctx, w, h, "#0d2a4a");
    appHeader(ctx, "Travel Safety Watch", "TRAVEL · SAFETY ALERTS", "#14b8a6");
    card(ctx, 48, 250, w - 96, 110, 55);
    ctx.fillStyle = "rgba(248,250,252,0.55)";
    ctx.font = `700 36px ${FONT}`;
    ctx.fillText("Italy", 110, 318);
    card(ctx, 48, 400, w - 96, 420);
    heading(ctx, "Italy", 520, 70, 90);
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 96px ${FONT}`;
    ctx.textAlign = "right";
    ctx.fillText("24°", w - 90, 520);
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(20,184,166,0.22)";
    ctx.beginPath();
    ctx.roundRect(90, 580, 640, 80, 40);
    ctx.fill();
    ctx.fillStyle = "#5eead4";
    ctx.font = `700 32px ${FONT}`;
    ctx.fillText("Exercise normal caution", 130, 632);
    ctx.fillStyle = "rgba(248,250,252,0.5)";
    ctx.font = `600 28px ${FONT}`;
    ctx.fillText("Official advice, local news and weather", 90, 730);
    dots(ctx, w, h, 0);
  },
  // Scenzy
  (ctx, w, h) => {
    bgFill(ctx, w, h, "#10202f", "#070d18");
    ctx.strokeStyle = "rgba(148,163,184,0.16)";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(-40, 520);
    ctx.lineTo(w + 40, 760);
    ctx.moveTo(300, 200);
    ctx.lineTo(560, h - 700);
    ctx.moveTo(-40, 1180);
    ctx.lineTo(w + 40, 1000);
    ctx.stroke();
    [
      [320, 640],
      [760, 480],
      [690, 900],
    ].forEach(([x, y]) => {
      ctx.fillStyle = "rgba(190,242,100,0.25)";
      ctx.beginPath();
      ctx.arc(x!, y!, 52, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#bef264";
      ctx.beginPath();
      ctx.arc(x!, y!, 22, 0, Math.PI * 2);
      ctx.fill();
    });
    appHeader(ctx, "Scenzy", "SOCIAL · LOCAL SCENES", "#a3e635");
    card(ctx, 48, h - 640, w - 96, 400);
    ctx.fillStyle = "#f8fafc";
    ctx.font = `800 46px ${FONT}`;
    ctx.fillText("Rooftop jazz tonight", 90, h - 550);
    ctx.fillStyle = "rgba(248,250,252,0.55)";
    ctx.font = `600 30px ${FONT}`;
    ctx.fillText("0.4 km away · 12 people here", 90, h - 500);
    button(ctx, w - 0, h - 440, "See the scene", "#bef264");
    dots(ctx, w, h, 1);
  },
  // Daywall
  (ctx, w, h) => {
    bgFill(ctx, w, h, "#0d2a4a");
    appHeader(ctx, "Daywall", "PRODUCTIVITY · WORK AND MONEY", "#38bdf8");
    heading(ctx, "Where did my", 330, 80);
    heading(ctx, "week go?", 420, 80);
    ctx.fillStyle = "rgba(248,250,252,0.5)";
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText("THIS WEEK", 48, 520);
    ctx.fillStyle = "#5eead4";
    ctx.font = `800 120px ${FONT}`;
    ctx.fillText("$270", 48, 640);
    const bars = [0.35, 0.7, 0.5, 0.85, 0.65, 0.4, 0.9];
    bars.forEach((v, i) => {
      const bh = 700 * v;
      const x = 48 + i * 130;
      const g = ctx.createLinearGradient(0, h - 330 - bh, 0, h - 330);
      g.addColorStop(0, "#5eead4");
      g.addColorStop(1, "#0f766e");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, h - 330 - bh, 96, bh, 12);
      ctx.fill();
      ctx.fillStyle = "rgba(248,250,252,0.4)";
      ctx.font = `700 24px ${FONT}`;
      ctx.fillText("MTWTFSS"[i]!, x + 36, h - 280);
    });
    dots(ctx, w, h, 2);
  },
  // TravelPlay
  (ctx, w, h) => {
    bgFill(ctx, w, h, "#0d2a4a");
    appHeader(ctx, "TravelPlay", "GAMES · FOR TRAVELLERS", "#6366f1");
    heading(ctx, "Daily Grid", 340, 84);
    ctx.fillStyle = "rgba(248,250,252,0.55)";
    ctx.font = `600 30px ${FONT}`;
    ctx.fillText("A fresh logic puzzle every day", 48, 400);
    const cell = 200;
    const nums = ["1", "", "4", "", "", "3", "", "2", "", "2", "1", ""];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = 48 + c * (cell + 14);
        const y = 470 + r * (cell + 14);
        ctx.fillStyle = "rgba(248,250,252,0.08)";
        ctx.beginPath();
        ctx.roundRect(x, y, cell, cell, 24);
        ctx.fill();
        const n = nums[r * 4 + c];
        if (n) {
          ctx.fillStyle = "#fbbf24";
          ctx.font = `800 80px ${FONT}`;
          ctx.textAlign = "center";
          ctx.fillText(n, x + cell / 2, y + cell / 2 + 28);
          ctx.textAlign = "left";
        }
      }
    }
    button(ctx, w, 1500, "Play today's puzzle", "#fbbf24");
    dots(ctx, w, h, 3);
  },
  // Mywall
  (ctx, w, h) => {
    bgFill(ctx, w, h, "#0d2a4a");
    appHeader(ctx, "Mywall", "SOCIAL · PRIVATE WALL", "#3b82f6");
    heading(ctx, "Your own wall", 340, 80);
    [
      ["Morning run done", "Today · 7:10"],
      ["Dinner at 7 with the family", "Today · 19:00"],
    ].forEach(([a, b], i) => {
      const y = 420 + i * 220;
      card(ctx, 48, y, w - 96, 190);
      ctx.fillStyle = "#f8fafc";
      ctx.font = `800 40px ${FONT}`;
      ctx.fillText(a!, 90, y + 84);
      ctx.fillStyle = "rgba(248,250,252,0.5)";
      ctx.font = `600 28px ${FONT}`;
      ctx.fillText(b!, 90, y + 138);
    });
    dots(ctx, w, h, 4);
  },
];
