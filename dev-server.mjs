// Local test server: serves public/ and runs api/explain.js, reading GEMINI_API_KEY from .env.
// Run: node dev-server.mjs   then open http://localhost:8787
import http from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
if (existsSync(path.join(dir, ".env"))) {
  for (const line of readFileSync(path.join(dir, ".env"), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const { POST } = await import("./api/explain.js");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };

http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/explain")) {
      const chunks = []; for await (const c of req) chunks.push(c);
      const r = await POST(new Request("http://localhost" + req.url, { method: req.method, headers: req.headers, body: Buffer.concat(chunks) }));
      res.writeHead(r.status, Object.fromEntries(r.headers)); return res.end(Buffer.from(await r.arrayBuffer()));
    }
    const file = path.join(dir, "public", req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0]));
    if (!file.startsWith(path.join(dir, "public"))) { res.writeHead(403); return res.end(); }
    const data = await readFile(file);
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  } catch { if (!res.headersSent) res.writeHead(404); res.end("Not found"); }
}).listen(8787, () => console.log("Letter Lifeline running at http://localhost:8787"));
