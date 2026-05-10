import { Router } from "express";
import { db, bookingsTable, propertiesTable, usersTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { formatUser } from "./auth";
import { formatProperty } from "./properties";

const router = Router();

async function formatBooking(b: typeof bookingsTable.$inferSelect, userId?: number) {
  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, b.propertyId));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, b.userId));
  return {
    id: b.id,
    propertyId: b.propertyId,
    property: property ? await formatProperty(property, userId) : null,
    userId: b.userId,
    user: user ? formatUser(user) : null,
    checkIn: b.checkIn,
    checkOut: b.checkOut,
    guests: b.guests,
    totalPrice: b.totalPrice,
    currency: b.currency,
    status: b.status,
    nights: b.nights,
    pricePerNight: b.pricePerNight,
    cleaningFee: b.cleaningFee ?? null,
    serviceFee: b.serviceFee ?? null,
    specialRequests: b.specialRequests ?? null,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/bookings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const status = req.query.status as string | undefined;
  let conditions = [eq(bookingsTable.userId, req.userId!)];
  if (status) {
    const { sql } = await import("drizzle-orm");
    conditions = [eq(bookingsTable.userId, req.userId!), sql`${bookingsTable.status} = ${status}`];
  }

  const bookings = await db.select().from(bookingsTable)
    .where(and(...conditions))
    .orderBy(desc(bookingsTable.createdAt));

  const formatted = await Promise.all(bookings.map(b => formatBooking(b, req.userId)));
  res.json(formatted);
});

router.post("/bookings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { propertyId, checkIn, checkOut, guests, specialRequests } = req.body;

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, Number(propertyId)));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));

  if (nights < 1) { res.status(400).json({ error: "Invalid dates" }); return; }

  const basePrice = property.pricePerNight * nights;
  const cleaningFee = property.cleaningFee ?? 0;
  const serviceFee = property.serviceFee ?? Math.round(basePrice * 0.12);
  const totalPrice = basePrice + cleaningFee + serviceFee;

  const [booking] = await db.insert(bookingsTable).values({
    propertyId: Number(propertyId),
    userId: req.userId!,
    checkIn,
    checkOut,
    guests: Number(guests),
    totalPrice,
    currency: property.currency,
    status: "confirmed",
    nights,
    pricePerNight: property.pricePerNight,
    cleaningFee: cleaningFee || null,
    serviceFee: serviceFee || null,
    specialRequests: specialRequests ?? null,
  }).returning();

  const formatted = await formatBooking(booking, req.userId);
  res.status(201).json(formatted);
});

router.get("/bookings/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }
  if (booking.userId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const formatted = await formatBooking(booking, req.userId);
  res.json(formatted);
});

router.patch("/bookings/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }
  if (booking.userId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const { status } = req.body;
  const [updated] = await db.update(bookingsTable).set({ status }).where(eq(bookingsTable.id, id)).returning();
  const formatted = await formatBooking(updated, req.userId);
  res.json(formatted);
});

router.post("/bookings/:id/cancel", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id));
  if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }
  if (booking.userId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const [updated] = await db.update(bookingsTable).set({ status: "cancelled" }).where(eq(bookingsTable.id, id)).returning();
  const formatted = await formatBooking(updated, req.userId);
  res.json(formatted);
});

export { formatBooking };
export default router;
