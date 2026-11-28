(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var lang = localStorage.getItem("mf_cafe_lang") || "ar";
  var cart; try { cart = JSON.parse(localStorage.getItem("mf_cafe_cart")) || {}; } catch (e) { cart = {}; }
  var cat = "all";

  var ITEMS = [
    { id: "esp", c: "hot", i: "☕", p: 45, ar: ["إسبريسو", "شوت مركّز من التحميص الداكن."], en: ["Espresso", "A concentrated shot from the dark roast."] },
    { id: "cap", c: "hot", i: "🥛", p: 65, ar: ["كابتشينو", "إسبريسو ولبن مبخّر ورغوة كثيفة."], en: ["Cappuccino", "Espresso, steamed milk and thick foam."] },
    { id: "lat", c: "hot", i: "🍵", p: 70, ar: ["لاتيه", "ناعم وكريمي بلبن كامل."], en: ["Latte", "Smooth and creamy with whole milk."] },
    { id: "tur", c: "hot", i: "🫖", p: 40, ar: ["قهوة تركي", "على الرمل، سادة أو مظبوط."], en: ["Turkish coffee", "Sand-brewed, plain or medium sweet."] },
    { id: "icl", c: "cold", i: "🧊", p: 75, ar: ["آيس لاتيه", "إسبريسو على تلج ولبن بارد."], en: ["Iced latte", "Espresso over ice with cold milk."] },
    { id: "cb", c: "cold", i: "🥶", p: 80, ar: ["كولد برو", "منقوع 18 ساعة، حلو وخفيف."], en: ["Cold brew", "Steeped 18 hours, sweet and light."] },
    { id: "cro", c: "bite", i: "🥐", p: 55, ar: ["كرواسون زبدة", "بيتخبز كل صبح."], en: ["Butter croissant", "Baked every morning."] },
    { id: "brw", c: "bite", i: "🍫", p: 60, ar: ["براوني", "شوكولاتة داكنة وجوز."], en: ["Brownie", "Dark chocolate and walnuts."] },
    { id: "hb", c: "beans", i: "🫘", p: 180, ar: ["بن هاوس بليند 250 جم", "ناعم وبنّي بطعم مكسرات."], en: ["House blend beans 250 g", "Smooth with a nutty note."] },
    { id: "dr", c: "beans", i: "🫘", p: 190, ar: ["بن داكن 250 جم", "قوي ومدخّن."], en: ["Dark roast beans 250 g", "Bold and smoky."] },
    { id: "lr", c: "beans", i: "🫘", p: 210, ar: ["بن فاتح 250 جم", "فاكهي وحامضي خفيف."], en: ["Light roast beans 250 g", "Fruity with gentle acidity."] }
  ];
  var CATS = { all: ["الكل", "All"], hot: ["مشروبات سخنة", "Hot drinks"], cold: ["مشروبات باردة", "Cold drinks"], bite: ["مخبوزات", "Bites"], beans: ["بن محمّص", "Beans"] };
  var AREAS = [["maadi", "المعادي", "Maadi", 30], ["nasr", "مدينة نصر", "Nasr City", 35], ["zam", "الزمالك", "Zamalek", 30], ["dok", "الدقي", "Dokki", 40], ["giza", "الجيزة", "Giza", 45]];
  var HOURS = [[6, "الأحد", "Sunday", 8, 23], [0, "الاثنين", "Monday", 8, 23], [1, "الثلاثاء", "Tuesday", 8, 23], [2, "الأربعاء", "Wednesday", 8, 23], [3, "الخميس", "Thursday", 8, 24], [4, "الجمعة", "Friday", 10, 24], [5, "السبت", "Saturday", 10, 24]];
  // HOURS day field: 0=Mon ... 6=Sun (matches (getDay()+6)%7)

  var T = {
    ar: { sampleBar: "نموذج تجريبي من مارفالك · الكافيه والأسعار والطلبات متخيلة", home: "الرئيسية ↗", brand: "ركن القهوة", nMenu: "القايمة", nStory: "حكايتنا", nVisit: "زورنا", cart: "السلة",
      h1: "قهوة محمصة على مهلها، على باب بيتك", lede: "تحميص يومي صغير الكمية، ومشروبات متظبطة على إيد باريستا. اطلب من القايمة وهتوصلك ساخنة في القاهرة والجيزة.", cta1: "شوف القايمة", cta2: "مواعيدنا",
      f1: "دقيقة توصيل متوسط", f2: "أنواع تحميص", f3: "أيام في الأسبوع", menuT: "القايمة", storyT: "حكايتنا",
      storyP: "بدأنا من فكرة بسيطة: فنجان قهوة يتعمل صح. بنختار الحبوب، وبنحمّصها على دفعات صغيرة كل يوم، وبنحضّر المشروب وقت الطلب. (الحكاية دي جزء من النموذج التجريبي.)",
      v1t: "دفعات صغيرة", v1: "تحميص يومي بدل التخزين.", v2t: "طازة", v2: "الحبوب بتتحمص قبل التوصيل بيومين بالكتير.", v3t: "بسعر واضح", v3: "الأسعار والتوصيل قدامك قبل التأكيد.",
      visitT: "زورنا أو اطلب", hoursT: "المواعيد", areaT: "مناطق التوصيل", areaP: "القاهرة والجيزة. رسوم التوصيل بتتحدد حسب المنطقة وبتظهر في السلة. فرع الاستلام: شارع تجريبي، القاهرة (عنوان متخيل).",
      foot: "نموذج تجريبي من مارفالك. «ركن القهوة» كافيه متخيل. الأسعار والمنتجات والطلبات مختلقة ولا يُرسل أي شيء لأي مكان.",
      phName: "الاسم", phPhone: "تليفون 01XXXXXXXXX", place: "تأكيد الطلب (دفع عند الاستلام)", close: "تمام",
      add: "أضف", egp: "ج.م", open: "مفتوح دلوقتي · لحد ", closed: "مقفول دلوقتي · بنفتح ", empty: "السلة فاضية. ضيف حاجة من القايمة.",
      sub: "المجموع", ship: "التوصيل", total: "الإجمالي", eName: "اكتب اسمك.", ePhone: "رقم التليفون لازم يكون مصري (01XXXXXXXXX).", eEmpty: "السلة فاضية.", eMin: "أقل قيمة للطلب 100 ج.م.",
      okT: "اتسجل طلبك", okP: function (n, m) { return "رقم الطلب " + n + ". هيوصلك خلال حوالي " + m + " دقيقة. (طلب تجريبي، محفوظ في متصفحك بس.)"; } },
    en: { sampleBar: "A Marfalk sample · the cafe, prices and orders are invented", home: "Home ↗", brand: "Qahwa Corner", nMenu: "Menu", nStory: "Our story", nVisit: "Visit", cart: "Cart",
      h1: "Slow-roasted coffee, at your door", lede: "Small-batch daily roasting and drinks made by a barista. Order from the menu and it arrives hot across Cairo and Giza.", cta1: "See the menu", cta2: "Opening hours",
      f1: "min average delivery", f2: "roast levels", f3: "days a week", menuT: "Menu", storyT: "Our story",
      storyP: "We started with a simple idea: a cup of coffee done right. We pick the beans, roast in small batches every day, and make each drink when you order. (This story is part of the demo.)",
      v1t: "Small batches", v1: "Roasted daily instead of stockpiled.", v2t: "Fresh", v2: "Beans are roasted at most two days before delivery.", v3t: "Clear pricing", v3: "Prices and delivery are shown before you confirm.",
      visitT: "Visit or order", hoursT: "Opening hours", areaT: "Delivery areas", areaP: "Cairo and Giza. Delivery fee depends on the area and shows in the cart. Pickup branch: a demo street, Cairo (invented address).",
      foot: "A demo project by Marfalk. \"Qahwa Corner\" is an invented cafe. Prices, products and orders are made up and nothing is sent anywhere.",
      phName: "Name", phPhone: "Phone 01XXXXXXXXX", place: "Place order (cash on delivery)", close: "OK",
      add: "Add", egp: "EGP", open: "Open now · until ", closed: "Closed now · opens ", empty: "Your cart is empty. Add something from the menu.",
      sub: "Subtotal", ship: "Delivery", total: "Total", eName: "Enter your name.", ePhone: "Phone must be an Egyptian number (01XXXXXXXXX).", eEmpty: "Your cart is empty.", eMin: "Minimum order is 100 EGP.",
      okT: "Order placed", okP: function (n, m) { return "Order " + n + ". Arriving in about " + m + " minutes. (Demo order, stored in your browser only.)"; } }
  };
  function t(k) { return T[lang][k]; }
  var L = function (a) { return lang === "ar" ? a[0] : a[1]; };
  var pad = function (n) { return ("0" + n).slice(-2); };

  function cairoNow() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(o.weekday);
    return { day: wd, h: (parseInt(o.hour, 10) % 24) + parseInt(o.minute, 10) / 60 };
  }
  function fmt(h) { return h === 24 ? "24:00" : pad(h) + ":00"; }
  function renderHours() {
    var n = cairoNow(), ul = $("#hours"); ul.innerHTML = "";
    HOURS.slice().sort(function (a, b) { return ((a[0] + 6) % 7) - ((b[0] + 6) % 7); }).forEach(function (r) {
      var li = document.createElement("li"); if (r[0] === n.day) li.className = "today";
      li.innerHTML = "<span></span><span></span>"; li.children[0].textContent = L([r[1], r[2]]); li.children[1].textContent = fmt(r[3]) + " – " + fmt(r[4]); ul.appendChild(li);
    });
    var today = HOURS.filter(function (r) { return r[0] === n.day; })[0], pill = $("#openPill");
    var isOpen = n.h >= today[3] && n.h < today[4];
    pill.className = "pill" + (isOpen ? " open" : "");
    pill.textContent = isOpen ? t("open") + fmt(today[4]) : t("closed") + (n.h < today[3] ? fmt(today[3]) : fmt(HOURS.filter(function (r) { return r[0] === (n.day + 1) % 7; })[0][3]));
  }
  function renderTabs() {
    var tb = $("#tabs"); tb.innerHTML = "";
    Object.keys(CATS).forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = L(CATS[k]); if (k === cat) b.className = "on";
      b.addEventListener("click", function () { cat = k; renderTabs(); renderItems(); }); tb.appendChild(b);
    });
  }
  function renderItems() {
    var g = $("#items"); g.innerHTML = "";
    ITEMS.filter(function (x) { return cat === "all" || x.c === cat; }).forEach(function (x) {
      var d = document.createElement("div"); d.className = "item";
      var nm = L(lang === "ar" ? [x.ar[0], x.en[0]] : [x.ar[0], x.en[0]]), ds = lang === "ar" ? x.ar[1] : x.en[1];
      d.innerHTML = '<div class="ico"></div><h3></h3><p></p><div class="row"><span class="price"></span><button type="button"></button></div>';
      d.querySelector(".ico").textContent = x.i; d.querySelector("h3").textContent = nm; d.querySelector("p").textContent = ds;
      d.querySelector(".price").textContent = x.p + " " + t("egp"); var b = d.querySelector("button"); b.textContent = "+ " + t("add");
      b.addEventListener("click", function () { cart[x.id] = (cart[x.id] || 0) + 1; saveCart(); renderCart(); bump(); });
      g.appendChild(d);
    });
  }
  function bump() { var c = $("#cartCount"); c.style.transform = "scale(1.4)"; setTimeout(function () { c.style.transform = ""; }, 180); }
  function saveCart() { try { localStorage.setItem("mf_cafe_cart", JSON.stringify(cart)); } catch (e) {} }
  function byId(id) { return ITEMS.filter(function (x) { return x.id === id; })[0]; }
  function area() { var v = $("#oArea").value; return AREAS.filter(function (a) { return a[0] === v; })[0] || AREAS[0]; }
  function totals() {
    var s = 0; Object.keys(cart).forEach(function (k) { var it = byId(k); if (it) s += it.p * cart[k]; });
    return { sub: s, ship: s ? area()[3] : 0 };
  }
  function renderCart() {
    var body = $("#cartBody"); body.innerHTML = ""; var n = 0;
    var ids = Object.keys(cart).filter(function (k) { return cart[k] > 0 && byId(k); });
    ids.forEach(function (k) {
      var it = byId(k); n += cart[k];
      var r = document.createElement("div"); r.className = "ci";
      r.innerHTML = '<div class="n"><span></span><small></small></div><div class="qty"><button type="button">−</button><b></b><button type="button">+</button></div>';
      r.querySelector("span").textContent = lang === "ar" ? it.ar[0] : it.en[0];
      r.querySelector("small").textContent = it.p + " " + t("egp");
      r.querySelector("b").textContent = cart[k];
      var bs = r.querySelectorAll("button");
      bs[0].addEventListener("click", function () { cart[k]--; if (cart[k] <= 0) delete cart[k]; saveCart(); renderCart(); });
      bs[1].addEventListener("click", function () { cart[k]++; saveCart(); renderCart(); });
      body.appendChild(r);
    });
    if (!ids.length) { var e = document.createElement("p"); e.className = "empty"; e.textContent = t("empty"); body.appendChild(e); }
    $("#cartCount").textContent = n;
    var tt = totals();
    $("#sum").innerHTML = "<div><span>" + t("sub") + "</span><span>" + tt.sub + " " + t("egp") + "</span></div><div><span>" + t("ship") + "</span><span>" + tt.ship + " " + t("egp") + "</span></div><div class='t'><span>" + t("total") + "</span><span>" + (tt.sub + tt.ship) + " " + t("egp") + "</span></div>";
  }
  function renderAreas() {
    var s = $("#oArea"), cur = s.value; s.innerHTML = "";
    AREAS.forEach(function (a) { var o = document.createElement("option"); o.value = a[0]; o.textContent = (lang === "ar" ? a[1] : a[2]) + " (+" + a[3] + ")"; s.appendChild(o); });
    if (cur) s.value = cur;
  }
  function openCart(on) { $("#drawer").classList.toggle("on", on); $("#scrim").classList.toggle("on", on); $("#drawer").setAttribute("aria-hidden", on ? "false" : "true"); }

  $("#cartBtn").addEventListener("click", function () { openCart(true); });
  $("#closeCart").addEventListener("click", function () { openCart(false); });
  $("#scrim").addEventListener("click", function () { openCart(false); });
  $("#oArea").addEventListener("change", renderCart);
  $("#mClose").addEventListener("click", function () { $("#modal").hidden = true; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { openCart(false); $("#modal").hidden = true; } });
  $("#orderForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var err = $("#oErr"), tt = totals(), name = $("#oName").value.trim();
    var ph = $("#oPhone").value.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[\s-]/g, "");
    if (!tt.sub) return (err.textContent = t("eEmpty"));
    if (tt.sub < 100) return (err.textContent = t("eMin"));
    if (name.length < 2) return (err.textContent = t("eName"));
    if (!/^(\+?20)?0?1[0125]\d{8}$/.test(ph)) return (err.textContent = t("ePhone"));
    err.textContent = "";
    var orders; try { orders = JSON.parse(localStorage.getItem("mf_cafe_orders")) || []; } catch (x) { orders = []; }
    var id = "Q-" + (2000 + orders.length + 1), mins = 35 + (tt.sub % 15);
    orders.push({ id: id, name: name, total: tt.sub + tt.ship, area: area()[0], at: new Date().toISOString() });
    try { localStorage.setItem("mf_cafe_orders", JSON.stringify(orders)); } catch (x) {}
    cart = {}; saveCart(); renderCart(); openCart(false);
    $("#mTitle").textContent = t("okT"); $("#mText").textContent = t("okP")(id, mins); $("#modal").hidden = false;
  });
  $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("mf_cafe_lang", lang); apply(); });

  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(function (el) { var v = t(el.getAttribute("data-i18n")); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    document.title = lang === "ar" ? "ركن القهوة | نموذج من مارفالك" : "Qahwa Corner | A Marfalk sample";
    renderTabs(); renderItems(); renderAreas(); renderCart(); renderHours();
  }
  $("#year").textContent = new Date().getFullYear();
  apply();
  setInterval(renderHours, 60000);
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.05 });
    $$(".sec,.hero-txt,.cup").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }
})();
