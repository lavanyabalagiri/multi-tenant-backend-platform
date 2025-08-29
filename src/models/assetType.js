import { DataTypes } from "sequelize";

export default (sequelize) => {
  const AssetType = sequelize.define(
    "AssetType",
    {
      asset_type: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      asset_type_name: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: "asset_type",
      timestamps: false,
    }
  );

  AssetType.associate = (models) => {
    AssetType.hasMany(models.Asset, { foreignKey: "asset_type" });
  };

  return AssetType;
};
