import { Router } from "express";
import { db, propertiesTable } from "@workspace/db";
import { eq, and, like, or, count as countFn, sql } from "drizzle-orm";

const router = Router();

const TANZANIAN_CITIES = [
  { id: 1, name: "Dar es Salaam", region: "Dar es Salaam", country: "Tanzania", lat: -6.7924, lng: 39.2083, imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800", description: "Tanzania's largest city and commercial hub, known for vibrant markets and Indian Ocean beaches." },
  { id: 2, name: "Zanzibar", region: "Zanzibar", country: "Tanzania", lat: -6.1659, lng: 39.2026, imageUrl: "https://images.unsplash.com/photo-1586861203927-800a5acdce4d?w=800", description: "Spice Island paradise with pristine beaches, turquoise waters, and historic Stone Town." },
  { id: 3, name: "Arusha", region: "Arusha", country: "Tanzania", lat: -3.3869, lng: 36.6830, imageUrl: "https://images.unsplash.com/photo-1548366086-7f1b76106622?w=800", description: "Gateway to Africa's greatest wildlife destinations including Serengeti and Kilimanjaro." },
  { id: 4, name: "Moshi", region: "Kilimanjaro", country: "Tanzania", lat: -3.3535, lng: 37.3441, imageUrl: "https://images.unsplash.com/photo-1518195729701-bb09e06b7bb7?w=800", description: "Base camp for Mount Kilimanjaro adventures with stunning mountain views." },
  { id: 5, name: "Mwanza", region: "Mwanza", country: "Tanzania", lat: -2.5164, lng: 32.8975, imageUrl: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=800", description: "The Rock City on the shores of Lake Victoria, Tanzania's second largest city." },
  { id: 6, name: "Dodoma", region: "Dodoma", country: "Tanzania", lat: -6.1731, lng: 35.7395, imageUrl: "https://images.unsplash.com/photo-1549366021-9f761d040a94?w=800", description: "Tanzania's capital city in the heart of the country." },
  { id: 7, name: "Tanga", region: "Tanga", country: "Tanzania", lat: -5.0785, lng: 39.1009, imageUrl: "https://images.unsplash.com/photo-1584979247747-3c21b3e50c24?w=800", description: "Coastal city with beautiful beaches and rich history on Tanzania's northern coast." },
  { id: 8, name: "Mbeya", region: "Mbeya", country: "Tanzania", lat: -8.9000, lng: 33.4600, imageUrl: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800", description: "Highland city in southern Tanzania, gateway to Kitulo National Park." },
];

const CATEGORIES = [
  { id: 1, name: "Beach Houses", icon: "Waves", description: "Stunning coastal properties with ocean views and beach access" },
  { id: 2, name: "Safari Lodges", icon: "TreePine", description: "Authentic bush experiences near Tanzania's wildlife reserves" },
  { id: 3, name: "City Apartments", icon: "Building2", description: "Modern urban living in Tanzania's major cities" },
  { id: 4, name: "Luxury Villas", icon: "Crown", description: "Premium estates with exceptional amenities and privacy" },
  { id: 5, name: "Budget Rooms", icon: "Home", description: "Comfortable, affordable stays for budget-conscious travelers" },
  { id: 6, name: "Family Homes", icon: "Users", description: "Spacious properties perfect for family getaways" },
  { id: 7, name: "Mountain Retreats", icon: "Mountain", description: "High-altitude escapes with stunning highland views" },
  { id: 8, name: "Island Bungalows", icon: "Sun", description: "Exotic overwater and beachside bungalows on Tanzania's islands" },
];

const LOCATION_SUGGESTIONS = [
  { id: 1, name: "Masaki, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7500, lng: 39.2633 },
  { id: 2, name: "Oysterbay, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7800, lng: 39.2667 },
  { id: 3, name: "Mikocheni, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7600, lng: 39.2450 },
  { id: 4, name: "Stone Town, Zanzibar", type: "neighborhood", city: "Zanzibar", region: "Zanzibar", lat: -6.1622, lng: 39.1921 },
  { id: 5, name: "Nungwi, Zanzibar", type: "area", city: "Zanzibar", region: "Zanzibar", lat: -5.7252, lng: 39.3106 },
  { id: 6, name: "Paje Beach, Zanzibar", type: "area", city: "Zanzibar", region: "Zanzibar", lat: -6.2734, lng: 39.5330 },
  { id: 7, name: "Njiro, Arusha", type: "neighborhood", city: "Arusha", region: "Arusha", lat: -3.4056, lng: 36.7069 },
  { id: 8, name: "Sakina, Arusha", type: "neighborhood", city: "Arusha", region: "Arusha", lat: -3.3742, lng: 36.6783 },
  { id: 9, name: "Kariakoo, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.8147, lng: 39.2795 },
  { id: 10, name: "Kijitonyama, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7693, lng: 39.2347 },
  { id: 11, name: "Bahari Beach, Dar es Salaam", type: "area", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.6500, lng: 39.2700 },
  { id: 12, name: "Kawe, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7200, lng: 39.2633 },
  { id: 13, name: "Kigamboni, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.8300, lng: 39.3000 },
  { id: 14, name: "Mwenge, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.7747, lng: 39.2258 },
  { id: 15, name: "Upanga, Dar es Salaam", type: "neighborhood", city: "Dar es Salaam", region: "Dar es Salaam", lat: -6.8050, lng: 39.2830 },
];

router.get("/cities", async (req, res): Promise<void> => {
  const citiesWithCount = await Promise.all(TANZANIAN_CITIES.map(async city => {
    const [{ cnt }] = await db.select({ cnt: countFn() }).from(propertiesTable)
      .where(and(eq(propertiesTable.city, city.name), eq(propertiesTable.isActive, true)));
    return { ...city, propertyCount: Number(cnt) };
  }));
  res.json(citiesWithCount);
});

router.get("/cities/suggestions", async (req, res): Promise<void> => {
  const q = ((req.query.q as string) ?? "").toLowerCase();
  const results = LOCATION_SUGGESTIONS.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.city.toLowerCase().includes(q) ||
    s.region.toLowerCase().includes(q)
  ).slice(0, 8);
  res.json(results);
});

router.get("/categories", async (req, res): Promise<void> => {
  const categoriesWithCount = await Promise.all(CATEGORIES.map(async cat => {
    const [{ cnt }] = await db.select({ cnt: countFn() }).from(propertiesTable)
      .where(and(eq(propertiesTable.category, cat.name), eq(propertiesTable.isActive, true)));
    return { ...cat, propertyCount: Number(cnt) };
  }));
  res.json(categoriesWithCount);
});

router.get("/stats/platform", async (req, res): Promise<void> => {
  const [{ totalProperties }] = await db.select({ totalProperties: countFn() }).from(propertiesTable)
    .where(eq(propertiesTable.isActive, true));
  const { usersTable, bookingsTable } = await import("@workspace/db");
  const [{ totalUsers }] = await db.select({ totalUsers: countFn() }).from(usersTable);
  const [{ totalBookings }] = await db.select({ totalBookings: countFn() }).from(bookingsTable);
  const [{ avgRating }] = await db.select({ avgRating: sql<number>`COALESCE(AVG(average_rating), 4.7)` }).from(propertiesTable).where(eq(propertiesTable.isActive, true));

  const citySet = new Set(TANZANIAN_CITIES.map(c => c.name));
  res.json({
    totalProperties: Number(totalProperties),
    totalUsers: Number(totalUsers),
    totalBookings: Number(totalBookings),
    totalCities: citySet.size,
    averageRating: parseFloat(String(avgRating ?? 4.7)),
  });
});

export default router;
