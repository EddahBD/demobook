import { Router } from "express";
import { db, reviewsTable, propertiesTable, usersTable } from "@workspace/db";
import { eq, avg, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { formatUser } from "./auth";

const router = Router();

router.get("/properties/:id/reviews", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.propertyId, id))
    .orderBy(desc(reviewsTable.createdAt));

  const formatted = await Promise.all(reviews.map(async r => {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, r.userId));
    return {
      id: r.id, propertyId: r.propertyId, userId: r.userId,
      user: user ? formatUser(user) : null,
      rating: r.rating, cleanliness: r.cleanliness ?? null,
      communication: r.communication ?? null, checkIn: r.checkIn ?? null,
      accuracy: r.accuracy ?? null, location: r.location ?? null,
      value: r.value ?? null, comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.post("/properties/:id/reviews", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }

  const { rating, cleanliness, communication, checkIn, accuracy, location, value, comment, bookingId } = req.body;

  const [review] = await db.insert(reviewsTable).values({
    propertyId: id,
    userId: req.userId!,
    bookingId: bookingId ? Number(bookingId) : null,
    rating: Number(rating),
    cleanliness: cleanliness ? Number(cleanliness) : null,
    communication: communication ? Number(communication) : null,
    checkIn: checkIn ? Number(checkIn) : null,
    accuracy: accuracy ? Number(accuracy) : null,
    location: location ? Number(location) : null,
    value: value ? Number(value) : null,
    comment,
  }).returning();

  // Update property average rating
  const [{ avgRating }] = await db.select({ avgRating: avg(reviewsTable.rating) })
    .from(reviewsTable).where(eq(reviewsTable.propertyId, id));
  const [{ count }] = await db.select({ count: db.$count(reviewsTable, eq(reviewsTable.propertyId, id)) }).from(reviewsTable);
  await db.update(propertiesTable).set({
    averageRating: parseFloat((avgRating as string) ?? "0"),
    reviewCount: Number(count),
  }).where(eq(propertiesTable.id, id));

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!));
  res.status(201).json({
    id: review.id, propertyId: review.propertyId, userId: review.userId,
    user: user ? formatUser(user) : null,
    rating: review.rating, cleanliness: review.cleanliness ?? null,
    communication: review.communication ?? null, checkIn: review.checkIn ?? null,
    accuracy: review.accuracy ?? null, location: review.location ?? null,
    value: review.value ?? null, comment: review.comment,
    createdAt: review.createdAt.toISOString(),
  });
});

export default router;
