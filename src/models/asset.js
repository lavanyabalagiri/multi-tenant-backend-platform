import { DataTypes } from "sequelize";

export default (sequelize) => {
  const Asset = sequelize.define(
    "Asset",
    {
      asset_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      asset_type: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      asset_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      asset_synonyms: {
        type: DataTypes.STRING(255),
        defaultValue: "", 
      },
    },
    {
      tableName: "asset",
      timestamps: false,
    }
  );

  Asset.associate = (models) => {
    Asset.belongsTo(models.AssetType, { foreignKey: "asset_type" });
    Asset.hasMany(models.Anomaly, { foreignKey: "asset_id" });
  };

  return Asset;
};
