import { DataTypes } from "sequelize";
import seekrightDB from "../config/seekrightdb.js";
import Site from "./sites.js";

const SitePermission = seekrightDB.define(
  "SitePermission",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    site_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },
  {
    tableName: "site_permissions",
    timestamps: false,
  }
);

// define relation
SitePermission.belongsTo(Site, { foreignKey: "site_id" });
Site.hasMany(SitePermission, { foreignKey: "site_id" });

export default SitePermission;
