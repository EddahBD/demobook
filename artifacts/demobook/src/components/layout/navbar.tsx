import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { User, Menu, Search, Home, Map } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);

  const isHome = location === "/";

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300",
        isHome && !isScrolled
          ? "bg-transparent text-white py-6"
          : "bg-white/90 backdrop-blur-md border-b border-gray-200 text-gray-900 py-4 shadow-sm"
      )}
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold">
            D
          </div>
          <span className="font-black text-xl tracking-tight">DEMOBOOK</span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link href="/search" className="font-medium hover:text-primary transition-colors">
            Explore
          </Link>
          {isAuthenticated && user?.isHost && (
            <Link href="/host" className="font-medium hover:text-primary transition-colors">
              Host Dashboard
            </Link>
          )}
          {!user?.isHost && (
            <Link href="/become-host" className="font-medium hover:text-primary transition-colors">
              Become a Host
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "rounded-full border gap-2 px-4 py-2",
                  isHome && !isScrolled
                    ? "border-white/30 hover:bg-white/20 text-white"
                    : "border-gray-200 hover:shadow-md"
                )}
              >
                <Menu className="w-4 h-4" />
                <User className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl mt-2 p-2">
              {isAuthenticated ? (
                <>
                  <DropdownMenuItem onClick={() => setLocation("/dashboard")} className="cursor-pointer py-2 rounded-lg">
                    Dashboard
                  </DropdownMenuItem>
                  {user?.isHost && (
                    <DropdownMenuItem onClick={() => setLocation("/host")} className="cursor-pointer py-2 rounded-lg">
                      Host Dashboard
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout()} className="cursor-pointer py-2 rounded-lg text-red-600">
                    Log out
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem onClick={() => setLocation("/login")} className="cursor-pointer py-2 rounded-lg font-medium">
                    Log in
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setLocation("/register")} className="cursor-pointer py-2 rounded-lg">
                    Sign up
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setLocation("/become-host")} className="cursor-pointer py-2 rounded-lg">
                    Become a Host
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
