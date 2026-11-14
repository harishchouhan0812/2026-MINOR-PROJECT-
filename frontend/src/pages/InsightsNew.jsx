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
  ChevronRight,
  X,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";
import api from "../services/api";
import { ErrorState, LoadingState } from "../components/ui.jsx";
import { LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";

const categoryConfig = {
  academic_performance_gap: {
    icon: AlertTriangle,
    color: "amber",
    gradient: "from-amber-500/10 to-amber-500/5",
    border: "border-amber-500/20",
    badge: "bg-amber-100 text-amber-800",
    iconBg: "bg-amber-500",
  },
  performance_decline: {
    icon: TrendingDown,
    color: "red",
    gradient: "from-red-500/10 to-red-500/5",
    border: "border-red-500/20",
    badge: "bg-red-100 text-red-800",
    iconBg: "bg-red-500",
  },
  theory_practical_gap: {
    icon: BookOpen,
    color: "blue",
    gradient: "from-blue-500/10 to-blue-500/5",
    border: "border-blue-500/20",
    badge: "bg-blue-100 text-blue-800",
    iconBg: "bg-blue-500",
  },
  topic_learning_gap: {
    icon: Target,
    color: "purple",
    gradient: "from-purple-500/10 to-purple-500/5",
    border: "border-purple-500/20",
    badge: "bg-purple-100 text-purple-800",
    iconBg: "bg-purple-500",
  },
  consistency_gap: {
    icon: AlertCircle,
    color: "orange",
    gradient: "from-orange-500/10 to-orange-500/5",
    border: "border-orange-500/20",
    badge: "bg-orange-100 text-orange-800",
    iconBg: "bg-orange-500",
  },
  career_skill_gap: {
    icon: Users,
    color: "cyan",
    gradient: "from-cyan-500/10 to-cyan-500/5",
    border: "border-cyan-500/20",
    badge: "bg-cyan-100 text-cyan-800",
    iconBg: "bg-cyan-500",
  },
};

export default function InsightsNew() {
  const [insights, setInsights] = useState([]);
  const [expandedInsight, setExpandedInsight] = useState(null);
  const [filter, setFilter] = useState("all");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/insights")
      .then((res) => {
        setInsights(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.detail || "Failed to load insights");
        setLoading(false);
      });
  }, []);

  if (error) return <ErrorState message={error} />;
  if (loading) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <LoadingSkeleton className="h-96" />
    </div>
  );

  const filteredInsights = filter === "all" 
    ? insights 
    : insights.filter(i => i.priority === filter);

  const stats = {
    total: insights.length,
    high: insights.filter(i => i.priority === "high").length,
    medium: insights.filter(i => i.priority === "medium").length,
    low: insights.filter(i => i.priority === "low").length,
  };

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 via-white to-purple-500/5 p-8 shadow-soft-lg">
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-500/20 bg-white px-4 py-2 shadow-soft"
            >
              <Brain className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-semibold text-purple-600">INTELLIGENCE EXPLORER</span>
            </motion.div>
            <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
              Your Grey Areas
            </h1>
            <p className="max-w-2xl text-lg text-muted">
              Discover overlooked gaps in your academic journey. Each insight is backed by real data 
              and designed to help you improve strategically.
            </p>
          </div>
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
        </div>
      </motion.section>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Insights"
          value={stats.total}
          color="from-accent/10 to-accent/5"
          border="border-accent/20"
          delay={0.1}
        />
        <StatCard
          label="High Priority"
          value={stats.high}
          color="from-red-500/10 to-red-500/5"
          border="border-red-500/20"
          delay={0.15}
        />
        <StatCard
          label="Medium Priority"
          value={stats.medium}
          color="from-amber-500/10 to-amber-500/5"
          border="border-amber-500/20"
          delay={0.2}
        />
        <StatCard
          label="Low Priority"
          value={stats.low}
          color="from-gray-500/10 to-gray-500/5"
          border="border-gray-500/20"
          delay={0.25}
        />
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-wrap gap-3"
      >
        {["all", "high", "medium", "low"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-xl px-5 py-2.5 text-sm font-medium transition-all ${
              filter === f
                ? "bg-accent text-white shadow-glow"
                : "border border-line bg-white text-muted hover:border-accent/30 hover:bg-accent/5"
            }`}
          >
            {f === "all" ? "All Insights" : `${f.charAt(0).toUpperCase()}${f.slice(1)} Priority`}
          </button>
        ))}
      </motion.div>

      {/* Insights List */}
      {filteredInsights.length === 0 ? (
        <EmptyState
          icon={Brain}
          title="No insights match your filter"
          description="Try adjusting your filters or check back later as we analyze your academic data."
        />
      ) : (
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {filteredInsights.map((insight, index) => (
            <InsightCard
              key={insight.id}
              insight={insight}
              isExpanded={expandedInsight === insight.id}
              onToggle={() => setExpandedInsight(expandedInsight === insight.id ? null : insight.id)}
              delay={0.5 + index * 0.05}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, color, border, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className={`rounded-2xl border bg-gradient-to-br p-6 shadow-soft ${color} ${border}`}
    >
      <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
      <p className="mt-2 font-display text-4xl font-bold text-ink">{value}</p>
    </motion.div>
  );
}

function InsightCard({ insight, isExpanded, onToggle, delay }) {
  const config = categoryConfig[insight.category] || categoryConfig.academic_performance_gap;
  const Icon = config.icon;

  const priorityColors = {
    high: "bg-red-100 text-red-800",
    medium: "bg-amber-100 text-amber-800",
    low: "bg-gray-100 text-gray-800",
  };

  const confidenceColors = {
    high: "bg-emerald-100 text-emerald-800",
    medium: "bg-blue-100 text-blue-800",
    low: "bg-gray-100 text-gray-800",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="group"
    >
      <div
        className={`overflow-hidden rounded-2xl border bg-gradient-to-br shadow-soft transition-all duration-300 hover:shadow-soft-lg ${config.gradient} ${config.border}`}
      >
        {/* Header - Always Visible */}
        <button
          onClick={onToggle}
          className="flex w-full items-start gap-4 p-6 text-left transition-all"
        >
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className={`rounded-xl p-3 text-white shadow-soft ${config.iconBg}`}
          >
            <Icon className="h-6 w-6" />
          </motion.div>

          <div className="flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${config.badge}`}>
                {insight.category.replaceAll("_", " ")}
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorityColors[insight.priority]}`}>
                {insight.priority} priority
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${confidenceColors[insight.confidence]}`}>
                {insight.confidence} evidence
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink">{insight.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{insight.explanation}</p>
          </div>

          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="mt-2 flex-shrink-0"
          >
            <ChevronDown className="h-5 w-5 text-muted" />
          </motion.div>
        </button>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="border-t border-ink/5 bg-white/50 p-6">
                {/* Evidence */}
                {insight.supporting_evidence && (
                  <div className="mb-6">
                    <div className="mb-3 flex items-center gap-2">
                      <Info className="h-5 w-5 text-accent" />
                      <h4 className="font-semibold text-ink">Supporting Evidence</h4>
                    </div>
                    <div className="rounded-xl bg-white p-4 shadow-inner-soft">
                      <pre className="whitespace-pre-wrap text-sm text-muted">
                        {JSON.stringify(insight.supporting_evidence, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {/* Recommended Action */}
                {insight.recommended_action && (
                  <div className="mb-6">
                    <div className="mb-3 flex items-center gap-2">
                      <Target className="h-5 w-5 text-accent" />
                      <h4 className="font-semibold text-ink">Recommended Action</h4>
                    </div>
                    <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
                      <p className="text-sm leading-relaxed text-ink">{insight.recommended_action}</p>
                    </div>
                  </div>
                )}

                {/* Metadata */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-canvas p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">Detected</p>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {new Date(insight.detected_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="rounded-xl bg-canvas p-4">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted">Status</p>
                    <p className="mt-1 text-sm font-medium text-ink capitalize">{insight.status}</p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap gap-3">
                  <button className="flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow">
                    <CheckCircle className="h-4 w-4" />
                    Mark as Reviewed
                  </button>
                  <button className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2 text-sm font-medium text-muted shadow-soft transition-all hover:border-accent/30 hover:text-accent">
                    <AlertCircle className="h-4 w-4" />
                    Challenge Insight
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
