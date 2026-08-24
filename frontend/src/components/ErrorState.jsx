import { AlertCircle, RotateCw } from "lucide-react";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-4">
      <AlertCircle className="text-red-500 mb-3" size={32} />
      <h3 className="font-medium text-ink-800 dark:text-ink-100">Couldn't load this</h3>
      <p className="text-sm text-ink-400 mt-1 max-w-sm">{message || "Please try again."}</p>
      {onRetry && (
        <button className="btn-secondary mt-4" onClick={onRetry}>
          <RotateCw size={16} /> Retry
        </button>
      )}
    </div>
  );
}
