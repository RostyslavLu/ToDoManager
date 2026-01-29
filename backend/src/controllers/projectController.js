import pool from "../db.js";

export const getProjects = async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM projects ORDER BY id");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching projects:", err.message);
    res.status(500).json({ message: "Error fetching projects" });
  }
};

export const createProject = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Project name is required" });
    }
    const { rows } = await pool.query(
      "INSERT INTO projects (name) VALUES ($1) RETURNING *",
      [name.trim()]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error creating project:", err.message);
    res.status(500).json({ message: "Error creating project" });
  }
};
