import express from "express";
import {
  registerUser,
  loginUser,
  createAdmin,
  getProfile,
  getWishlist,
  toggleWishlist
} from "../controllers/userController.js";
import { auth, optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/admin/create", optionalAuth, createAdmin);
router.get("/profile", auth, getProfile);
router.get("/wishlist", auth, getWishlist);
router.post("/wishlist/:productId", auth, toggleWishlist);

export default router;
