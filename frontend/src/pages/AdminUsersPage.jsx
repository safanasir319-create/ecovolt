import { useEffect, useState } from "react";
import { Plus, Trash2, UserCog } from "lucide-react";
import { adminService } from "../services/adminService.js";
import { getErrorMessage } from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import Badge from "../components/Badge.jsx";
import { PROVIDERS } from "../utils/constants.js";

const ROLES = ["user", "auditor", "admin"];
const emptyForm = { name: "", email: "", password: "", role: "user", city: "", electricityProvider: "" };

export default function AdminUsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setUsers(await adminService.listUsers());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const onCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      await adminService.createUser(form);
      setFormOpen(false);
      setForm(emptyForm);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onRoleChange = async (id, role) => {
    setBusyId(id);
    try {
      await adminService.updateUser(id, { role });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Permanently delete this user and their data? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await adminService.deleteUser(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold flex items-center gap-2"><UserCog size={18} /> All users ({users.length})</h2>
        <button className="btn-primary" onClick={() => setFormOpen((o) => !o)}>
          <Plus size={16} /> Add user
        </button>
      </div>

      {formOpen && (
        <form onSubmit={onCreate} className="card space-y-4">
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Name</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Email</label><input type="email" required className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className="label">Password</label><input type="password" required minLength={8} className="input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div><label className="label">City</label><input className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div>
              <label className="label">Provider</label>
              <select className="input" value={form.electricityProvider} onChange={(e) => setForm({ ...form, electricityProvider: e.target.value })}>
                <option value="">Select</option>
                {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? "Creating..." : "Create user"}</button>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-ink-400">
            <tr><th className="py-2">Name</th><th className="py-2">Email</th><th className="py-2">Role</th><th className="py-2">City</th><th className="py-2"></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-t border-ink-100 dark:border-ink-700">
                <td className="py-2">{u.name}</td>
                <td className="py-2">{u.email}</td>
                <td className="py-2">
                  <select
                    className="input py-1"
                    value={u.role}
                    disabled={busyId === u._id || u._id === me?._id}
                    onChange={(e) => onRoleChange(u._id, e.target.value)}
                  >
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td className="py-2">{u.city || "—"}</td>
                <td className="py-2">
                  <div className="flex justify-end">
                    <button
                      disabled={busyId === u._id || u._id === me?._id}
                      onClick={() => onDelete(u._id)}
                      className="text-ink-400 hover:text-red-600 disabled:opacity-30"
                      title={u._id === me?._id ? "You cannot delete your own account" : "Delete user"}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-ink-400">
        <Badge tone="low">Note</Badge> Role changes and deletions take effect immediately and are backend-enforced.
      </p>
    </div>
  );
}
