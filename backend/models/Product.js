import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: { type: String, required: true, trim: true },
    subcategory: { type: String, trim: true },
    brand: { type: String, trim: true, default: "MenStyle" },
    image: { type: String, required: true },
    gallery: [{ type: String }],
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewsCount: { type: Number, min: 0, default: 0 },
    description: { type: String, default: "" },
    stock: { type: Number, min: 0, default: 20 },
    badge: { type: String, trim: true, default: "" },
    discountPercent: { type: Number, min: 0, max: 100, default: 0 },
    sizes: [{ type: String }],
    colors: [{ type: String }],
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    tags: [{ type: String }]
  },
  { timestamps: true }
);

productSchema.pre("save", function setOriginalPrice(next) {
  if (!this.originalPrice) {
    this.originalPrice = this.price;
  }
  next();
});

export default mongoose.model("Product", productSchema);
