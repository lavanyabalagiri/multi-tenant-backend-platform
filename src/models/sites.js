import { DataTypes } from "sequelize";
import mainDb from "../config/mainDb.js";

const Site = mainDb.define(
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
