import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MapPin, Check, CreditCard, User, Lock, ArrowLeft, Calendar, Users, ChevronRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useGetProperty, useCreateBooking, getGetPropertyQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

function formatTZS(amount: number) {
  return `TZS ${amount.toLocaleString()}`;
}

export default function Booking() {
  const [, params] = useRoute("/booking/:id");
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [bookingId, setBookingId] = useState<number | null>(null);

  const searchParams = new URLSearchParams(window.location.search);
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guestsCount = parseInt(searchParams.get("guests") || "1");

  const id = params?.id;
  const numId = id ? parseInt(id) : 0;
  const { data: property } = useGetProperty(numId, { query: { enabled: !!numId, queryKey: getGetPropertyQueryKey(numId) } });
  const createBooking = useCreateBooking();

  const p = property as any;
  const nights = checkIn && checkOut ? Math.ceil((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24)) : 1;
  const basePrice = p ? p.pricePerNight * nights : 0;
  const cleaning = p?.cleaningFee || 0;
  const service = p?.serviceFee || Math.round(basePrice * 0.12);
  const total = basePrice + cleaning + service;

  const [cardDetails, setCardDetails] = useState({ name: `${user?.firstName || ""} ${user?.lastName || ""}`, number: "4242 4242 4242 4242", expiry: "12/26", cvv: "123" });

  const handleConfirm = async () => {
    try {
      const result = await createBooking.mutateAsync({
        data: { propertyId: Number(id), checkIn, checkOut, guests: guestsCount, specialRequests: undefined }
      });
      setBookingId((result as any).id);
      setStep(3);
    } catch (err: any) {
      toast({ title: "Booking failed", description: err?.data?.error || "Something went wrong", variant: "destructive" });
    }
  };

  if (!p) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const steps = ["Trip details", "Payment", "Confirmed"];

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-8 max-w-5xl">
        {/* Progress */}
        <div className="flex items-center gap-3 mb-8">
          {step < 3 && (
            <button onClick={() => step > 1 ? setStep(step - 1) : navigate(`/property/${id}`)} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2 flex-1">
            {steps.map((s, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${i + 1 <= step ? "bg-primary text-white" : "bg-gray-200 text-gray-500"}`}>
                  {i + 1 < step ? <Check className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-sm font-medium hidden sm:block ${i + 1 === step ? "text-gray-900" : "text-gray-400"}`}>{s}</span>
                {i < steps.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300 hidden sm:block" />}
              </div>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 3 ? (
            // Confirmation
            <motion.div key="confirmed" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }}
                className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
                <Check className="w-12 h-12 text-green-600" />
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="text-3xl font-black text-gray-900 mb-3">Booking Confirmed!</motion.h1>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="text-gray-500 mb-2">Booking reference: <span className="font-mono text-primary font-bold">DB-{bookingId?.toString().padStart(5, "0")}</span></motion.p>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="text-gray-500 mb-8">A confirmation has been sent to <span className="text-gray-700 font-medium">{user?.email}</span></motion.p>
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="bg-white rounded-2xl border border-gray-200 p-6 max-w-md mx-auto mb-8 text-left">
                <div className="flex gap-4">
                  <img src={p.images?.[0] || "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200"} alt="" className="w-20 h-20 rounded-xl object-cover" />
                  <div>
                    <p className="font-bold text-gray-900 text-sm line-clamp-2">{p.title}</p>
                    <p className="text-xs text-gray-500 mt-1"><MapPin className="w-3 h-3 inline mr-1" />{p.neighborhood}, {p.city}</p>
                    <p className="text-xs text-gray-500 mt-1"><Calendar className="w-3 h-3 inline mr-1" />{checkIn} → {checkOut}</p>
                    <p className="text-xs text-gray-500 mt-1"><Users className="w-3 h-3 inline mr-1" />{guestsCount} guest{guestsCount !== 1 ? "s" : ""}</p>
                  </div>
                </div>
                <Separator className="my-4" />
                <div className="flex justify-between font-bold"><span>Total paid</span><span className="text-primary">{formatTZS(total)}</span></div>
              </motion.div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }} className="flex gap-4 justify-center">
                <Button onClick={() => navigate("/dashboard")} className="bg-primary text-white rounded-xl px-8">View my bookings</Button>
                <Button onClick={() => navigate("/")} variant="outline" className="rounded-xl px-8">Back to home</Button>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div key={step} initial={{ opacity: 0, x: step === 1 ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Main form */}
              <div className="lg:col-span-3">
                {step === 1 && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-6">
                    <h2 className="text-xl font-black text-gray-900 mb-6">Review your trip</h2>
                    <div className="space-y-5">
                      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                        <Calendar className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-gray-900">Dates</p>
                          <p className="text-sm text-gray-500">{checkIn || "Not selected"} → {checkOut || "Not selected"}</p>
                          {nights > 0 && <p className="text-xs text-primary mt-0.5">{nights} night{nights !== 1 ? "s" : ""}</p>}
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                        <Users className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-gray-900">Guests</p>
                          <p className="text-sm text-gray-500">{guestsCount} guest{guestsCount !== 1 ? "s" : ""}</p>
                          <p className="text-xs text-gray-400">Max {p.maxGuests} guests</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                        <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-gray-900">Location</p>
                          <p className="text-sm text-gray-500">{p.neighborhood}, {p.city}, Tanzania</p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="flex items-start gap-3">
                        <Lock className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold text-blue-900">Free cancellation</p>
                          <p className="text-xs text-blue-600 mt-0.5">Cancel for free before check-in</p>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => setStep(2)} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold mt-6">
                      Continue to payment <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                )}

                {step === 2 && (
                  <div className="bg-white rounded-2xl border border-gray-200 p-6">
                    <h2 className="text-xl font-black text-gray-900 mb-6">Payment details</h2>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-sm font-semibold text-gray-700 mb-2 block">Card number</Label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input value={cardDetails.number} onChange={(e) => setCardDetails(d => ({ ...d, number: e.target.value }))} className="pl-10 h-12 border-gray-200 rounded-xl font-mono" />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-semibold text-gray-700 mb-2 block">Name on card</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                          <Input value={cardDetails.name} onChange={(e) => setCardDetails(d => ({ ...d, name: e.target.value }))} className="pl-10 h-12 border-gray-200 rounded-xl" />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-semibold text-gray-700 mb-2 block">Expiry date</Label>
                          <Input value={cardDetails.expiry} onChange={(e) => setCardDetails(d => ({ ...d, expiry: e.target.value }))} placeholder="MM/YY" className="h-12 border-gray-200 rounded-xl font-mono" />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-gray-700 mb-2 block">CVV</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input value={cardDetails.cvv} onChange={(e) => setCardDetails(d => ({ ...d, cvv: e.target.value }))} placeholder="123" className="pl-10 h-12 border-gray-200 rounded-xl font-mono" />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-100 text-sm text-green-700">
                        <Shield className="w-4 h-4 shrink-0" />
                        <span>Your payment info is encrypted and secure. This is a demo — no real charge will occur.</span>
                      </div>
                    </div>
                    <Button onClick={handleConfirm} disabled={createBooking.isPending} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold mt-6">
                      {createBooking.isPending ? (
                        <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Processing...</span>
                      ) : (
                        <span>Confirm & pay {formatTZS(total)}</span>
                      )}
                    </Button>
                  </div>
                )}
              </div>

              {/* Property summary */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl border border-gray-200 p-5 sticky top-24">
                  <div className="flex gap-4 mb-5">
                    <img src={p.images?.[0] || "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200"} alt="" className="w-20 h-20 rounded-xl object-cover shrink-0"
                      onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200"; }} />
                    <div>
                      <p className="font-semibold text-sm text-gray-900 line-clamp-2">{p.title}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-semibold">{(p.averageRating || 0).toFixed(1)}</span>
                        <span className="text-xs text-gray-400">({p.reviewCount || 0})</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5"><MapPin className="w-3 h-3 inline mr-1" />{p.neighborhood}, {p.city}</p>
                    </div>
                  </div>
                  <Separator className="mb-4" />
                  <h3 className="font-bold text-gray-900 mb-4">Price breakdown</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-gray-600">{formatTZS(p.pricePerNight)} × {nights} night{nights !== 1 ? "s" : ""}</span><span>{formatTZS(basePrice)}</span></div>
                    {cleaning > 0 && <div className="flex justify-between"><span className="text-gray-600">Cleaning fee</span><span>{formatTZS(cleaning)}</span></div>}
                    <div className="flex justify-between"><span className="text-gray-600">Service fee</span><span>{formatTZS(service)}</span></div>
                    <Separator />
                    <div className="flex justify-between font-bold text-base"><span>Total (TZS)</span><span className="text-primary">{formatTZS(total)}</span></div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
