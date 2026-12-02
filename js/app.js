(function () {
  "use strict";
  var S = window.STORE, P = window.PRODUCTS, C = window.CATEGORIES, B = window.BANNERS || [], I = window.ICON_PATHS;
  var $ = function (id) { return document.getElementById(id); };
  var view = $("view"), cart = load(), sort = "new", q = "", deferred = null, heroTimer = null, toastTimer = null;
  var INAPP = /MagasinApp/.test(navigator.userAgent);
  var GOVS = ["بغداد", "البصرة", "نينوى", "أربيل", "النجف", "كربلاء", "بابل", "الأنبار", "ديالى", "ذي قار", "واسط", "صلاح الدين", "كركوك", "ميسان", "المثنى", "القادسية", "دهوك", "السليمانية", "حلبجة"];

  /* أيقونات الواجهة */
  var U = {
    cart: '<path d="M3 4h2l2.4 10.5h10L20 7H6.5"/><circle cx="9" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    chev: '<path d="M15 6l-6 6 6 6"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v.01M18 14.5v.01"/>',
    shield: '<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.5-5-1.2C7 8 9.5 8 12 8zm0 0c1.5-3 5-3.5 5-1.2C17 8 14.5 8 12 8z"/>',
    wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8 18.8L4 20z"/><path d="M9.2 8.6c-.3 2.9 3 6.2 6 6l.8-1.5-2-1-.9.8c-1-.4-2-1.4-2.4-2.4l.8-.9-1-2z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
    dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'
  };
  function u(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + U[k] + "</svg>"; }
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (I[k] || I.home) + "</svg>"; }

  /* أدوات */
  function load() { try { return JSON.parse(localStorage.getItem("cart") || "{}"); } catch (e) { return {}; } }
  function save() { try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(n) { return Number(n || 0).toLocaleString("en-US"); }
  function money(n) { return fmt(n) + " " + S.currency; }
  function find(id) { return P.filter(function (p) { return p.id === +id; })[0]; }
  function cat(id) { return C.filter(function (c) { return c.id === id; })[0] || { id: id, name: "" }; }
  function byCat(id) { return P.filter(function (p) { return p.cat === id; }); }
  function offOf(p) { return p.old && p.old > p.price ? Math.round((1 - p.price / p.old) * 100) : 0; }
  function brands() { var m = {}; P.forEach(function (p) { if (p.brand) m[p.brand] = (m[p.brand] || 0) + 1; }); return Object.keys(m).sort().map(function (b) { return { name: b, n: m[b] }; }); }
  function cartCount() { var n = 0; Object.keys(cart).forEach(function (i) { if (find(i)) n += cart[i]; }); return n; }
  function cartSum() { var s = 0; Object.keys(cart).forEach(function (i) { var p = find(i); if (p) s += p.price * cart[i]; }); return s; }
  function wa(text) { return "https://wa.me/" + S.whatsapp + (text ? "?text=" + encodeURIComponent(text) : ""); }

  /* مكوّنات */
  function pic(p, cls) {
    return p.img ? '<div class="' + (cls || "pic") + '"><img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async"></div>'
      : '<div class="' + (cls || "pic") + ' ph">' + ico(p.cat) + "</div>";
  }
  function card(p) {
    var off = offOf(p);
    return '<article class="card"><a class="card-link" href="#/p/' + p.id + '" aria-label="' + esc(p.name) + '"></a>' +
      pic(p).replace("</div>", (off ? '<span class="off">-' + off + "%</span>" : "") + "</div>") +
      '<div class="body"><span class="br">' + esc(p.brand || cat(p.cat).name) + '</span><h3 class="nm">' + esc(p.name) + "</h3>" +
      '<div class="pr"><b>' + money(p.price) + "</b>" + (off ? "<s>" + money(p.old) + "</s>" : "") + "</div></div>" +
      '<button class="add" type="button" data-add="' + p.id + '" aria-label="أضف ' + esc(p.name) + ' إلى السلة">' + u("plus") + "</button></article>";
  }
  function ban(id) {
    var b = B.filter(function (x) { return x.id === id; })[0]; if (!b) return "";
    var list = byCat(b.cat), withImg = list.filter(function (p) { return p.img; }).sort(function (a, c) { return c.price - a.price; })[0];
    var max = list.reduce(function (m, p) { return Math.max(m, offOf(p)); }, 0);
    return '<a class="ban ' + esc(b.cls || "b-dark") + '" href="#/c/' + b.cat + '"><div class="txt"><small>' + (max ? "خصم حتى " + max + "%" : esc(S.name)) + "</small><h3>" + esc(b.t) + "</h3><p>" + esc(b.s) + '</p><span class="cta">تسوّق الآن ' + u("chev") + "</span></div>" +
      '<div class="art">' + (withImg ? '<img src="' + esc(withImg.img) + '" alt="" loading="lazy">' : ico(b.cat)) + "</div></a>";
  }
  function chips(on) {
    return '<div class="chips" role="list">' + C.map(function (c) { return '<a role="listitem" class="chip' + (on === c.id ? " on" : "") + '" href="#/c/' + c.id + '"' + (on === c.id ? ' aria-current="page"' : "") + "><i>" + ico(c.id) + "</i>" + esc(c.name) + "</a>"; }).join("") + "</div>";
  }
  function head(t, href, sub) { return '<div class="hd"><div><h2>' + t + "</h2>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>" + (href ? '<a class="link" href="' + href + '">عرض الكل ' + u("chev") + "</a>" : "") + "</div>"; }
  function rail(t, c, sub) { var l = sorted(byCat(c)); if (!l.length) return ""; return '<section class="blk">' + head(t, "#/c/" + c, sub) + '<div class="rail">' + l.slice(0, 10).map(card).join("") + "</div></section>"; }
  function trust() {
    return '<div class="trust">' +
      "<div>" + u("truck") + "<span><b>توصيل سريع</b> لكل المحافظات</span></div>" +
      "<div>" + u("cash") + "<span><b>الدفع عند الاستلام</b> بدون بطاقة</span></div>" +
      "<div>" + u("gift") + "<span><b>شحن مجاني</b> فوق " + fmt(S.freeShippingFrom) + "</span></div>" +
      '<div class="only-d">' + u("shield") + "<span><b>متجر موثّق</b> غرفة التجارة 39345</span></div></div>";
  }
  function empty(icon, title, text, btn) { return '<div class="empty"><span class="ico">' + u(icon) + "</span><b>" + title + "</b><span>" + text + "</span>" + (btn || "") + "</div>"; }
  function sorted(list) {
    list = list.slice();
    if (sort === "low") list.sort(function (a, b) { return a.price - b.price; });
    else if (sort === "high") list.sort(function (a, b) { return b.price - a.price; });
    else if (sort === "off") list.sort(function (a, b) { return offOf(b) - offOf(a) || (b.old || 0) - (a.old || 0); });
    else list.sort(function (a, b) { return b.id - a.id; });
    return list;
  }
  function listPage(title, list, on) {
    list = sorted(list);
    return chips(on) + '<div class="bar"><h1>' + esc(title) + "<small>" + list.length + ' منتج</small></h1><label class="sel"><span class="only-d" hidden>ترتيب</span><select id="sort" aria-label="الترتيب">' +
      '<option value="new">الأحدث</option><option value="off">الأعلى خصماً</option><option value="low">الأرخص أولاً</option><option value="high">الأغلى أولاً</option></select></label></div>' +
      (list.length ? '<div class="grid g5">' + list.map(card).join("") + "</div>" : empty("bag", "لا توجد منتجات هنا حالياً", "تصفّح الأقسام الأخرى، نضيف منتجات جديدة باستمرار.", '<a class="btn" href="#/">العودة للرئيسية</a>'));
  }
  function footer() {
    return '<div class="foot"><div class="wrap"><div class="foot-in">' +
      '<div><p class="brandname">' + esc(S.name) + "</p><p>أجهزة منزلية وكهربائية وإلكترونيات بأسعار واضحة، وتوصيل سريع لكل محافظات العراق.</p>" +
      '<div class="badges"><span>مسجّل لدى غرفة التجارة 39345</span><span>الدفع عند الاستلام</span></div></div>' +
      "<div><h4>الأقسام</h4><ul>" + C.slice(0, 8).map(function (c) { return '<li><a href="#/c/' + c.id + '">' + esc(c.name) + "</a></li>"; }).join("") + "</ul></div>" +
      '<div><h4>تسوّق</h4><ul style="grid-template-columns:1fr"><li><a href="#/deals">العروض</a></li><li><a href="#/brands">الماركات</a></li><li><a href="#/cats">كل الأقسام</a></li><li><a href="#/cart">السلة</a></li></ul></div>' +
      '<div><h4>تواصل معنا</h4><a class="tel" href="tel:' + esc(S.phoneDisplay) + '">' + esc(S.phoneDisplay) + '</a><a class="btn wa" href="' + wa() + '" target="_blank" rel="noopener">' + u("wa") + " راسلنا على واتساب</a></div>" +
      '</div><div class="copy">© ' + new Date().getFullYear() + " " + esc(S.name) + ". جميع الحقوق محفوظة.</div></div></div>";
  }

  /* الصفحات */
  var pages = {
    home: function () {
      var deals = sorted(P.filter(function (p) { return p.old; })).sort(function (a, b) { return (b.old - b.price) - (a.old - a.price); }).slice(0, 10);
      var heroes = ["hero", "audio", "light"].filter(function (id) { return B.some(function (b) { return b.id === id; }); });
      return '<div class="hero"><div class="slides" id="slides">' + heroes.map(ban).join("") + '</div><div class="dots" id="dots">' +
        heroes.map(function (h, i) { return '<button type="button" aria-label="الشريحة ' + (i + 1) + '"' + (i ? "" : ' class="on"') + "></button>"; }).join("") + "</div></div>" +
        chips() + trust() +
        (deals.length ? '<section class="blk">' + head("أقوى العروض", "#/deals", "وفّر أكثر على منتجات مختارة") + '<div class="rail">' + deals.map(card).join("") + "</div></section>" : "") +
        rail("اختيارنا في الإلكترونيات", "elec") +
        rail("كل ما يخص المطبخ", "kitchen") +
        '<div class="wide">' + ban("wide") + "</div>" +
        rail("الأجهزة المنزلية", "home") + rail("أجهزة العناية بالشعر", "hair") +
        '<div class="duo">' + ban("car") + ban("care") + "</div>" +
        rail("أحدث حقائب اللابتوب", "bags") + rail("مستلزمات السيارة", "car") +
        rail("الرياضة واللياقة", "sport") + rail("إضاءات مختارة لكم", "lighting") + rail("أفضل أجهزة الليزر", "laser") + rail("العناية والتدليك", "care");
    },
    cats: function () {
      return '<h1 class="ph1">تسوّق حسب القسم</h1><p class="sub">' + C.length + ' أقسام مرتبة لتصل لما تريد بسرعة</p><div class="tiles">' + C.map(function (c) {
        return '<a class="tile" href="#/c/' + c.id + '"><i>' + ico(c.id) + "</i><span><b>" + esc(c.name) + "</b><small>" + byCat(c.id).length + " منتج</small></span></a>";
      }).join("") + '</div><div class="blk"><a class="tile" href="#/brands"><i class="mono">B</i><span><b>تسوّق حسب الماركة</b><small>' + brands().length + " ماركة</small></span></a></div>";
    },
    brands: function () {
      return '<h1 class="ph1">الماركات</h1><p class="sub">تسوّق من الشركات التي تثق بها</p><label class="search inline">' + u("search") + '<input id="bq" type="search" placeholder="ابحث عن ماركة" aria-label="ابحث عن ماركة"></label><div class="tiles" id="bgrid">' + brandTiles("") + "</div>";
    },
    c: function (id) { return listPage(cat(id).name, byCat(id), id); },
    b: function (n) { n = decodeURIComponent(n || ""); return listPage(n, P.filter(function (p) { return p.brand === n; })); },
    deals: function () { sort = sort === "new" ? "off" : sort; return listPage("العروض", P.filter(function (p) { return p.old; })); },
    s: function () { return '<div id="sres">' + resHtml() + "</div>"; },
    p: function (id) {
      var p = find(id);
      if (!p) return empty("search", "المنتج غير موجود", "ربما تم بيعه أو إزالته.", '<a class="btn" href="#/">العودة للرئيسية</a>');
      var off = offOf(p), c = cat(p.cat), sim = byCat(p.cat).filter(function (x) { return x.id !== p.id; }).slice(0, 10);
      var msg = "مرحباً، أرغب بطلب: " + p.name + " — " + money(p.price);
      return '<nav class="crumbs" aria-label="المسار"><a href="#/">الرئيسية</a>' + u("chev") + '<a href="#/c/' + c.id + '">' + esc(c.name) + "</a></nav>" +
        '<div class="pd">' + pic(p, "pd-pic").replace("</div>", (off ? '<span class="off">-' + off + "%</span>" : "") + "</div>") +
        '<div class="pd-info">' + (p.brand ? '<a class="pd-brand" href="#/b/' + encodeURIComponent(p.brand) + '">' + esc(p.brand) + "</a>" : "") +
        "<h1>" + esc(p.name) + '</h1><div class="price"><b>' + money(p.price) + "</b>" + (off ? "<s>" + money(p.old) + '</s><span class="save">وفّر ' + money(p.old - p.price) + "</span>" : "") + "</div>" +
        '<div class="stock">متوفر وجاهز للشحن</div>' +
        '<div class="buy"><div class="step" aria-label="الكمية"><button type="button" data-pq="1" aria-label="زيادة">+</button><span id="pq">1</span><button type="button" data-pq="-1" aria-label="إنقاص">−</button></div>' +
        '<button class="btn gold" type="button" id="padd" data-pid="' + p.id + '">' + u("cart") + " أضف إلى السلة</button></div>" +
        '<a class="btn wa block" href="' + wa(msg) + '" target="_blank" rel="noopener">' + u("wa") + " اطلب مباشرة عبر واتساب</a>" +
        '<div class="perks"><div>' + u("truck") + "<span><b>توصيل لكل محافظات العراق</b><small>خلال 1 إلى 3 أيام عمل</small></span></div>" +
        "<div>" + u("cash") + "<span><b>الدفع عند الاستلام</b><small>افحص طلبك ثم ادفع</small></span></div>" +
        "<div>" + u("gift") + "<span><b>شحن مجاني</b><small>للطلبات فوق " + money(S.freeShippingFrom) + "</small></span></div></div></div></div>" +
        (sim.length ? '<section class="blk">' + head("منتجات مشابهة", "#/c/" + c.id) + '<div class="rail">' + sim.map(card).join("") + "</div></section>" : "") +
        '<div class="sticky-buy" id="sbuy"><div><small>' + esc(p.name) + "</small><b>" + money(p.price) + '</b></div><button class="btn gold" type="button" data-add="' + p.id + '">' + u("cart") + " أضف للسلة</button></div>";
    },
    cart: function () {
      var ids = Object.keys(cart).filter(find), sum = cartSum(), left = S.freeShippingFrom - sum, pct = Math.min(100, Math.round(sum / S.freeShippingFrom * 100));
      if (!ids.length) return '<h1 class="ph1">السلة</h1>' + empty("cart", "سلتك فارغة", "أضف منتجات وستظهر هنا.", '<a class="btn gold" href="#/">ابدأ التسوق</a>');
      return '<h1 class="ph1">السلة <small style="font-size:14px;color:var(--muted);font-weight:500">(' + cartCount() + " قطعة)</small></h1>" +
        (left > 0 ? '<div class="ship">أضف <b>' + money(left) + "</b> لتحصل على شحن مجاني" + '<div class="meter"><i style="width:' + pct + '%"></i></div></div>'
          : '<div class="ship ok">🎉 طلبك مؤهل للشحن المجاني</div>') +
        '<div class="cart"><div class="lines">' + ids.map(function (i) {
          var p = find(i);
          return '<div class="line"><a href="#/p/' + p.id + '" aria-hidden="true" tabindex="-1">' + pic(p) + '</a><div><h3 class="nm"><a href="#/p/' + p.id + '">' + esc(p.name) + "</a></h3>" +
            '<div class="row"><div class="step sm"><button type="button" data-inc="' + i + '" aria-label="زيادة">+</button><span>' + cart[i] + '</span><button type="button" data-dec="' + i + '" aria-label="إنقاص">−</button></div>' +
            '<b class="tot">' + money(p.price * cart[i]) + '</b><button class="rm" type="button" data-rm="' + i + '" aria-label="حذف">' + u("trash") + "</button></div></div></div>";
        }).join("") + "</div>" +
        '<div class="panel"><h2>ملخص الطلب</h2><div class="sum"><span>المجموع الفرعي</span><span>' + money(sum) + '</span></div><div class="sum"><span>التوصيل</span>' + (left > 0 ? "<span>يُحدد حسب المحافظة</span>" : '<span class="free">مجاني</span>') + '</div><div class="sum total"><span>الإجمالي</span><span>' + money(sum) + "</span></div>" +
        '<h2 style="margin-top:18px">بيانات التوصيل</h2><div class="form" id="cform">' +
        '<div class="fld"><label for="cn">الاسم الكامل</label><input id="cn" autocomplete="name" required></div>' +
        '<div class="fld"><label for="cp">رقم الهاتف</label><input id="cp" type="tel" inputmode="tel" placeholder="07XX XXX XXXX" autocomplete="tel" dir="ltr" required></div>' +
        '<div class="fld"><label for="cg">المحافظة</label><select id="cg" required><option value="">اختر المحافظة</option>' + GOVS.map(function (g) { return "<option>" + g + "</option>"; }).join("") + "</select></div>" +
        '<div class="fld"><label for="ca">العنوان</label><input id="ca" placeholder="المنطقة، الشارع، أقرب نقطة دالة" autocomplete="street-address" required></div>' +
        '<div class="fld"><label for="cnote">ملاحظات (اختياري)</label><textarea id="cnote" rows="2" placeholder="وقت مناسب للتوصيل، لون مفضل…"></textarea></div>' +
        '<p class="err" id="cerr" role="alert"></p></div><div class="cod">' + u("cash") + "<span>الدفع نقداً عند الاستلام. لا حاجة لبطاقة.</span></div>" +
        '<button class="btn gold block" type="button" id="checkout">تأكيد الطلب · ' + money(sum) + '</button><p class="secure">سنتصل بك لتأكيد الطلب قبل الشحن</p></div></div>';
    },
    account: function () {
      function row(href, icon, t, extra, attr) { return '<a href="' + href + '"' + (attr || "") + '><span class="ic">' + u(icon) + '</span><span class="t">' + t + "</span>" + (extra || "") + '<svg class="chev" viewBox="0 0 24 24">' + U.chev + "</svg></a>"; }
      return '<div class="me"><i>' + u("user") + "</i><div><b>أهلاً بك في " + esc(S.name) + "</b><span>تسوّق بسهولة واطلب بنقرة واحدة</span></div></div>" +
        '<div class="menu">' + row("#/cart", "cart", "سلتي", cartCount() ? "<small>" + cartCount() + "</small>" : "") + row("#/deals", "tag", "العروض") + row("#/cats", "grid", "الأقسام") + row("#/brands", "star", "الماركات") + "</div>" +
        '<div class="menu">' + row(wa(), "wa", "تواصل عبر واتساب", "", ' target="_blank" rel="noopener"') + row("tel:" + esc(S.phoneDisplay), "phone", "اتصل بنا", "<small>" + esc(S.phoneDisplay) + "</small>") +
        (INAPP ? "" : '<button type="button" id="inst2"><span class="ic">' + u("dl") + '</span><span class="t">تثبيت التطبيق على الشاشة الرئيسية</span></button>') + "</div>" +
        '<div class="menu" style="padding:14px 16px;font-size:14px;color:var(--muted)">الدفع عند الاستلام، وشحن مجاني للطلبات فوق ' + money(S.freeShippingFrom) + ". المتجر مسجّل لدى غرفة التجارة برقم 39345.</div>";
    }
  };
  function brandTiles(f) {
    var l = brands().filter(function (b) { return !f || b.name.toLowerCase().indexOf(f.toLowerCase()) > -1; });
    return l.length ? l.map(function (b) { return '<a class="tile" href="#/b/' + encodeURIComponent(b.name) + '"><i class="mono">' + esc(b.name.charAt(0).toUpperCase()) + "</i><span><b>" + esc(b.name) + "</b><small>" + b.n + " منتج</small></span></a>"; }).join("")
      : '<p class="sub">لا توجد ماركة بهذا الاسم.</p>';
  }
  function resHtml() {
    var t = q.trim().toLowerCase();
    if (!t) return '<h1 class="ph1">البحث</h1><p class="sub">اكتب اسم منتج أو ماركة في خانة البحث.</p>' + chips();
    var l = P.filter(function (p) { return (p.name + " " + (p.brand || "") + " " + cat(p.cat).name).toLowerCase().indexOf(t) > -1; });
    return '<div class="bar"><h1>نتائج «' + esc(q.trim()) + "»<small>" + l.length + " منتج</small></h1></div>" +
      (l.length ? '<div class="grid g5">' + l.map(card).join("") + "</div>" : empty("search", "لا توجد نتائج", "جرّب كلمة أقصر أو اسم الماركة.", '<a class="btn" href="#/cats">تصفح الأقسام</a>'));
  }

  /* الحالة العامة */
  function badge(pop) {
    var n = cartCount();
    ["badge", "badge2"].forEach(function (id) { var b = $(id); b.textContent = n; b.hidden = !n; if (pop) { b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); } });
  }
  function toast(msg) {
    var t = $("toast");
    t.innerHTML = u("check") + "<span>" + msg + '</span><a href="#/cart">عرض السلة</a>';
    t.classList.add("show"); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  function catnav(on) {
    $("catnav").innerHTML = '<a class="hot" href="#/deals">العروض</a>' + C.map(function (c) { return '<a href="#/c/' + c.id + '"' + (on === c.id ? ' class="on"' : "") + ">" + esc(c.name) + "</a>"; }).join("");
  }
  function hero() {
    clearInterval(heroTimer);
    var s = $("slides"), d = $("dots"); if (!s || !d) return;
    var dots = d.querySelectorAll("button"), idx = 0;
    function go(i) { idx = i; s.scrollTo({ left: -i * s.clientWidth * (document.dir === "rtl" ? 1 : -1), behavior: "smooth" }); }
    s.addEventListener("scroll", function () {
      idx = Math.round(Math.abs(s.scrollLeft) / s.clientWidth);
      Array.prototype.forEach.call(dots, function (b, i) { b.classList.toggle("on", i === idx); });
    }, { passive: true });
    Array.prototype.forEach.call(dots, function (b, i) { b.addEventListener("click", function () { clearInterval(heroTimer); go(i); }); });
    s.addEventListener("pointerdown", function () { clearInterval(heroTimer); });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && dots.length > 1)
      heroTimer = setInterval(function () { go((idx + 1) % dots.length); }, 5000);
  }
  function sticky() {
    var sb = $("sbuy"), btn = $("padd"); if (!sb || !btn || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (e) { sb.classList.toggle("show", !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }).observe(btn);
  }
  function route() {
    var h = (location.hash || "#/").slice(2).split("/"), name = h[0] || "home";
    if (!pages[name]) name = "home";
    if (name !== "s" && q) { q = ""; $("q").value = ""; $("qclr").hidden = true; }
    if (name !== "c" && name !== "b" && name !== "deals") sort = "new";
    view.innerHTML = pages[name](h[1]);
    var tab = { c: "cats", b: "cats", brands: "cats", s: "home", p: "home" }[name] || name;
    Array.prototype.forEach.call(document.querySelectorAll(".tabs a"), function (a) { var on = a.dataset.t === tab; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    catnav(name === "c" ? h[1] : name === "p" && find(h[1]) ? find(h[1]).cat : null);
    var s = $("sort"); if (s) s.value = sort;
    var p = name === "p" && find(h[1]);
    document.title = (p ? p.name : name === "c" ? cat(h[1]).name : name === "cart" ? "السلة" : "أجهزة كهربائية ومنزلية وإلكترونيات") + " | " + S.name;
    if (name !== "s") window.scrollTo(0, 0);
    $("toast").classList.remove("show"); badge(); hero(); sticky();
  }
  function rerenderKeepScroll() { var y = window.scrollY; route(); window.scrollTo(0, y); }

  /* الطلب */
  function sendOrder(btn) {
    var name = $("cn").value.trim(), phone = $("cp").value.trim(), gov = $("cg").value, addr = $("ca").value.trim(), note = $("cnote").value.trim();
    var bad = []; if (!name) bad.push("cn"); if (phone.replace(/\D/g, "").length < 10) bad.push("cp"); if (!gov) bad.push("cg"); if (!addr) bad.push("ca");
    ["cn", "cp", "cg", "ca"].forEach(function (id) { $(id).parentNode.classList.toggle("bad", bad.indexOf(id) > -1); });
    if (bad.length) { $("cerr").textContent = bad.indexOf("cp") > -1 && bad.length === 1 ? "تأكد من رقم الهاتف (11 رقماً)." : "أكمل الحقول المطلوبة."; $(bad[0]).focus(); return; }
    var full = gov + " - " + addr, sum = cartSum(), items = [], lines = [];
    Object.keys(cart).filter(find).forEach(function (i) { var p = find(i); items.push({ id: p.id, qty: cart[i] }); lines.push("• " + p.name + " × " + cart[i] + " = " + money(p.price * cart[i])); });
    btn.disabled = true; btn.textContent = "جارٍ الإرسال…"; $("cerr").textContent = "";
    function done(id) {
      var msg = "طلب جديد" + (id ? " رقم #" + id : "") + " من " + S.name + "\n" + lines.join("\n") + "\nالمجموع: " + money(sum) + "\nالاسم: " + name + "\nالهاتف: " + phone + "\nالعنوان: " + full + (note ? "\nملاحظات: " + note : "");
      cart = {}; save(); badge(); window.scrollTo(0, 0);
      view.innerHTML = '<div class="done-box"><span class="ok">' + u("check") + "</span><h1>" + (id ? "تم استلام طلبك" : "خطوة أخيرة") + "</h1>" +
        (id ? '<p>رقم طلبك</p><span class="num">#' + id + "</span><p>سنتصل بك قريباً لتأكيد الطلب والتوصيل.</p>" : "<p>أرسل طلبك إلينا عبر واتساب لإتمامه.</p>") +
        '<a class="btn wa block" href="' + wa(msg) + '" target="_blank" rel="noopener">' + u("wa") + (id ? " إرسال نسخة عبر واتساب" : " إرسال الطلب عبر واتساب") + '</a><a class="btn ghost block" href="#/">متابعة التسوق</a></div>';
    }
    fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name, phone: phone, address: full, note: note, items: items }) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }, function () { return { s: r.status, j: {} }; }); })
      .catch(function () { return { s: 0, j: {} }; })
      .then(function (r) {
        if (r.s === 200) done(r.j.id);
        else if (r.s === 400) { btn.disabled = false; btn.textContent = "تأكيد الطلب · " + money(sum); $("cerr").textContent = r.j.error || "تعذر إرسال الطلب."; }
        else done(null);
      });
  }
  function change(id, d) { cart[id] = (cart[id] || 0) + d; if (cart[id] <= 0) delete cart[id]; save(); badge(d > 0); }
  function install() {
    if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; }); }
    else toastPlain(/iphone|ipad/i.test(navigator.userAgent) ? "من Safari: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»" : "من قائمة المتصفح اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»");
  }
  function toastPlain(msg) { var t = $("toast"); t.innerHTML = u("dl") + "<span>" + msg + "</span>"; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 5000); }

  /* الأحداث */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-add],[data-inc],[data-dec],[data-rm],[data-pq],#padd,#checkout,#inst2");
    if (!el) return;
    if (el.dataset.add) {
      change(el.dataset.add, 1); toast("أُضيف إلى السلة");
      if (el.classList.contains("add")) { el.classList.add("done"); el.innerHTML = u("check"); setTimeout(function () { el.classList.remove("done"); el.innerHTML = u("plus"); }, 1400); }
    }
    else if (el.id === "padd") { var n = +$("pq").textContent; change(el.dataset.pid, n); toast("أُضيف " + n + " إلى السلة"); }
    else if (el.dataset.pq) { var v = Math.min(50, Math.max(1, +$("pq").textContent + +el.dataset.pq)); $("pq").textContent = v; }
    else if (el.dataset.inc) { change(el.dataset.inc, 1); rerenderKeepScroll(); }
    else if (el.dataset.dec) { change(el.dataset.dec, -1); rerenderKeepScroll(); }
    else if (el.dataset.rm) { change(el.dataset.rm, -cart[el.dataset.rm]); rerenderKeepScroll(); }
    else if (el.id === "inst2") install();
    else if (el.id === "checkout") sendOrder(el);
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "q") {
      q = e.target.value; $("qclr").hidden = !q;
      if (location.hash.indexOf("#/s") !== 0) location.hash = "#/s"; else $("sres").innerHTML = resHtml();
    }
    if (e.target.id === "bq") $("bgrid").innerHTML = brandTiles(e.target.value);
    if (e.target.closest && e.target.closest(".fld.bad")) e.target.closest(".fld").classList.remove("bad");
  });
  document.addEventListener("change", function (e) { if (e.target.id === "sort") { sort = e.target.value; rerenderKeepScroll(); } });
  $("qclr").addEventListener("click", function () { q = ""; $("q").value = ""; $("qclr").hidden = true; $("q").focus(); if ($("sres")) $("sres").innerHTML = resHtml(); });
  $("menu").addEventListener("click", function () { location.hash = "#/cats"; });
  $("install").addEventListener("click", install);
  $("getappClose").addEventListener("click", function () { $("getapp").hidden = true; try { localStorage.setItem("getapp", "0"); } catch (e) {} });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  var standalone = INAPP || window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  var dismissed = false; try { dismissed = localStorage.getItem("getapp") === "0"; } catch (e) {}
  if (!standalone && !dismissed && window.innerWidth < 960) $("getapp").hidden = false;
  $("promoFree").textContent = "🎁 شحن مجاني فوق " + money(S.freeShippingFrom);
  $("foot").innerHTML = footer();
  window.addEventListener("hashchange", route);
  route();
  fetch("/api/store").then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (d) {
    if (!d || !d.products) return;
    P = d.products; C = d.categories; Object.keys(d.store || {}).forEach(function (k) { S[k] = d.store[k]; });
    $("promoFree").textContent = "🎁 شحن مجاني فوق " + money(S.freeShippingFrom); $("foot").innerHTML = footer();
    if (location.hash.indexOf("#/s") === 0) $("sres").innerHTML = resHtml(); else rerenderKeepScroll();
  }).catch(function () {});
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
