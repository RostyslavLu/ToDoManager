import pkg from "pg";
import dotenv from "dotenv";
dotenv.config();

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const initDb = async () => {
  try {
    await pool.query(
      `CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL
      )`
    );
    await pool.query(
      `CREATE TABLE IF NOT EXISTS tasks (
         id SERIAL PRIMARY KEY,
         project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
         title TEXT NOT NULL,
         description TEXT DEFAULT '',
         status TEXT NOT NULL DEFAULT 'todo',
         created_at TIMESTAMP DEFAULT NOW()
       )`
    );
    // Ensure status & project_id columns exist for legacy schemas
    await pool.query(
      `ALTER TABLE IF EXISTS tasks
       ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'todo'`
    );
    await pool.query(
      `ALTER TABLE IF EXISTS tasks
       ADD COLUMN IF NOT EXISTS project_id INTEGER`
    );
    // Ensure position column exists and is not null with a default
    await pool.query(
      `ALTER TABLE IF EXISTS tasks
       ADD COLUMN IF NOT EXISTS position INTEGER`
    );
    await pool.query(
      `ALTER TABLE tasks
       ALTER COLUMN position SET DEFAULT 0`
    );
    await pool.query(
      `UPDATE tasks SET position = 0 WHERE position IS NULL`
    );
    await pool.query(
      `ALTER TABLE tasks
       ALTER COLUMN position SET NOT NULL`
    );
    // Backfill project_id from columns table if present (legacy schema)
    try {
      const { rows: regRows } = await pool.query(
        "SELECT to_regclass('public.columns') AS reg"
      );
      const hasColumns = !!regRows?.[0]?.reg;
      if (hasColumns) {
        await pool.query(
          `UPDATE tasks t
           SET project_id = c.project_id
           FROM columns c
           WHERE t.column_id = c.id AND t.project_id IS NULL`
        );
      }
    } catch (migErr) {
      // Ignore migration errors; continue startup
      console.warn("Project_id backfill skipped:", migErr.message);
    }
    console.log("Database initialized: ensured projects & tasks tables exist");
  } catch (err) {
    console.error("Database initialization failed:", err.message);
  }
};

export default pool;
