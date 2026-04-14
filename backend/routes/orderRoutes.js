import express from "express";
import { auth, requireAdmin } from "../middleware/authMiddleware.js";
import {
  createCheckout,
  confirmPayment,
  listMyOrders,
  listAllOrders,
  updateOrderStatus,
  getAdminOverview
} from "../controllers/orderController.js";

const router = express.Router();

router.post("/checkout", auth, createCheckout);
router.post("/:orderId/confirm", auth, confirmPayment);
router.get("/mine", auth, listMyOrders);
router.get("/admin/overview", auth, requireAdmin, getAdminOverview);
router.get("/admin/all", auth, requireAdmin, listAllOrders);
router.patch("/:orderId/status", auth, requireAdmin, updateOrderStatus);

export default router;
