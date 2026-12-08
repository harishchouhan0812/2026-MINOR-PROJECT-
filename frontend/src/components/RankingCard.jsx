import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Eye, EyeOff, TrendingUp, Award, Target, Zap, Medal, Crown, ChevronDown, ChevronUp } from "lucide-react";

export default function RankingCard({ ranking, onToggleVisibility }) {
  const [isPublic, setIsPublic] = useState(Boolean(ranking?.is_public));
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    setIsPublic(Boolean(ranking?.is_public));
  }, [ranking?.is_public]);

  if (!ranking) return null;

  const totalStudents = Math.max(1, Number(ranking.total_students) || 1);
  const rank = Number(ranking.rank) || 1;

  const handleToggle = async () => {
    const newState = !isPublic;
    setIsPublic(newState);
    if (onToggleVisibility) {
      await onToggleVisibility(newState);
    }
  };

  const percentile =
    ranking.percentile != null ? Number(ranking.percentile) : ((totalStudents - rank + 1) / totalStudents) * 100;

  const getRankColor = () => {
    if (percentile >= 90) return "emerald";
    if (percentile >= 75) return "blue";
    if (percentile >= 50) return "amber";
    return "slate";
  };

  const getRankIcon = (r) => {
    if (r === 1) return Crown;
    if (r <= 3) return Trophy;
    if (r <= 10) return Medal;
    return Award;
  };

  const color = getRankColor();
  const RankIcon = getRankIcon(rank);

  const colorClasses = {
    emerald: {
      bg: "bg-gradient-to-br from-emerald-500 to-teal-600",
      border: "border-emerald-500/30",
      gradient: "from-emerald-500/15 via-transparent to-transparent",
      text: "text-emerald-600 dark:text-emerald-400",
      badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25",
      light: "bg-emerald-500/10",
    },
    blue: {
      bg: "bg-gradient-to-br from-blue-500 to-indigo-600",
      border: "border-blue-500/30",
      gradient: "from-blue-500/15 via-transparent to-transparent",
      text: "text-blue-600 dark:text-blue-400",
      badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/25",
      light: "bg-blue-500/10",
    },
    amber: {
      bg: "bg-gradient-to-br from-amber-500 to-orange-600",
      border: "border-amber-500/30",
      gradient: "from-amber-500/15 via-transparent to-transparent",
      text: "text-amber-600 dark:text-amber-400",
      badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25",
      light: "bg-amber-500/10",
    },
    slate: {
      bg: "bg-gradient-to-br from-slate-600 to-slate-700",
      border: "border-line",
      gradient: "from-slate-500/10 via-transparent to-transparent",
      text: "text-ink",
      badge: "bg-canvas text-muted border-line",
      light: "bg-canvas",
    },
  };

  const classes = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-3xl border ${classes.border} bg-surface shadow-card`}
    >
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${classes.gradient}`} />

      <div className="relative z-10 p-6 md:p-8">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`rounded-2xl ${classes.bg} p-3 text-white shadow-soft`}>
              <RankIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-ink">Department Standing</h3>
              <p className="text-xs text-muted">
                {ranking.department || "Cohort"} · Privacy-controlled leaderboard
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggle}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-all ${
              isPublic
                ? classes.badge
                : "border-line bg-canvas text-muted hover:text-ink"
            }`}
          >
            {isPublic ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {isPublic ? "Public on Leaderboard" : "Hidden"}
          </button>
        </div>

        <div className="mb-5 grid gap-4 md:grid-cols-3">
          <div className={`flex flex-col items-center justify-center rounded-2xl border ${classes.border} ${classes.light} p-6`}>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted">Cohort Rank</span>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className={`font-display text-5xl font-bold tabular-nums ${classes.text}`}>#{rank}</span>
              <span className="text-lg font-medium tabular-nums text-muted">/{totalStudents}</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-canvas/70 p-6">
            <TrendingUp className="mb-2 h-6 w-6 text-indigo-500" />
            <span className="font-display text-4xl font-bold tabular-nums text-ink">{percentile.toFixed(0)}%</span>
            <span className="mt-1 text-xs font-medium text-muted">Percentile Standing</span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-canvas/70 p-6">
            <Zap className="mb-2 h-6 w-6 text-amber-500" />
            <span className="font-display text-4xl font-bold tabular-nums text-ink">{ranking.points ?? 0}</span>
            <span className="mt-1 text-xs font-medium text-muted">Engagement Points</span>
            <span className={`mt-2 rounded-full border px-3 py-0.5 text-[11px] font-semibold ${classes.badge}`}>
              Level {ranking.level || Math.floor((ranking.points || 0) / 100) + 1}
            </span>
          </div>
        </div>

        {showDetails && (
          <div className="mb-4 space-y-4 rounded-2xl border border-line bg-canvas/60 p-5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted">Benchmark Comparison</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Activities Logged</span>
                  <Target className="h-4 w-4 text-blue-500" />
                </div>
                <div className="font-display text-2xl font-bold tabular-nums text-ink">{ranking.activities_count || 0}</div>
                <div className="mt-1 text-xs text-muted">
                  Department average: {ranking.class_avg_activities ?? 0}
                </div>
              </div>

              <div className="rounded-xl border border-line bg-surface p-4">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">Goals Completed</span>
                  <Award className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="font-display text-2xl font-bold tabular-nums text-ink">{ranking.completed_goals || 0}</div>
                <div className="mt-1 text-xs text-muted">
                  Department average: {ranking.class_avg_goals ?? 0}
                </div>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-canvas/80 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-canvas"
        >
          {showDetails ? (
            <>
              Hide Benchmark Details <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Show Benchmark Details <ChevronDown className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
