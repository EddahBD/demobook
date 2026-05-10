import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Search as SearchIcon, SlidersHorizontal, Star, Heart, MapPin, X, Grid3X3, Map as MapIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useListProperties, useListCategories } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

function formatTZS(amount: number) {
  return `TZS ${amount.toLocaleString()}`;
}

function MapPlaceholder({ properties }: { properties: any[] }) {
  return (
    <div className="w-full h-full rounded-2xl overflow-hidden relative" style={{ background: "linear-gradient(135deg, #0d7a6b15 0%, #0d7a6b30 50%, #d4863a15 100%)", border: "1px solid #0d7a6b20" }}>
      <div className="absolute inset-0" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230d7a6b' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }} />
      <div className="absolute inset-0 flex items-center justify-center flex-col">
        <MapPin className="w-12 h-12 text-primary/30 mb-4" />
        <p className="text-primary/50 font-semibold">Interactive Map</p>
        <p className="text-primary/30 text-sm mt-1">{properties.length} properties in view</p>
      </div>
      {properties.slice(0, 8).map((p: any, i: number) => {
        const left = 10 + ((i * 137) % 70);
        const top = 15 + ((i * 89) % 60);
        return (
          <motion.div
            key={p.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="absolute bg-primary text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform"
            style={{ left: `${left}%`, top: `${top}%` }}
          >
            {formatTZS(p.pricePerNight).replace("TZS ", "").split(",")[0]}K
          </motion.div>
        );
      })}
    </div>
  );
}

function PropertyCard({ property, index }: { property: any; index: number }) {
  const [, navigate] = useLocation();
  const [liked, setLiked] = useState(false);
  const images = property.images?.length > 0 ? property.images : ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex gap-4 bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group"
      onClick={() => navigate(`/property/${property.id}`)}
    >
      <div className="relative w-44 shrink-0 overflow-hidden">
        <img src={images[0]} alt={property.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"; }} />
        <button className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 shadow hover:scale-110 transition-transform z-10"
          onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}>
          <Heart className={cn("w-3.5 h-3.5", liked ? "fill-red-500 text-red-500" : "text-gray-600")} />
        </button>
      </div>
      <div className="flex-1 p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight line-clamp-2 flex-1 mr-4">{property.title}</h3>
          <div className="flex items-center gap-1 shrink-0">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold">{(property.averageRating || 0).toFixed(1)}</span>
            <span className="text-xs text-gray-400">({property.reviewCount || 0})</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" />{property.neighborhood}, {property.city}</p>
        <p className="text-xs text-gray-400 mb-3">{property.bedrooms} bed · {property.bathrooms} bath · {property.maxGuests} guests</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {(property.amenities || []).slice(0, 3).map((a: string) => (
            <span key={a} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{a}</span>
          ))}
        </div>
        <p className="text-sm font-bold text-gray-900">{formatTZS(property.pricePerNight)} <span className="font-normal text-gray-500">/ night</span></p>
      </div>
    </motion.div>
  );
}

