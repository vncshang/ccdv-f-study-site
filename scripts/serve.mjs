import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const port = Number(process.env.PORT || process.argv[2] || 4173);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new RangeError("Choose a port between 1 and 65535.");
}
const host = "127.0.0.1";
const origin = `http://${host}:${port}`;
const allowedHosts = new Set([`${host}:${port}`, `localhost:${port}`]);
const headers = {
  "Cache-Control": "no-store",
  "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};
const types = new Map([
  [".html", "text/html; charset=utf-8"], [".mjs", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"], [".json", "application/json; charset=utf-8"],
  [".md", "text/plain; charset=utf-8"], [".png", "image/png"],
]);
const publicFile = /^(?:index\.html|(?:app|data|notes|assets)\/(?:[a-z\d][a-z\d._-]*\/)*[a-z\d][a-z\d._-]*)$/i;
const server = createServer(async (request, response) => {
  for (const [name, value] of Object.entries(headers)) response.setHeader(name, value);
  try {
    if (!allowedHosts.has(request.headers.host?.toLowerCase()) || !request.url?.startsWith("/") || request.url.startsWith("//")) {
      response.writeHead(400).end();
      return;
    }
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    const path = decodeURIComponent(new URL(request.url, origin).pathname);
    const file = path === "/" ? "index.html" : path.slice(1);
    const type = types.get(extname(file));
    if (!type || !publicFile.test(file)) {
      response.writeHead(404).end("Page not found");
      return;
    }
    const expected = resolve(root, file);
    const actual = await realpath(expected);
    if (relative(expected, actual) !== "" || !(await stat(actual)).isFile()) {
      response.writeHead(404).end("Page not found");
      return;
    }
    const bytes = request.method === "GET" ? await readFile(actual) : undefined;
    response.writeHead(200, { "Content-Type": type });
    response.end(bytes);
  } catch (error) {
    const status = ["ENOENT", "ENOTDIR"].includes(error?.code) ? 404 : error instanceof URIError ? 400 : 500;
    response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(status === 500 ? "Unable to open this file." : "Page not found");
  }
});
server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is in use. Try npm start -- 4174.` : error.message);
  process.exitCode = 1;
});
server.listen(port, host, () => console.log(`Study Desk is ready at http://${host}:${port}/`));
