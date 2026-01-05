// src/models/revokeToken.js
import { DataTypes } from "sequelize";

export default (sequelize) => {
  const RevokedToken = sequelize.define(
    "RevokedToken",
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      token: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true
      },
      user_id: {
        type: DataTypes.INTEGER
      },
      revoked_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      tableName: "jwtblacklist",
      timestamps: false
    }
  );

  return RevokedToken;
};
