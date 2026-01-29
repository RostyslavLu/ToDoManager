import pool from "../db.js";

export const getTasks = async (req, res) => {
  try {
    const { projectId, status } = req.query;
    if (!projectId) {
      return res.status(400).json({ message: "projectId is required" });
    }
    let query = "SELECT * FROM tasks WHERE project_id = $1";
    const params = [projectId];
    if (status) {
      query += " AND status = $2";
      params.push(status);
    }
    query += " ORDER BY id";
    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error("Error fetching tasks:", err.message);
    res.status(500).json({ message: "Error fetching tasks" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { project_id, title, description = "", status = "todo" } = req.body;
    if (!project_id || !title?.trim()) {
      return res.status(400).json({ message: "project_id and title are required" });
    }
    const { rows } = await pool.query(
      "INSERT INTO tasks (project_id, title, description, status) VALUES ($1, $2, $3, $4) RETURNING *",
      [project_id, title.trim(), description, status]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error creating task:", err.message);
    res.status(500).json({ message: "Error creating task" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status } = req.body;
    if (!id) return res.status(400).json({ message: "id is required" });

    // Build dynamic update
    const fields = [];
    const values = [];
    let idx = 1;
    if (title !== undefined) {
      fields.push(`title = $${idx++}`);
      values.push(title);
    }
    if (description !== undefined) {
      fields.push(`description = $${idx++}`);
      values.push(description);
    }
    if (status !== undefined) {
      fields.push(`status = $${idx++}`);
      values.push(status);
    }
    if (fields.length === 0) {
      return res.status(400).json({ message: "No fields to update" });
    }
    values.push(id);
    const query = `UPDATE tasks SET ${fields.join(", ")} WHERE id = $${idx} RETURNING *`;
    const { rows } = await pool.query(query, values);
    res.json(rows[0]);
  } catch (err) {
    console.error("Error updating task:", err.message);
    res.status(500).json({ message: "Error updating task" });
  }
};
