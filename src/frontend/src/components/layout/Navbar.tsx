import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LogOut,
  Menu,
  Package,
  Search,
  Shield,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useCart } from "../../hooks/useQueries";
import { useIsAdmin } from "../../hooks/useQueries";

interface NavbarProps {
  onPageChange: (page: string, params?: Record<string, string>) => void;
  currentPage: string;
  onCartOpen: () => void;
  onSearch: (q: string) => void;
}

export default function Navbar({
  onPageChange,
  currentPage,
  onCartOpen,
  onSearch,
}: NavbarProps) {
  const { identity, login, clear } = useInternetIdentity();
  const { data: cartItems = [] } = useCart();
  const { data: isAdmin } = useIsAdmin();
  const [searchValue, setSearchValue] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const cartCount = cartItems.reduce(
    (sum, item) => sum + Number(item.quantity),
    0,
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchValue.trim()) {
      onSearch(searchValue.trim());
      onPageChange("search");
      setSearchOpen(false);
    }
  };

  useEffect(() => {
    if (searchOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [searchOpen]);

  return (
    <header className="sticky top-0 z-50 bg-card shadow-nav border-b border-border">
      {/* Top strip */}
      <div className="hidden md:block bg-secondary text-secondary-foreground text-xs py-1.5 text-center font-body tracking-wide">
        🛍️ Free delivery on orders above ₹499 &nbsp;|&nbsp; Easy 30-day returns
        &nbsp;|&nbsp; Cash on delivery available
      </div>

      {/* Main nav */}
      <div className="container mx-auto px-4 h-16 flex items-center gap-3">
        {/* Logo */}
        <button
          onClick={() => onPageChange("home")}
          className="flex items-center gap-2 flex-shrink-0 group"
          type="button"
          aria-label="StyleMart home"
        >
          <div className="brand-gradient rounded-lg w-9 h-9 flex items-center justify-center text-white font-display font-black text-lg shadow-sm group-hover:shadow-md transition-shadow">
            S
          </div>
          <span className="font-display font-bold text-xl text-secondary hidden sm:block">
            Style<span className="text-primary">Mart</span>
          </span>
        </button>

        {/* Desktop search */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-lg mx-4"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              ref={searchRef}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search for clothes, brands & more…"
              className="pl-10 pr-4 py-2 bg-muted/50 border-border rounded-full text-sm font-body focus:bg-card focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1 ml-auto">
          {/* Mobile search toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-secondary hover:text-primary hover:bg-primary/10"
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
          >
            {searchOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </Button>

          {/* Cart */}
          <Button
            variant="ghost"
            size="icon"
            className="relative text-secondary hover:text-primary hover:bg-primary/10"
            onClick={onCartOpen}
            aria-label={`Cart (${cartCount} items)`}
          >
            <ShoppingCart className="w-5 h-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -top-1 -right-1"
                >
                  <Badge className="h-5 min-w-5 px-1 text-xs font-bold brand-gradient text-white border-0 rounded-full">
                    {cartCount > 99 ? "99+" : cartCount}
                  </Badge>
                </motion.div>
              )}
            </AnimatePresence>
          </Button>

          {/* Auth */}
          {identity ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex items-center gap-1.5 text-secondary hover:text-primary hover:bg-primary/10 text-sm font-body"
                onClick={() => onPageChange("orders")}
              >
                <Package className="w-4 h-4" />
                <span className="hidden md:inline">Orders</span>
              </Button>

              {isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:flex items-center gap-1.5 text-secondary hover:text-primary hover:bg-primary/10 text-sm font-body"
                  onClick={() => onPageChange("admin")}
                >
                  <Shield className="w-4 h-4" />
                  <span className="hidden md:inline">Admin</span>
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                className="hidden sm:flex items-center gap-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-sm font-body"
                onClick={() => clear()}
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Logout</span>
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              className="brand-gradient text-white border-0 hover:opacity-90 font-body font-semibold text-sm px-4 rounded-full shadow-sm"
              onClick={login}
            >
              <User className="w-4 h-4 mr-1.5" />
              Login
            </Button>
          )}

          {/* Mobile menu */}
          {identity && (
            <Button
              variant="ghost"
              size="icon"
              className="sm:hidden text-secondary"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Mobile search bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <form onSubmit={handleSearch} className="px-4 py-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search clothes, brands…"
                  className="pl-10 rounded-full bg-muted/50"
                />
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile menu dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && identity && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border sm:hidden bg-card"
          >
            <div className="p-4 space-y-1">
              <button
                onClick={() => {
                  onPageChange("orders");
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-primary/10 text-secondary font-body text-sm text-left"
                type="button"
              >
                <Package className="w-4 h-4" />
                My Orders
              </button>
              {isAdmin && (
                <button
                  onClick={() => {
                    onPageChange("admin");
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-primary/10 text-secondary font-body text-sm text-left"
                  type="button"
                >
                  <Shield className="w-4 h-4" />
                  Admin Panel
                </button>
              )}
              <button
                onClick={() => {
                  clear();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-destructive/10 text-muted-foreground font-body text-sm text-left"
                type="button"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category nav */}
      {(currentPage === "home" ||
        currentPage === "products" ||
        currentPage === "search") && (
        <nav className="border-t border-border bg-card">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide py-2 text-sm font-body">
              {["Men", "Women", "Kids", "Accessories"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => onPageChange("products", { category: cat })}
                  className="px-4 py-1.5 rounded-full whitespace-nowrap hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground font-medium flex-shrink-0"
                  type="button"
                >
                  {cat}
                </button>
              ))}
              <button
                onClick={() => onPageChange("products")}
                className="px-4 py-1.5 rounded-full whitespace-nowrap hover:bg-primary/10 hover:text-primary transition-colors text-muted-foreground font-medium flex-shrink-0"
                type="button"
              >
                All Products
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
