import { useEffect, useMemo, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Products from "./pages/Products.jsx";
import Cart from "./pages/Cart.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Login from "./pages/Login.jsx";
import ProductDetail from "./pages/ProductDetail.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Checkout from "./pages/Checkout.jsx";
import Orders from "./pages/Orders.jsx";
import AdminPanel from "./pages/AdminPanel.jsx";
import CheckoutSuccess from "./pages/CheckoutSuccess.jsx";
import { seedProducts } from "./data/initialProducts.js";
import {
  createProduct,
  deleteProduct,
  fetchProduct,
  fetchProductMeta,
  fetchProducts,
  fetchProfile,
  registerUser,
  loginUser,
  toggleWishlistItem,
  updateProduct
} from "./lib/api.js";

const LS_CART = "mfs_cart_v2";
const LS_TOKEN = "mfs_token_v2";
const LS_USER = "mfs_user_v2";

const defaultFilters = {
  search: "",
  category: "All",
  brand: "All",
  sort: "latest",
  minPrice: "",
  maxPrice: ""
};

const normalizeProduct = (product) => ({
  ...product,
  id: product._id || product.id,
  brand: product.brand || "MenStyle",
  badge: product.badge || "",
  originalPrice: product.originalPrice || product.price,
  gallery: product.gallery?.length ? product.gallery : [product.image],
  sizes: product.sizes?.length ? product.sizes : ["S", "M", "L", "XL"],
  colors: product.colors?.length ? product.colors : ["Sand", "Olive", "Black"],
  discountPercent:
    product.discountPercent ||
    (product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0),
  featured: Boolean(product.featured),
  trending: Boolean(product.trending)
});

const normalizeUser = (user) =>
  user
    ? {
        ...user,
        id: user._id || user.id,
        wishlist: (user.wishlist || []).map((item) =>
          typeof item === "string"
            ? normalizeProduct({
                id: item,
                name: "Saved Product",
                image:
                  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80",
                price: 0,
                category: "Saved",
                brand: "MenStyle",
                sizes: ["M"]
              })
            : normalizeProduct(item)
        )
      }
    : null;

const seedCatalog = seedProducts.map((product, index) =>
  normalizeProduct({
    ...product,
    brand: index % 2 === 0 ? "Urban Loom" : "North Republic",
    badge: index % 3 === 0 ? "Bestseller" : "Trending",
    originalPrice: product.price + 500,
    featured: index < 4,
    trending: true,
    sizes: ["S", "M", "L", "XL"],
    description:
      "A resume-ready catalog item with better margins, quick delivery positioning, and style-first merchandising."
  })
);

function App() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [meta, setMeta] = useState({
    categories: ["All"],
    brands: ["All"],
    count: 0
  });
  const [cart, setCart] = useState(() => {
    const stored = localStorage.getItem(LS_CART);
    return stored ? JSON.parse(stored) : [];
  });
  const [token, setToken] = useState(() => localStorage.getItem(LS_TOKEN) || "");
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(LS_USER);
    return stored ? normalizeUser(JSON.parse(stored)) : null;
  });
  const [editingProduct, setEditingProduct] = useState(null);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [backendHealthy, setBackendHealthy] = useState(true);

  useEffect(() => {
    localStorage.setItem(LS_CART, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (token) localStorage.setItem(LS_TOKEN, token);
    else localStorage.removeItem(LS_TOKEN);
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem(LS_USER, JSON.stringify(user));
    else localStorage.removeItem(LS_USER);
  }, [user]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const data = await fetchProductMeta();
        setMeta(data);
      } catch (error) {
        setMeta({
          categories: ["All", ...new Set(seedCatalog.map((product) => product.category))],
          brands: ["All", ...new Set(seedCatalog.map((product) => product.brand))],
          count: seedCatalog.length
        });
      }
    };

    loadMeta();
  }, []);

  useEffect(() => {
    const loadProducts = async () => {
      setLoadingProducts(true);
      try {
        const data = await fetchProducts(filters);
        const normalized = data.map(normalizeProduct);
        setProducts(normalized.length ? normalized : seedCatalog);
        setBackendHealthy(true);
      } catch (error) {
        setProducts(seedCatalog);
        setBackendHealthy(false);
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProducts();
  }, [filters]);

  useEffect(() => {
    if (!token) return;

    let ignore = false;
    const loadProfile = async () => {
      try {
        const profile = await fetchProfile(token);
        if (!ignore) {
          setUser(normalizeUser(profile));
        }
      } catch (error) {
        if (!ignore) {
          setToken("");
          setUser(null);
        }
      }
    };

    loadProfile();
    return () => {
      ignore = true;
    };
  }, [token]);

  const wishlistIds = useMemo(
    () => new Set((user?.wishlist || []).map((item) => String(item._id || item.id))),
    [user]
  );

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  const shippingFee = cart.length === 0 ? 0 : cartSubtotal >= 1499 ? 0 : 79;
  const cartTotal = cartSubtotal + shippingFee;

  const addToCart = (product, size = product.sizes?.[0] || "M") => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id && item.size === size);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id && item.size === size
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          category: product.category,
          brand: product.brand,
          size,
          qty: 1
        }
      ];
    });
  };

  const updateQty = (id, size, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size ? { ...item, qty: Math.max(1, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const removeFromCart = (id, size) => {
    setCart((prev) => prev.filter((item) => !(item.id === id && item.size === size)));
  };

  const handleAuth = async (credentials, mode) => {
    const action = mode === "signup" ? registerUser : loginUser;
    const data = await action(credentials);
    setToken(data.token || "");
    setUser(normalizeUser(data.user));
    navigate(data.user?.role === "admin" ? "/admin" : "/products");
  };

  const handleLogout = () => {
    setToken("");
    setUser(null);
    navigate("/login");
  };

  const handleToggleWishlist = async (productId) => {
    if (!token) {
      navigate("/login");
      return;
    }

    const data = await toggleWishlistItem(token, productId);
    setUser((prev) =>
      prev
        ? {
            ...prev,
            wishlist: data.wishlist.map(normalizeProduct)
          }
        : prev
    );
  };

  const handleCreateProduct = async (payload) => {
    const created = await createProduct(token, payload);
    setProducts((prev) => [normalizeProduct(created), ...prev]);
    setEditingProduct(null);
  };

  const handleUpdateProduct = async (payload) => {
    const updated = await updateProduct(token, payload.id, payload);
    setProducts((prev) => prev.map((product) => (product.id === payload.id ? normalizeProduct(updated) : product)));
    setEditingProduct(null);
  };

  const handleDeleteProduct = async (productId) => {
    await deleteProduct(token, productId);
    setProducts((prev) => prev.filter((product) => product.id !== productId));
    setCart((prev) => prev.filter((item) => item.id !== productId));
    setUser((prev) =>
      prev
        ? {
            ...prev,
            wishlist: prev.wishlist.filter((item) => String(item.id || item._id) !== String(productId))
          }
        : prev
    );
  };

  const handleOrderPlaced = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen pb-16">
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlistIds.size}
        user={user}
        backendHealthy={backendHealthy}
        onLogout={handleLogout}
      />

      <main className="section-shell pt-6 sm:pt-8">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                products={products}
                onShopNow={() => navigate("/products")}
                onAddToCart={addToCart}
                onToggleWishlist={handleToggleWishlist}
                wishlistIds={wishlistIds}
              />
            }
          />
          <Route
            path="/products"
            element={
              <Products
                products={products}
                filters={filters}
                setFilters={setFilters}
                meta={meta}
                loading={loadingProducts}
                onAddToCart={addToCart}
                onToggleWishlist={handleToggleWishlist}
                wishlistIds={wishlistIds}
              />
            }
          />
          <Route
            path="/products/:id"
            element={
              <ProductDetail
                products={products}
                fetchProduct={fetchProduct}
                onAddToCart={addToCart}
                onToggleWishlist={handleToggleWishlist}
                wishlistIds={wishlistIds}
              />
            }
          />
          <Route
            path="/wishlist"
            element={
              <Wishlist
                user={user}
                wishlist={user?.wishlist || []}
                onAddToCart={addToCart}
                onToggleWishlist={handleToggleWishlist}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <Cart
                cart={cart}
                subtotal={cartSubtotal}
                shippingFee={shippingFee}
                total={cartTotal}
                onQty={updateQty}
                onRemove={removeFromCart}
                onCheckout={() => navigate("/checkout")}
              />
            }
          />
          <Route
            path="/checkout"
            element={
              <Checkout
                token={token}
                user={user}
                cart={cart}
                subtotal={cartSubtotal}
                shippingFee={shippingFee}
                total={cartTotal}
                onOrderPlaced={handleOrderPlaced}
              />
            }
          />
          <Route
            path="/checkout/success"
            element={<CheckoutSuccess token={token} onOrderPlaced={handleOrderPlaced} />}
          />
          <Route path="/orders" element={<Orders token={token} />} />
          <Route
            path="/admin"
            element={
              <AdminPanel
                token={token}
                user={user}
                products={products}
                editingProduct={editingProduct}
                onStartEdit={setEditingProduct}
                onAddProduct={handleCreateProduct}
                onUpdateProduct={handleUpdateProduct}
                onDeleteProduct={handleDeleteProduct}
              />
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="/login"
            element={<Login user={user} onAuth={handleAuth} onLogout={handleLogout} />}
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;
