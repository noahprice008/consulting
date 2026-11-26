import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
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
      plugins: ["./server/plugins/video-ranges.ts"],
      // Images and videos in /public have fixed names: let browsers keep them for a week.
      routeRules: {
        "/phone/**": { headers: { "cache-control": "public, max-age=604800" } },
        // Only the media inside /work. "/work/**" also matched the /work page itself, so browsers
        // kept an old copy of that page for a week after every update.
        "/work/videos/**": { headers: { "cache-control": "public, max-age=604800", "accept-ranges": "bytes" } },
        "/work/icons/**": { headers: { "cache-control": "public, max-age=604800" } },
        "/work/*.webp": { headers: { "cache-control": "public, max-age=604800" } },
        "/fonts/**": { headers: { "cache-control": "public, max-age=31536000, immutable" } },
        "/intake-videos/**": { headers: { "cache-control": "public, max-age=604800", "accept-ranges": "bytes" } },
        "/*.webp": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.png": { headers: { "cache-control": "public, max-age=604800" } },
        "/*.svg": { headers: { "cache-control": "public, max-age=604800" } },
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
