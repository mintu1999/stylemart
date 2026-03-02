import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  ChevronRight,
  Loader2,
  Package,
  RefreshCw,
  Shield,
  ShoppingCart,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useProductById } from "../hooks/useQueries";
import { useAddToCart } from "../hooks/useQueries";
import { formatPrice } from "../utils/format";

interface ProductDetailPageProps {
  productId: bigint;
  onBack: () => void;
  onCartOpen: () => void;
}

function StarRating({ rating, count }: { rating: number; count: bigint }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center bg-green-600 text-white px-2 py-1 rounded gap-1 font-body font-semibold text-sm">
        <span>{rating.toFixed(1)}</span>
        <Star className="w-3.5 h-3.5 fill-white" />
      </div>
      <span className="text-sm text-muted-foreground font-body">
        {Number(count).toLocaleString("en-IN")} ratings
      </span>
    </div>
  );
}

export default function ProductDetailPage({
  productId,
  onBack,
  onCartOpen,
}: ProductDetailPageProps) {
  const { data: product, isLoading } = useProductById(productId);
  const { identity, login } = useInternetIdentity();
  const addToCart = useAddToCart();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  const discount = 20;
  const mrp = product
    ? Math.floor(Number(product.price) * (1 + discount / 100))
    : 0;

  const handleAddToCart = async (buyNow = false) => {
    if (!identity) {
      toast.error("Please login to add items to cart", {
        action: { label: "Login", onClick: login },
      });
      return;
    }
    if (!product) return;
    const size = selectedSize ?? product.sizes[0] ?? "Free";
    try {
      await addToCart.mutateAsync({
        productId: product.id,
        size,
        quantity: BigInt(quantity),
      });
      toast.success(`${product.name} added to cart!`);
      if (buyNow) onCartOpen();
    } catch {
      toast.error("Failed to add to cart. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 font-body"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="grid md:grid-cols-2 gap-8">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="text-4xl mb-4">😕</div>
        <h2 className="font-display font-bold text-xl mb-2">
          Product not found
        </h2>
        <Button onClick={onBack} variant="outline" className="font-body">
          Go Back
        </Button>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-6 pb-16">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm font-body text-muted-foreground mb-4 flex-wrap">
        <button
          onClick={onBack}
          className="hover:text-primary transition-colors"
          type="button"
        >
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground font-medium line-clamp-1">
          {product.name}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-3"
        >
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-muted border border-border">
            {!imgError ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <div className="text-8xl mb-4">👕</div>
                  <p>{product.category}</p>
                </div>
              </div>
            )}

            {/* Discount badge */}
            <Badge className="absolute top-3 left-3 brand-gradient text-white border-0 text-sm font-body font-bold">
              {discount}% OFF
            </Badge>
          </div>

          {/* Delivery info */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Truck, text: "Free delivery", sub: "above ₹499" },
              { icon: RefreshCw, text: "Easy returns", sub: "within 30 days" },
              { icon: Shield, text: "Secure payment", sub: "100% safe" },
              {
                icon: Package,
                text: "Quality assured",
                sub: "Genuine products",
              },
            ].map(({ icon: Icon, text, sub }) => (
              <div
                key={text}
                className="flex items-start gap-2 bg-muted/50 rounded-lg p-3"
              >
                <Icon className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs font-body font-semibold text-foreground">
                    {text}
                  </p>
                  <p className="text-xs text-muted-foreground font-body">
                    {sub}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-5"
        >
          {/* Header */}
          <div>
            <Badge variant="outline" className="mb-2 font-body text-xs">
              {product.category}
            </Badge>
            <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground leading-tight mb-3">
              {product.name}
            </h1>
            <StarRating rating={product.rating} count={product.reviewCount} />
          </div>

          <Separator />

          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-display font-black text-3xl text-primary">
                {formatPrice(product.price)}
              </span>
              <span className="text-lg text-muted-foreground line-through font-body">
                {formatPrice(mrp)}
              </span>
              <span className="text-base font-body font-bold text-green-600">
                {discount}% off
              </span>
            </div>
            <p className="text-xs text-muted-foreground font-body">
              Inclusive of all taxes
            </p>
          </div>

          {/* Stock */}
          {Number(product.stock) > 0 ? (
            <div className="flex items-center gap-2 text-sm font-body">
              <span className="text-green-600 font-semibold">✓ In Stock</span>
              {Number(product.stock) < 10 && (
                <span className="text-orange-500">
                  (Only {Number(product.stock)} left!)
                </span>
              )}
            </div>
          ) : (
            <div className="text-sm font-body text-destructive font-semibold">
              ✗ Out of Stock
            </div>
          )}

          {/* Size selector */}
          {product.sizes.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-body font-semibold text-sm text-foreground">
                  Select Size
                </span>
                {selectedSize && (
                  <span className="text-xs text-muted-foreground font-body">
                    Selected: <strong>{selectedSize}</strong>
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 rounded-lg border-2 text-sm font-body font-semibold transition-all ${
                      selectedSize === size
                        ? "border-primary brand-gradient text-white shadow-sm"
                        : "border-border text-foreground hover:border-primary/50"
                    }`}
                    type="button"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div>
            <span className="font-body font-semibold text-sm text-foreground block mb-2">
              Quantity
            </span>
            <div className="flex items-center gap-0 border-2 border-border rounded-xl overflow-hidden w-fit">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors font-body font-bold text-lg"
                type="button"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-12 text-center font-display font-bold text-base">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity(Math.min(Number(product.stock), quantity + 1))
                }
                className="w-10 h-10 flex items-center justify-center hover:bg-muted transition-colors font-body font-bold text-lg"
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= Number(product.stock)}
              >
                +
              </button>
            </div>
          </div>

          {/* CTA buttons */}
          <div className="flex gap-3 flex-wrap">
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleAddToCart(false)}
              disabled={addToCart.isPending || Number(product.stock) === 0}
              className="flex-1 font-body font-semibold border-2 border-primary text-primary hover:bg-primary/10 rounded-xl h-12"
            >
              {addToCart.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <ShoppingCart className="w-4 h-4 mr-2" />
              )}
              Add to Cart
            </Button>
            <Button
              size="lg"
              onClick={() => handleAddToCart(true)}
              disabled={addToCart.isPending || Number(product.stock) === 0}
              className="flex-1 brand-gradient text-white border-0 font-body font-semibold rounded-xl h-12 hover:opacity-90"
            >
              <Zap className="w-4 h-4 mr-2" />
              Buy Now
            </Button>
          </div>

          <Separator />

          {/* Description */}
          <div>
            <h2 className="font-display font-semibold text-base mb-2">
              Product Description
            </h2>
            <p className="text-sm font-body text-muted-foreground leading-relaxed">
              {product.description}
            </p>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
