// خادم المتجر ولوحة التحكم: Node.js بدون أي مكتبات خارجية
const http = require("http"), fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const { createApp } = require("./lib/core");
const ROOT = __dirname, DATA = process.env.DATA_DIR || path.join(ROOT, "data"), PORT = process.env.PORT || 3000;
const PASS = process.env.ADMIN_PASSWORD || "admin123";
if (PASS === "admin123") console.warn("تنبيه: غيّر كلمة المرور بتعريف المتغير ADMIN_PASSWORD");
fs.mkdirSync(path.join(DATA, "uploads"), { recursive: true });
const DBF = path.join(DATA, "db.json");

function seed() {
  const sb = { window: {} };
  ["config", "products"].forEach(f => vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js", f + ".js"), "utf8"), sb));
  const w = sb.window;
  return { settings: w.STORE, categories: w.CATEGORIES, products: w.PRODUCTS, orders: [], nextOrder: 1001, nextCat: 1 };
}
const db = fs.existsSync(DBF) ? JSON.parse(fs.readFileSync(DBF, "utf8")) : seed();
function save() { fs.writeFileSync(DBF + ".tmp", JSON.stringify(db)); fs.renameSync(DBF + ".tmp", DBF); }
if (!fs.existsSync(DBF)) save();
const sha = s => crypto.createHash("sha256").update(String(s)).digest();
const EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const app = createApp({
  db, save,
  rand: () => crypto.randomBytes(24).toString("hex"),
  checkPassword: p => crypto.timingSafeEqual(sha(p), sha(PASS)),
  saveImage(dataUrl, id) {
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!m) return null;
    const buf = Buffer.from(m[2], "base64"); if (buf.length > 3e6) return null;
    const name = `p-${id}-${Date.now()}.${EXT[m[1]]}`;
    fs.writeFileSync(path.join(DATA, "uploads", name), buf); return "uploads/" + name;
  }
});

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".webmanifest": "application/manifest+json" };
const PUBLIC = new Set(["index.html", "admin.html", "sw.js", "manifest.webmanifest", "css", "js", "icons", "images"]);

function send(res, s, body, type, extra) {
  res.writeHead(s, Object.assign({ "Content-Type": type, "X-Content-Type-Options": "nosniff" }, extra || {}));
  res.end(body);
}
http.createServer((req, res) => {
  const url = new URL(req.url, "http://x"); let p = decodeURIComponent(url.pathname);
  if (p.startsWith("/api/")) {
    const chunks = []; let size = 0;
    req.on("data", c => { size += c.length; if (size > 8e6) req.destroy(); else chunks.push(c); });
    req.on("end", () => {
      let body = {}; try { if (chunks.length) body = JSON.parse(Buffer.concat(chunks).toString()); } catch (e) { return send(res, 400, '{"error":"bad json"}', "application/json"); }
      const tok = (req.headers.authorization || "").replace("Bearer ", "");
      let r; try { r = app.handle(req.method, p, body, tok); } catch (e) { console.error(e); r = { s: 500, j: { error: "خطأ في الخادم" } }; }
      send(res, r.s, JSON.stringify(r.j), "application/json; charset=utf-8", { "Cache-Control": "no-store" });
    });
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "", "text/plain");
  let file;
  if (p === "/") p = "/index.html"; else if (p === "/admin") p = "/admin.html";
  if (p.startsWith("/uploads/")) file = path.join(DATA, "uploads", path.basename(p));
  else { const top = p.split("/")[1]; if (!PUBLIC.has(top)) return send(res, 404, "Not found", "text/plain"); file = path.join(ROOT, path.normalize(p)); if (!file.startsWith(ROOT + path.sep)) return send(res, 404, "Not found", "text/plain"); }
  fs.readFile(file, (e, d) => e ? send(res, 404, "Not found", "text/plain") : send(res, 200, d, MIME[path.extname(file)] || "application/octet-stream", p.startsWith("/uploads/") || p.startsWith("/images/") ? { "Cache-Control": "public, max-age=604800" } : {}));
}).listen(PORT, () => console.log("يعمل على المنفذ " + PORT));
