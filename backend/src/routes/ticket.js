import { Router } from "express";
import pool from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["open", "in_progress", "closed"];

function mapTicket(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    description: row.description,
    priority: row.priority,
    status: row.status,
    createdAt: row.created_at,
  };
}

router.post("/", async (req, res) => {
  const { name, email, subject, description, priority = "medium" } = req.body;

  if (!name.trim() || !email.trim() || !subject.trim() || !description.trim()) {
    return res
      .status(404)
      .json({ error: "Name, email, subject, and description are required" });
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(404).json({ error: "Invalid priority" });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO tickets (name, email, subject, description, priority)
            VALUES (?,?,?,?,?)`,
      [name.trim(), email.trim(), subject.trim(), description.trim(), priority],
    );

    const [rows] = await pool.execute("SELECT * FROM tickets WHERE id = ?", [
      result.insertId,
    ]);
    res.status(201).json(mapTicket(rows[0]));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create ticket" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  const { search } = req.query;
  const conditions = [];
  const params = [];

  if (search) {
    conditions.push("(name LIKE ? OR subject LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const [rows] = await pool.execute(
      `SELECT * FROM tickets ${where} ORDER BY created_at`,
      params,
    );
    res.status(200).json(rows.map(mapTicket));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch tickets" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!VALID_STATUSES.includes(status)) {
    return res.status(404).json({ error: "Invalid status" });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE tickets SET status = ? WHERE id = ?`,
      [status, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    const [rows] = await pool.execute("SELECT * FROM tickets WHERE id = ?", [
      id,
    ]);

    res.status(202).json(mapTicket(rows[0]));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update ticket" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute("DELETE FROM tickets WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete ticket" });
  }
});

export default router;
