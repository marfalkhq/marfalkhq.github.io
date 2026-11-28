"""
Sample backend API by Marfalk - a small tasks service.

A minimal REST API built with Flask. Data lives in memory, so restarting
the server resets it. A real project would use a database.
"""
from flask import Flask, jsonify, request, abort

app = Flask(__name__)

TASKS = [
    {"id": 1, "title": "Clean the customers sheet", "done": True},
    {"id": 2, "title": "Build the landing page", "done": False},
]
NEXT_ID = 3


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "marfalk-sample-tasks-api"})


@app.get("/api/tasks")
def list_tasks():
    return jsonify({"tasks": TASKS, "count": len(TASKS)})


@app.post("/api/tasks")
def create_task():
    global NEXT_ID
    body = request.get_json(silent=True) or {}
    title = (body.get("title") or "").strip()
    if not title:
        abort(400, description="title is required")
    task = {"id": NEXT_ID, "title": title, "done": False}
    NEXT_ID += 1
    TASKS.append(task)
    return jsonify(task), 201


@app.patch("/api/tasks/<int:task_id>")
def toggle_task(task_id):
    task = next((t for t in TASKS if t["id"] == task_id), None)
    if task is None:
        abort(404, description="task not found")
    task["done"] = not task["done"]
    return jsonify(task)


@app.delete("/api/tasks/<int:task_id>")
def delete_task(task_id):
    task = next((t for t in TASKS if t["id"] == task_id), None)
    if task is None:
        abort(404, description="task not found")
    TASKS.remove(task)
    return jsonify({"deleted": task_id})


@app.errorhandler(400)
@app.errorhandler(404)
def handle_error(err):
    return jsonify({"error": err.description}), err.code


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
