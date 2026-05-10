import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MapPin, Users, BedDouble, Bath, Heart, Share2, Shield, ChevronLeft, ChevronRight, X, Calendar, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useGetProperty, useGetSimilarProperties, useAddToWishlist, useRemoveFromWishlist, getGetPropertyQueryKey, getGetSimilarPropertiesQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

function formatTZS(amount: number) {
  return `TZS ${amount.toLocaleString()}`;
}

function ImageGallery({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const imgs = images.length > 0 ? images : ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"];

  return (
    <>
      <div className="relative h-[55vh] min-h-[400px] bg-gray-900 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 h-full gap-1">
          <div className="relative overflow-hidden cursor-pointer" onClick={() => setLightbox(true)}>
            <img src={imgs[0]} alt="Property" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"; }} />
          </div>
          <div className="hidden md:grid grid-cols-2 gap-1">
            {imgs.slice(1, 5).map((img, i) => (
              <div key={i} className="relative overflow-hidden cursor-pointer" onClick={() => { setCurrent(i + 1); setLightbox(true); }}>
                <img src={img} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"; }} />
                {i === 3 && imgs.length > 5 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">+{imgs.length - 5} more</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
            <button onClick={() => setLightbox(false)} className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-full"><X className="w-6 h-6" /></button>
            <button onClick={() => setCurrent(c => Math.max(0, c - 1))} className="absolute left-4 text-white p-2 hover:bg-white/10 rounded-full" disabled={current === 0}><ChevronLeft className="w-8 h-8" /></button>
            <img src={imgs[current]} alt="" className="max-h-[85vh] max-w-[90vw] object-contain" />
            <button onClick={() => setCurrent(c => Math.min(imgs.length - 1, c + 1))} className="absolute right-4 text-white p-2 hover:bg-white/10 rounded-full" disabled={current === imgs.length - 1}><ChevronRight className="w-8 h-8" /></button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">{current + 1} / {imgs.length}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function BookingWidget({ property }: { property: any }) {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);

  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)) : 0;
  const basePrice = property.pricePerNight * (nights || 1);
  const cleaning = property.cleaningFee || 0;
  const service = property.serviceFee || Math.round(basePrice * 0.12);
  const total = basePrice + cleaning + service;

  const handleReserve = () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    const params = new URLSearchParams({ propertyId: property.id, checkIn, checkOut, guests: guests.toString() });
    navigate(`/booking/${property.id}?${params.toString()}`);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-6 sticky top-24">
      <div className="flex items-baseline gap-2 mb-6">
        <span className="text-2xl font-black text-gray-900">{formatTZS(property.pricePerNight)}</span>
        <span className="text-gray-500">/ night</span>
        {property.averageRating > 0 && (
          <div className="ml-auto flex items-center gap-1 text-sm">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="font-semibold">{property.averageRating.toFixed(1)}</span>
            <span className="text-gray-400">({property.reviewCount})</span>
          </div>
        )}
      </div>
      <div className="border border-gray-200 rounded-xl overflow-hidden mb-3">
        <div className="grid grid-cols-2">
          <div className="p-3 border-r border-gray-200">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Check-in</p>
            <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} min={new Date().toISOString().split("T")[0]}
              className="w-full text-sm font-medium bg-transparent outline-none mt-1 text-gray-800" />
          </div>
          <div className="p-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Check-out</p>
            <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn}
              className="w-full text-sm font-medium bg-transparent outline-none mt-1 text-gray-800" />
          </div>
        </div>
        <div className="p-3 border-t border-gray-200">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Guests</p>
          <div className="flex items-center gap-3">
            <button onClick={() => setGuests(Math.max(1, guests - 1))} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary text-sm font-bold">−</button>
            <span className="text-sm font-medium">{guests} guest{guests !== 1 ? "s" : ""}</span>
            <button onClick={() => setGuests(Math.min(property.maxGuests, guests + 1))} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary text-sm font-bold">+</button>
          </div>
        </div>
      </div>
      <Button onClick={handleReserve} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-base mb-4">
        {isAuthenticated ? "Reserve" : "Sign in to Reserve"}
      </Button>
      <p className="text-center text-sm text-gray-400 mb-4">You won't be charged yet</p>
      {nights > 0 && (
        <div className="space-y-3 text-sm border-t border-gray-100 pt-4">
          <div className="flex justify-between"><span className="text-gray-600">{formatTZS(property.pricePerNight)} × {nights} night{nights !== 1 ? "s" : ""}</span><span className="font-medium">{formatTZS(property.pricePerNight * nights)}</span></div>
          {cleaning > 0 && <div className="flex justify-between"><span className="text-gray-600">Cleaning fee</span><span className="font-medium">{formatTZS(cleaning)}</span></div>}
          <div className="flex justify-between"><span className="text-gray-600">Service fee</span><span className="font-medium">{formatTZS(service)}</span></div>
          <Separator />
          <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatTZS(total)}</span></div>
        </div>
      )}
    </div>
  );
}

