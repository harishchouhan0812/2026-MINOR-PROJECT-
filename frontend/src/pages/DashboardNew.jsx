import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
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
import { Brain, Target, TrendingUp, BookOpen, Sparkles, ChevronRight, Activity } from "lucide-react";
import api from "../services/api";
import { ErrorState, Modal } from "../components/ui.jsx";
import {
  EnhancedMetricCard,
  ProgressRing,
  InteractiveInsightCard,
  LoadingSkeleton,
  EmptyState,
} from "../components/enhanced-ui.jsx";
import RankingCard from "../components/RankingCard.jsx";
import Spatial3D from "../components/Spatial3D.jsx";

const chartTooltipStyle = {
  backgroundColor: "rgb(var(--color-surface-rgb))",
  border: "1px solid rgb(var(--color-line-rgb))",
  borderRadius: "12px",
  color: "rgb(var(--color-ink-rgb))",
  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
};

export default function DashboardNew() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [loadingRanking, setLoadingRanking] = useState(true);

  const loadRanking = () => {
    api
      .get("/ranking/me")
      .then((res) => setRanking(res.data))
      .catch(() => {})
      .finally(() => setLoadingRanking(false));
  };

  useEffect(() => {
    api
      .get("/dashboard/student")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Unable to load dashboard"));

    loadRanking();
    const handleFocus = () => loadRanking();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const handleToggleVisibility = async (isPublic) => {
    try {
      await api.patch("/ranking/visibility", { is_public: isPublic });
      setRanking((prev) => (prev ? { ...prev, is_public: isPublic } : prev));
    } catch {
      // Keep UI responsive; server state will resync on focus
    }
  };

  if (error) return <ErrorState message={error} />;
  if (!data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-56" />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <LoadingSkeleton className="h-32" />
          <LoadingSkeleton className="h-32" />
          <LoadingSkeleton className="h-32" />
          <LoadingSkeleton className="h-32" />
        </div>
      </div>
    );
  }

  const academic = data.academic;
  const empty = !academic.overall && academic.subjects.length === 0;
  const firstName = data.student?.name?.split(" ")[0] || "Student";

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      {/* Hero Section with Interactive 3D Mastery Prism */}
      <section className="glass-panel relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5">
              <Brain className="h-4 w-4 text-accent dark:text-teal-300" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
                Academic Intelligence
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Welcome back, {firstName}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {data.student?.department ? `${data.student.department} · Semester ${data.student.semester}. ` : ""}
              Your academic telemetry reveals performance patterns, hidden gaps, and prioritized next steps.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate("/app/diagnostics")}
                className="rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:from-teal-500 hover:to-cyan-500"
              >
                Run Diagnostic
              </button>
              <button
                type="button"
                onClick={() => navigate("/app/insights")}
                className="rounded-xl border border-line bg-canvas/80 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
              >
                Explore Grey Areas
              </button>
              <button
                type="button"
                onClick={() => navigate("/app/simulator")}
                className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-2.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 transition-colors hover:bg-indigo-500/20"
              >
                Digital Twin Simulator
              </button>
              <button
                type="button"
                onClick={() => navigate("/app/competitions")}
                className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-5 py-2.5 text-sm font-semibold text-amber-700 dark:text-amber-300 transition-colors hover:bg-amber-500/20"
              >
                Arenas &amp; Rewards
              </button>
            </div>
          </div>

          <div className="relative flex flex-col items-center lg:col-span-4">
            <div className="h-56 w-full max-w-[260px]">
              <Spatial3D variant="mastery" score={academic.overall || 75} className="h-full w-full" />
            </div>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
              3D Mastery Prism · Drag to Inspect
            </span>
          </div>
        </div>
      </section>

      {/* Key Metrics */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <EnhancedMetricCard
          label="Overall Performance"
          value={academic.overall != null ? `${academic.overall}%` : "—"}
          hint={academic.subjects.length ? `Across ${academic.subjects.length} subjects` : "No assessment data"}
          icon={TrendingUp}
          color="accent"
        />
        <EnhancedMetricCard
          label="Grey Areas Detected"
          value={data.intelligence.insight_count}
          hint={`${data.intelligence.areas_attention} need attention`}
          icon={Brain}
          color="amber"
        />
        <EnhancedMetricCard
          label="Active Goals"
          value={data.intelligence.active_goals}
          hint={`${data.intelligence.diagnostic_attempts} diagnostics completed`}
          icon={Target}
          color="primary"
        />
        <EnhancedMetricCard
          label="Priority Focus"
          value={data.intelligence.areas_attention}
          hint="Actionable insights"
          icon={Sparkles}
          color="emerald"
        />
      </div>

      {/* Department Ranking */}
      {!loadingRanking && ranking && <RankingCard ranking={ranking} onToggleVisibility={handleToggleVisibility} />}

      {empty ? (
        <EmptyState
          title="No assessment records yet"
          description="Complete a diagnostic assessment or wait for institutional records to unlock your full academic telemetry."
          icon={BookOpen}
          action={
            <button
              type="button"
              onClick={() => navigate("/app/diagnostics")}
              className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-accent-dark"
            >
              Take a Diagnostic Quiz
            </button>
          }
        />
      ) : (
        <>
          {/* Academic Overview */}
          <section className="card p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-ink">Academic Overview</h2>
              <p className="mt-1 text-sm text-muted">Subject averages calibrated from recorded assessments</p>
            </div>

            <div className="grid items-center gap-8 lg:grid-cols-3">
              <div className="flex items-center justify-center lg:col-span-1">
                {academic.overall != null && (
                  <ProgressRing
                    value={academic.overall}
                    size={180}
                    strokeWidth={12}
                    label="Overall Score"
                    sublabel={`${academic.subjects.length} subjects`}
                  />
                )}
              </div>

              <div className="lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-ink">Subject Performance</h3>
                  <span className="font-mono text-xs text-muted">{academic.subjects.length} total</span>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={academic.subjects}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity={0.55} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="subject"
                      tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }}
                      interval={0}
                      angle={-16}
                      textAnchor="end"
                      height={76}
                    />
                    <YAxis tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} domain={[0, 100]} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Bar dataKey="average" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Trends & Theory vs Practical */}
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="card p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-accent/15 p-2.5 text-accent dark:text-teal-300">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">Performance Trend</h3>
                  <p className="text-xs text-muted">Chronological assessment trajectory</p>
                </div>
              </div>
              {academic.trend.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={academic.trend}>
                    <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} />
                    <Tooltip contentStyle={chartTooltipStyle} />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="percent"
                      name="Score %"
                      stroke="#14b8a6"
                      strokeWidth={3}
                      dot={{ fill: "#14b8a6", r: 4 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[280px] items-center justify-center text-sm text-muted">
                  No dated assessments to plot
                </div>
              )}
            </section>

            <section className="card p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-indigo-500/15 p-2.5 text-indigo-600 dark:text-indigo-400">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">Theory vs Practical</h3>
                  <p className="text-xs text-muted">Balance across learning modes</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={academic.theory_practical}>
                  <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "rgb(var(--color-muted-rgb))" }} />
                  <Tooltip contentStyle={chartTooltipStyle} />
                  <Legend />
                  <Bar dataKey="theory" name="Theory" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="practical" name="Practical" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>

          {/* Latest Insights */}
          {data.insights.length > 0 && (
            <section>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">Latest Grey Areas</h2>
                  <p className="mt-1 text-sm text-muted">
                    {data.intelligence.insight_count} insights detected from your academic records
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("/app/insights")}
                  className="group flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-accent dark:text-teal-300 shadow-soft transition-all hover:border-accent"
                >
                  View All
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                {data.insights.slice(0, 4).map((insight) => (
                  <InteractiveInsightCard
                    key={insight.id}
                    insight={insight}
                    onExpand={() => setSelectedInsight(insight)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {/* Insight Detail Modal */}
      {selectedInsight && (
        <Modal title={selectedInsight.title} onClose={() => setSelectedInsight(null)}>
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-muted">{selectedInsight.explanation}</p>
            {selectedInsight.recommended_action && (
              <div className="rounded-xl border border-accent/25 bg-accent/10 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent dark:text-teal-300">
                  Recommended Action
                </p>
                <p className="mt-1 text-sm text-ink">{selectedInsight.recommended_action}</p>
              </div>
            )}
            {selectedInsight.evidence && (
              <div className="rounded-xl border border-line bg-canvas p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Evidence Snapshot</p>
                <pre className="overflow-x-auto font-mono text-xs text-ink">
                  {JSON.stringify(selectedInsight.evidence, null, 2)}
                </pre>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedInsight(null);
                  navigate("/app/insights");
                }}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark"
              >
                Manage in Grey Areas
              </button>
            </div>
          </div>
        </Modal>
      )}
    </motion.div>
  );
}
