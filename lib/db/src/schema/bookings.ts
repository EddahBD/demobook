import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { propertiesTable } from "./properties";
import { relations } from "drizzle-orm";

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => propertiesTable.id),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  checkIn: text("check_in").notNull(),
  checkOut: text("check_out").notNull(),
  guests: integer("guests").notNull(),
  totalPrice: integer("total_price").notNull(),
  currency: text("currency").notNull().default("TZS"),
  status: text("status").notNull().default("pending"),
  nights: integer("nights").notNull(),
  pricePerNight: integer("price_per_night").notNull(),
  cleaningFee: integer("cleaning_fee"),
  serviceFee: integer("service_fee"),
  specialRequests: text("special_requests"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const bookingsRelations = relations(bookingsTable, ({ one }) => ({
  property: one(propertiesTable, {
    fields: [bookingsTable.propertyId],
    references: [propertiesTable.id],
  }),
  user: one(usersTable, {
    fields: [bookingsTable.userId],
    references: [usersTable.id],
  }),
}));

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
