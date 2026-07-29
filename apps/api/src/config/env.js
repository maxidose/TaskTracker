import "dotenv/config";

const toNumber = (value, fallback) => {
  const parsed = Number(value ?? fallback);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseOrigins = (value) =>
  String(value ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const normalizeDbPassword = (value) => {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return "";
  }

  const placeholderValues = [
    "your_password_here",
    "your-password-here",
    "changeme",
    "change_me",
  ];
  return placeholderValues.includes(trimmed.toLowerCase()) ? "" : trimmed;
};

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: toNumber(process.env.PORT, 5000),
  apiPrefix: process.env.API_PREFIX ?? "/api/v1",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  corsOrigins: parseOrigins(process.env.CORS_ORIGIN ?? process.env.CLIENT_URL),
  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: toNumber(process.env.DB_PORT, 3306),
    name: process.env.DB_NAME ?? "tasktracker_db",
    user: process.env.DB_USER ?? "",
    password: normalizeDbPassword(process.env.DB_PASSWORD),
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? "",
    expiresIn: process.env.JWT_EXPIRES_IN ?? "1d",
  },
};
