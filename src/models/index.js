import anomalyModel from "./anomaly.js";
import assetModel from "./asset.js";
import assetTypeModel from "./assetType.js";
import MasterAssetModel from "./masterAsset.js";
import RevokedTokenModel from "./revokeToken.js";
import { getClientDB } from "../config/clientdb.js";
import seekrightDB from "../config/seekrightdb.js";

export const getClientModels = (dbName) => {
  const clientDB = getClientDB(dbName);

  const Anomaly = anomalyModel(clientDB);
  const MasterAsset = MasterAssetModel(clientDB);

  return { Anomaly, MasterAsset };
};

export const Asset = assetModel(seekrightDB);
export const AssetType = assetTypeModel(seekrightDB);
export const RevokedToken = RevokedTokenModel(seekrightDB); 

Asset.belongsTo(AssetType, { foreignKey: "asset_type" });
AssetType.hasMany(Asset, { foreignKey: "asset_type" });
