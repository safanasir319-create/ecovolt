import { useState } from "react";
import { CloudLightning, Plus, Trash2 } from "lucide-react";
import { loadSheddingService } from "../services/loadSheddingService.js";
import { getErrorMessage } from "../services/api.js";
import { formatPKR } from "../utils/constants.js";

const emptyAppliance = { name: "", wattage: "", quantity: 1 };

export default function LoadSheddingPage() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [durationHours, setDurationHours] = useState(4);
  const [appliances, setAppliances] = useState([{ ...emptyAppliance }]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateAppliance = (i, key, value) => {
    const next = [...appliances];
    next[i] = { ...next[i], [key]: value };
    setAppliances(next);
  };

  const addAppliance = () => setAppliances([...appliances, { ...emptyAppliance }]);
  const removeAppliance = (i) => setAppliances(appliances.filter((_, idx) => idx !== i));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await loadSheddingService.calculate({ date, durationHours, affectedAppliances: appliances });
      setResult(res);
    } catch (err) { setError(getErrorMessage(err)); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2"><CloudLightning className="text-red-500" /> Load-Shedding Impact Calculator</h1>
        <p className="text-sm text-ink-400">Estimates, not exact measurements — assumptions are shown with the result.</p>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">Date</label><input type="date" required className="input" value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div><label className="label">Outage duration (hours)</label><input type="number" max="24" required className="input" value={durationHours} onChange={(e) => setDurationHours(e.target.value)} /></div>
        </div>

        <div className="space-y-3">
          <label className="label mb-0">Affected appliances</label>
          {appliances.map((a, i) => (
            <div key={i} className="grid grid-cols-[2fr,1fr,1fr,auto] gap-3 items-center">
              <input placeholder="Name" required className="input" value={a.name} onChange={(e) => updateAppliance(i, "name", e.target.value)} />
              <input type="number" placeholder="Watts" required className="input" value={a.wattage} onChange={(e) => updateAppliance(i, "wattage", e.target.value)} />
              <input type="number" placeholder="Qty" min="1" className="input" value={a.quantity} onChange={(e) => updateAppliance(i, "quantity", e.target.value)} />
              <button type="button" onClick={() => removeAppliance(i)} className="text-ink-400 hover:text-red-600"><Trash2 size={16} /></button>
            </div>
          ))}
          <button type="button" className="btn-secondary" onClick={addAppliance}><Plus size={16} /> Add appliance</button>
        </div>

        <button className="btn-primary" disabled={loading}>{loading ? "Calculating..." : "Calculate impact"}</button>
      </form>

      {result && (
        <div className="card space-y-3">
          <div className="grid sm:grid-cols-3 gap-4 text-sm">
            <div><p className="text-ink-400">Estimated energy loss</p><p className="font-semibold text-lg">{result.record.estimatedEnergyLoss} kWh</p></div>
            <div><p className="text-ink-400">Estimated financial loss</p><p className="font-semibold text-lg">{formatPKR(result.record.financialLoss)}</p></div>
            <div><p className="text-ink-400">Estimated CO₂ impact</p><p className="font-semibold text-lg">{result.record.environmentalImpact} kg</p></div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm pt-3 border-t border-ink-100 dark:border-ink-700">
            <div><p className="text-ink-400">Projected monthly loss</p><p className="font-semibold">{formatPKR(result.projectedMonthlyLoss)}</p></div>
            <div><p className="text-ink-400">Projected annual loss</p><p className="font-semibold">{formatPKR(result.projectedAnnualLoss)}</p></div>
          </div>
          <p className="text-xs text-ink-400 bg-ink-50 dark:bg-ink-700/40 rounded-lg p-3">
            Financial loss assumes a backup-power cost multiplier of {result.assumptions.backupCostMultiplier}x the grid
            rate ({formatPKR(result.assumptions.ratePerUnit)}/unit), and CO₂ uses {result.assumptions.co2KgPerKWh} kg/kWh
            for Pakistan's grid mix — both are documented estimates, not measurements.
          </p>
        </div>
      )}
    </div>
  );
}
