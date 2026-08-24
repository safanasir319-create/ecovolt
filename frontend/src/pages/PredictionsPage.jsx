import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { predictionService } from "../services/predictionService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { formatPKR, formatMonth } from "../utils/constants.js";

const trendIcon = { rising: TrendingUp, falling: TrendingDown, stable: Minus, unknown: Minus };

export default function PredictionsPage() {
  const [prediction, setPrediction] = useState(null);
  const [billsUsed, setBillsUsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true); setError("");
    try {
      const res = await predictionService.getBillPrediction();
      setPrediction(res.prediction);
      setBillsUsed(res.billsUsed);
    } catch (err) { setError(getErrorMessage(err)); } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const Icon = trendIcon[prediction?.trend] || Minus;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold">Bill Predictor</h1>
        <p className="text-sm text-ink-400">
          A transparent estimate based on your last {billsUsed} bill{billsUsed === 1 ? "" : "s"} — not a guaranteed figure.
        </p>
      </div>

      {!prediction?.predictedAmount ? (
        <div className="card text-sm text-ink-400">{prediction?.message}</div>
      ) : (
        <div className="card">
          <div className="flex items-center gap-2 text-ink-400 text-sm mb-1">
            <Icon size={16} /> Trend: {prediction.trend}
            {prediction.changePercent !== undefined && ` (${prediction.changePercent > 0 ? "+" : ""}${prediction.changePercent}%)`}
          </div>
          <p className="text-3xl font-semibold">{formatPKR(prediction.predictedAmount)}</p>
          <p className="text-sm text-ink-400 mt-1">
            Expected range: {formatPKR(prediction.range.low)} – {formatPKR(prediction.range.high)}
          </p>
          <p className="text-sm text-ink-400 mt-1">Predicted units: {prediction.predictedUnits}</p>

          {prediction.previousBill && (
            <div className="mt-4 pt-4 border-t border-ink-100 dark:border-ink-700 text-sm">
              <p className="text-ink-400">Last billed month ({formatMonth(prediction.previousBill.billingMonth)}):</p>
              <p className="font-medium">{formatPKR(prediction.previousBill.amount)} for {prediction.previousBill.unitsConsumed} units</p>
            </div>
          )}

          <p className="text-xs text-ink-400 mt-4 bg-ink-50 dark:bg-ink-700/40 rounded-lg p-3">
            {prediction.message} This is a weighted-average estimate over your recent billing history, not a machine-learning forecast.
          </p>
        </div>
      )}
    </div>
  );
}
