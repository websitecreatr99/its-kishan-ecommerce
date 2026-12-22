// All prices are Indian Rupees (whole rupees).
export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";

// en: "1,23,456"  fa: Persian digits
export const inrCurrencyFormat = (
  price: number | undefined,
  locale: string = "en"
) => {
  if (price === undefined || price === null || isNaN(price)) return null;
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-IN", {
    maximumFractionDigits: 2,
  }).format(price);
};
