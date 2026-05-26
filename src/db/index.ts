import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL belum diatur. Salin .env.example menjadi .env.local.");
}

export const dbClient = postgres(connectionString, {
  max: 1,
  prepare: false,
});

export const db = drizzle(dbClient, { schema });
