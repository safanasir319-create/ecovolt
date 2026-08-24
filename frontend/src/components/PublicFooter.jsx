import { Zap } from "lucide-react";

export default function PublicFooter() {
  return (
    <footer className="border-t border-ink-100 dark:border-ink-700 py-10 mt-10">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-semibold text-ink-800 dark:text-white">
          <Zap className="text-brand-500" size={18} /> EcoVolt
        </div>
        <p className="text-sm text-ink-400 text-center">
          Estimates and calculators shown are informational assumptions, not guaranteed measurements.
        </p>
        <p className="text-xs text-ink-400">© {new Date().getFullYear()} EcoVolt. All rights reserved.</p>
      </div>
    </footer>
  );
}
