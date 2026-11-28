(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var lang = localStorage.getItem("mf_tasks_lang") || "ar";
  var hist = [];
  var EX = [
    ["GET", "/api/health", ""], ["GET", "/api/tasks", ""], ["GET", "/api/tasks?done=false&sort=priority", ""],
    ["POST", "/api/tasks", '{\n  "title": "Send the invoice",\n  "priority": "high",\n  "due": "2026-12-01",\n  "tags": ["billing"]\n}'],
    ["PATCH", "/api/tasks/2", '{ "done": true }'], ["GET", "/api/tasks/99", ""], ["POST", "/api/tasks", '{ "title": "" }'],
    ["DELETE", "/api/tasks/3", ""], ["GET", "/api/stats", ""]
  ];
  var T = {
    ar: { appTag: "خدمة + كونسول", demoBadge: "نموذج تجريبي", byMarfalk: "من مارفالك ↗",
      hTitle: "خدمة مهام بواجهة API، وكونسول تجرّبها بيه على الهوا",
      hLede: "اكتب طلب (GET أو POST أو PATCH أو DELETE)، ابعته، وشوف كود الحالة والرد والزمن. الخدمة بتشتغل جوه الصفحة ببيانات مختلقة، ونفس المنطق موجود كسيرفر Python في مجلد backend.",
      sReq: "الطلب", sRes: "الرد", body: "الـ Body (JSON)", send: "ابعت", resetData: "رجّع البيانات", curl: "أمر curl المكافئ", hist: "آخر الطلبات",
      sBoard: "سبورة المهام (واجهة فوق نفس الـ API)", phTitle: "مهمة جديدة", phSearch: "بحث", add: "أضف",
      footNote: "مشروع تجريبي من مارفالك. كل البيانات مختلقة وبتتحفظ في متصفحك بس، ولا يتم إرسال أي شيء لأي مكان.",
      low: "منخفضة", med: "متوسطة", high: "عالية", all: "كل المهام", open: "المفتوحة", doneF: "المنتهية", doneBtn: "تم", undo: "تراجع", del: "حذف",
      stats: function (s) { return s.open + " مفتوحة · " + s.done + " منتهية" + (s.overdue ? " · " + s.overdue + " متأخرة" : ""); }, overdue: "متأخرة · ", invalidJson: "الـ Body مش JSON صالح.", resetDone: "اتعادت البيانات." },
    en: { appTag: "Service + console", demoBadge: "Demo", byMarfalk: "By Marfalk ↗",
      hTitle: "A tasks service with an API, and a live console to try it", hLede: "Write a request (GET, POST, PATCH or DELETE), send it, and see the status code, response and timing. The service runs inside the page with invented data, and the same logic ships as a Python server in the backend folder.",
      sReq: "Request", sRes: "Response", body: "Body (JSON)", send: "Send", resetData: "Reset data", curl: "Equivalent curl", hist: "Recent requests",
      sBoard: "Task board (a UI on the same API)", phTitle: "New task", phSearch: "Search", add: "Add",
      footNote: "A demo project by Marfalk. All data is invented and stored in your browser only. Nothing is sent anywhere.",
      low: "Low", med: "Medium", high: "High", all: "All tasks", open: "Open", doneF: "Done", doneBtn: "Done", undo: "Undo", del: "Delete",
      stats: function (s) { return s.open + " open · " + s.done + " done" + (s.overdue ? " · " + s.overdue + " overdue" : ""); }, overdue: "Overdue · ", invalidJson: "The body is not valid JSON.", resetDone: "Data reset." }
  };
  function t(k) { return T[lang][k]; }

  function curlOf() {
    var m = $("#method").value, p = $("#path").value.trim() || "/", b = $("#body").value.trim();
    var s = "curl -X " + m + " 'http://localhost:8083" + p + "'";
    if (b && m !== "GET" && m !== "DELETE") s += " \\\n  -H 'Content-Type: application/json' \\\n  -d '" + b.replace(/\s*\n\s*/g, " ").replace(/'/g, "'\\''") + "'";
    $("#curl").textContent = s;
  }
  function send() {
    var m = $("#method").value, p = $("#path").value.trim(), raw = $("#body").value.trim(), body = null;
    if (raw && m !== "GET" && m !== "DELETE") { try { body = JSON.parse(raw); } catch (e) { return show({ status: 400, json: { error: t("invalidJson") }, headers: {}, ms: 0 }, m, p, true); } }
    window.TasksAPI.request(m, p, body).then(function (r) { show(r, m, p); refresh(); });
  }
  function show(r, m, p, local) {
    var st = $("#status"); st.textContent = r.status + " " + ({ 200: "OK", 201: "Created", 204: "No Content", 400: "Bad Request", 404: "Not Found", 405: "Method Not Allowed", 500: "Server Error" }[r.status] || "") + (r.ms ? " · " + r.ms + " ms" : "");
    st.className = "status " + (r.status < 400 ? "ok" : "err");
    var hd = Object.keys(r.headers || {}).map(function (k) { return k + ": " + r.headers[k]; });
    $("#res").textContent = (hd.length ? hd.join("\n") + "\n\n" : "") + (r.json === null ? "" : JSON.stringify(r.json, null, 2));
    hist.unshift({ m: m, p: p, s: r.status, body: $("#body").value }); hist = hist.slice(0, 8); renderHist();
  }
  function renderHist() {
    var ul = $("#hist"); ul.innerHTML = "";
    hist.forEach(function (h) {
      var li = document.createElement("li"); li.innerHTML = "<b class='c" + String(h.s)[0] + "'></b><span></span><span></span>";
      li.children[0].textContent = h.s; li.children[1].textContent = h.m; li.children[2].textContent = h.p;
      li.addEventListener("click", function () { $("#method").value = h.m; $("#path").value = h.p; $("#body").value = h.body; curlOf(); });
      ul.appendChild(li);
    });
  }
  function renderEps() {
    var d = $("#eps"); d.innerHTML = "";
    EX.forEach(function (e) { var b = document.createElement("button"); b.type = "button"; b.textContent = e[0] + " " + e[1].replace("/api", ""); b.addEventListener("click", function () { $("#method").value = e[0]; $("#path").value = e[1]; $("#body").value = e[2]; curlOf(); }); d.appendChild(b); });
  }

  /* board: uses only the public API */
  function refresh() {
    var f = $("#bf").value, q = $("#bq").value.trim(), url = "/api/tasks?limit=50&sort=priority";
    if (f === "open") url += "&done=false"; if (f === "done") url += "&done=true"; if (q) url += "&q=" + encodeURIComponent(q);
    window.TasksAPI.request("GET", url).then(function (r) {
      var box = $("#board"); box.innerHTML = ""; var today = new Date().toISOString().slice(0, 10);
      (r.json.tasks || []).forEach(function (x) {
        var c = document.createElement("div"); c.className = "tcard " + x.priority + (x.done ? " done" : "");
        c.innerHTML = "<h4></h4><small></small><div class='acts'><button class='tg' type='button'></button><button class='dl' type='button'></button></div>";
        c.querySelector("h4").textContent = x.title;
        var sm = c.querySelector("small"), late = !x.done && x.due && x.due < today;
        sm.textContent = (late ? t("overdue") : "") + t(x.priority) + (x.due ? " · " + x.due : "") + (x.tags.length ? " · #" + x.tags.join(" #") : ""); if (late) sm.className = "over";
        var tg = c.querySelector(".tg"); tg.textContent = x.done ? t("undo") : t("doneBtn");
        tg.addEventListener("click", function () { window.TasksAPI.request("PATCH", "/api/tasks/" + x.id, { done: !x.done }).then(refresh); });
        var dl = c.querySelector(".dl"); dl.textContent = t("del");
        dl.addEventListener("click", function () { window.TasksAPI.request("DELETE", "/api/tasks/" + x.id).then(refresh); });
        box.appendChild(c);
      });
    });
    window.TasksAPI.request("GET", "/api/stats").then(function (r) { $("#bStats").textContent = t("stats")(r.json); });
  }

  function apply() {
    document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(function (el) { var v = t(el.getAttribute("data-i18n")); if (typeof v === "string") el.textContent = v; });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-i18n-ph")); });
    $("#langBtn").textContent = lang === "ar" ? "EN" : "عربي";
    document.title = (lang === "ar" ? "واجهة اختبار الـ API" : "API console") + " | " + (lang === "ar" ? "نموذج من مارفالك" : "A Marfalk sample");
    var np = $("#nPri"), v = np.value || "med"; np.innerHTML = ""; ["low", "med", "high"].forEach(function (k) { var o = document.createElement("option"); o.value = k; o.textContent = t(k); np.appendChild(o); }); np.value = v;
    var bf = $("#bf"), cv = bf.value || "all"; bf.innerHTML = ""; [["all", "all"], ["open", "open"], ["done", "doneF"]].forEach(function (a) { var o = document.createElement("option"); o.value = a[0]; o.textContent = t(a[1]); bf.appendChild(o); }); bf.value = cv;
    renderEps(); curlOf(); refresh();
  }
  $("#send").addEventListener("click", send);
  ["method", "path", "body"].forEach(function (id) { $("#" + id).addEventListener("input", curlOf); });
  $("#path").addEventListener("keydown", function (e) { if (e.key === "Enter") send(); });
  $("#reset").addEventListener("click", function () { window.TasksAPI.reset(); refresh(); $("#status").textContent = t("resetDone"); $("#status").className = "status ok"; });
  $("#langBtn").addEventListener("click", function () { lang = lang === "ar" ? "en" : "ar"; localStorage.setItem("mf_tasks_lang", lang); apply(); });
  $("#bq").addEventListener("input", refresh); $("#bf").addEventListener("change", refresh);
  $("#addForm").addEventListener("submit", function (e) {
    e.preventDefault(); var body = { title: $("#nTitle").value, priority: $("#nPri").value }; if ($("#nDue").value) body.due = $("#nDue").value;
    window.TasksAPI.request("POST", "/api/tasks", body).then(function (r) { $("#addErr").textContent = r.status === 201 ? "" : r.json.error; if (r.status === 201) { $("#nTitle").value = ""; } show(r, "POST", "/api/tasks"); refresh(); });
  });
  $("#year").textContent = new Date().getFullYear();
  $("#body").value = EX[3][2]; $("#method").value = "POST"; $("#path").value = "/api/tasks";
  apply();
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: 0.05 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else $$(".reveal").forEach(function (el) { el.classList.add("in"); });
})();
