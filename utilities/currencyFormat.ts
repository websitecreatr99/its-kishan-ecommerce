// All prices are Indian Rupees (whole rupees).
export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";

// Indian digit grouping ("1,23,456") in both English and Hindi.
export const inrCurrencyFormat = (
  price: number | undefined,
  locale: string = "en"
) => {
  if (price === undefined || price === null || isNaN(price)) return null;
  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(price);
};
