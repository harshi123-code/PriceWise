const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

export function formatINR(value) {
  return Number.isFinite(Number(value)) ? inrFormatter.format(Number(value)) : "—";
}

export function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN");
}

export function formatDate(value, options = { dateStyle: "medium" }) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value || "")
    : new Intl.DateTimeFormat("en-IN", options).format(date);
}
