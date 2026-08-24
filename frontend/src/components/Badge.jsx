const TONES = {
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  verified: "bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300",
  needs_correction: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
  unpaid: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  paid: "bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300",
  overdue: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
  high: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
  medium: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  low: "bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100",
};

export default function Badge({ children, tone = "low" }) {
  return <span className={`badge ${TONES[tone] || TONES.low}`}>{children}</span>;
}
