import { Toaster } from "@/components/ui/sonner";
import { useCallback, useState } from "react";
import type { Product } from "./backend.d";
import CartDrawer from "./components/cart/CartDrawer";
import Footer from "./components/layout/Footer";
import Navbar from "./components/layout/Navbar";
import AdminPage from "./pages/AdminPage";
import HomePage from "./pages/HomePage";
import OrdersPage from "./pages/OrdersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductsPage from "./pages/ProductsPage";

type Page =
  | "home"
  | "products"
  | "search"
  | "product-detail"
  | "orders"
  | "admin";

interface PageState {
  page: Page;
  params?: Record<string, string>;
}

export default function App() {
  const [pageState, setPageState] = useState<PageState>({ page: "home" });
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<bigint | null>(
    null,
  );
  const [searchQuery, setSearchQuery] = useState<string | null>(null);

  const handlePageChange = useCallback(
    (page: string, params?: Record<string, string>) => {
      setPageState({ page: page as Page, params });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const handleProductClick = useCallback((product: Product) => {
    setSelectedProductId(product.id);
    setPageState({ page: "product-detail" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSearch = useCallback((q: string) => {
    setSearchQuery(q);
    setPageState({ page: "search" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleBack = useCallback(() => {
    setPageState({ page: "home" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const renderPage = () => {
    switch (pageState.page) {
      case "home":
        return (
          <HomePage
            onPageChange={handlePageChange}
            onProductClick={handleProductClick}
          />
        );

      case "products":
        return (
          <ProductsPage
            categoryFilter={pageState.params?.category ?? null}
            searchQuery={null}
            onProductClick={handleProductClick}
          />
        );

      case "search":
        return (
          <ProductsPage
            categoryFilter={null}
            searchQuery={searchQuery}
            onProductClick={handleProductClick}
          />
        );

      case "product-detail":
        return selectedProductId ? (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={handleBack}
            onCartOpen={() => setCartOpen(true)}
          />
        ) : (
          <HomePage
            onPageChange={handlePageChange}
            onProductClick={handleProductClick}
          />
        );

      case "orders":
        return (
          <OrdersPage onShopClick={() => setPageState({ page: "home" })} />
        );

      case "admin":
        return <AdminPage />;

      default:
        return (
          <HomePage
            onPageChange={handlePageChange}
            onProductClick={handleProductClick}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar
        onPageChange={handlePageChange}
        currentPage={pageState.page}
        onCartOpen={() => setCartOpen(true)}
        onSearch={handleSearch}
      />

      <div className="flex-1">{renderPage()}</div>

      <Footer onPageChange={handlePageChange} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrdersPage={() => {
          setCartOpen(false);
          setPageState({ page: "orders" });
        }}
      />

      <Toaster richColors position="bottom-right" />
    </div>
  );
}
