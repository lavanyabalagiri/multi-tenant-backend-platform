import { Sequelize } from "sequelize";

const clientDbPool = {};

export const getClientDB = (dbName) => {
  if (!dbName) {
    throw new Error("db_name is required");
  }

  if (clientDbPool[dbName]) {
    return clientDbPool[dbName];
  }

  const sequelize = new Sequelize(
    dbName,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect: "postgres",
      logging: false,
      pool: {
        max: 5,
        min: 0,
        idle: 10000,
      },
    }
  );

  clientDbPool[dbName] = sequelize;
  return sequelize;
};