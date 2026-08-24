import { useState } from "react";
import { Link } from "react-router-dom";
import { Zap, Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { href: "#features", label: "Features" },
  { href: "#ai-advisor", label: "AI Advisor" },
  { href: "#solar", label: "Solar" },
  { href: "#pakistan", label: "Pakistan" },
];

export default function PublicNavbar() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-ink-900/80 backdrop-blur border-b border-ink-100 dark:border-ink-700">
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-ink-800 dark:text-white">
          <Zap className="text-brand-500" /> EcoVolt
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-ink-700 dark:text-ink-100 hover:text-brand-600">
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard" className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-secondary">Log in</Link>
              <Link to="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <div className="flex items-center gap-3 pt-2">
            <ThemeToggle />
            {user ? (
              <Link to="/dashboard" className="btn-primary flex-1 text-center">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary flex-1 text-center">Log in</Link>
                <Link to="/register" className="btn-primary flex-1 text-center">Get started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
