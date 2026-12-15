const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export const formatCurrency = (amount = 0) => {
  const numericAmount = Number(amount ?? 0);

  if (!Number.isFinite(numericAmount)) {
    return currencyFormatter.format(0);
  }

  return currencyFormatter.format(numericAmount);
};