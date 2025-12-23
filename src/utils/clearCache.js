import express from "express";
import { clearCache } from "../utils/redisHelper.js";
import { getDistinctAssetIds } from "./helper.js";
import { authenticate } from "./authValidate.js";

const router = express.Router();

router.delete("/clear-cache", async (req, res) => {
  try {
    await clearCache();
    res.json({ message: "Cache cleared successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to clear cache", error: err.message });
  }
});

router.get("/asset_id", authenticate, getDistinctAssetIds);

export default router;
