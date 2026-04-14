import Product from "../models/Product.js";
import Order from "../models/Order.js";
import User from "../models/User.js";
import {
  createRazorpayOrder,
  createStripeCheckoutSession,
  retrieveStripeCheckoutSession,
  verifyRazorpayPaymentSignature
} from "../config/payment.js";

const buildShippingFee = (subtotal) => (subtotal >= 1499 ? 0 : 79);

const buildOrderItems = async (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart is empty");
  }

  const productIds = items.map((item) => item.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  return items.map((item) => {
    const product = productMap.get(String(item.productId));
    if (!product) {
      throw new Error("One or more products were not found");
    }

    return {
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: Number(item.qty) || 1,
      size: item.size || product.sizes?.[0] || "M"
    };
  });
};

const normalizeOrder = async (orderId) =>
  Order.findById(orderId).populate("user", "name email role").populate("items.product");

export const createCheckout = async (req, res) => {
  try {
    const { items, shippingAddress, paymentProvider = "cod", notes = "" } = req.body;

    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.line1 ||
      !shippingAddress?.city ||
      !shippingAddress?.state ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({ msg: "Complete shipping address is required" });
    }

    const orderItems = await buildOrderItems(items);
    const itemsSubtotal = orderItems.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shippingFee = buildShippingFee(itemsSubtotal);
    const total = itemsSubtotal + shippingFee;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      pricing: {
        itemsSubtotal,
        shippingFee,
        discount: 0,
        total
      },
      payment: {
        provider: paymentProvider,
        status: paymentProvider === "demo" ? "paid" : "pending",
        referenceId: paymentProvider === "demo" ? `demo_${Date.now()}` : ""
      },
      orderStatus: "placed",
      notes
    });

    if (paymentProvider === "stripe") {
      const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
      const session = await createStripeCheckoutSession({
        order,
        user: req.user,
        frontendUrl
      });
      order.payment.providerOrderId = session.id;
      order.payment.sessionId = session.id;
      order.payment.sessionUrl = session.url || "";
      await order.save();

      return res.status(201).json({
        order: await normalizeOrder(order._id),
        paymentMode: "redirect",
        checkoutUrl: session.url
      });
    }

    if (paymentProvider === "razorpay") {
      const providerOrder = await createRazorpayOrder({ order });
      order.payment.providerOrderId = providerOrder.id;
      await order.save();

      return res.status(201).json({
        order: await normalizeOrder(order._id),
        paymentMode: "razorpay",
        razorpay: {
          keyId: process.env.RAZORPAY_KEY_ID,
          amount: providerOrder.amount,
          currency: providerOrder.currency,
          orderId: providerOrder.id,
          name: "MenStyle Store",
          description: `Payment for order ${order._id}`,
          prefill: {
            name: req.user.name,
            email: req.user.email,
            contact: shippingAddress.phone
          }
        }
      });
    }

    return res.status(201).json({
      order: await normalizeOrder(order._id),
      paymentMode: "internal",
      message:
        paymentProvider === "demo"
          ? "Demo payment marked as paid"
          : "Order placed with cash on delivery"
    });
  } catch (error) {
    res.status(400).json({ msg: error.message || "Unable to place order" });
  }
};

export const confirmPayment = async (req, res) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ msg: "Order not found" });

    if (String(order.user) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({ msg: "Forbidden" });
    }

    const { provider, sessionId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;

    if (provider === "stripe") {
      const session = await retrieveStripeCheckoutSession(sessionId);
      if (session.payment_status !== "paid") {
        return res.status(400).json({ msg: "Stripe payment is not completed yet" });
      }

      order.payment.status = "paid";
      order.payment.sessionId = session.id;
      order.payment.providerPaymentId = session.payment_intent || session.id;
      order.payment.referenceId = session.id;
      await order.save();
      return res.json(await normalizeOrder(order._id));
    }

    if (provider === "razorpay") {
      const isValid = verifyRazorpayPaymentSignature({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature
      });

      if (!isValid) {
        return res.status(400).json({ msg: "Razorpay signature validation failed" });
      }

      order.payment.status = "paid";
      order.payment.providerOrderId = razorpayOrderId;
      order.payment.providerPaymentId = razorpayPaymentId;
      order.payment.referenceId = razorpayPaymentId;
      await order.save();
      return res.json(await normalizeOrder(order._id));
    }

    if (provider === "demo") {
      order.payment.status = "paid";
      order.payment.referenceId = `demo_${Date.now()}`;
      await order.save();
      return res.json(await normalizeOrder(order._id));
    }

    return res.status(400).json({ msg: "Unsupported payment provider" });
  } catch (error) {
    res.status(400).json({ msg: error.message || "Unable to confirm payment" });
  }
};

export const listMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const listAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("items.product")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.orderId, { orderStatus }, { new: true })
      .populate("user", "name email")
      .populate("items.product");

    if (!order) return res.status(404).json({ msg: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};

export const getAdminOverview = async (req, res) => {
  try {
    const [totalOrders, totalProducts, totalUsers, paidOrders, recentOrders, statusBuckets] =
      await Promise.all([
        Order.countDocuments(),
        Product.countDocuments(),
        User.countDocuments(),
        Order.aggregate([
          { $match: { "payment.status": "paid" } },
          { $group: { _id: null, revenue: { $sum: "$pricing.total" } } }
        ]),
        Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(5),
        Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }])
      ]);

    res.json({
      totals: {
        orders: totalOrders,
        products: totalProducts,
        users: totalUsers,
        revenue: paidOrders[0]?.revenue || 0
      },
      statusBuckets,
      recentOrders
    });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
};
