"""Demo RFQ API for the business-site sample (standard library only). python3 server.py
POST /api/rfq {"company","name","phone","email","items":{"bx1":200}} -> validated, server-priced estimate.
GET /api/products -> the invented catalog. All data is made up."""
import json, re, itertools, os
from http.server import BaseHTTPRequestHandler, HTTPServer
HERE = os.path.dirname(os.path.abspath(__file__))
PRODUCTS = json.load(open(os.path.join(HERE, "products.json"), encoding="utf-8"))
BY_ID = {p["id"]: p for p in PRODUCTS}
PHONE = re.compile(r"^(\+?20)?0?1[0125]\d{8}$"); EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
counter = itertools.count(3001)

def estimate(items):
    s = sum(BY_ID[k]["p"] * q for k, q in items.items())
    d = 0.08 if s > 20000 else 0.05 if s > 8000 else 0
    return s, d, round(s * (1 - d))

def rfq(b):
    if len(str(b.get("company", "")).strip()) < 2 or len(str(b.get("name", "")).strip()) < 2: return 400, {"error": "company/name"}
    if not PHONE.match(re.sub(r"[\s-]", "", str(b.get("phone", "")))): return 400, {"error": "phone"}
    if not EMAIL.match(str(b.get("email", "")).strip()): return 400, {"error": "email"}
    items = b.get("items") or {}
    if not items: return 400, {"error": "items"}
    for k, q in items.items():
        if k not in BY_ID or not isinstance(q, int) or q < BY_ID[k]["min"]: return 400, {"error": "item " + str(k)}
    s, d, t = estimate(items)
    return 201, {"id": "RFQ-%d" % next(counter), "subtotal": s, "discount": d, "estimate": t, "reply_within_hours": 48}

class H(BaseHTTPRequestHandler):
    def _j(self, code, obj):
        x = json.dumps(obj, ensure_ascii=False).encode(); self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8"); self.send_header("Content-Length", str(len(x))); self.end_headers(); self.wfile.write(x)
    def do_GET(self): self._j(200, PRODUCTS) if self.path == "/api/products" else self._j(404, {"error": "not found"})
    def do_POST(self):
        if self.path != "/api/rfq": return self._j(404, {"error": "not found"})
        try: self._j(*rfq(json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))))
        except Exception: self._j(400, {"error": "bad json"})

if __name__ == "__main__": HTTPServer(("127.0.0.1", 8082), H).serve_forever()
