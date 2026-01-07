import { fn, col, Op } from "sequelize";
import { getClientModels, Asset } from "../models/index.js";

export const getDistinctAssetIds = async (req, res) => {
  try {
    const dbName = req.user.db_name;
    const { MasterAsset } = getClientModels(dbName);

    const anomalyAssets = await MasterAsset.findAll({
      attributes: [[fn("DISTINCT", col("asset_id")), "asset_id"]],
      raw: true,
    });

    const assetIds = anomalyAssets
      .map(a => a.asset_id)
      .filter(Boolean);

    // If no anomalies, return empty
    if (assetIds.length === 0) {
      return res.json({
        status: 200,
        message: "Success",
        data: [],
      });
    }

    const assets = await Asset.findAll({
      attributes: [
        "asset_id",
        "asset_name",
      ],
      where: {
        asset_id: {
          [Op.in]: assetIds,
        },
      },
      raw: true,
    });

    assets.sort((a, b) => a.asset_id - b.asset_id);

    res.json({
      status: 200,
      message: "Success",
      data: assets,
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
