/* شاشة المطعم — نموذج Marfalk */
(function () {
  "use strict";
  var LS_ORDERS = "daffa_orders";
  var LS_OFF = "daffa_off";
  var LS_SEED = "daffa_seeded";

  function money(n) { return Math.round(n).toLocaleString("en-US") + " ج.م"; }
  function $(s, r) { return (r || document).querySelector(s); }
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var MENU = [
    { id: "kebab", name: "كباب لحم بلدي", price: 320 },
    { id: "farakh", name: "فراخ مشوية (نصف)", price: 240 },
    { id: "kfta", name: "كفتة مشوية", price: 260 },
    { id: "reech", name: "ريش ضاني", price: 380 },
    { id: "sb-kebab", name: "ساندوتش كباب", price: 120 },
    { id: "sb-shish", name: "ساندوتش شيش طاووق", price: 95 },
    { id: "burger", name: "برجر دِفّة", price: 140 },
    { id: "tahina", name: "طحينة", price: 35 },
    { id: "baba", name: "بابا غنوج", price: 45 },
    { id: "salad", name: "سلطة بلدي", price: 40 },
    { id: "fries", name: "بطاطس محمرة", price: 55 },
    { id: "coffee", name: "قهوة تركي", price: 35 },
    { id: "tea", name: "شاي", price: 25 },
    { id: "lemon", name: "ليمون بالنعناع", price: 45 },
    { id: "karkade", name: "كركديه", price: 40 },
    { id: "omali", name: "أم علي", price: 85 },
    { id: "basbousa", name: "بسبوسة", price: 60 }
  ];

  var STATUS = { new: "جديد", prep: "بيتطبخ", out: "خرج مع المندوب", done: "تم التسليم" };
  var NEXT = { new: "prep", prep: "out", out: "done" };
  var NEXT_LABEL = { new: "ابدأ التحضير", prep: "سلّم للمندوب", out: "تم التسليم" };

  function seed() {
    if (load(LS_SEED, false)) return;
    var now = Date.now();
    var demo = [
      { no: 1041, ts: now - 1000 * 60 * 22, items: [{ name: "كباب لحم بلدي", qty: 2, unit: 320, addons: [] }, { name: "طحينة", qty: 2, unit: 35, addons: [] }], subtotal: 710, fee: 25, total: 735, zone: "المعادي", payment: "cash", name: "أحمد ص.", phone: "01000000000", address: "شارع 9، المعادي", notes: "", status: "new" },
      { no: 1040, ts: now - 1000 * 60 * 55, items: [{ name: "برجر دِفّة", qty: 1, unit: 140, addons: ["دوبل لحم"] }, { name: "بطاطس محمرة", qty: 1, unit: 55, addons: [] }], subtotal: 240, fee: 35, total: 275, zone: "دار السلام", payment: "instapay", name: "منة ع.", phone: "01100000000", address: "عزبة خير الله", notes: "من غير مخلل", status: "prep" },
      { no: 1039, ts: now - 1000 * 60 * 120, items: [{ name: "فراخ مشوية (نصف)", qty: 1, unit: 240, addons: [] }, { name: "سلطة بلدي", qty: 1, unit: 40, addons: [] }, { name: "ليمون بالنعناع", qty: 2, unit: 45, addons: [] }], subtotal: 370, fee: 25, total: 395, zone: "المعادي", payment: "cash", name: "كريم ح.", phone: "01200000000", address: "دجلة، المعادي", notes: "", status: "out" },
      { no: 1038, ts: now - 1000 * 60 * 190, items: [{ name: "ريش ضاني", qty: 1, unit: 380, addons: [] }, { name: "أم علي", qty: 2, unit: 85, addons: [] }], subtotal: 550, fee: 45, total: 595, zone: "وسط البلد", payment: "cash", name: "سلمى م.", phone: "01500000000", address: "شارع طلعت حرب", notes: "", status: "done" }
    ];
    var cur = load(LS_ORDERS, []);
    if (!cur.length) save(LS_ORDERS, demo);
    save(LS_SEED, true);
  }

  function orders() { return load(LS_ORDERS, []); }

  function paintKpis() {
    var list = orders();
    var today = list.filter(function (o) { return new Date(o.ts).toDateString() === new Date().toDateString(); });
    var sales = today.reduce(function (s, o) { return s + o.total; }, 0);
    var avg = today.length ? sales / today.length : 0;
    var saved = sales * 0.2;
    $("#kpis").innerHTML =
      '<div class="kpi"><span>طلبات النهاردة</span><b>' + today.length + '</b><small>مباشرة على واتساب</small></div>' +
      '<div class="kpi"><span>مبيعات النهاردة</span><b>' + money(sales) + '</b><small>قبل أي خصم</small></div>' +
      '<div class="kpi"><span>متوسط الطلب</span><b>' + money(avg) + '</b><small>على الطلبات المسجلة</small></div>' +
      '<div class="kpi"><span>عمولة اتوفّرت</span><b>' + money(saved) + '</b><small>لو كانت من تطبيق بـ20%</small></div>';
  }

  function paintOrders() {
    var list = orders();
    if (!list.length) { $("#orders").innerHTML = '<div class="empty">مفيش طلبات لسه.</div>'; return; }
    $("#orders").innerHTML = list.map(function (o, i) {
      var items = o.items.map(function (it) { return it.qty + "× " + it.name; }).join(" · ");
      var t = new Date(o.ts).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
      var nextBtn = NEXT[o.status] ? '<button class="next" data-next="' + i + '">' + NEXT_LABEL[o.status] + "</button>" : "";
      return '<div class="ord"><div style="min-width:180px"><div class="ord-id">#' + o.no + ' <span class="st ' + o.status + '">' + STATUS[o.status] + "</span></div>" +
        '<div class="ord-meta">' + t + " · " + o.zone + " · " + (o.payment === "cash" ? "كاش" : "إنستاباي") + "</div></div>" +
        '<div style="flex:1;min-width:200px;font-size:13px;color:#d8c6b4">' + items + (o.notes ? ' <span style="color:#b9a99a">— ' + o.notes + "</span>" : "") + "</div>" +
        '<div style="display:flex;align-items:center;gap:10px"><span class="ord-total">' + money(o.total) + "</span>" + nextBtn + "</div></div>";
    }).join("");
    $("#orders").querySelectorAll("[data-next]").forEach(function (b) {
      b.addEventListener("click", function () {
        var list2 = orders(), i = +b.dataset.next;
        list2[i].status = NEXT[list2[i].status];
        save(LS_ORDERS, list2);
        paintOrders(); paintKpis();
      });
    });
  }

  function paintCalc() {
    var n = +$("#cOrders").value || 0;
    var avg = +$("#cAvg").value || 0;
    var pct = +$("#cPct").value || 0;
    var sub = +$("#cSub").value || 0;
    var sales = n * avg;
    var commission = sales * pct / 100;
    var net = commission - sub * 12;
    var perOrder = n ? commission / n : 0;
    $("#calcOut").innerHTML =
      '<div class="line"><span>مبيعاتك الشهرية من الطلبات دي</span><b>' + money(sales) + "</b></div>" +
      '<div class="line"><span>عمولة المنصة (' + pct + '%)</span><b>' + money(commission) + "</b></div>" +
      '<div class="line"><span>عمولة كل طلب</span><b>' + money(perOrder) + "</b></div>" +
      '<div class="line"><span>اشتراك Marfalk في السنة</span><b>' + money(sub * 12) + "</b></div>" +
      '<div class="big">صافي اللي بيفضل معاك في السنة: ' + money(net) + "</div>" +
      '<p class="hint">' + (net > 0
        ? "لو رجّعت " + n + " طلب في الشهر لصفحتك، بتوفر " + money(commission * 12) + " في السنة قبل الاشتراك."
        : "بالأرقام دي الصفحة مش بتوفر حاجة. جرّب نسبة عمولة أعلى أو طلبات أكتر — أو استخدمها كأداة تسويق مش كبديل كامل.") + "</p>";
  }

  function paintMenu() {
    var off = load(LS_OFF, []);
    $("#menuList").innerHTML = MENU.map(function (m) {
      var isOff = off.indexOf(m.id) > -1;
      return '<div class="menu-row"><span>' + m.name + ' <span style="color:#b9a99a;font-size:12px">' + money(m.price) + "</span></span>" +
        '<button class="sw' + (isOff ? "" : " on") + '" data-id="' + m.id + '" aria-label="تبديل التوفر"></button></div>';
    }).join("");
    $("#menuList").querySelectorAll("[data-id]").forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.id, off2 = load(LS_OFF, []);
        var i = off2.indexOf(id);
        if (i > -1) off2.splice(i, 1); else off2.push(id);
        save(LS_OFF, off2);
        paintMenu();
      });
    });
  }

  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () {
      document.querySelectorAll(".tab").forEach(function (x) { x.classList.remove("on"); });
      t.classList.add("on");
      ["orders", "calc", "menu"].forEach(function (k) {
        $("#pane-" + k).style.display = k === t.dataset.tab ? "block" : "none";
      });
      if (t.dataset.tab === "calc") paintCalc();
    });
  });

  ["cOrders", "cAvg", "cPct", "cSub"].forEach(function (id) {
    var el = $("#" + id);
    if (el) el.addEventListener("input", paintCalc);
  });

  seed();
  paintKpis();
  paintOrders();
  paintCalc();
  paintMenu();
})();
