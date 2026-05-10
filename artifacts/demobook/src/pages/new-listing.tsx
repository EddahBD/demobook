import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCreateProperty } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const PROPERTY_TYPES = ["Apartment", "House", "Villa", "Cottage", "Chalet", "Bungalow", "Lodge", "Room", "Studio"];
const CATEGORIES = ["Beach Houses", "Safari Lodges", "City Apartments", "Luxury Villas", "Mountain Retreats", "Family Homes", "Island Bungalows", "Budget Rooms"];
const TZ_CITIES = ["Dar es Salaam", "Zanzibar", "Arusha", "Moshi", "Mwanza", "Dodoma", "Tanga", "Mbeya", "Iringa"];
const AMENITIES_LIST = ["WiFi", "Air Conditioning", "Swimming Pool", "Kitchen", "Parking", "Garden", "BBQ", "Gym", "Beach Access", "Ocean View", "Mountain Views", "Safari Arrangements", "Airport Transfer", "Daily Housekeeping", "Smart TV", "Washing Machine", "Fire Pit", "Rooftop Terrace"];

const TZ_COORDS: Record<string, { lat: number; lng: number }> = {
  "Dar es Salaam": { lat: -6.7924, lng: 39.2083 },
  "Zanzibar": { lat: -6.1659, lng: 39.2026 },
  "Arusha": { lat: -3.3869, lng: 36.6830 },
  "Moshi": { lat: -3.3535, lng: 37.3441 },
  "Mwanza": { lat: -2.5164, lng: 32.8975 },
  "Dodoma": { lat: -6.1731, lng: 35.7395 },
  "Tanga": { lat: -5.0785, lng: 39.1009 },
  "Mbeya": { lat: -8.9000, lng: 33.4600 },
  "Iringa": { lat: -7.7676, lng: 35.6939 },
};

export default function NewListing() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const createProperty = useCreateProperty();

  const [form, setForm] = useState({
    title: "", description: "", city: "", neighborhood: "", address: "",
    propertyType: "", category: "", pricePerNight: 150000, cleaningFee: 20000, serviceFee: 0,
    maxGuests: 2, bedrooms: 1, bathrooms: 1, beds: 1, minNights: 1,
    amenities: [] as string[],
    houseRules: ["No smoking", "No parties", "Respect quiet hours"],
    images: ["https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800"],
  });

  const toggleAmenity = (a: string) => setForm(f => ({
    ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a]
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const coords = TZ_COORDS[form.city] || { lat: -6.7924, lng: 39.2083 };
    try {
      const result = await createProperty.mutateAsync({
        data: {
          ...form,
          lat: coords.lat + (Math.random() - 0.5) * 0.05,
          lng: coords.lng + (Math.random() - 0.5) * 0.05,
          country: "Tanzania",
          currency: "TZS",
        }
      });
      toast({ title: "Listing created!", description: "Your property is now live on DEMOBOOK." });
      navigate(`/property/${(result as any).id}`);
    } catch (err: any) {
      toast({ title: "Failed to create listing", description: err?.data?.error || "Please check all fields", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-8 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate("/host")} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Create new listing</h1>
            <p className="text-gray-500 text-sm">Add your property to DEMOBOOK</p>
          </div>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-black text-gray-900 mb-5">Basic Information</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Property title *</Label>
                <Input value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Stunning Beachfront Villa in Zanzibar" required className="h-11 border-gray-200 rounded-xl" />
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Description *</Label>
                <Textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe your property..." required className="border-gray-200 rounded-xl resize-none" rows={4} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Property type *</Label>
                  <select value={form.propertyType} onChange={(e) => setForm(f => ({ ...f, propertyType: e.target.value }))} required className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm bg-white outline-none focus:border-primary">
                    <option value="">Select type...</option>
                    {PROPERTY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Category *</Label>
                  <select value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} required className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm bg-white outline-none focus:border-primary">
                    <option value="">Select category...</option>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Location */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-black text-gray-900 mb-5">Location</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">City *</Label>
                <select value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))} required className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm bg-white outline-none focus:border-primary">
                  <option value="">Select city...</option>
                  {TZ_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Neighborhood *</Label>
                <Input value={form.neighborhood} onChange={(e) => setForm(f => ({ ...f, neighborhood: e.target.value }))} placeholder="e.g. Masaki, Stone Town" required className="h-11 border-gray-200 rounded-xl" />
              </div>
              <div className="col-span-2">
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Address</Label>
                <Input value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Full street address (shown only to confirmed guests)" className="h-11 border-gray-200 rounded-xl" />
              </div>
            </div>
          </motion.div>

          {/* Capacity */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-black text-gray-900 mb-5">Capacity & Layout</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {[
                { label: "Max guests", field: "maxGuests" },
                { label: "Bedrooms", field: "bedrooms" },
                { label: "Beds", field: "beds" },
                { label: "Bathrooms", field: "bathrooms" },
              ].map(item => (
                <div key={item.field}>
                  <Label className="text-sm font-semibold text-gray-700 mb-3 block">{item.label}</Label>
                  <div className="flex items-center gap-2">
                    <button type="button" onClick={() => setForm(f => ({ ...f, [item.field]: Math.max(1, (f as any)[item.field] - 1) }))} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold hover:border-primary">−</button>
                    <span className="w-8 text-center font-semibold">{(form as any)[item.field]}</span>
                    <button type="button" onClick={() => setForm(f => ({ ...f, [item.field]: (f as any)[item.field] + 1 }))} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold hover:border-primary">+</button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Amenities */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-black text-gray-900 mb-5">Amenities</h2>
            <div className="flex flex-wrap gap-2">
              {AMENITIES_LIST.map(a => (
                <button type="button" key={a} onClick={() => toggleAmenity(a)}
                  className={cn("text-sm px-3 py-2 rounded-xl border font-medium transition-all", form.amenities.includes(a) ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-600 hover:border-primary hover:text-primary")}>
                  {a}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Pricing */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl border border-gray-200 p-6">
            <h2 className="text-lg font-black text-gray-900 mb-5">Pricing (TZS)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Price per night *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">TZS</span>
                  <Input type="number" value={form.pricePerNight} onChange={(e) => setForm(f => ({ ...f, pricePerNight: parseInt(e.target.value) || 0 }))} required className="pl-12 h-11 border-gray-200 rounded-xl" />
                </div>
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Cleaning fee</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 font-medium">TZS</span>
                  <Input type="number" value={form.cleaningFee} onChange={(e) => setForm(f => ({ ...f, cleaningFee: parseInt(e.target.value) || 0 }))} className="pl-12 h-11 border-gray-200 rounded-xl" />
                </div>
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Min. nights</Label>
                <Input type="number" value={form.minNights} onChange={(e) => setForm(f => ({ ...f, minNights: parseInt(e.target.value) || 1 }))} min={1} className="h-11 border-gray-200 rounded-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="flex gap-4">
            <Button type="button" variant="outline" onClick={() => navigate("/host")} className="flex-1 h-12 rounded-xl">Cancel</Button>
            <Button type="submit" disabled={createProperty.isPending} className="flex-1 h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold gap-2">
              {createProperty.isPending ? (
                <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating...</span>
              ) : (
                <><Plus className="w-4 h-4" />Create listing</>
              )}
            </Button>
          </motion.div>
        </form>
      </div>
    </div>
  );
}
