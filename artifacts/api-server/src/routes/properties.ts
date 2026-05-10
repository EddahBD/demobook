import { Router } from "express";
import { db, propertiesTable, usersTable, wishlistTable } from "@workspace/db";
import { eq, and, gte, lte, sql, like, or, desc, asc } from "drizzle-orm";
import { requireAuth, optionalAuth, type AuthRequest } from "../lib/auth";
import { formatUser } from "./auth";

const router = Router();

async function formatProperty(p: typeof propertiesTable.$inferSelect, userId?: number) {
  const [host] = await db.select().from(usersTable).where(eq(usersTable.id, p.hostId));
  let isInWishlist = false;
  if (userId) {
    const [wl] = await db.select().from(wishlistTable)
      .where(and(eq(wishlistTable.userId, userId), eq(wishlistTable.propertyId, p.id)));
    isInWishlist = !!wl;
  }
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    city: p.city,
    neighborhood: p.neighborhood,
    address: p.address ?? null,
    country: p.country,
    pricePerNight: p.pricePerNight,
    currency: p.currency,
    maxGuests: p.maxGuests,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    beds: p.beds,
    propertyType: p.propertyType,
    category: p.category,
    images: p.images ?? [],
    amenities: p.amenities ?? [],
    houseRules: p.houseRules ?? [],
    hostId: p.hostId,
    host: host ? formatUser(host) : null,
    averageRating: p.averageRating,
    reviewCount: p.reviewCount,
    lat: p.lat,
    lng: p.lng,
    isFeatured: p.isFeatured,
    isActive: p.isActive,
    cleaningFee: p.cleaningFee ?? null,
    serviceFee: p.serviceFee ?? null,
    minNights: p.minNights,
    maxNights: p.maxNights ?? null,
    createdAt: p.createdAt.toISOString(),
    isInWishlist,
  };
}

router.get("/properties", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const { city, category, minPrice, maxPrice, guests, page = "1", limit = "20", sortBy = "createdAt" } = req.query as Record<string, string>;

  let query = db.select().from(propertiesTable).$dynamic();
  const conditions = [eq(propertiesTable.isActive, true)];
  if (city) conditions.push(like(propertiesTable.city, `%${city}%`));
  if (category) conditions.push(eq(propertiesTable.category, category));
  if (minPrice) conditions.push(gte(propertiesTable.pricePerNight, parseInt(minPrice)));
  if (maxPrice) conditions.push(lte(propertiesTable.pricePerNight, parseInt(maxPrice)));
  if (guests) conditions.push(gte(propertiesTable.maxGuests, parseInt(guests)));

  query = query.where(and(...conditions));

  const pageNum = parseInt(page) || 1;
  const limitNum = Math.min(parseInt(limit) || 20, 50);
  const offset = (pageNum - 1) * limitNum;

  if (sortBy === "price_asc") query = query.orderBy(asc(propertiesTable.pricePerNight));
  else if (sortBy === "price_desc") query = query.orderBy(desc(propertiesTable.pricePerNight));
  else if (sortBy === "rating") query = query.orderBy(desc(propertiesTable.averageRating));
  else query = query.orderBy(desc(propertiesTable.createdAt));

  query = query.limit(limitNum).offset(offset);
  const properties = await query;

  const [{ count }] = await db.select({ count: sql<number>`count(*)` }).from(propertiesTable).where(and(...conditions));

  const formatted = await Promise.all(properties.map(p => formatProperty(p, req.userId)));
  res.json({ properties: formatted, total: Number(count), page: pageNum, limit: limitNum });
});

router.post("/properties", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { title, description, city, neighborhood, address, country, pricePerNight, currency, maxGuests, bedrooms, bathrooms, beds, propertyType, category, images, amenities, houseRules, lat, lng, cleaningFee, serviceFee, minNights, maxNights } = req.body;

  const [property] = await db.insert(propertiesTable).values({
    title, description, city, neighborhood, address: address ?? null,
    country: country ?? "Tanzania",
    pricePerNight: Number(pricePerNight),
    currency: currency ?? "TZS",
    maxGuests: Number(maxGuests),
    bedrooms: Number(bedrooms),
    bathrooms: Number(bathrooms),
    beds: Number(beds),
    propertyType, category,
    images: images ?? [],
    amenities: amenities ?? [],
    houseRules: houseRules ?? [],
    hostId: req.userId!,
    lat: Number(lat), lng: Number(lng),
    cleaningFee: cleaningFee ? Number(cleaningFee) : null,
    serviceFee: serviceFee ? Number(serviceFee) : null,
    minNights: minNights ? Number(minNights) : 1,
    maxNights: maxNights ? Number(maxNights) : null,
  }).returning();

  const formatted = await formatProperty(property, req.userId);
  res.status(201).json(formatted);
});

