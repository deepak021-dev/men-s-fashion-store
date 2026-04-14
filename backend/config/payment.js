import crypto from "crypto";

const STRIPE_API_BASE = "https://api.stripe.com/v1";
const RAZORPAY_API_BASE = "https://api.razorpay.com/v1";

const safeJson = async (res) => {
  const text = await res.text();
  try {
    return text ? JSON.parse(text) : {};
  } catch (error) {
    return { raw: text };
  }
};

export const createStripeCheckoutSession = async ({ order, user, frontendUrl }) => {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY in backend/.env");
  }

  const params = new URLSearchParams();
  order.items.forEach((item, index) => {
    params.append(`line_items[${index}][price_data][currency]`, "inr");
    params.append(`line_items[${index}][price_data][product_data][name]`, item.name);
    params.append(`line_items[${index}][price_data][product_data][images][0]`, item.image);
    params.append(`line_items[${index}][price_data][unit_amount]`, String(Math.round(item.price * 100)));
    params.append(`line_items[${index}][quantity]`, String(item.qty));
  });

  if (order.pricing.shippingFee > 0) {
    const shippingIndex = order.items.length;
    params.append(`line_items[${shippingIndex}][price_data][currency]`, "inr");
    params.append(`line_items[${shippingIndex}][price_data][product_data][name]`, "Shipping");
    params.append(`line_items[${shippingIndex}][price_data][unit_amount]`, String(Math.round(order.pricing.shippingFee * 100)));
    params.append(`line_items[${shippingIndex}][quantity]`, "1");
  }

  params.append("mode", "payment");
  params.append("metadata[orderId]", String(order._id));
  params.append("metadata[userId]", String(user._id));
  params.append("success_url", `${frontendUrl}/checkout/success?orderId=${order._id}&provider=stripe&session_id={CHECKOUT_SESSION_ID}`);
  params.append("cancel_url", `${frontendUrl}/checkout?orderId=${order._id}&status=cancelled`);

  const res = await fetch(`${STRIPE_API_BASE}/checkout/sessions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secret}`,
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: params
  });

  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.error?.message || "Unable to create Stripe checkout session");
  }

  return data;
};

export const retrieveStripeCheckoutSession = async (sessionId) => {
  const secret = process.env.STRIPE_SECRET_KEY;
  if (!secret) {
    throw new Error("Stripe is not configured. Add STRIPE_SECRET_KEY in backend/.env");
  }

  const res = await fetch(`${STRIPE_API_BASE}/checkout/sessions/${sessionId}`, {
    headers: { Authorization: `Bearer ${secret}` }
  });
  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.error?.message || "Unable to verify Stripe checkout session");
  }
  return data;
};

export const createRazorpayOrder = async ({ order }) => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new Error("Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env");
  }

  const res = await fetch(`${RAZORPAY_API_BASE}/orders`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      amount: Math.round(order.pricing.total * 100),
      currency: "INR",
      receipt: `receipt_${order._id}`,
      notes: {
        orderId: String(order._id)
      }
    })
  });
  const data = await safeJson(res);
  if (!res.ok) {
    throw new Error(data?.error?.description || "Unable to create Razorpay order");
  }
  return data;
};

export const verifyRazorpayPaymentSignature = ({ orderId, paymentId, signature }) => {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    throw new Error("Razorpay is not configured. Add RAZORPAY_KEY_SECRET in backend/.env");
  }

  const digest = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return digest === signature;
};
