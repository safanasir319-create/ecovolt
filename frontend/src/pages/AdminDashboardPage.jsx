import { useEffect, useState } from "react";
import { Users, ShieldCheck, Zap, Receipt, TrendingUp, Clock } from "lucide-react";
import { adminService } from "../services/adminService.js";
import { getErrorMessage } from "../services/api.js";
import StatCard from "../components/StatCard.jsx";
import ChartCard from "../components/ChartCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { formatPKR, formatMonth } from "../utils/constants.js";

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setAnalytics(await adminService.getAnalytics());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const trendSeries = [{ name: "Total units billed", data: analytics.monthlyTrend.map((m) => m.units) }];
  const categories = analytics.monthlyTrend.map((m) => formatMonth(m.month));

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total users" value={analytics.totalUsers} icon={Users} />
        <StatCard label="Active users (30d)" value={analytics.activeUsers} icon={Clock} />
        <StatCard label="Auditors" value={analytics.totalAuditors} icon={ShieldCheck} />
        <StatCard label="Total bills" value={analytics.totalBills} icon={Receipt} />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total energy records" value={analytics.totalEnergyRecords} icon={Zap} />
        <StatCard label="Average bill" value={formatPKR(analytics.averageBillAmount)} icon={TrendingUp} />
        <StatCard label="Pending verifications" value={analytics.pendingVerifications} icon={Clock} tone={analytics.pendingVerifications > 0 ? "warn" : "brand"} />
        <StatCard label="System-wide units (this month)" value={analytics.currentMonthUnits ?? "—"} icon={Zap} />
      </div>

      <ChartCard title="System-wide monthly consumption" subtitle="Total units billed across all users" series={trendSeries} categories={categories} type="area" />

      {analytics.highestConsumingUsers?.length > 0 && (
        <div className="card">
          <h3 className="font-semibold mb-3">Highest consuming users</h3>
          <table className="w-full text-sm">
            <thead className="text-left text-ink-400">
              <tr><th className="py-2">User</th><th className="py-2">City</th><th className="py-2">Total units (all-time)</th></tr>
            </thead>
            <tbody>
              {analytics.highestConsumingUsers.map((u) => (
                <tr key={u.userId} className="border-t border-ink-100 dark:border-ink-700">
                  <td className="py-2">{u.name}</td>
                  <td className="py-2">{u.city || "—"}</td>
                  <td className="py-2">{u.totalUnits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
