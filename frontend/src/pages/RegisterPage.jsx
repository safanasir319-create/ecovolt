import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { PROVIDERS } from "../utils/constants.js";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", city: "", electricityProvider: "", householdMembers: 1,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await register(form);
    setLoading(false);
    if (res.success) navigate("/dashboard");
    else setError(res.message);
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-1">Create your account</h1>
      <p className="text-sm text-ink-400 mb-6">Start tracking your household's electricity usage.</p>

      {error && (
        <div className="mb-4 text-sm bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input required className="input" value={form.name} onChange={onChange("name")} />
        </div>
        <div>
          <label className="label">Email</label>
          <input type="email" required className="input" value={form.email} onChange={onChange("email")} />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            required
            minLength={8}
            className="input"
            value={form.password}
            onChange={onChange("password")}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">City</label>
            <input className="input" value={form.city} onChange={onChange("city")} />
          </div>
          <div>
            <label className="label">Provider</label>
            <select className="input" value={form.electricityProvider} onChange={onChange("electricityProvider")}>
              <option value="">Select</option>
              {PROVIDERS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-sm text-ink-400 mt-5">
        Already have an account?{" "}
        <Link to="/login" className="text-brand-600 font-medium">Log in</Link>
      </p>
    </div>
  );
}
