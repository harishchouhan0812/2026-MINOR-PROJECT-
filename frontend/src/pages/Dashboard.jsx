import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import { EmptyState, ErrorState, LoadingState, MetricCard } from "../components/ui.jsx";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/dashboard/student")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Unable to load dashboard"));
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!data) return <LoadingState />;

  const academic = data.academic;
  const empty = !academic.overall && academic.subjects.length === 0;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Student intelligence</p>
        <h1 className="mt-2 font-serif text-4xl">Your academic picture</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Every figure below is calculated from imported records. Missing charts mean the source data is not available — not that a score was guessed.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Overall" value={academic.overall != null ? `${academic.overall}%` : "—"} hint="Mean of subjects with recorded assessments" />
        <MetricCard label="Insights" value={data.intelligence.insight_count} hint="Evidence-backed grey areas" />
        <MetricCard label="Needs attention" value={data.intelligence.areas_attention} hint="Open insights" />
        <MetricCard label="Active goals" value={data.intelligence.active_goals} hint={`${data.intelligence.diagnostic_attempts} diagnostic attempts`} />
      </div>
      {empty ? (
        <EmptyState title="No assessment records yet" body="When authorized results are imported or you complete a diagnostic, this dashboard will fill in." />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <ChartCard title="Subject performance">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={academic.subjects}>
                <CartesianGrid stroke="#E4E9EF" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={70} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="average" fill="#0F766E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Performance trend">
            {academic.trend.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={academic.trend}>
                  <CartesianGrid stroke="#E4E9EF" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="percent" stroke="#0F766E" strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted">No dated assessments to plot.</p>
            )}
          </ChartCard>
          <ChartCard title="Theory versus practical">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={academic.theory_practical}>
                <CartesianGrid stroke="#E4E9EF" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="theory" fill="#0F766E" radius={[6, 6, 0, 0]} />
                <Bar dataKey="practical" fill="#94A3B8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
          <ChartCard title="Topic-level scores">
            {academic.topics.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={academic.topics}>
                  <CartesianGrid stroke="#E4E9EF" vertical={false} />
                  <XAxis dataKey="topic" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="percent" fill="#0B5C56" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted">No topic-mapped scores yet.</p>
            )}
          </ChartCard>
          <ChartCard title="Attendance">
            {academic.attendance.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={academic.attendance}>
                  <CartesianGrid stroke="#E4E9EF" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="percent" fill="#64748B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted">Attendance summaries have not been imported.</p>
            )}
          </ChartCard>
          <ChartCard title="Latest insights">
            <div className="space-y-3">
              {data.insights.length ? data.insights.map((item) => (
                <div key={item.id} className="rounded-xl border border-line p-3">
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-xs text-muted">{item.category.replaceAll("_", " ")} · {item.confidence} evidence</p>
                </div>
              )) : <p className="text-sm text-muted">No grey areas detected from the current records.</p>}
            </div>
          </ChartCard>
        </div>
      )}
      {data.empty_reasons.length ? (
        <div className="text-sm text-muted">
          {data.empty_reasons.map((reason) => (
            <p key={reason}>{reason}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <section className="card p-5">
      <h2 className="mb-4 text-sm font-medium">{title}</h2>
      {children}
    </section>
  );
}
