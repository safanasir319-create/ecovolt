import Chart from "react-apexcharts";
import { useTheme } from "../context/ThemeContext.jsx";

// Shared chart wrapper: applies dark-mode-aware theming, a title, and a
// consistent card shell so every chart in the app looks consistent.
export default function ChartCard({ title, subtitle, type = "line", series, categories, height = 280, colors }) {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const options = {
    chart: { toolbar: { show: false }, background: "transparent", fontFamily: "Inter, sans-serif" },
    theme: { mode: isDark ? "dark" : "light" },
    colors: colors || ["#0e7c6b", "#1b2a4a", "#3fb98c"],
    dataLabels: { enabled: false },
    stroke: { curve: "smooth", width: 2 },
    grid: { borderColor: isDark ? "#2a3547" : "#e7e9f2", strokeDashArray: 4 },
    xaxis: {
      categories: categories || [],
      labels: { style: { colors: isDark ? "#a9b2c3" : "#5a6472" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: { labels: { style: { colors: isDark ? "#a9b2c3" : "#5a6472" } } },
    legend: { labels: { colors: isDark ? "#e7e9f2" : "#2a3547" } },
    tooltip: { theme: isDark ? "dark" : "light" },
  };

  const hasData = Array.isArray(series) && series.some((s) => s.data?.length);

  return (
    <div className="card">
      <div className="mb-3">
        <h3 className="font-semibold">{title}</h3>
        {subtitle && <p className="text-xs text-ink-400">{subtitle}</p>}
      </div>
      {hasData ? (
        <Chart options={options} series={series} type={type} height={height} />
      ) : (
        <div className="h-[200px] flex items-center justify-center text-sm text-ink-400">
          No data yet — add records to see this chart.
        </div>
      )}
    </div>
  );
}
