import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Product from "../models/Product.js";
import User from "../models/User.js";

const buildAuthResponse = (user) => {
  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d"
  });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      wishlist: user.wishlist || []
    }
  };
};

export const registerUser = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "Email already exists" });

    const hashPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      phone: phone || "",
      password: hashPassword,
      role: "user"
    });

    res.status(201).json(buildAuthResponse(user));
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const createAdmin = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "All fields required" });
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ msg: "Email already exists" });

    const adminCount = await User.countDocuments({ role: "admin" });
    const isRequesterAdmin = req.user?.role === "admin";
    if (adminCount > 0 && !isRequesterAdmin) {
      return res.status(403).json({ msg: "Only admin can create another admin" });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const admin = await User.create({
      name,
      email,
      phone: phone || "",
      password: hashPassword,
      role: "admin"
    });

    res.status(201).json({
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).populate("wishlist");

    if (!user) return res.status(400).json({ msg: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: "Wrong password" });

    res.json(buildAuthResponse(user));
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password").populate("wishlist");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate("wishlist");
    res.json(user?.wishlist || []);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ msg: "Product not found" });
    }

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => String(id) === String(productId));

    user.wishlist = exists
      ? user.wishlist.filter((id) => String(id) !== String(productId))
      : [...user.wishlist, product._id];

    await user.save();

    const populated = await User.findById(req.user._id).populate("wishlist");
    res.json({
      wishlist: populated.wishlist,
      action: exists ? "removed" : "added"
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};
