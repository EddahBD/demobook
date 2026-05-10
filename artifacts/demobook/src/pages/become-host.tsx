import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Home, MapPin, FileText, Camera, CheckCircle, ChevronRight, ChevronLeft, Star, Shield, TrendingUp, Waves, TreePine, Building2, Crown, Mountain, Sun, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBecomeHost } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const PROPERTY_TYPES = ["Apartment", "House", "Villa", "Cottage", "Chalet", "Bungalow", "Lodge", "Room", "Studio"];
const CATEGORIES = [
  { name: "Beach Houses", icon: Waves },
  { name: "Safari Lodges", icon: TreePine },
  { name: "City Apartments", icon: Building2 },
  { name: "Luxury Villas", icon: Crown },
  { name: "Mountain Retreats", icon: Mountain },
  { name: "Family Homes", icon: Users },
  { name: "Island Bungalows", icon: Sun },
  { name: "Budget Rooms", icon: Home },
];
const TZ_CITIES = ["Dar es Salaam", "Zanzibar", "Arusha", "Moshi", "Mwanza", "Dodoma", "Tanga", "Mbeya", "Iringa"];
const AMENITIES_LIST = ["WiFi", "Air Conditioning", "Swimming Pool", "Kitchen", "Parking", "Garden", "BBQ", "Gym", "Beach Access", "Ocean View", "Mountain Views", "Safari Arrangements", "Airport Transfer", "Daily Housekeeping", "Smart TV", "Washing Machine"];
const STEPS = [
  { icon: Star, title: "Welcome", desc: "Start your hosting journey" },
  { icon: Home, title: "Property type", desc: "What kind of space?" },
  { icon: MapPin, title: "Location", desc: "Where is it?" },
  { icon: FileText, title: "Details", desc: "Tell guests about it" },
  { icon: Camera, title: "Pricing", desc: "Set your rates" },
  { icon: CheckCircle, title: "Review", desc: "Almost done!" },
];

