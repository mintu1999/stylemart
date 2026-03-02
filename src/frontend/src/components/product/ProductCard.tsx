import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Star, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../../backend.d";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import { useAddToCart } from "../../hooks/useQueries";
import { formatPrice } from "../../utils/format";

interface ProductCardProps {
  product: Product;
  onClick: () => void;
}

function StarRating({ rating, count }: { rating: number; count: bigint }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center bg-green-600 text-white text-xs px-1.5 py-0.5 rounded gap-0.5 font-body font-semibold">
        <span>{rating.toFixed(1)}</span>
        <Star className="w-2.5 h-2.5 fill-white" />
      </div>
      <span className="text-xs text-muted-foreground font-body">
        ({Number(count).toLocaleString("en-IN")})
      </span>
    </div>
  );
}

export default function ProductCard({ product, onClick }: ProductCardProps) {
  const { identity, login } = useInternetIdentity();
  const addToCart = useAddToCart();
  const [imgError, setImgError] = useState(false);

  // Pick the first available size for quick add
  const defaultSize = product.sizes[0] ?? "Free";

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!identity) {
      toast.error("Please login to add items to cart", {
        action: { label: "Login", onClick: login },
      });
      return;
    }
    try {
      await addToCart.mutateAsync({
        productId: product.id,
        size: defaultSize,
        quantity: 1n,
      });
      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error("Failed to add to cart. Please try again.");
    }
  };

  const discount = Math.floor(Math.random() * 30 + 10); // Simulated discount for display
  const mrp = Math.floor(Number(product.price) * (1 + discount / 100));

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={onClick}
      className="group bg-card rounded-xl overflow-hidden border border-border cursor-pointer shadow-card hover:shadow-product transition-shadow"
    >
      {/* Image */}
      <div className="relative aspect-[3/4] bg-muted overflow-hidden">
        {!imgError ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted/60">
            <div className="text-center text-muted-foreground">
              <div className="text-4xl mb-2">👕</div>
              <p className="text-xs">{product.category}</p>
            </div>
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {discount > 20 && (
            <Badge className="bg-destructive text-white text-xs px-1.5 py-0.5 rounded font-body font-bold border-0">
              {discount}% OFF
            </Badge>
          )}
          {Number(product.stock) < 10 && Number(product.stock) > 0 && (
            <Badge className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded font-body border-0">
              Only {Number(product.stock)} left
            </Badge>
          )}
        </div>

        {/* Quick add overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            className="w-full brand-gradient text-white border-0 text-xs font-body font-semibold rounded-lg"
            onClick={handleAddToCart}
            disabled={addToCart.isPending || Number(product.stock) === 0}
          >
            {Number(product.stock) === 0 ? (
              "Out of Stock"
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
                Quick Add
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <div>
          <p className="text-xs text-muted-foreground font-body uppercase tracking-wide">
            {product.category}
          </p>
          <h3 className="font-body font-semibold text-sm text-foreground line-clamp-2 leading-snug mt-0.5">
            {product.name}
          </h3>
        </div>

        <StarRating rating={product.rating} count={product.reviewCount} />

        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-bold text-base text-primary">
            {formatPrice(product.price)}
          </span>
          <span className="text-xs text-muted-foreground line-through font-body">
            {formatPrice(mrp)}
          </span>
          <span className="text-xs font-body font-semibold text-green-600">
            {discount}% off
          </span>
        </div>

        {/* Available sizes pills */}
        <div className="flex flex-wrap gap-1">
          {product.sizes.slice(0, 4).map((size) => (
            <span
              key={size}
              className="text-xs px-1.5 py-0.5 rounded border border-border font-body text-muted-foreground"
            >
              {size}
            </span>
          ))}
          {product.sizes.length > 4 && (
            <span className="text-xs px-1.5 py-0.5 font-body text-muted-foreground">
              +{product.sizes.length - 4}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
