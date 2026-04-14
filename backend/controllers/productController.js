import Product from "../models/Product.js";

const normalizeCsv = (value = "") =>
  String(value)
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

export const listProducts = async (req, res) => {
  try {
    const {
      search = "",
      category,
      brand,
      minPrice,
      maxPrice,
      featured,
      trending,
      sort = "latest",
      limit
    } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { brand: { $regex: search, $options: "i" } },
        { tags: { $elemMatch: { $regex: search, $options: "i" } } }
      ];
    }

    if (category && category !== "All") {
      query.category = category;
    }

    if (brand && brand !== "All") {
      query.brand = brand;
    }

    if (featured === "true") {
      query.featured = true;
    }

    if (trending === "true") {
      query.trending = true;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    const sortMap = {
      latest: { createdAt: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { rating: -1, createdAt: -1 },
      popular: { reviewsCount: -1, rating: -1 }
    };

    const parsedLimit = Number(limit) || 0;
    const cursor = Product.find(query).sort(sortMap[sort] || sortMap.latest);
    if (parsedLimit > 0) {
      cursor.limit(parsedLimit);
    }

    const products = await cursor;
    res.json(products);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getProductMeta = async (req, res) => {
  try {
    const [categories, brands, count] = await Promise.all([
      Product.distinct("category"),
      Product.distinct("brand"),
      Product.countDocuments()
    ]);

    res.json({
      count,
      categories: ["All", ...categories.filter(Boolean)],
      brands: ["All", ...brands.filter(Boolean)]
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: "Not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      price,
      originalPrice,
      category,
      subcategory,
      image,
      gallery,
      rating,
      reviewsCount,
      description,
      brand,
      stock,
      badge,
      discountPercent,
      sizes,
      colors,
      featured,
      trending,
      tags
    } = req.body;

    if (!name || price == null || !category || !image) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    const product = await Product.create({
      name,
      price: Number(price),
      originalPrice: originalPrice ? Number(originalPrice) : Number(price),
      category,
      subcategory,
      image,
      gallery: Array.isArray(gallery) ? gallery : normalizeCsv(gallery || image),
      rating: rating ?? 0,
      reviewsCount: reviewsCount ?? 0,
      description,
      brand,
      stock: stock ?? 20,
      badge,
      discountPercent: discountPercent ?? 0,
      sizes: Array.isArray(sizes) ? sizes : normalizeCsv(sizes || "S,M,L,XL"),
      colors: Array.isArray(colors) ? colors : normalizeCsv(colors),
      featured: featured === true || featured === "true",
      trending: trending === true || trending === "true",
      tags: Array.isArray(tags) ? tags : normalizeCsv(tags)
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const updates = { ...req.body };

    if ("gallery" in updates && !Array.isArray(updates.gallery)) {
      updates.gallery = normalizeCsv(updates.gallery);
    }
    if ("sizes" in updates && !Array.isArray(updates.sizes)) {
      updates.sizes = normalizeCsv(updates.sizes);
    }
    if ("colors" in updates && !Array.isArray(updates.colors)) {
      updates.colors = normalizeCsv(updates.colors);
    }
    if ("tags" in updates && !Array.isArray(updates.tags)) {
      updates.tags = normalizeCsv(updates.tags);
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!product) return res.status(404).json({ msg: "Not found" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ msg: "Not found" });
    res.json({ msg: "Deleted" });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};
