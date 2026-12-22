import type { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import Breadcrumb from "../../components/UI/Breadcrumb";
import OrderStatusBadge from "../../components/orders/OrderStatusBadge";
import { useLanguage } from "../../hooks/useLanguage";
import { IUserInfoRootState } from "../../lib/types/user";
import type { Order } from "../../lib/types/order";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import {
  CURRENCY_SYMBOL,
  inrCurrencyFormat,
} from "../../utilities/currencyFormat";

const MyOrders: NextPage = () => {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (mounted && !userInfo) router.replace("/login?redirect=/orders");
  }, [mounted, userInfo, router]);

  useEffect(() => {
    if (!userInfo?.token) return;
    authedApi(userInfo.token)
      .get("/api/orders")
      .then(({ data }) => setOrders(data))
      .catch((err) => setError(getError(err)));
  }, [userInfo?.token]);

  if (!mounted || !userInfo) return null;

  return (
    <div>
      <Breadcrumb />
      <div className="max-w-[900px] mx-auto px-2 md:px-6 mb-12">
        <h2 className="text-lg md:text-2xl font-bold mb-4">{t.orders}</h2>
        {error ? <p className="text-rose-600">{error}</p> : null}
        {orders && orders.length === 0 ? (
          <div className="text-center mt-12">
            <p className="text-palette-mute text-lg">{t.noOrders}</p>
            <Link href="/">
              <a className="inline-block mt-6 py-2 px-6 bg-palette-primary text-palette-side rounded-lg">
                {t.continueShopping}
              </a>
            </Link>
          </div>
        ) : null}
        <ul className="flex flex-col gap-3">
          {orders?.map((order) => (
            <li key={order._id}>
              <Link href={`/orders/${order._id}`}>
                <a className="flex flex-wrap items-center justify-between gap-3 bg-palette-card rounded-lg shadow-lg p-4 hover:shadow-xl">
                  <div>
                    <p className="font-mono font-bold">{order.ref}</p>
                    <p className="text-xs text-palette-mute mt-1">
                      {new Date(order.createdAt).toLocaleDateString(
                        locale === "fa" ? "fa-IR" : "en-IN"
                      )}{" "}
                      · {order.items.reduce((n, i) => n + i.quantity, 0)} ×
                    </p>
                  </div>
                  <p className="font-bold">
                    {CURRENCY_SYMBOL} {inrCurrencyFormat(order.amountTotal, locale)}
                  </p>
                  <OrderStatusBadge status={order.status} />
                </a>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default MyOrders;
