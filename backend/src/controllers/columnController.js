import pool from "../db.js";

export const getColumns = async (req, res) => {
  const { projectId } = req.query;
  const { rows } = await pool.query(
    "SELECT * FROM columns WHERE project_id = $1 ORDER BY position",
    [projectId]
  );
  res.json(rows);
};

export const createColumn = async (req, res) => {
  const { project_id, title, position } = req.body;
  const { rows } = await pool.query(
    "INSERT INTO columns (project_id, title, position) VALUES ($1, $2, $3) RETURNING *",
    [project_id, title, position]
  );
  res.status(201).json(rows[0]);
};
