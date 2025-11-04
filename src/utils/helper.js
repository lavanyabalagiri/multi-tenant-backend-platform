import { Asset ,Anomaly ,MasterAsset } from "../models/index.js";
import { fn, col } from "sequelize";

export const getDistinctAssetIds = async (req, res) => {
  try {
    const assets = await Asset.findAll({
      attributes: [[fn("DISTINCT", col("asset_id")), "asset_id"]],
      raw: true,
    });

    const assetIds = assets.map((a) => a.asset_id);

    res.json({
      status: 200,
      message: "Success",
      data: assetIds,
    });
  } catch (err) {
    console.error("Error fetching asset IDs:", err);
    res.status(500).json({
      status: 500,
      message: "Error fetching asset IDs",
      error: err.message,
    });
  }
};
