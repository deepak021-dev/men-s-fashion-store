import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";
import ProductForm from "../components/ProductForm.jsx";
import { fetchAdminOverview, fetchAllOrders, updateOrderStatus } from "../lib/api.js";
import { formatDate, formatPrice } from "../lib/format.js";

const AdminPanel = ({ token, user, products, editingProduct, onStartEdit, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [overview, setOverview] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token || user?.role !== "admin") return;
    const load = async () => {
      setLoading(true);
      try {
        const [overviewData, ordersData] = await Promise.all([fetchAdminOverview(token), fetchAllOrders(token)]);
        setOverview(overviewData);
        setOrders(ordersData);
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, user]);

  const handleStatusChange = async (orderId, nextStatus) => {
    const updated = await updateOrderStatus(token, orderId, nextStatus);
    setOrders((current) => current.map((order) => (order._id === orderId ? updated : order)));
  };

  if (!token || user?.role !== "admin") {
    return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Admin access only</h1><p className="mt-3 text-sm leading-6 text-ink-700">Login using an admin account to manage catalog, orders and analytics.</p><Link to="/login" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Go to login</Link></div>;
  }

  return (
    <div className="space-y-6 pb-10">
      <section className="card-surface px-6 py-8 sm:px-8"><p className="pill">Admin dashboard</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Orders, catalog and store health</h1><p className="mt-3 text-sm leading-6 text-ink-700">Manage products, monitor revenue and update order status from one screen.</p></section>
      {message ? <div className="card-surface p-6 text-rose-700">{message}</div> : null}
      {overview ? <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">{[{ label: "Orders", value: overview.totals.orders }, { label: "Products", value: overview.totals.products }, { label: "Users", value: overview.totals.users }, { label: "Revenue", value: formatPrice(overview.totals.revenue) }].map((stat) => <div key={stat.label} className="card-surface p-6"><p className="text-sm text-ink-700">{stat.label}</p><p className="mt-3 font-display text-4xl font-semibold text-ink-950">{stat.value}</p></div>)}</section> : null}
      <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <ProductForm editing={editingProduct} onAdd={onAddProduct} onEdit={onUpdateProduct} onCancel={() => onStartEdit(null)} />
        <div className="space-y-6">
          <div className="card-surface p-6"><div className="flex items-center justify-between gap-3"><div><p className="pill">Catalog</p><h2 className="mt-3 font-display text-2xl font-semibold text-ink-950">Current products</h2></div><p className="text-sm text-ink-700">{products.length} items</p></div><div className="mt-6 grid gap-5 md:grid-cols-2">{products.slice(0, 6).map((product) => <ProductCard key={product.id} product={product} onAddToCart={() => {}} onToggleWishlist={() => {}} isWishlisted={false} showAdminActions onEditClick={onStartEdit} onDelete={onDeleteProduct} />)}</div></div>
          <div className="card-surface p-6"><div className="flex items-center justify-between gap-3"><div><p className="pill">Orders</p><h2 className="mt-3 font-display text-2xl font-semibold text-ink-950">Latest transactions</h2></div>{loading ? <p className="text-sm text-ink-700">Loading...</p> : null}</div><div className="mt-6 space-y-4">{orders.slice(0, 8).map((order) => <div key={order._id} className="rounded-[26px] border border-black/8 bg-surface-100 p-4"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-700">#{order._id.slice(-6)}</p><h3 className="mt-2 font-semibold text-ink-950">{order.user?.name || "Customer"} · {formatPrice(order.pricing.total)}</h3><p className="mt-1 text-sm text-ink-700">{formatDate(order.createdAt)} · Payment {order.payment?.status}</p></div><select value={order.orderStatus} onChange={(event) => handleStatusChange(order._id, event.target.value)} className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm font-semibold"><option value="placed">Placed</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></div></div>)}</div></div>
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;
