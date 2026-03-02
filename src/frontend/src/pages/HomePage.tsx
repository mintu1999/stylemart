import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Baby,
  ChevronRight,
  Shirt,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Watch,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { Product } from "../backend.d";
import ProductGrid from "../components/product/ProductGrid";
import { useActor } from "../hooks/useActor";
import { useProducts, useSeedProducts } from "../hooks/useQueries";

interface HomePageProps {
  onPageChange: (page: string, params?: Record<string, string>) => void;
  onProductClick: (product: Product) => void;
}

const categories = [
  {
    name: "Men",
    icon: Shirt,
    desc: "Kurtas, Shirts, Jeans & more",
    color: "from-blue-500/20 to-blue-600/10",
    accent: "text-blue-600",
    emoji: "👔",
  },
  {
    name: "Women",
    icon: ShoppingBag,
    desc: "Sarees, Kurtis, Dresses & more",
    color: "from-pink-500/20 to-pink-600/10",
    accent: "text-pink-600",
    emoji: "👗",
  },
  {
    name: "Kids",
    icon: Baby,
    desc: "Cute outfits for little ones",
    color: "from-yellow-500/20 to-yellow-600/10",
    accent: "text-yellow-600",
    emoji: "🧒",
  },
  {
    name: "Accessories",
    icon: Watch,
    desc: "Bags, Belts, Watches & more",
    color: "from-purple-500/20 to-purple-600/10",
    accent: "text-purple-600",
    emoji: "👜",
  },
];

const bannerSlides = [
  {
    title: "New Season,\nNew You",
    subtitle:
      "Explore India's freshest fashion arrivals. Up to 70% off on trending styles.",
    cta: "Shop Now",
    bg: "hero-gradient",
    emoji: "✨",
  },
  {
    title: "Festive\nCollection",
    subtitle:
      "Get ready for celebrations with our stunning ethnic wear collection.",
    cta: "Explore Festive",
    bg: "bg-gradient-to-br from-amber-700 via-orange-600 to-yellow-500",
    emoji: "🎊",
  },
  {
    title: "Mega Sale\nLive Now",
    subtitle:
      "Biggest discounts of the year. Limited time — grab your favourites!",
    cta: "View Deals",
    bg: "bg-gradient-to-br from-red-700 via-red-600 to-orange-500",
    emoji: "🔥",
  },
];

export default function HomePage({
  onPageChange,
  onProductClick,
}: HomePageProps) {
  const { data: products = [], isLoading } = useProducts();
  const { actor, isFetching: actorLoading } = useActor();
  const seedProducts = useSeedProducts();
  const [activeSlide, setActiveSlide] = useState(0);

  // Seed products once on first load
  const seedMutate = seedProducts.mutateAsync;
  useEffect(() => {
    if (!actor || actorLoading) return;
    const seeded = localStorage.getItem("stylemart_seeded_v1");
    if (!seeded) {
      seedMutate()
        .then(() => {
          localStorage.setItem("stylemart_seeded_v1", "true");
        })
        .catch(() => {
          // ignore seed errors
        });
    }
  }, [actor, actorLoading, seedMutate]);

  // Auto-advance slides
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const trendingProducts = products.slice(0, 8);
  const slide = bannerSlides[activeSlide];

  return (
    <main>
      {/* Hero Banner */}
      <section className="relative overflow-hidden">
        <motion.div
          key={activeSlide}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className={`${slide.bg} relative min-h-[280px] md:min-h-[420px] flex items-center`}
        >
          {/* Background image */}
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage:
                "url('/assets/generated/hero-banner.dim_1400x500.jpg')",
            }}
          />

          {/* Decorative circles */}
          <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-10 -left-10 w-60 h-60 rounded-full bg-white/5 blur-3xl" />

          <div className="container mx-auto px-4 py-12 relative z-10">
            <div className="max-w-lg">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-5xl mb-3"
              >
                {slide.emoji}
              </motion.div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="font-display font-black text-3xl md:text-5xl text-white leading-tight whitespace-pre-line mb-3"
              >
                {slide.title}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-white/80 font-body text-sm md:text-base mb-6 max-w-sm"
              >
                {slide.subtitle}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <Button
                  size="lg"
                  onClick={() => onPageChange("products")}
                  className="bg-white text-secondary font-display font-bold hover:bg-white/90 rounded-full px-8 shadow-lg"
                >
                  {slide.cta}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Slide indicators */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {bannerSlides.map((slide, i) => (
            <button
              key={slide.title}
              onClick={() => setActiveSlide(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === activeSlide ? "bg-white w-6" : "bg-white/40"
              }`}
              type="button"
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>

      {/* USP strips */}
      <section className="bg-secondary text-secondary-foreground py-3">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-around gap-2 text-xs md:text-sm font-body overflow-x-auto">
            {[
              { icon: "🚚", text: "Free Delivery above ₹499" },
              { icon: "↩️", text: "Easy 30-day Returns" },
              { icon: "🔒", text: "Secure Payments" },
              { icon: "🎁", text: "Gift Wrapping Available" },
            ].map((item) => (
              <div
                key={item.text}
                className="flex items-center gap-1.5 whitespace-nowrap py-1"
              >
                <span>{item.icon}</span>
                <span className="text-secondary-foreground/80">
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Category cards */}
      <section className="container mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-2xl text-foreground">
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 md:gap-4">
          {categories.map((cat, i) => (
            <motion.button
              key={cat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => onPageChange("products", { category: cat.name })}
              className={`bg-gradient-to-br ${cat.color} border border-border rounded-2xl p-5 text-left group hover:shadow-product transition-all duration-200 hover:-translate-y-1`}
              type="button"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">
                {cat.emoji}
              </div>
              <h3
                className={`font-display font-bold text-base ${cat.accent} mb-1`}
              >
                {cat.name}
              </h3>
              <p className="text-xs text-muted-foreground font-body leading-snug">
                {cat.desc}
              </p>
              <div
                className={`flex items-center gap-1 mt-3 ${cat.accent} text-xs font-body font-semibold`}
              >
                Explore <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Banner strip */}
      <section className="mx-4 md:mx-8 rounded-2xl overflow-hidden bg-gradient-to-r from-primary to-accent text-white py-8 px-6 md:px-12 flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5" />
            <span className="font-display font-bold text-sm uppercase tracking-wider">
              Special Offer
            </span>
          </div>
          <h3 className="font-display font-black text-2xl md:text-3xl">
            First Order? Get 20% Off! 🎉
          </h3>
          <p className="text-white/80 font-body text-sm mt-1">
            Use code <strong>FIRST20</strong> at checkout
          </p>
        </div>
        <Button
          size="lg"
          className="bg-white text-primary font-display font-bold hover:bg-white/90 rounded-full px-8 flex-shrink-0"
          onClick={() => onPageChange("products")}
        >
          Shop Now
        </Button>
      </section>

      {/* Trending products */}
      <section className="container mx-auto px-4 pb-16">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <h2 className="font-display font-bold text-2xl text-foreground">
              Trending Now
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPageChange("products")}
            className="text-primary font-body text-sm hover:bg-primary/10"
          >
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>

        <ProductGrid
          products={trendingProducts}
          isLoading={isLoading}
          onProductClick={onProductClick}
          columns={4}
        />
      </section>
    </main>
  );
}
