import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { definePlugin } from "nitro";

/**
 * Serve parts of our videos ("Range" requests).
 *
 * Nitro's built-in file serving always sends the whole file and ignores Range.
 * iPhone Safari asks for videos in parts and can refuse or stall a video whose
 * server will not answer that way; other browsers start faster when it does.
 * This answers Range requests for our .mp4 files before the built-in serving runs.
 * Requests without a Range header carry on to the built-in serving as before.
 */

const VIDEO_PATH = /^\/(?:intake-videos|work\/videos|phone)\/[\w.-]+\.mp4$/;
const files = new Map<string, Promise<Buffer | null>>();

function publicDir() {
  const main = (globalThis as { __nitro_main__?: string }).__nitro_main__;
  // Built server: dist/server/index.mjs, with the files in dist/client.
  if (main) return resolve(dirname(fileURLToPath(main)), "../client");
  return resolve(process.cwd(), "public");
}

function load(path: string) {
  let file = files.get(path);
  if (!file) {
    file = readFile(resolve(publicDir(), `.${path}`)).catch(() => null);
    files.set(path, file);
  }
  return file;
}

type Middleware = (event: { req: Request; url: URL }) => Promise<Response | undefined> | undefined;

const videoRanges: Middleware = (event) => {
  const method = event.req.method;
  if (method !== "GET" && method !== "HEAD") return undefined;
  const range = event.req.headers.get("range");
  if (!range) return undefined;
  const path = decodeURIComponent(event.url.pathname);
  if (!VIDEO_PATH.test(path)) return undefined;

  return load(path).then((data) => {
    if (!data) return undefined;
    const size = data.length;
    const match = /^bytes=(\d*)-(\d*)/.exec(range.trim());
    let start = match?.[1] ? Number(match[1]) : NaN;
    let end = match?.[2] ? Number(match[2]) : NaN;
    if (Number.isNaN(start)) {
      // "bytes=-500": the last 500 bytes.
      if (Number.isNaN(end)) return undefined;
      start = Math.max(0, size - end);
      end = size - 1;
    } else if (Number.isNaN(end) || end >= size) {
      end = size - 1;
    }
    const headers = {
      "accept-ranges": "bytes",
      "content-type": "video/mp4",
      "cache-control": "public, max-age=604800",
    };
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${size}` } });
    }
    const part = data.subarray(start, end + 1);
    return new Response(method === "HEAD" ? null : part, {
      status: 206,
      headers: {
        ...headers,
        "content-range": `bytes ${start}-${end}/${size}`,
        "content-length": String(part.length),
      },
    });
  });
};

export default definePlugin((nitroApp) => {
  const app = (nitroApp as unknown as { h3?: Record<string, unknown> }).h3;
  const middleware = app?.["~middleware"];
  // Run before the built-in file serving, which would otherwise answer first with the whole file.
  if (Array.isArray(middleware)) middleware.unshift(videoRanges);
});
