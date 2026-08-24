import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-4">
      <div>
        <p className="text-6xl font-bold text-brand-500">404</p>
        <h1 className="text-xl font-semibold mt-2">Page not found</h1>
        <p className="text-ink-400 mt-1">The page you're looking for doesn't exist.</p>
        <Link to="/" className="btn-primary inline-flex mt-5">Back to home</Link>
      </div>
    </div>
  );
}
