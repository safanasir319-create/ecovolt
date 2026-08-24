import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Clock } from "lucide-react";
import { auditorService } from "../services/auditorService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Badge from "../components/Badge.jsx";
import { formatPKR, formatMonth } from "../utils/constants.js";

export default function AuditorVerificationsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setData(await auditorService.getQueue());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const act = async (type, id, verificationStatus) => {
    setBusyId(id);
    try {
      await auditorService.updateVerification(type, id, { verificationStatus });
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const items = [
    ...data.bills.map((b) => ({ ...b, __type: "bill" })),
    ...data.energyRecords.map((r) => ({ ...r, __type: "energy" })),
  ];

  if (items.length === 0) {
    return <EmptyState icon={CheckCircle2} title="Nothing to review" description="No bills or energy records are waiting for verification." />;
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={`${item.__type}-${item._id}`} className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="badge bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100 capitalize">{item.__type}</span>
              <Badge tone={item.verificationStatus}>{item.verificationStatus.replace("_", " ")}</Badge>
            </div>
            <p className="font-medium mt-2">
              {item.__type === "bill"
                ? `${item.provider} — ${formatMonth(item.billingMonth)} — ${formatPKR(item.amount)}`
                : `${item.provider || "Energy record"} — ${new Date(item.date).toLocaleDateString()} — ${item.unitsConsumed} units`}
            </p>
            <p className="text-xs text-ink-400 mt-1">
              Submitted by {item.user?.name || "unknown"} ({item.user?.email || "—"})
              {item.extractedByOCR ? " · via OCR upload" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn-secondary"
              disabled={busyId === item._id}
              onClick={() => act(item.__type, item._id, "verified")}
            >
              <CheckCircle2 size={16} /> Verify
            </button>
            <button
              className="btn-secondary"
              disabled={busyId === item._id}
              onClick={() => act(item.__type, item._id, "needs_correction")}
            >
              <AlertTriangle size={16} /> Needs correction
            </button>
            <button
              className="btn-secondary"
              disabled={busyId === item._id}
              onClick={() => act(item.__type, item._id, "pending")}
            >
              <Clock size={16} /> Reset
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
