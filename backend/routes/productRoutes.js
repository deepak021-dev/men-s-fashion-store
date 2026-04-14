import express from "express";
import {
  listProducts,
  getProductMeta,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/productController.js";
import { auth, requireAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", listProducts);
router.get("/meta", getProductMeta);
router.get("/:id", getProduct);
router.post("/", auth, requireAdmin, createProduct);
router.put("/:id", auth, requireAdmin, updateProduct);
router.delete("/:id", auth, requireAdmin, deleteProduct);

export default router;
