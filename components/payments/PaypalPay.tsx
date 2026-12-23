import React, { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import { loadScript } from "../../utilities/loadScript";

declare global {
  interface Window {
    paypal?: any;
  }
}

interface Props {
  orderId: string;
  token: string;
  clientId: string;
  currency: string;
  onPaid: () => void;
}

// PayPal Smart Buttons (PayPal balance and international cards). Our server
// creates and captures the PayPal order, so the amount can't be changed here.
const PaypalPay: React.FC<Props> = ({ orderId, token, clientId, currency, onPaid }) => {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let buttons: any;
    let cancelled = false;
    const api = authedApi(token);
    const src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
      clientId
    )}&currency=${encodeURIComponent(currency)}&intent=capture`;
    loadScript(src)
      .then(() => {
        if (cancelled || !container.current || !window.paypal) return;
        buttons = window.paypal.Buttons({
          style: { layout: "vertical", shape: "rect", label: "pay" },
          createOrder: async () => {
            setError("");
            const { data } = await api.post(`/api/orders/${orderId}/paypal`);
            return data.id;
          },
          onApprove: async (_data: any, actions: any) => {
            try {
              await api.post(`/api/orders/${orderId}/paypal/capture`);
              onPaid();
            } catch (err: any) {
              // Card declined after approval: let the buyer pick another one.
              if (err?.response?.status === 402) return actions.restart();
              setError(getError(err, t));
            }
          },
          onError: (err: any) => setError(getError(err, t) || t.paymentFailed),
        });
        return buttons.render(container.current);
      })
      .catch(() => !cancelled && setError(t.paymentLoadFailed))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
      buttons?.close?.();
    };
  }, [orderId, token, clientId, currency, onPaid, t]);

  return (
    <div className="max-w-[420px]">
      {loading ? <p className="text-sm text-palette-mute">{t.loadingPayment}</p> : null}
      <div ref={container} />
      {error ? <p className="text-rose-600 text-sm mt-2">{error}</p> : null}
    </div>
  );
};

export default PaypalPay;
