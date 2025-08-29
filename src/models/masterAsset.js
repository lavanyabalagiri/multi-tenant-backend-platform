import { DataTypes } from "sequelize";

export default (sequelize) => {
  const MasterAsset = sequelize.define(
    "MasterAsset",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      row_id: {
        type: DataTypes.STRING(255),
      },
      asset_id: {
        type: DataTypes.INTEGER,
      },
      site_id: {
        type: DataTypes.INTEGER,
      },
      chainage: {
        type: DataTypes.STRING(255),
      },
      latitude: {
        type: DataTypes.STRING(255),
      },
      longitude: {
        type: DataTypes.STRING(255),
      },
      image_path: {
        type: DataTypes.TEXT,
      },
      lhs_rhs: {
        type: DataTypes.INTEGER,
      },
      number_anomaly: {
        type: DataTypes.INTEGER,
      },
      recent_anomaly: {
        type: DataTypes.DATEONLY,
      },
      current_status: {
        type: DataTypes.INTEGER,
      },
      asset_type: {
        type: DataTypes.INTEGER,
      },
      created_on: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updated_on: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      deleted_on: {
        type: DataTypes.DATE,
      },
      deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      recent_anomaly_count: {
        type: DataTypes.INTEGER,
      },
      remark: {
        type: DataTypes.STRING(255),
      },
      equipment_id: {
        type: DataTypes.STRING(255),
      },
      description: {
        type: DataTypes.STRING(255),
      },
      lane_category: {
        type: DataTypes.INTEGER,
      },
      start_latlong: {
        type: DataTypes.STRING(255),
      },
      end_latlong: {
        type: DataTypes.STRING(255),
      },
      start_chainage: {
        type: DataTypes.FLOAT,
      },
      end_chainage: {
        type: DataTypes.FLOAT,
      },
      section_number: {
        type: DataTypes.STRING(255),
      },
    },
    {
      tableName: "master_assets",
      timestamps: false,
      underscored: false,
    }
  );

  return MasterAsset;
};
