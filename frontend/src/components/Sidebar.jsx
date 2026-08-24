import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Zap, Receipt, Plug, TrendingUp, Sun, CloudLightning,
  Sparkles, User, ShieldCheck, Users, X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const userLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/energy", label: "Energy Records", icon: Zap },
  { to: "/bills", label: "Bills", icon: Receipt },
  { to: "/appliances", label: "Appliances", icon: Plug },
  { to: "/predictions", label: "Bill Predictor", icon: TrendingUp },
  { to: "/solar", label: "Solar Checker", icon: Sun },
  { to: "/load-shedding", label: "Load Shedding", icon: CloudLightning },
  { to: "/ai-advisor", label: "AI Advisor", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: User },
];

const auditorLinks = [{ to: "/auditor", label: "Auditor Home", icon: ShieldCheck }];
const adminLinks = [{ to: "/admin", label: "Admin Home", icon: Users }];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  let links = userLinks;
  if (user?.role === "auditor") links = [...userLinks, ...auditorLinks];
  if (user?.role === "admin") links = [...userLinks, ...adminLinks];

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 shrink-0 bg-white dark:bg-ink-800 border-r border-ink-100 dark:border-ink-700 z-40 transform transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <span className="font-bold text-lg text-brand-600 dark:text-brand-400">EcoVolt</span>
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav className="px-3 space-y-1 overflow-y-auto h-[calc(100vh-80px)] pb-6">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/dashboard" || to === "/auditor" || to === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 font-medium"
                    : "text-ink-700 dark:text-ink-100 hover:bg-ink-50 dark:hover:bg-ink-700/50"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
