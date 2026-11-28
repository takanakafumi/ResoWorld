import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";

const PORT = Number(process.env.PAGES_SMOKE_PORT ?? 4173);
const OUT_DIR = resolve(process.cwd(), "out");
const RAW_BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "/ResoWorld").replace(/\/+$/, "");

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".geojson": "application/geo+json; charset=utf-8",
};

function resolveFilePath(rawUrlPath: string): string | null {
  let pathname = decodeURIComponent(rawUrlPath.split("?")[0] ?? "/");
  if (RAW_BASE_PATH && pathname.startsWith(RAW_BASE_PATH)) {
    pathname = pathname.slice(RAW_BASE_PATH.length) || "/";
  }

  const safeRel = normalize(pathname).replace(/^(\.\.[/\\])+/, "").replace(/^[/\\]+/, "");
  const candidates = [
    join(OUT_DIR, safeRel),
    join(OUT_DIR, `${safeRel}.html`),
    join(OUT_DIR, safeRel, "index.html"),
  ];

  for (const candidate of candidates) {
    if (!candidate.startsWith(OUT_DIR)) continue;
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

if (!existsSync(OUT_DIR)) {
  console.error(`[serve-static-out] Output directory not found: ${OUT_DIR}. Run pnpm run build:pages first.`);
  process.exit(1);
}

const server = createServer((req, res) => {
  const filePath = resolveFilePath(req.url ?? "/");
  if (!filePath) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = extname(filePath).toLowerCase();
  res.writeHead(200, {
    "Content-Type": MIME_TYPES[ext] ?? "application/octet-stream",
    "Cache-Control": "no-cache",
  });
  createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[serve-static-out] Serving ${OUT_DIR} at http://127.0.0.1:${PORT}${RAW_BASE_PATH || "/"}`);
});
