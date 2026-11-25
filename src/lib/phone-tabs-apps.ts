import { FONT, clamp01, easeOut, glass, pop, text, tick } from "@/lib/phone-draw";
import type { SceneTab } from "@/lib/phone-scene-types";

const LOOP = 6;
const TEAL = "#5eead4";
const LIME = "#c6ff3d";
const AQUA = "#7ff0e0";
const GOLD = "#f5c542";
const VIOLET = "#a78bfa";

/** Travel Safety Watch: a country gets a calm advice level. */
const safety: SceneTab = {
  id: "safety",
  draw(ctx, w, h, time) {
    glass(ctx, w, h, "Demo");
    const t = time % LOOP;
    text(ctx, "Travel Safety Watch", 34, 56, 30);
    const countries = ["Italy", "Spain", "Japan"];
    const i = Math.floor(t / 2) % 3;
    const l = (t % 2) / 2;
    ctx.globalAlpha = clamp01(l * 5) * clamp01((1 - l) * 6);
    text(ctx, countries[i] ?? "", 34, 140, 56);
    ctx.globalAlpha = 1;
    const s = pop((l - 0.2) / 0.3);
    ctx.save();
    ctx.translate(34, 196);
    ctx.fillStyle = "rgba(45,212,191,0.2)";
    ctx.beginPath();
    ctx.roundRect(0, 0, 330 * Math.max(0.01, s), 56, 28);
    ctx.fill();
    ctx.restore();
    if (s > 0.6) {
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      tick(ctx, 64, 224, 10);
      text(ctx, "Normal caution", 92, 235, 26, TEAL, 800);
    }
    text(ctx, `${22 + i * 2}°`, w - 130, 140, 54, "#f8fafc", 700);
  },
};

/** Scenzy: pins pop up on a map around you. */
const scenes: SceneTab = {
  id: "scenes",
  draw(ctx, w, h, time) {
    glass(ctx, w, h, "Demo");
    const t = time % LOOP;
    text(ctx, "Scenzy · Near you", 34, 56, 30);
    ctx.strokeStyle = "rgba(248,250,252,0.08)";
    ctx.lineWidth = 3;
    for (let x = 60; x < w; x += 110) { ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x - 40, h - 20); ctx.stroke(); }
    const pins: [number, number][] = [[150, 150], [330, 210], [470, 140], [250, 240]];
    pins.forEach(([x, y], k) => {
      const s = pop((t - 0.5 - k * 0.9) / 0.4);
      if (s <= 0) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = k === 1 ? "#fff" : LIME;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(10,20,28,0.8)";
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    const r = (t * 0.5) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - r)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(330, 210, 20 + r * 50, 0, Math.PI * 2);
    ctx.stroke();
  },
};

/** Daywall: a week of bars grows and the total counts up. */
const week: SceneTab = {
  id: "week",
  draw(ctx, w, h, time) {
    glass(ctx, w, h, "Demo data");
    const t = time % LOOP;
    text(ctx, "Daywall · This week", 34, 56, 30);
    const total = Math.round(270 * easeOut(t / 2.5));
    text(ctx, `$${total}`, 34, 150, 64, AQUA);
    const hs = [0.45, 0.7, 0.55, 0.85, 0.65, 0.35, 0.9];
    hs.forEach((v, k) => {
      const g = easeOut((t - 0.3 - k * 0.2) / 0.7);
      const bh = 120 * v * g;
      const x = 330 + k * 40;
      ctx.fillStyle = AQUA;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.roundRect(x, 250 - bh, 26, Math.max(2, bh), 8);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  },
};

/** TravelPlay: puzzle numbers drop into a grid. */
const puzzle: SceneTab = {
  id: "puzzle",
  draw(ctx, w, h, time) {
    glass(ctx, w, h, "Demo");
    const t = time % LOOP;
    text(ctx, "TravelPlay · Daily Grid", 34, 56, 30);
    const vals = ["1", "", "4", "3", "", "2", "2", "1", ""];
    vals.forEach((v, k) => {
      const x = 34 + (k % 3) * 84;
      const y = 84 + Math.floor(k / 3) * 72;
      ctx.fillStyle = "rgba(248,250,252,0.08)";
      ctx.beginPath();
      ctx.roundRect(x, y, 72, 62, 16);
      ctx.fill();
      const s = v ? pop((t - 0.4 - k * 0.3) / 0.35) : 0;
      if (s > 0) {
        ctx.save();
        ctx.translate(x + 36, y + 31);
        ctx.scale(s, s);
        ctx.fillStyle = GOLD;
        ctx.font = `800 36px ${FONT}`;
        ctx.textAlign = "center";
        ctx.fillText(v, 0, 13);
        ctx.restore();
      }
    });
    ctx.textAlign = "left";
    const b = easeOut((t - 3) / 0.5);
    ctx.fillStyle = GOLD;
    ctx.globalAlpha = b;
    ctx.beginPath();
    ctx.roundRect(330, 120, 270, 70, 35);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (b > 0.3) text(ctx, "Play today", 372, 165, 28, "#1c1400", 800);
  },
};

/** MyWall: private notes slide onto the wall. */
const wall: SceneTab = {
  id: "wall",
  draw(ctx, w, h, time) {
    glass(ctx, w, h, "Demo");
    const t = time % LOOP;
    text(ctx, "MyWall · Private", 34, 56, 30);
    const notes = ["Morning run done", "Dinner at 7 with family", "Plan: weekend trip"];
    notes.forEach((n, k) => {
      const e = easeOut((t - 0.4 - k * 0.9) / 0.6);
      const y = 84 + k * 66;
      ctx.globalAlpha = e;
      ctx.fillStyle = "rgba(167,139,250,0.16)";
      ctx.strokeStyle = "rgba(167,139,250,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(34 + (1 - e) * 60, y, w - 68, 56, 18);
      ctx.fill();
      ctx.stroke();
      text(ctx, n, 58 + (1 - e) * 60, y + 37, 26, "#f8fafc", 700);
      ctx.globalAlpha = 1;
    });
    text(ctx, "Stays on your device", w - 300, h - 24, 20, VIOLET, 700);
  },
};

export const appsTabs: SceneTab[] = [safety, scenes, week, puzzle, wall];