export default function Search() {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 2000000]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [guests, setGuests] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const city = params.get("city"); if (city) setSearchQuery(city);
    const category = params.get("category"); if (category) setSelectedCategory(category);
    const g = params.get("guests"); if (g) setGuests(parseInt(g));
  }, []);

  const { data: results, isLoading } = useListProperties({
    city: searchQuery || undefined,
    category: selectedCategory || undefined,
    minPrice: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPrice: priceRange[1] < 2000000 ? priceRange[1] : undefined,
    guests: guests > 1 ? guests : undefined,
    sortBy,
    page,
    limit: 20,
  });

  const { data: categories } = useListCategories();

  const properties = (results as any)?.properties || [];
  const total = (results as any)?.total || 0;
  const categoryList = Array.isArray(categories) ? categories : [];

  const clearFilters = () => {
    setSearchQuery(""); setSelectedCategory(""); setPriceRange([0, 2000000]); setGuests(1); setSortBy("createdAt"); setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Search bar */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="container mx-auto px-4 md:px-8 py-4">
          <div className="flex gap-3 items-center">
            <div className="relative flex-1 max-w-lg">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
                placeholder="Search by city, neighborhood..." className="pl-9 h-11 rounded-xl border-gray-200" />
            </div>
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className={cn("rounded-xl h-11 gap-2", showFilters && "border-primary text-primary bg-primary/5")}>
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {(selectedCategory || priceRange[0] > 0 || priceRange[1] < 2000000 || guests > 1) && (
                <span className="w-2 h-2 bg-primary rounded-full" />
              )}
            </Button>
            <Button variant="outline" onClick={() => setShowMap(!showMap)} className={cn("rounded-xl h-11 gap-2", showMap && "border-primary text-primary bg-primary/5")}>
              {showMap ? <Grid3X3 className="w-4 h-4" /> : <MapIcon className="w-4 h-4" />}
              {showMap ? "List" : "Map"}
            </Button>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="h-11 rounded-xl border border-gray-200 px-3 text-sm bg-white outline-none focus:border-primary">
              <option value="createdAt">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* Filters panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="pt-4 pb-2 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Category</p>
                    <div className="flex flex-wrap gap-2">
                      {categoryList.map((cat: any) => (
                        <button key={cat.id} onClick={() => setSelectedCategory(selectedCategory === cat.name ? "" : cat.name)}
                          className={cn("text-xs px-3 py-1.5 rounded-full border transition-all font-medium", selectedCategory === cat.name ? "bg-primary text-white border-primary" : "border-gray-200 text-gray-600 hover:border-primary hover:text-primary")}>
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Price per night (TZS)</p>
                    <Slider value={priceRange} onValueChange={setPriceRange} min={0} max={2000000} step={10000} className="mb-3" />
                    <p className="text-sm text-gray-500">{formatTZS(priceRange[0])} — {formatTZS(priceRange[1])}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Guests</p>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:border-primary text-gray-600 font-bold">−</button>
                      <span className="w-8 text-center font-semibold">{guests}</span>
                      <button onClick={() => setGuests(guests + 1)} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center hover:border-primary text-gray-600 font-bold">+</button>
                    </div>
                    <button onClick={clearFilters} className="mt-3 text-xs text-red-500 hover:underline flex items-center gap-1"><X className="w-3 h-3" />Clear all filters</button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Results */}
      <div className="container mx-auto px-4 md:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-600 font-medium">
            {isLoading ? "Searching..." : `${total} stay${total !== 1 ? "s" : ""}${searchQuery ? ` in "${searchQuery}"` : " across Tanzania"}`}
          </p>
        </div>

        <div className={cn("flex gap-8", showMap && "lg:flex-row flex-col")}>
          {/* List */}
          <div className={cn("flex-1 space-y-4", showMap && "lg:w-1/2")}>
            {isLoading ? (
              [...Array(6)].map((_, i) => (
                <div key={i} className="flex gap-4 bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                  <div className="w-44 h-32 bg-gray-200 shrink-0" />
                  <div className="flex-1 p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                    <div className="h-3 bg-gray-200 rounded w-1/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))
            ) : properties.length > 0 ? (
              properties.map((p: any, i: number) => <PropertyCard key={p.id} property={p} index={i} />)
            ) : (
              <div className="text-center py-20">
                <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No properties found</h3>
                <p className="text-gray-500 mb-6">Try adjusting your filters or search for a different location.</p>
                <Button onClick={clearFilters} variant="outline" className="rounded-xl">Clear filters</Button>
              </div>
            )}

            {/* Pagination */}
            {total > 20 && (
              <div className="flex justify-center gap-2 pt-6">
                <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)} className="rounded-xl">Previous</Button>
                <span className="flex items-center px-4 text-sm text-gray-600">Page {page} of {Math.ceil(total / 20)}</span>
                <Button variant="outline" disabled={page >= Math.ceil(total / 20)} onClick={() => setPage(p => p + 1)} className="rounded-xl">Next</Button>
              </div>
            )}
          </div>

          {/* Map */}
          {showMap && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:w-1/2 h-[600px] lg:h-auto sticky top-36">
              <MapPlaceholder properties={properties} />
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
