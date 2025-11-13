import { DataTypes } from "sequelize";
import seekrightDB from "../config/seekrightdb.js";

const Site = seekrightDB.define(
  "Site",
  {
    site_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    site_name: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    ord_id: {
      type: DataTypes.INTEGER,
    },
    deleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    tableName: "site",
    timestamps: false,
  }
);

export default Site;
