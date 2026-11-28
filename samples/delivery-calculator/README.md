# تيّار — حاسبة أسعار التوصيل / Tayyar delivery quote app

A Marfalk sample project. Tayyar is an imaginary courier; every zone,
distance, price and time here is invented demo data.

## What's inside

| Path | What it is |
| --- | --- |
| `index.html` + `assets/` | The full web app: bilingual (Arabic/English, RTL/LTR), multi-stop route builder, vehicle + weight + extras, live itemized quote, saved quotes (browser storage), printable quote sheet. No dependencies, works as plain static files. |
| `rates.json` | The single source of truth for zones, the distance matrix and the rate card. Frontend and backend both read this file. |
| `backend/` | Sample backend code: a small Flask API (`/api/zones`, `/api/quote`, `/api/health`) implementing the same pricing rules, so the demo can also run against a real HTTP service. |

## Run it

Static frontend: open `index.html` over any static server (or just deploy the
folder as-is).

Backend (optional):

```bash
cd backend
pip install -r requirements.txt
python app.py
# POST http://127.0.0.1:5000/api/quote
# {"from":"nasr","to":"maadi","vehicle":"bike","weight":2.5}
```

## Notes

- Honest labeling: the UI carries a visible "demo / بيانات مختلقة" disclaimer.
- No personal data, no tracking, no external calls besides Google Fonts.
