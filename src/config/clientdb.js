import { Sequelize } from "sequelize";

const nh08DB = new Sequelize("nh08_roadis", "postgres", "seekright@123", {
  host: "192.168.2.191",
  dialect: "postgres",
});

export default nh08DB;
