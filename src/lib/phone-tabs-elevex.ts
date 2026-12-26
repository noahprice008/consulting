import { FONT, clamp01, easeInOut, easeOut, glass, heart, pop, text, tick } from "@/lib/phone-draw";
import type { SceneTab } from "@/lib/phone-scene-types";

const LOOP = 6;
const ACCENT = "#38bdf8";
const MINT = "#6ee7b7";
const INDIGO = "#a5b4fc";
const AMBER = "#fcd34d";

/** Bookings: a time slot gets picked and turns into a confirmed booking. */
const booking: SceneTab = {
  id: "booking",
  draw(ctx, w, h, time) {
    glass(ctx, w, h);
    const t = time % LOOP;
    text(ctx, "Bookings today", 34, 62, 34);
    const rows = ["9:00", "10:00", "11:00"];
    const pick = Math.min(2, Math.floor(t / 2));
    const local = (t % 2) / 2;
    rows.forEach((label, i) => {
      const y = 92 + i * 64;
      ctx.fillStyle = "rgba(248,250,252,0.07)";
      ctx.beginPath();
      ctx.roundRect(34, y, w - 68, 54, 18);
      ctx.fill();
      const done = i < pick || (i === pick && local > 0.45);
      const active = i === pick;
      if (active) {
        ctx.fillStyle = `rgba(56,189,248,${0.18 + 0.12 * Math.sin(t * 6)})`;
        ctx.beginPath();
        ctx.roundRect(34, y, w - 68, 54, 18);
        ctx.fill();
      }
      text(ctx, label, 56, y + 37, 28, done ? "#f8fafc" : "rgba(248,250,252,0.7)", 800);
      text(ctx, done ? "Booked" : "Free", 190, y + 37, 26, done ? MINT : "rgba(248,250,252,0.45)", 700);
      if (done) {
        const s = i === pick ? pop((local - 0.45) / 0.3) : 1;
        ctx.save();
        ctx.translate(w - 76, y + 27);
        ctx.scale(s, s);
        ctx.fillStyle = "rgba(110,231,183,0.22)";
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = MINT;
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        tick(ctx, 0, 0, 9);
        ctx.restore();
      }
    });
  },
};

/** Social: a post goes out on three platforms and the likes tick up. */
const social: SceneTab = {
  id: "social",
  draw(ctx, w, h, time) {
    glass(ctx, w, h);
    const t = time % LOOP;
    const g = ctx.createLinearGradient(34, 40, 170, 176);
    g.addColorStop(0, "#1d4ed8");
    g.addColorStop(0.6, ACCENT);
    g.addColorStop(1, INDIGO);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(34, 40, 150, 150, 26);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.arc(150, 160, 44, 0, Math.PI * 2);
    ctx.fill();
    const published = t > 2.2;
    text(ctx, published ? "Post published" : "Posting…", 212, 76, 34, published ? "#f8fafc" : AMBER);
    ["Instagram", "Facebook", "TikTok"].forEach((name, i) => {
      const on = t > 0.8 + i * 0.5;
      const y = 112 + i * 40;
      ctx.fillStyle = on ? MINT : "rgba(248,250,252,0.22)";
      ctx.beginPath();
      ctx.arc(224, y - 8, 9 * (on ? pop((t - 0.8 - i * 0.5) / 0.3) : 1), 0, Math.PI * 2);
      ctx.fill();
      text(ctx, name, 246, y, 24, on ? "#f8fafc" : "rgba(248,250,252,0.55)", 700);
    });
    const n = Math.round(128 * easeOut((t - 2.2) / 2.6));
    ctx.fillStyle = "#fb7185";
    heart(ctx, 52, 238, 14);
    text(ctx, `${n}`, 82, 250, 36, "#f8fafc");
    text(ctx, "likes", 82 + ctx.measureText(`${n}`).width + 10, 250, 22, "rgba(248,250,252,0.6)", 700);
  },
};

