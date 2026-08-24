import { useState } from "react";
import { User } from "lucide-react";
import api, { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { PROVIDERS } from "../utils/constants.js";

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    city: user?.city || "",
    electricityProvider: user?.electricityProvider || "",
    householdMembers: user?.householdMembers || 1,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMessage, setPwMessage] = useState("");
  const [pwError, setPwError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await api.put("/auth/profile", form);
      updateUser(res.data.user);
      setMessage("Profile updated.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onPasswordSubmit = async (e) => {
    e.preventDefault();
    setPwSaving(true);
    setPwMessage("");
    setPwError("");
    try {
      await api.put("/auth/password", pwForm);
      setPwForm({ currentPassword: "", newPassword: "" });
      setPwMessage("Password updated.");
    } catch (err) {
      setPwError(getErrorMessage(err));
    } finally {
      setPwSaving(false);
    }
  };

  const onThemeSync = async (nextTheme) => {
    setTheme(nextTheme);
    try {
      const res = await api.put("/auth/profile", { themePreference: nextTheme });
      updateUser(res.data.user);
    } catch {
      // theme still applies locally even if the sync call fails
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2"><User /> Profile</h1>
        <p className="text-sm text-ink-400">
          {user?.email} · <span className="capitalize">{user?.role}</span>
        </p>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        <h3 className="font-semibold">Household details</h3>
        {message && <p className="text-sm text-brand-600">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Phone</label>
            <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div>
            <label className="label">City</label>
            <input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className="label">Electricity provider</label>
            <select className="input" value={form.electricityProvider} onChange={(e) => setForm({ ...form, electricityProvider: e.target.value })}>
              <option value="">Select</option>
              {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Household members</label>
            <input type="number" min="1" className="input" value={form.householdMembers} onChange={(e) => setForm({ ...form, householdMembers: e.target.value })} />
          </div>
        </div>
        <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
      </form>

      <div className="card space-y-3">
        <h3 className="font-semibold">Appearance</h3>
        <p className="text-sm text-ink-400">Your theme preference is saved to your profile.</p>
        <div className="flex gap-2">
          <button
            className={theme === "light" ? "btn-primary" : "btn-secondary"}
            onClick={() => onThemeSync("light")}
            type="button"
          >
            Light
          </button>
          <button
            className={theme === "dark" ? "btn-primary" : "btn-secondary"}
            onClick={() => onThemeSync("dark")}
            type="button"
          >
            Dark
          </button>
        </div>
      </div>

      <form onSubmit={onPasswordSubmit} className="card space-y-4">
        <h3 className="font-semibold">Change password</h3>
        {pwMessage && <p className="text-sm text-brand-600">{pwMessage}</p>}
        {pwError && <p className="text-sm text-red-600">{pwError}</p>}
        <div>
          <label className="label">Current password</label>
          <input type="password" required className="input" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
        </div>
        <div>
          <label className="label">New password</label>
          <input type="password" required minLength={8} className="input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
        </div>
        <button className="btn-primary" disabled={pwSaving}>{pwSaving ? "Updating..." : "Update password"}</button>
      </form>
    </div>
  );
}
