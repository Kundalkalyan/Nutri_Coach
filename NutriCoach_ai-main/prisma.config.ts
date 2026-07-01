import "dotenv/config";
import { defineConfig } from "prisma/config";
import { PrismaBetterSQLite3 } from "@prisma/adapter-better-sqlite3";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
  migrate: {
    adapter: async () => {
      return new PrismaBetterSQLite3({
        url: process.env["DATABASE_URL"]!,
      });
    },
  },
});