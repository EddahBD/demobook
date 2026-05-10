import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";
import { relations } from "drizzle-orm";

export const reviewsTable = pgTable("reviews", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => propertiesTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  bookingId: integer("booking_id"),
  rating: real("rating").notNull(),
  cleanliness: real("cleanliness"),
  communication: real("communication"),
  checkIn: real("check_in"),
  accuracy: real("accuracy"),
  location: real("location"),
  value: real("value"),
  comment: text("comment").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const reviewsRelations = relations(reviewsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [reviewsTable.userId],
    references: [usersTable.id],
  }),
  property: one(propertiesTable, {
    fields: [reviewsTable.propertyId],
    references: [propertiesTable.id],
  }),
}));

export const insertReviewSchema = createInsertSchema(reviewsTable).omit({ id: true, createdAt: true });
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviewsTable.$inferSelect;
