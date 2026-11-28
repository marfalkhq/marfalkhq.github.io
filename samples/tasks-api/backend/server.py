"""Tasks API (standard library only), same routes and rules as assets/api.js.
Run: python3 server.py  -> http://localhost:8083
GET /api/health, /api/stats, /api/tasks?done=&priority=&q=&sort=&page=&limit=
POST /api/tasks, GET|PATCH|DELETE /api/tasks/<id>. Data is in memory and invented."""
import json, re, datetime
from urllib.parse import urlparse, parse_qs
from http.server import BaseHTTPRequestHandler, HTTPServer

TASKS = [
    {"id": 1, "title": "Clean the customers sheet", "done": True, "priority": "med", "due": None, "tags": ["data"]},
    {"id": 2, "title": "Build the landing page", "done": False, "priority": "high", "due": None, "tags": ["web"]},
    {"id": 3, "title": "Reply to the supplier quote", "done": False, "priority": "low", "due": None, "tags": []},
]
NEXT = [4]
PRI = ["low", "med", "high"]; RANK = {p: i for i, p in enumerate(PRI)}

def validate(b, partial):
    out = {}
    if not partial or "title" in b:
        t = str(b.get("title") or "").strip()
        if not t: return None, (400, "title is required")
        if len(t) > 120: return None, (400, "title must be 120 characters or fewer")
        out["title"] = t
    if "priority" in b:
        if b["priority"] not in PRI: return None, (400, "priority must be one of low, med, high")
        out["priority"] = b["priority"]
    if "due" in b:
        if b["due"] is not None and not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(b["due"])): return None, (400, "due must be YYYY-MM-DD or null")
        out["due"] = b["due"]
    if "tags" in b:
        g = b["tags"]
        if not isinstance(g, list) or len(g) > 5 or any(not isinstance(x, str) or not x.strip() for x in g): return None, (400, "tags must be up to 5 non-empty strings")
        out["tags"] = [x.strip().lower() for x in g]
    if "done" in b:
        if not isinstance(b["done"], bool): return None, (400, "done must be true or false")
        out["done"] = b["done"]
    return out, None

def route(method, url, body):
    u = urlparse(url); p = u.path.rstrip("/"); q = {k: v[0] for k, v in parse_qs(u.query).items()}
    if p == "/api/health" and method == "GET": return 200, {"status": "ok", "service": "marfalk-sample-tasks-api", "version": "2.0"}
    if p == "/api/stats" and method == "GET":
        d = sum(t["done"] for t in TASKS); today = datetime.date.today().isoformat()
        return 200, {"total": len(TASKS), "done": d, "open": len(TASKS) - d, "overdue": sum(1 for t in TASKS if not t["done"] and t["due"] and t["due"] < today)}
    if p == "/api/tasks" and method == "GET":
        r = list(TASKS)
        if "done" in q:
            if q["done"] not in ("true", "false"): return 400, {"error": "done must be true or false"}
            r = [t for t in r if str(t["done"]).lower() == q["done"]]
        if "priority" in q:
            if q["priority"] not in PRI: return 400, {"error": "priority must be one of low, med, high"}
            r = [t for t in r if t["priority"] == q["priority"]]
        if q.get("q"): r = [t for t in r if q["q"].lower() in (t["title"] + " " + " ".join(t["tags"])).lower()]
        s = q.get("sort", "id")
        if s not in ("id", "-id", "priority", "due"): return 400, {"error": "sort must be id, -id, priority or due"}
        key = {"id": lambda t: t["id"], "-id": lambda t: -t["id"], "priority": lambda t: (-RANK[t["priority"]], t["id"]), "due": lambda t: (t["due"] or "9999", t["id"])}[s]
        r.sort(key=key)
        try: lim, pg = int(q.get("limit", 20)), int(q.get("page", 1))
        except ValueError: return 400, {"error": "limit must be 1-50 and page 1 or more"}
        if not (1 <= lim <= 50 and pg >= 1): return 400, {"error": "limit must be 1-50 and page 1 or more"}
        return 200, {"tasks": r[(pg - 1) * lim: pg * lim], "count": len(r), "page": pg, "pages": max(1, -(-len(r) // lim))}
    if p == "/api/tasks" and method == "POST":
        f, e = validate(body or {}, False)
        if e: return e[0], {"error": e[1]}
        t = {"id": NEXT[0], "title": f["title"], "done": False, "priority": f.get("priority", "med"), "due": f.get("due"), "tags": f.get("tags", [])}
        NEXT[0] += 1; TASKS.append(t); return 201, t
    m = re.fullmatch(r"/api/tasks/(\d+)", p)
    if m:
        t = next((x for x in TASKS if x["id"] == int(m.group(1))), None)
        if not t: return 404, {"error": "task not found"}
        if method == "GET": return 200, t
        if method == "DELETE": TASKS.remove(t); return 204, None
        if method == "PATCH":
            b = body or {}
            if not b: t["done"] = not t["done"]; return 200, t
            f, e = validate(b, True)
            if e: return e[0], {"error": e[1]}
            t.update(f); return 200, t
        return 405, {"error": "method not allowed"}
    return 404, {"error": "no such route" if p.startswith("/api/") else "not found"}

class H(BaseHTTPRequestHandler):
    def _do(self, method):
        body = None
        n = int(self.headers.get("Content-Length") or 0)
        if n:
            try: body = json.loads(self.rfile.read(n))
            except Exception: return self._send(400, {"error": "body is not valid JSON"})
        self._send(*route(method, self.path, body))
    def _send(self, code, obj):
        b = b"" if obj is None else json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    do_GET = lambda s: s._do("GET"); do_POST = lambda s: s._do("POST"); do_PATCH = lambda s: s._do("PATCH"); do_DELETE = lambda s: s._do("DELETE")

if __name__ == "__main__": HTTPServer(("127.0.0.1", 8083), H).serve_forever()
