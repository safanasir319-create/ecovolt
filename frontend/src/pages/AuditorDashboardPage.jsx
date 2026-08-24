import { useEffect, useState } from "react";
import { Receipt, Zap, ListChecks } from "lucide-react";
import { auditorService } from "../services/auditorService.js";
import { getErrorMessage } from "../services/api.js";
import StatCard from "../components/StatCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";

export default function AuditorDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const pendingBills = data.bills.filter((b) => b.verificationStatus === "pending").length;
  const pendingEnergy = data.energyRecords.filter((r) => r.verificationStatus === "pending").length;

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Bills pending review" value={pendingBills} icon={Receipt} tone={pendingBills > 0 ? "warn" : "brand"} />
        <StatCard label="Energy records pending review" value={pendingEnergy} icon={Zap} tone={pendingEnergy > 0 ? "warn" : "brand"} />
        <StatCard label="Total items in queue" value={data.bills.length + data.energyRecords.length} icon={ListChecks} />
      </div>
      <div className="card text-sm text-ink-400">
        Head to the Verification Queue tab to review submitted bills and energy records. Every
        verification you make is recorded in the system audit log.
      </div>
    </div>
  );
}
