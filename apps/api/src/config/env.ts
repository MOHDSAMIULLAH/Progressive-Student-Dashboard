import path from "node:path";
import dotenv from "dotenv";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../../.env"), override: false });

const read = (key: string, fallback?: string) => {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`${key} is required.`);
  }
  return value;
};

export const env = {
  apiPort: Number(process.env.API_PORT ?? 4000),
  databaseUrl: read("DATABASE_URL", process.env.NODE_ENV === "test" ? "postgresql://test:test@localhost/test" : undefined),
  jwtSecret: read("JWT_SECRET", process.env.NODE_ENV === "test" ? "test-secret" : undefined),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  webUrl: process.env.WEB_URL ?? "http://localhost:3000",
  nodeEnv: process.env.NODE_ENV ?? "development"
};
