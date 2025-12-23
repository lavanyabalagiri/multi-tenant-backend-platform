import { Sequelize } from "sequelize";

const clientDbPool = {};

export const getClientDB = (dbName) => {
  if (!dbName) {
    throw new Error("db_name is required");
  }

  if (clientDbPool[dbName]) {
    return clientDbPool[dbName];
  }

  const sequelize = new Sequelize(dbName, "postgres", "seekright@123", {
    host: "192.168.2.191",
    dialect: "postgres",
    logging: false,
    pool: {
      max: 5,
      min: 0,
      idle: 10000,
    },
  });

  clientDbPool[dbName] = sequelize;
  return sequelize;
};
