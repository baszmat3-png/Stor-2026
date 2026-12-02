// منطق الواجهة البرمجية: يعمل على الخادم (Node) وفي المعاينة التجريبية داخل المتصفح
(function (root) {
  "use strict";
  var STATUS = ["new", "processing", "shipped", "done", "canceled"];
  function createApp(ctx) {
    var db = ctx.db, sessions = {}, fails = 0, lockUntil = 0;
    function out(s, j) { return { s: s, j: j }; }
    function str(v, n) { return String(v == null ? "" : v).trim().slice(0, n || 200); }
    function num(v) { v = Number(v); return isFinite(v) && v >= 0 ? Math.round(v) : 0; }
    function prod(id) { return db.products.filter(function (p) { return p.id === +id; })[0]; }
    function hasCat(id) { return db.categories.some(function (c) { return c.id === id; }); }
    function maxId() { return db.products.reduce(function (m, p) { return Math.max(m, p.id); }, 100000); }

    function login(b) {
      if (Date.now() < lockUntil) return out(429, { error: "محاولات كثيرة. حاول بعد قليل." });
      if (!ctx.checkPassword(str(b.password, 100))) { if (++fails >= 8) { lockUntil = Date.now() + 300000; fails = 0; } return out(401, { error: "كلمة المرور غير صحيحة" }); }
      fails = 0; var t = ctx.rand(); sessions[t] = Date.now() + 12 * 3600 * 1000; return out(200, { token: t });
    }
    function order(b) {
      var name = str(b.name, 80), phone = str(b.phone, 25), address = str(b.address, 250);
      if (!name || phone.replace(/\D/g, "").length < 7 || !address) return out(400, { error: "أدخل الاسم ورقم الهاتف والعنوان." });
      var items = [], total = 0;
      (Array.isArray(b.items) ? b.items : []).slice(0, 50).forEach(function (it) {
        var p = prod(it.id), q = Math.min(50, Math.max(1, Math.floor(Number(it.qty) || 0)));
        if (p && !p.hidden && q) { items.push({ id: p.id, name: p.name, price: p.price, qty: q }); total += p.price * q; }
      });
      if (!items.length) return out(400, { error: "السلة فارغة." });
      var o = { id: db.nextOrder++, createdAt: new Date().toISOString(), status: "new", name: name, phone: phone, address: address, note: str(b.note, 300), items: items, total: total, freeShipping: total >= db.settings.freeShippingFrom };
      db.orders.unshift(o); ctx.save(); return out(200, { id: o.id, total: total });
    }
    function img(b, id, cur) {
      if (b.removeImage) return undefined;
      if (typeof b.image === "string" && b.image.indexOf("data:image/") === 0) return ctx.saveImage(b.image, id) || cur;
      return cur;
    }
    function fields(p, b) {
      if (b.name !== undefined) p.name = str(b.name, 160);
      if (b.cat !== undefined && hasCat(b.cat)) p.cat = b.cat;
      if (b.price !== undefined) p.price = num(b.price);
      if (b.old !== undefined) { var o = num(b.old); if (o > p.price) p.old = o; else delete p.old; }
      if (b.brand !== undefined) p.brand = str(b.brand, 60);
      if (b.hidden !== undefined) { if (b.hidden) p.hidden = true; else delete p.hidden; }
    }

    function handle(method, path, body, token) {
      body = body || {};
      if (method === "GET" && path === "/api/store") return out(200, { store: db.settings, categories: db.categories, products: db.products.filter(function (p) { return !p.hidden; }) });
      if (method === "POST" && path === "/api/orders") return order(body);
      if (method === "POST" && path === "/api/login") return login(body);
      if (path.indexOf("/api/admin/") !== 0) return out(404, { error: "غير موجود" });
      if (!(sessions[token] > Date.now())) return out(401, { error: "انتهت الجلسة" });
      if (method === "GET" && path === "/api/admin/data") return out(200, { settings: db.settings, categories: db.categories, products: db.products, orders: db.orders });
      if (method === "PUT" && path === "/api/admin/settings") {
        var s = db.settings;
        if (body.name !== undefined) s.name = str(body.name, 60) || s.name;
        if (body.whatsapp !== undefined) s.whatsapp = str(body.whatsapp, 20).replace(/\D/g, "");
        if (body.phoneDisplay !== undefined) s.phoneDisplay = str(body.phoneDisplay, 25);
        if (body.freeShippingFrom !== undefined) s.freeShippingFrom = num(body.freeShippingFrom);
        ctx.save(); return out(200, s);
      }
      if (method === "POST" && path === "/api/admin/products") {
        var p = { id: maxId() + 1, cat: "", name: "", price: 0 };
        fields(p, body);
        if (!p.name || !p.price || !hasCat(p.cat)) return out(400, { error: "الاسم والسعر والقسم مطلوبة." });
        var u = img(body, p.id); if (u) p.img = u;
        db.products.unshift(p); ctx.save(); return out(200, p);
      }
      if (method === "POST" && path === "/api/admin/categories") {
        var n = str(body.name, 50); if (!n) return out(400, { error: "اسم القسم مطلوب." });
        var c = { id: "c" + (db.nextCat++), name: n }; db.categories.push(c); ctx.save(); return out(200, c);
      }
      var m = /^\/api\/admin\/(products|orders|categories)\/([^/]+)$/.exec(path);
      if (!m) return out(404, { error: "غير موجود" });
      var kind = m[1], id = decodeURIComponent(m[2]), i;
      if (kind === "products") {
        var q = prod(id); if (!q) return out(404, { error: "المنتج غير موجود" });
        if (method === "PUT") {
          fields(q, body); var u2 = img(body, q.id, q.img); if (u2) q.img = u2; else delete q.img;
          if (!q.name || !q.price) return out(400, { error: "الاسم والسعر مطلوبان." });
          ctx.save(); return out(200, q);
        }
        if (method === "DELETE") { db.products.splice(db.products.indexOf(q), 1); ctx.save(); return out(200, { ok: true }); }
      }
      if (kind === "categories") {
        var cat = db.categories.filter(function (x) { return x.id === id; })[0]; if (!cat) return out(404, { error: "القسم غير موجود" });
        if (method === "PUT") { var nm = str(body.name, 50); if (!nm) return out(400, { error: "اسم القسم مطلوب." }); cat.name = nm; ctx.save(); return out(200, cat); }
        if (method === "DELETE") {
          if (db.products.some(function (x) { return x.cat === id; })) return out(409, { error: "انقل منتجات القسم أو احذفها أولاً." });
          db.categories.splice(db.categories.indexOf(cat), 1); ctx.save(); return out(200, { ok: true });
        }
      }
      if (kind === "orders") {
        for (i = 0; i < db.orders.length && String(db.orders[i].id) !== id; i++);
        var od = db.orders[i]; if (!od) return out(404, { error: "الطلب غير موجود" });
        if (method === "PATCH") { if (STATUS.indexOf(body.status) < 0) return out(400, { error: "حالة غير صالحة" }); od.status = body.status; ctx.save(); return out(200, od); }
        if (method === "DELETE") { db.orders.splice(i, 1); ctx.save(); return out(200, { ok: true }); }
      }
      return out(405, { error: "طريقة غير مدعومة" });
    }
    return { handle: handle };
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { createApp: createApp }; else root.createApp = createApp;
})(typeof self !== "undefined" ? self : this);
