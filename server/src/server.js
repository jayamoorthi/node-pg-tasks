import express from "express";
import { pool } from "./db.js";
import tasksRouter from "./routes/tasks.js";

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get("/api/health", async (_req, res, next) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok" });
    } catch (err) {
        next(err);
    }
});

app.use("/api/tasks", tasksRouter);

app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
});

const server = app.listen(port, "0.0.0.0", () => {
    console.log(`API listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
        server.close(async () => {
            await pool.end();
            process.exit(0);
        });
    });
}