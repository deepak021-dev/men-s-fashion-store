import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formatPrice } from "../lib/format.js";

const ProductDetail = ({ products, fetchProduct, onAddToCart, onToggleWishlist, wishlistIds }) => {
  const { id } = useParams();
  const [product, setProduct] = useState(() => products.find((item) => String(item.id) === String(id)) || null);
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || "M");
  const [loading, setLoading] = useState(!product);
  const [error, setError] = useState("");

  useEffect(() => {
    const existing = products.find((item) => String(item.id) === String(id));
    if (existing) {
      setProduct(existing);
      setSelectedSize(existing.sizes?.[0] || "M");
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchProduct(id);
        const nextProduct = { ...data, id: data._id || data.id, gallery: data.gallery?.length ? data.gallery : [data.image], sizes: data.sizes?.length ? data.sizes : ["S", "M", "L", "XL"], originalPrice: data.originalPrice || data.price };
        setProduct(nextProduct);
        setSelectedSize(nextProduct.sizes[0]);
      } catch (nextError) {
        setError(nextError.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, products, fetchProduct]);

  if (loading) return <div className="card-surface p-8 text-center text-ink-700">Loading product...</div>;
  if (error || !product) return <div className="card-surface p-8 text-center text-rose-700">{error || "Product not found"}</div>;

  return (
    <div className="grid gap-6 pb-10 lg:grid-cols-[1fr_0.95fr]">
      <section className="card-surface p-4 sm:p-6">
        <img src={product.image} alt={product.name} className="h-[420px] w-full rounded-[28px] object-cover" />
        <div className="mt-4 grid gap-3 sm:grid-cols-4">{product.gallery.slice(0, 4).map((image) => <img key={image} src={image} alt={product.name} className="h-24 w-full rounded-[22px] object-cover" />)}</div>
      </section>
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-3"><span className="pill">{product.category}</span>{product.badge ? <span className="rounded-full bg-brand-500 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-white">{product.badge}</span> : null}</div>
        <p className="mt-5 text-sm font-semibold uppercase tracking-[0.2em] text-ink-700">{product.brand}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-ink-950">{product.name}</h1>
        <p className="mt-4 text-base leading-7 text-ink-700">{product.description || "Refined menswear essential with marketplace merchandising built in."}</p>
        <div className="mt-6 flex flex-wrap items-end gap-3"><span className="text-3xl font-black text-ink-950">{formatPrice(product.price)}</span>{product.originalPrice > product.price ? <span className="text-lg text-ink-700 line-through">{formatPrice(product.originalPrice)}</span> : null}<span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">Rating {Number(product.rating || 4.4).toFixed(1)}</span></div>
        <div className="mt-8"><p className="text-sm font-semibold text-ink-700">Select size</p><div className="mt-3 flex flex-wrap gap-3">{product.sizes.map((size) => <button key={size} type="button" onClick={() => setSelectedSize(size)} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${selectedSize === size ? "bg-ink-950 text-white" : "border border-black/10 bg-white text-ink-700"}`}>{size}</button>)}</div></div>
        <div className="mt-8 flex flex-wrap gap-3"><button type="button" onClick={() => onAddToCart(product, selectedSize)} className="rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600">Add to cart</button><button type="button" onClick={() => onToggleWishlist(product.id)} className="rounded-full border border-black/10 px-6 py-3 text-sm font-semibold text-ink-950">{wishlistIds.has(String(product.id)) ? "Saved in wishlist" : "Save for later"}</button></div>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">{[{ label: "Delivery", value: product.price >= 1499 ? "Free" : "79" }, { label: "Stock", value: `${product.stock || 18} left` }, { label: "Payment", value: "COD / Razorpay / Stripe" }].map((item) => <div key={item.label} className="rounded-[24px] bg-surface-100 p-4"><p className="text-sm text-ink-700">{item.label}</p><p className="mt-2 text-lg font-bold text-ink-950">{item.value}</p></div>)}</div>
      </section>
    </div>
  );
};

export default ProductDetail;