/** Website: a page scrolls inside a little browser. */
const website: SceneTab = {
  id: "website",
  draw(ctx, w, h, time) {
    glass(ctx, w, h);
    const t = time % LOOP;
    ["#fb7185", AMBER, MINT].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(46 + i * 24, 44, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "rgba(248,250,252,0.1)";
    ctx.beginPath();
    ctx.roundRect(150, 28, w - 190, 32, 16);
    ctx.fill();
    text(ctx, "yourbusiness.com", 168, 52, 20, "rgba(248,250,252,0.6)", 700);

    const x = 34;
    const y0 = 78;
    const vw = w - 68;
    const vh = h - 78 - 38;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y0, vw, vh, 16);
    ctx.clip();
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(x, y0, vw, vh);
    const stack = 300;
    const offset = easeInOut(t / LOOP) * stack;
    for (let rep = 0; rep < 2; rep++) {
      const top = y0 - offset + rep * stack;
      const hero = ctx.createLinearGradient(x, top, x + vw, top + 110);
      hero.addColorStop(0, "#dbeafe");
      hero.addColorStop(1, "#bae6fd");
      ctx.fillStyle = hero;
      ctx.fillRect(x, top, vw, 120);
      ctx.fillStyle = "#0b1a33";
      ctx.beginPath();
      ctx.roundRect(x + 18, top + 20, 190, 14, 7);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(x + 18, top + 44, 130, 14, 7);
      ctx.fill();
      const pulse = 1 + 0.04 * Math.sin(t * 5);
      ctx.fillStyle = "#2563eb";
      ctx.beginPath();
      ctx.roundRect(x + 18, top + 72, 110 * pulse, 32, 16);
      ctx.fill();
      [0, 1, 2].forEach((i) => {
        ctx.fillStyle = ["#bfdbfe", "#a7f3d0", "#fde68a"][i]!;
        ctx.beginPath();
        ctx.roundRect(x + 18 + i * ((vw - 36) / 3), top + 138, (vw - 36) / 3 - 12, 70, 14);
        ctx.fill();
      });
      ctx.fillStyle = "#0b1a33";
      ctx.beginPath();
      ctx.roundRect(x + 18, top + 224, vw - 36, 56, 14);
      ctx.fill();
      ctx.fillStyle = AMBER;
      ctx.font = `800 24px ${FONT}`;
      ctx.fillText("★★★★★", x + 32, top + 262);
    }
    ctx.restore();
  },
};

/** Enquiry: a notification slides in and the count ticks up. */
const enquiry: SceneTab = {
  id: "enquiry",
  draw(ctx, w, h, time) {
    glass(ctx, w, h);
    const t = time % LOOP;
    const slide = easeOut(t / 0.6);
    const fade = 1 - easeInOut((t - 5.3) / 0.6);
    ctx.save();
    ctx.globalAlpha = clamp01(slide) * fade;
    ctx.translate((1 - slide) * 60, 0);
    // envelope
    ctx.fillStyle = "rgba(110,231,183,0.2)";
    ctx.beginPath();
    ctx.arc(84, h / 2 - 6, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(84, h / 2 - 6);
    ctx.rotate(Math.sin(t * 14) * 0.18 * clamp01(1 - (t - 0.5) / 1));
    ctx.strokeStyle = MINT;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.strokeRect(-20, -14, 40, 28);
    ctx.beginPath();
    ctx.moveTo(-20, -14);
    ctx.lineTo(0, 4);
    ctx.lineTo(20, -14);
    ctx.stroke();
    ctx.restore();
    text(ctx, "New customer", 150, h / 2 - 8, 38);
    text(ctx, "Quote request · just now", 150, h / 2 + 32, 25, "rgba(248,250,252,0.62)", 600);
    const count = t < 2.4 ? 1 : t < 3.6 ? 2 : 3;
    const since = t < 2.4 ? 0 : t < 3.6 ? t - 2.4 : t - 3.6;
    const s = count === 1 ? 1 : pop(since / 0.35);
    ctx.save();
    ctx.translate(w - 92, 66);
    ctx.scale(s, s);
    ctx.fillStyle = ACCENT;
    ctx.beginPath();
    ctx.roundRect(-52, -26, 104, 52, 26);
    ctx.fill();
    ctx.textAlign = "center";
    text(ctx, `${count} today`, 0, 9, 24, "#04121f");
    ctx.textAlign = "left";
    ctx.restore();
    ctx.restore();
  },
};

/** Growth: bars grow, one after another, under a rising line. */
const growth: SceneTab = {
  id: "growth",
  draw(ctx, w, h, time) {
    glass(ctx, w, h);
    const t = time % LOOP;
    text(ctx, "Customers this month", 34, 62, 32);
    const heights = [0.28, 0.4, 0.34, 0.55, 0.62, 0.78, 0.95];
    const fade = 1 - easeInOut((t - 5.3) / 0.6);
    ctx.save();
    ctx.globalAlpha = fade;
    const base = h - 50;
    const maxH = 120;
    const gap = 14;
    const bw = (w - 68 - gap * 6) / 7;
    const pts: [number, number][] = [];
    heights.forEach((v, i) => {
      const k = easeOut((t - 0.3 - i * 0.22) / 0.7);
      const bh = Math.max(2, v * maxH * k);
      const x = 34 + i * (bw + gap);
      const g = ctx.createLinearGradient(0, base - bh, 0, base);
      g.addColorStop(0, i === 6 ? MINT : ACCENT);
      g.addColorStop(1, "rgba(37,99,235,0.6)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, base - bh, bw, bh, 8);
      ctx.fill();
      pts.push([x + bw / 2, base - bh - 10]);
    });
    ctx.strokeStyle = "rgba(248,250,252,0.55)";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
    ctx.restore();
  },
};

export const elevexTabs: SceneTab[] = [booking, social, website, enquiry, growth];
