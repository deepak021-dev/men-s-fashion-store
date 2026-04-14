import { formatPrice } from "../lib/format.js";

const CartItem = ({ item, onQty, onRemove }) => (
  <div className="flex flex-col gap-4 rounded-[26px] border border-black/8 bg-surface-100 p-4 md:flex-row md:items-center">
    <img src={item.image} alt={item.name} className="h-28 w-full rounded-[22px] object-cover md:w-28" />

    <div className="flex-1">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-ink-700">{item.brand}</p>
      <h3 className="mt-1 font-display text-xl font-semibold text-ink-950">{item.name}</h3>
      <div className="mt-2 flex flex-wrap gap-2 text-sm text-ink-700">
        <span>{item.category}</span>
        <span>Size {item.size}</span>
      </div>
      <p className="mt-3 text-lg font-bold text-ink-950">{formatPrice(item.price)}</p>
    </div>

    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => onQty(item.id, item.size, -1)}
        className="h-10 w-10 rounded-full border border-black/10 text-lg font-semibold"
      >
        -
      </button>
      <span className="min-w-8 text-center font-semibold text-ink-950">{item.qty}</span>
      <button
        type="button"
        onClick={() => onQty(item.id, item.size, 1)}
        className="h-10 w-10 rounded-full border border-black/10 text-lg font-semibold"
      >
        +
      </button>
    </div>

    <div className="flex flex-col items-start gap-3 md:items-end">
      <p className="text-lg font-black text-ink-950">{formatPrice(item.qty * item.price)}</p>
      <button
        type="button"
        onClick={() => onRemove(item.id, item.size)}
        className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700"
      >
        Remove
      </button>
    </div>
  </div>
);

export default CartItem;
