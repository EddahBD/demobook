import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Search, MapPin, Calendar, Users, Star, Heart, ArrowRight,
  Waves, TreePine, Building2, Crown, Home as HomeIcon, Mountain, Sun,
  Shield, Award, Clock, Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGetFeaturedProperties, useListCities, useListCategories, useGetPlatformStats } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=85",
  "https://images.unsplash.com/photo-1586861203927-800a5acdce4d?w=1600&q=85",
  "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1600&q=85",
  "https://images.unsplash.com/photo-1516426122078-c23e76319801?w=1600&q=85",
];

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  "Beach Houses": Waves,
  "Safari Lodges": TreePine,
  "City Apartments": Building2,
  "Luxury Villas": Crown,
  "Budget Rooms": HomeIcon,
  "Family Homes": HomeIcon,
  "Mountain Retreats": Mountain,
  "Island Bungalows": Sun,
};

function formatTZS(amount: number) {
  return `TZS ${amount.toLocaleString()}`;
}

function PropertyCard({ property, index }: { property: any; index: number }) {
  const [, navigate] = useLocation();
  const [liked, setLiked] = useState(false);
  const images = property.images?.length > 0 ? property.images : ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.5 }}
      className="group cursor-pointer"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="relative overflow-hidden rounded-2xl aspect-[4/3] mb-3">
        <img
          src={images[0]}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
        <button
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm shadow hover:scale-110 transition-transform z-10"
          onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
        >
          <Heart className={cn("w-4 h-4 transition-colors", liked ? "fill-red-500 text-red-500" : "text-gray-600")} />
        </button>
        {property.isFeatured && (
          <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full">Featured</div>
        )}
      </div>
      <div>
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-1 flex-1 mr-2">{property.title}</h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium">{(property.averageRating || 0).toFixed(1)}</span>
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-1">{property.neighborhood}, {property.city}</p>
        <p className="text-sm font-semibold text-gray-900">{formatTZS(property.pricePerNight)} <span className="font-normal text-gray-500">/ night</span></p>
      </div>
    </motion.div>
  );
}

function HeroSearch() {
  const [, navigate] = useLocation();
  const [query, setQuery] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query) params.set("city", query);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    navigate(`/search?${params.toString()}`);
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.7 }}
      className="bg-white rounded-2xl shadow-2xl p-2 flex flex-col md:flex-row gap-2 max-w-4xl mx-auto"
    >
      <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors">
        <MapPin className="w-5 h-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Where</p>
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Dar es Salaam, Zanzibar..." className="border-0 p-0 h-auto text-sm font-medium placeholder:text-gray-400 focus-visible:ring-0 bg-transparent" onKeyDown={(e) => e.key === "Enter" && handleSearch()} />
        </div>
      </div>
      <div className="hidden md:block w-px bg-gray-200 my-2" />
      <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors">
        <Calendar className="w-5 h-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Check in</p>
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full border-0 p-0 text-sm font-medium bg-transparent outline-none text-gray-700" min={new Date().toISOString().split("T")[0]} />
        </div>
      </div>
      <div className="hidden md:block w-px bg-gray-200 my-2" />
      <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors">
        <Calendar className="w-5 h-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Check out</p>
          <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full border-0 p-0 text-sm font-medium bg-transparent outline-none text-gray-700" min={checkIn || new Date().toISOString().split("T")[0]} />
        </div>
      </div>
      <div className="hidden md:block w-px bg-gray-200 my-2" />
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 transition-colors">
        <Users className="w-5 h-5 text-primary shrink-0" />
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Guests</p>
          <select value={guests} onChange={(e) => setGuests(e.target.value)} className="border-0 p-0 text-sm font-medium bg-transparent outline-none text-gray-700">
            {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} guest{n !== 1 ? "s" : ""}</option>)}
          </select>
        </div>
      </div>
      <Button onClick={handleSearch} size="lg" className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8 font-semibold">
        <Search className="w-4 h-4 mr-2" />Search
      </Button>
    </motion.div>
  );
}

