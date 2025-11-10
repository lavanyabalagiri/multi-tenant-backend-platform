// models/User.js
import { DataTypes } from "sequelize";
import seekrightDB from "../config/seekrightdb.js";

const User = seekrightDB.define(
  "User",
  {
    user_id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    org_id: DataTypes.INTEGER,
    email: DataTypes.STRING(100),
    password_hash: DataTypes.STRING(100),
    created_on: DataTypes.DATE,
    updated_on: DataTypes.DATE,
    deleted_on: DataTypes.DATE,
    deleted: { type: DataTypes.BOOLEAN, defaultValue: false },
    disabled: { type: DataTypes.BOOLEAN, defaultValue: false },
    access_token: DataTypes.STRING(255),
    name: DataTypes.STRING(255),
    db_name: DataTypes.STRING(255),
    username: DataTypes.STRING(255),
    phone_number: DataTypes.STRING(13),
    fcm_token: DataTypes.STRING(255),
    last_login: DataTypes.DATE,
    report_role: DataTypes.SMALLINT,
    departments_selected: DataTypes.STRING(5000),
    sites_selected: DataTypes.STRING(255),
    roles_selected: DataTypes.STRING(255),
  },
  {
    tableName: "users",
    timestamps: false, 
  }
);

export default User;
