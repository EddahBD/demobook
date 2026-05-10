import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Calendar, MapPin, Star, Heart, User, Settings, Home, Clock, CheckCircle, XCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useListBookings, useCancelBooking, useGetWishlist, useRemoveFromWishlist, useGetMe, useUpdateProfile } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

function formatTZS(a: number) { return `TZS ${a.toLocaleString()}`; }

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-green-100 text-green-700",
  pending: "bg-amber-100 text-amber-700",
  cancelled: "bg-gray-100 text-gray-500",
  completed: "bg-blue-100 text-blue-700",
};
const STATUS_ICONS: Record<string, React.ElementType> = {
  confirmed: CheckCircle, pending: Clock, cancelled: XCircle, completed: CheckCircle,
};

export default function Dashboard() {
  const [, navigate] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [profileForm, setProfileForm] = useState({ firstName: user?.firstName || "", lastName: user?.lastName || "", phone: user?.phone || "", bio: user?.bio || "", location: user?.location || "" });

  const { data: bookings, isLoading: bookingsLoading } = useListBookings();
  const { data: wishlist, isLoading: wishlistLoading } = useGetWishlist();
  const cancelBooking = useCancelBooking();
  const removeWishlist = useRemoveFromWishlist();
  const updateProfile = useUpdateProfile();

  const bookingList = Array.isArray(bookings) ? bookings : [];
  const wishlistList = Array.isArray(wishlist) ? wishlist : [];

  const handleCancel = async (id: number) => {
    try {
      await cancelBooking.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      toast({ title: "Booking cancelled" });
    } catch { toast({ title: "Failed to cancel", variant: "destructive" }); }
  };

  const handleRemoveWishlist = async (propertyId: number) => {
    try {
      await removeWishlist.mutateAsync({ propertyId });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast({ title: "Removed from saved" });
    } catch { toast({ title: "Failed to remove", variant: "destructive" }); }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile.mutateAsync({ id: user!.id, data: profileForm });
      toast({ title: "Profile updated!" });
    } catch { toast({ title: "Failed to update", variant: "destructive" }); }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-8 max-w-5xl">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-5 mb-8 bg-white p-6 rounded-2xl border border-gray-200">
          <Avatar className="w-16 h-16 border-2 border-primary/20">
            <AvatarImage src={user?.avatar || ""} />
            <AvatarFallback className="bg-primary text-white text-xl font-bold">{user?.firstName?.[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-black text-gray-900">Welcome back, {user?.firstName}</h1>
            <p className="text-gray-500">{user?.email}</p>
            {user?.isHost && (
              <button onClick={() => navigate("/host")} className="text-xs text-primary font-semibold hover:underline mt-1 flex items-center gap-1">
                Go to Host Dashboard <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
          <div className="ml-auto hidden sm:flex gap-3">
            {!user?.isHost && (
              <Button onClick={() => navigate("/become-host")} variant="outline" className="rounded-xl text-sm"><Home className="w-4 h-4 mr-2" />Become a Host</Button>
            )}
            <Button onClick={logout} variant="ghost" className="rounded-xl text-sm text-red-500 hover:text-red-600 hover:bg-red-50">Sign out</Button>
          </div>
        </motion.div>

        <Tabs defaultValue="bookings">
          <TabsList className="mb-8 bg-white border border-gray-200 rounded-xl p-1">
            <TabsTrigger value="bookings" className="rounded-lg flex items-center gap-2"><Calendar className="w-4 h-4" />My Bookings</TabsTrigger>
            <TabsTrigger value="saved" className="rounded-lg flex items-center gap-2"><Heart className="w-4 h-4" />Saved</TabsTrigger>
            <TabsTrigger value="profile" className="rounded-lg flex items-center gap-2"><Settings className="w-4 h-4" />Profile</TabsTrigger>
          </TabsList>

          {/* Bookings */}
          <TabsContent value="bookings">
            {bookingsLoading ? (
              <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl border border-gray-200 p-4 animate-pulse h-28" />)}</div>
            ) : bookingList.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h3>
                <p className="text-gray-500 mb-6">Start exploring extraordinary stays across Tanzania.</p>
                <Button onClick={() => navigate("/search")} className="bg-primary text-white rounded-xl">Find a stay</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookingList.map((booking: any, i: number) => {
                  const StatusIcon = STATUS_ICONS[booking.status] || Clock;
                  return (
                    <motion.div key={booking.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                      className="bg-white rounded-2xl border border-gray-200 p-5 flex gap-4 hover:shadow-md transition-shadow">
                      {booking.property?.images?.[0] && (
                        <img src={booking.property.images[0]} alt="" className="w-24 h-24 rounded-xl object-cover shrink-0 cursor-pointer"
                          onClick={() => navigate(`/property/${booking.propertyId}`)}
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200"; }} />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <h3 className="font-bold text-gray-900 text-sm cursor-pointer hover:text-primary transition-colors line-clamp-1"
                              onClick={() => navigate(`/property/${booking.propertyId}`)}>{booking.property?.title}</h3>
                            <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" />{booking.property?.neighborhood}, {booking.property?.city}</p>
                          </div>
                          <span className={cn("text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 whitespace-nowrap", STATUS_STYLES[booking.status])}>
                            <StatusIcon className="w-3 h-3" />{booking.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
                          <span><Calendar className="w-3 h-3 inline mr-1" />{booking.checkIn} → {booking.checkOut}</span>
                          <span>{booking.nights} night{booking.nights !== 1 ? "s" : ""} · {booking.guests} guest{booking.guests !== 1 ? "s" : ""}</span>
                          <span className="font-semibold text-gray-700">{formatTZS(booking.totalPrice)}</span>
                        </div>
                      </div>
                      {booking.status === "confirmed" && (
                        <Button variant="ghost" size="sm" onClick={() => handleCancel(booking.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg shrink-0 self-center">Cancel</Button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Saved/Wishlist */}
          <TabsContent value="saved">
            {wishlistLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl border border-gray-200 h-56 animate-pulse" />)}
              </div>
            ) : wishlistList.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No saved properties</h3>
                <p className="text-gray-500 mb-6">Tap the heart on any property to save it for later.</p>
                <Button onClick={() => navigate("/search")} className="bg-primary text-white rounded-xl">Browse properties</Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistList.map((item: any, i: number) => item.property && (
                  <motion.div key={item.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-2xl border border-gray-200 overflow-hidden group cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => navigate(`/property/${item.propertyId}`)}>
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <img src={item.property.images?.[0] || "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400"} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400"; }} />
                      <button className="absolute top-3 right-3 p-1.5 rounded-full bg-white shadow-md" onClick={(e) => { e.stopPropagation(); handleRemoveWishlist(item.propertyId); }}>
                        <Heart className="w-4 h-4 fill-red-500 text-red-500" />
                      </button>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{item.property.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">{item.property.neighborhood}, {item.property.city}</p>
                      <p className="text-sm font-bold text-gray-900 mt-2">{formatTZS(item.property.pricePerNight)} <span className="font-normal text-gray-400">/ night</span></p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Profile */}
          <TabsContent value="profile">
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="text-xl font-black text-gray-900 mb-6">Profile settings</h2>
              <div className="flex items-center gap-4 mb-8 p-4 bg-gray-50 rounded-xl">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={user?.avatar || ""} />
                  <AvatarFallback className="bg-primary text-white text-xl font-bold">{user?.firstName?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-bold text-gray-900">{user?.firstName} {user?.lastName}</p>
                  <p className="text-sm text-gray-500">Member since {new Date(user?.createdAt || "").getFullYear()}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">First name</Label>
                  <Input value={profileForm.firstName} onChange={(e) => setProfileForm(f => ({ ...f, firstName: e.target.value }))} className="h-11 border-gray-200 rounded-xl" />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Last name</Label>
                  <Input value={profileForm.lastName} onChange={(e) => setProfileForm(f => ({ ...f, lastName: e.target.value }))} className="h-11 border-gray-200 rounded-xl" />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Phone number</Label>
                  <Input value={profileForm.phone} onChange={(e) => setProfileForm(f => ({ ...f, phone: e.target.value }))} className="h-11 border-gray-200 rounded-xl" />
                </div>
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Location</Label>
                  <Input value={profileForm.location} onChange={(e) => setProfileForm(f => ({ ...f, location: e.target.value }))} placeholder="Dar es Salaam, Tanzania" className="h-11 border-gray-200 rounded-xl" />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-sm font-semibold text-gray-700 mb-2 block">Bio</Label>
                  <Textarea value={profileForm.bio} onChange={(e) => setProfileForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell hosts and guests a bit about yourself..." className="border-gray-200 rounded-xl resize-none" rows={3} />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button onClick={handleSaveProfile} disabled={updateProfile.isPending} className="bg-primary hover:bg-primary/90 text-white rounded-xl px-8">
                  {updateProfile.isPending ? "Saving..." : "Save changes"}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
