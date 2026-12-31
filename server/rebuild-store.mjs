/**
 * Sampath's 30-day rebuild, kept private: the page (page.html, plan.js) and the
 * saved progress (progress.json) live in data/rebuild/, which git ignores and no
 * build includes. Served to this computer only, never to the rest of the network.
 *
 *   GET /page.html, /plan.js     the tracker
 *   GET /progress                every saved day and check-in, by id
 *   PUT, DELETE /progress/{id}   save or remove one
 */
import fs from "node:fs";
import path from "node:path";

const FILES = { "/page.html": "text/html; charset=utf-8", "/plan.js": "text/javascript; charset=utf-8" };
const ID = /^(day-\d\d|log-\d{4}-\d\d-\d\d)$/;
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);
const MAX_BODY = 4096;

export function createRebuildHandler(dir) {
  const file = path.join(dir, "progress.json");
  const load = () => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {});
  const save = (docs) => {
    fs.writeFileSync(`${file}.tmp`, JSON.stringify(docs, null, 2));
    fs.renameSync(`${file}.tmp`, file); // never leaves a half-written file
  };

  return async function rebuildHandler(req, res) {
    const send = (status, body = "", type = "application/json; charset=utf-8") => {
      res.statusCode = status;
      res.setHeader("content-type", type);
      res.setHeader("cache-control", "no-store");
      res.setHeader("cross-origin-resource-policy", "same-origin");
      res.setHeader("content-security-policy", "frame-ancestors 'self'");
      res.end(body);
    };
    const origin = req.headers.origin;
    if (!LOOPBACK.has(req.socket.remoteAddress)) return send(403);
    if (origin && origin !== `http://${req.headers.host}`) return send(403);

    const route = new URL(req.url ?? "/", "http://local").pathname;
    try {
      if (req.method === "GET" && FILES[route]) {
        const page = path.join(dir, route);
        return fs.existsSync(page) ? send(200, fs.readFileSync(page), FILES[route]) : send(404);
      }
      if (req.method === "GET" && route === "/progress") return fs.existsSync(path.join(dir, "page.html")) ? send(200, JSON.stringify(load())) : send(404);

      const id = route.replace(/^\/progress\//, "");
      if (!ID.test(id)) return send(404);
      if (req.method === "DELETE") {
        const { [id]: _removed, ...rest } = load();
        save(rest);
        return send(204);
      }
      if (req.method !== "PUT") return send(405);
      let raw = "";
      for await (const chunk of req) if ((raw += chunk).length > MAX_BODY) return send(413);
      const doc = JSON.parse(raw);
      if (!doc || typeof doc !== "object" || Array.isArray(doc)) return send(400);
      save({ ...load(), [id]: doc });
      return send(204);
    } catch (e) {
      console.warn(`[rebuild] ${e.message}`);
      return send(e instanceof SyntaxError ? 400 : 500);
    }
  };
}
