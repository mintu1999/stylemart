import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowRight,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import {
  useCart,
  usePlaceOrder,
  useProducts,
  useRemoveFromCart,
  useUpdateCartItem,
} from "../../hooks/useQueries";
import { formatPrice } from "../../utils/format";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onOrdersPage: () => void;
}

export default function CartDrawer({
  open,
  onClose,
  onOrdersPage,
}: CartDrawerProps) {
  const { identity, login } = useInternetIdentity();
  const { data: cartItems = [], isLoading: cartLoading } = useCart();
  const { data: allProducts = [] } = useProducts();
  const updateCartItem = useUpdateCartItem();
  const removeFromCart = useRemoveFromCart();
  const placeOrder = usePlaceOrder();
  const [placingOrder, setPlacingOrder] = useState(false);

  // Build a map of product details
  const productMap = new Map(allProducts.map((p) => [p.id.toString(), p]));

  const cartWithProducts = cartItems.map((item) => ({
    ...item,
    product: productMap.get(item.productId.toString()),
  }));

  const total = cartWithProducts.reduce((sum, item) => {
    const price = Number(item.product?.price ?? 0n);
    return sum + price * Number(item.quantity);
  }, 0);

  const handleUpdateQty = async (
    productId: bigint,
    size: string,
    newQty: number,
  ) => {
    if (newQty <= 0) {
      await removeFromCart.mutateAsync({ productId, size });
    } else {
      await updateCartItem.mutateAsync({
        productId,
        size,
        quantity: BigInt(newQty),
      });
    }
  };

  const handleRemove = async (productId: bigint, size: string) => {
    await removeFromCart.mutateAsync({ productId, size });
    toast.success("Item removed from cart");
  };

  const handlePlaceOrder = async () => {
    if (!identity) {
      toast.error("Please login to place an order", {
        action: { label: "Login", onClick: login },
      });
      return;
    }
    if (cartItems.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    setPlacingOrder(true);
    try {
      const orderId = await placeOrder.mutateAsync();
      toast.success(`Order #${orderId} placed successfully! 🎉`);
      onClose();
      onOrdersPage();
    } catch {
      toast.error("Failed to place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col bg-background">
        <SheetHeader className="p-4 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-display font-bold text-lg text-foreground flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              My Cart
              {cartItems.length > 0 && (
                <span className="text-sm font-body font-normal text-muted-foreground">
                  ({cartItems.length}{" "}
                  {cartItems.length === 1 ? "item" : "items"})
                </span>
              )}
            </SheetTitle>
          </div>
        </SheetHeader>

        {/* Cart items */}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {cartLoading ? (
              Array.from({ length: 3 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                <div key={i} className="flex gap-3">
                  <Skeleton className="w-20 h-24 rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                </div>
              ))
            ) : cartWithProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
                  <ShoppingCart className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="font-display font-semibold text-base mb-1">
                  Your cart is empty
                </h3>
                <p className="text-sm text-muted-foreground font-body mb-4">
                  Add items from the store to get started!
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="font-body"
                >
                  Continue Shopping
                </Button>
              </div>
            ) : (
              <AnimatePresence>
                {cartWithProducts.map((item) => (
                  <motion.div
                    key={`${item.productId}-${item.size}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0 }}
                    className="flex gap-3 bg-card rounded-xl p-3 border border-border"
                  >
                    {/* Image */}
                    <div className="w-20 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                      {item.product?.imageUrl ? (
                        <img
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-2xl">
                          👕
                        </div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <h4 className="font-body font-semibold text-sm text-foreground line-clamp-2 leading-snug">
                        {item.product?.name ?? "Product"}
                      </h4>
                      <p className="text-xs text-muted-foreground font-body">
                        Size: <span className="font-semibold">{item.size}</span>
                      </p>
                      <p className="font-display font-bold text-sm text-primary">
                        {formatPrice(item.product?.price ?? 0n)}
                      </p>

                      {/* Quantity controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden">
                          <button
                            onClick={() =>
                              handleUpdateQty(
                                item.productId,
                                item.size,
                                Number(item.quantity) - 1,
                              )
                            }
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors text-foreground"
                            type="button"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-body font-semibold">
                            {Number(item.quantity)}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQty(
                                item.productId,
                                item.size,
                                Number(item.quantity) + 1,
                              )
                            }
                            className="w-7 h-7 flex items-center justify-center hover:bg-muted transition-colors text-foreground"
                            type="button"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          onClick={() =>
                            handleRemove(item.productId, item.size)
                          }
                          className="text-muted-foreground hover:text-destructive transition-colors p-1"
                          type="button"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </ScrollArea>

        {/* Footer */}
        {cartWithProducts.length > 0 && (
          <SheetFooter className="p-4 border-t border-border flex-shrink-0 space-y-3 flex-col">
            {/* Price summary */}
            <div className="w-full space-y-2">
              <div className="flex justify-between text-sm font-body text-muted-foreground">
                <span>Subtotal ({cartItems.length} items)</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(total)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-body text-muted-foreground">
                <span>Delivery</span>
                <span className="text-green-600 font-semibold">
                  {total >= 49900 ? "FREE" : formatPrice(4900)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-display font-bold text-base">
                <span>Total</span>
                <span className="text-primary">
                  {formatPrice(total >= 49900 ? total : total + 4900)}
                </span>
              </div>
              {total < 49900 && (
                <p className="text-xs text-muted-foreground font-body text-center">
                  Add {formatPrice(49900 - total)} more for FREE delivery
                </p>
              )}
            </div>

            <Button
              className="w-full brand-gradient text-white border-0 font-body font-semibold rounded-xl h-12 shadow-sm hover:opacity-90"
              onClick={handlePlaceOrder}
              disabled={placingOrder || !identity}
            >
              {placingOrder ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Placing Order…
                </>
              ) : !identity ? (
                <>Login to Place Order</>
              ) : (
                <>
                  Place Order
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>

            {!identity && (
              <Button
                variant="outline"
                className="w-full font-body"
                onClick={login}
              >
                Login
              </Button>
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}
