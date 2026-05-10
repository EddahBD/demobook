import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Eye, EyeOff, UserPlus, Mail, Lock, User, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Register() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", phone: "" });
  const [showPassword, setShowPassword] = useState(false);
  const registerMutation = useRegister();

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await registerMutation.mutateAsync({ data: { ...form } });
      if ((result as any).token) {
        login((result as any).token);
        toast({ title: "Welcome to DEMOBOOK!", description: "Your account has been created." });
        navigate("/");
      }
    } catch (err: any) {
      toast({ title: "Registration failed", description: err?.data?.error || "Please check your details", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=85" alt="Tanzania beach" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-black/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                <span className="text-white font-black text-xl">D</span>
              </div>
              <span className="font-black text-3xl tracking-tight">DEMOBOOK</span>
            </div>
            <h2 className="text-4xl font-black mb-4 leading-tight">Join Tanzania's<br />best stays platform</h2>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">Create your account and start discovering extraordinary properties across Tanzania.</p>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">D</div>
            <span className="font-black text-xl tracking-tight">DEMOBOOK</span>
          </div>

          <h1 className="text-3xl font-black text-gray-900 mb-2">Create account</h1>
          <p className="text-gray-500 mb-8">Already have one? <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link></p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">First name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input placeholder="Amina" value={form.firstName} onChange={handleChange("firstName")} required className="pl-9 h-12 border-gray-200 focus:border-primary rounded-xl" />
                </div>
              </div>
              <div>
                <Label className="text-sm font-semibold text-gray-700 mb-2 block">Last name</Label>
                <Input placeholder="Hassan" value={form.lastName} onChange={handleChange("lastName")} required className="h-12 border-gray-200 focus:border-primary rounded-xl" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input type="email" placeholder="you@example.com" value={form.email} onChange={handleChange("email")} required className="pl-10 h-12 border-gray-200 focus:border-primary rounded-xl" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Phone number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input type="tel" placeholder="+255 712 345 678" value={form.phone} onChange={handleChange("phone")} className="pl-10 h-12 border-gray-200 focus:border-primary rounded-xl" />
              </div>
            </div>
            <div>
              <Label className="text-sm font-semibold text-gray-700 mb-2 block">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input type={showPassword ? "text" : "password"} placeholder="Create a strong password" value={form.password} onChange={handleChange("password")} required className="pl-10 pr-10 h-12 border-gray-200 focus:border-primary rounded-xl" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="pt-2">
              <Button type="submit" disabled={registerMutation.isPending} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-base">
                {registerMutation.isPending ? (
                  <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</span>
                ) : (
                  <span className="flex items-center gap-2"><UserPlus className="w-4 h-4" /> Create account</span>
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-400 text-center">By creating an account, you agree to DEMOBOOK's Terms of Service and Privacy Policy.</p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
