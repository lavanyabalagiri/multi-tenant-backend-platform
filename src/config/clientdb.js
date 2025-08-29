import { Sequelize } from "sequelize";

const nh08DB = new Sequelize("nh08_roadis", "lavanya", "", {
  host: "localhost",
  dialect: "postgres",
});

export default nh08DB;
