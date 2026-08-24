import { useState } from "react";
import { Sun } from "lucide-react";
import { solarService } from "../services/solarService.js";
import { getErrorMessage } from "../services/api.js";
import { formatPKR } from "../utils/constants.js";

const SUITABILITY_TONE = {
  Excellent: "text-brand-600 bg-brand-50 dark:bg-brand-900/20",
  Good: "text-brand-600 bg-brand-50 dark:bg-brand-900/20",
  Moderate: "text-amber-600 bg-amber-50 dark:bg-amber-900/20",
  Low: "text-red-600 bg-red-50 dark:bg-red-900/20",
};

export default function SolarPage() {
  const [form, setForm] = useState({ city: "", monthlyUnits: "", roofArea: "", sunlightHours: 5.5, monthlyBill: "" });
  const [result, setResult] = useState(null);
  const [assumptions, setAssumptions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(""); setResult(null);
    try {
      const res = await solarService.calculate(form);
      setResult(res.assessment);
      setAssumptions(res.assumptions);
    } catch (err) { setError(getErrorMessage(err)); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold flex items-center gap-2"><Sun className="text-amber-500" /> Solar Suitability Checker</h1>
        <p className="text-sm text-ink-400">Not an engineering-grade assessment — a starting-point estimate using configurable assumptions.</p>
      </div>

      <form onSubmit={onSubmit} className="card space-y-4">
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">City</label><input required className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div><label className="label">Monthly units</label><input type="number" required className="input" value={form.monthlyUnits} onChange={(e) => setForm({ ...form, monthlyUnits: e.target.value })} /></div>
          <div><label className="label">Roof area (sq ft)</label><input type="number" required className="input" value={form.roofArea} onChange={(e) => setForm({ ...form, roofArea: e.target.value })} /></div>
          <div><label className="label">Sunlight hours/day</label><input type="number" step="0.1" max="14" required className="input" value={form.sunlightHours} onChange={(e) => setForm({ ...form, sunlightHours: e.target.value })} /></div>
          <div><label className="label">Monthly bill (PKR)</label><input type="number" required className="input" value={form.monthlyBill} onChange={(e) => setForm({ ...form, monthlyBill: e.target.value })} /></div>
        </div>
        <button className="btn-primary" disabled={loading}>{loading ? "Calculating..." : "Check suitability"}</button>
      </form>

      {result && (
        <div className="card space-y-4">
          <div className={`inline-flex px-3 py-1.5 rounded-lg font-medium text-sm ${SUITABILITY_TONE[result.suitability]}`}>
            Solar suitability: {result.suitability}
          </div>
          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div><p className="text-ink-400">Recommended system size</p><p className="font-semibold text-lg">{result.recommendedSystemSize} kW</p></div>
            <div><p className="text-ink-400">Estimated panels</p><p className="font-semibold text-lg">{result.estimatedPanels}</p></div>
            <div><p className="text-ink-400">Estimated cost</p><p className="font-semibold text-lg">{formatPKR(result.estimatedCost)}</p></div>
            <div><p className="text-ink-400">Estimated payback</p><p className="font-semibold text-lg">{result.estimatedROIYears ? `${result.estimatedROIYears} years` : "—"}</p></div>
            <div><p className="text-ink-400">Estimated monthly savings</p><p className="font-semibold text-lg">{formatPKR(result.estimatedMonthlySavings)}</p></div>
            <div><p className="text-ink-400">Estimated annual savings</p><p className="font-semibold text-lg">{formatPKR(result.estimatedAnnualSavings)}</p></div>
          </div>
          <p className="text-sm text-ink-400">{result.recommendation}</p>
          {assumptions && (
            <p className="text-xs text-ink-400 bg-ink-50 dark:bg-ink-700/40 rounded-lg p-3">
              Estimated using a {assumptions.panelWattage}W panel assumption, ~{assumptions.panelAreaSqFt} sq ft per panel,
              an installed cost of {formatPKR(assumptions.costPerKW)}/kW, and typical real-world system losses. Actual
              quotes from installers will vary.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
