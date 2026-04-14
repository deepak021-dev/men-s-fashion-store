import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchMyOrders } from "../lib/api.js";
import { formatDate, formatPrice } from "../lib/format.js";

const Orders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchMyOrders(token);
        setOrders(data);
      } catch (nextError) {
        setError(nextError.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token]);

  if (!token) {
    return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Login to view orders</h1><p className="mt-3 text-sm leading-6 text-ink-700">Order history is available after authentication.</p><Link to="/login" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Go to login</Link></div>;
  }

  return (
    <div className="space-y-6 pb-10">
      <section className="card-surface px-6 py-8 sm:px-8"><p className="pill">My orders</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Track order status</h1></section>
      {loading ? <div className="card-surface p-8 text-ink-700">Loading orders...</div> : null}
      {error ? <div className="card-surface p-8 text-rose-700">{error}</div> : null}
      {!loading && !error && orders.length === 0 ? <div className="card-surface p-8 text-ink-700">No orders placed yet.</div> : null}
      <div className="space-y-4">{orders.map((order) => <article key={order._id} className="card-surface p-6"><div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-ink-700">Order #{order._id.slice(-6)}</p><h2 className="mt-2 font-display text-2xl font-semibold text-ink-950">{order.orderStatus}</h2><p className="mt-2 text-sm text-ink-700">{formatDate(order.createdAt)} · Payment {order.payment?.status}</p></div><div className="rounded-[24px] bg-surface-100 px-5 py-4 text-right"><p className="text-sm text-ink-700">Total</p><p className="mt-1 text-2xl font-black text-ink-950">{formatPrice(order.pricing.total)}</p></div></div><div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{order.items.map((item, index) => <div key={`${order._id}-${index}`} className="rounded-[24px] bg-surface-100 p-4"><p className="font-semibold text-ink-950">{item.name}</p><p className="mt-1 text-sm text-ink-700">Qty {item.qty} · Size {item.size}</p><p className="mt-3 text-sm font-semibold text-ink-950">{formatPrice(item.price)}</p></div>)}</div></article>)}</div>
    </div>
  );
};

export default Orders;
