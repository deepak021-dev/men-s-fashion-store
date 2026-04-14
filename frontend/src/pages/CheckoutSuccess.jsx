import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { confirmOrderPayment } from "../lib/api.js";

const CheckoutSuccess = ({ token, onOrderPlaced }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("Verifying payment...");

  useEffect(() => {
    const orderId = searchParams.get("orderId");
    const sessionId = searchParams.get("session_id");
    const provider = searchParams.get("provider");

    const verify = async () => {
      if (!token || !orderId || !sessionId || provider !== "stripe") {
        setMessage("Payment parameters are incomplete. Please check your orders page.");
        return;
      }
      try {
        await confirmOrderPayment(token, orderId, { provider: "stripe", sessionId });
        onOrderPlaced();
        setMessage("Stripe payment confirmed. Redirecting to your orders...");
        setTimeout(() => navigate("/orders"), 1500);
      } catch (error) {
        setMessage(error.message);
      }
    };

    verify();
  }, [navigate, onOrderPlaced, searchParams, token]);

  return <div className="card-surface p-8"><h1 className="font-display text-3xl font-semibold text-ink-950">Checkout status</h1><p className="mt-4 text-sm leading-6 text-ink-700">{message}</p></div>;
};

export default CheckoutSuccess;
