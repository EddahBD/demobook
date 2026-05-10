import { Router } from "express";
import { db, wishlistTable, propertiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { formatProperty } from "./properties";

const router = Router();

router.get("/wishlist", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const items = await db.select().from(wishlistTable).where(eq(wishlistTable.userId, req.userId!));

  const formatted = await Promise.all(items.map(async item => {
    const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, item.propertyId));
    return {
      id: item.id,
      userId: item.userId,
      propertyId: item.propertyId,
      property: property ? await formatProperty(property, req.userId) : null,
      createdAt: item.createdAt.toISOString(),
    };
  }));
  res.json(formatted);
});

router.post("/wishlist/:propertyId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.propertyId) ? req.params.propertyId[0] : req.params.propertyId;
  const propertyId = parseInt(raw, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid propertyId" }); return; }

  const [existing] = await db.select().from(wishlistTable)
    .where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.propertyId, propertyId)));
  if (existing) { res.status(201).json({ id: existing.id, userId: existing.userId, propertyId: existing.propertyId, createdAt: existing.createdAt.toISOString() }); return; }

  const [item] = await db.insert(wishlistTable).values({ userId: req.userId!, propertyId }).returning();
  const [property] = await db.select().from(propertiesTable).where(eq(propertiesTable.id, propertyId));
  res.status(201).json({
    id: item.id, userId: item.userId, propertyId: item.propertyId,
    property: property ? await formatProperty(property, req.userId) : null,
    createdAt: item.createdAt.toISOString(),
  });
});

router.delete("/wishlist/:propertyId", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.propertyId) ? req.params.propertyId[0] : req.params.propertyId;
  const propertyId = parseInt(raw, 10);
  if (isNaN(propertyId)) { res.status(400).json({ error: "Invalid propertyId" }); return; }

  await db.delete(wishlistTable).where(and(eq(wishlistTable.userId, req.userId!), eq(wishlistTable.propertyId, propertyId)));
  res.sendStatus(204);
});

export default router;
