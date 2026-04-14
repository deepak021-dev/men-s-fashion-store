import { useMemo } from "react";
import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";

const Home = ({ products, onShopNow, onAddToCart, onToggleWishlist, wishlistIds }) => {
  const featured = useMemo(() => products.filter((product) => product.featured).slice(0, 4), [products]);
  const trending = useMemo(() => products.filter((product) => product.trending).slice(0, 8), [products]);

  return (
    <div className="space-y-8 pb-10">
      <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="card-surface overflow-hidden px-6 py-8 sm:px-8 lg:px-10">
          <div className="inline-flex rounded-full bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-brand-700">Resume ready full stack fashion store</div>
          <h1 className="mt-5 max-w-2xl font-display text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl">Build a Meesho-style menswear marketplace with admin, payments and sticky conversion blocks.</h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-ink-700 sm:text-lg">Curated drops, marketplace-style trust badges, and a responsive commerce flow that feels polished on both mobile and desktop.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={onShopNow} className="rounded-full bg-ink-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600">Start shopping</button>
            <Link to="/admin" className="rounded-full border border-black/10 bg-white px-6 py-3 text-sm font-semibold text-ink-950">Open admin panel</Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Low MOQ merchandising blocks", "Search + filters built for marketplace discovery", "Wishlist, checkout, orders and admin all in one flow"].map((item) => (
              <div key={item} className="rounded-[24px] bg-surface-100 p-4"><p className="text-sm font-semibold text-ink-950">{item}</p></div>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          <div className="card-surface overflow-hidden p-4">
            <img src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80" alt="Marketplace fashion" className="h-64 w-full rounded-[24px] object-cover" />
            <div className="grid gap-3 pt-4 sm:grid-cols-3">
              {[{a:"24h",b:"Fast dispatch promise",c:"bg-brand-50"},{a:"4.7",b:"Average store rating",c:"bg-emerald-50"},{a:"3x",b:"Better catalog depth",c:"bg-amber-50"}].map((item) => (
                <div key={item.b} className={`rounded-[22px] ${item.c} p-4`}><p className="text-2xl font-black text-ink-950">{item.a}</p><p className="text-sm text-ink-700">{item.b}</p></div>
              ))}
            </div>
          </div>
          <div className="card-surface bg-ink-950 px-6 py-6 text-white">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-white/70">Seller story</p>
            <h2 className="mt-3 font-display text-2xl font-semibold">Fashion essentials positioned like a scalable marketplace storefront.</h2>
            <p className="mt-3 text-sm leading-6 text-white/80">This project now has catalog merchandising, checkout decisions, wishlist retention and an admin surface suited for a portfolio demo.</p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[{ title: "Lowest price promise", body: "Cross-category offers with visible savings and original price anchoring." }, { title: "Responsive UI", body: "Tailwind-powered cards, mobile menu, adaptive grids and compact checkout flow." }, { title: "Admin visibility", body: "Overview stats, order status updates and product CRUD in one dashboard." }].map((item) => (
          <div key={item.title} className="card-surface p-6">
            <p className="pill">Why it converts</p>
            <h3 className="mt-4 font-display text-2xl font-semibold text-ink-950">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-ink-700">{item.body}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="pill">Featured now</p><h2 className="mt-3 font-display text-3xl font-semibold text-ink-950">Top picks with strong margin story</h2></div>
          <Link to="/products" className="text-sm font-semibold text-brand-700">See full catalog</Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">{featured.map((product) => <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted={wishlistIds.has(String(product.id))} />)}</div>
      </section>

      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="pill">Trending feed</p><h2 className="mt-3 font-display text-3xl font-semibold text-ink-950">Marketplace-style endless scroll vibe</h2></div>
          <p className="max-w-xl text-sm leading-6 text-ink-700">Products are presented in a high-density but breathable layout, helping the UI feel commerce-first instead of template-first.</p>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">{trending.map((product) => <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted={wishlistIds.has(String(product.id))} />)}</div>
      </section>
    </div>
  );
};

export default Home;
