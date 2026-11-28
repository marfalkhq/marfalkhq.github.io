"""Demo order API for the cafe sample (standard library only). python3 server.py
POST /api/orders {"name","phone","area","items":{"esp":2}} -> validates, prices on the server, returns an order id.
All products and prices are invented."""
import json, re, itertools
from http.server import BaseHTTPRequestHandler, HTTPServer

PRICES = {"esp": 45, "cap": 65, "lat": 70, "tur": 40, "icl": 75, "cb": 80, "cro": 55, "brw": 60, "hb": 180, "dr": 190, "lr": 210}
FEES = {"maadi": 30, "nasr": 35, "zam": 30, "dok": 40, "giza": 45}
PHONE = re.compile(r"^(\+?20)?0?1[0125]\d{8}$")
counter = itertools.count(2001)
ORDERS = []

def place(body):
    name = str(body.get("name", "")).strip()
    phone = re.sub(r"[\s-]", "", str(body.get("phone", "")))
    area, items = body.get("area"), body.get("items", {})
    if len(name) < 2: return 400, {"error": "name"}
    if not PHONE.match(phone): return 400, {"error": "phone"}
    if area not in FEES: return 400, {"error": "area"}
    sub = 0
    for k, q in items.items():
        if k not in PRICES or not isinstance(q, int) or q < 1 or q > 50: return 400, {"error": "item " + str(k)}
        sub += PRICES[k] * q
    if sub < 100: return 400, {"error": "minimum order is 100"}
    o = {"id": "Q-%d" % next(counter), "subtotal": sub, "delivery": FEES[area], "total": sub + FEES[area]}
    ORDERS.append(o); return 201, o

class H(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/api/orders": code, obj = 404, {"error": "not found"}
        else:
            try: code, obj = place(json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0)))))
            except Exception: code, obj = 400, {"error": "bad json"}
        b = json.dumps(obj).encode(); self.send_response(code)
        self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8081), H).serve_forever()
