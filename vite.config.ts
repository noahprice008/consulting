import { dirname, join } from "node:path";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

/** Write the welcome poster from the first-frame payload before dev/build. */
function intakeWelcomePoster(): Plugin {
  const write = () => {
    const root = dirname(fileURLToPath(import.meta.url));
    const dir = join(root, "public/intake-videos");
    const b64 = readFileSync(join(dir, "INT-01-welcome.first-frame.b64"), "utf8").replace(/\s+/g, "");
    writeFileSync(join(dir, "INT-01-welcome.jpg"), Buffer.from(b64, "base64"));
  };
  return { name: "intake-welcome-poster", buildStart: write, configureServer: write };
}

export default defineConfig({
  plugins: [
    intakeWelcomePoster(),
    tsconfigPaths(),
    tanstackStart({
      server: { entry: "./src/server.ts" },
    }),
    viteReact(),
    tailwindcss(),
    nitro({
      // Pre-compress every text asset (gzip + brotli) at build time, so it's served small with no CPU cost.
      compressPublicAssets: { gzip: true, brotli: true },
      // Answer "Range" requests for our videos (iPhone Safari needs them; see the file).
      plugins: ["./server/plugins/video-ranges.ts", "./server/plugins/html-compress.ts"],
      // Images and videos in /public have fixed names: let browsers keep them for a week.
      routeRules: {
        "/phone/**": { headers: { "cache-control": "public, max-age=604800" } },
        // Only the media inside /work. "/work/**" also matched the /work page itself, so browsers
        // kept an old copy of that page for a week after every update.
        "/work/icons/**": { headers: { "cache-control": "public, max-age=604800" } },
        "/work/*.webp": { headers: { "cache-control": "public, max-age=604800" } },
        "/fonts/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
        "/intake-videos/**": { headers: { "cache-control": "public, max-age=604800", "accept-ranges": "bytes" } },
        "/*.webp": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.png": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.jpg": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.svg": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.ico": { headers: { "cache-control": "public, max-age=604800" } },
        "/manifest.webmanifest": { headers: { "cache-control": "public, max-age=86400" } },
      },
      output: {
        dir: "dist",
        serverDir: "dist/server",
        publicDir: "dist/client",
      },
    }),
  ],
  server: {
    host: "0.0.0.0",
    port: 3000,
  },
});
