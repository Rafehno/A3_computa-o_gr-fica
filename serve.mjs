// Servidor estatico minimo para rodar o projeto (sem dependencias).
// Uso: node serve.mjs   (porta padrao 8000; mude com PORT=3000 node serve.mjs)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 8000;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".mp3": "audio/mpeg", ".wav": "audio/wav", ".ogg": "audio/ogg", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json",
};

http.createServer((req, res) => {
  let url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (url === "/") { res.writeHead(302, { Location: "/demo/" }); return res.end(); }
  let file = path.join(ROOT, url);
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end("Proibido"); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    // Sem a barra final, links relativos (ex.: "mouse.html") apontariam para a pasta de cima
    if (!url.endsWith("/")) { res.writeHead(301, { Location: url + "/" + new URL(req.url, "http://x").search }); return res.end(); }
    file = path.join(file, "index.html");
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("Nao encontrado: " + url); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" });
    res.end(data);
  });
}).listen(PORT, () => console.log(`Periféricos: a Aventura -> http://localhost:${PORT}/demo/`));
