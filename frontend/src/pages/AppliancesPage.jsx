import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, Plug } from "lucide-react";
import { applianceService } from "../services/applianceService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ChartCard from "../components/ChartCard.jsx";

const emptyForm = { name: "", category: "", wattage: "", averageDailyHours: "", quantity: 1 };

export default function AppliancesPage() {
  const [data, setData] = useState({ appliances: [], totalMonthlyKWh: 0 });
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
    try { setData(await applianceService.list()); } catch (err) { setError(getErrorMessage(err)); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditingId(null); setFormOpen(true); setFormError(""); };
  const openEdit = (a) => {
    setForm({ name: a.name, category: a.category, wattage: a.wattage, averageDailyHours: a.averageDailyHours, quantity: a.quantity });
    setEditingId(a._id); setFormOpen(true); setFormError("");
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setFormError("");
    try {
      if (editingId) await applianceService.update(editingId, form);
      else await applianceService.create(form);
      setFormOpen(false);
      await load();
    } catch (err) { setFormError(getErrorMessage(err)); } finally { setSaving(false); }
  };

  const onDelete = async (id) => {
    if (!window.confirm("Delete this appliance?")) return;
    try { await applianceService.remove(id); await load(); } catch (err) { setError(getErrorMessage(err)); }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const chartSeries = [{ name: "Monthly kWh", data: data.appliances.map((a) => Math.round(a.estimatedMonthlyConsumption)) }];
  const chartCategories = data.appliances.map((a) => a.name);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Appliance Analyzer</h1>
          <p className="text-sm text-ink-400">Total estimated: {data.totalMonthlyKWh} kWh/month</p>
        </div>
        <button className="btn-primary" onClick={openCreate}><Plus size={16} /> Add appliance</button>
      </div>

      {formOpen && (
        <form onSubmit={onSubmit} className="card space-y-4">
          {formError && <p className="text-sm text-red-600">{formError}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="label">Name</label><input required className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Category</label><input required className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
            <div><label className="label">Wattage (W)</label><input type="number" required className="input" value={form.wattage} onChange={(e) => setForm({ ...form, wattage: e.target.value })} /></div>
            <div><label className="label">Daily hours</label><input type="number" step="0.5" max="24" required className="input" value={form.averageDailyHours} onChange={(e) => setForm({ ...form, averageDailyHours: e.target.value })} /></div>
            <div><label className="label">Quantity</label><input type="number" min="1" className="input" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
            <button type="button" className="btn-secondary" onClick={() => setFormOpen(false)}>Cancel</button>
          </div>
        </form>
      )}

      {data.appliances.length === 0 ? (
        <EmptyState icon={Plug} title="No appliances added yet" description="Add your appliances to see which ones drive your consumption." />
      ) : (
        <>
          <ChartCard title="Highest energy consumers" subtitle="Estimated kWh/month per appliance" series={chartSeries} categories={chartCategories} type="bar" />
          <div className="card overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-ink-400">
                <tr><th className="py-2">Appliance</th><th className="py-2">kWh/month</th><th className="py-2">% of total</th><th className="py-2"></th></tr>
              </thead>
              <tbody>
                {data.appliances.map((a) => (
                  <tr key={a._id} className="border-t border-ink-100 dark:border-ink-700">
                    <td className="py-2">{a.name} <span className="text-ink-400">({a.category})</span></td>
                    <td className="py-2">{Math.round(a.estimatedMonthlyConsumption)}</td>
                    <td className="py-2">{a.percentageOfTotal}%</td>
                    <td className="py-2">
                      <div className="flex gap-2 justify-end">
                        <button onClick={() => openEdit(a)} className="text-ink-400 hover:text-brand-600"><Pencil size={16} /></button>
                        <button onClick={() => onDelete(a._id)} className="text-ink-400 hover:text-red-600"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
