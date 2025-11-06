import { Asset } from "../models/index.js";
import { fn, col } from "sequelize";

export const getDistinctAssetIds = async (req, res) => {
  try {
    const assets = await Asset.findAll({
      attributes: [
        [fn("DISTINCT", col("asset_id")), "asset_id"],
        "asset_name",
      ],
      raw: true,
    });

    // Optional: remove duplicates, keep unique asset_id
    const uniqueAssets = Object.values(
      assets.reduce((acc, cur) => {
        if (!acc[cur.asset_id]) acc[cur.asset_id] = cur;
        return acc;
      }, {})
    );

    // Sort ascending by asset_id
    uniqueAssets.sort((a, b) => a.asset_id - b.asset_id);

    res.json({
      status: 200,
      message: "Success",
      data: uniqueAssets,
    });
  } catch (err) {
    console.error("Error fetching assets:", err);
    res.status(500).json({
      status: 500,
      message: "Error fetching assets",
      error: err.message,
    });
  }
};
