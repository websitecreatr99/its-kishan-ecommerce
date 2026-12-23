import type { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import QRCode from "qrcode";
import Breadcrumb from "../../components/UI/Breadcrumb";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge";
import PaymentMethodPicker from "../../components/payments/PaymentMethodPicker";
import RazorpayPay from "../../components/payments/RazorpayPay";
import PaypalPay from "../../components/payments/PaypalPay";
import { useLanguage } from "../../hooks/useLanguage";
import { IUserInfoRootState } from "../../lib/types/user";
import type {
  BankTransferDetails,
  Order,
  UpiPayment,
} from "../../lib/types/order";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import {
  isValidReference,
  normalizeReference,
  PaymentMethod,
} from "../../utilities/paymentLimits";

interface PaypalInfo {
  clientId: string;
  currency: string;
  estimate: string | null;
}
import {
  CURRENCY_SYMBOL,
  inrCurrencyFormat,
} from "../../utilities/currencyFormat";

const OrderPage: NextPage = () => {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const orderId = typeof router.query.id === "string" ? router.query.id : "";
  const [mounted, setMounted] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [upi, setUpi] = useState<UpiPayment | null>(null);
  const [bank, setBank] = useState<BankTransferDetails | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [loadError, setLoadError] = useState("");
  const [utr, setUtr] = useState("");
  const [utrError, setUtrError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState("");
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [paypal, setPaypal] = useState<PaypalInfo | null>(null);
  const [switching, setSwitching] = useState<PaymentMethod | null>(null);
  const [showMethods, setShowMethods] = useState(false);
  const [methodError, setMethodError] = useState("");

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !userInfo) {
      router.replace(`/login?redirect=${encodeURIComponent(router.asPath)}`);
    }
  }, [mounted, userInfo, router]);

  const loadOrder = useCallback(async () => {
    if (!userInfo?.token || !orderId) return;
    try {
      const { data } = await authedApi(userInfo.token).get(
        `/api/orders/${orderId}`
      );
      setOrder(data.order);
      setUpi(data.upi);
      setBank(data.bank);
      setMethods(data.methods || []);
      setPaypal(data.paypal);
      setLoadError("");
    } catch (err: any) {
      setLoadError(
        err?.response?.status === 404 ? t.orderNotFound : getError(err, t)
      );
    }
  }, [userInfo?.token, orderId, t]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  useEffect(() => {
    if (upi?.link) {
      QRCode.toDataURL(upi.link, { width: 280, margin: 1 })
        .then(setQrDataUrl)
        .catch(() => setQrDataUrl(""));
    } else {
      setQrDataUrl("");
    }
  }, [upi?.link]);

  const isBank = order?.paymentMethod === "bank_transfer"; // old orders: UPI
  const method = isBank ? "bank_transfer" : "upi";

  const onPaid = useCallback(() => {
    loadOrder();
  }, [loadOrder]);

  async function switchMethod(m: PaymentMethod) {
    if (!userInfo?.token || !order || m === order.paymentMethod) return;
    setSwitching(m); // select the new option right away
    setMethodError("");
    try {
      await authedApi(userInfo.token).post(`/api/orders/${order._id}/method`, { method: m });
      await loadOrder();
      setShowMethods(false);
    } catch (err) {
      setMethodError(getError(err, t));
    }
    setSwitching(null);
  }

  const methodName: Record<PaymentMethod, string> = {
    razorpay: t.methodRazorpay,
    paypal: t.methodPaypal,
    upi: t.methodUpi,
    bank_transfer: t.methodBank,
  };

  async function submitUtrHandler(e: React.FormEvent) {
    e.preventDefault();
    if (!userInfo?.token || !order) return;
    const cleaned = normalizeReference(utr);
    if (!isValidReference(method, cleaned)) {
      setUtrError(isBank ? t.bankRefLabel : t.utrLabel);
      return;
    }
    setIsSubmitting(true);
    setUtrError("");
    try {
      await authedApi(userInfo.token).post(`/api/orders/${order._id}/utr`, {
        utr: cleaned,
      });
      await loadOrder();
    } catch (err: any) {
      setUtrError(getError(err, t));
    }
    setIsSubmitting(false);
  }

  async function copyValue(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      // clipboard not available
    }
  }

  const money = (n: number) => `${CURRENCY_SYMBOL} ${inrCurrencyFormat(n, locale)}`;

  // label + value + copy button
  const copyRow = (key: string, label: string, value: string) => (
    <p className="flex items-center gap-2 flex-wrap">
      <span className="text-palette-mute">{label}: </span>
      <span className="font-mono font-bold">{value}</span>
      <button
        type="button"
        onClick={() => copyValue(key, value)}
        className="text-xs px-2 py-1 border rounded-md"
      >
        {copied === key ? t.copied : t.copy}
      </button>
    </p>
  );

  // the customer reports the UPI UTR / bank transfer reference after paying
  const referenceForm = (
    <form onSubmit={submitUtrHandler} className="mt-2">
      <label className="block text-sm">
        {isBank ? t.bankRefLabel : t.utrLabel}
        <input
          value={utr}
          onChange={(e) => setUtr(e.target.value)}
          inputMode={isBank ? "text" : "numeric"}
          autoCapitalize="characters"
          maxLength={isBank ? 26 : 14}
          placeholder={isBank ? "HDFCN52024123456" : "123456789012"}
          required
          className="w-full mt-1 px-3 py-2 rounded-lg border-2 bg-palette-fill font-mono uppercase focus:outline-none focus:border-palette-primary"
        />
      </label>
      <p className="text-xs text-palette-mute mt-1">
        {isBank ? t.bankRefHelp : t.utrHelp}
      </p>
      {utrError ? <p className="text-rose-600 text-sm mt-2">{utrError}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-3 py-2 px-6 rounded-lg bg-palette-primary text-palette-side shadow-lg disabled:opacity-60"
      >
        {isSubmitting ? t.submitting : t.submitUtr}
      </button>
    </form>
  );

  if (!mounted || !userInfo) return null;

  return (
    <div>
      <Breadcrumb lastLabel={order?.ref} />
      <div className="max-w-[900px] mx-auto px-2 md:px-6 mb-12">
        {loadError ? (
          <p className="text-center text-palette-mute text-lg mt-12">
            {loadError}
          </p>
        ) : !order ? null : (
          <>
            {router.query.placed && order.status === "awaiting_payment" ? (
              <p className="mb-4 p-3 rounded-lg bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100">
                {t.orderPlacedMsg}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-lg md:text-2xl font-bold">
                {t.orderReference}: <span className="font-mono">{order.ref}</span>
              </h2>
              <OrderStatusBadge status={order.status} />
            </div>

            {order.adminNote ? (
              <p className="mb-4 p-3 rounded-lg bg-palette-card border-2">
                <span className="font-bold">{t.noteFromShop}: </span>
                {order.adminNote}
              </p>
            ) : null}

            {/* ---- payment: Razorpay (India: UPI, cards, netbanking, wallets) ---- */}
            {order.status === "awaiting_payment" && order.paymentMethod === "razorpay" ? (
              <section className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6 mb-6">
                <h3 className="text-md md:text-xl mb-2">{t.methodRazorpay}</h3>
                <p className="text-sm text-palette-mute mb-4">{t.methodRazorpayHint}</p>
                <RazorpayPay
                  key={order.gatewayOrderId || "new"}
                  orderId={order._id}
                  token={userInfo.token!}
                  amountLabel={money(order.amountTotal)}
                  autoOpen={!!router.query.placed}
                  onPaid={onPaid}
                />
              </section>
            ) : null}

            {/* ---- payment: PayPal (international) ---- */}
            {order.status === "awaiting_payment" && order.paymentMethod === "paypal" && paypal ? (
              <section className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6 mb-6">
                <h3 className="text-md md:text-xl mb-2">{t.methodPaypal}</h3>
                <p className="text-sm text-palette-mute mb-4">
                  {t.paypalChargeNote} <span className="font-bold">{paypal.currency} {paypal.estimate}</span>{" "}
                  ({money(order.amountTotal)})
                </p>
                <PaypalPay
                  orderId={order._id}
                  token={userInfo.token!}
                  clientId={paypal.clientId}
                  currency={paypal.currency}
                  onPaid={onPaid}
                />
              </section>
            ) : null}

            {/* ---- payment: UPI (up to ₹1 lakh) ---- */}
            {order.status === "awaiting_payment" && upi ? (
              <section className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6 mb-6">
                <h3 className="text-md md:text-xl mb-4">{t.payWithUpi}</h3>
                <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
                  <div className="text-center">
                    {qrDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrDataUrl}
                        width={240}
                        height={240}
                        alt="UPI QR code"
                        className="bg-white p-2 rounded-lg mx-auto"
                      />
                    ) : null}
                    <p className="text-xs text-palette-mute mt-2">
                      {t.scanToPay}
                    </p>
                    <a
                      href={upi.link}
                      className="inline-block md:hidden mt-3 py-2 px-6 bg-palette-primary text-palette-side rounded-lg"
                    >
                      {t.openUpiApp}
                    </a>
                  </div>
                  <div className="flex-grow w-full flex flex-col gap-3 text-sm md:text-base">
                    <p>
                      <span className="text-palette-mute">{t.amountToPay}: </span>
                      <span className="font-bold text-lg">{money(order.amountTotal)}</span>
                    </p>
                    {copyRow("vpa", t.upiId, upi.vpa)}
                    <p className="text-xs text-palette-mute">{t.payExactAmount}</p>
                    {referenceForm}
                  </div>
                </div>
              </section>
            ) : null}

            {/* ---- payment: bank transfer (above ₹1 lakh) ---- */}
            {order.status === "awaiting_payment" && bank ? (
              <section className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6 mb-6">
                <h3 className="text-md md:text-xl mb-4">{t.payByBankTransfer}</h3>
                <div className="flex flex-col gap-3 text-sm md:text-base">
                  <p>
                    <span className="text-palette-mute">{t.amountToPay}: </span>
                    <span className="font-bold text-lg">{money(order.amountTotal)}</span>
                  </p>
                  <div className="flex flex-col gap-2 p-3 rounded-lg border-2">
                    {copyRow("name", t.accountName, bank.accountName)}
                    {copyRow("number", t.accountNumber, bank.accountNumber)}
                    {copyRow("ifsc", t.ifsc, bank.ifsc)}
                    {bank.bankName ? (
                      <p>
                        <span className="text-palette-mute">{t.bankName}: </span>
                        {bank.bankName}
                      </p>
                    ) : null}
                    {copyRow("remarks", t.remarks, bank.remarks)}
                  </div>
                  <p className="text-xs text-palette-mute">{t.bankRemarksNote}</p>
                  {referenceForm}
                </div>
              </section>
            ) : null}

            {order.status === "awaiting_payment" && methods.length > 1 ? (
              <section className="mb-6">
                {showMethods ? (
                  <div className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6">
                    <h3 className="text-md md:text-lg mb-3">{t.payAnotherWay}</h3>
                    <PaymentMethodPicker
                      methods={methods}
                      value={switching ?? order.paymentMethod}
                      onChange={switchMethod}
                      paypalEstimate={paypal?.estimate ? `${paypal.currency} ${paypal.estimate}` : null}
                      disabled={!!switching}
                    />
                    {methodError ? <p className="text-rose-600 text-sm mt-2">{methodError}</p> : null}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowMethods(true)}
                    className="text-sm underline text-palette-mute"
                  >
                    {t.payAnotherWay}
                  </button>
                )}
              </section>
            ) : null}

            {order.status === "payment_submitted" ? (
              <section className="p-4 rounded-lg bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-100 mb-6 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p>{t.paymentSubmittedMsg}</p>
                  <p className="text-sm mt-1">
                    {t.utr}: <span className="font-mono">{order.utr}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadOrder}
                  className="text-sm px-3 py-1 border rounded-md"
                >
                  {t.refresh}
                </button>
              </section>
            ) : null}

            {order.status === "paid" ? (
              <div className="p-4 rounded-lg bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100 mb-6">
                <p>✓ {t.paidMsg}</p>
                {order.gatewayPaymentId ? (
                  <p className="text-sm mt-1">
                    {t.paymentId}: <span className="font-mono">{order.gatewayPaymentId}</span>
                    {order.chargedAmount ? ` · ${order.chargedAmount.currency} ${order.chargedAmount.value}` : ""}
                  </p>
                ) : null}
              </div>
            ) : null}

            {order.status === "cancelled" ? (
              <p className="p-4 rounded-lg bg-rose-100 text-rose-900 dark:bg-rose-900/40 dark:text-rose-100 mb-6">
                {t.cancelledMsg}
              </p>
            ) : null}

            {/* ---- order details ---- */}
            <section className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6">
              <ul className="divide-y">
                {order.items.map((item) => (
                  <li key={item.slug} className="py-2 flex justify-between gap-4 text-sm md:text-base">
                    <span>
                      {item.name}{" "}
                      <span className="text-palette-mute">× {item.quantity}</span>
                    </span>
                    <span className="whitespace-nowrap">
                      {money(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between font-bold border-t-2 pt-3 mt-2">
                <span>{t.total}</span>
                <span>{money(order.amountTotal)}</span>
              </p>
              <div className="mt-4 text-sm text-palette-mute">
                <p className="font-bold text-palette-base">{t.shipTo}</p>
                <p>{order.shipping.fullName}, {order.shipping.phone}</p>
                <p>{order.shipping.address}</p>
                <p>
                  {order.shipping.city}, {order.shipping.state} - {order.shipping.pincode}
                </p>
                <p className="mt-2">
                  {t.paymentMethod}:{" "}
                  {methodName[order.paymentMethod] || t.methodUpi}
                </p>
                <p>
                  {t.placedOn}: {new Date(order.createdAt).toLocaleString(locale === "hi" ? "hi-IN" : "en-IN")}
                </p>
              </div>
            </section>

            <div className="flex flex-wrap gap-4 justify-center mt-8">
              <Link href="/orders" className="py-2 px-6 border-2 rounded-lg">{t.orders}</Link>
              <Link href="/" className="py-2 px-6 bg-palette-primary text-palette-side rounded-lg">
                  {t.continueShopping}
                </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default OrderPage;
