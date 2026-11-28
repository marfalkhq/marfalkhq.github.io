"""Tayyar pricing API - sample backend code for the Marfalk delivery-calculator demo.

A tiny Flask service that mirrors the frontend's pricing rules so the demo can
run against a real HTTP API as well as fully client-side. All zones, distances
and rates are INVENTED demo data.

Run locally:
    pip install -r requirements.txt
    python app.py            # serves on http://127.0.0.1:5000

Endpoints:
    GET  /api/health         -> {"status": "ok"}
    GET  /api/zones          -> zone list + vehicles + surcharges
    POST /api/quote          -> itemized quote   (see payload example below)

POST /api/quote payload:
    {
      "from": "nasr", "to": "maadi",
      "stops": ["abbasia"],            # optional, max 3
      "vehicle": "bike",               # bike | car | van
      "weight": 2.5,                   # kg
      "express": false, "fragile": false, "cod": false
    }
"""
import json
import os
import math
from flask import Flask, jsonify, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RATES_PATH = os.path.join(BASE_DIR, "..", "rates.json")

with open(RATES_PATH, encoding="utf-8") as f:
    RATES = json.load(f)

app = Flask(__name__)

ZONE_IDS = {z["id"] for z in RATES["zones"]}


def compute_quote(payload):
    """Shared pricing logic. Raises ValueError on bad input."""
    src = payload.get("from")
    dst = payload.get("to")
    stops = payload.get("stops") or []
    vehicle_id = payload.get("vehicle", "bike")
    weight = float(payload.get("weight", 1))

    if src not in ZONE_IDS or dst not in ZONE_IDS:
        raise ValueError("unknown zone")
    if any(s not in ZONE_IDS for s in stops):
        raise ValueError("unknown stop zone")
    if len(stops) > RATES["max_extra_stops"]:
        raise ValueError("too many stops")
    if vehicle_id not in RATES["vehicles"]:
        raise ValueError("unknown vehicle")

    v = RATES["vehicles"][vehicle_id]
    weight = max(0.5, min(weight, v["max_kg"]))

    legs = [src] + list(stops) + [dst]
    km = 0.0
    for a, b in zip(legs, legs[1:]):
        km += RATES["matrix"][a][b]
    km = round(km, 1)

    base = v["base"]
    dist = km * v["per_km"]
    w_extra = max(0.0, weight - v["included_kg"]) * v["extra_kg"]
    stops_fee = len(stops) * RATES["extra_stop_fee"]
    sub1 = base + dist + w_extra + stops_fee
    express = sub1 * RATES["express_pct"] / 100 if payload.get("express") else 0.0
    fragile = RATES["fragile_fee"] if payload.get("fragile") else 0.0
    sub2 = sub1 + express + fragile
    cod = max(RATES["cod_min"], sub2 * RATES["cod_pct"] / 100) if payload.get("cod") else 0.0
    total = int(round((sub2 + cod) / RATES["round_to"]) * RATES["round_to"])

    minutes = RATES["prep_minutes"] + (km / v["speed"]) * 60 + len(stops) * RATES["per_stop_minutes"]
    eta_a = int(math.ceil(minutes / 5.0) * 5)

    return {
        "km": km,
        "currency": "EGP",
        "breakdown": {
            "base": round(base, 2),
            "distance": round(dist, 2),
            "extra_weight": round(w_extra, 2),
            "extra_stops": round(stops_fee, 2),
            "express": round(express, 2),
            "fragile": round(fragile, 2),
            "cod": round(cod, 2),
        },
        "total": total,
        "eta_minutes": [eta_a, eta_a + 20],
    }


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/zones")
def zones():
    return jsonify({
        "zones": RATES["zones"],
        "vehicles": RATES["vehicles"],
        "surcharges": {
            "extra_stop_fee": RATES["extra_stop_fee"],
            "max_extra_stops": RATES["max_extra_stops"],
            "express_pct": RATES["express_pct"],
            "fragile_fee": RATES["fragile_fee"],
            "cod_pct": RATES["cod_pct"],
            "cod_min": RATES["cod_min"],
        },
    })


@app.post("/api/quote")
def quote():
    payload = request.get_json(silent=True) or {}
    try:
        return jsonify(compute_quote(payload))
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
