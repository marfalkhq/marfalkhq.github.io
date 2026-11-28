# Tasks API and console demo

A demo project by Marfalk. All data is invented.

- `index.html`, `assets/`: an interactive API console. Pick or write a request, send it, and read the status, headers, body and timing. It also shows the equivalent curl command and keeps a request history. A task board sits on top of the same API (add, filter, search, complete, delete). The service runs inside the page (`assets/api.js`) and stores data in the browser only.
- `backend/server.py`: the same routes and validation as a standard-library Python server (`python3 backend/server.py`, port 8083).

Routes: `GET /api/health`, `GET /api/stats`, `GET /api/tasks` (filters `done`, `priority`, `q`, sorting, pagination), `POST /api/tasks`, `GET|PATCH|DELETE /api/tasks/<id>`.