export default function PropertyDetails() {
  const [, params] = useRoute("/property/:id");
  const [, navigate] = useLocation();
  const [liked, setLiked] = useState(false);
  const { isAuthenticated } = useAuth();

  const id = params?.id;
  const numId = id ? parseInt(id) : 0;
  const { data: property, isLoading } = useGetProperty(numId, { query: { enabled: !!numId, queryKey: getGetPropertyQueryKey(numId) } });
  const { data: similar } = useGetSimilarProperties(numId, { query: { enabled: !!numId, queryKey: getGetSimilarPropertiesQueryKey(numId) } });
  const addWishlist = useAddToWishlist();
  const removeWishlist = useRemoveFromWishlist();

  const toggleWishlist = async () => {
    if (!isAuthenticated) { navigate("/login"); return; }
    if (liked) {
      await removeWishlist.mutateAsync({ propertyId: numId });
    } else {
      await addWishlist.mutateAsync({ propertyId: numId });
    }
    setLiked(!liked);
  };

  if (isLoading) {
    return (
      <div className="pt-16 animate-pulse">
        <div className="h-[55vh] bg-gray-200" />
        <div className="container mx-auto px-4 md:px-8 py-8">
          <div className="h-8 bg-gray-200 rounded w-2/3 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Property not found</h2>
          <Button onClick={() => navigate("/search")} className="bg-primary text-white rounded-xl mt-4">Browse Properties</Button>
        </div>
      </div>
    );
  }

  const p = property as any;
  const reviews = p.reviews || [];
  const similarList = Array.isArray(similar) ? similar : [];

  return (
    <div className="min-h-screen pt-16">
      <ImageGallery images={p.images || []} />

      <div className="container mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-1 rounded-full">{p.category}</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">{p.propertyType}</span>
                </div>
                <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-2">{p.title}</h1>
                <div className="flex items-center gap-2 text-sm text-gray-600 flex-wrap">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold">{(p.averageRating || 0).toFixed(1)}</span>
                  <span className="text-gray-400">({p.reviewCount || 0} reviews)</span>
                  <span className="text-gray-300">·</span>
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>{p.neighborhood}, {p.city}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" className="rounded-xl gap-2"><Share2 className="w-4 h-4" />Share</Button>
                <Button variant="outline" size="sm" onClick={toggleWishlist} className={cn("rounded-xl gap-2", liked && "border-red-200 text-red-500 bg-red-50")}>
                  <Heart className={cn("w-4 h-4", liked && "fill-red-500")} />{liked ? "Saved" : "Save"}
                </Button>
              </div>
            </div>

            <Separator className="mb-6" />

            {/* Stats */}
            <div className="flex gap-6 mb-6 flex-wrap">
              {[
                { icon: Users, label: `${p.maxGuests} guests` },
                { icon: BedDouble, label: `${p.bedrooms} bedroom${p.bedrooms !== 1 ? "s" : ""}` },
                { icon: BedDouble, label: `${p.beds} bed${p.beds !== 1 ? "s" : ""}` },
                { icon: Bath, label: `${p.bathrooms} bath${p.bathrooms !== 1 ? "s" : ""}` },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-gray-700">
                  <item.icon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
              ))}
            </div>

            <Separator className="mb-6" />

            {/* Host */}
            {p.host && (
              <div className="flex items-center gap-4 mb-8 p-5 bg-gray-50 rounded-2xl">
                <Avatar className="w-14 h-14 border-2 border-primary/20">
                  <AvatarImage src={p.host.avatar || ""} />
                  <AvatarFallback className="bg-primary text-white font-bold text-lg">{p.host.firstName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-gray-900">Hosted by {p.host.firstName} {p.host.lastName}</p>
                  {p.host.hostSince && <p className="text-sm text-gray-500">Host since {new Date(p.host.hostSince).getFullYear()}</p>}
                  {p.host.bio && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{p.host.bio}</p>}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="mb-8">
              <h2 className="text-xl font-black text-gray-900 mb-4">About this property</h2>
              <p className="text-gray-600 leading-relaxed">{p.description}</p>
            </div>

            <Separator className="mb-8" />

            {/* Amenities */}
            {p.amenities?.length > 0 && (
              <>
                <div className="mb-8">
                  <h2 className="text-xl font-black text-gray-900 mb-4">What's included</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {p.amenities.map((amenity: string) => (
                      <div key={amenity} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
                        <Check className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-sm text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <Separator className="mb-8" />
              </>
            )}

            {/* House Rules */}
            {p.houseRules?.length > 0 && (
              <>
                <div className="mb-8">
                  <h2 className="text-xl font-black text-gray-900 mb-4">House rules</h2>
                  <div className="space-y-2">
                    {p.houseRules.map((rule: string) => (
                      <div key={rule} className="flex items-center gap-3 text-sm text-gray-600">
                        <Shield className="w-4 h-4 text-amber-500 shrink-0" />{rule}
                      </div>
                    ))}
                  </div>
                </div>
                <Separator className="mb-8" />
              </>
            )}

            {/* Map placeholder */}
            <div className="mb-8">
              <h2 className="text-xl font-black text-gray-900 mb-2">Location</h2>
              <p className="text-gray-500 text-sm mb-4">{p.neighborhood}, {p.city}, Tanzania</p>
              <div className="h-48 rounded-2xl overflow-hidden" style={{ background: "linear-gradient(135deg, #0d7a6b20, #d4863a15)", border: "1px solid #0d7a6b20" }}>
                <div className="w-full h-full flex items-center justify-center flex-col gap-2">
                  <MapPin className="w-8 h-8 text-primary/40" />
                  <p className="text-primary/50 font-medium text-sm">{p.neighborhood}, {p.city}</p>
                  <p className="text-primary/30 text-xs">{p.lat?.toFixed(4)}, {p.lng?.toFixed(4)}</p>
                </div>
              </div>
            </div>

            <Separator className="mb-8" />

            {/* Reviews */}
            {reviews.length > 0 && (
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <h2 className="text-xl font-black text-gray-900">{(p.averageRating || 0).toFixed(1)} · {p.reviewCount} review{p.reviewCount !== 1 ? "s" : ""}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {reviews.slice(0, 6).map((review: any) => (
                    <div key={review.id} className="p-4 bg-gray-50 rounded-2xl">
                      <div className="flex items-center gap-3 mb-3">
                        <Avatar className="w-9 h-9">
                          <AvatarImage src={review.user?.avatar || ""} />
                          <AvatarFallback className="bg-primary text-white text-sm font-bold">{review.user?.firstName?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold text-sm">{review.user?.firstName} {review.user?.lastName}</p>
                          <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                        </div>
                        <div className="ml-auto flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="text-sm font-semibold">{review.rating?.toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{review.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Similar Properties */}
            {similarList.length > 0 && (
              <div>
                <h2 className="text-xl font-black text-gray-900 mb-4">Similar stays in {p.city}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {similarList.slice(0, 3).map((sim: any) => (
                    <div key={sim.id} className="cursor-pointer group rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
                      onClick={() => navigate(`/property/${sim.id}`)}>
                      <div className="aspect-[4/3] overflow-hidden">
                        <img src={sim.images?.[0] || "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400"} alt={sim.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400"; }} />
                      </div>
                      <div className="p-3">
                        <p className="font-semibold text-sm text-gray-900 line-clamp-1">{sim.title}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{sim.neighborhood}</p>
                        <p className="text-sm font-bold mt-1">{formatTZS(sim.pricePerNight)} <span className="font-normal text-gray-400">/ night</span></p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Widget */}
          <div className="lg:w-80 xl:w-96 shrink-0">
            <BookingWidget property={p} />
          </div>
        </div>
      </div>
    </div>
  );
}
