import { Sequelize } from "sequelize";

const seekrightDB = new Sequelize("seekright", "lavanya", "", {
  host: "localhost",
  dialect: "postgres",
});

export default seekrightDB;
