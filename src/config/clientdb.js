import { Sequelize } from "sequelize";

const nh08DB = new Sequelize("gulf_bd", "postgres", "seekright@123", {
  host: "192.168.2.191",
  dialect: "postgres",
});

export default nh08DB;
