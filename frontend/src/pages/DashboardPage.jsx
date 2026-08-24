import { useEffect, useState } from "react";
import { Zap, Receipt, TrendingUp, Sun, CloudLightning, Sparkles } from "lucide-react";
import { energyService } from "../services/energyService.js";
import { billService } from "../services/billService.js";
import { predictionService } from "../services/predictionService.js";
import { getErrorMessage } from "../services/api.js";
import StatCard from "../components/StatCard.jsx";
import ChartCard from "../components/ChartCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { formatPKR, formatMonth } from "../utils/constants.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function DashboardPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [energyRecords, setEnergyRecords] = useState([]);
  const [bills, setBills] = useState([]);
  const [prediction, setPrediction] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [records, billList, predictionRes] = await Promise.all([
        energyService.list(),
        billService.list(),
        predictionService.getBillPrediction(),
      ]);
      setEnergyRecords(records);
      setBills(billList);
      setPrediction(predictionRes.prediction);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner fullScreen={false} />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const sortedBills = [...bills].sort((a, b) => a.billingMonth.localeCompare(b.billingMonth));
  const currentMonth = sortedBills[sortedBills.length - 1];
  const previousMonth = sortedBills[sortedBills.length - 2];

  const changePct =
    currentMonth && previousMonth && previousMonth.amount > 0
      ? Math.round(((currentMonth.amount - previousMonth.amount) / previousMonth.amount) * 1000) / 10
      : null;

  const consumptionSeries = [{ name: "Units consumed", data: sortedBills.map((b) => b.unitsConsumed) }];
  const billSeries = [{ name: "Bill amount (PKR)", data: sortedBills.map((b) => b.amount) }];
  const categories = sortedBills.map((b) => formatMonth(b.billingMonth));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Welcome back, {user?.name?.split(" ")[0]}</h1>
        <p className="text-sm text-ink-400">Here's how your household is doing this month.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Current month consumption"
          value={currentMonth ? `${currentMonth.unitsConsumed} units` : "—"}
          sub={currentMonth ? formatMonth(currentMonth.billingMonth) : "No bills yet"}
          icon={Zap}
        />
        <StatCard
          label="Estimated bill"
          value={currentMonth ? formatPKR(currentMonth.amount) : "—"}
          sub={changePct !== null ? `${changePct > 0 ? "+" : ""}${changePct}% vs last month` : "Not enough history"}
          icon={Receipt}
          tone={changePct > 0 ? "warn" : "brand"}
        />
        <StatCard
          label="Predicted next bill"
          value={prediction?.predictedAmount ? formatPKR(prediction.predictedAmount) : "—"}
          sub={prediction?.hasSufficientData ? `Range ${formatPKR(prediction.range.low)}–${formatPKR(prediction.range.high)}` : prediction?.message}
          icon={TrendingUp}
        />
        <StatCard
          label="Recent energy records"
          value={energyRecords.length}
          sub="Total logged"
          icon={Sparkles}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <ChartCard title="Monthly consumption" subtitle="Units consumed per billing month" series={consumptionSeries} categories={categories} type="area" />
        <ChartCard title="Monthly bill" subtitle="PKR billed per month" series={billSeries} categories={categories} type="bar" colors={["#1b2a4a"]} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card">
          <h3 className="font-semibold flex items-center gap-2 mb-2"><Sun className="text-amber-500" size={18} /> Solar</h3>
          <p className="text-sm text-ink-400">Check your roof's solar suitability and estimated payback period.</p>
          <a href="/solar" className="text-brand-600 text-sm font-medium mt-3 inline-block">Run solar check →</a>
        </div>
        <div className="card">
          <h3 className="font-semibold flex items-center gap-2 mb-2"><CloudLightning className="text-red-500" size={18} /> Load shedding</h3>
          <p className="text-sm text-ink-400">See what outages are actually costing your household.</p>
          <a href="/load-shedding" className="text-brand-600 text-sm font-medium mt-3 inline-block">Calculate impact →</a>
        </div>
        <div className="card">
          <h3 className="font-semibold flex items-center gap-2 mb-2"><Sparkles className="text-brand-500" size={18} /> AI Advisor</h3>
          <p className="text-sm text-ink-400">Get recommendations grounded in your own usage history.</p>
          <a href="/ai-advisor" className="text-brand-600 text-sm font-medium mt-3 inline-block">Ask the advisor →</a>
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold mb-3">Recent bills</h3>
        {bills.length === 0 ? (
          <p className="text-sm text-ink-400">No bills yet. Add one from the Bills page.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-ink-400">
                <tr>
                  <th className="py-2">Month</th>
                  <th className="py-2">Provider</th>
                  <th className="py-2">Units</th>
                  <th className="py-2">Amount</th>
                </tr>
              </thead>
              <tbody>
                {sortedBills.slice(-5).reverse().map((b) => (
                  <tr key={b._id} className="border-t border-ink-100 dark:border-ink-700">
                    <td className="py-2">{formatMonth(b.billingMonth)}</td>
                    <td className="py-2">{b.provider}</td>
                    <td className="py-2">{b.unitsConsumed}</td>
                    <td className="py-2">{formatPKR(b.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
