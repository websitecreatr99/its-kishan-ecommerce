import type { NextPage } from "next";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Breadcrumb from "../../components/UI/Breadcrumb";
import ProductPrice from "../../components/UI/ProductPrice";
import { useLanguage } from "../../hooks/useLanguage";
import { urlFor } from "../../lib/imageUrl";
import { ICartRootState } from "../../lib/types/cart";
import { IUserInfoRootState } from "../../lib/types/user";
import type { ShippingAddress } from "../../lib/types/order";
import { cartActions } from "../../store/cart-slice";
import { inrCurrencyFormat } from "../../utilities/currencyFormat";
import { authedApi } from "../../utilities/authedApi";
import { getError } from "../../utilities/error";
import {
  methodsFor,
  PaymentMethod,
  PaymentOptions,
  paypalEstimate,
} from "../../utilities/paymentLimits";
import PaymentMethodPicker from "../../components/payments/PaymentMethodPicker";

const SHIPPING_STORAGE_KEY = "shippingAddress";

const emptyShipping: ShippingAddress = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
};

const inputClass =
  "w-full mt-1 px-3 py-2 rounded-lg border-2 bg-palette-fill focus:outline-none focus:border-palette-primary";

const Checkout: NextPage = () => {
  const { t, locale } = useLanguage();
  const router = useRouter();
  const dispatch = useDispatch();
  const [mounted, setMounted] = useState(false);
  const [isPlacing, setIsPlacing] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [shipping, setShipping] = useState<ShippingAddress>(emptyShipping);
  const [paymentOpts, setPaymentOpts] = useState<PaymentOptions | null>(null);
  const [chosenMethod, setChosenMethod] = useState<PaymentMethod | null>(null);

  const cart = useSelector((state: ICartRootState) => state.cart);
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  // userInfo (cookie), cart and saved address (localStorage) are client-only.
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(SHIPPING_STORAGE_KEY);
      if (saved) setShipping({ ...emptyShipping, ...JSON.parse(saved) });
    } catch {
      // ignore unreadable saved address
    }
  }, []);

  useEffect(() => {
    if (mounted && !userInfo) {
      router.replace("/login?redirect=/checkout");
    }
  }, [mounted, userInfo, router]);

  useEffect(() => {
    if (userInfo?.name) {
      setShipping((s) => (s.fullName ? s : { ...s, fullName: userInfo.name! }));
    }
  }, [userInfo]);

  useEffect(() => {
    axios
      .get<PaymentOptions>("/api/payments/options")
      .then(({ data }) => setPaymentOpts(data))
      .catch(() => setPaymentOpts(null));
  }, []);

  // Same rules as the server (UPI QR up to ₹1 lakh, bank transfer above).
  const methods = paymentOpts ? methodsFor(paymentOpts, cart.totalAmount) : [];
  const method: PaymentMethod | null =
    chosenMethod && methods.includes(chosenMethod) ? chosenMethod : methods[0] ?? null;
  const usdEstimate = paymentOpts ? paypalEstimate(paymentOpts, cart.totalAmount) : null;
  const placeLabel: Record<PaymentMethod, string> = {
    razorpay: t.placeOrderPay,
    paypal: t.placeOrderPaypal,
    upi: t.placeOrder,
    bank_transfer: t.placeOrderBank,
  };
  const methodNote: Record<PaymentMethod, string> = {
    razorpay: t.razorpayCheckoutNote,
    paypal: t.paypalCheckoutNote,
    upi: t.upiCheckoutNote,
    bank_transfer: t.bankCheckoutNote,
  };

  const formatNumber = (n: number) => inrCurrencyFormat(n, locale);

  function onFieldChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setShipping((s) => ({ ...s, [e.target.name]: e.target.value }));
  }

  async function placeOrderHandler(e: React.FormEvent) {
    e.preventDefault();
    if (!userInfo?.token) return;
    setIsPlacing(true);
    setErrorMessage("");
    try {
      const { data } = await authedApi(userInfo.token).post("/api/orders", {
        items: cart.items.map((item) => ({
          slug: item.slug.current,
          quantity: item.quantity,
        })),
        shipping,
        paymentMethod: method ?? undefined,
      });
      localStorage.setItem(SHIPPING_STORAGE_KEY, JSON.stringify(shipping));
      dispatch(cartActions.clearCart());
      router.push(`/orders/${data._id}?placed=1`);
    } catch (err: any) {
      setErrorMessage(
        err?.response?.status === 401 ? t.sessionExpired : getError(err, t)
      );
      setIsPlacing(false);
    }
  }

  if (!mounted || !userInfo) {
    return null;
  }

  const field = (
    name: keyof ShippingAddress,
    props: React.InputHTMLAttributes<HTMLInputElement> = {}
  ) => (
    <label className="block text-sm">
      {t[name]}
      <input
        name={name}
        value={shipping[name]}
        onChange={onFieldChange}
        required
        className={inputClass}
        {...props}
      />
    </label>
  );

  return (
    <div>
      <Breadcrumb />
      <div className="max-w-[1100px] mx-auto px-2 md:px-6 mb-12">
        <h2 className="text-lg md:text-2xl font-bold mb-4">
          {t.reviewYourOrder}
        </h2>

        {cart.items.length === 0 ? (
          <div className="text-center mt-12">
            <p className="text-palette-mute text-lg">{t.cartIsEmpty}</p>
            <Link href="/" className="inline-block mt-6 py-2 px-6 bg-palette-primary text-palette-side rounded-lg">
                {t.continueShopping}
              </Link>
          </div>
        ) : (
          <form
            onSubmit={placeOrderHandler}
            className="flex flex-col md:flex-row items-start gap-6"
          >
            <div className="flex-grow w-full flex flex-col gap-6">
              <ul className="bg-palette-card rounded-lg shadow-lg divide-y">
                {cart.items.map((item) => (
                  <li
                    key={item.slug.current}
                    className="flex items-center gap-4 p-3 md:p-4"
                  >
                    <div className="min-w-[72px]">
                      {item.image?.[0] ? (
                        <Image
                          src={urlFor(item.image[0]).width(160).url()}
                          width={72}
                          height={72}
                          alt={item.name}
                          className="object-contain"
                        />
                      ) : null}
                    </div>
                    <div className="flex-grow">
                      <p className="text-sm md:text-base">{item.name}</p>
                      <p className="text-xs md:text-sm text-palette-mute mt-1">
                        {t.quantity}: {formatNumber(item.quantity)}
                      </p>
                    </div>
                    <ProductPrice price={item.totalPrice} />
                  </li>
                ))}
              </ul>

              <fieldset className="bg-palette-card rounded-lg shadow-lg p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <legend className="text-md md:text-xl px-1">
                  {t.shippingAddress}
                </legend>
                {field("fullName", { autoComplete: "name", maxLength: 80 })}
                {field("phone", {
                  type: "tel",
                  autoComplete: "tel",
                  inputMode: "numeric",
                  pattern: "(\\+91|0)?[6-9][0-9]{9}",
                  placeholder: "9876543210",
                })}
                <label className="block text-sm sm:col-span-2">
                  {t.address}
                  <textarea
                    name="address"
                    value={shipping.address}
                    onChange={onFieldChange}
                    required
                    minLength={5}
                    maxLength={300}
                    rows={2}
                    autoComplete="street-address"
                    className={inputClass}
                  />
                </label>
                {field("city", { autoComplete: "address-level2", maxLength: 60 })}
                {field("state", { autoComplete: "address-level1", maxLength: 60 })}
                {field("pincode", {
                  inputMode: "numeric",
                  autoComplete: "postal-code",
                  pattern: "[1-9][0-9]{5}",
                  placeholder: "560001",
                })}
              </fieldset>
            </div>

            <div className="w-full md:w-auto md:min-w-[320px] md:max-w-[360px] bg-palette-card border-2 rounded-lg shadow-lg p-4 md:p-6 md:sticky md:top-40">
              <h3 className="text-md md:text-xl">{t.orderSummary}</h3>
              <div className="flex items-center justify-between my-3">
                <p className="text-palette-mute">{t.totalQuantity}</p>
                <p className="font-bold">{formatNumber(cart.totalQuantity)}</p>
              </div>
              <div className="flex flex-wrap items-baseline justify-between my-3">
                <p className="text-palette-mute">{t.payableAmount}</p>
                <ProductPrice price={cart.totalAmount} />
              </div>

              <h4 className="text-sm font-medium mt-4 mb-2">{t.paymentMethod}</h4>
              {methods.length ? (
                <PaymentMethodPicker
                  methods={methods}
                  value={method}
                  onChange={setChosenMethod}
                  paypalEstimate={
                    usdEstimate && paymentOpts?.paypal
                      ? `${paymentOpts.paypal.currency} ${usdEstimate}`
                      : null
                  }
                  disabled={isPlacing}
                />
              ) : (
                <p className="text-sm text-palette-mute">
                  {paymentOpts ? t.noPaymentMethods : t.loadingPayment}
                </p>
              )}

              {errorMessage ? (
                <p className="text-rose-600 text-sm my-2">{errorMessage}</p>
              ) : null}

              <button
                type="submit"
                disabled={isPlacing || !method}
                className="w-full mt-4 py-3 rounded-lg bg-palette-primary text-palette-side shadow-lg disabled:opacity-60 disabled:cursor-wait"
              >
                {isPlacing ? t.placingOrder : method ? placeLabel[method] : t.placeOrder}
              </button>
              {method ? (
                <p className="text-xs text-palette-mute mt-3">{methodNote[method]}</p>
              ) : null}
              <Link href="/cart" className="block text-center text-sm mt-4 underline">
                  {t.backToCart}
                </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Checkout;
