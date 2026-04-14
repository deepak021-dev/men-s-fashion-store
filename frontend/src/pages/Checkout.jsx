import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createCheckout, confirmOrderPayment } from "../lib/api.js";
import { formatPrice } from "../lib/format.js";

const loadRazorpaySdk = () => new Promise((resolve) => {
  if (window.Razorpay) {
    resolve(true);
    return;
  }
  const script = document.createElement("script");
  script.src = "https://checkout.razorpay.com/v1/checkout.js";
  script.onload = () => resolve(true);
  script.onerror = () => resolve(false);
  document.body.appendChild(script);
});

const Checkout = ({ token, user, cart, subtotal, shippingFee, total, onOrderPlaced }) => {
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState({ fullName: user?.name || "", phone: user?.phone || "", line1: "", area: "", city: "", state: "", pincode: "" });
  const [paymentProvider, setPaymentProvider] = useState("demo");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const checkoutItems = useMemo(() => cart.map((item) => ({ productId: item.id, qty: item.qty, size: item.size })), [cart]);

  if (!token) {
    return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Login before checkout</h1><p className="mt-3 text-sm leading-6 text-ink-700">Payments and order history are tied to your account.</p><Link to="/login" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Go to login</Link></div>;
  }

  if (cart.length === 0) {
    return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Cart is empty</h1><p className="mt-3 text-sm leading-6 text-ink-700">Add products before starting checkout.</p><Link to="/products" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Continue shopping</Link></div>;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setShippingAddress((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const data = await createCheckout(token, { items: checkoutItems, shippingAddress, paymentProvider, notes });
      if (data.paymentMode === "redirect" && data.checkoutUrl) {
        window.location.assign(data.checkoutUrl);
        return;
      }
      if (data.paymentMode === "razorpay") {
        const loaded = await loadRazorpaySdk();
        if (!loaded) throw new Error("Unable to load Razorpay checkout script");
        const razorpay = new window.Razorpay({
          ...data.razorpay,
          handler: async (response) => {
            await confirmOrderPayment(token, data.order._id, { provider: "razorpay", razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature });
            onOrderPlaced();
            navigate("/orders");
          }
        });
        razorpay.on("payment.failed", () => setMessage("Razorpay payment failed. Please try again."));
        razorpay.open();
        return;
      }
      onOrderPlaced();
      navigate("/orders");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_380px]">
      <form onSubmit={handleSubmit} className="card-surface grid gap-4 p-6 sm:p-8">
        <div><p className="pill">Checkout</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Shipping and payment</h1></div>
        <div className="grid gap-4 md:grid-cols-2">
          <input name="fullName" value={shippingAddress.fullName} onChange={handleChange} placeholder="Full name" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
          <input name="phone" value={shippingAddress.phone} onChange={handleChange} placeholder="Phone" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
          <input name="line1" value={shippingAddress.line1} onChange={handleChange} placeholder="Address line" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3 md:col-span-2" required />
          <input name="area" value={shippingAddress.area} onChange={handleChange} placeholder="Area / landmark" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
          <input name="city" value={shippingAddress.city} onChange={handleChange} placeholder="City" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
          <input name="state" value={shippingAddress.state} onChange={handleChange} placeholder="State" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
          <input name="pincode" value={shippingAddress.pincode} onChange={handleChange} placeholder="Pincode" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
        </div>
        <div><p className="text-sm font-semibold text-ink-700">Payment method</p><div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{ value: "demo", label: "Demo pay", note: "Works instantly" }, { value: "cod", label: "Cash on delivery", note: "Pay on delivery" }, { value: "razorpay", label: "Razorpay", note: "Needs keys in backend env" }, { value: "stripe", label: "Stripe", note: "Hosted checkout redirect" }].map((option) => <button key={option.value} type="button" onClick={() => setPaymentProvider(option.value)} className={`rounded-[24px] border px-4 py-4 text-left transition ${paymentProvider === option.value ? "border-ink-950 bg-ink-950 text-white" : "border-black/10 bg-surface-100 text-ink-950"}`}><p className="font-semibold">{option.label}</p><p className={`mt-1 text-xs ${paymentProvider === option.value ? "text-white/70" : "text-ink-700"}`}>{option.note}</p></button>)}</div></div>
        <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Order notes (optional)" className="rounded-[24px] border border-black/10 bg-surface-100 px-4 py-3" />
        {message ? <p className="text-sm font-medium text-rose-700">{message}</p> : null}
        <button type="submit" disabled={loading} className="rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">{loading ? "Processing..." : `Place order with ${paymentProvider}`}</button>
      </form>
      <aside className="card-surface h-fit p-6"><p className="pill">Summary</p><div className="mt-5 space-y-4">{cart.map((item) => <div key={`${item.id}-${item.size}`} className="flex items-center justify-between gap-3 text-sm text-ink-700"><div><p className="font-semibold text-ink-950">{item.name}</p><p>Qty {item.qty} · Size {item.size}</p></div><span className="font-semibold text-ink-950">{formatPrice(item.qty * item.price)}</span></div>)}<div className="border-t border-black/10 pt-4 text-sm text-ink-700"><div className="flex items-center justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div><div className="mt-2 flex items-center justify-between"><span>Shipping</span><span>{shippingFee === 0 ? "Free" : formatPrice(shippingFee)}</span></div><div className="mt-3 flex items-center justify-between text-base font-semibold text-ink-950"><span>Total</span><span>{formatPrice(total)}</span></div></div></div></aside>
    </div>
  );
};

export default Checkout;
