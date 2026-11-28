/* Tayyar delivery quote app — Marfalk sample project. All data invented. */
(function () {
  "use strict";

  var I18N = {
    ar: {
      appTag: "حاسبة أسعار التوصيل",
      demoBadge: "نموذج تجريبي",
      byMarfalk: "من مارفالك ↗",
      backHomeTitle: "رجوع لموقع مارفالك",
      heroTitle: "اعرف سعر التوصيلة قبل ما تطلبها",
      heroLede: "اختار منطقة الاستلام والتسليم، حدّد المركبة والوزن والإضافات، وخُد عرض سعر مفصّل بتقدير زمني — كل الأرقام والمناطق هنا بيانات مختلقة لغرض العرض.",
      routeTitle: "المسار",
      fromLabel: "منطقة الاستلام",
      toLabel: "منطقة التسليم",
      stopsLabel: "نقاط إضافية (حتى 3)",
      addStop: "أضف نقطة +",
      detailsTitle: "تفاصيل الشحنة",
      vehicleLabel: "المركبة",
      weightLabel: "الوزن",
      kg: "كجم",
      optExpress: "استعجال — تسليم أسرع",
      optFragile: "قابل للكسر — تعامل بحذر",
      optCod: "تحصيل عند الاستلام",
      quoteTitle: "عرض السعر",
      egp: "ج.م",
      saveQuote: "احفظ العرض",
      printQuote: "اطبع / PDF",
      resetQuote: "عرض جديد",
      quoteFine: "الأسعار تقريبية وبيانات مختلقة لغرض العرض فقط.",
      historyTitle: "العروض المحفوظة",
      clearHistory: "امسح الكل",
      historyEmpty: "لسه مفيش عروض محفوظة — اضبط التفاصيل واضغط «احفظ العرض».",
      footNote: "مشروع تجريبي من مارفالك — «تيّار» شركة متخيلة، وكل المناطق والأسعار والأزمنة بيانات مختلقة لغرض العرض.",
      base: "رسوم أساسية",
      distance: "المسافة",
      weight: "وزن إضافي",
      stops: "نقاط إضافية",
      express: "استعجال",
      fragile: "قابل للكسر",
      cod: "تحصيل عند الاستلام",
      total: "الإجمالي",
      kmUnit: "كم",
      eta: "التسليم المتوقع خلال {0}–{1} دقيقة",
      includedKg: "يشمل {0} كجم — بعد كده {1} ج.م/كجم",
      weightWarn: "الوزن أكبر من سعة الموتوسيكل — تم تحويلك للسيارة.",
      weightWarnVan: "الوزن أكبر من سعة السيارة — تم تحويلك للفان.",
      saved: "اتحفظ ✓",
      restore: "استرجاع",
      remove: "حذف",
      maxStops: "وصلت للحد الأقصى (3 نقاط)",
      sameStop: "النقطة موجودة في المسار بالفعل",
      printTitle: "عرض سعر توصيل — تيّار",
      printFine: "عرض سعر تجريبي — «تيّار» شركة متخيلة وكل الأرقام بيانات مختلقة. نموذج من مارفالك.",
      route: "المسار",
      vehicle: "المركبة",
      weightCol: "الوزن",
      options: "الإضافات",
      none: "بدون",
      stopWord: "نقطة",
      viaArrow: " ← "
    },
    en: {
      appTag: "Delivery price calculator",
      demoBadge: "Demo",
      byMarfalk: "By Marfalk ↗",
      backHomeTitle: "Back to the Marfalk site",
      heroTitle: "Know the delivery price before you order",
      heroLede: "Pick pickup and dropoff zones, set the vehicle, weight and extras, and get an itemized quote with a time estimate — every number and zone here is invented demo data.",
      routeTitle: "Route",
      fromLabel: "Pickup zone",
      toLabel: "Dropoff zone",
      stopsLabel: "Extra stops (up to 3)",
      addStop: "Add stop +",
      detailsTitle: "Shipment details",
      vehicleLabel: "Vehicle",
      weightLabel: "Weight",
      kg: "kg",
      optExpress: "Express — faster delivery",
      optFragile: "Fragile — handle with care",
      optCod: "Cash on delivery",
      quoteTitle: "Quote",
      egp: "EGP",
      saveQuote: "Save quote",
      printQuote: "Print / PDF",
      resetQuote: "New quote",
      quoteFine: "Prices are estimates and invented demo data only.",
      historyTitle: "Saved quotes",
      clearHistory: "Clear all",
      historyEmpty: "No saved quotes yet — set the details and hit “Save quote”.",
      footNote: "A demo project by Marfalk — Tayyar is an imaginary courier; all zones, prices and times are invented for demonstration.",
      base: "Base fee",
      distance: "Distance",
      weight: "Extra weight",
      stops: "Extra stops",
      express: "Express",
      fragile: "Fragile",
      cod: "Cash on delivery",
      total: "Total",
      kmUnit: "km",
      eta: "Estimated delivery in {0}–{1} min",
      includedKg: "Includes {0} kg — then {1} EGP/kg",
      weightWarn: "Weight exceeds motorbike capacity — switched you to car.",
      weightWarnVan: "Weight exceeds car capacity — switched you to van.",
      saved: "Saved ✓",
      restore: "Restore",
      remove: "Delete",
      maxStops: "Maximum reached (3 stops)",
      sameStop: "That stop is already on the route",
      printTitle: "Delivery quote — Tayyar",
      printFine: "Demo quote — Tayyar is an imaginary courier and every figure is invented. A Marfalk sample.",
      route: "Route",
      vehicle: "Vehicle",
      weightCol: "Weight",
      options: "Extras",
      none: "None",
      stopWord: "stop",
      viaArrow: " → "
    }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var state = {
    lang: localStorage.getItem("tayar_lang") || "ar",
    from: "nasr",
    to: "maadi",
    stops: [],
    vehicle: "bike",
    weight: 1,
    express: false,
    fragile: false,
    cod: false
  };

  var R = null;      // rates.json
  var lastQuote = null;
  var displayedTotal = 0;
  var tweenRAF = null;

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.ar[key] || key;
  }
  function fmt(s, a, b) { return s.replace("{0}", a).replace("{1}", b); }
  function zoneName(id) { var z = R.zones.filter(function (z) { return z.id === id; })[0]; return z ? z[state.lang] : id; }
  function vehName(id) { return R.vehicles[id][state.lang]; }
  function egp(n) { return Math.round(n) + " " + t("egp"); }

  /* ---------- language ---------- */
  function applyLang() {
    var l = state.lang;
    document.documentElement.lang = l;
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.title = l === "ar"
      ? "تيّار — حاسبة أسعار التوصيل | نموذج من مارفالك"
      : "Tayyar — Delivery price calculator | A Marfalk sample";
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-title]").forEach(function (el) { el.title = t(el.getAttribute("data-i18n-title")); });
    $("#brandName").textContent = R.brand[l];
    $("#langBtn").textContent = l === "ar" ? "EN" : "ع";
    renderAll();
  }

  /* ---------- rendering ---------- */
  function chipGroup(el, selected, onPick) {
    el.innerHTML = "";
    R.zones.forEach(function (z) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip" + (z.id === selected ? " on" : "");
      b.textContent = z[state.lang];
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", z.id === selected ? "true" : "false");
      b.onclick = function () { onPick(z.id); };
      el.appendChild(b);
    });
  }

  function renderRoute() {
    chipGroup($("#fromChips"), state.from, function (id) {
      state.from = id;
      state.stops = state.stops.filter(function (s) { return s !== id; });
      update();
    });
    chipGroup($("#toChips"), state.to, function (id) {
      state.to = id;
      state.stops = state.stops.filter(function (s) { return s !== id; });
      update();
    });

    var sel = $("#stopSelect");
    sel.innerHTML = "";
    R.zones.forEach(function (z) {
      if (z.id === state.from || z.id === state.to || state.stops.indexOf(z.id) > -1) return;
      var o = document.createElement("option");
      o.value = z.id; o.textContent = z[state.lang];
      sel.appendChild(o);
    });

    var list = $("#stopsList");
    list.innerHTML = "";
    state.stops.forEach(function (s, i) {
      var li = document.createElement("li");
      var label = document.createElement("span");
      label.textContent = (i + 1) + ". " + zoneName(s);
      var x = document.createElement("button");
      x.type = "button"; x.textContent = "×"; x.setAttribute("aria-label", t("remove"));
      x.onclick = function () { state.stops.splice(i, 1); update(); };
      li.appendChild(label); li.appendChild(x);
      list.appendChild(li);
    });
  }

  function renderVehicles() {
    var seg = $("#vehicleSeg");
    seg.innerHTML = "";
    Object.keys(R.vehicles).forEach(function (id) {
      var v = R.vehicles[id];
      var b = document.createElement("button");
      b.type = "button";
      b.className = id === state.vehicle ? "on" : "";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", id === state.vehicle ? "true" : "false");
      b.innerHTML = v[state.lang] + "<small>" + (state.lang === "ar" ? "حتى " + v.max_kg + " كجم" : "up to " + v.max_kg + " kg") + "</small>";
      b.onclick = function () { setVehicle(id); };
      seg.appendChild(b);
    });
  }

  function setVehicle(id) {
    state.vehicle = id;
    var v = R.vehicles[id];
    var range = $("#weightRange");
    range.max = v.max_kg;
    if (state.weight > v.max_kg) { state.weight = v.max_kg; range.value = state.weight; }
    update();
  }

  function renderWeight() {
    var v = R.vehicles[state.vehicle];
    var range = $("#weightRange");
    range.max = v.max_kg;
    range.value = state.weight;
    $("#weightOut").textContent = state.weight;
    var pct = ((state.weight - 0.5) / (v.max_kg - 0.5)) * 100;
    range.style.setProperty("--fill", Math.max(0, Math.min(100, pct)) + "%");
    var hint = $("#weightHint");
    hint.textContent = fmt(t("includedKg"), v.included_kg, v.extra_kg);
    hint.classList.remove("warn");
  }

  /* ---------- pricing ---------- */
  function computeQuote() {
    var v = R.vehicles[state.vehicle];
    var legs = [state.from].concat(state.stops, [state.to]);
    var km = 0;
    for (var i = 0; i < legs.length - 1; i++) km += R.matrix[legs[i]][legs[i + 1]];
    km = Math.round(km * 10) / 10;

    var base = v.base;
    var dist = km * v.per_km;
    var wExtra = Math.max(0, state.weight - v.included_kg) * v.extra_kg;
    var stopsFee = state.stops.length * R.extra_stop_fee;
    var sub1 = base + dist + wExtra + stopsFee;
    var express = state.express ? sub1 * R.express_pct / 100 : 0;
    var fragile = state.fragile ? R.fragile_fee : 0;
    var sub2 = sub1 + express + fragile;
    var cod = state.cod ? Math.max(R.cod_min, sub2 * R.cod_pct / 100) : 0;
    var total = Math.round((sub2 + cod) / R.round_to) * R.round_to;

    var mins = R.prep_minutes + (km / v.speed) * 60 + state.stops.length * R.per_stop_minutes;
    var etaA = Math.round(mins / 5) * 5;
    var etaB = etaA + 20;

    return {
      km: km,
      lines: [
        { k: "base", v: base },
        { k: "distance", v: dist, note: km + " " + t("kmUnit") },
        { k: "weight", v: wExtra },
        { k: "stops", v: stopsFee },
        { k: "express", v: express },
        { k: "fragile", v: fragile },
        { k: "cod", v: cod }
      ],
      total: total,
      etaA: etaA, etaB: etaB
    };
  }

  function renderQuote() {
    lastQuote = computeQuote();
    var ul = $("#breakdown");
    ul.innerHTML = "";
    lastQuote.lines.forEach(function (l) {
      var li = document.createElement("li");
      if (l.v <= 0) li.className = "zero";
      var s = document.createElement("span");
      s.textContent = t(l.k) + (l.note ? " · " + l.note : "");
      var b = document.createElement("b");
      b.textContent = egp(l.v);
      li.appendChild(s); li.appendChild(b);
      ul.appendChild(li);
    });
    var tot = document.createElement("li");
    var ts = document.createElement("span"); ts.textContent = t("total");
    var tb = document.createElement("b"); tb.textContent = egp(lastQuote.total);
    tot.appendChild(ts); tot.appendChild(tb);
    ul.appendChild(tot);

    $("#etaLine").textContent = fmt(t("eta"), lastQuote.etaA, lastQuote.etaB);
    animateTotal(lastQuote.total);
  }

  function animateTotal(target) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      displayedTotal = target;
      $("#totalNum").textContent = target.toLocaleString("en-EG");
      return;
    }
    var from = displayedTotal, start = null;
    if (tweenRAF) cancelAnimationFrame(tweenRAF);
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / 450);
      var e = 1 - Math.pow(1 - p, 3);
      var val = Math.round(from + (target - from) * e);
      $("#totalNum").textContent = val.toLocaleString("en-EG");
      if (p < 1) tweenRAF = requestAnimationFrame(step);
      else displayedTotal = target;
    }
    tweenRAF = requestAnimationFrame(step);
  }

  /* ---------- reference, history ---------- */
  function makeRef() {
    var seed = JSON.stringify(state) + Date.now();
    var h = 0;
    for (var i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    return "TYR-" + h.toString(36).toUpperCase().slice(0, 5);
  }

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem("tayar_quotes")) || []; } catch (e) { return []; }
  }
  function saveHistory(h) { localStorage.setItem("tayar_quotes", JSON.stringify(h.slice(0, 20))); }

  function routeLabel(s) {
    var arr = [zoneName(s.from)].concat(s.stops.map(zoneName), [zoneName(s.to)]);
    return arr.join(t("viaArrow"));
  }

  function renderHistory() {
    var h = loadHistory();
    var ul = $("#historyList");
    ul.innerHTML = "";
    $("#histEmpty").style.display = h.length ? "none" : "";
    h.forEach(function (q, idx) {
      var li = document.createElement("li");
      li.className = "h-item";
      var box = document.createElement("div");
      var r = document.createElement("div"); r.className = "h-route"; r.textContent = routeLabel(q);
      var m = document.createElement("div"); m.className = "h-meta";
      m.textContent = q.ref + " · " + vehName(q.vehicle) + " · " + q.weight + " " + t("kg") + " · " + new Date(q.ts).toLocaleDateString(state.lang === "ar" ? "ar-EG" : "en-GB");
      box.appendChild(r); box.appendChild(m);
      var tot = document.createElement("span"); tot.className = "h-total"; tot.textContent = egp(q.total);
      var re = document.createElement("button"); re.type = "button"; re.textContent = t("restore");
      re.onclick = function () {
        state.from = q.from; state.to = q.to; state.stops = q.stops.slice();
        state.weight = q.weight; state.express = q.express; state.fragile = q.fragile; state.cod = q.cod;
        $("#optExpress").checked = q.express; $("#optFragile").checked = q.fragile; $("#optCod").checked = q.cod;
        setVehicle(q.vehicle);
        window.scrollTo({ top: 0, behavior: "smooth" });
      };
      var del = document.createElement("button"); del.type = "button"; del.textContent = t("remove");
      del.onclick = function () { var hh = loadHistory(); hh.splice(idx, 1); saveHistory(hh); renderHistory(); };
      li.appendChild(box); li.appendChild(tot); li.appendChild(re); li.appendChild(del);
      ul.appendChild(li);
    });
  }

  /* ---------- print ---------- */
  function buildPrintSheet() {
    var q = lastQuote;
    var opts = [];
    if (state.express) opts.push(t("express"));
    if (state.fragile) opts.push(t("fragile"));
    if (state.cod) opts.push(t("cod"));
    var rows = q.lines.filter(function (l) { return l.v > 0; }).map(function (l) {
      return "<tr><td>" + t(l.k) + (l.note ? " (" + l.note + ")" : "") + "</td><td>" + egp(l.v) + "</td></tr>";
    }).join("");
    $("#printSheet").innerHTML =
      "<h1>" + t("printTitle") + "</h1>" +
      "<div class='ps-ref'>" + $("#quoteRef").textContent + " · " + new Date().toLocaleString(state.lang === "ar" ? "ar-EG" : "en-GB") + "</div>" +
      "<table>" +
      "<tr><th>" + t("route") + "</th><td>" + routeLabel(state) + "</td></tr>" +
      "<tr><th>" + t("vehicle") + "</th><td>" + vehName(state.vehicle) + "</td></tr>" +
      "<tr><th>" + t("weightCol") + "</th><td>" + state.weight + " " + t("kg") + "</td></tr>" +
      "<tr><th>" + t("options") + "</th><td>" + (opts.join("، ") || t("none")) + "</td></tr>" +
      rows +
      "</table>" +
      "<div class='ps-total'>" + t("total") + ": " + egp(q.total) + "</div>" +
      "<div>" + fmt(t("eta"), q.etaA, q.etaB) + "</div>" +
      "<p class='ps-fine'>" + t("printFine") + "</p>";
  }

  /* ---------- update cycle ---------- */
  function update() {
    renderRoute();
    renderVehicles();
    renderWeight();
    renderQuote();
    $("#quoteRef").textContent = makeRef();
  }
  function renderAll() {
    update();
    renderHistory();
  }

  /* ---------- wire up ---------- */
  function init() {
    fetch("rates.json")
      .then(function (r) { return r.json(); })
      .then(function (rates) {
        R = rates;

        $("#year").textContent = new Date().getFullYear();

        $("#weightRange").addEventListener("input", function (e) {
          var w = parseFloat(e.target.value) || 0.5;
          var v = R.vehicles[state.vehicle];
          state.weight = Math.min(w, v.max_kg);
          renderWeight();
          renderQuote();
        });
        $("#optExpress").addEventListener("change", function (e) { state.express = e.target.checked; renderQuote(); });
        $("#optFragile").addEventListener("change", function (e) { state.fragile = e.target.checked; renderQuote(); });
        $("#optCod").addEventListener("change", function (e) { state.cod = e.target.checked; renderQuote(); });

        $("#addStopBtn").addEventListener("click", function () {
          var sel = $("#stopSelect");
          var hint = $("#weightHint");
          if (state.stops.length >= R.max_extra_stops) {
            hint.textContent = t("maxStops"); hint.classList.add("warn"); return;
          }
          if (!sel.value) return;
          if (state.stops.indexOf(sel.value) > -1) {
            hint.textContent = t("sameStop"); hint.classList.add("warn"); return;
          }
          state.stops.push(sel.value);
          update();
        });

        $("#saveBtn").addEventListener("click", function () {
          var h = loadHistory();
          h.unshift({
            ref: $("#quoteRef").textContent, ts: Date.now(),
            from: state.from, to: state.to, stops: state.stops.slice(),
            vehicle: state.vehicle, weight: state.weight,
            express: state.express, fragile: state.fragile, cod: state.cod,
            total: lastQuote.total
          });
          saveHistory(h);
          renderHistory();
          var b = $("#saveBtn");
          b.textContent = t("saved");
          setTimeout(function () { b.textContent = t("saveQuote"); }, 1400);
        });

        $("#printBtn").addEventListener("click", function () { buildPrintSheet(); window.print(); });
        $("#resetBtn").addEventListener("click", function () {
          state.stops = []; state.weight = 1; state.express = state.fragile = state.cod = false;
          $("#optExpress").checked = $("#optFragile").checked = $("#optCod").checked = false;
          setVehicle("bike");
          window.scrollTo({ top: 0, behavior: "smooth" });
        });

        $("#clearHistBtn").addEventListener("click", function () { saveHistory([]); renderHistory(); });

        $("#langBtn").addEventListener("click", function () {
          state.lang = state.lang === "ar" ? "en" : "ar";
          localStorage.setItem("tayar_lang", state.lang);
          applyLang();
        });

        applyLang();

        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
        }, { threshold: 0.12 });
        $$(".reveal").forEach(function (el) { io.observe(el); });
      })
      .catch(function () {
        document.body.innerHTML = "<p style='padding:40px;text-align:center'>تعذّر تحميل بيانات الأسعار / Could not load rate data.</p>";
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
