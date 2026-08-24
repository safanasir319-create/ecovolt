import { Outlet, Link } from "react-router-dom";
import { Zap } from "lucide-react";

export default function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white dark:bg-ink-900">
      <div className="hidden lg:flex flex-col justify-between bg-ink-800 text-white p-10">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <Zap className="text-brand-400" /> EcoVolt
        </Link>
        <div>
          <h2 className="text-3xl font-semibold leading-snug">
            Understand your electricity.
            <br /> Predict your bills.
            <br /> Save smarter.
          </h2>
          <p className="text-ink-100/70 mt-3 max-w-sm">
            Built for Pakistani households — track consumption, digitize bills, and get
            AI-grounded recommendations tailored to your usage.
          </p>
        </div>
        <p className="text-xs text-ink-100/50">© {new Date().getFullYear()} EcoVolt</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
