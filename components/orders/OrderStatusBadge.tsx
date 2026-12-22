import React from "react";
import { useLanguage } from "../../hooks/useLanguage";
import type { OrderStatus } from "../../lib/types/order";

const styles: Record<OrderStatus, string> = {
  awaiting_payment:
    "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100",
  payment_submitted:
    "bg-sky-100 text-sky-900 dark:bg-sky-900/40 dark:text-sky-100",
  paid: "bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100",
  cancelled: "bg-rose-100 text-rose-900 dark:bg-rose-900/40 dark:text-rose-100",
};

const labelKeys: Record<OrderStatus, string> = {
  awaiting_payment: "statusAwaitingPayment",
  payment_submitted: "statusPaymentSubmitted",
  paid: "statusPaid",
  cancelled: "statusCancelled",
};

const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const { t } = useLanguage();
  return (
    <span
      className={`inline-block px-2 py-1 rounded-md text-xs font-bold whitespace-nowrap ${styles[status]}`}
    >
      {t[labelKeys[status]]}
    </span>
  );
};

export default OrderStatusBadge;
