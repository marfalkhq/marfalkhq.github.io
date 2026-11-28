"""Demo support-bot API (standard library only).
Run: python3 server.py   then POST /api/chat {"text": "..."}  or GET /api/order/RH-1042
All data in kb.json is invented."""
import json, re, os
from http.server import BaseHTTPRequestHandler, HTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = json.load(open(os.path.join(HERE, "kb.json"), encoding="utf-8"))

def norm(s):
    s = s.lower()
    s = re.sub("[\u064B-\u065F\u0670\u0640]", "", s)
    for a, b in (("أ", "ا"), ("إ", "ا"), ("آ", "ا"), ("ى", "ي"), ("ة", "ه")):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s-]", " ", s)).strip()

def answer(text):
    n, lang = norm(text), ("ar" if re.search("[\u0600-\u06FF]", text) else "en")
    m = re.search(r"RH-?\s?(\d{3,5})", text.upper())
    if m:
        o = DATA["orders"].get("RH-" + m.group(1))
        return {"lang": lang, "intent": "order", "answer": o[lang] if o else None, "found": bool(o)}
    best, score = None, 0
    for e in DATA["kb"]:
        sc = 0
        for l in ("ar", "en"):
            for kw in e[l]["k"]:
                k = norm(kw)
                if k and k in n:
                    sc += 1 + min(len(k), 10) / 10
        if sc > score:
            best, score = e, sc
    if score >= 1:
        return {"lang": lang, "intent": best["id"], "answer": best[lang]["a"]}
    return {"lang": lang, "intent": "fallback", "answer": None}

class H(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        m = re.match(r"/api/order/(RH-\d+)", self.path)
        if m: o = DATA["orders"].get(m.group(1)); return self._send(200 if o else 404, o or {"error": "not found"})
        self._send(200, {"ok": True, "topics": [e["id"] for e in DATA["kb"]]})
    def do_POST(self):
        if self.path != "/api/chat": return self._send(404, {"error": "not found"})
        n = int(self.headers.get("Content-Length", 0))
        try: text = json.loads(self.rfile.read(n))["text"]
        except Exception: return self._send(400, {"error": "send JSON like {\"text\": \"...\"}"})
        self._send(200, answer(str(text)[:500]))

if __name__ == "__main__":
    HTTPServer(("127.0.0.1", 8080), H).serve_forever()
