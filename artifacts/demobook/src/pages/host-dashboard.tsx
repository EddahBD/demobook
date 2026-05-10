import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Plus, TrendingUp, Star, Calendar, Home, CheckCircle, Clock, XCircle, BarChart3, Edit, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { useGetHostStats, useGetHostListings, useGetHostBookings } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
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

export default function HostDashboard() {
  const [, navigate] = useLocation();
  const { user } = useAuth();

  const { data: stats, isLoading: statsLoading } = useGetHostStats();
  const { data: listings, isLoading: listingsLoading } = useGetHostListings();
  const { data: bookings, isLoading: bookingsLoading } = useGetHostBookings();

  const s = stats as any;
  const listingList = Array.isArray(listings) ? listings : [];
  const bookingList = Array.isArray(bookings) ? bookings : [];

  const chartData = s?.monthlyEarnings?.map((m: any) => ({
    month: m.month.slice(5), // MM
    earnings: Math.round(m.amount / 1000),
    bookings: m.bookings,
  })) || [];

  const statCards = [
    { label: "Total Earnings", value: formatTZS(s?.totalEarnings || 0), icon: TrendingUp, color: "text-green-600 bg-green-50" },
    { label: "Total Bookings", value: s?.totalBookings || 0, icon: Calendar, color: "text-blue-600 bg-blue-50" },
    { label: "Active Listings", value: s?.totalListings || 0, icon: Home, color: "text-primary bg-primary/10" },
    { label: "Average Rating", value: (s?.averageRating || 0).toFixed(1), icon: Star, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900">Host Dashboard</h1>
            <p className="text-gray-500 mt-1">Manage your properties and bookings</p>
          </div>
          <Button onClick={() => navigate("/host/listings/new")} className="bg-primary hover:bg-primary/90 text-white rounded-xl gap-2">
            <Plus className="w-4 h-4" />New Listing
          </Button>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card, i) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl border border-gray-200 p-5">
              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-3", card.color.split(" ")[1])}>
                <card.icon className={cn("w-5 h-5", card.color.split(" ")[0])} />
              </div>
              {statsLoading ? (
                <div className="animate-pulse">
                  <div className="h-7 bg-gray-200 rounded w-20 mb-1" />
                  <div className="h-4 bg-gray-200 rounded w-16" />
                </div>
              ) : (
                <>
                  <p className="text-2xl font-black text-gray-900">{card.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{card.label}</p>
                </>
              )}
            </motion.div>
          ))}
        </div>

        {/* Earnings Chart */}
        {chartData.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-black text-gray-900">Monthly Earnings</h2>
                <p className="text-sm text-gray-500">Last 6 months (TZS thousands)</p>
              </div>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, bottom: 5, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: any) => [`TZS ${(v * 1000).toLocaleString()}`, "Earnings"]} />
                <Bar dataKey="earnings" fill="#0d7a6b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        )}

        <Tabs defaultValue="listings">
          <TabsList className="mb-6 bg-white border border-gray-200 rounded-xl p-1">
            <TabsTrigger value="listings" className="rounded-lg">My Listings ({listingList.length})</TabsTrigger>
            <TabsTrigger value="bookings" className="rounded-lg">Booking Requests ({bookingList.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {listingsLoading ? (
              <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="bg-white rounded-2xl border h-28 animate-pulse" />)}</div>
            ) : listingList.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <Home className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No listings yet</h3>
                <p className="text-gray-500 mb-6">Create your first listing to start earning.</p>
                <Button onClick={() => navigate("/host/listings/new")} className="bg-primary text-white rounded-xl gap-2">
                  <Plus className="w-4 h-4" />Add your first property
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {listingList.map((listing: any, i: number) => (
                  <motion.div key={listing.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-2xl border border-gray-200 p-5 flex gap-4 hover:shadow-md transition-shadow">
                    {listing.images?.[0] && (
                      <img src={listing.images[0]} alt="" className="w-24 h-20 rounded-xl object-cover shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=200"; }} />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-gray-900 text-sm line-clamp-1">{listing.title}</h3>
                          <p className="text-xs text-gray-500">{listing.neighborhood}, {listing.city}</p>
                        </div>
                        <span className={cn("text-xs px-2 py-1 rounded-full font-semibold shrink-0", listing.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500")}>
                          {listing.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
                        <span>{formatTZS(listing.pricePerNight)} / night</span>
                        <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-amber-400 text-amber-400" />{(listing.averageRating || 0).toFixed(1)} ({listing.reviewCount} reviews)</span>
                        <span>{listing.bedrooms} bed · {listing.maxGuests} guests</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button size="sm" variant="outline" onClick={() => navigate(`/property/${listing.id}`)} className="rounded-lg gap-1 text-xs">
                        <Eye className="w-3 h-3" />View
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-lg gap-1 text-xs">
                        <Edit className="w-3 h-3" />Edit
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookings">
            {bookingsLoading ? (
              <div className="space-y-4">{[...Array(4)].map((_, i) => <div key={i} className="bg-white rounded-2xl border h-24 animate-pulse" />)}</div>
            ) : bookingList.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No booking requests yet</h3>
                <p className="text-gray-500">When guests book your properties, they'll appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookingList.map((booking: any, i: number) => {
                  const StatusIcon = STATUS_ICONS[booking.status] || Clock;
                  return (
                    <motion.div key={booking.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                      className="bg-white rounded-2xl border border-gray-200 p-5 flex gap-4">
                      <Avatar className="w-10 h-10 shrink-0">
                        <AvatarImage src={booking.user?.avatar || ""} />
                        <AvatarFallback className="bg-primary text-white text-sm font-bold">{booking.user?.firstName?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 flex-wrap">
                          <div>
                            <p className="font-bold text-sm text-gray-900">{booking.user?.firstName} {booking.user?.lastName}</p>
                            <p className="text-xs text-gray-500 line-clamp-1">{booking.property?.title}</p>
                          </div>
                          <span className={cn("text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 whitespace-nowrap", STATUS_STYLES[booking.status])}>
                            <StatusIcon className="w-3 h-3" />{booking.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
                          <span><Calendar className="w-3 h-3 inline mr-1" />{booking.checkIn} → {booking.checkOut}</span>
                          <span>{booking.nights} nights · {booking.guests} guests</span>
                          <span className="font-semibold text-gray-700">{formatTZS(booking.totalPrice)}</span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
