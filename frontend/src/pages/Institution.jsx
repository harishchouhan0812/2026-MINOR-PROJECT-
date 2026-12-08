import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../services/api";
import { ErrorState, MetricCard } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

const chartTooltipStyle = {
  backgroundColor: "rgb(var(--color-surface-rgb))",
  border: "1px solid rgb(var(--color-line-rgb))",
  borderRadius: "12px",
  color: "rgb(var(--color-ink-rgb))",
};

export default function Institution() {
  const [data, setData] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ department_id: "", semester: "", academic_session: "2025-26-odd" });

  function load(next = filters) {
    const params = {};
    if (next.department_id) params.department_id = next.department_id;
    if (next.semester) params.semester = next.semester;
    if (next.academic_session) params.academic_session = next.academic_session;
    api
      .get("/dashboard/institution", { params })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load institutional analytics"));
  }

  useEffect(() => {
    api.get("/catalog/departments").then((res) => setDepartments(res.data)).catch(() => {});
    load();
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-72" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">Cohort Analytics</h1>
        <p className="mt-1 text-sm text-muted">
          {data.note} Groups smaller than {data.minimum_group_size} records are suppressed.
        </p>
      </div>

      <div className="card grid gap-3 p-5 md:grid-cols-4">
        <select
          className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          value={filters.department_id}
          onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}
        >
          <option value="">All departments</option>
          {departments.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <input
          className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          placeholder="Semester (e.g. 5)"
          value={filters.semester}
          onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
        />
        <input
          className="rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
          placeholder="Session (e.g. 2025-26-odd)"
          value={filters.academic_session}
          onChange={(e) => setFilters({ ...filters, academic_session: e.target.value })}
        />
        <button
          type="button"
          onClick={() => load()}
          className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark"
        >
          Apply Filters
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Total Students" value={data.total_students} />
        <MetricCard label="Filtered Cohort" value={data.filtered_students} />
        <MetricCard label="Diagnostic Attempts" value={data.diagnostic_participation} />
      </div>

      <section className="card p-6">
        <h2 className="mb-4 font-display text-base font-bold text-ink">Department Distribution</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.departments}>
            <CartesianGrid stroke="rgba(148,163,184,0.2)" vertical={false} />
            <XAxis dataKey="department" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-display text-base font-bold text-ink">Aggregate Subject Performance</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.subject_performance}>
            <CartesianGrid stroke="rgba(148,163,184,0.2)" vertical={false} />
            <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} />
            <Tooltip contentStyle={chartTooltipStyle} />
            <Bar dataKey="average" fill="#0f766e" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>

      {data.assessment_trends?.length > 0 && (
        <section className="card p-6">
          <h2 className="mb-4 font-display text-base font-bold text-ink">Chronological Assessment Trend</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data.assessment_trends}>
              <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
              <XAxis dataKey="assessment" tick={{ fontSize: 10, fill: "rgb(var(--color-muted-rgb))" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} />
              <Tooltip contentStyle={chartTooltipStyle} />
              <Line type="monotone" dataKey="average" name="Cohort Avg %" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </section>
      )}
    </div>
  );
}
