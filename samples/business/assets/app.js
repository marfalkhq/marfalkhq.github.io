(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var page = document.body.getAttribute("data-page");
  var lang = localStorage.getItem("mf_biz_lang") || "ar";
  var rfq; try { rfq = JSON.parse(localStorage.getItem("mf_biz_rfq")) || {}; } catch (e) { rfq = {}; }
  var ICON = { box: "📦", bag: "🛍️", wrap: "🧻", food: "🥡" };
  var T = {
    ar: { appTag: "موقع شركة (نموذج)", brand: "دلتا للتغليف", nHome: "الرئيسية", nCat: "الكتالوج", nRfq: "طلب عرض سعر", nAbout: "عن الشركة", demoBadge: "نموذج تجريبي", byMarfalk: "من مارفالك ↗",
      hTitle: "تغليف مظبوط لشغلك، بسعر واضح وتسليم في ميعاده", hLede: "كراتين وأكياس وأغلفة لأصحاب المتاجر والمصانع الصغيرة. اختار من الكتالوج، ضيف للطلب، وابعت طلب عرض سعر في دقيقة.", hCta1: "شوف الكتالوج", hCta2: "اطلب عرض سعر",
      s1: "صنف في الكتالوج", s2: "رد على طلب السعر", s3: "أقل كمية للطلب", s4: "فئات منتجات", featT: "منتجات مميزة", howT: "إزاي بنشتغل",
      how1: "تختار المنتجات والكميات من الكتالوج.", how2: "تبعت طلب عرض السعر ببياناتك.", how3: "نرد بعرض مفصّل خلال 48 ساعة عمل.", how4: "تأكد، ونصنّع ونسلّم في الميعاد المتفق عليه.",
      cTitle: "الكتالوج", cLede: "ابحث وفلتر، وضيف للطلب. الأسعار للقطعة عند أقل كمية.", search: "ابحث باسم المنتج أو المقاس",
      rTitle: "طلب عرض سعر", rLede: "راجع القايمة، اكتب بياناتك، وابعت. هتشوف تقدير مبدئي، والعرض النهائي بيجي بعد المراجعة.", rItems: "المنتجات المطلوبة", rForm: "بياناتك",
      fCo: "اسم الشركة", fName: "اسمك", fPhone: "تليفون", fEmail: "إيميل", fDate: "تاريخ التسليم المطلوب", fNote: "ملاحظات (طباعة، مقاسات خاصة)", fSend: "ابعت الطلب",
      aTitle: "عن الشركة", aLede: "دلتا للتغليف شركة متخيلة اتعملت عشان النموذج ده. الكلام هنا مثال على صفحة تعريف، مش بيانات حقيقية.", aVal: "قيمنا",
      a1t: "وضوح", a1: "سعر مكتوب وميعاد متفق عليه.", a2t: "جودة", a2: "عينة قبل الإنتاج الكبير.", a3t: "سرعة", a3: "رد خلال 48 ساعة عمل.", aFaq: "أسئلة شائعة", aContact: "تواصل",
      aContactP: "عنوان ورقم وإيميل تجريبية: القاهرة، 0100 000 0000، hello@delta-pack.example (كلها متخيلة).",
      footNote: "نموذج تجريبي من مارفالك. «دلتا للتغليف» شركة متخيلة، والمنتجات والأسعار والطلبات مختلقة، ولا يُرسل أي شيء لأي مكان.",
      all: "كل الفئات", sPop: "ترتيب: مميز", sLow: "السعر: الأقل", sHigh: "السعر: الأعلى", results: " منتج", none: "مفيش نتائج.", add: "أضف للطلب", added: "اتضاف ✓", egp: "ج.م", unit: "للقطعة", min: "أقل كمية ", details: "تفاصيل",
      empty: "قايمة الطلب فاضية. ", goCat: "روح للكتالوج", qty: "الكمية", est: "التقدير المبدئي: ", note: "تقدير فقط، والعرض النهائي بعد المراجعة.", remove: "حذف",
      eItems: "ضيف منتج واحد على الأقل.", eCo: "اكتب اسم الشركة.", eName: "اكتب اسمك.", ePhone: "التليفون لازم يكون مصري (01XXXXXXXXX).", eEmail: "الإيميل مش مظبوط.", eQty: "الكميات لازم تكون على الأقل الحد الأدنى لكل منتج.",
      done: function (n) { return "اتسجل طلبك برقم " + n + ". هنرد خلال 48 ساعة عمل. (طلب تجريبي، محفوظ في متصفحك بس.)"; },
      faq: [["أقل كمية للطلب؟", "بتختلف حسب المنتج، من 10 لـ 1000 وحدة. الحد الأدنى مكتوب على كل منتج."], ["بتطبعوا لوجو؟", "أيوه على الكراتين والأكياس والشريط، بعد اعتماد التصميم والعينة."], ["مدة التسليم؟", "من 5 لـ 10 أيام عمل بعد تأكيد العرض."], ["طرق الدفع؟", "تحويل بنكي أو دفع عند الاستلام للطلبات الصغيرة. (متخيل)"]] },
    en: { appTag: "Company website (sample)", brand: "Delta Packaging", nHome: "Home", nCat: "Catalog", nRfq: "Request a quote", nAbout: "About", demoBadge: "Demo", byMarfalk: "By Marfalk ↗",
      hTitle: "Packaging that fits your business, with clear pricing and on-time delivery", hLede: "Boxes, bags and wraps for shops and small factories. Pick from the catalog, add to your request, and send a quote request in a minute.", hCta1: "Browse the catalog", hCta2: "Request a quote",
      s1: "catalog items", s2: "reply to quote requests", s3: "minimum order", s4: "product categories", featT: "Featured products", howT: "How it works",
      how1: "Pick products and quantities from the catalog.", how2: "Send a quote request with your details.", how3: "We reply with a detailed offer within 48 working hours.", how4: "You confirm, we produce and deliver on the agreed date.",
      cTitle: "Catalog", cLede: "Search and filter, then add to your request. Prices are per unit at the minimum quantity.", search: "Search by product name or size",
      rTitle: "Request a quote", rLede: "Review the list, enter your details and send. You get a rough estimate; the final offer comes after review.", rItems: "Requested products", rForm: "Your details",
      fCo: "Company name", fName: "Your name", fPhone: "Phone", fEmail: "Email", fDate: "Requested delivery date", fNote: "Notes (printing, custom sizes)", fSend: "Send request",
      aTitle: "About", aLede: "Delta Packaging is an invented company made for this sample. The text here is an example of an about page, not real information.", aVal: "Our values",
      a1t: "Clarity", a1: "A written price and an agreed date.", a2t: "Quality", a2: "A sample before the big run.", a3t: "Speed", a3: "A reply within 48 working hours.", aFaq: "FAQ", aContact: "Contact",
      aContactP: "Demo address, phone and email: Cairo, 0100 000 0000, hello@delta-pack.example (all invented).",
      footNote: "A demo project by Marfalk. \"Delta Packaging\" is an invented company; products, prices and requests are made up and nothing is sent anywhere.",
      all: "All categories", sPop: "Sort: featured", sLow: "Price: low to high", sHigh: "Price: high to low", results: " products", none: "No results.", add: "Add to request", added: "Added ✓", egp: "EGP", unit: "per unit", min: "Min qty ", details: "Details",
      empty: "Your request list is empty. ", goCat: "Go to the catalog", qty: "Qty", est: "Rough estimate: ", note: "Estimate only; the final offer follows review.", remove: "Remove",
      eItems: "Add at least one product.", eCo: "Enter the company name.", eName: "Enter your name.", ePhone: "Phone must be an Egyptian number (01XXXXXXXXX).", eEmail: "The email looks wrong.", eQty: "Each quantity must be at least the product minimum.",
      done: function (n) { return "Your request is logged as " + n + ". We reply within 48 working hours. (Demo request, stored in your browser only.)"; },
      faq: [["What is the minimum order?", "It varies by product, from 10 to 1000 units. The minimum is shown on each product."], ["Do you print logos?", "Yes on boxes, bags and tape, after design and sample approval."], ["Lead time?", "5 to 10 working days after the offer is confirmed."], ["Payment?", "Bank transfer, or cash on delivery for small orders. (invented)"]] }
  };
  function t(k) { return T[lang][k]; }
  var nm = function (p) { return lang === "ar" ? p.ar : p.en; };
  var byId = function (id) { return window.PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  function saveR() { try { localStorage.setItem("mf_biz_rfq", JSON.stringify(rfq)); } catch (e) {} $("#rfqCount").textContent = Object.keys(rfq).length; }
  function addTo(id) { var p = byId(id); if (!rfq[id]) rfq[id] = p.min; saveR(); }

  function card(p) {
    var d = document.createElement("div"); d.className = "pc";
    d.innerHTML = '<div class="thumb"></div><h3></h3><small></small><div class="row"><span class="price"></span><button class="btn small ghost" type="button"></button></div>';
    d.querySelector(".thumb").textContent = ICON[p.c]; d.querySelector("h3").textContent = nm(p);
    d.querySelector("small").textContent = p.size + " · " + t("min") + p.min;
    d.querySelector(".price").textContent = p.p + " " + t("egp");
    var b = d.querySelector("button"); b.textContent = rfq[p.id] ? t("added") : t("add");
    b.addEventListener("click", function () { addTo(p.id); b.textContent = t("added"); });
    return d;
  }
  function renderHome() { var f = $("#featured"); f.innerHTML = ""; window.PRODUCTS.filter(function (p) { return p.f; }).slice(0, 6).forEach(function (p) { f.appendChild(card(p)); }); }
  function renderCatalog() {
    var fc = $("#fcat"), fs = $("#fsort"), cc = fc.value, cs = fs.value;
    fc.innerHTML = '<option value="">' + t("all") + "</option>"; Object.keys(window.CATS).forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = lang === "ar" ? window.CATS[k][0] : window.CATS[k][1]; fc.appendChild(o); });
    fs.innerHTML = '<option value="pop">' + t("sPop") + '</option><option value="low">' + t("sLow") + '</option><option value="high">' + t("sHigh") + "</option>";
    fc.value = cc; fs.value = cs || "pop"; listCatalog();
  }
  function listCatalog() {
    var q = $("#q").value.trim().toLowerCase(), c = $("#fcat").value, s = $("#fsort").value;
    var r = window.PRODUCTS.filter(function (p) { return (!c || p.c === c) && (!q || (p.ar + " " + p.en + " " + p.size).toLowerCase().indexOf(q) !== -1); });
    if (s === "low") r.sort(function (a, b) { return a.p - b.p; }); else if (s === "high") r.sort(function (a, b) { return b.p - a.p; }); else r.sort(function (a, b) { return (b.f ? 1 : 0) - (a.f ? 1 : 0); });
    var l = $("#list"); l.innerHTML = ""; r.forEach(function (p) { l.appendChild(card(p)); });
    $("#resCount").textContent = r.length ? r.length + t("results") : t("none");
  }
  function estimate() {
    var s = 0; Object.keys(rfq).forEach(function (id) { var p = byId(id); if (p) s += p.p * rfq[id]; });
    var disc = s > 20000 ? 0.08 : s > 8000 ? 0.05 : 0; return { s: s, d: disc, t: Math.round(s * (1 - disc)) };
  }
  function renderRfq() {
    var box = $("#rList"); box.innerHTML = ""; var ids = Object.keys(rfq).filter(byId);
    if (!ids.length) { box.innerHTML = "<p class='hint'>" + t("empty") + "<a href='catalog.html'>" + t("goCat") + "</a></p>"; }
    ids.forEach(function (id) {
      var p = byId(id), r = document.createElement("div"); r.className = "rrow";
      r.innerHTML = "<span></span><label><small></small> <input type='number'></label><b></b><button class='x' type='button'>✕</button>";
      r.children[0].textContent = nm(p) + " (" + p.size + ")";
      r.querySelector("small").textContent = t("qty");
      var inp = r.querySelector("input"); inp.value = rfq[id]; inp.min = p.min; inp.step = 1;
      var tot = r.querySelector("b"); tot.textContent = Math.round(p.p * rfq[id]) + " " + t("egp");
      inp.addEventListener("change", function () { var v = Math.max(1, parseInt(inp.value, 10) || p.min); rfq[id] = v; saveR(); tot.textContent = Math.round(p.p * v) + " " + t("egp"); renderSum(); });
      r.querySelector(".x").title = t("remove"); r.querySelector(".x").addEventListener("click", function () { delete rfq[id]; saveR(); renderRfq(); });
      box.appendChild(r);
    });
    renderSum();
  }
  function renderSum() { var e = estimate(), el = $("#rSum"); el.innerHTML = e.s ? t("est") + "<b>" + e.t + " " + t("egp") + "</b>" + (e.d ? " (−" + Math.round(e.d * 100) + "%)" : "") + "<br><small>" + t("note") + "</small>" : ""; }
  function submitRfq(ev) {
    ev.preventDefault(); var err = $("#fErr"), ids = Object.keys(rfq).filter(byId);
    var ph = $("#fPhone").value.replace(/[\u0660-\u0669]/g, function (c) { return c.charCodeAt(0) - 0x660; }).replace(/[\s-]/g, "");
    if (!ids.length) return (err.textContent = t("eItems"));
    for (var i = 0; i < ids.length; i++) if (rfq[ids[i]] < byId(ids[i]).min) return (err.textContent = t("eQty"));
    if ($("#fCo").value.trim().length < 2) return (err.textContent = t("eCo"));
    if ($("#fName").value.trim().length < 2) return (err.textContent = t("eName"));
    if (!/^(\+?20)?0?1[0125]\d{8}$/.test(ph)) return (err.textContent = t("ePhone"));
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($("#fEmail").value.trim())) return (err.textContent = t("eEmail"));
    err.textContent = "";
    var all; try { all = JSON.parse(localStorage.getItem("mf_biz_reqs")) || []; } catch (e) { all = []; }
    var id = "RFQ-" + (3000 + all.length + 1); all.push({ id: id, co: $("#fCo").value.trim(), items: rfq, at: new Date().toISOString() });
    try { localStorage.setItem("mf_biz_reqs", JSON.stringify(all)); } catch (e) {}
    rfq = {}; saveR(); renderRfq(); $("#rForm").hidden = true; var d = $("#rDone"); d.hidden = false; d.textContent = t("done")(id);
  }
  function renderFaq() { var f = $("#faq"); f.innerHTML = ""; t("faq").forEach(function (x) { var d = document.createElement("details"); d.innerHTML = "<summary></summary><p></p>"; d.children[0].textContent = x[0]; d.children[1].textContent = x[1]; f.appendChild(d); }); }

  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    $("#brandName").textContent = t("brand"); $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    var h1 = $("h1"); document.title = (h1 ? h1.textContent : t("brand")) + " | " + (lang === "ar" ? "نموذج من مارفالك" : "A Marfalk sample");
    $("#rfqCount").textContent = Object.keys(rfq).length;
    if (page === "index") renderHome(); if (page === "catalog") renderCatalog(); if (page === "rfq") renderRfq(); if (page === "about") renderFaq();
  }
  $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("mf_biz_lang", lang); apply(); });
  if (page === "catalog") { $("#q").addEventListener("input", listCatalog); $("#fcat").addEventListener("change", listCatalog); $("#fsort").addEventListener("change", listCatalog); }
  if (page === "rfq") $("#rForm").addEventListener("submit", submitRfq);
  $("#year").textContent = new Date().getFullYear();
  apply();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.05 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });
})();
