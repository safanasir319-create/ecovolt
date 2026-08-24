import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Zap } from "lucide-react";
import { energyService } from "../services/energyService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Badge from "../components/Badge.jsx";
import { PROVIDERS, formatPKR } from "../utils/constants.js";

const emptyForm = { date: "", meterReading: "", previousMeterReading: "", provider: "", notes: "" };

export default function EnergyPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setRecords(await energyService.list());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setFormOpen(true); setFormError(""); };
  const openEdit = (r) => {
    setForm({
      date: r.date?.slice(0, 10),
      meterReading: r.meterReading,
      previousMeterReading: r.previousMeterReading,
      provider: r.provider || "",
      notes: r.notes || "",
    });
    setEditingId(r._id);
    setFormOpen(true);
    setFormError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      if (editingId) await energyService.update(editingId, form);
      else await energyService.create(form);
      setFormOpen(false);
      await load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this energy record?")) return;
    try {
      await energyService.remove(id);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Energy Records</h1>
          <p className="text-sm text-ink-400">Log meter readings to track your consumption over time.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Add record</button>
      </div>

      {formOpen && (
        <form onSubmit={onSubmit} className="card space-y-4">
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Date</label>
              <input type="date" required className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="label">Provider</label>
              <select className="input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })}>
                <option value="">Select</option>
                {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Previous meter reading</label>
              <input type="number" step="0.01" required className="input" value={form.previousMeterReading} onChange={(e) => setForm({ ...form, previousMeterReading: e.target.value })} />
            </div>
            <div>
              <label className="label">Current meter reading</label>
              <input type="number" step="0.01" required className="input" value={form.meterReading} onChange={(e) => setForm({ ...form, meterReading: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      {records.length === 0 ? (
        <EmptyState icon={Zap} title="No energy records yet" description="Add your first meter reading to start tracking consumption." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-ink-400">
              <tr>
                <th className="py-2">Date</th>
                <th className="py-2">Provider</th>
                <th className="py-2">Units</th>
                <th className="py-2">Cost</th>
                <th className="py-2">Status</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r._id} className="border-t border-ink-100 dark:border-ink-700">
                  <td className="py-2">{new Date(r.date).toLocaleDateString()}</td>
                  <td className="py-2">{r.provider || "—"}</td>
                  <td className="py-2">{r.unitsConsumed}</td>
                  <td className="py-2">{formatPKR(r.estimatedCost)}</td>
                  <td className="py-2"><Badge tone={r.verificationStatus}>{r.verificationStatus.replace("_", " ")}</Badge></td>
                  <td className="py-2">
                    <div className="flex gap-2 justify-end">
                      <button onClick={() => openEdit(r)} className="text-ink-400 hover:text-brand-600"><Pencil size={16} /></button>
                      <button onClick={() => onDelete(r._id)} className="text-ink-400 hover:text-red-600"><Trash2 size={16} /></button>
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
