// Discounted price, rounded to whole rupees.
export const calculateDiscountPercentage = (
  price: number,
  discountPercentage: number
) => {
  return Math.round(price - price * (discountPercentage * 0.01));
};
