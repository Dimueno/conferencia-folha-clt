// servidor-local.mjs — servidor estático mínimo para uso local (sem dependências).
// Uso: npm start   →   http://localhost:8080
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(fileURLToPath(new URL(".", import.meta.url)));
const PORTA = Number(process.env.PORT) || 8080;
const TIPOS = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
};

createServer(async (req, res) => {
  try {
    const caminhoUrl = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const arquivo = resolve(join(RAIZ, normalize(caminhoUrl === "/" ? "/index.html" : caminhoUrl)));
    if (!arquivo.startsWith(RAIZ)) throw new Error("fora da raiz");
    const dados = await readFile(arquivo);
    res.writeHead(200, { "Content-Type": TIPOS[extname(arquivo)] ?? "application/octet-stream" });
    res.end(dados);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Não encontrado");
  }
}).listen(PORTA, "127.0.0.1", () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}  (Ctrl+C para parar)`);
});
