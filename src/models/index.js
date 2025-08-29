import anomalyModel from "./anomaly.js";
import assetModel from "./asset.js";
import assetTypeModel from "./assetType.js";
import MasterAssetModel from "./masterAsset.js";

import nh08DB from "../config/clientdb.js";  
import seekrightDB from "../config/seekrightdb.js";

export const Anomaly = anomalyModel(nh08DB);
export const Asset = assetModel(seekrightDB);
export const AssetType = assetTypeModel(seekrightDB);
export const MasterAsset = MasterAssetModel(nh08DB);


Asset.belongsTo(AssetType, { foreignKey: "asset_type" });
AssetType.hasMany(Asset, { foreignKey: "asset_type" });
