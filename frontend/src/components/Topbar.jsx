import { Menu, LogOut } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 bg-white/80 dark:bg-ink-900/80 backdrop-blur border-b border-ink-100 dark:border-ink-700">
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        <button className="lg:hidden" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <div className="hidden lg:block" />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <div className="hidden sm:flex flex-col items-end leading-tight">
            <span className="text-sm font-medium">{user?.name}</span>
            <span className="text-xs text-ink-400 capitalize">{user?.role}</span>
          </div>
          <button
            onClick={logout}
            className="h-9 w-9 rounded-lg flex items-center justify-center bg-ink-100 dark:bg-ink-700 hover:opacity-80"
            aria-label="Log out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
