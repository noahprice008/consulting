import { brotliCompressSync, gzipSync, constants as zlibConstants } from "node:zlib";
import { definePlugin } from "nitro";

function pickEncoding(header: string | null): "br" | "gzip" | null {
  const accept = (header ?? "").toLowerCase();
  if (/\bbr\b/.test(accept)) return "br";
  if (/\bgzip\b/.test(accept)) return "gzip";
  return null;
}

async function compressHtml(request: Request, response: Response): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return response;
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return response;
  if (response.headers.get("content-encoding")) return response;
  const encoding = pickEncoding(request.headers.get("accept-encoding"));
  if (!encoding) return response;

  const raw = Buffer.from(await response.arrayBuffer());
  if (raw.length < 512) {
    return new Response(request.method === "HEAD" ? null : raw, response);
  }
  const body =
    encoding === "br"
      ? brotliCompressSync(raw, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 5 } })
      : gzipSync(raw);
  const headers = new Headers(response.headers);
  headers.set("content-encoding", encoding);
  const vary = headers.get("vary");
  headers.set(
    "vary",
    vary
      ? vary.toLowerCase().includes("accept-encoding")
        ? vary
        : `${vary}, Accept-Encoding`
      : "Accept-Encoding",
  );
  headers.delete("content-length");
  headers.set("content-length", String(body.byteLength));
  if (!headers.has("cache-control")) headers.set("cache-control", "no-cache");
  return new Response(request.method === "HEAD" ? null : body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default definePlugin((nitroApp) => {
  const original = nitroApp.fetch.bind(nitroApp);
  nitroApp.fetch = (async (request: Request) => {
    const response = await original(request);
    try {
      return await compressHtml(request, response);
    } catch {
      return response;
    }
  }) as typeof nitroApp.fetch;
});
