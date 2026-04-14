import ProductCard from "../components/ProductCard.jsx";
import SearchFilter from "../components/SearchFilter.jsx";

const Products = ({ products, filters, setFilters, meta, loading, onAddToCart, onToggleWishlist, wishlistIds }) => (
  <div className="space-y-6 pb-10">
    <section className="card-surface px-6 py-8 sm:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="pill">Shop catalog</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Searchable marketplace collection</h1></div>
        <p className="max-w-2xl text-sm leading-6 text-ink-700">Search by style, filter by brand and price, and browse product cards tuned for a marketplace flow instead of a plain grid.</p>
      </div>
    </section>

    <SearchFilter filters={filters} setFilters={setFilters} meta={meta} resultCount={products.length} />
    {loading ? <div className="card-surface p-8 text-center text-ink-700">Loading products...</div> : null}
    {!loading && products.length === 0 ? <div className="card-surface p-8 text-center text-ink-700">No products matched your filters.</div> : null}
    <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted={wishlistIds.has(String(product.id))} />)}</section>
  </div>
);

export default Products;
