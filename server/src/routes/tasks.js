import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

// CREATE - POST /api/tasks
router.post("/", async (req, res, next) => {
    try {
        const title = req.body?.title?.trim();
        if (!title) {
            return res.status(400).json({ error: "title is required" });
        }

        const { rows } = await pool.query(
            "INSERT INTO tasks (title, done) VALUES ($1, $2) RETURNING *",
            [title, Boolean(req.body?.done)]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// READ ALL - GET /api/tasks
router.get("/", async (_req, res, next) => {
    try {
        const { rows } = await pool.query(
            "SELECT * FROM tasks ORDER BY created_at DESC, id DESC"
        );
        res.json(rows);
    } catch (err) {
        next(err);
    }
});

// READ ONE - GET /api/tasks/:id
router.get("/:id", async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task id" });
        }

        const { rows } = await pool.query("SELECT * FROM tasks WHERE id = $1", [id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// UPDATE - PATCH /api/tasks/:id
router.patch("/:id", async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task id" });
        }

        const fields = [];
        const values = [];

        if (typeof req.body?.title === "string") {
            const trimmed = req.body.title.trim();
            if (!trimmed) {
                return res.status(400).json({ error: "title cannot be empty" });
            }
            values.push(trimmed);
            fields.push(`title = $${values.length}`);
        }

        if (typeof req.body?.done === "boolean") {
            values.push(req.body.done);
            fields.push(`done = $${values.length}`);
        }

        if (fields.length === 0) {
            return res.status(400).json({ error: "No valid fields to update" });
        }

        values.push(id);
        const { rows } = await pool.query(
            `UPDATE tasks SET ${fields.join(", ")} WHERE id = $${values.length} RETURNING *`,
            values
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
});

// DELETE - DELETE /api/tasks/:id
router.delete("/:id", async (req, res, next) => {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({ error: "Invalid task id" });
        }

        const { rowCount } = await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
        if (rowCount === 0) {
            return res.status(404).json({ error: "Task not found" });
        }
        res.status(204).send();
    } catch (err) {
        next(err);
    }
});

export default router;