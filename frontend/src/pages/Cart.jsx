import { Link } from "react-router-dom";
import CartItem from "../components/CartItem.jsx";
import { formatPrice } from "../lib/format.js";

const Cart = ({ cart, subtotal, shippingFee, total, onQty, onRemove, onCheckout }) => (
  <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_380px]">
    <section className="space-y-4">
      <div className="card-surface px-6 py-8"><p className="pill">Cart review</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Ready for checkout</h1><p className="mt-3 text-sm leading-6 text-ink-700">Review sizes, quantities and subtotal before moving into payment.</p></div>
      {cart.length === 0 ? (
        <div className="card-surface p-8"><h2 className="font-display text-2xl font-semibold text-ink-950">Your cart is empty</h2><p className="mt-3 text-sm leading-6 text-ink-700">Browse the catalog and add a few pieces to continue.</p><Link to="/products" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Go to products</Link></div>
      ) : cart.map((item) => <CartItem key={`${item.id}-${item.size}`} item={item} onQty={onQty} onRemove={onRemove} />)}
    </section>
    <aside className="card-surface h-fit p-6"><p className="pill">Price details</p><div className="mt-5 space-y-4 text-sm text-ink-700"><div className="flex items-center justify-between"><span>Subtotal</span><span className="font-semibold text-ink-950">{formatPrice(subtotal)}</span></div><div className="flex items-center justify-between"><span>Shipping</span><span className="font-semibold text-ink-950">{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span></div><div className="rounded-[24px] bg-emerald-50 p-4 text-emerald-800">Free delivery unlocks above 1499.</div><div className="flex items-center justify-between border-t border-black/10 pt-4 text-base"><span className="font-semibold text-ink-950">Total</span><span className="text-2xl font-black text-ink-950">{formatPrice(total)}</span></div></div><button type="button" onClick={onCheckout} disabled={cart.length === 0} className="mt-6 w-full rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60">Proceed to checkout</button></aside>
  </div>
);

export default Cart;
