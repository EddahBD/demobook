import { pgTable, text, serial, boolean, timestamp, real, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { relations } from "drizzle-orm";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  city: text("city").notNull(),
  neighborhood: text("neighborhood").notNull(),
  address: text("address"),
  country: text("country").notNull().default("Tanzania"),
  pricePerNight: integer("price_per_night").notNull(),
  currency: text("currency").notNull().default("TZS"),
  maxGuests: integer("max_guests").notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  beds: integer("beds").notNull(),
  propertyType: text("property_type").notNull(),
  category: text("category").notNull(),
  images: text("images").array().notNull().default([]),
  amenities: text("amenities").array().notNull().default([]),
  houseRules: text("house_rules").array().notNull().default([]),
  hostId: integer("host_id").notNull().references(() => usersTable.id),
  averageRating: real("average_rating").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  isFeatured: boolean("is_featured").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  cleaningFee: integer("cleaning_fee"),
  serviceFee: integer("service_fee"),
  minNights: integer("min_nights").notNull().default(1),
  maxNights: integer("max_nights"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const propertiesRelations = relations(propertiesTable, ({ one }) => ({
  host: one(usersTable, {
    fields: [propertiesTable.hostId],
    references: [usersTable.id],
  }),
}));

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({ id: true, createdAt: true, updatedAt: true, averageRating: true, reviewCount: true });
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
