import { useEffect, useState } from "react";
import { adminService } from "../services/adminService.js";
import { getErrorMessage } from "../services/api.js";
import ChartCard from "../components/ChartCard.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import { formatMonth } from "../utils/constants.js";

export default function AdminAnalyticsPage() {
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

  const categories = analytics.monthlyTrend.map((m) => formatMonth(m.month));
  const unitsSeries = [{ name: "Units billed", data: analytics.monthlyTrend.map((m) => m.units) }];
  const billSeries = [{ name: "Amount billed (PKR)", data: analytics.monthlyTrend.map((m) => m.amount) }];
  const providerSeries = [{ name: "Users", data: analytics.usersByProvider.map((p) => p.count) }];
  const providerCategories = analytics.usersByProvider.map((p) => p.provider);
  const roleSeries = [{ name: "Users", data: analytics.usersByRole.map((r) => r.count) }];
  const roleCategories = analytics.usersByRole.map((r) => r.role);

  return (
    <div className="space-y-5">
      <div className="grid lg:grid-cols-2 gap-5">
        <ChartCard title="System-wide consumption" subtitle="Total units billed per month" series={unitsSeries} categories={categories} type="area" />
        <ChartCard title="System-wide billing" subtitle="Total PKR billed per month" series={billSeries} categories={categories} type="bar" colors={["#1b2a4a"]} />
      </div>
      <div className="grid lg:grid-cols-2 gap-5">
        <ChartCard title="Users by provider" subtitle="Registered electricity provider" series={providerSeries} categories={providerCategories} type="bar" />
        <ChartCard title="Users by role" subtitle="User / Auditor / Admin breakdown" series={roleSeries} categories={roleCategories} type="bar" colors={["#3fb98c"]} />
      </div>
    </div>
  );
}
