import { Sequelize } from "sequelize";

const seekrightDB = new Sequelize("seekright", "postgres", "seekright@123", {
  host: "192.168.2.191",
  dialect: "postgres",
});

export default seekrightDB;
