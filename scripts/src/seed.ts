import { db, usersTable, propertiesTable, bookingsTable, reviewsTable } from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding DEMOBOOK database...");

  // Create hosts
  const hosts = [
    { email: "amina.hassan@demobook.co.tz", firstName: "Amina", lastName: "Hassan", phone: "+255712345678", bio: "Hospitality professional with 8 years of experience. I love sharing the beauty of Tanzania with travelers from around the world.", location: "Masaki, Dar es Salaam", avatar: "https://i.pravatar.cc/150?img=47" },
    { email: "juma.mwalimu@demobook.co.tz", firstName: "Juma", lastName: "Mwalimu", phone: "+255722345679", bio: "Safari guide turned host. My properties offer the perfect base for exploring Tanzania's incredible wildlife.", location: "Arusha", avatar: "https://i.pravatar.cc/150?img=68" },
    { email: "fatuma.omar@demobook.co.tz", firstName: "Fatuma", lastName: "Omar", phone: "+255732345680", bio: "Born and raised in Zanzibar. My beach houses offer authentic island experiences with all modern amenities.", location: "Stone Town, Zanzibar", avatar: "https://i.pravatar.cc/150?img=44" },
    { email: "david.kimaro@demobook.co.tz", firstName: "David", lastName: "Kimaro", phone: "+255742345681", bio: "Architect and property developer. My spaces are designed with aesthetics and comfort in mind.", location: "Oysterbay, Dar es Salaam", avatar: "https://i.pravatar.cc/150?img=12" },
    { email: "grace.mushi@demobook.co.tz", firstName: "Grace", lastName: "Mushi", phone: "+255752345682", bio: "Former hotel manager offering boutique home experiences in Moshi near Kilimanjaro.", location: "Moshi, Kilimanjaro", avatar: "https://i.pravatar.cc/150?img=45" },
    { email: "rashid.salim@demobook.co.tz", firstName: "Rashid", lastName: "Salim", phone: "+255762345683", bio: "Entrepreneur and property investor offering premium stays across Tanzania's top destinations.", location: "Mikocheni, Dar es Salaam", avatar: "https://i.pravatar.cc/150?img=70" },
  ];

  const passwordHash = await bcrypt.hash("Demo@1234", 10);
  const createdHosts = [];

  for (const host of hosts) {
    const [existing] = await db.select().from(usersTable).where(
      db.$with("check").as(db.select().from(usersTable))
    ).catch(() => []);

    const [created] = await db.insert(usersTable).values({
      email: host.email,
      passwordHash,
      firstName: host.firstName,
      lastName: host.lastName,
      phone: host.phone,
      bio: host.bio,
      avatar: host.avatar,
      location: host.location,
      isHost: true,
      hostSince: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000 * 2),
    }).onConflictDoNothing().returning();
    if (created) createdHosts.push(created);
  }

  // Create guest users
  const guests = [
    { email: "sarah.jones@gmail.com", firstName: "Sarah", lastName: "Jones", avatar: "https://i.pravatar.cc/150?img=32" },
    { email: "omar.sheikh@gmail.com", firstName: "Omar", lastName: "Sheikh", avatar: "https://i.pravatar.cc/150?img=60" },
    { email: "priya.patel@gmail.com", firstName: "Priya", lastName: "Patel", avatar: "https://i.pravatar.cc/150?img=38" },
    { email: "michael.okonkwo@gmail.com", firstName: "Michael", lastName: "Okonkwo", avatar: "https://i.pravatar.cc/150?img=15" },
    { email: "chen.wei@gmail.com", firstName: "Chen", lastName: "Wei", avatar: "https://i.pravatar.cc/150?img=56" },
  ];

  const createdGuests = [];
  for (const guest of guests) {
    const [created] = await db.insert(usersTable).values({
      email: guest.email,
      passwordHash,
      firstName: guest.firstName,
      lastName: guest.lastName,
      avatar: guest.avatar,
      isHost: false,
    }).onConflictDoNothing().returning();
    if (created) createdGuests.push(created);
  }

  if (createdHosts.length === 0) {
    console.log("Hosts already seeded, skipping...");
    return;
  }

  // Tanzanian property images from Unsplash
  const beachImages = [
    "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
    "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800",
    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800",
    "https://images.unsplash.com/photo-1540541338537-51e2a20547fc?w=800",
  ];
  const luxuryImages = [
    "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800",
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
    "https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800",
    "https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?w=800",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800",
  ];
  const cityImages = [
    "https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
    "https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800",
    "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800",
    "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800",
  ];
  const safariImages = [
    "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800",
    "https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800",
    "https://images.unsplash.com/photo-1504198453234-7fa81d1b09cc?w=800",
    "https://images.unsplash.com/photo-1612118886688-5e4e4c36a6f2?w=800",
    "https://images.unsplash.com/photo-1554797589-7241bb691973?w=800",
  ];

  const properties = [
    // Dar es Salaam - Masaki
    { title: "Luxury Penthouse in Masaki Peninsula", description: "Experience Dar es Salaam from the pinnacle of luxury. This stunning penthouse in the prestigious Masaki neighborhood offers panoramic views of the Indian Ocean. Floor-to-ceiling windows flood every room with natural light, while the private rooftop terrace is perfect for sunset cocktails. Walking distance to the best restaurants and boutiques in the city.", city: "Dar es Salaam", neighborhood: "Masaki", lat: -6.7480, lng: 39.2620, pricePerNight: 450000, maxGuests: 4, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "Apartment", category: "Luxury Villas", images: luxuryImages, amenities: ["WiFi", "Air Conditioning", "Swimming Pool", "Gym", "Parking", "Ocean View", "Rooftop Terrace", "24/7 Security", "Smart TV", "Kitchen"], hostIdx: 0, isFeatured: true, cleaningFee: 50000, serviceFee: 54000 },

    // Zanzibar Beach
    { title: "Beachfront Villa at Nungwi Beach", description: "Wake up to turquoise waters and white sand at this exceptional beachfront villa in Nungwi, Zanzibar's most celebrated beach destination. The villa features a private plunge pool that seems to float above the Indian Ocean. Traditional Swahili architecture meets modern luxury in every thoughtful detail.", city: "Zanzibar", neighborhood: "Nungwi", lat: -5.7252, lng: 39.3106, pricePerNight: 580000, maxGuests: 6, bedrooms: 3, bathrooms: 3, beds: 4, propertyType: "Villa", category: "Beach Houses", images: beachImages, amenities: ["Private Pool", "Beach Access", "WiFi", "Air Conditioning", "Kitchen", "BBQ", "Sun Loungers", "Snorkeling Equipment", "Daily Housekeeping", "Airport Transfer"], hostIdx: 2, isFeatured: true, cleaningFee: 75000, serviceFee: 69600 },

    // Oysterbay
    { title: "Modern Apartment in Oysterbay", description: "Stylish and contemporary living in the heart of Oysterbay, one of Dar es Salaam's most desirable coastal neighborhoods. This beautifully designed apartment offers a perfect blend of comfort and elegance, with a furnished balcony overlooking the ocean. Located minutes from the Oysterbay beach and vibrant restaurant strip.", city: "Dar es Salaam", neighborhood: "Oysterbay", lat: -6.7800, lng: 39.2670, pricePerNight: 280000, maxGuests: 3, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Balcony", "Ocean View", "Parking", "Smart TV", "Kitchen", "Washing Machine"], hostIdx: 3, isFeatured: true, cleaningFee: 35000, serviceFee: 33600 },

    // Arusha Safari
    { title: "Safari Retreat near Arusha National Park", description: "Your perfect base for extraordinary wildlife adventures. This serene retreat is nestled in lush gardens just 20 minutes from Arusha National Park and 45 minutes from Kilimanjaro International Airport. After game drives, relax in the infinity pool surrounded by Mount Meru views and spectacular African sunsets.", city: "Arusha", neighborhood: "Njiro", lat: -3.4056, lng: 36.7069, pricePerNight: 320000, maxGuests: 5, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "House", category: "Safari Lodges", images: safariImages, amenities: ["WiFi", "Swimming Pool", "Garden", "BBQ", "Safari Arrangements", "Airport Transfer", "Kitchen", "Parking", "Mountain Views", "Fire Pit"], hostIdx: 1, isFeatured: true, cleaningFee: 45000, serviceFee: 38400 },

    // Stone Town Zanzibar
    { title: "Historic Riad in Zanzibar Stone Town", description: "Step into Zanzibar's UNESCO World Heritage Site with this beautifully restored Swahili riad in the heart of Stone Town. Every room tells a story of centuries of trade, culture, and architecture. The rooftop terrace offers spectacular views across the old city and Indian Ocean. A truly once-in-a-lifetime stay.", city: "Zanzibar", neighborhood: "Stone Town", lat: -6.1622, lng: 39.1921, pricePerNight: 195000, maxGuests: 4, bedrooms: 2, bathrooms: 2, beds: 2, propertyType: "House", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Rooftop Terrace", "Heritage Architecture", "Guided Tours", "Ocean Views", "Breakfast Included", "Historical Library"], hostIdx: 2, isFeatured: false, cleaningFee: 25000, serviceFee: 23400 },

    // Moshi Kilimanjaro
    { title: "Mountain View Cottage near Kilimanjaro", description: "A charming highland cottage with direct views of Africa's highest peak, Mount Kilimanjaro. Perfect for climbers acclimatizing before their ascent or nature lovers wanting a peaceful highland retreat. The surrounding coffee farms offer breathtaking scenery and the local Chagga culture is warm and welcoming.", city: "Moshi", neighborhood: "Shanty Town", lat: -3.3535, lng: 37.3441, pricePerNight: 165000, maxGuests: 4, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Cottage", category: "Mountain Retreats", images: safariImages, amenities: ["WiFi", "Mountain Views", "Garden", "Fire Pit", "Hiking Guides", "Parking", "Kitchen", "BBQ", "Coffee Farm Tours"], hostIdx: 4, isFeatured: false, cleaningFee: 20000, serviceFee: 19800 },

    // Dar es Salaam Mikocheni
    { title: "Cozy Studio in Mikocheni", description: "A modern and efficiently designed studio apartment in the vibrant Mikocheni neighborhood. Perfect for solo travelers or couples. Minutes from the city center, shopping malls, restaurants, and beach clubs. The apartment is fully equipped with everything you need for a comfortable stay.", city: "Dar es Salaam", neighborhood: "Mikocheni", lat: -6.7600, lng: 39.2450, pricePerNight: 85000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Kitchen", "Washing Machine", "Smart TV", "Parking"], hostIdx: 5, isFeatured: false, cleaningFee: 10000, serviceFee: 10200 },

    // Zanzibar Paje Beach
    { title: "Kite Surf Paradise at Paje Beach", description: "Paje Beach is world-famous among kitesurfers, and this bungalow sits right on its shores. The consistent trade winds, shallow lagoon, and vibrant beach community make this the ultimate adventure base. When you're not on the water, relax in hammocks under coconut palms or explore the local village life.", city: "Zanzibar", neighborhood: "Paje", lat: -6.2734, lng: 39.5330, pricePerNight: 210000, maxGuests: 4, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Bungalow", category: "Beach Houses", images: beachImages, amenities: ["WiFi", "Beach Access", "Kitesurfing Equipment Storage", "Outdoor Shower", "Hammocks", "BBQ", "Bicycle Rental", "Airport Transfer"], hostIdx: 2, isFeatured: true, cleaningFee: 30000, serviceFee: 25200 },

    // Bahari Beach
    { title: "Secluded Beach House at Bahari Beach", description: "Escape the city to this secluded luxury beach house on Dar es Salaam's legendary Bahari Beach. 45 minutes north of the city, this private compound offers 180-degree ocean views, a private beach stretch, and a spectacular outdoor entertainment area with boma and fire pit. Pure luxury in a natural paradise.", city: "Dar es Salaam", neighborhood: "Bahari Beach", lat: -6.6500, lng: 39.2700, pricePerNight: 395000, maxGuests: 8, bedrooms: 4, bathrooms: 3, beds: 5, propertyType: "House", category: "Beach Houses", images: beachImages, amenities: ["Private Beach", "Swimming Pool", "WiFi", "BBQ", "Fire Pit", "Boat Dock", "Outdoor Kitchen", "Air Conditioning", "4WD Parking"], hostIdx: 3, isFeatured: true, cleaningFee: 60000, serviceFee: 47400 },

    // Kigamboni
    { title: "Island Family Home in Kigamboni", description: "Accessible via the famous Kigamboni ferry, this spacious family home offers a genuinely local Dar es Salaam experience away from the tourist trail. A large garden for children to play, rooftop sunset views, and the quieter pace of peninsula life make this perfect for families seeking an authentic Tanzania experience.", city: "Dar es Salaam", neighborhood: "Kigamboni", lat: -6.8300, lng: 39.3000, pricePerNight: 145000, maxGuests: 6, bedrooms: 3, bathrooms: 2, beds: 4, propertyType: "House", category: "Family Homes", images: cityImages, amenities: ["WiFi", "Garden", "Parking", "Kitchen", "BBQ", "Rooftop Terrace", "Children Play Area", "Air Conditioning"], hostIdx: 0, isFeatured: false, cleaningFee: 20000, serviceFee: 17400 },

    // Arusha City
    { title: "Modern Executive Suite in Arusha City", description: "Perfectly positioned in Arusha's commercial district, this executive suite is ideal for business travelers and tourists using Arusha as a safari base. High-speed internet, full office setup, and easy access to Arusha's main attractions, shops, and the famous Arusha Cultural Heritage Centre.", city: "Arusha", neighborhood: "Sakina", lat: -3.3742, lng: 36.6783, pricePerNight: 175000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Office Desk", "Smart TV", "Kitchen", "Parking", "Gym Access", "24/7 Security"], hostIdx: 1, isFeatured: false, cleaningFee: 20000, serviceFee: 21000 },

    // Zanzibar North Coast
    { title: "Luxury Ocean Villa in Kendwa", description: "Kendwa's pristine beach is the setting for this extraordinary luxury villa. The infinity pool flows visually into the Indian Ocean, creating a breathtaking illusion of infinity. This is the kind of property you will talk about for years. Discreet service, absolute privacy, and world-class finishes throughout.", city: "Zanzibar", neighborhood: "Kendwa", lat: -5.7575, lng: 39.2889, pricePerNight: 720000, maxGuests: 8, bedrooms: 4, bathrooms: 4, beds: 5, propertyType: "Villa", category: "Luxury Villas", images: luxuryImages, amenities: ["Private Pool", "Beach Access", "Butler Service", "Chef on Request", "WiFi", "Air Conditioning", "Water Sports", "Sunset Deck", "Private Dining", "Airport Transfer"], hostIdx: 2, isFeatured: true, cleaningFee: 100000, serviceFee: 86400 },

    // Mwanza
    { title: "Lakeside Apartment in Mwanza", description: "Perched on the rocky shores of Lake Victoria, this unique apartment offers spectacular lake views and the fascinating spectacle of Mwanza's famous rock formations. The Rock City comes alive at night with vibrant local culture. Ideal for business travelers or adventurous tourists exploring Tanzania's second city.", city: "Mwanza", neighborhood: "Capri Point", lat: -2.5164, lng: 32.8975, pricePerNight: 120000, maxGuests: 3, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Lake Views", "Air Conditioning", "Kitchen", "Parking", "Smart TV", "Balcony"], hostIdx: 3, isFeatured: false, cleaningFee: 15000, serviceFee: 14400 },

    // Kawe
    { title: "Serene Kawe Beach Apartment", description: "A peaceful coastal retreat in Kawe, one of Dar es Salaam's most beloved residential neighborhoods. This meticulously maintained apartment is a five-minute walk from Kawe Beach and surrounded by mature trees and local restaurants. The apartment has been beautifully furnished with handcrafted Tanzanian pieces.", city: "Dar es Salaam", neighborhood: "Kawe", lat: -6.7200, lng: 39.2633, pricePerNight: 175000, maxGuests: 3, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Kitchen", "Garden Access", "Parking", "Smart TV", "Washing Machine", "Beach Nearby"], hostIdx: 5, isFeatured: false, cleaningFee: 20000, serviceFee: 21000 },

    // Upanga
    { title: "Classic Upanga Townhouse", description: "Tucked in the leafy streets of historic Upanga, this classic townhouse offers a rare glimpse into old Dar es Salaam's colonial-era charm. High ceilings, hardwood floors, and beautiful period details have been preserved alongside all modern conveniences. The verdant garden is a private sanctuary in the heart of the city.", city: "Dar es Salaam", neighborhood: "Upanga", lat: -6.8050, lng: 39.2830, pricePerNight: 155000, maxGuests: 4, bedrooms: 2, bathrooms: 2, beds: 3, propertyType: "House", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Garden", "Air Conditioning", "Kitchen", "Parking", "Smart TV", "Historic Architecture", "Security Guard"], hostIdx: 3, isFeatured: false, cleaningFee: 20000, serviceFee: 18600 },

    // Mbeya
    { title: "Highland Lodge in Mbeya", description: "Escape to Tanzania's southern highlands at this stunning mountain lodge near Mbeya. The crisp highland air, rolling tea and coffee plantations, and dramatic escarpments make this a restorative retreat unlike any other. Ideal for nature lovers wanting to explore Kitulo National Park — the Serengeti of wildflowers.", city: "Mbeya", neighborhood: "Mbeya Urban", lat: -8.9000, lng: 33.4600, pricePerNight: 130000, maxGuests: 5, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "House", category: "Mountain Retreats", images: safariImages, amenities: ["WiFi", "Mountain Views", "Garden", "Fire Pit", "Hiking Access", "Kitchen", "BBQ", "Parking", "Coffee Plantation Tour"], hostIdx: 4, isFeatured: false, cleaningFee: 20000, serviceFee: 15600 },

    // Tanga
    { title: "Colonial Boutique Stay in Tanga", description: "Tanga's fascinating colonial heritage is on full display at this beautifully restored mansion. Intricate carved wooden doors, high Swahili ceilings, and a lush inner courtyard make this a truly exceptional stay. Tanga's pristine beaches, historic sites, and relaxed pace make it Tanzania's most underrated destination.", city: "Tanga", neighborhood: "Tanga Central", lat: -5.0785, lng: 39.1009, pricePerNight: 140000, maxGuests: 4, bedrooms: 2, bathrooms: 2, beds: 3, propertyType: "House", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Courtyard", "Air Conditioning", "Kitchen", "Parking", "Heritage Architecture", "Beach Access", "Bicycle Rental"], hostIdx: 4, isFeatured: false, cleaningFee: 20000, serviceFee: 16800 },

    // Dodoma
    { title: "Government District Apartment in Dodoma", description: "Practical and comfortable accommodation in Tanzania's capital city, perfectly situated for business travelers, diplomats, and government visitors. Modern and well-appointed with fast internet, this apartment offers easy access to parliament, government offices, and Dodoma's growing commercial hub.", city: "Dodoma", neighborhood: "Dodoma Central", lat: -6.1731, lng: 35.7395, pricePerNight: 95000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Kitchen", "Parking", "Smart TV", "24/7 Security", "Office Desk"], hostIdx: 5, isFeatured: false, cleaningFee: 12000, serviceFee: 11400 },

    // Zanzibar Matemwe
    { title: "Barefoot Luxury at Matemwe Beach", description: "Matemwe Beach on Zanzibar's east coast offers an untouched paradise experience away from the crowds. This barefoot luxury villa is designed to dissolve the boundary between indoor and outdoor living. Floor-to-ceiling shutters open completely to the ocean breeze, while the tidal pools at low tide create natural swimming pools.", city: "Zanzibar", neighborhood: "Matemwe", lat: -5.9008, lng: 39.4497, pricePerNight: 355000, maxGuests: 5, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "Villa", category: "Beach Houses", images: beachImages, amenities: ["Beach Access", "Natural Pool", "WiFi", "Air Conditioning", "Outdoor Shower", "Snorkeling Equipment", "Kayak", "Daily Housekeeping", "Breakfast Included"], hostIdx: 2, isFeatured: true, cleaningFee: 45000, serviceFee: 42600 },

    // Kariakoo budget
    { title: "Budget-Friendly Room in Kariakoo", description: "Experience authentic Dar es Salaam from the legendary Kariakoo market area. This clean, comfortable private room is ideal for budget-conscious travelers wanting to immerse themselves in the real pulse of the city. The world-famous Kariakoo Market, street food scene, and local shops are all at your doorstep.", city: "Dar es Salaam", neighborhood: "Kariakoo", lat: -6.8147, lng: 39.2795, pricePerNight: 45000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Room", category: "Budget Rooms", images: cityImages, amenities: ["WiFi", "Fan", "Shared Kitchen", "24/7 Security", "Lockers", "Local Guide"], hostIdx: 5, isFeatured: false, cleaningFee: 5000, serviceFee: 5400 },

    // Survey Dar es Salaam
    { title: "Spacious Family Home in Survey Area", description: "A warm and welcoming family home in the quiet Survey area of Dar es Salaam. With a large shaded garden, separate children's play area, and community swimming pool access, this is perfect for families relocating to Tanzania or those wanting a longer-stay local experience. The neighborhood is safe, quiet, and well-connected.", city: "Dar es Salaam", neighborhood: "Survey", lat: -6.8120, lng: 39.2520, pricePerNight: 185000, maxGuests: 7, bedrooms: 4, bathrooms: 2, beds: 5, propertyType: "House", category: "Family Homes", images: cityImages, amenities: ["WiFi", "Garden", "Children Play Area", "Pool Access", "Parking", "Kitchen", "BBQ", "Air Conditioning", "Smart TV"], hostIdx: 0, isFeatured: false, cleaningFee: 25000, serviceFee: 22200 },

    // Moshi luxury
    { title: "Kilimanjaro Executive Chalet", description: "The closest luxury accommodation to Kilimanjaro's Marangu Gate. This executive chalet is the preferred pre-climb and post-summit celebration venue for serious climbers. Your Kilimanjaro guide can be arranged from here, and the staff know every route. The views of the snow-capped summit on clear mornings are simply unforgettable.", city: "Moshi", neighborhood: "Marangu", lat: -3.2536, lng: 37.5269, pricePerNight: 285000, maxGuests: 4, bedrooms: 2, bathrooms: 2, beds: 2, propertyType: "Chalet", category: "Mountain Retreats", images: safariImages, amenities: ["WiFi", "Kilimanjaro Views", "Climbing Gear Storage", "Guide Arrangements", "Kitchen", "Fire Pit", "Mountain Air", "Healthy Breakfast", "Transport to Gate"], hostIdx: 4, isFeatured: true, cleaningFee: 35000, serviceFee: 34200 },

    // Zanzibar budget
    { title: "Cozy Zanzibar Guesthouse", description: "A charming local guesthouse run by a Zanzibari family in the quieter northern reaches of Stone Town. Fresh fruits from the spice garden appear daily at breakfast. The family's knowledge of hidden local spots, best snorkeling sites, and authentic restaurants is your greatest amenity. This is real Zanzibar.", city: "Zanzibar", neighborhood: "Ng'ambo", lat: -6.1750, lng: 39.2100, pricePerNight: 65000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Room", category: "Budget Rooms", images: beachImages, amenities: ["WiFi", "Breakfast Included", "Spice Garden", "Local Tours", "Bicycle Rental", "Fan"], hostIdx: 2, isFeatured: false, cleaningFee: 8000, serviceFee: 7800 },

    // Iringa
    { title: "Highland Farm Stay near Iringa", description: "A magical working farm stay in Tanzania's southern highlands, high above Iringa town. Organic gardens, homegrown coffee, rare highland birds, and magnificent views across the Great Ruaha River valley below. This is slow travel at its most rewarding. Perfect for writers, remote workers, and those seeking genuine peace.", city: "Iringa", neighborhood: "Kihesa", lat: -7.7676, lng: 35.6939, pricePerNight: 110000, maxGuests: 4, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "House", category: "Mountain Retreats", images: safariImages, amenities: ["WiFi", "Farm Experience", "Organic Breakfast", "Coffee Tasting", "Bird Watching", "Hiking Trails", "Fire Pit", "Generator Backup"], hostIdx: 1, isFeatured: false, cleaningFee: 15000, serviceFee: 13200 },

    // Dar es Salaam Tegeta
    { title: "Modern Gated Apartment in Tegeta", description: "A contemporary apartment in the rapidly developing Tegeta corridor, Dar es Salaam's newest urban hotspot. Secure gated complex, modern finishes throughout, and easy access to Bagamoyo Road make this an excellent base for business travelers. The complex features shared gym facilities, rooftop garden, and 24/7 security.", city: "Dar es Salaam", neighborhood: "Tegeta", lat: -6.6925, lng: 39.2283, pricePerNight: 135000, maxGuests: 3, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Gym", "Rooftop Garden", "Air Conditioning", "Kitchen", "24/7 Security", "Parking", "Smart TV"], hostIdx: 5, isFeatured: false, cleaningFee: 15000, serviceFee: 16200 },

    // Zanzibar Kizimkazi
    { title: "Dolphin Cove Beach House", description: "Kizimkazi on Zanzibar's southern tip is famous for one extraordinary thing: swimming with wild dolphins in their natural habitat. This beach house is 10 minutes from the dolphin excursion boats. After an incredible morning with dolphins, return to your private deck, cold Konyagi cocktail in hand, and watch the dhows sail by.", city: "Zanzibar", neighborhood: "Kizimkazi", lat: -6.4633, lng: 39.4781, pricePerNight: 240000, maxGuests: 5, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "House", category: "Beach Houses", images: beachImages, amenities: ["Beach Access", "Dolphin Tours", "WiFi", "Air Conditioning", "Kitchen", "BBQ", "Fishing Rods", "Sunset Terrace", "Kayak"], hostIdx: 2, isFeatured: false, cleaningFee: 30000, serviceFee: 28800 },

    // Arusha luxury
    { title: "Luxury Lodge at Mount Meru Foothills", description: "Set in an exclusive 5-acre estate at the foothills of Mount Meru, this extraordinary lodge is Tanzania's finest pre-safari accommodation. Lush tropical gardens, an outdoor spa, and a dedicated safari concierge ensure every detail of your Tanzania adventure is perfect. Kilimanjaro, Serengeti, and Ngorongoro are all within easy reach.", city: "Arusha", neighborhood: "Usa River", lat: -3.3490, lng: 36.8450, pricePerNight: 650000, maxGuests: 6, bedrooms: 3, bathrooms: 3, beds: 4, propertyType: "Lodge", category: "Safari Lodges", images: safariImages, amenities: ["Infinity Pool", "Spa", "Safari Concierge", "Chef Service", "WiFi", "Air Conditioning", "Sundowner Deck", "Airport Transfer", "Daily Game Drive", "Stargazing Telescope"], hostIdx: 1, isFeatured: true, cleaningFee: 90000, serviceFee: 78000 },

    // Kijitonyama
    { title: "Trendy Kijitonyama Loft", description: "A beautifully converted warehouse loft in the creative hub of Kijitonyama. This is where Dar es Salaam's artists, designers, and entrepreneurs live and work. Industrial-chic interiors, exposed brick, high ceilings, and a curated collection of Tanzanian contemporary art make this the city's most Instagram-worthy stay.", city: "Dar es Salaam", neighborhood: "Kijitonyama", lat: -6.7693, lng: 39.2347, pricePerNight: 195000, maxGuests: 3, bedrooms: 2, bathrooms: 1, beds: 2, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Art Collection", "Coffee Bar", "Air Conditioning", "Smart TV", "Rooftop Access", "Bicycle Provided", "Co-working Desk"], hostIdx: 5, isFeatured: true, cleaningFee: 25000, serviceFee: 23400 },

    // Zanzibar all-inclusive luxury
    { title: "Private Island Retreat off Zanzibar", description: "The ultimate Tanzania experience: a private island retreat just 20 minutes by speedboat from Zanzibar town. The island is yours entirely — no other guests, no neighbors, just pristine nature, a dedicated crew of five, and the endless Indian Ocean. Sandbanks emerge at low tide for the most private picnic on earth.", city: "Zanzibar", neighborhood: "Mnemba", lat: -5.8150, lng: 39.3747, pricePerNight: 1850000, maxGuests: 8, bedrooms: 4, bathrooms: 4, beds: 6, propertyType: "Island", category: "Luxury Villas", images: luxuryImages, amenities: ["Private Island", "Dedicated Crew", "Speedboat Transfer", "All Meals Included", "Water Sports", "Spa Treatments", "Fishing", "Private Chef", "Satellite WiFi", "Sunset Cruises"], hostIdx: 2, isFeatured: true, cleaningFee: 200000, serviceFee: 222000 },

    // Mwenge
    { title: "Artisan Apartment near Mwenge", description: "Located near Mwenge's famous craft village, where Tanzania's finest woodcarvers, batik artists, and jewelry makers work daily. This apartment puts you at the heart of Dar es Salaam's creative economy. Wake up to the sound of carving and the smell of fresh wood, then explore Africa's best craft market right on your doorstep.", city: "Dar es Salaam", neighborhood: "Mwenge", lat: -6.7747, lng: 39.2258, pricePerNight: 115000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Apartment", category: "City Apartments", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Kitchen", "Craft Market Access", "Parking", "Smart TV", "Artisan Tours"], hostIdx: 0, isFeatured: false, cleaningFee: 12000, serviceFee: 13800 },

    // Makumbusho
    { title: "Garden Villa near Makumbusho Village", description: "A peaceful oasis near Dar es Salaam's Makumbusho Village Museum, offering a fascinating window into Tanzania's diverse tribal cultures and traditions. The villa's expansive garden features original Tanzanian sculpture and traditional seating areas. A truly immersive cultural experience in a beautiful residential setting.", city: "Dar es Salaam", neighborhood: "Makumbusho", lat: -6.7544, lng: 39.2158, pricePerNight: 165000, maxGuests: 5, bedrooms: 3, bathrooms: 2, beds: 3, propertyType: "Villa", category: "Family Homes", images: cityImages, amenities: ["WiFi", "Garden", "Air Conditioning", "Kitchen", "Parking", "Cultural Tours", "BBQ", "Smart TV", "Sculpture Garden"], hostIdx: 3, isFeatured: false, cleaningFee: 20000, serviceFee: 19800 },

    // Ubungo
    { title: "Modern Commuter Apartment in Ubungo", description: "Strategically located next to Ubungo Bus Terminal, Tanzania's main long-distance transport hub, this modern apartment is perfect for transit travelers and budget-conscious visitors. Fully equipped, secure, and surprisingly stylish — this is practical Dar es Salaam at its most convenient.", city: "Dar es Salaam", neighborhood: "Ubungo", lat: -6.7919, lng: 39.2028, pricePerNight: 70000, maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, propertyType: "Apartment", category: "Budget Rooms", images: cityImages, amenities: ["WiFi", "Air Conditioning", "Kitchen", "24/7 Security", "Parking", "Smart TV"], hostIdx: 5, isFeatured: false, cleaningFee: 8000, serviceFee: 8400 },
  ];

  console.log("Creating properties...");
  const createdProperties = [];
  for (const prop of properties) {
    if (createdHosts[prop.hostIdx]) {
      const [created] = await db.insert(propertiesTable).values({
        title: prop.title,
        description: prop.description,
        city: prop.city,
        neighborhood: prop.neighborhood,
        country: "Tanzania",
        pricePerNight: prop.pricePerNight,
        currency: "TZS",
        maxGuests: prop.maxGuests,
        bedrooms: prop.bedrooms,
        bathrooms: prop.bathrooms,
        beds: prop.beds,
        propertyType: prop.propertyType,
        category: prop.category,
        images: prop.images,
        amenities: prop.amenities,
        houseRules: ["No smoking", "No pets", "No parties", "Respect quiet hours (10pm-7am)"],
        hostId: createdHosts[prop.hostIdx].id,
        lat: prop.lat,
        lng: prop.lng,
        isFeatured: prop.isFeatured,
        isActive: true,
        cleaningFee: prop.cleaningFee,
        serviceFee: prop.serviceFee,
        minNights: 1,
        averageRating: 4.2 + Math.random() * 0.7,
        reviewCount: Math.floor(Math.random() * 45 + 5),
      }).returning();
      if (created) createdProperties.push(created);
    }
  }

  console.log(`Created ${createdProperties.length} properties`);

  // Seed reviews
  const reviewComments = [
    "Absolutely stunning property! Amina was a fantastic host — responsive, warm, and full of local knowledge. The views were even better in person than in the photos. We'll definitely be back!",
    "Perfect stay in Tanzania. The location in Masaki is ideal — everything you need within walking distance. The apartment is immaculate and the AC works beautifully. Highly recommended.",
    "Juma's safari retreat exceeded every expectation. The pool, the garden, the mountain views — all incredible. He arranged an amazing game drive for us and we saw lions on our first day!",
    "We spent 10 nights here and didn't want to leave. Fatuma's beach house in Zanzibar is paradise on earth. The colors, the sounds, the food nearby — perfect in every way.",
    "Fantastic value for Dar es Salaam. Clean, comfortable, well-located. David was very helpful with restaurant recommendations and we ate like kings every night.",
    "Exceptional! The level of detail and care that has gone into this property is remarkable. Every morning we woke up to spectacular mountain views. Grace is an outstanding host.",
    "This was our family's first trip to Tanzania and Rashid's property made it perfect. The children loved the garden and the neighborhood is wonderfully safe and friendly.",
    "The riad in Stone Town is magical. Wandering the narrow streets of the UNESCO World Heritage Site from this base was like stepping back in time. Utterly unique.",
    "We came to climb Kilimanjaro and this chalet was the perfect base. Exceptional views, wonderful breakfast, and the staff knew every route. Already planning our return trip.",
    "Great location near the craft village. Took us right to the creative heart of Dar es Salaam. Met incredible local artists and brought home the most beautiful souvenirs.",
    "The beach access here is simply extraordinary. We had the stretch of beach entirely to ourselves most mornings. Tanzania really is Africa's hidden gem.",
    "Wonderful host, wonderful property. Every detail thoughtfully considered. The Tanzanian art on the walls made the apartment feel so much more personal than a hotel room.",
    "Superb stay. The infinity pool is as beautiful as the photos suggest, and the Indian Ocean views at sunset are simply breathtaking. Tanzania exceeded our wildest expectations.",
    "Hidden gem! We stumbled across this property almost by accident and it turned out to be the highlight of our Tanzania trip. Genuine local hospitality at its very best.",
    "Excellent choice for business travel in Dar es Salaam. Everything worked, the internet was fast, the location is convenient. Will definitely stay here again on my next trip.",
  ];

  if (createdGuests.length > 0 && createdProperties.length > 0) {
    for (let i = 0; i < Math.min(30, createdProperties.length * 2); i++) {
      const property = createdProperties[Math.floor(Math.random() * createdProperties.length)];
      const user = createdGuests[Math.floor(Math.random() * createdGuests.length)];
      const rating = 4.0 + Math.random() * 1.0;
      await db.insert(reviewsTable).values({
        propertyId: property.id,
        userId: user.id,
        rating,
        cleanliness: rating - 0.2 + Math.random() * 0.4,
        communication: rating - 0.1 + Math.random() * 0.3,
        checkIn: rating - 0.1 + Math.random() * 0.3,
        accuracy: rating - 0.2 + Math.random() * 0.4,
        location: rating - 0.1 + Math.random() * 0.3,
        value: rating - 0.3 + Math.random() * 0.5,
        comment: reviewComments[Math.floor(Math.random() * reviewComments.length)],
      }).catch(() => {});
    }

    // Seed some bookings
    const statuses = ["confirmed", "completed", "pending", "cancelled"];
    for (let i = 0; i < 15; i++) {
      const property = createdProperties[Math.floor(Math.random() * createdProperties.length)];
      const user = createdGuests[Math.floor(Math.random() * createdGuests.length)];
      const nights = Math.floor(Math.random() * 7) + 1;
      const checkInOffset = Math.floor(Math.random() * 60) - 30;
      const checkIn = new Date(Date.now() + checkInOffset * 24 * 60 * 60 * 1000);
      const checkOut = new Date(checkIn.getTime() + nights * 24 * 60 * 60 * 1000);
      const basePrice = property.pricePerNight * nights;
      const serviceFee = Math.round(basePrice * 0.12);
      const cleaningFee = property.cleaningFee ?? 0;

      await db.insert(bookingsTable).values({
        propertyId: property.id,
        userId: user.id,
        checkIn: checkIn.toISOString().split("T")[0],
        checkOut: checkOut.toISOString().split("T")[0],
        guests: Math.floor(Math.random() * property.maxGuests) + 1,
        totalPrice: basePrice + serviceFee + cleaningFee,
        currency: "TZS",
        status: statuses[Math.floor(Math.random() * statuses.length)],
        nights,
        pricePerNight: property.pricePerNight,
        cleaningFee: cleaningFee || null,
        serviceFee: serviceFee || null,
      }).catch(() => {});
    }
  }

  console.log("DEMOBOOK seeding complete!");
}

seed().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
