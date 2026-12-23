import type { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Breadcrumb from "../../components/UI/Breadcrumb";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge";
import { useLanguage } from "../../hooks/useLanguage";
import { IUserInfoRootState } from "../../lib/types/user";
import type { Order, OrderStatus } from "../../lib/types/order";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import { isGatewayMethod } from "../../utilities/paymentLimits";
import {
  CURRENCY_SYMBOL,
  inrCurrencyFormat,
} from "../../utilities/currencyFormat";

type Filter = OrderStatus | "all";
const FILTERS: { value: Filter; labelKey: string }[] = [
  { value: "payment_submitted", labelKey: "statusPaymentSubmitted" },
  { value: "awaiting_payment", labelKey: "statusAwaitingPayment" },
  { value: "paid", labelKey: "statusPaid" },
  { value: "cancelled", labelKey: "statusCancelled" },
  { value: "all", labelKey: "all" },
];

type Action = "mark_paid" | "reject_payment" | "cancel";

const AdminOrders: NextPage = () => {
  const { t, locale } = useLanguage();
  const methodName: Record<string, string> = {
    razorpay: t.methodRazorpay,
    paypal: t.methodPaypal,
    upi: t.methodUpi,
    bank_transfer: t.methodBank,
  };
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<Filter>("payment_submitted");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !userInfo) router.replace("/login?redirect=/admin/orders");
  }, [mounted, userInfo, router]);

  const load = useCallback(async () => {
    if (!userInfo?.token || !userInfo.isAdmin) return;
    try {
      const { data } = await authedApi(userInfo.token).get("/api/orders?all=1");
      setOrders(data);
      setError("");
    } catch (err) {
      setError(getError(err, t));
    }
  }, [userInfo?.token, userInfo?.isAdmin, t]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(order: Order, action: Action) {
    if (!userInfo?.token) return;
    let note: string | null = "";
    if (action === "reject_payment" || action === "cancel") {
      note = window.prompt(`${t.noteFromShop} (${order.ref})`, "");
      if (note === null) return; // prompt dismissed
    } else if (!window.confirm(`${t.confirmAction} ${t.markPaid}: ${order.ref}`)) {
      return;
    }
    setBusyId(order._id);
    try {
      await authedApi(userInfo.token).post(`/api/orders/${order._id}/status`, {
        action,
        note,
      });
      await load();
    } catch (err) {
      setError(getError(err, t));
    }
    setBusyId("");
  }

  if (!mounted || !userInfo) return null;
  if (!userInfo.isAdmin) {
    return (
      <p className="text-center text-palette-mute text-lg mt-12">Admins only</p>
    );
  }

  const visible = orders.filter((o) => filter === "all" || o.status === filter);
  const count = (f: Filter) =>
    f === "all" ? orders.length : orders.filter((o) => o.status === f).length;
  const money = (n: number) => `${CURRENCY_SYMBOL} ${inrCurrencyFormat(n, locale)}`;

  return (
    <div>
      <Breadcrumb lastLabel={t.adminOrders} />
      <div className="max-w-[1200px] mx-auto px-2 md:px-6 mb-12">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg md:text-2xl font-bold">{t.adminOrders}</h2>
          <button
            type="button"
            onClick={load}
            className="text-sm px-3 py-1 border rounded-md"
          >
            {t.refresh}
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`text-sm px-3 py-1 rounded-full border-2 ${
                filter === f.value
                  ? "bg-palette-primary text-palette-side border-transparent"
                  : ""
              }`}
            >
              {t[f.labelKey]} ({count(f.value)})
            </button>
          ))}
        </div>

        {error ? <p className="text-rose-600 mb-3">{error}</p> : null}

        <div className="overflow-x-auto bg-palette-card rounded-lg shadow-lg">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start border-b-2">
                <th className="p-3 text-start">{t.orderReference}</th>
                <th className="p-3 text-start">{t.customer}</th>
                <th className="p-3 text-start">{t.total}</th>
                <th className="p-3 text-start">{t.utr}</th>
                <th className="p-3 text-start">{t.status}</th>
                <th className="p-3 text-start"></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {visible.map((order) => (
                <tr key={order._id} className="align-top">
                  <td className="p-3">
                    <Link
                      href={`/orders/${order._id}`}
                      className="font-mono font-bold underline"
                    >
                      {order.ref}
                    </Link>
                    <p className="text-xs text-palette-mute mt-1">
                      {new Date(order.createdAt).toLocaleString("en-IN")}
                    </p>
                  </td>
                  <td className="p-3">
                    <p>{order.shipping.fullName}</p>
                    <p className="text-xs text-palette-mute">
                      {order.email} · {order.shipping.phone}
                    </p>
                    <p className="text-xs text-palette-mute">
                      {order.shipping.city} {order.shipping.pincode}
                    </p>
                  </td>
                  <td className="p-3 font-bold whitespace-nowrap">
                    {money(order.amountTotal)}
                  </td>
                  <td className="p-3">
                    <p className="text-xs text-palette-mute">
                      {methodName[order.paymentMethod] || t.methodUpi}
                    </p>
                    <p className="font-mono break-all">
                      {order.utr || order.gatewayPaymentId || "—"}
                    </p>
                    {order.chargedAmount && order.chargedAmount.currency !== "INR" ? (
                      <p className="text-xs text-palette-mute">
                        {order.chargedAmount.currency} {order.chargedAmount.value}
                      </p>
                    ) : null}
                  </td>
                  <td className="p-3">
                    <OrderStatusBadge status={order.status} />
                  </td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      {order.status === "payment_submitted" ||
                      (order.status === "awaiting_payment" &&
                        !isGatewayMethod(order.paymentMethod)) ? (
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() => act(order, "mark_paid")}
                          className="px-2 py-1 rounded-md bg-green-600 text-white disabled:opacity-50"
                        >
                          {t.markPaid}
                        </button>
                      ) : null}
                      {order.status === "payment_submitted" ? (
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() => act(order, "reject_payment")}
                          className="px-2 py-1 rounded-md border-2 border-amber-500 disabled:opacity-50"
                        >
                          {t.rejectPayment}
                        </button>
                      ) : null}
                      {order.status !== "paid" && order.status !== "cancelled" ? (
                        <button
                          type="button"
                          disabled={busyId === order._id}
                          onClick={() => act(order, "cancel")}
                          className="px-2 py-1 rounded-md border-2 border-rose-500 disabled:opacity-50"
                        >
                          {t.cancelOrder}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-palette-mute">
                    —
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminOrders;
