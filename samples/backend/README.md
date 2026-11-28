# Sample tasks API (backend) - Marfalk

A minimal REST API sample, showing the backend side of our work: clean routes,
JSON in and out, proper status codes, and input validation.

Sample project by Marfalk. Data is kept in memory and resets on restart.

## Run it

```bash
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

The API listens on http://127.0.0.1:5000

## Endpoints

| Method | Path             | What it does                    |
| ------ | ---------------- | ------------------------------- |
| GET    | /api/health      | Service status check            |
| GET    | /api/tasks       | List all tasks                  |
| POST   | /api/tasks       | Add a task: `{"title": "..."}`  |
| PATCH  | /api/tasks/<id>  | Toggle a task done/undone       |
| DELETE | /api/tasks/<id>  | Delete a task                   |

## Try it

```bash
curl http://127.0.0.1:5000/api/tasks
curl -X POST http://127.0.0.1:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Prepare the catalog"}'
curl -X PATCH http://127.0.0.1:5000/api/tasks/2
```

## What a real project adds

A database instead of memory, user accounts and permissions, logging,
tests, and deployment on a server or a managed platform.
