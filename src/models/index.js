import anomalyModel from "./anomaly.js";
import assetModel from "./asset.js";
import assetTypeModel from "./assetType.js";
import MasterAssetModel from "./masterAsset.js";
import RevokedTokenModel from "./revokeToken.js";
import { getClientDB } from "../config/clientdb.js";
import mainDB from "../config/mainDB.js";

export const getClientModels = (dbName) => {
  const clientDB = getClientDB(dbName);

  const Anomaly = anomalyModel(clientDB);
  const MasterAsset = MasterAssetModel(clientDB);

  return { Anomaly, MasterAsset };
};

export const Asset = assetModel(mainDB);
export const AssetType = assetTypeModel(mainDB);
export const RevokedToken = RevokedTokenModel(mainDB); 

Asset.belongsTo(AssetType, { foreignKey: "asset_type" });
AssetType.hasMany(Asset, { foreignKey: "asset_type" });
