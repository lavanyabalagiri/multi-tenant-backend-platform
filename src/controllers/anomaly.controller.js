import { getClientModels, Asset, AssetType } from "../models/index.js";
import { fn, col, Op, where, cast } from "sequelize";
import { getCache, setCache } from "../utils/redisHelper.js";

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
  whereClause.status =
    String(isUnique).toLowerCase() === "false"
      ? { [Op.in]: ["Anomaly", "Created", "Ignored", "Deleted", "Completed"] }
      : { [Op.in]: ["Anomaly", "Created"] };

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
    const ranges = JSON.parse(chainageRange);
    whereClause[Op.or] = ranges.map(([min, max]) =>
      where(cast(col("chainage"), "FLOAT"), {
        [Op.between]: [Number(min), Number(max)],
      })
    );
  }

  // ---- Shoulder / Median ----
  if (isShoulderMedian) {
    whereClause.lhs_rhs =
      String(isShoulderMedian).toLowerCase() === "shoulder" ? 1 : 2;
  }

  // ---- Issue type ----
  if (issueType) {
    whereClause.remark = { [Op.in]: issueType.split(",") };
  }

  // ---- Day / Night ----
  if (isDayNight) {
    whereClause.algorithm = {
      [Op.in]:
        String(isDayNight).toLowerCase() === "day"
          ? ["linear", "fixed", "lane"]
          : ["night", ""],
    };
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
    if (serviceLane === "SERVICE_LANE") whereClause.road = "sr";
    if (serviceLane === "MCW") whereClause.road = "mcw";
  }

  return whereClause;
};

export const getAnomaly = async (req, res) => {
  try {
    const { db_name } = req.user;

    const { Anomaly, MasterAsset } = getClientModels(db_name);

    // const cacheKey = `summary:${db_name}:${JSON.stringify(req.query)}`;
    // const cached = await getCache(cacheKey);
    // if (cached) return res.json(cached);

    const anomalyWhere = buildAnomalyFilters(req.query);

    const anomalyResults = await Anomaly.findAll({
      attributes: ["asset_id", [fn("COUNT", col("anomaly_id")), "value"]],
      where: anomalyWhere,
      group: ["asset_id"],
      raw: true,
    });

    const anomalyMap = {};
    anomalyResults.forEach(r => {
      anomalyMap[r.asset_id] = Number(r.value);
    });

    const totalRecords = await Anomaly.count({ where: anomalyWhere });

    const assetIds = Object.keys(anomalyMap);

    const assetResults = await Asset.findAll({
      where: { asset_id: assetIds },
      attributes: ["asset_id", "asset_name", "asset_type"],
      include: [{ model: AssetType, attributes: ["asset_type_name"] }],
      raw: true,
      nest: true,
    });

    const masterCounts = await MasterAsset.findAll({
      attributes: ["asset_id", [fn("COUNT", col("id")), "asset_count"]],
      where: { deleted: false, asset_id: assetIds },
      group: ["asset_id"],
      raw: true,
    });

    const masterMap = {};
    masterCounts.forEach(r => {
      masterMap[r.asset_id] = Number(r.asset_count);
    });

    const typeMap = {};
    assetResults.forEach(a => {
      if (!typeMap[a.asset_type]) {
        typeMap[a.asset_type] = {
          asset_type: a.asset_type,
          asset_type_name: a.AssetType?.asset_type_name || "Unknown",
          assets: [],
        };
      }

      typeMap[a.asset_type].assets.push({
        asset_id: a.asset_id,
        asset_name: a.asset_name,
        value: anomalyMap[a.asset_id] || 0,
        asset_count: masterMap[a.asset_id] || 0,
      });
    });

    const response = {
      responseData: [
        { records: Object.values(typeMap), total_records: totalRecords },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    // await setCache(cacheKey, response);
    res.json(response);
  } catch (err) {
    console.error("getAnomaly error:", err);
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
    const { db_name } = req.user;

    const { Anomaly } = getClientModels(db_name);

    // const cacheKey = `details:${db_name}:${JSON.stringify(req.query)}`;
    // const cached = await getCache(cacheKey);
    // if (cached) return res.json(cached);

    const anomalyWhere = buildAnomalyFilters(req.query);

    const { limit, offset } = req.query;

    const anomalies = await Anomaly.findAll({
      where: anomalyWhere,
      limit: limit ? Number(limit) : undefined,
      offset: offset ? Number(offset) : undefined,
      raw: true,
    });

    const totalRecords = await Anomaly.count({ where: anomalyWhere });

    const assetIds = [...new Set(anomalies.map(a => a.asset_id))];
    const assetMap = {};

    if (assetIds.length) {
      const assets = await Asset.findAll({
        where: { asset_id: assetIds },
        attributes: ["asset_id", "asset_name"],
        raw: true,
      });
      assets.forEach(a => (assetMap[a.asset_id] = a.asset_name));
    }

    const enriched = anomalies.map(a => ({
      ...a,
      asset_name: assetMap[a.asset_id] || "Unknown",
      direction:
        a.lhs_rhs === 1 ? "Shoulder" : a.lhs_rhs === 2 ? "Median" : "Unknown",
    }));

    const response = {
      responseData: [
        {
          records: enriched,
          total_records: totalRecords,
          page_records: enriched.length,
          with_frame_master: enriched.filter(a => a.frame_master).length,
          without_frame_master: enriched.filter(a => !a.frame_master).length,
        },
      ],
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    // await setCache(cacheKey, response);
    res.json(response);
  } catch (err) {
    console.error("getAnomalyDetails error:", err);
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
    const { db_name } = req.query;
    if (!db_name)
      return res.status(400).json({ error: "db_name is required" });

    const { Anomaly } = getClientModels(db_name);

    const cacheKey = `map:${db_name}:${JSON.stringify(req.query)}`;
    const cached = await getCache(cacheKey);
    if (cached) return res.json(cached);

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
      ],
      raw: true,
    });

    const assetIds = [...new Set(anomalies.map(a => a.asset_id))];
    const assetMap = {};

    if (assetIds.length) {
      const assets = await Asset.findAll({
        where: { asset_id: assetIds },
        attributes: ["asset_id", "asset_name"],
        raw: true,
      });
      assets.forEach(a => (assetMap[a.asset_id] = a.asset_name));
    }

    const total = anomalies.length;
    const point = anomalies.filter(a => a.frame_master).length;
    const linear = total - point;
    const completed = anomalies.filter(
      a => a.status?.toLowerCase() === "completed"
    ).length;

    const response = {
      responseData: {
        anomalies: anomalies.map(a => ({
          row_id: a.anomaly_id,
          latitude: a.latitude,
          longitude: a.longitude,
          asset_id: a.asset_id,
          asset_name: assetMap[a.asset_id] || "Unknown",
          lhs_rhs: a.lhs_rhs,
          status: a.status || "Unknown",
          test_image_path: a.frame_test || "",
          chainage: a.chainage || "",
          issue: a.remark || "",
          direction: a.lhs_rhs === 1 ? "shoulder" : "median",
        })),
        totals: { total, point, linear, completed },
      },
      responseStatus: {
        responseMessage: "Success",
        statusCode: 200,
        statusDescription: "Success",
      },
    };

    await setCache(cacheKey, response);
    res.json(response);
  } catch (err) {
    console.error("getAnomalyMapData error:", err);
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
