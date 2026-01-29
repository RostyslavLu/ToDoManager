import express from "express";
import { getColumns, createColumn } from "../controllers/columnController.js";

const router = express.Router();

router.get("/", getColumns);
router.post("/", createColumn);

export default router;
