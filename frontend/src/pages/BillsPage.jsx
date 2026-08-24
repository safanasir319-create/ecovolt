import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2, Pencil, Receipt, Camera } from "lucide-react";
import { billService } from "../services/billService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Badge from "../components/Badge.jsx";
import { PROVIDERS, formatPKR, formatMonth } from "../utils/constants.js";

const emptyForm = {
  provider: "", billNumber: "", billingMonth: "", issueDate: "", dueDate: "",
  previousReading: "", currentReading: "", unitsConsumed: "", amount: "", taxes: "",
};

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setBills(await billService.list({ search: search || undefined, provider: provider || undefined }));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [search, provider]);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setFormOpen(true); setFormError(""); };
  const openEdit = (b) => {
    setForm({
      provider: b.provider, billNumber: b.billNumber || "", billingMonth: b.billingMonth,
      issueDate: b.issueDate?.slice(0, 10) || "", dueDate: b.dueDate?.slice(0, 10) || "",
      previousReading: b.previousReading ?? "", currentReading: b.currentReading ?? "",
      unitsConsumed: b.unitsConsumed, amount: b.amount, taxes: b.taxes || "",
    });
    setEditingId(b._id);
    setFormOpen(true);
    setFormError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId) await billService.update(editingId, form);
      else await billService.create(form);
      setFormOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this bill?")) return;
    try { await billService.remove(id); await load(); } catch (err) { setError(getErrorMessage(err)); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Bills</h1>
          <p className="text-sm text-ink-400">Manage your electricity bills, or upload one to auto-fill with OCR.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/bills/upload" className="btn-secondary"><Camera size={16} /> Upload bill</Link>
          <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Add bill</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search bill number..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input max-w-xs" value={provider} onChange={(e) => setProvider(e.target.value)}>
          <option value="">All providers</option>
          {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      {formOpen && (
        <form onSubmit={onSubmit} className="card space-y-4">
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Provider</label>
              <select required className="input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })}>
                <option value="">Select</option>
                {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Bill number</label>
              <input className="input" value={form.billNumber} onChange={(e) => setForm({ ...form, billNumber: e.target.value })} />
            </div>
            <div>
              <label className="label">Billing month</label>
              <input type="month" required className="input" value={form.billingMonth} onChange={(e) => setForm({ ...form, billingMonth: e.target.value })} />
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div>
              <label className="label">Units consumed</label>
              <input type="number" step="0.01" required className="input" value={form.unitsConsumed} onChange={(e) => setForm({ ...form, unitsConsumed: e.target.value })} />
            </div>
            <div>
              <label className="label">Amount (PKR)</label>
              <input type="number" step="0.01" required className="input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : bills.length === 0 ? (
        <EmptyState icon={Receipt} title="No bills yet" description="Add a bill manually or upload one for OCR extraction." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-ink-400">
              <tr>
                <th className="py-2">Month</th><th className="py-2">Provider</th><th className="py-2">Units</th>
                <th className="py-2">Amount</th><th className="py-2">Status</th><th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b._id} className="border-t border-ink-100 dark:border-ink-700">
                  <td className="py-2">{formatMonth(b.billingMonth)}</td>
                  <td className="py-2">{b.provider}</td>
                  <td className="py-2">{b.unitsConsumed}</td>
                  <td className="py-2">{formatPKR(b.amount)}</td>
                  <td className="py-2"><Badge tone={b.status}>{b.status}</Badge></td>
                  <td className="py-2">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(b)} className="text-ink-400 hover:text-brand-600"><Pencil size={16} /></button>
                      <button onClick={() => onDelete(b._id)} className="text-ink-400 hover:text-red-600"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
