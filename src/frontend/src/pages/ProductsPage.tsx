import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import type { Product } from "../backend.d";
import ProductGrid from "../components/product/ProductGrid";
import { useProducts } from "../hooks/useQueries";

interface ProductsPageProps {
  categoryFilter: string | null;
  searchQuery: string | null;
  onProductClick: (product: Product) => void;
}

const ALL_CATEGORIES = ["Men", "Women", "Kids", "Accessories"];
const MAX_PRICE = 500000; // 5000 rupees in paise

export default function ProductsPage({
  categoryFilter,
  searchQuery,
  onProductClick,
}: ProductsPageProps) {
  const { data: allProducts = [], isLoading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    categoryFilter,
  );
  const [priceRange, setPriceRange] = useState([0, MAX_PRICE]);
  const [sortBy, setSortBy] = useState<
    "relevance" | "price-asc" | "price-desc" | "rating"
  >("relevance");
  const [filterOpen, setFilterOpen] = useState(false);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let result = [...allProducts];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q),
      );
    }

    // Category filter
    if (selectedCategory) {
      result = result.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase(),
      );
    }

    // Price filter
    result = result.filter(
      (p) =>
        Number(p.price) >= priceRange[0] && Number(p.price) <= priceRange[1],
    );

    // Sort
    switch (sortBy) {
      case "price-asc":
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price-desc":
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [allProducts, searchQuery, selectedCategory, priceRange, sortBy]);

  const pageTitle = searchQuery
    ? `Results for "${searchQuery}"`
    : selectedCategory
      ? `${selectedCategory}'s Collection`
      : "All Products";

  const hasFilters =
    !!selectedCategory || priceRange[0] > 0 || priceRange[1] < MAX_PRICE;

  const clearFilters = () => {
    setSelectedCategory(null);
    setPriceRange([0, MAX_PRICE]);
  };

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category */}
      <div>
        <h3 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wide">
          Category
        </h3>
        <div className="space-y-1.5">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`w-full text-left px-3 py-2 rounded-lg text-sm font-body transition-colors ${
              !selectedCategory
                ? "bg-primary/10 text-primary font-semibold"
                : "text-muted-foreground hover:bg-muted"
            }`}
            type="button"
          >
            All Categories
          </button>
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() =>
                setSelectedCategory(selectedCategory === cat ? null : cat)
              }
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-body transition-colors ${
                selectedCategory === cat
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:bg-muted"
              }`}
              type="button"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div>
        <h3 className="font-display font-semibold text-sm text-foreground mb-3 uppercase tracking-wide">
          Price Range
        </h3>
        <Slider
          value={priceRange}
          onValueChange={setPriceRange}
          min={0}
          max={MAX_PRICE}
          step={1000}
          className="mb-3"
        />
        <div className="flex justify-between text-sm font-body text-muted-foreground">
          <span>₹{(priceRange[0] / 100).toLocaleString("en-IN")}</span>
          <span>₹{(priceRange[1] / 100).toLocaleString("en-IN")}</span>
        </div>
      </div>

      {/* Clear filters */}
      {hasFilters && (
        <Button
          variant="outline"
          size="sm"
          onClick={clearFilters}
          className="w-full font-body text-sm"
        >
          <X className="w-3.5 h-3.5 mr-1.5" />
          Clear All Filters
        </Button>
      )}
    </div>
  );

  return (
    <main className="container mx-auto px-4 py-6">
      {/* Page header */}
      <div className="mb-6">
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display font-bold text-2xl text-foreground"
        >
          {pageTitle}
        </motion.h1>
        <p className="text-sm text-muted-foreground font-body mt-1">
          {isLoading ? "Loading…" : `${filteredProducts.length} products`}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        {/* Mobile filter toggle */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setFilterOpen(true)}
          className="lg:hidden font-body text-sm"
        >
          <SlidersHorizontal className="w-4 h-4 mr-2" />
          Filters
          {hasFilters && (
            <Badge className="ml-1.5 h-4 min-w-4 px-1 text-xs brand-gradient text-white border-0">
              !
            </Badge>
          )}
        </Button>

        {/* Sort */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-sm font-body text-muted-foreground hidden sm:inline">
            Sort by:
          </span>
          <div className="flex gap-1 overflow-x-auto">
            {[
              { value: "relevance", label: "Relevance" },
              { value: "price-asc", label: "Price: Low→High" },
              { value: "price-desc", label: "Price: High→Low" },
              { value: "rating", label: "Top Rated" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value as typeof sortBy)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                  sortBy === opt.value
                    ? "brand-gradient text-white"
                    : "border border-border text-muted-foreground hover:bg-muted"
                }`}
                type="button"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active filter pills */}
      {(selectedCategory || priceRange[0] > 0 || priceRange[1] < MAX_PRICE) && (
        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {selectedCategory && (
            <Badge
              variant="secondary"
              className="gap-1.5 font-body cursor-pointer"
              onClick={() => setSelectedCategory(null)}
            >
              {selectedCategory}
              <X className="w-3 h-3" />
            </Badge>
          )}
          {(priceRange[0] > 0 || priceRange[1] < MAX_PRICE) && (
            <Badge
              variant="secondary"
              className="gap-1.5 font-body cursor-pointer"
              onClick={() => setPriceRange([0, MAX_PRICE])}
            >
              ₹{(priceRange[0] / 100).toLocaleString("en-IN")} – ₹
              {(priceRange[1] / 100).toLocaleString("en-IN")}
              <X className="w-3 h-3" />
            </Badge>
          )}
        </div>
      )}

      <div className="flex gap-6">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-56 flex-shrink-0">
          <div className="sticky top-36 bg-card rounded-xl border border-border p-4">
            <div className="flex items-center justify-between mb-4">
              <span className="font-display font-semibold text-sm">
                Filters
              </span>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="text-xs text-primary font-body hover:underline"
                  type="button"
                >
                  Clear
                </button>
              )}
            </div>
            <FilterContent />
          </div>
        </aside>

        {/* Product grid */}
        <div className="flex-1 min-w-0">
          <ProductGrid
            products={filteredProducts}
            isLoading={isLoading}
            onProductClick={onProductClick}
            columns={3}
          />
        </div>
      </div>

      {/* Mobile filter sheet */}
      <Sheet open={filterOpen} onOpenChange={setFilterOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="p-4 border-b border-border">
            <SheetTitle className="font-display">Filters</SheetTitle>
          </SheetHeader>
          <div className="p-4">
            <FilterContent />
          </div>
        </SheetContent>
      </Sheet>
    </main>
  );
}
