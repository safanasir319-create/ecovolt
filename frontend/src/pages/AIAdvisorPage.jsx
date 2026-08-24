import { useState } from "react";
import { Sparkles, RotateCw, AlertTriangle, CheckCircle2 } from "lucide-react";
import { aiService } from "../services/aiService.js";
import { getErrorMessage } from "../services/api.js";
import { formatPKR } from "../utils/constants.js";

const PRIORITY_TONE = {
  high: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
  medium: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
  low: "bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100",
};

export default function AIAdvisorPage() {
  const [advice, setAdvice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    setRequested(true);
    try {
      const res = await aiService.getAdvice();
      setAdvice(res);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-semibold flex items-center gap-2">
            <Sparkles className="text-brand-500" /> AI Energy Advisor
          </h1>
          <p className="text-sm text-ink-400">
            Grounded in your own bills, energy records, and appliances — not generic tips.
          </p>
        </div>
        <button className="btn-primary" onClick={run} disabled={loading}>
          {loading ? <RotateCw className="animate-spin" size={16} /> : <Sparkles size={16} />}
          {loading ? "Analyzing..." : requested ? "Refresh advice" : "Get advice"}
        </button>
      </div>

      {error && (
        <div className="card text-sm text-red-600 flex items-center gap-2">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {!requested && !error && (
        <div className="card text-sm text-ink-400">
          Click "Get advice" to have the advisor look at your recent bills, energy records, and
          appliances and suggest where you can realistically save.
        </div>
      )}

      {advice && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold">Diagnosis</h3>
              {advice.source === "ai" ? (
                <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                  <CheckCircle2 size={12} className="mr-1" /> AI-generated
                </span>
              ) : (
                <span className="badge bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">
                  Rule-based fallback
                </span>
              )}
            </div>
            <p className="text-sm text-ink-400">{advice.diagnosis}</p>
            {advice.source !== "ai" && (
              <p className="text-xs text-ink-400 mt-3 bg-ink-50 dark:bg-ink-700/40 rounded-lg p-3">
                AI service was temporarily unavailable, so these are smart rule-based
                recommendations calculated directly from your data instead.
              </p>
            )}
          </div>

          {advice.topProblems?.length > 0 && (
            <div className="card">
              <h3 className="font-semibold mb-3">Top problems</h3>
              <ul className="space-y-2 text-sm">
                {advice.topProblems.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-brand-500">•</span> {p}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {advice.recommendations?.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-semibold">Recommendations</h3>
              {advice.recommendations.map((r, i) => (
                <div key={i} className="card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-medium">{r.title}</h4>
                      <p className="text-sm text-ink-400 mt-1">{r.description}</p>
                    </div>
                    <span className={`badge shrink-0 ${PRIORITY_TONE[r.priority] || PRIORITY_TONE.low}`}>
                      {r.priority}
                    </span>
                  </div>
                  {r.estimatedSavings ? (
                    <p className="text-sm font-medium text-brand-600 dark:text-brand-400 mt-2">
                      Estimated savings: {formatPKR(r.estimatedSavings)}/month
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
