export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-4">
      {Icon && <Icon className="text-ink-400 mb-3" size={32} />}
      <h3 className="font-medium text-ink-800 dark:text-ink-100">{title}</h3>
      {description && <p className="text-sm text-ink-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
