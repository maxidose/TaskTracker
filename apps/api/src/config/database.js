import { Sequelize } from "sequelize";
import { env } from "./env.js";

const hasDbCredentials = Boolean(env.db.user);

export const databaseState = {
  connected: false,
  error: null,
};

export const sequelize = new Sequelize(
  env.db.name,
  env.db.user,
  env.db.password,
  {
    host: env.db.host,
    port: env.db.port,
    dialect: "mysql",
    logging: env.nodeEnv === "development" ? console.log : false,
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true,
    },
  },
);

export const connectDatabase = async () => {
  if (!hasDbCredentials) {
    databaseState.connected = false;
    databaseState.error = new Error(
      "MySQL credentials are not configured. Set DB_USER in apps/api/.env and provide the correct DB_PASSWORD, or leave DB_PASSWORD empty for a local MySQL instance without a password.",
    );
    console.warn(
      "Database connection skipped: MySQL credentials are not configured. Starting the API without database connectivity.",
    );
    return false;
  }

  try {
    await sequelize.authenticate();
    databaseState.connected = true;
    databaseState.error = null;
    console.log("Database connection established");
    return true;
  } catch (error) {
    databaseState.connected = false;
    databaseState.error = error;
    console.warn(
      "Database connection unavailable. Starting the API without database connectivity:",
      error.message,
    );
    return false;
  }
};

export const syncDatabase = async () => {
  if (!databaseState.connected) {
    console.warn(
      "Skipping database sync because no database connection is available.",
    );
    return false;
  }

  await import("../models/index.js");
  await sequelize.sync({ force: false, alter: true });
  console.log("Database synchronized");
  return true;
};
