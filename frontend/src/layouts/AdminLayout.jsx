import { NavLink, Outlet } from "react-router-dom";
import { Users } from "lucide-react";

const tabs = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/audit-logs", label: "Audit Logs" },
];

export default function AdminLayout() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <Users className="text-brand-500" /> Admin Console
        </h1>
        <p className="text-sm text-ink-400">Full system control — user management, analytics, and audit history.</p>
      </div>
      <div className="flex gap-2 border-b border-ink-100 dark:border-ink-700 overflow-x-auto">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors ${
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
