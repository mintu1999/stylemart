import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Package,
  Pencil,
  Plus,
  Shield,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Product } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddProduct,
  useAllOrders,
  useDeleteProduct,
  useIsAdmin,
  useProducts,
  useUpdateOrderStatus,
  useUpdateProduct,
} from "../hooks/useQueries";
import { formatDate, formatPrice, getStatusColor } from "../utils/format";

const CATEGORIES = ["Men", "Women", "Kids", "Accessories"];
const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

interface ProductFormData {
  name: string;
  description: string;
  category: string;
  priceRupees: string;
  sizes: string;
  imageUrl: string;
  stock: string;
}

const defaultFormData: ProductFormData = {
  name: "",
  description: "",
  category: "Men",
  priceRupees: "",
  sizes: "S, M, L, XL",
  imageUrl: "",
  stock: "50",
};

function productToForm(p: Product): ProductFormData {
  return {
    name: p.name,
    description: p.description,
    category: p.category,
    priceRupees: (Number(p.price) / 100).toString(),
    sizes: p.sizes.join(", "),
    imageUrl: p.imageUrl,
    stock: p.stock.toString(),
  };
}

export default function AdminPage() {
  const { identity, login } = useInternetIdentity();
  const { data: isAdmin, isLoading: checkingAdmin } = useIsAdmin();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const { data: orders = [], isLoading: ordersLoading } = useAllOrders();

  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const updateOrderStatus = useUpdateOrderStatus();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(defaultFormData);
  const [deleteTarget, setDeleteTarget] = useState<bigint | null>(null);

  const openAddDialog = () => {
    setEditingProduct(null);
    setFormData(defaultFormData);
    setDialogOpen(true);
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    setFormData(productToForm(product));
    setDialogOpen(true);
  };

  const handleFormChange = (field: keyof ProductFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceInPaise = BigInt(
      Math.round(Number.parseFloat(formData.priceRupees) * 100),
    );
    const sizesArray = formData.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const stockBigInt = BigInt(Number.parseInt(formData.stock, 10));

    try {
      if (editingProduct) {
        await updateProduct.mutateAsync({
          id: editingProduct.id,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          price: priceInPaise,
          sizes: sizesArray,
          imageUrl: formData.imageUrl,
          stock: stockBigInt,
        });
        toast.success("Product updated successfully!");
      } else {
        await addProduct.mutateAsync({
          name: formData.name,
          description: formData.description,
          category: formData.category,
          price: priceInPaise,
          sizes: sizesArray,
          imageUrl: formData.imageUrl,
          stock: stockBigInt,
        });
        toast.success("Product added successfully!");
      }
      setDialogOpen(false);
    } catch {
      toast.error("Failed to save product. Please try again.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProduct.mutateAsync(deleteTarget);
      toast.success("Product deleted.");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete product.");
    }
  };

  const handleOrderStatusChange = async (orderId: bigint, status: string) => {
    try {
      await updateOrderStatus.mutateAsync({ orderId, status });
      toast.success("Order status updated.");
    } catch {
      toast.error("Failed to update order status.");
    }
  };

  if (!identity) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-sm mx-auto">
          <Shield className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display font-bold text-xl mb-2">
            Admin Access Required
          </h2>
          <p className="text-sm text-muted-foreground font-body mb-6">
            Please login to access the admin panel.
          </p>
          <Button
            onClick={login}
            className="brand-gradient text-white border-0 font-body font-semibold"
          >
            Login
          </Button>
        </div>
      </main>
    );
  }

  if (checkingAdmin) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
        <p className="text-muted-foreground font-body">Checking permissions…</p>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="container mx-auto px-4 py-16 text-center">
        <Shield className="w-16 h-16 text-destructive mx-auto mb-4" />
        <h2 className="font-display font-bold text-xl mb-2">Access Denied</h2>
        <p className="text-sm text-muted-foreground font-body">
          You don't have admin permissions to access this page.
        </p>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-primary" />
          <h1 className="font-display font-bold text-2xl text-foreground">
            Admin Panel
          </h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          {[
            {
              label: "Total Products",
              value: products.length,
              icon: Package,
              color: "text-blue-600 bg-blue-100",
            },
            {
              label: "Total Orders",
              value: orders.length,
              icon: ShoppingCart,
              color: "text-green-600 bg-green-100",
            },
            {
              label: "Pending Orders",
              value: orders.filter((o) => o.status === "pending").length,
              icon: Loader2,
              color: "text-yellow-600 bg-yellow-100",
            },
          ].map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="bg-card border border-border rounded-xl p-4 flex items-center gap-3"
            >
              <div
                className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center flex-shrink-0`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-display font-bold text-foreground">
                  {value}
                </p>
                <p className="text-xs text-muted-foreground font-body">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Tabs defaultValue="products">
          <TabsList className="mb-6 font-body">
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          {/* Products tab */}
          <TabsContent value="products">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-semibold text-lg">
                All Products ({products.length})
              </h2>
              <Button
                onClick={openAddDialog}
                className="brand-gradient text-white border-0 font-body font-semibold rounded-lg"
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add Product
              </Button>
            </div>

            <div className="border border-border rounded-xl overflow-hidden bg-card">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-body font-semibold">
                        Product
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Category
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Price
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Stock
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Rating
                      </TableHead>
                      <TableHead className="font-body font-semibold text-right">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productsLoading
                      ? Array.from({ length: 5 }, (_, i) => (
                          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                          <TableRow key={i}>
                            {Array.from({ length: 6 }, (_, j) => (
                              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                              <TableCell key={j}>
                                <div className="h-4 bg-muted rounded animate-pulse" />
                              </TableCell>
                            ))}
                          </TableRow>
                        ))
                      : products.map((product) => (
                          <TableRow key={product.id.toString()}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-12 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                                  <img
                                    src={product.imageUrl}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (
                                        e.target as HTMLImageElement
                                      ).style.display = "none";
                                    }}
                                  />
                                </div>
                                <span className="font-body text-sm font-medium max-w-[180px] truncate">
                                  {product.name}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="font-body text-xs"
                              >
                                {product.category}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-body font-semibold text-primary">
                              {formatPrice(product.price)}
                            </TableCell>
                            <TableCell>
                              <span
                                className={`font-body text-sm ${Number(product.stock) < 10 ? "text-orange-600 font-semibold" : "text-foreground"}`}
                              >
                                {Number(product.stock)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 bg-green-600 text-white px-1.5 py-0.5 rounded w-fit text-xs font-body font-semibold">
                                {product.rating.toFixed(1)} ★
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => openEditDialog(product)}
                                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                                  title="Edit"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setDeleteTarget(product.id)}
                                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                  title="Delete"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>

          {/* Orders tab */}
          <TabsContent value="orders">
            <h2 className="font-display font-semibold text-lg mb-4">
              All Orders ({orders.length})
            </h2>
            <div className="border border-border rounded-xl overflow-hidden bg-card">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="font-body font-semibold">
                        Order ID
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Date
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Items
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Total
                      </TableHead>
                      <TableHead className="font-body font-semibold">
                        Status
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ordersLoading ? (
                      Array.from({ length: 5 }, (_, i) => (
                        // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                        <TableRow key={i}>
                          {Array.from({ length: 5 }, (_, j) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
                            <TableCell key={j}>
                              <div className="h-4 bg-muted rounded animate-pulse" />
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : orders.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="text-center py-12 text-muted-foreground font-body"
                        >
                          No orders yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      [...orders]
                        .sort(
                          (a, b) => Number(b.createdAt) - Number(a.createdAt),
                        )
                        .map((order) => (
                          <TableRow key={order.id.toString()}>
                            <TableCell className="font-body font-medium text-sm">
                              #{order.id.toString()}
                            </TableCell>
                            <TableCell className="font-body text-sm text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </TableCell>
                            <TableCell className="font-body text-sm">
                              {order.items.length} item
                              {order.items.length !== 1 ? "s" : ""}
                            </TableCell>
                            <TableCell className="font-body font-semibold text-primary">
                              {formatPrice(order.totalAmount)}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={order.status}
                                onValueChange={(v) =>
                                  handleOrderStatusChange(order.id, v)
                                }
                              >
                                <SelectTrigger className="h-8 w-32 text-xs font-body">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {ORDER_STATUSES.map((s) => (
                                    <SelectItem
                                      key={s}
                                      value={s}
                                      className="text-xs font-body"
                                    >
                                      {s.charAt(0).toUpperCase() + s.slice(1)}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Add/Edit Product Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label htmlFor="name" className="font-body text-sm">
                  Product Name
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleFormChange("name", e.target.value)}
                  placeholder="e.g. Premium Cotton Kurta"
                  required
                  className="font-body mt-1"
                />
              </div>

              <div>
                <Label htmlFor="category" className="font-body text-sm">
                  Category
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(v) => handleFormChange("category", v)}
                >
                  <SelectTrigger className="mt-1 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c} className="font-body">
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price" className="font-body text-sm">
                  Price (₹ in Rupees)
                </Label>
                <Input
                  id="price"
                  type="number"
                  min="1"
                  step="1"
                  value={formData.priceRupees}
                  onChange={(e) =>
                    handleFormChange("priceRupees", e.target.value)
                  }
                  placeholder="e.g. 1299"
                  required
                  className="font-body mt-1"
                />
              </div>

              <div>
                <Label htmlFor="stock" className="font-body text-sm">
                  Stock Quantity
                </Label>
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => handleFormChange("stock", e.target.value)}
                  placeholder="e.g. 50"
                  required
                  className="font-body mt-1"
                />
              </div>

              <div>
                <Label htmlFor="sizes" className="font-body text-sm">
                  Sizes (comma-separated)
                </Label>
                <Input
                  id="sizes"
                  value={formData.sizes}
                  onChange={(e) => handleFormChange("sizes", e.target.value)}
                  placeholder="S, M, L, XL"
                  required
                  className="font-body mt-1"
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="imageUrl" className="font-body text-sm">
                  Image URL
                </Label>
                <Input
                  id="imageUrl"
                  type="url"
                  value={formData.imageUrl}
                  onChange={(e) => handleFormChange("imageUrl", e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="font-body mt-1"
                />
              </div>

              <div className="col-span-2">
                <Label htmlFor="description" className="font-body text-sm">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    handleFormChange("description", e.target.value)
                  }
                  placeholder="Describe the product…"
                  rows={3}
                  required
                  className="font-body mt-1"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="font-body"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addProduct.isPending || updateProduct.isPending}
                className="brand-gradient text-white border-0 font-body font-semibold"
              >
                {addProduct.isPending || updateProduct.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                {editingProduct ? "Save Changes" : "Add Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Delete Product?
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              This action cannot be undone. The product will be permanently
              removed from the store.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-body">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-body"
            >
              {deleteProduct.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
