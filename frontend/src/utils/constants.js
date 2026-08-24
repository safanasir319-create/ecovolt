export const PROVIDERS = [
  "K-Electric", "LESCO", "IESCO", "MEPCO", "PESCO", "FESCO", "GEPCO", "HESCO", "SEPCO", "QESCO",
];

export const formatPKR = (amount) =>
  new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 }).format(
    Number(amount) || 0
  );

export const formatMonth = (yyyyMM) => {
  if (!yyyyMM) return "";
  const [y, m] = yyyyMM.split("-");
  const d = new Date(Number(y), Number(m) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};
