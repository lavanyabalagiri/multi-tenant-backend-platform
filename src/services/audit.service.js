// import { Op } from 'sequelize';
// import { AnomalyAudit, RectifiedAnomalyAudit, SiteAsset, AssetCategory, IgnoredAsset } from '../models/index.js';

// export const addAudit = async (req, res) => {
//   try {
//     const { anomalies, dbName } = req.body;

//     if (!anomalies?.length) {
//       return res.status(400).json({ error: 'No anomalies provided' });
//     }

//     // 1️⃣ Extract IDs we need for batch fetch
//     const rowIds = anomalies.map(a => a.row_id);
//     const frameMasters = anomalies.map(a => a.frame_master);

//     // 2️⃣ Fetch all assets in one go
//     const assets = await SiteAsset.findAll({
//       where: { row_id: { [Op.in]: rowIds } },
//       attributes: ['row_id', 'asset_category', 'road_name', 'asset_id']
//     });
//     const assetMap = Object.fromEntries(assets.map(a => [a.row_id, a]));

//     // 3️⃣ Fetch categories in one go
//     const categories = await AssetCategory.findAll({ attributes: ['id', 'category'] });
//     const categoryMap = Object.fromEntries(categories.map(c => [c.id, c.category]));

//     // 4️⃣ Fetch ignored assets in one go
//     const ignoredAssets = await IgnoredAsset.findAll({
//       where: { asset_id: { [Op.in]: assets.map(a => a.asset_id) } },
//       attributes: ['asset_id']
//     });
//     const ignoredSet = new Set(ignoredAssets.map(i => i.asset_id));

//     // 5️⃣ Fetch duplicates in one go
//     const duplicates = await AnomalyAudit.findAll({
//       where: {
//         frame_master: { [Op.in]: frameMasters },
//         isAudited: 1
//       },
//       attributes: ['frame_master']
//     });
//     const duplicateSet = new Set(duplicates.map(d => d.frame_master));

//     // 6️⃣ Prepare bulk insert data
//     const insertData = [];
//     for (const anomaly of anomalies) {
//       const asset = assetMap[anomaly.row_id];
//       if (!asset) continue; // asset not found
//       if (ignoredSet.has(asset.asset_id)) continue; // ignore if in ignored list
//       if (duplicateSet.has(anomaly.frame_master)) continue; // skip duplicates

//       insertData.push({
//         ...anomaly,
//         asset_category: categoryMap[asset.asset_category] || null,
//         road: asset.road_name
//       });
//     }

//     // 7️⃣ Bulk insert into anomaly_audit
//     if (insertData.length) {
//       await AnomalyAudit.bulkCreate(insertData, { ignoreDuplicates: true });
//     }

//     res.json({
//       message: 'Audit data inserted successfully',
//       insertedCount: insertData.length,
//       skippedCount: anomalies.length - insertData.length
//     });

//   } catch (error) {
//     console.error('Error adding audit:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// };
