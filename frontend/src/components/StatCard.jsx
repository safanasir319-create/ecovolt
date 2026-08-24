export default function StatCard({ label, value, sub, icon: Icon, tone = "brand" }) {
  const toneMap = {
    brand: "bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300",
    warn: "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-300",
    danger: "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300",
  };
  return (
    <div className="card flex items-start justify-between">
      <div>
        <p className="text-sm text-ink-400">{label}</p>
        <p className="text-2xl font-semibold mt-1">{value}</p>
        {sub && <p className="text-xs text-ink-400 mt-1">{sub}</p>}
      </div>
      {Icon && (
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${toneMap[tone]}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
