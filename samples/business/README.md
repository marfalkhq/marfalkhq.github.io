# Delta Packaging: multi-page business site demo

A demo project by Marfalk. The company, catalog, prices and requests are invented.

- `index.html`, `catalog.html`, `rfq.html`, `about.html` share `assets/`. The catalog has 24 items with search, category filter and sorting. Products go into a request list that is kept across pages. The quote form validates input and shows a volume-discount estimate. Arabic and English, RTL and LTR. Requests are stored in the browser only.
- `backend/server.py`: a standard-library Python API that validates a request and re-prices it on the server. `backend/products.json` is the catalog.
