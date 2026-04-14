import { useNavigate } from "react-router-dom";
import { formatPrice } from "../lib/format.js";

const ProductCard = ({ product, onAddToCart, onToggleWishlist, isWishlisted, showAdminActions, onEditClick, onDelete }) => {
  const navigate = useNavigate();

  return (
    <article className="card-surface overflow-hidden p-3">
      <div className="relative">
        <button
          type="button"
          onClick={() => navigate(`/products/${product.id}`)}
          className="block w-full overflow-hidden rounded-[24px] bg-surface-200"
        >
          <img
            src={product.image}
            alt={product.name}
            className="h-72 w-full object-cover transition duration-500 hover:scale-[1.04]"
          />
        </button>
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {product.badge ? (
            <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-ink-950 uppercase">
              {product.badge}
            </span>
          ) : null}
          {product.discountPercent ? (
            <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-white uppercase">
              {product.discountPercent}% off
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          className={`absolute right-3 top-3 rounded-full px-3 py-2 text-xs font-bold transition ${
            isWishlisted ? "bg-ink-950 text-white" : "bg-white/90 text-ink-950"
          }`}
        >
          {isWishlisted ? "Saved" : "Save"}
        </button>
      </div>

      <div className="space-y-4 px-2 pb-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-700">{product.brand}</p>
            <h3 className="mt-1 font-display text-xl font-semibold text-ink-950">{product.name}</h3>
            <p className="mt-2 text-sm text-ink-700">{product.category}</p>
          </div>
          <div className="rounded-2xl bg-amber-50 px-3 py-2 text-right">
            <p className="text-sm font-bold text-ink-950">{Number(product.rating || 4.4).toFixed(1)}</p>
            <p className="text-xs text-ink-700">rating</p>
          </div>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-ink-950">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price ? (
                <span className="text-sm text-ink-700 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              ) : null}
            </div>
            <p className="text-sm text-emerald-700">
              Free delivery {product.price >= 1499 ? "available" : "above 1499"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="rounded-full bg-ink-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {product.sizes.slice(0, 4).map((size) => (
            <span key={size} className="rounded-full border border-black/10 px-3 py-1 text-xs font-semibold text-ink-700">
              {size}
            </span>
          ))}
        </div>

        {showAdminActions ? (
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => onEditClick(product)}
              className="flex-1 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold text-ink-950"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDelete(product.id)}
              className="flex-1 rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
            >
              Delete
            </button>
          </div>
        ) : null}
      </div>
    </article>
  );
};

export default ProductCard;
