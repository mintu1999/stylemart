import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CheckCircle,
  ChevronDown,
  Clock,
  Package,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyOrders } from "../hooks/useQueries";
import { formatDate, formatPrice } from "../utils/format";

interface OrdersPageProps {
  onShopClick: () => void;
}

const statusConfig: Record<
  string,
  { icon: React.ElementType; color: string; bg: string }
> = {
  pending: { icon: Clock, color: "text-yellow-700", bg: "bg-yellow-100" },
  processing: { icon: Package, color: "text-blue-700", bg: "bg-blue-100" },
  shipped: { icon: Truck, color: "text-purple-700", bg: "bg-purple-100" },
  delivered: { icon: CheckCircle, color: "text-green-700", bg: "bg-green-100" },
  cancelled: { icon: XCircle, color: "text-red-700", bg: "bg-red-100" },
};

function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const config = statusConfig[key] ?? {
    icon: Package,
    color: "text-gray-700",
    bg: "bg-gray-100",
  };
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-body font-semibold ${config.bg} ${config.color}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default function OrdersPage({ onShopClick }: OrdersPageProps) {
  const { identity, login } = useInternetIdentity();
  const { data: orders = [], isLoading } = useMyOrders();

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-sm mx-auto">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-10 h-10 text-muted-foreground" />
          </div>
          <h2 className="font-display font-bold text-xl mb-2">
            Login to view orders
          </h2>
          <p className="text-sm text-muted-foreground font-body mb-6">
            Sign in to your account to see your order history and track
            deliveries.
          </p>
          <Button
            onClick={login}
            className="brand-gradient text-white border-0 font-body font-semibold px-8 rounded-full"
          >
            Login
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display font-bold text-2xl text-foreground mb-6">
          My Orders
        </h1>

        {isLoading ? (
          <div className="space-y-4">
            {["sk-0", "sk-1", "sk-2"].map((k) => (
              <div
                key={k}
                className="border border-border rounded-xl p-4 space-y-3"
              >
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-lg mb-2">
              No orders yet
            </h3>
            <p className="text-sm text-muted-foreground font-body mb-6">
              Looks like you haven't placed any orders. Start shopping!
            </p>
            <Button
              onClick={onShopClick}
              className="brand-gradient text-white border-0 font-body font-semibold px-8 rounded-full"
            >
              Start Shopping
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {[...orders]
              .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
              .map((order, idx) => (
                <motion.div
                  key={order.id.toString()}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                >
                  <Collapsible>
                    <div className="border border-border rounded-xl overflow-hidden bg-card">
                      {/* Order header */}
                      <div className="p-4 flex items-start justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-body font-bold text-sm text-foreground">
                              Order #{order.id.toString()}
                            </span>
                            <StatusBadge status={order.status} />
                          </div>
                          <p className="text-xs text-muted-foreground font-body">
                            Placed on {formatDate(order.createdAt)}
                          </p>
                          <p className="text-sm font-body">
                            <span className="text-muted-foreground">
                              {order.items.length} item
                              {order.items.length !== 1 ? "s" : ""}
                            </span>
                            <span className="mx-2 text-border">·</span>
                            <span className="font-display font-bold text-primary">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </p>
                        </div>

                        <CollapsibleTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="flex-shrink-0 font-body text-xs gap-1"
                          >
                            Details <ChevronDown className="w-3.5 h-3.5" />
                          </Button>
                        </CollapsibleTrigger>
                      </div>

                      {/* Order items (expandable) */}
                      <CollapsibleContent>
                        <Separator />
                        <div className="p-4 space-y-3">
                          {order.items.map((item) => (
                            <div
                              key={`${item.productId}-${item.size}`}
                              className="flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-body font-medium text-foreground truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-muted-foreground font-body">
                                  Size: {item.size} · Qty:{" "}
                                  {Number(item.quantity)}
                                </p>
                              </div>
                              <span className="text-sm font-body font-semibold text-foreground flex-shrink-0">
                                {formatPrice(
                                  BigInt(
                                    Number(item.price) * Number(item.quantity),
                                  ),
                                )}
                              </span>
                            </div>
                          ))}
                          <Separator />
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-body text-muted-foreground">
                              Total
                            </span>
                            <span className="font-display font-bold text-base text-primary">
                              {formatPrice(order.totalAmount)}
                            </span>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                </motion.div>
              ))}
          </div>
        )}
      </motion.div>
    </main>
  );
}