router.get("/properties/featured", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const limit = parseInt((req.query.limit as string) ?? "8");
  const properties = await db.select().from(propertiesTable)
    .where(and(eq(propertiesTable.isFeatured, true), eq(propertiesTable.isActive, true)))
    .orderBy(desc(propertiesTable.averageRating))
    .limit(limit);
  const formatted = await Promise.all(properties.map(p => formatProperty(p, req.userId)));
  res.json(formatted);
});

router.get("/properties/nearby", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const lat = parseFloat((req.query.lat as string) ?? "-6.7924");
  const lng = parseFloat((req.query.lng as string) ?? "39.2083");
  const radius = parseFloat((req.query.radius as string) ?? "50");
  const limit = parseInt((req.query.limit as string) ?? "8");

  const latDelta = radius / 111;
  const lngDelta = radius / (111 * Math.cos(lat * Math.PI / 180));

  const properties = await db.select().from(propertiesTable)
    .where(and(
      eq(propertiesTable.isActive, true),
      gte(propertiesTable.lat, lat - latDelta),
      lte(propertiesTable.lat, lat + latDelta),
      gte(propertiesTable.lng, lng - lngDelta),
      lte(propertiesTable.lng, lng + lngDelta),
    ))
    .orderBy(desc(propertiesTable.averageRating))
    .limit(limit);

  const formatted = await Promise.all(properties.map(p => formatProperty(p, req.userId)));
  res.json(formatted);
});

router.get("/properties/search", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const q = (req.query.q as string) ?? "";
  const limit = parseInt((req.query.limit as string) ?? "10");

  const properties = await db.select().from(propertiesTable)
    .where(and(
      eq(propertiesTable.isActive, true),
      or(
        like(propertiesTable.title, `%${q}%`),
        like(propertiesTable.city, `%${q}%`),
        like(propertiesTable.neighborhood, `%${q}%`),
        like(propertiesTable.description, `%${q}%`),
      )
    ))
    .orderBy(desc(propertiesTable.averageRating))
    .limit(limit);

  const formatted = await Promise.all(properties.map(p => formatProperty(p, req.userId)));
  res.json(formatted);
});

router.get("/properties/:id", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }

  const formatted = await formatProperty(property, req.userId);
  const { reviewsTable } = await import("@workspace/db");
  const reviews = await db.select().from(reviewsTable)
    .where(eq(reviewsTable.propertyId, id))
    .orderBy(desc(reviewsTable.createdAt))
    .limit(10);

  const formattedReviews = await Promise.all(reviews.map(async r => {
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

  res.json({ ...formatted, reviews: formattedReviews });
});

router.patch("/properties/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }
  if (property.hostId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  const updates: Partial<typeof propertiesTable.$inferInsert> = {};
  const allowed = ["title", "description", "city", "neighborhood", "address", "pricePerNight", "maxGuests", "bedrooms", "bathrooms", "beds", "images", "amenities", "houseRules", "cleaningFee", "serviceFee", "isActive", "isFeatured"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) (updates as Record<string, unknown>)[key] = req.body[key];
  }

  const [updated] = await db.update(propertiesTable).set(updates).where(eq(propertiesTable.id, id)).returning();
  const formatted = await formatProperty(updated, req.userId);
  res.json(formatted);
});

router.delete("/properties/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }
  if (property.hostId !== req.userId) { res.status(403).json({ error: "Forbidden" }); return; }

  await db.delete(propertiesTable).where(eq(propertiesTable.id, id));
  res.sendStatus(204);
});

router.get("/properties/:id/similar", optionalAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }

  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, id));
  if (!property) { res.status(404).json({ error: "Property not found" }); return; }

  const similar = await db.select().from(propertiesTable)
    .where(and(
      eq(propertiesTable.isActive, true),
      eq(propertiesTable.city, property.city),
      sql`${propertiesTable.id} != ${id}`,
    ))
    .orderBy(desc(propertiesTable.averageRating))
    .limit(6);

  const formatted = await Promise.all(similar.map(p => formatProperty(p, req.userId)));
  res.json(formatted);
});

export { formatProperty };
export default router;
