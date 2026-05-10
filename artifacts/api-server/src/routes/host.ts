import { Router } from "express";
import { db, usersTable, propertiesTable, bookingsTable, reviewsTable } from "@workspace/db";
import { eq, and, sum, count, avg, sql, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { formatUser } from "./auth";
import { formatProperty } from "./properties";

const router = Router();

router.post("/host/become", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { hostBio, hostPhone } = req.body;
  const updates: Partial<typeof usersTable.$inferInsert> = {
    isHost: true,
    hostSince: new Date(),
    bio: hostBio,
  };
  if (hostPhone) updates.phone = hostPhone;

  const [user] = await db.update(usersTable).set(updates).where(eq(usersTable.id, req.userId!)).returning();
  res.json(formatUser(user));
});

router.get("/host/listings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const properties = await db.select().from(propertiesTable)
    .where(eq(propertiesTable.hostId, req.userId!))
    .orderBy(desc(propertiesTable.createdAt));
  const formatted = await Promise.all(properties.map(p => formatProperty(p, req.userId)));
  res.json(formatted);
});

router.get("/host/bookings", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const status = req.query.status as string | undefined;

  const hostProperties = await db.select({ id: propertiesTable.id }).from(propertiesTable)
    .where(eq(propertiesTable.hostId, req.userId!));

  if (hostProperties.length === 0) { res.json([]); return; }

  const propertyIds = hostProperties.map(p => p.id);
  const conditions = [sql`${bookingsTable.propertyId} = ANY(${propertyIds})`];
  if (status) conditions.push(sql`${bookingsTable.status} = ${status}`);

  const bookings = await db.select().from(bookingsTable)
    .where(and(...conditions))
    .orderBy(desc(bookingsTable.createdAt));

  const { bookingsTable: bt, ...rest } = await import("@workspace/db");
  const formatted = await Promise.all(bookings.map(async b => {
    const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, b.propertyId));
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, b.userId));
    return {
      id: b.id,
      propertyId: b.propertyId,
      property: property ? await formatProperty(property) : null,
      userId: b.userId,
      user: user ? formatUser(user) : null,
      checkIn: b.checkIn, checkOut: b.checkOut,
      guests: b.guests, totalPrice: b.totalPrice,
      currency: b.currency, status: b.status,
      nights: b.nights, pricePerNight: b.pricePerNight,
      cleaningFee: b.cleaningFee ?? null, serviceFee: b.serviceFee ?? null,
      specialRequests: b.specialRequests ?? null,
      createdAt: b.createdAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.get("/host/stats", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const hostProperties = await db.select({ id: propertiesTable.id }).from(propertiesTable)
    .where(eq(propertiesTable.hostId, req.userId!));

  const totalListings = hostProperties.length;
  const propertyIds = hostProperties.map(p => p.id);

  if (propertyIds.length === 0) {
    res.json({ totalListings: 0, totalBookings: 0, totalEarnings: 0, pendingBookings: 0, averageRating: 0, totalReviews: 0, monthlyEarnings: [] });
    return;
  }

  const [bookingStats] = await db.select({
    totalBookings: count(),
    totalEarnings: sum(bookingsTable.totalPrice),
  }).from(bookingsTable)
    .where(and(sql`${bookingsTable.propertyId} = ANY(${propertyIds})`, sql`${bookingsTable.status} != 'cancelled'`));

  const [{ pendingCount }] = await db.select({ pendingCount: count() }).from(bookingsTable)
    .where(and(sql`${bookingsTable.propertyId} = ANY(${propertyIds})`, eq(bookingsTable.status, "pending")));

  const [reviewStats] = await db.select({
    avgRating: avg(reviewsTable.rating),
    totalReviews: count(),
  }).from(reviewsTable)
    .where(sql`${reviewsTable.propertyId} = ANY(${propertyIds})`);

  // Monthly earnings (last 6 months)
  const monthlyData = await db.execute(sql`
    SELECT 
      TO_CHAR(created_at, 'YYYY-MM') as month,
      SUM(total_price) as amount,
      COUNT(*) as bookings
    FROM bookings
    WHERE property_id = ANY(${propertyIds}) AND status != 'cancelled'
    GROUP BY TO_CHAR(created_at, 'YYYY-MM')
    ORDER BY month DESC
    LIMIT 6
  `);

  const monthlyEarnings = (monthlyData.rows as Array<{month: string, amount: string, bookings: string}>).map(row => ({
    month: row.month,
    amount: parseInt(row.amount ?? "0"),
    bookings: parseInt(row.bookings ?? "0"),
  }));

  res.json({
    totalListings,
    totalBookings: Number(bookingStats?.totalBookings ?? 0),
    totalEarnings: Number(bookingStats?.totalEarnings ?? 0),
    pendingBookings: Number(pendingCount ?? 0),
    averageRating: parseFloat((reviewStats?.avgRating as string) ?? "0"),
    totalReviews: Number(reviewStats?.totalReviews ?? 0),
    monthlyEarnings: monthlyEarnings.reverse(),
  });
});

export default router;
