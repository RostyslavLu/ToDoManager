import app from "./app.js";
import { initDb } from "./db.js";
import dotenv from "dotenv";
dotenv.config();

const PORT = process.env.PORT || 5000;
// Initialize DB (creates tables if missing) then start server
initDb()
    .catch(() => { })
    .finally(() => {
        app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    });