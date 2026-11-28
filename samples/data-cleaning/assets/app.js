/* Daqqa data cleaning studio - Marfalk sample project. Runs fully in the browser. Sample data is invented. */
(function () {
  "use strict";

  var I18N = {
    ar: {
      appTag: "استوديو تنظيف البيانات", demoBadge: "نموذج تجريبي", byMarfalk: "من مارفالك ↗", backHomeTitle: "رجوع لموقع مارفالك",
      heroTitle: "ملف شيتات مبهدل؟ نضّفه في دقيقة",
      heroLede: "ارفع ملف CSV أو الصق البيانات، اختار التنضيفات، وشوف الفرق قبل وبعد وحمّل النتيجة. كل حاجة بتحصل في متصفحك، والملف مبيتبعتش لأي مكان. البيانات التجريبية مختلقة.",
      s1: "البيانات", s2: "التنضيفات", s3: "النتيجة",
      dropTitle: "اسحب ملف CSV هنا أو اضغط للاختيار", dropSub: "ملف نصي بفواصل، أول صف أسماء الأعمدة",
      loadSample: "جرّب بيانات تجريبية", pasteToggle: "الصق نص", pasteGo: "استخدم النص",
      oTrim: "شيل المسافات الزيادة", oEmpty: "احذف الصفوف الفاضية", oCase: "وحّد شكل الأسماء (حرف كبير أول كل كلمة)",
      oPhone: "وحّد التليفونات المصرية (01XXXXXXXXX)", oEmail: "إيميلات بحروف صغيرة + علّم الغلط", oDate: "وحّد التواريخ (YYYY-MM-DD)",
      oDigits: "حوّل الأرقام العربي لإنجليزي", oDup: "شيل الصفوف المكررة", dupKeyLbl: "التكرار حسب",
      allCols: "كل الأعمدة", stRows: "صفوف بعد التنضيف", stDup: "مكررة اتشالت", stChg: "خانات اتعدّلت", stBad: "خانات محتاجة مراجعة",
      tAfter: "بعد", tBefore: "قبل", dl: "حمّل CSV نضيف",
      legend: "الأخضر = اتعدّل · الأصفر = محتاج مراجعة · الأحمر المشطوب = صف مكرر",
      footNote: "مشروع تجريبي من مارفالك — «دقّة» اسم متخيل، والبيانات التجريبية كلها مختلقة. الملفات بتتعالج في متصفحك فقط.",
      loaded: "اتحمّل: {0} صف و{1} عمود", empty: "الملف فاضي أو مش مفهوم", tooBig: "الملف كبير (أكتر من 5 ميجا)",
      showing: "معروض أول {0} صف من {1}", rowsWord: "صف", colsWord: "عمود",
      lTrim: "اتعدّلت مسافات في {0} خانة", lEmpty: "اتشال {0} صف فاضي", lCase: "اتوحّد شكل {0} اسم",
      lPhone: "اتوحّد {0} رقم تليفون", lEmail: "اتصلّح {0} إيميل", lDate: "اتوحّد {0} تاريخ", lDigits: "اتحوّل {0} خانة أرقام",
      lDup: "اتشال {0} صف مكرر", lBadP: "{0} تليفون مش صالح", lBadE: "{0} إيميل مش صالح", lBadD: "{0} تاريخ مش مفهوم", none: "مفيش تعديلات مطلوبة"
    },
    en: {
      appTag: "Data cleaning studio", demoBadge: "Demo", byMarfalk: "By Marfalk ↗", backHomeTitle: "Back to the Marfalk site",
      heroTitle: "Messy spreadsheet? Clean it in a minute",
      heroLede: "Upload a CSV or paste your data, pick the cleanups, see a before and after, and download the result. Everything runs in your browser and the file never leaves it. The sample data is invented.",
      s1: "Data", s2: "Cleanups", s3: "Result",
      dropTitle: "Drop a CSV here or click to choose", dropSub: "Plain text with commas, first row is the column names",
      loadSample: "Try sample data", pasteToggle: "Paste text", pasteGo: "Use this text",
      oTrim: "Trim extra spaces", oEmpty: "Remove empty rows", oCase: "Normalize names (Title Case)",
      oPhone: "Normalize Egyptian phones (01XXXXXXXXX)", oEmail: "Lowercase emails + flag invalid", oDate: "Normalize dates (YYYY-MM-DD)",
      oDigits: "Convert Arabic-Indic digits", oDup: "Remove duplicate rows", dupKeyLbl: "Duplicates by",
      allCols: "All columns", stRows: "Rows after cleaning", stDup: "Duplicates removed", stChg: "Cells changed", stBad: "Cells to review",
      tAfter: "After", tBefore: "Before", dl: "Download clean CSV",
      legend: "Green = changed · Yellow = needs review · Red strikethrough = duplicate row",
      footNote: "A demo project by Marfalk — Daqqa is an imaginary name and the sample data is invented. Files are processed in your browser only.",
      loaded: "Loaded: {0} rows, {1} columns", empty: "The file is empty or unreadable", tooBig: "File is too large (over 5 MB)",
      showing: "Showing the first {0} of {1} rows", rowsWord: "rows", colsWord: "columns",
      lTrim: "Fixed spacing in {0} cells", lEmpty: "Removed {0} empty rows", lCase: "Normalized {0} names",
      lPhone: "Normalized {0} phone numbers", lEmail: "Fixed {0} emails", lDate: "Normalized {0} dates", lDigits: "Converted digits in {0} cells",
      lDup: "Removed {0} duplicate rows", lBadP: "{0} invalid phones", lBadE: "{0} invalid emails", lBadD: "{0} unreadable dates", none: "No changes needed"
    }
  };

  var SAMPLE = [
    "name,phone,email,city,joined",
    "  ahmed  SAMY ,+20 100 123 4567,Ahmed.Samy@Example.com ,cairo,03/02/2026",
    "Ahmed Samy,01001234567,ahmed.samy@example.com,Cairo,2026-02-03",
    "منى   عادل,٠١٠٠٥٥٥٠١٩٩,mona.adel@example.com,الجيزة,٢٠٢٦/١٢/٠٥",
    "sara HASSAN,0111 222 3344,sara@example,Alexandria,5-Jan-2026",
    ",,,,",
    "omar fathy,(010) 99 88 77 66,OMAR.F@EXAMPLE.COM,giza,12.11.2025",
    "Layla Nabil,012-3456-7890,layla.nabil@example.com,  Cairo  ,2026-03-15",
    "layla nabil,01234567890,Layla.Nabil@Example.com,Cairo,15/03/2026",
    "youssef  KAMAL,12345,youssef.k@example..com,Tanta,31/02/2026",
    "هبة   سمير,+201555667788,heba.samir@example.com,المنصورة,١٠/٠٤/٢٠٢٦"
  ].join("\n");

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var lang = localStorage.getItem("daqqa_lang") || "ar";
  var data = null;        // {header:[], rows:[[]]}
  var result = null;      // computed result
  var view = "after";
  var MAXVIEW = 200;

  function t(k) { return I18N[lang][k] || I18N.ar[k] || k; }
  function fmt(s) { for (var i = 1; i < arguments.length; i++) s = s.replace("{" + (i - 1) + "}", arguments[i]); return s; }

  /* ---------- CSV ---------- */
  function detectDelim(text) {
    var line = text.split(/\r?\n/)[0] || "";
    var best = ",", bc = 0;
    [",", ";", "\t", "|"].forEach(function (d) {
      var c = line.split(d).length - 1;
      if (c > bc) { bc = c; best = d; }
    });
    return best;
  }
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, "");
    var d = detectDelim(text), rows = [], row = [], cur = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === d) { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && text[i + 1] === "\n") i++;
        row.push(cur); rows.push(row); row = []; cur = "";
      } else cur += ch;
    }
    if (cur !== "" || row.length) { row.push(cur); rows.push(row); }
    while (rows.length && rows[rows.length - 1].every(function (c) { return c === ""; }) && rows.length > 1) rows.pop();
    return rows;
  }
  function toCSV(header, rows) {
    function esc(v) { v = v == null ? "" : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    return "\uFEFF" + [header].concat(rows).map(function (r) { return r.map(esc).join(","); }).join("\r\n");
  }

  /* ---------- cleaning helpers ---------- */
  var AR = "٠١٢٣٤٥٦٧٨٩", FA = "۰۱۲۳۴۵۶۷۸۹";
  function digits(s) {
    return s.replace(/[٠-٩]/g, function (c) { return AR.indexOf(c); }).replace(/[۰-۹]/g, function (c) { return FA.indexOf(c); });
  }
  function kindOf(name, samples) {
    var n = name.toLowerCase();
    if (/mail|ايميل|إيميل|بريد/.test(n)) return "email";
    if (/phone|tel|mobile|whats|موبايل|تليفون|هاتف|رقم/.test(n)) return "phone";
    if (/date|joined|created|day|تاريخ|انضم/.test(n)) return "date";
    if (/name|اسم|الاسم/.test(n)) return "name";
    var hit = function (re) { var c = 0; samples.forEach(function (v) { if (re.test(v)) c++; }); return c >= Math.max(1, samples.length / 2); };
    if (hit(/@/)) return "email";
    if (hit(/^\+?[\d\s\-().]{8,}$/)) return "phone";
    return "text";
  }
  function titleCase(s) {
    if (/[\u0600-\u06FF]/.test(s)) return s;
    return s.toLowerCase().replace(/(^|[\s\-'])([a-z])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  function normPhone(v) {
    var d = digits(v).replace(/[^\d+]/g, "");
    if (d.indexOf("+20") === 0) d = "0" + d.slice(3);
    else if (d.indexOf("0020") === 0) d = "0" + d.slice(4);
    else if (d.indexOf("20") === 0 && d.length === 12) d = "0" + d.slice(2);
    else if (/^1[0125]\d{8}$/.test(d)) d = "0" + d;
    return /^01[0125]\d{8}$/.test(d) ? { v: d, ok: true } : { v: v, ok: false };
  }
  var MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function validDate(y, m, d) { var dt = new Date(Date.UTC(y, m - 1, d)); return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d; }
  function normDate(v) {
    var s = digits(v).trim(), m, y, mo, d;
    if ((m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; }
    else if ((m = s.match(/^(\d{1,2})[\/\-\s]([A-Za-z]{3})[a-z]*[\/\-\s,]*(\d{4})$/)) && MON[m[2].toLowerCase()]) { d = +m[1]; mo = MON[m[2].toLowerCase()]; y = +m[3]; }
    else return { v: v, ok: false };
    return validDate(y, mo, d) ? { v: y + "-" + pad(mo) + "-" + pad(d), ok: true } : { v: v, ok: false };
  }
  var EMAIL_RE = /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/;

  /* ---------- pipeline ---------- */
  function opts() {
    return {
      trim: $("#oTrim").checked, empty: $("#oEmpty").checked, cas: $("#oCase").checked, phone: $("#oPhone").checked,
      email: $("#oEmail").checked, date: $("#oDate").checked, digits: $("#oDigits").checked, dup: $("#oDup").checked,
      key: $("#dupKey").value
    };
  }
  function run() {
    var o = opts(), H = data.header, kinds = H.map(function (h, i) {
      return kindOf(h, data.rows.slice(0, 20).map(function (r) { return (r[i] || ""); }).filter(Boolean));
    });
    var c = { trim: 0, empty: 0, cas: 0, phone: 0, email: 0, date: 0, digits: 0, dup: 0, badP: 0, badE: 0, badD: 0 };
    var out = [];
    data.rows.forEach(function (orig, ri) {
      var row = H.map(function (_, i) { return orig[i] == null ? "" : orig[i]; });
      var cells = row.map(function () { return { s: "" }; });
      if (o.empty && row.every(function (v) { return v.trim() === ""; })) { c.empty++; return; }
      row = row.map(function (v, i) {
        var before = v, k = kinds[i];
        if (o.trim) { var tv = v.replace(/[ \t\u00A0]+/g, " ").trim(); if (tv !== v) { c.trim++; v = tv; } }
        if (o.digits && /[٠-٩۰-۹]/.test(v)) { v = digits(v); c.digits++; }
        if (v === "") { cells[i].s = before !== v ? "chg" : ""; return v; }
        if (k === "name" && o.cas) { var nv = titleCase(v); if (nv !== v) { c.cas++; v = nv; } }
        if (k === "phone" && o.phone) { var p = normPhone(v); if (p.ok) { if (p.v !== v) c.phone++; v = p.v; } else { c.badP++; cells[i].s = "bad"; } }
        if (k === "email" && o.email) {
          var ev = v.toLowerCase().replace(/\s/g, ""); if (ev !== v) { c.email++; v = ev; }
          if (!EMAIL_RE.test(v) || /\.\./.test(v)) { c.badE++; cells[i].s = "bad"; }
        }
        if (k === "date" && o.date) { var d = normDate(v); if (d.ok) { if (d.v !== v) c.date++; v = d.v; } else { c.badD++; cells[i].s = "bad"; } }
        if (v !== before && cells[i].s !== "bad") cells[i].s = "chg";
        return v;
      });
      out.push({ ri: ri, orig: orig, row: row, cells: cells, dup: false });
    });
    if (o.dup) {
      var seen = {}, kidx = o.key === "" ? -1 : +o.key;
      out.forEach(function (r) {
        var key = (kidx < 0 ? r.row.join("\u0001") : r.row[kidx]).toLowerCase();
        if (kidx >= 0 && key === "") return;
        if (seen[key]) { r.dup = true; c.dup++; } else seen[key] = true;
      });
    }
    var kept = out.filter(function (r) { return !r.dup; });
    var chg = 0, bad = 0;
    kept.forEach(function (r) { r.cells.forEach(function (x) { if (x.s === "chg") chg++; else if (x.s === "bad") bad++; }); });
    result = { all: out, kept: kept, c: c, chg: chg, bad: bad };
    render();
  }

  /* ---------- render ---------- */
  function render() {
    if (!data || !result) return;
    $("#stRows").textContent = result.kept.length;
    $("#stDup").textContent = result.c.dup;
    $("#stChg").textContent = result.chg;
    $("#stBad").textContent = result.bad;

    var tbl = $("#tbl"), H = data.header, html = "<thead><tr><th>#</th>" + H.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>";
    var list, total;
    if (view === "after") { list = result.all; total = result.all.length; }
    else { list = data.rows.map(function (r, i) { return { ri: i, orig: r }; }); total = list.length; }
    list.slice(0, MAXVIEW).forEach(function (r, n) {
      html += "<tr" + (view === "after" && r.dup ? ' class="dup"' : "") + "><td class='rn'>" + (r.ri + 1) + "</td>";
      H.forEach(function (_, i) {
        if (view === "after") html += "<td class='" + r.cells[i].s + "'>" + esc(r.row[i]) + "</td>";
        else html += "<td>" + esc(r.orig[i] == null ? "" : r.orig[i]) + "</td>";
      });
      html += "</tr>";
    });
    tbl.innerHTML = html + "</tbody>";
    $("#moreMsg").textContent = total > MAXVIEW ? fmt(t("showing"), MAXVIEW, total) : "";

    var c = result.c, L = [];
    [["lTrim", c.trim], ["lDigits", c.digits], ["lCase", c.cas], ["lPhone", c.phone], ["lEmail", c.email], ["lDate", c.date], ["lEmpty", c.empty], ["lDup", c.dup]]
      .forEach(function (p) { if (p[1]) L.push(fmt(t(p[0]), "<b>" + p[1] + "</b>")); });
    [["lBadP", c.badP], ["lBadE", c.badE], ["lBadD", c.badD]].forEach(function (p) { if (p[1]) L.push(fmt(t(p[0]), "<b>" + p[1] + "</b>")); });
    $("#log").innerHTML = L.length ? L.map(function (x) { return "<li>" + x + "</li>"; }).join("") : "<li>" + t("none") + "</li>";
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function setData(text) {
    var rows = parseCSV(text);
    if (rows.length < 2 || !rows[0].some(function (x) { return x.trim() !== ""; })) { $("#loadMsg").textContent = t("empty"); return; }
    var header = rows[0].map(function (h, i) { return h.trim() || "col" + (i + 1); });
    data = { header: header, rows: rows.slice(1) };
    var sel = $("#dupKey");
    sel.innerHTML = "<option value=''>" + t("allCols") + "</option>" + header.map(function (h, i) { return "<option value='" + i + "'>" + esc(h) + "</option>"; }).join("");
    $("#loadMsg").textContent = fmt(t("loaded"), data.rows.length, header.length);
    $("#opsCard").hidden = false; $("#resCard").hidden = false;
    run();
    $("#opsCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = lang === "ar" ? "استوديو تنظيف البيانات | نموذج من مارفالك" : "Data cleaning studio | A Marfalk sample";
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-title]").forEach(function (el) { el.title = t(el.getAttribute("data-i18n-title")); });
    $("#brandName").textContent = lang === "ar" ? "دقّة" : "Daqqa";
    $("#langBtn").textContent = lang === "ar" ? "EN" : "ع";
    if (data) {
      var sel = $("#dupKey"), cur = sel.value;
      sel.options[0].textContent = t("allCols"); sel.value = cur;
      $("#loadMsg").textContent = fmt(t("loaded"), data.rows.length, data.header.length);
      render();
    }
  }

  function init() {
    $("#year").textContent = new Date().getFullYear();
    var drop = $("#drop"), file = $("#file");
    drop.addEventListener("click", function () { file.click(); });
    drop.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]); });
    file.addEventListener("change", function () { if (file.files[0]) readFile(file.files[0]); });
    function readFile(f) {
      if (f.size > 5 * 1024 * 1024) { $("#loadMsg").textContent = t("tooBig"); return; }
      var r = new FileReader(); r.onload = function () { setData(String(r.result)); }; r.readAsText(f, "utf-8");
    }
    $("#sampleBtn").addEventListener("click", function () { setData(SAMPLE); });
    $("#pasteBtn").addEventListener("click", function () { var b = $("#pasteBox"); b.hidden = !b.hidden; });
    $("#pasteGo").addEventListener("click", function () { setData($("#pasteArea").value); });
    $$("#opsCard input, #opsCard select").forEach(function (el) { el.addEventListener("change", run); });
    $("#tabAfter").addEventListener("click", function () { view = "after"; $("#tabAfter").classList.add("on"); $("#tabBefore").classList.remove("on"); render(); });
    $("#tabBefore").addEventListener("click", function () { view = "before"; $("#tabBefore").classList.add("on"); $("#tabAfter").classList.remove("on"); render(); });
    $("#dlBtn").addEventListener("click", function () {
      var rows = result.kept.map(function (r) { return r.row; });
      var blob = new Blob([toCSV(data.header, rows)], { type: "text/csv;charset=utf-8" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "clean-data.csv";
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
    $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("daqqa_lang", lang); applyLang(); });
    applyLang();
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.05 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
    // cards that appear later need the reveal class too
    new MutationObserver(function () { $$(".reveal:not(.in)").forEach(function (el) { if (!el.hidden) io.observe(el); }); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
