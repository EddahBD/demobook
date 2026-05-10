import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { Eye, EyeOff, LogIn, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";

export default function Login() {
  const [, navigate] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await loginMutation.mutateAsync({ data: { email, password } });
      if ((result as any).token) {
        login((result as any).token);
        toast({ title: "Welcome back!", description: `Good to see you again.` });
        navigate("/");
      }
    } catch (err: any) {
      toast({ title: "Login failed", description: err?.data?.error || "Invalid email or password", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left visual */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1586861203927-800a5acdce4d?w=1200&q=85" alt="Zanzibar" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-black/60" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                <span className="text-white font-black text-xl">D</span>
              </div>
              <span className="font-black text-3xl tracking-tight">DEMOBOOK</span>
            </div>
            <h2 className="text-4xl font-black mb-4 leading-tight">Welcome back<br />to Tanzania's finest</h2>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">Your next extraordinary stay is just a login away.</p>
          </motion.div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">D</div>
            <span className="font-black text-xl tracking-tight">DEMOBOOK</span>
          </div>

          <h1 className="text-3xl font-black text-gray-900 mb-2">Sign in</h1>
          <p className="text-gray-500 mb-8">Don't have an account? <Link href="/register" className="text-primary font-semibold hover:underline">Create one</Link></p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="email" className="text-sm font-semibold text-gray-700 mb-2 block">Email address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="email" type="email" placeholder="you@example.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} required
                  className="pl-10 h-12 border-gray-200 focus:border-primary rounded-xl"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password" className="text-sm font-semibold text-gray-700 mb-2 block">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  id="password" type={showPassword ? "text" : "password"} placeholder="Your password" value={password}
                  onChange={(e) => setPassword(e.target.value)} required
                  className="pl-10 pr-10 h-12 border-gray-200 focus:border-primary rounded-xl"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={loginMutation.isPending} className="w-full h-12 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold text-base">
                {loginMutation.isPending ? (
                  <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</span>
                ) : (
                  <span className="flex items-center gap-2"><LogIn className="w-4 h-4" /> Sign in</span>
                )}
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-center text-sm text-gray-500">Demo credentials: <span className="font-mono text-primary">sarah.jones@gmail.com</span> / <span className="font-mono text-primary">Demo@1234</span></p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
