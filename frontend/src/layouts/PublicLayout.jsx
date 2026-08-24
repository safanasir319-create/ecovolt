import { Outlet } from "react-router-dom";
import PublicNavbar from "../components/PublicNavbar.jsx";
import PublicFooter from "../components/PublicFooter.jsx";

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-ink-900">
      <PublicNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
