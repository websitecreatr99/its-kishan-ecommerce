import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import { loadScript } from "../../utilities/loadScript";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

interface Props {
  orderId: string;
  token: string;
  amountLabel: string;
  autoOpen?: boolean;
  onPaid: () => void;
}

// Opens Razorpay Checkout (UPI, cards, netbanking, wallets) and confirms the
// payment with our server, which verifies the signature and amount.
const RazorpayPay: React.FC<Props> = ({ orderId, token, amountLabel, autoOpen, onPaid }) => {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const autoOpened = useRef(false);

  const pay = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const api = authedApi(token);
      const [{ data }] = await Promise.all([
        api.post(`/api/orders/${orderId}/razorpay`),
        loadScript("https://checkout.razorpay.com/v1/checkout.js"),
      ]);
      if (!window.Razorpay) throw new Error(t.paymentLoadFailed);
      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.razorpayOrderId,
        amount: data.amount,
        currency: data.currency,
        name: t.shopName,
        description: `${t.orderReference} ${data.ref}`,
        prefill: data.prefill,
        notes: { orderId },
        theme: { color: "#a71b4a" },
        handler: async (resp: any) => {
          try {
            await api.post(`/api/orders/${orderId}/razorpay/verify`, resp);
            onPaid();
          } catch (err) {
            setError(getError(err, t));
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rzp.on("payment.failed", (resp: any) => {
        setError(resp?.error?.description || t.paymentFailed);
      });
      rzp.open();
    } catch (err) {
      setError(getError(err, t));
      setBusy(false);
    }
  }, [orderId, token, onPaid, t]);

  useEffect(() => {
    if (autoOpen && !autoOpened.current) {
      autoOpened.current = true;
      pay();
    }
  }, [autoOpen, pay]);

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="w-full md:w-auto py-3 px-8 rounded-lg bg-palette-primary text-palette-side shadow-lg disabled:opacity-60 disabled:cursor-wait"
      >
        {busy ? t.processingPayment : `${t.payNow} ${amountLabel}`}
      </button>
      <p className="text-xs text-palette-mute mt-2">{t.razorpaySecureNote}</p>
      {error ? <p className="text-rose-600 text-sm mt-2">{error}</p> : null}
    </div>
  );
};

export default RazorpayPay;
