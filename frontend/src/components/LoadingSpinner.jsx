export default function LoadingSpinner({ fullScreen = false, label = "Loading..." }) {
  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3 text-ink-400">
      <div className="h-8 w-8 rounded-full border-2 border-brand-200 border-t-brand-500 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullScreen) {
    return <div className="min-h-screen flex items-center justify-center bg-white dark:bg-ink-900">{spinner}</div>;
  }
  return <div className="py-12">{spinner}</div>;
}
