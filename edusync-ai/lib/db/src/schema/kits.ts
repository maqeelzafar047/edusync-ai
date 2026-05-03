import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kits = pgTable("kits", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  sourceType: text("source_type").notNull().$type<"youtube" | "pdf">(),
  sourceUrl: text("source_url"),
  status: text("status").notNull().default("pending").$type<"pending" | "processing" | "completed" | "failed">(),
  summary: text("summary"),
  mcqs: text("mcqs"),
  urduTranslation: text("urdu_translation"),
  romanUrduTranslation: text("roman_urdu_translation"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertKitSchema = createInsertSchema(kits).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Kit = typeof kits.$inferSelect;
export type InsertKit = z.infer<typeof insertKitSchema>;
