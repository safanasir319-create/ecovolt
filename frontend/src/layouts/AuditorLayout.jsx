import { NavLink, Outlet } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

const tabs = [
  { to: "/auditor", label: "Overview", end: true },
  { to: "/auditor/verifications", label: "Verification Queue" },
];

export default function AuditorLayout() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <ShieldCheck className="text-brand-500" /> Auditor Workspace
        </h1>
        <p className="text-sm text-ink-400">Review submitted bills and energy records for accuracy.</p>
      </div>
      <div className="flex gap-2 border-b border-ink-100 dark:border-ink-700">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium border-b-2 -mb-px transition-colors ${
                isActive
                  ? "border-brand-500 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-ink-400 hover:text-ink-800 dark:hover:text-ink-100"
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </div>
      <Outlet />
    </div>
  );
}
