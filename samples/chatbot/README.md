# Hadir: support assistant demo

A demo project by Marfalk. "Hadir" and the store "Rayhana" are invented, and all orders and answers are made-up sample data.

- `index.html`, `assets/`: the chat interface. It matches questions against a small knowledge base (Arabic and English, with Arabic text normalization), looks up demo orders (RH-1042 to RH-1044), and walks through a handoff form (name, Egyptian phone, issue). The knowledge base is editable on the page and saved in the browser only.
- `backend/server.py`: the same matching logic as a small HTTP API using only the Python standard library. `python3 backend/server.py`, then `POST /api/chat`.
- `backend/kb.json`: the knowledge base and demo orders.