export default function BecomeHost() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    propertyType: "",
    category: "",
    city: "",
    neighborhood: "",
    address: "",
    title: "",
    description: "",
    bedrooms: 1,
    bathrooms: 1,
    beds: 1,
    maxGuests: 2,
    amenities: [] as string[],
    pricePerNight: 150000,
    cleaningFee: 20000,
    minNights: 1,
    lat: -6.7924,
    lng: 39.2083,
    hostBio: user?.bio || "",
  });
  const becomeHost = useBecomeHost();

  const toggleAmenity = (a: string) => setForm(f => ({
    ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a]
  }));

  const handleFinish = async () => {
    try {
      await becomeHost.mutateAsync({ data: { hostBio: form.hostBio } });
      toast({ title: "Congratulations! You're now a DEMOBOOK host!" });
      navigate("/host");
    } catch (err: any) {
      toast({ title: "Error", description: err?.data?.error || "Something went wrong", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-8 max-w-3xl">
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold text-gray-500">Step {step + 1} of {STEPS.length}</p>
            <p className="text-sm font-bold text-primary">{STEPS[step].title}</p>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div className="h-full bg-primary rounded-full" animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }} transition={{ duration: 0.4 }} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
            className="bg-white rounded-2xl border border-gray-200 p-8">

            {step === 0 && (
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
                  <TrendingUp className="w-10 h-10 text-primary" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4">Become a DEMOBOOK Host</h2>
                <p className="text-gray-500 mb-8 leading-relaxed max-w-md mx-auto">
                  Join Tanzania's fastest-growing hospitality platform. Earn income from your property while sharing the magic of Tanzania with travelers from around the world.
                </p>
                <div className="grid grid-cols-3 gap-4 mb-8">
                  {[
                    { icon: Shield, title: "Protected", desc: "Host guarantee & liability coverage" },
                    { icon: TrendingUp, title: "Earn more", desc: "Set your own price and availability" },
                    { icon: Star, title: "Your rules", desc: "Full control over who stays" },
                  ].map((item, i) => (
                    <div key={i} className="p-4 rounded-xl bg-gray-50 text-center">
                      <item.icon className="w-6 h-6 text-primary mx-auto mb-2" />
                      <p className="text-sm font-bold text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">What type of property are you listing?</h2>
                <p className="text-gray-500 mb-6">Guests will see this to help them understand your space.</p>
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-700 mb-3">Property type</p>
                  <div className="grid grid-cols-3 gap-2">
                    {PROPERTY_TYPES.map(type => (
                      <button key={type} onClick={() => setForm(f => ({ ...f, propertyType: type }))}
                        className={cn("p-3 rounded-xl border text-sm font-medium transition-all text-center", form.propertyType === type ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-600 hover:border-primary hover:text-primary")}>
                        {type}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-3">Category</p>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map(cat => (
                      <button key={cat.name} onClick={() => setForm(f => ({ ...f, category: cat.name }))}
                        className={cn("p-3 rounded-xl border flex items-center gap-3 text-sm font-medium transition-all", form.category === cat.name ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-600 hover:border-primary hover:text-primary")}>
                        <cat.icon className="w-4 h-4 shrink-0" />{cat.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Where is your property located?</h2>
                <p className="text-gray-500 mb-6">Your exact address is only shown to confirmed guests.</p>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">City</Label>
                    <select value={form.city} onChange={(e) => setForm(f => ({ ...f, city: e.target.value }))} className="w-full h-11 rounded-xl border border-gray-200 px-3 text-sm bg-white outline-none focus:border-primary">
                      <option value="">Select a city...</option>
                      {TZ_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Neighborhood</Label>
                    <Input value={form.neighborhood} onChange={(e) => setForm(f => ({ ...f, neighborhood: e.target.value }))} placeholder="e.g. Masaki, Stone Town, Njiro" className="h-11 border-gray-200 rounded-xl" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Full address</Label>
                    <Input value={form.address} onChange={(e) => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Street address (shown only to confirmed guests)" className="h-11 border-gray-200 rounded-xl" />
                  </div>
                </div>
                {/* Placeholder map */}
                <div className="mt-6 h-40 rounded-2xl flex items-center justify-center flex-col gap-2" style={{ background: "linear-gradient(135deg, #0d7a6b15, #d4863a10)", border: "1px solid #0d7a6b20" }}>
                  <MapPin className="w-8 h-8 text-primary/40" />
                  <p className="text-sm text-primary/50 font-medium">{form.city || "Select a city to see map"}</p>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Tell guests about your property</h2>
                <p className="text-gray-500 mb-6">A great description helps guests understand what makes your place special.</p>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Property title</Label>
                    <Input value={form.title} onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Stunning Beachfront Villa in Zanzibar" className="h-11 border-gray-200 rounded-xl" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Description</Label>
                    <Textarea value={form.description} onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe what makes your property unique..." className="border-gray-200 rounded-xl resize-none" rows={4} />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Bedrooms", field: "bedrooms" },
                      { label: "Beds", field: "beds" },
                      { label: "Bathrooms", field: "bathrooms" },
                      { label: "Max guests", field: "maxGuests" },
                    ].map(item => (
                      <div key={item.field}>
                        <Label className="text-sm font-semibold text-gray-700 mb-2 block">{item.label}</Label>
                        <div className="flex items-center gap-2">
                          <button onClick={() => setForm(f => ({ ...f, [item.field]: Math.max(1, (f as any)[item.field] - 1) }))} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-sm font-bold hover:border-primary">−</button>
                          <span className="w-6 text-center text-sm font-semibold">{(form as any)[item.field]}</span>
                          <button onClick={() => setForm(f => ({ ...f, [item.field]: (f as any)[item.field] + 1 }))} className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-sm font-bold hover:border-primary">+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-3 block">Amenities</Label>
                    <div className="flex flex-wrap gap-2">
                      {AMENITIES_LIST.map(a => (
                        <button key={a} onClick={() => toggleAmenity(a)}
                          className={cn("text-xs px-3 py-1.5 rounded-full border font-medium transition-all", form.amenities.includes(a) ? "border-primary bg-primary/5 text-primary" : "border-gray-200 text-gray-600 hover:border-primary")}>
                          {a}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Set your price</h2>
                <p className="text-gray-500 mb-6">You can always change your price later. We'll show you what similar properties charge.</p>
                <div className="space-y-5">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Price per night (TZS)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">TZS</span>
                      <Input type="number" value={form.pricePerNight} onChange={(e) => setForm(f => ({ ...f, pricePerNight: parseInt(e.target.value) || 0 }))} className="pl-14 h-12 border-gray-200 rounded-xl text-lg font-bold" />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Typical range: TZS 50,000 – 2,000,000 per night</p>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Cleaning fee (TZS)</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 font-medium">TZS</span>
                      <Input type="number" value={form.cleaningFee} onChange={(e) => setForm(f => ({ ...f, cleaningFee: parseInt(e.target.value) || 0 }))} className="pl-14 h-11 border-gray-200 rounded-xl" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Minimum nights</Label>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setForm(f => ({ ...f, minNights: Math.max(1, f.minNights - 1) }))} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold hover:border-primary">−</button>
                      <span className="w-8 text-center font-semibold">{form.minNights}</span>
                      <button onClick={() => setForm(f => ({ ...f, minNights: f.minNights + 1 }))} className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center font-bold hover:border-primary">+</button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-2 block">Your hosting bio</Label>
                    <Textarea value={form.hostBio} onChange={(e) => setForm(f => ({ ...f, hostBio: e.target.value }))} placeholder="Tell guests about yourself as a host..." className="border-gray-200 rounded-xl resize-none" rows={3} />
                  </div>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="text-center">
                <div className="w-20 h-20 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-3">Ready to become a host?</h2>
                <p className="text-gray-500 mb-6">Review your details below. You can edit your listing at any time from your host dashboard.</p>
                <div className="text-left space-y-3 bg-gray-50 rounded-xl p-5 mb-6">
                  {[
                    { label: "Type", value: `${form.propertyType} · ${form.category}` },
                    { label: "Location", value: `${form.neighborhood}, ${form.city}` },
                    { label: "Title", value: form.title || "(not set)" },
                    { label: "Capacity", value: `${form.bedrooms} beds · ${form.bathrooms} baths · ${form.maxGuests} guests` },
                    { label: "Price", value: `TZS ${form.pricePerNight.toLocaleString()} / night` },
                    { label: "Amenities", value: form.amenities.length > 0 ? form.amenities.slice(0, 4).join(", ") + (form.amenities.length > 4 ? ` +${form.amenities.length - 4} more` : "") : "None selected" },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between text-sm">
                      <span className="text-gray-500 font-medium">{item.label}</span>
                      <span className="text-gray-900 font-semibold text-right">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              {step > 0 ? (
                <Button variant="outline" onClick={() => setStep(step - 1)} className="rounded-xl gap-2">
                  <ChevronLeft className="w-4 h-4" />Back
                </Button>
              ) : <div />}
              {step < STEPS.length - 1 ? (
                <Button onClick={() => setStep(step + 1)} className="bg-primary hover:bg-primary/90 text-white rounded-xl gap-2">
                  Continue <ChevronRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button onClick={handleFinish} disabled={becomeHost.isPending} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8 font-bold">
                  {becomeHost.isPending ? "Publishing..." : "Publish listing"}
                </Button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
