import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHash } from "node:crypto";
import { readFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import {
  roles,
  entities,
  seed,
  visible,
  change,
  institution,
} from "./domain/fondos.mjs";
const hash = (s) => createHash("sha256").update(s).digest("hex");
export function startFunds(path, port = 8140, newName = "") {
  const db = new DatabaseSync(path);
  db.exec(
    "CREATE TABLE IF NOT EXISTS org(id INTEGER PRIMARY KEY, rev INTEGER, data TEXT)",
  );
  const html = readFileSync(
    new URL("../ui-next/dist/Fondos.html", import.meta.url),
  );
  const accounts = new Map(),
    codes = [];
  entities.forEach((name, i) => {
    db.prepare("INSERT OR IGNORE INTO org VALUES(?,0,?)").run(
      i,
      JSON.stringify(seed(i)),
    );
  });
  if (newName) {
    const name = newName.trim();
    if (!/^[\p{L}\p{N}][\p{L}\p{N} .&-]{1,69}$/u.test(name))
      throw Error("Nombre de prueba inválido");
    const existing = db
      .prepare("SELECT data FROM org")
      .all()
      .map((row) => JSON.parse(row.data));
    if (
      !existing.some(
        (s) =>
          (s.orgName || entities[s.org]).toLowerCase() === name.toLowerCase(),
      )
    ) {
      const id = Math.max(...existing.map((s) => s.org)) + 1;
      db.prepare("INSERT INTO org VALUES(?,0,?)").run(
        id,
        JSON.stringify(institution(id, name)),
      );
    }
  }
  db.prepare("SELECT data FROM org ORDER BY id")
    .all()
    .forEach((row) => {
      const state = JSON.parse(row.data),
        i = state.org,
        name = state.orgName || entities[i];
      roles.forEach((role, j) => {
        const key = randomBytes(12).toString("hex");
        accounts.set(hash(key), [i, j]);
        codes.push({ name, role, key });
      });
    });
  const server = createServer(async (req, res) => {
    const send = (code, data) => {
      res.writeHead(code, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify(data));
    };
    const origin = "http://127.0.0.1:" + server.address().port;
    if (
      "http://" + req.headers.host !== origin ||
      (req.headers.origin && req.headers.origin !== origin)
    )
      return send(403, { error: "Origen inválido" });
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, {
        "Content-Type": "text/html;charset=utf-8",
        "Cache-Control": "no-store",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
      });
      return res.end(html);
    }
    if (req.url !== "/funds" || !["GET", "POST"].includes(req.method))
      return send(404, {});
    const identity = accounts.get(hash(req.headers.authorization || ""));
    if (!identity)
      return send(401, {
        error: "Clave no válida. Usa la clave de esta ejecución.",
      });
    const [org, role] = identity;
    try {
      let body = "";
      for await (const chunk of req) {
        if (body.length + chunk.length > 4096) return send(413, {});
        body += chunk;
      }
      const current = JSON.parse(
        db.prepare("SELECT data FROM org WHERE id=?").get(org).data,
      );
      let s = current;
      if (req.method === "POST") {
        const input = JSON.parse(body);
        if (input?.rev !== s.rev)
          return send(409, {
            error: "El fondo cambió. Actualiza antes de continuar.",
          });
        try {
          s = change(current, role, input);
        } catch (e) {
          return send(400, { error: e.message });
        }
        const result = db
          .prepare("UPDATE org SET data=?,rev=? WHERE id=? AND rev=?")
          .run(JSON.stringify(s), s.rev, org, current.rev);
        if (!result.changes)
          return send(409, { error: "Actualiza la sesión." });
      }
      send(200, { role, state: visible(s, role) });
    } catch {
      send(400, { error: "No fue posible procesar la operación." });
    }
  });
  server.once("close", () => db.close());
  server.listen(port, "127.0.0.1");
  return { server, codes };
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const dir = resolve(".fondos-local");
  mkdirSync(dir, { recursive: true });
  const { server, codes } = startFunds(
    resolve(dir, "piloto.sqlite"),
    8140,
    process.argv.slice(2).join(" "),
  );
  server.once("listening", () => {
    console.log(
      "Entrevecinos · http://127.0.0.1:8140 · Solo datos de prueba. Claves por perfil válidas hasta reiniciar el servidor.",
    );
    console.table(codes);
  });
}
