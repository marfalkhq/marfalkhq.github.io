/* In-page task service. Same routes and rules as backend/server.py (invented data, kept in this browser only).
   api(method, path, body) -> Promise<{status, headers, json}> */
(function () {
  "use strict";
  var KEY = "mf_tasks_db";
  var SEED = [
    { id: 1, title: "Clean the customers sheet", done: true, priority: "med", due: null, tags: ["data"] },
    { id: 2, title: "Build the landing page", done: false, priority: "high", due: null, tags: ["web"] },
    { id: 3, title: "Reply to the supplier quote", done: false, priority: "low", due: null, tags: [] }
  ];
  var db;
  function load() { try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; } if (!db) db = { next: 4, tasks: JSON.parse(JSON.stringify(SEED)) }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  load();
  var PRI = ["low", "med", "high"], PRANK = { low: 0, med: 1, high: 2 };
  function err(status, msg) { return { status: status, json: { error: msg } }; }
  function ok(status, json, extra) { return { status: status, json: json, headers: extra || {} }; }

  function validate(b, partial) {
    var out = {};
    if (!partial || "title" in b) { var t = String(b.title == null ? "" : b.title).trim(); if (!t) return err(400, "title is required"); if (t.length > 120) return err(400, "title must be 120 characters or fewer"); out.title = t; }
    if ("priority" in b) { if (PRI.indexOf(b.priority) === -1) return err(400, "priority must be one of low, med, high"); out.priority = b.priority; }
    if ("due" in b) { if (b.due !== null && !/^\d{4}-\d{2}-\d{2}$/.test(String(b.due))) return err(400, "due must be YYYY-MM-DD or null"); out.due = b.due; }
    if ("tags" in b) { if (!Array.isArray(b.tags) || b.tags.length > 5 || b.tags.some(function (x) { return typeof x !== "string" || !x.trim(); })) return err(400, "tags must be up to 5 non-empty strings"); out.tags = b.tags.map(function (x) { return x.trim().toLowerCase(); }); }
    if ("done" in b) { if (typeof b.done !== "boolean") return err(400, "done must be true or false"); out.done = b.done; }
    return { fields: out };
  }

  function route(method, url, body) {
    var u = new URL(url, "http://demo.local"), p = u.pathname.replace(/\/+$/, ""), q = u.searchParams, m;
    if (p === "/api/health" && method === "GET") return ok(200, { status: "ok", service: "marfalk-sample-tasks-api", version: "2.0" });
    if (p === "/api/stats" && method === "GET") {
      var d = db.tasks.filter(function (t) { return t.done; }).length, today = new Date().toISOString().slice(0, 10);
      return ok(200, { total: db.tasks.length, done: d, open: db.tasks.length - d, overdue: db.tasks.filter(function (t) { return !t.done && t.due && t.due < today; }).length });
    }
    if (p === "/api/tasks" && method === "GET") {
      var r = db.tasks.slice();
      if (q.has("done")) { if (["true", "false"].indexOf(q.get("done")) === -1) return err(400, "done must be true or false"); r = r.filter(function (t) { return String(t.done) === q.get("done"); }); }
      if (q.has("priority")) { if (PRI.indexOf(q.get("priority")) === -1) return err(400, "priority must be one of low, med, high"); r = r.filter(function (t) { return t.priority === q.get("priority"); }); }
      if (q.get("q")) { var s = q.get("q").toLowerCase(); r = r.filter(function (t) { return (t.title + " " + t.tags.join(" ")).toLowerCase().indexOf(s) !== -1; }); }
      var sort = q.get("sort") || "id";
      if (["id", "-id", "priority", "due"].indexOf(sort) === -1) return err(400, "sort must be id, -id, priority or due");
      r.sort(function (a, b) { if (sort === "-id") return b.id - a.id; if (sort === "priority") return PRANK[b.priority] - PRANK[a.priority] || a.id - b.id; if (sort === "due") return (a.due || "9999").localeCompare(b.due || "9999") || a.id - b.id; return a.id - b.id; });
      var lim = parseInt(q.get("limit") || "20", 10), pg = parseInt(q.get("page") || "1", 10);
      if (!(lim >= 1 && lim <= 50) || !(pg >= 1)) return err(400, "limit must be 1-50 and page 1 or more");
      var total = r.length;
      return ok(200, { tasks: r.slice((pg - 1) * lim, pg * lim), count: total, page: pg, pages: Math.max(1, Math.ceil(total / lim)) }, { "X-Total-Count": String(total) });
    }
    if (p === "/api/tasks" && method === "POST") {
      var v = validate(body || {}, false); if (!v.fields) return v;
      var task = { id: db.next++, title: v.fields.title, done: false, priority: v.fields.priority || "med", due: v.fields.due || null, tags: v.fields.tags || [] };
      db.tasks.push(task); save(); return ok(201, task, { Location: "/api/tasks/" + task.id });
    }
    if ((m = p.match(/^\/api\/tasks\/(\d+)$/))) {
      var id = parseInt(m[1], 10), t = db.tasks.filter(function (x) { return x.id === id; })[0];
      if (!t) return err(404, "task not found");
      if (method === "GET") return ok(200, t);
      if (method === "DELETE") { db.tasks = db.tasks.filter(function (x) { return x.id !== id; }); save(); return { status: 204, json: null, headers: {} }; }
      if (method === "PATCH") {
        var b = body || {};
        if (!Object.keys(b).length) { t.done = !t.done; save(); return ok(200, t); }
        var v2 = validate(b, true); if (!v2.fields) return v2;
        Object.keys(v2.fields).forEach(function (k) { t[k] = v2.fields[k]; }); save(); return ok(200, t);
      }
      return { status: 405, json: { error: "method not allowed" }, headers: { Allow: "GET, PATCH, DELETE" } };
    }
    if (/^\/api\//.test(p)) return err(404, "no such route");
    return err(404, "not found");
  }

  window.TasksAPI = {
    request: function (method, url, body) {
      return new Promise(function (res) {
        var t0 = performance.now(), out;
        try { out = route(method.toUpperCase(), url, body); } catch (e) { out = err(500, "server error"); }
        setTimeout(function () { out.ms = Math.round(performance.now() - t0 + 8 + Math.random() * 20); out.headers = out.headers || {}; res(out); }, 12);
      });
    },
    reset: function () { localStorage.removeItem(KEY); load(); }
  };
})();
