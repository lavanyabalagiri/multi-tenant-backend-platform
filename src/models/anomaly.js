import { DataTypes } from "sequelize";

export default  (sequelize) => {
  const Anomaly = sequelize.define(
    "Anomaly",
    {
      anomaly_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      master_id: {
        type: DataTypes.STRING(50),
      },
      asset_id: {
        type: DataTypes.INTEGER,
      },
      site_id: {
        type: DataTypes.INTEGER,
      },
      chainage: {
        type: DataTypes.FLOAT,
      },
      latitude: {
        type: DataTypes.STRING(50),
      },
      longitude: {
        type: DataTypes.STRING(50),
      },
      Frame_test: {
        type: DataTypes.STRING(255),
      },
      Frame_master: {
        type: DataTypes.STRING(255),
      },
      lhs_rhs: {
        type: DataTypes.INTEGER,
      },
      created_on: {
        type: DataTypes.DATE,
      },
      updated_on: {
        type: DataTypes.DATE,
      },
      deleted_on: {
        type: DataTypes.DATE,
      },
      deleted: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      comment: {
        type: DataTypes.STRING(500),
      },
      remark: {
        type: DataTypes.STRING(100),
      },
      wo_duration: {
        type: DataTypes.STRING(100),
      },
      wo_comments: {
        type: DataTypes.STRING(1000),
      },
      complete_image_name: {
        type: DataTypes.STRING(255),
      },
      completed_on: {
        type: DataTypes.DATE,
      },
      wo_ignored_on: {
        type: DataTypes.DATE,
      },
      wo_ignored_till: {
        type: DataTypes.DATE,
      },
      video_date: {
        type: DataTypes.DATEONLY,
      },
      video_processed_date: {
        type: DataTypes.DATE,
      },
      original_deadline: {
        type: DataTypes.DATEONLY,
      },
      updated_deadline: {
        type: DataTypes.DATEONLY,
      },
      video_url: {
        type: DataTypes.STRING(255),
      },
      type_class: {
        type: DataTypes.STRING(255),
      },
      size: {
        type: DataTypes.STRING(45),
      },
      closed_by: {
        type: DataTypes.STRING(255),
      },
      AI_Verified_Image: {
        type: DataTypes.STRING(255),
      },
      Equipment_id: {
        type: DataTypes.STRING(255),
      },
      Description: {
        type: DataTypes.STRING(255),
      },
      anomaly_chainage_span: {
        type: DataTypes.STRING(255),
      },
      algorithm: {
        type: DataTypes.STRING(45),
      },
      category_id: {
        type: DataTypes.INTEGER,
      },
      manual_closure: {
        type: DataTypes.BOOLEAN,
      },
      road: {
        type: DataTypes.STRING(25),
      },
      status: {
        type: DataTypes.ENUM(
          "Anomaly",
          "Completed",
          "Deleted",
          "Ignored",
          "Manual-Close",
          "AI-Reject"
        ),
      },
      ocurrences: {
        type: DataTypes.INTEGER,
      },
      parent_id: {
        type: DataTypes.INTEGER,
      },
    },
    {
        tableName: "tbl_anomaly",
        timestamps: true, 
        createdAt: "created_on", 
        updatedAt: "updated_on", 
        deletedAt: "deleted_on",
        paranoid: false, 
      }
  );
  Anomaly.associate = (models) => {
    Anomaly.belongsTo(models.Asset, { foreignKey: "asset_id" });
  };
  return Anomaly;
};
