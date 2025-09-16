// // controllers/anomaly.controller.js
// import { anomaly, asset, assetType } from "../models/index.js";

// export const getAnomaly = async (req, res) => {
//   try {
//     const anomalies = await anomaly.findAll({
//       raw: true, 
//     });

//     const assets = await asset.findAll({
//       include: [{ model: assetType }],
//       raw: true,
//       nest: true,
//     });

//     const assetMap = {};
//     assets.forEach((a) => {
//       assetMap[a.asset_id] = a.AssetType.asset_type_name;
//     });

//     const grouped = {};
//     anomalies.forEach((anomaly) => {
//       const assetTypeName = assetMap[anomaly.asset_id] || "Unknown";
//       if (!grouped[assetTypeName]) {
//         grouped[assetTypeName] = [];
//       }
//       grouped[assetTypeName].push(anomaly);
//     });

//     res.json({
//       success: true,
//       data: grouped,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, error: err.message });
//   }
// };


import { Anomaly, Asset, AssetType, MasterAsset } from "../models/index.js";
import { fn, col, Op, where, cast } from "sequelize";

// ---------------- Helper: Common filter builder ----------------
const buildAnomalyFilters = (query) => {
  const {
    site_ids,
    asset_ids,
    minChainageValue,
    maxChainageValue,
    periodFrom,
    periodTo,
    isUnique,
    isShoulderMedian,
    chainageRange,
    issueType,
    isDayNight,
    row_id,
    category_ids,
    serviceLane,
  } = query;

  let whereClause = {};

  // ---- Status filter ----
  if (String(isUnique).toLowerCase() === "false") {
    whereClause.status = { [Op.in]: ["Anomaly", "Created", "Ignored", "Deleted","Completed"] };
  } else {
    whereClause.status = { [Op.in]: ["Anomaly", "Created"] };
  }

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
  if (issueType) {
    whereClause.remark = { [Op.in]: issueType.split(",") };
  }

  // ---- Day/Night ----
  if (isDayNight) {
    const day_types =
      String(isDayNight).toLowerCase() === "day"
        ? ["linear", "fixed", "lane"]
        : ["night", ""];
    whereClause.algorithm = { [Op.in]: day_types };
  }

  // ---- Row ID ----
  if (row_id) {
    whereClause.anomaly_id = row_id;
  }

  // ---- Period ----
  if (periodFrom && periodTo) {
    whereClause.video_date = { [Op.between]: [periodFrom, periodTo] };
  }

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

export const getAnomaly = async (req, res) => {
  try {
    const anomalyWhere = buildAnomalyFilters(req.query);

    // ---- Step 1: Get anomaly counts per asset ----
    const anomalyResults = await Anomaly.findAll({
      attributes: ["asset_id", [fn("COUNT", col("anomaly_id")), "value"]],
      where: anomalyWhere,
      group: ["asset_id"],
      raw: true,
    });

    const anomalyMap = {};
    anomalyResults.forEach((row) => {
      anomalyMap[row.asset_id] = Number(row.value);
    });

    // ---- Step 2: Get total anomaly count (no grouping) ----
    const totalCountResult = await Anomaly.findOne({
      attributes: [[fn("COUNT", col("anomaly_id")), "total"]],
      where: anomalyWhere,
      raw: true,
    });
    const totalRecords = Number(totalCountResult?.total || 0);

    // ---- Step 3: Get only assets involved in anomalies ----
    const anomalyAssetIds = Object.keys(anomalyMap);
    const assetResults = await Asset.findAll({
      where: { asset_id: anomalyAssetIds },
      attributes: ["asset_id", "asset_name", "asset_type"],
      include: [
        {
          model: AssetType,
          attributes: ["asset_type_name"],
        },
      ],
      raw: true,
      nest: true,
    });

    // ---- Step 4: Get master asset counts ----
    const masterCounts = await MasterAsset.findAll({
      attributes: ["asset_id", [fn("COUNT", col("id")), "asset_count"]],
      where: {
        deleted: false,
        asset_id: anomalyAssetIds,
      },
      group: ["asset_id"],
      raw: true,
    });

    const masterMap = {};
    masterCounts.forEach((row) => {
      masterMap[row.asset_id] = Number(row.asset_count);
    });

    // ---- Step 5: Merge anomaly + master + type ----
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
        value: anomalyMap[ar.asset_id] || 0,
        asset_count: masterMap[ar.asset_id] || 0,
      });
    });

    // ---- Step 6: Format response ----
    const response = {
      responseData: [
        {
          records: Object.values(typeMap),
          total_records: totalRecords, // <-- Added total anomaly count
        },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    res.json(response);
  } catch (err) {
    console.error("Error in getAnomaly:", err);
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


export const getAnomalyDetails = async (req, res) => {
  try {
    const anomalyWhere = buildAnomalyFilters(req.query);

    const anomalyResults = await Anomaly.findAll({
      where: anomalyWhere,
      attributes: [
        "anomaly_id",
        "asset_id",
        "status",
        "anomaly_id",
        "category_id",
        "chainage",
        "lhs_rhs",
        "remark",
        "algorithm",
        "video_date",
        "frame_master",
        "frame_test",
        "video_url",
        "road",
        "size",
        "latitude",
        "longitude",
        "comment",
        "video_url",
        "type_class",
        "master_id",
        "equipment_id",
        "complete_image_name",
      ],
      raw: true,
    });
    const totalRecords = anomalyResults.length;
    const withFrameMaster = anomalyResults.filter(a => a.frame_master).length;
    const withoutFrameMaster = totalRecords - withFrameMaster;

    const assetIds = [...new Set(anomalyResults.map(a => a.asset_id))];
    const assetMap = {};
    if (assetIds.length) {
      const assets = await Asset.findAll({
        where: { asset_id: assetIds },
        attributes: ["asset_id", "asset_name"],
        raw: true,
      });
      assets.forEach(a => {
        assetMap[a.asset_id] = a.asset_name;
      });
    }

    const enrichedResults = anomalyResults.map(a => ({
      ...a,
      asset_name: assetMap[a.asset_id] || "Unknown",
      direction: a.lhs_rhs === 1 ? "Shoulder" : a.lhs_rhs === 2 ? "Median" : "Unknown",
    }));


    const response = {
      responseData: [
        {
          records: enrichedResults,
          total_records: totalRecords,
          with_frame_master: withFrameMaster,
          without_frame_master: withoutFrameMaster,
        },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    res.json(response);
  } catch (err) {
    console.error("Error in getAnomalyDetails:", err);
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

export const getAnomalyMapData = async (req, res) => {
  try {
    const anomalyWhere = buildAnomalyFilters(req.query);

    const anomalies = await Anomaly.findAll({
      where: anomalyWhere,
      attributes: [
        "anomaly_id",
        "latitude",
        "longitude",
        "asset_id",
        "frame_master",
        "lhs_rhs",
        "site_id",
        "status",
        "chainage",
        "frame_test",
        "remark",
        "lhs_rhs"
      ],
      raw: true,
    });

    const assetIds = [...new Set(anomalies.map(a => a.asset_id))];

    const assets = await Asset.findAll({
      where: { asset_id: assetIds },
      attributes: ["asset_id", "asset_name"],
      raw: true,
    });

    const assetMap = {};
    assets.forEach(a => {
      assetMap[a.asset_id] = a.asset_name;
    });

    const totalCount = anomalies.length;
    const pointCount = anomalies.filter(a => a.frame_master && a.frame_master !== "").length;
    const linearCount = totalCount - pointCount;
    const completedCount = anomalies.filter(a => a.status && a.status.toLowerCase() === "completed").length;
    const response = {
      responseData: {
        anomalies: anomalies.map((a) => {
          let lhsRhs = a.lhs_rhs;
          if (a.site_id === 38) lhsRhs = "LHS";
          else if (a.site_id === 39) lhsRhs = "RHS";
          const direction = a.lhs_rhs === 1 ? "shoulder" : "median"
          
          return {
            row_id: a.anomaly_id,
            latitude: a.latitude,
            longitude: a.longitude,
            asset_id: a.asset_id,
            asset_name: assetMap[a.asset_id] || "Unknown",
            lhs_rhs: lhsRhs,
            status: a.status || "Unknown",
            test_image_path: a.frame_test || "",
            chainage: a.chainage || "",
            issue: a.remark || "",
            direction
          };
        }),
        totals: {
          total: totalCount,
          point: pointCount,
          linear: linearCount,
          completed: completedCount
        },
      },
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    res.json(response);

  } catch (err) {
    console.error("Error in getAnomalyMapData:", err);
    res.status(500).json({
      responseData: {},
      responseStatus: {
        responseMessage: err.message,
        statusCode: 500,
        statusDescription: "Error",
      },
    });
  }
};


