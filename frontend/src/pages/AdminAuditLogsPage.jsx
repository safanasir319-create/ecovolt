import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import { adminService } from "../services/adminService.js";
import { getErrorMessage } from "../services/api.js";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import ErrorState from "../components/ErrorState.jsx";
import EmptyState from "../components/EmptyState.jsx";

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setLogs(await adminService.getAuditLogs());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (logs.length === 0) {
    return <EmptyState icon={ScrollText} title="No audit log entries yet" description="Actions like verifications, role changes, and deletions will appear here." />;
  }

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-ink-400">
          <tr>
            <th className="py-2">When</th>
            <th className="py-2">Actor</th>
            <th className="py-2">Action</th>
            <th className="py-2">Target</th>
            <th className="py-2">Description</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id} className="border-t border-ink-100 dark:border-ink-700 align-top">
              <td className="py-2 whitespace-nowrap">{new Date(log.createdAt).toLocaleString()}</td>
              <td className="py-2">{log.user?.name || "System"}</td>
              <td className="py-2">
                <span className="badge bg-ink-100 text-ink-700 dark:bg-ink-700 dark:text-ink-100">{log.action}</span>
              </td>
              <td className="py-2">{log.targetType}</td>
              <td className="py-2 text-ink-400">{log.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
