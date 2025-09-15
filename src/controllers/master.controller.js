import {Asset, AssetType, MasterAsset } from "../models/index.js";
import { fn, col, Op, where, cast } from "sequelize";

const buildMasterFilters = (query) => {
  const {
    site_ids,
    asset_ids,
    minChainageValue,
    maxChainageValue,
    periodFrom,
    periodTo,
    isShoulderMedian,
    chainageRange,
    issueType,
    isDayNight,
    master_id,
    category_ids,
    serviceLane,
  } = query;

  let whereClause = {};

  // ---- site_ids ----
  if (site_ids) {
    whereClause.site_id = { [Op.in]: site_ids.split(",").map(Number) };
  }

  // ---- asset_ids ----
  if (asset_ids) {
    whereClause.asset_id = { [Op.in]: asset_ids.split(",").map(Number) };
  }

  // ---- category_ids ----
  if (category_ids) {
    whereClause.category_id = { [Op.in]: category_ids.split(",").map(Number) };
  }

  // ---- min/max chainage ----
  if (minChainageValue && maxChainageValue) {
    whereClause[Op.and] = [
      where(cast(col("chainage"), "FLOAT"), {
        [Op.between]: [Number(minChainageValue), Number(maxChainageValue)],
      }),
    ];
  }

  // ---- chainageRange ----
  if (chainageRange) {
    const ranges = JSON.parse(chainageRange); // e.g. [[0,100],[200,300]]
    whereClause[Op.or] = ranges.map(([min, max]) =>
      where(cast(col("chainage"), "FLOAT"), { [Op.between]: [min, max] })
    );
  }

  // ---- Shoulder/Median ----
  if (isShoulderMedian) {
    const lhs_rhs_filter =
      String(isShoulderMedian).toLowerCase() === "shoulder" ? 1 : 2;
    whereClause.lhs_rhs = lhs_rhs_filter;
  }

  // ---- Issue type ----
//   if (issueType) {
//     whereClause.remark = { [Op.in]: issueType.split(",") };
//   }

  // ---- Day/Night ----
//   if (isDayNight) {
//     const day_types =
//       String(isDayNight).toLowerCase() === "day"
//         ? ["linear", "fixed", "lane"]
//         : ["night", ""];
//     whereClause.algorithm = { [Op.in]: day_types };
//   }

  // ---- Master ID ----
  if (master_id) {
    whereClause.row_id = master_id;
  }

  // ---- Period ----
//   if (periodFrom && periodTo) {
//     whereClause.video_date = { [Op.between]: [periodFrom, periodTo] };
//   }

  // ---- Service Lane ----
  if (serviceLane) {
    if (serviceLane === "SERVICE_LANE") {
      whereClause.road = "sr";
    } else if (serviceLane === "MCW") {
      whereClause.road = "mcw";
    }
  }

  return whereClause;
};

export const getMaster = async (req, res) => {
  try {
    const masterWhere = buildMasterFilters(req.query);

    const masterCounts = await MasterAsset.findAll({
      attributes: ["asset_id", [fn("COUNT", col("id")), "asset_count"]],
      where: { ...masterWhere, deleted: false },
      group: ["asset_id"],
      raw: true,
    });

    const masterMap = {};
    masterCounts.forEach((row) => {
      masterMap[row.asset_id] = Number(row.asset_count);
    });

    const assetIds = Object.keys(masterMap);
    const assetResults = await Asset.findAll({
      where: { asset_id: assetIds },
      attributes: ["asset_id", "asset_name", "asset_type"],
      include: [{ model: AssetType, attributes: ["asset_type_name"] }],
      raw: true,
      nest: true,
    });

    const typeMap = {};
    assetResults.forEach((ar) => {
      const typeId = ar.asset_type;
      const typeName = ar.AssetType?.asset_type_name || "Unknown";

      if (!typeMap[typeId]) {
        typeMap[typeId] = {
          asset_type: typeId,
          asset_type_name: typeName,
          assets: [],
        };
      }

      typeMap[typeId].assets.push({
        asset_id: ar.asset_id,
        asset_name: ar.asset_name,
        value: 0,
        asset_count: masterMap[ar.asset_id] || 0,
      });
    });

    const totalCountResult = await MasterAsset.findOne({
      attributes: [[fn("COUNT", col("id")), "total"]],
      where: { ...masterWhere, deleted: false },
      raw: true,
    });
    const totalRecords = Number(totalCountResult?.total || 0);

    res.json({
      responseData: [
        {
          records: Object.values(typeMap),
          total_records: totalRecords,
        },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    });
  } catch (err) {
    console.error("Error in getMaster:", err);
    res.status(500).json({
      responseData: [],
      responseStatus: {
        responseMessage: err.message,
        statusCode: 500,
        statusDescription: "Error",
      },
    });
  }
};

export const getMasterDetails = async (req, res) => {
  try {
    const masterWhere = buildMasterFilters(req.query);

    const masterResults = await MasterAsset.findAll({
      where: { ...masterWhere, deleted: false },
      attributes: [
        "row_id",
        "asset_id",
        "category_id",
        "chainage",
        "lhs_rhs",
        "image_path",
        "latitude",
        "longitude",
        "equipment_id",
      ],
      raw: true,
    });

    res.json({
      responseData: [
        {
          records: masterResults,
          total_records: masterResults.length,
        },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    });
  } catch (err) {
    console.error("Error in getMasterDetails:", err);
    res.status(500).json({
      responseData: [],
      responseStatus: {
        responseMessage: err.message,
        statusCode: 500,
        statusDescription: "Error",
      },
    });
  }
};
