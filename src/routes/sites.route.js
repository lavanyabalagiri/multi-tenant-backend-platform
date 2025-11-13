import express from "express";
import { getSitesByUser } from "../controllers/site.controller.js";

const router = express.Router();

// GET /site/:user_id
router.get("/:user_id", getSitesByUser);

export default router;
