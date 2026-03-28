import { pgTable, serial, numeric, timestamp } from "drizzle-orm/pg-core";

export const ratesTable = pgTable("rates", {
  id: serial("id").primaryKey(),
  goldRate: numeric("gold_rate", { precision: 12, scale: 2 }).notNull(),
  silverRate: numeric("silver_rate", { precision: 12, scale: 2 }).notNull(),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
});

export type Rate = typeof ratesTable.$inferSelect;
