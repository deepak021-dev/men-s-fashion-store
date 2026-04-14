import { Link } from "react-router-dom";
import ProductCard from "../components/ProductCard.jsx";

const Wishlist = ({ user, wishlist, onAddToCart, onToggleWishlist }) => {
  if (!user) {
    return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Login to use wishlist</h1><p className="mt-3 text-sm leading-6 text-ink-700">Your saved products sync only when an account is active.</p><Link to="/login" className="mt-5 inline-flex rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white">Go to login</Link></div>;
  }

  return (
    <div className="space-y-6 pb-10">
      <section className="card-surface px-6 py-8 sm:px-8"><p className="pill">Saved products</p><h1 className="mt-3 font-display text-4xl font-semibold text-ink-950">Wishlist</h1><p className="mt-3 text-sm leading-6 text-ink-700">Keep strong options here and move them to cart when you are ready.</p></section>
      {wishlist.length === 0 ? <div className="card-surface p-8 text-ink-700">No items saved yet.</div> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{wishlist.map((product) => <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} onToggleWishlist={onToggleWishlist} isWishlisted />)}</div>}
    </div>
  );
};

export default Wishlist;
