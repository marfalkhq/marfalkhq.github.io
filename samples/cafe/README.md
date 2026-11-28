# Qahwa Corner: cafe landing page demo

A demo project by Marfalk. The cafe, menu, prices and orders are invented.

- `index.html`, `assets/`: a bilingual (Arabic/English, RTL/LTR) landing page with an animated hero, a filterable menu, a cart drawer with quantities, delivery fee by area, an "open now" indicator computed in Cairo time, and order validation (Egyptian phone, minimum order). Orders are stored in the browser only.
- `backend/server.py`: an order API (standard library Python) that re-prices every order on the server and validates input.
