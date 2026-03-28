import { Link, useLocation } from "wouter";
import { ShoppingBag, User as UserIcon, Menu, X, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { useGetCart, useLogoutUser } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function Navbar() {
  const [location] = useLocation();
  const { user, token, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  const { data: cart } = useGetCart({
    query: { enabled: !!token }
  });

  const logoutMutation = useLogoutUser({
    mutation: {
      onSuccess: () => {
        logout();
        toast({ title: "Logged out successfully" });
      }
    }
  });

  const cartItemCount = cart?.items?.reduce((acc, item) => acc + item.quantity, 0) || 0;

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/shop" },
    { name: "Live Rates", path: "/rates" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Mobile menu button */}
        <div className="flex md:hidden">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-foreground hover:text-primary transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Logo */}
        <div className="flex-1 md:flex-none text-center md:text-left">
          <Link href="/" className="font-display text-2xl font-semibold tracking-wider text-primary">
            RAJESH & SONS
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              href={link.path}
              className={cn(
                "text-sm uppercase tracking-widest transition-colors hover:text-primary",
                location === link.path ? "text-primary font-bold" : "text-muted-foreground"
              )}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Icons */}
        <div className="flex items-center gap-4 sm:gap-6">
          {user?.isAdmin && (
            <Link href="/admin" className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
              <Shield size={18} />
              <span className="uppercase tracking-widest text-xs hidden lg:block">Admin</span>
            </Link>
          )}
          
          <Link href="/cart" className="relative text-foreground hover:text-primary transition-colors">
            <ShoppingBag size={22} />
            {cartItemCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {cartItemCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-4">
              <Link href="/orders" className="text-sm font-medium hover:text-primary transition-colors">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="text-muted-foreground hover:text-destructive transition-colors">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link href="/login" className="hidden md:block">
              <UserIcon size={22} className="text-foreground hover:text-primary transition-colors" />
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background py-4 px-4 space-y-4 shadow-xl">
          {navLinks.map((link) => (
            <Link 
              key={link.path} 
              href={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-lg font-display text-foreground hover:text-primary"
            >
              {link.name}
            </Link>
          ))}
          {user?.isAdmin && (
            <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} className="block text-lg font-display text-primary">
              Admin Dashboard
            </Link>
          )}
          {user ? (
            <>
              <Link href="/orders" onClick={() => setIsMobileMenuOpen(false)} className="block text-lg font-display text-foreground hover:text-primary">
                My Orders
              </Link>
              <button 
                onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                className="block text-lg font-display text-destructive"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="block text-lg font-display text-foreground hover:text-primary">
              Login / Register
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
