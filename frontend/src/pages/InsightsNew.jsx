import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Brain,
  TrendingDown,
  BookOpen,
  Target,
  Users,
  ChevronDown,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";
import api from "../services/api";
import { ErrorState, Modal } from "../components/ui.jsx";
import { LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";

const categoryConfig = {
  academic_performance_gap: {
    icon: AlertTriangle,
    gradient: "from-amber-500/10 via-surface to-surface",
    border: "border-amber-500/25",
    badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    iconBg: "bg-amber-500",
  },
  performance_decline: {
    icon: TrendingDown,
    gradient: "from-red-500/10 via-surface to-surface",
    border: "border-red-500/25",
    badge: "bg-red-500/15 text-red-700 dark:text-red-300",
    iconBg: "bg-red-500",
  },
  theory_practical_gap: {
    icon: BookOpen,
    gradient: "from-blue-500/10 via-surface to-surface",
    border: "border-blue-500/25",
    badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    iconBg: "bg-blue-500",
  },
  topic_learning_gap: {
    icon: Target,
    gradient: "from-purple-500/10 via-surface to-surface",
    border: "border-purple-500/25",
    badge: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
    iconBg: "bg-purple-500",
  },
  consistency_gap: {
    icon: AlertCircle,
    gradient: "from-orange-500/10 via-surface to-surface",
    border: "border-orange-500/25",
    badge: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    iconBg: "bg-orange-500",
  },
  career_skill_gap: {
    icon: Users,
    gradient: "from-cyan-500/10 via-surface to-surface",
    border: "border-cyan-500/25",
    badge: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    iconBg: "bg-cyan-500",
  },
};

export default function InsightsNew() {
  const [insights, setInsights] = useState([]);
  const [expandedInsight, setExpandedInsight] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [challengeTarget, setChallengeTarget] = useState(null);
  const [challengeReason, setChallengeReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/insights")
      .then((res) => setInsights(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load insights"))
      .finally(() => setLoading(false));
  }, []);

  const handleMarkReviewed = async (insightId) => {
    setActionNotice("");
    try {
      const { data } = await api.patch(`/insights/${insightId}/status`, { status: "reviewed" });
      setInsights((prev) => prev.map((item) => (item.id === insightId ? data : item)));
      setActionNotice("Insight marked as reviewed.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update insight status");
    }
  };

  const submitChallenge = async (e) => {
    e.preventDefault();
    if (!challengeTarget || challengeReason.trim().length < 8) return;
    setSubmitting(true);
    try {
      const { data } = await api.post(`/insights/${challengeTarget.id}/challenge`, {
        reason: challengeReason.trim(),
      });
      setInsights((prev) => prev.map((item) => (item.id === challengeTarget.id ? data : item)));
      setChallengeTarget(null);
      setChallengeReason("");
      setActionNotice("Challenge recorded against insight.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to challenge insight");
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <ErrorState message={error} />;
  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const filteredInsights = filter === "all" ? insights : insights.filter((i) => i.priority === filter);

  const stats = {
    total: insights.length,
    high: insights.filter((i) => i.priority === "high").length,
    medium: insights.filter((i) => i.priority === "medium").length,
    low: insights.filter((i) => i.priority === "low").length,
  };

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Hero */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-purple-500/15 blur-3xl" />
        <div className="relative z-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-purple-500/25 bg-purple-500/10 px-3.5 py-1.5">
            <Brain className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-purple-600 dark:text-purple-400">
              Intelligence Explorer
            </span>
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Your Grey Areas</h1>
          <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
            Evidence-backed academic gaps detected across your assessments, topics, attendance, and target career skills.
          </p>
        </div>
      </section>

      {actionNotice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {actionNotice}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Insights" value={stats.total} accent="border-teal-500/25 from-teal-500/10" />
        <StatCard label="High Priority" value={stats.high} accent="border-red-500/25 from-red-500/10" />
        <StatCard label="Medium Priority" value={stats.medium} accent="border-amber-500/25 from-amber-500/10" />
        <StatCard label="Low Priority" value={stats.low} accent="border-line from-slate-500/10" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        {["all", "high", "medium", "low"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              filter === f
                ? "bg-accent text-white shadow-glow"
                : "border border-line bg-surface text-muted hover:border-accent/40 hover:text-ink"
            }`}
          >
            {f === "all" ? "All Insights" : `${f.charAt(0).toUpperCase()}${f.slice(1)} Priority`}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredInsights.length === 0 ? (
        <EmptyState
          icon={Brain}
          title="No insights match your filter"
          description="Try switching priority filters or check back after completing more assessments."
        />
      ) : (
        <div className="space-y-4">
          {filteredInsights.map((insight) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              isExpanded={expandedInsight === insight.id}
              onToggle={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
              onMarkReviewed={() => handleMarkReviewed(insight.id)}
              onChallenge={() => {
                setChallengeTarget(insight);
                setChallengeReason(insight.challenge_reason || "");
              }}
            />
          ))}
        </div>
      )}

      {challengeTarget && (
        <Modal title="Challenge Insight" onClose={() => setChallengeTarget(null)}>
          <form onSubmit={submitChallenge} className="space-y-4">
            <p className="text-sm text-muted">
              Explain why <strong className="text-ink">{challengeTarget.title}</strong> is inaccurate or does not reflect your context (minimum 8 characters).
            </p>
            <textarea
              required
              minLength={8}
              rows={4}
              value={challengeReason}
              onChange={(e) => setChallengeReason(e.target.value)}
              placeholder="Provide supporting context..."
              className="w-full rounded-xl border border-line bg-canvas p-3 text-sm text-ink focus:border-accent focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setChallengeTarget(null)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || challengeReason.trim().length < 8}
                className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
              >
                {submitting ? "Submitting…" : "Submit Challenge"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br via-surface to-surface p-5 shadow-card ${accent}`}>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
    </div>
  );
}

function InsightCard({ insight, isExpanded, onToggle, onMarkReviewed, onChallenge }) {
  const config = categoryConfig[insight.category] || categoryConfig.academic_performance_gap;
  const Icon = config.icon;

  const priorityColors = {
    high: "bg-red-500/15 text-red-700 dark:text-red-300",
    medium: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    low: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  };

  const confidenceColors = {
    high: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    medium: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    low: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  };

  return (
    <div className={`overflow-hidden rounded-2xl border bg-gradient-to-br shadow-card transition-all ${config.gradient} ${config.border}`}>
      <button type="button" onClick={onToggle} className="flex w-full items-start gap-4 p-6 text-left">
        <div className={`rounded-xl p-3 text-white shadow-soft ${config.iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${config.badge}`}>
              {insight.category.replaceAll("_", " ")}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${priorityColors[insight.priority] || priorityColors.low}`}>
              {insight.priority} priority
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${confidenceColors[insight.confidence] || confidenceColors.low}`}>
              {insight.confidence} evidence
            </span>
            <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 font-mono text-[11px] uppercase text-muted">
              {insight.status}
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-ink">{insight.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{insight.explanation}</p>
        </div>

        <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} transition={{ duration: 0.25 }} className="mt-1 shrink-0">
          <ChevronDown className="h-5 w-5 text-muted" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-line bg-canvas/60 p-6">
              {insight.evidence && (
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4 text-accent dark:text-teal-400" />
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Supporting Evidence</h4>
                  </div>
                  <div className="rounded-xl border border-line bg-surface p-4">
                    <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-xs text-ink">
                      {JSON.stringify(insight.evidence, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {insight.recommended_action && (
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <Target className="h-4 w-4 text-accent dark:text-teal-400" />
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-ink">Recommended Action</h4>
                  </div>
                  <div className="rounded-xl border border-accent/25 bg-accent/10 p-4">
                    <p className="text-sm leading-relaxed text-ink">{insight.recommended_action}</p>
                  </div>
                </div>
              )}

              {insight.challenge_reason && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">Challenge Note</p>
                  <p className="mt-1 text-sm text-ink">{insight.challenge_reason}</p>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Detected</p>
                  <p className="mt-1 text-sm font-medium text-ink">
                    {insight.detected_at ? new Date(insight.detected_at).toLocaleDateString() : "—"}
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-surface p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Status</p>
                  <p className="mt-1 text-sm font-medium capitalize text-ink">{insight.status}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {insight.status !== "reviewed" && (
                  <button
                    type="button"
                    onClick={onMarkReviewed}
                    className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-soft transition-all hover:bg-accent-dark"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Mark as Reviewed
                  </button>
                )}
                <button
                  type="button"
                  onClick={onChallenge}
                  className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-muted transition-all hover:border-amber-500/40 hover:text-ink"
                >
                  <AlertCircle className="h-4 w-4" />
                  Challenge Insight
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
