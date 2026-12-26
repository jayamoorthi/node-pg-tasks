



 Start and verify

1. Build and launch all three containers from node-pg-tasks:powershell
docker compose up --build -d
docker compose ps
Use code with caution.
2. Open http://localhost:5173 in your browser to add, toggle, and delete tasks through the React UI, or hit http://localhost:3000/api/tasks directly to inspect the JSON API.
3. Stop everything with docker compose down (keep -v off to preserve pg_data; use docker compose down -v only when you want sql/schema.sql to run from scratch).
