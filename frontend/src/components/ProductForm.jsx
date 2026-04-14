import { useEffect, useState } from "react";

const emptyState = {
  name: "",
  price: "",
  originalPrice: "",
  category: "Shirt",
  subcategory: "",
  brand: "MenStyle",
  image: "",
  gallery: "",
  rating: "4.4",
  reviewsCount: "124",
  description: "",
  stock: "18",
  badge: "Bestseller",
  discountPercent: "15",
  sizes: "S,M,L,XL",
  colors: "Black,Olive,Cream",
  featured: true,
  trending: true,
  tags: "new,smart casual"
};

const normalizeForForm = (product) => ({
  ...emptyState,
  ...product,
  gallery: Array.isArray(product.gallery) ? product.gallery.join(",") : product.gallery || "",
  sizes: Array.isArray(product.sizes) ? product.sizes.join(",") : product.sizes || "",
  colors: Array.isArray(product.colors) ? product.colors.join(",") : product.colors || "",
  tags: Array.isArray(product.tags) ? product.tags.join(",") : product.tags || ""
});

const ProductForm = ({ editing, onAdd, onEdit, onCancel }) => {
  const [form, setForm] = useState(emptyState);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm(editing ? normalizeForForm(editing) : emptyState);
  }, [editing]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice || form.price),
        rating: Number(form.rating),
        reviewsCount: Number(form.reviewsCount),
        stock: Number(form.stock),
        discountPercent: Number(form.discountPercent)
      };

      if (editing) {
        await onEdit(payload);
      } else {
        await onAdd(payload);
      }
      setForm(emptyState);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface grid gap-4 p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="pill">Admin panel</p>
          <h2 className="mt-3 font-display text-2xl font-semibold text-ink-950">
            {editing ? "Edit listing" : "Add new product"}
          </h2>
        </div>
        {editing ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-black/10 px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <input name="name" value={form.name} onChange={handleChange} placeholder="Product name" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
        <input name="brand" value={form.brand} onChange={handleChange} placeholder="Brand" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
        <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="Selling price" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" required />
        <input name="originalPrice" type="number" value={form.originalPrice} onChange={handleChange} placeholder="Original price" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="image" value={form.image} onChange={handleChange} placeholder="Primary image URL" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3 md:col-span-2" required />
        <input name="gallery" value={form.gallery} onChange={handleChange} placeholder="Gallery URLs comma separated" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3 md:col-span-2" />
        <select name="category" value={form.category} onChange={handleChange} className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3">
          <option>Shirt</option>
          <option>T-Shirt</option>
          <option>Jeans</option>
          <option>Trousers</option>
          <option>Shoes</option>
          <option>Jacket</option>
          <option>Accessories</option>
        </select>
        <input name="subcategory" value={form.subcategory} onChange={handleChange} placeholder="Subcategory" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="badge" value={form.badge} onChange={handleChange} placeholder="Badge label" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="discountPercent" type="number" value={form.discountPercent} onChange={handleChange} placeholder="Discount %" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="stock" type="number" value={form.stock} onChange={handleChange} placeholder="Stock" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="rating" type="number" step="0.1" value={form.rating} onChange={handleChange} placeholder="Rating" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="reviewsCount" type="number" value={form.reviewsCount} onChange={handleChange} placeholder="Reviews count" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="sizes" value={form.sizes} onChange={handleChange} placeholder="Sizes csv" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="colors" value={form.colors} onChange={handleChange} placeholder="Colors csv" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3" />
        <input name="tags" value={form.tags} onChange={handleChange} placeholder="Tags csv" className="rounded-2xl border border-black/10 bg-surface-100 px-4 py-3 md:col-span-2" />
      </div>

      <textarea
        name="description"
        value={form.description}
        onChange={handleChange}
        rows={4}
        placeholder="Description"
        className="rounded-[24px] border border-black/10 bg-surface-100 px-4 py-3"
      />

      <div className="flex flex-wrap gap-4 text-sm font-semibold text-ink-700">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="featured" checked={form.featured} onChange={handleChange} />
          Featured listing
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="trending" checked={form.trending} onChange={handleChange} />
          Trending card
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-full bg-ink-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        {loading ? "Saving..." : editing ? "Save changes" : "Create listing"}
      </button>
    </form>
  );
};

export default ProductForm;
