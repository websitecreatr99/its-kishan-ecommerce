import React from "react";
import { useLanguage } from "../../hooks/useLanguage";
import type { PaymentMethod } from "../../utilities/paymentLimits";

interface Props {
  methods: PaymentMethod[];
  value: PaymentMethod | null;
  onChange: (m: PaymentMethod) => void;
  // e.g. "USD 12.34", shown under PayPal
  paypalEstimate?: string | null;
  disabled?: boolean;
}

const ICONS: Record<PaymentMethod, string> = {
  razorpay: "💳",
  paypal: "🌍",
  upi: "📱",
  bank_transfer: "🏦",
};

const PaymentMethodPicker: React.FC<Props> = ({
  methods,
  value,
  onChange,
  paypalEstimate,
  disabled,
}) => {
  const { t } = useLanguage();
  const label: Record<PaymentMethod, [string, string]> = {
    razorpay: [t.methodRazorpay, t.methodRazorpayHint],
    paypal: [
      t.methodPaypal,
      paypalEstimate ? `${t.methodPaypalHint} (≈ ${paypalEstimate})` : t.methodPaypalHint,
    ],
    upi: [t.methodUpiQr, t.methodUpiQrHint],
    bank_transfer: [t.methodBank, t.methodBankHint],
  };
  return (
    <div role="radiogroup" aria-label={t.paymentMethod} className="flex flex-col gap-2">
      {methods.map((m) => (
        <label
          key={m}
          className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
            value === m
              ? "border-palette-primary bg-palette-fill"
              : "border-slate-300/60 hover:border-palette-primary/60"
          } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <input
            type="radio"
            name="paymentMethod"
            value={m}
            checked={value === m}
            disabled={disabled}
            onChange={() => onChange(m)}
            className="mt-1 accent-[var(--color-primary,#a71b4a)]"
          />
          <span className="flex-grow">
            <span className="flex items-center gap-2 font-medium">
              <span aria-hidden>{ICONS[m]}</span>
              {label[m][0]}
            </span>
            <span className="block text-xs text-palette-mute mt-0.5">{label[m][1]}</span>
          </span>
        </label>
      ))}
    </div>
  );
};

export default PaymentMethodPicker;