export default function HomePage() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [, navigate] = useLocation();
  const featuredRef = useRef(null);
  const citiesRef = useRef(null);
  const featuredInView = useInView(featuredRef, { once: true, margin: "-100px" });
  const citiesInView = useInView(citiesRef, { once: true, margin: "-100px" });

  const { data: featured } = useGetFeaturedProperties({ limit: 8 });
  const { data: cities } = useListCities();
  const { data: categories } = useListCategories();
  const { data: stats } = useGetPlatformStats();

  useEffect(() => {
    const interval = setInterval(() => setHeroIdx(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(interval);
  }, []);

  const featuredList = Array.isArray(featured) ? featured : [];
  const cityList = Array.isArray(cities) ? cities : [];
  const categoryList = Array.isArray(categories) ? categories : [];

  const fallbackCities = [
    { id: 1, name: "Dar es Salaam", region: "Dar es Salaam", propertyCount: 15, imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800" },
    { id: 2, name: "Zanzibar", region: "Zanzibar", propertyCount: 8, imageUrl: "https://images.unsplash.com/photo-1586861203927-800a5acdce4d?w=800" },
    { id: 3, name: "Arusha", region: "Arusha", propertyCount: 5, imageUrl: "https://images.unsplash.com/photo-1548366086-7f1b76106622?w=800" },
    { id: 4, name: "Moshi", region: "Kilimanjaro", propertyCount: 3, imageUrl: "https://images.unsplash.com/photo-1518195729701-bb09e06b7bb7?w=800" },
    { id: 5, name: "Mwanza", region: "Mwanza", propertyCount: 2, imageUrl: "https://images.unsplash.com/photo-1611348586804-61bf6c080437?w=800" },
    { id: 6, name: "Tanga", region: "Tanga", propertyCount: 2, imageUrl: "https://images.unsplash.com/photo-1584979247747-3c21b3e50c24?w=800" },
  ];
  const displayCities = cityList.length > 0 ? cityList : fallbackCities;

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative h-[88vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.div key={heroIdx} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} className="absolute inset-0">
            <img src={HERO_IMAGES[heroIdx]} alt="Tanzania" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
          </motion.div>
        </AnimatePresence>
        <div className="relative z-10 text-center text-white px-4 w-full max-w-5xl mx-auto">
          <motion.p initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-amber-400 font-semibold text-sm uppercase tracking-widest mb-4">Tanzania's Premier Rental Platform</motion.p>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Find Your Perfect<br /><span className="text-amber-400">Tanzania</span> Stay
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-lg md:text-xl text-white/80 mb-10 max-w-xl mx-auto">
            From Zanzibar's pristine beaches to Kilimanjaro's misty peaks — discover extraordinary stays across East Africa's most magical destination.
          </motion.p>
          <HeroSearch />
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="flex items-center justify-center gap-6 mt-8 text-white/70 text-sm flex-wrap">
            <span className="flex items-center gap-2"><Star className="w-4 h-4 text-amber-400 fill-amber-400" /> {(stats as any)?.totalProperties || "30"}+ Properties</span>
            <span className="text-white/30 hidden sm:block">|</span>
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> 8 Cities</span>
            <span className="text-white/30 hidden sm:block">|</span>
            <span className="flex items-center gap-2"><Shield className="w-4 h-4 text-green-400" /> Verified Hosts</span>
          </motion.div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          {HERO_IMAGES.map((_, i) => (
            <button key={i} onClick={() => setHeroIdx(i)} className={cn("rounded-full transition-all duration-300", i === heroIdx ? "w-8 h-2 bg-amber-400" : "w-2 h-2 bg-white/50")} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="py-10 border-b border-gray-100">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex gap-8 overflow-x-auto pb-2 scrollbar-hide">
            {(categoryList.length > 0 ? categoryList : [
              { id: 1, name: "Beach Houses", propertyCount: 6 },
              { id: 2, name: "Safari Lodges", propertyCount: 4 },
              { id: 3, name: "City Apartments", propertyCount: 12 },
              { id: 4, name: "Luxury Villas", propertyCount: 5 },
              { id: 5, name: "Mountain Retreats", propertyCount: 3 },
              { id: 6, name: "Family Homes", propertyCount: 4 },
              { id: 7, name: "Budget Rooms", propertyCount: 3 },
              { id: 8, name: "Island Bungalows", propertyCount: 2 },
            ]).map((cat: any, i: number) => {
              const Icon = CATEGORY_ICONS[cat.name] || HomeIcon;
              return (
                <motion.button key={cat.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/search?category=${encodeURIComponent(cat.name)}`)}
                  className="flex flex-col items-center gap-2 min-w-[80px] group pb-2 border-b-2 border-transparent hover:border-primary transition-all"
                >
                  <Icon className="w-6 h-6 text-gray-400 group-hover:text-primary transition-colors" />
                  <span className="text-xs font-medium text-gray-500 group-hover:text-primary whitespace-nowrap transition-colors">{cat.name}</span>
                  <span className="text-xs text-gray-400">{cat.propertyCount}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section ref={featuredRef} className="py-16">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={featuredInView ? { opacity: 1, y: 0 } : {}} className="flex items-end justify-between mb-10">
            <div>
              <p className="text-primary font-semibold text-sm uppercase tracking-wide mb-2">Hand-picked for you</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900">Featured Properties</h2>
            </div>
            <Button variant="ghost" onClick={() => navigate("/search")} className="hidden md:flex items-center gap-2 text-primary font-semibold">
              View all <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
          {featuredList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredList.map((p: any, i: number) => <PropertyCard key={p.id} property={p} index={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-2xl aspect-[4/3] mb-3" />
                  <div className="h-4 bg-gray-200 rounded mb-2 w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </div>
              ))}
            </div>
          )}
          <div className="mt-8 text-center md:hidden">
            <Button onClick={() => navigate("/search")} className="bg-primary text-white">View all properties</Button>
          </div>
        </div>
      </section>

      {/* Cities */}
      <section ref={citiesRef} className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 md:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={citiesInView ? { opacity: 1, y: 0 } : {}} className="text-center mb-10">
            <p className="text-primary font-semibold text-sm uppercase tracking-wide mb-2">Explore Tanzania</p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">Popular Destinations</h2>
            <p className="text-gray-500 mt-3 max-w-xl mx-auto">From the spice-scented streets of Zanzibar to the gateway city for Africa's greatest wildlife reserves.</p>
          </motion.div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {displayCities.slice(0, 6).map((city: any, i: number) => (
              <motion.button key={city.id} initial={{ opacity: 0, scale: 0.95 }} animate={citiesInView ? { opacity: 1, scale: 1 } : {}} transition={{ delay: i * 0.06 }}
                onClick={() => navigate(`/search?city=${encodeURIComponent(city.name)}`)}
                className={cn("relative overflow-hidden rounded-2xl group", i < 2 ? "aspect-[4/5]" : "aspect-square")}
              >
                <img src={city.imageUrl} alt={city.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800"; }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-3 left-3 text-white text-left">
                  <p className="font-bold text-sm leading-tight">{city.name}</p>
                  <p className="text-xs text-white/80">{city.propertyCount} stays</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* Why DEMOBOOK */}
      <section className="py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="text-center mb-14">
            <p className="text-primary font-semibold text-sm uppercase tracking-wide mb-2">Why choose us</p>
            <h2 className="text-3xl md:text-4xl font-black text-gray-900">The DEMOBOOK Difference</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Shield, title: "Verified Properties", desc: "Every property is personally verified by our local team. What you see is exactly what you get — no surprises." },
              { icon: Award, title: "Curated Excellence", desc: "Our editorial team handpicks only the finest properties. Mediocre stays don't make the cut. Period." },
              { icon: Clock, title: "24/7 Local Support", desc: "Our Tanzania-based support team is available around the clock, in Swahili and English." },
              { icon: Globe, title: "Local Expertise", desc: "Born in Tanzania, built for Tanzania. We know every neighborhood, every beach, every hidden gem." },
              { icon: Star, title: "Genuine Reviews", desc: "Only guests who actually stayed can leave reviews. Every rating you see is authentic." },
              { icon: HomeIcon, title: "Instant Booking", desc: "No waiting, no uncertainty. Book your perfect Tanzania stay in seconds and get immediate confirmation." },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="flex gap-5 p-6 rounded-2xl hover:bg-primary/5 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: `${(stats as any)?.totalProperties || "30"}+`, label: "Properties" },
              { value: "8", label: "Cities" },
              { value: `${(stats as any)?.totalUsers || "50"}+`, label: "Happy Guests" },
              { value: `${((stats as any)?.averageRating || 4.8).toFixed(1)}`, label: "Average Rating" },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <p className="text-4xl md:text-5xl font-black text-amber-400 mb-2">{item.value}</p>
                <p className="text-white/70 font-medium">{item.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Become a Host CTA */}
      <section className="py-20">
        <div className="container mx-auto px-4 md:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200 p-10 md:p-16">
            <div className="absolute inset-y-0 right-0 w-2/5 opacity-30 hidden md:block">
              <img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800" alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-amber-50 to-transparent" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <p className="text-amber-700 font-semibold text-sm uppercase tracking-wide mb-3">For property owners</p>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">Your property.<br />Tanzania's guests.</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">Join Tanzania's fastest-growing hospitality community. List your space and start earning — beach house, safari lodge, city apartment, or anything in between.</p>
              <Button onClick={() => navigate("/become-host")} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8 py-3 font-semibold">
                Become a Host <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-gray-400 py-16">
        <div className="container mx-auto px-4 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">D</div>
                <span className="font-black text-xl text-white tracking-tight">DEMOBOOK</span>
              </div>
              <p className="text-sm leading-relaxed">Tanzania's premier property rental platform. From Zanzibar to Kilimanjaro.</p>
            </div>
            {[
              { title: "Explore", links: ["Dar es Salaam", "Zanzibar", "Arusha", "Moshi", "All Cities"] },
              { title: "Categories", links: ["Beach Houses", "Safari Lodges", "Luxury Villas", "City Apartments"] },
              { title: "Company", links: ["About DEMOBOOK", "Become a Host", "Help Center", "Terms & Privacy"] },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-white font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">{col.links.map(link => <li key={link}><a href="#" className="text-sm hover:text-white transition-colors">{link}</a></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2026 DEMOBOOK. Tanzania's home for extraordinary stays.</p>
            <p className="text-sm text-primary font-medium">Built with love in Dar es Salaam</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
