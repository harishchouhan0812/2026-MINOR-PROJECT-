import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Sparkles, Award, Flame } from "lucide-react";

export function EnhancedMetricCard({ label, value, hint, trend, icon: Icon, color = "accent" }) {
  const colorClasses = {
    accent: "from-teal-500/10 via-surface to-surface border-teal-500/20 dark:from-teal-500/15",
    primary: "from-cyan-500/10 via-surface to-surface border-cyan-500/20 dark:from-cyan-500/15",
    amber: "from-amber-500/10 via-surface to-surface border-amber-500/20 dark:from-amber-500/15",
    emerald: "from-emerald-500/10 via-surface to-surface border-emerald-500/20 dark:from-emerald-500/15",
  };

  const iconColorClasses = {
    accent: "text-teal-600 dark:text-teal-400 bg-teal-500/10 border-teal-500/20",
    primary: "text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    amber: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    emerald: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden"
    >
      <div
        className={`relative rounded-2xl border bg-gradient-to-br p-6 shadow-card transition-all duration-300 group-hover:shadow-soft-lg ${colorClasses[color] || colorClasses.accent}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <motion.p
                className="font-display text-4xl font-bold tracking-tight tabular-nums text-ink"
                initial={{ scale: 0.92 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 220 }}
              >
                {value ?? "—"}
              </motion.p>
              {trend !== undefined && trend !== null && <TrendIndicator value={trend} />}
            </div>
            {hint && <p className="mt-2 text-xs font-medium text-muted">{hint}</p>}
          </div>
          {Icon && (
            <motion.div
              whileHover={{ scale: 1.08, rotate: 4 }}
              className={`rounded-xl border p-3 ${iconColorClasses[color] || iconColorClasses.accent}`}
            >
              <Icon className="h-5 w-5" />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TrendIndicator({ value }) {
  if (value > 0) {
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        <TrendingUp className="h-3.5 w-3.5" />
        +{value}%
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
        <TrendingDown className="h-3.5 w-3.5" />
        {value}%
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-xs font-medium text-muted">
      <Minus className="h-3.5 w-3.5" />
      {value}%
    </span>
  );
}

export function ProgressRing({ value, size = 140, strokeWidth = 10, label, sublabel }) {
  const safeVal = Math.max(0, Math.min(100, Number(value) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (safeVal / 100) * circumference;

  const getColor = (val) => {
    if (val >= 80) return "#10b981";
    if (val >= 60) return "#14b8a6";
    if (val >= 40) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <motion.div
      className="relative flex flex-col items-center gap-3"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90 transform" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getColor(safeVal)}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-bold tabular-nums text-ink">{safeVal}%</span>
        </div>
      </div>
      {label && (
        <div className="text-center">
          <p className="text-sm font-semibold text-ink">{label}</p>
          {sublabel && <p className="text-xs text-muted">{sublabel}</p>}
        </div>
      )}
    </motion.div>
  );
}

export function InteractiveInsightCard({ insight, onExpand }) {
  const categoryColors = {
    academic_performance_gap: {
      bg: "from-amber-500/10 via-surface to-surface",
      border: "border-amber-500/25",
      badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    },
    performance_decline: {
      bg: "from-red-500/10 via-surface to-surface",
      border: "border-red-500/25",
      badge: "bg-red-500/15 text-red-700 dark:text-red-300",
    },
    theory_practical_gap: {
      bg: "from-blue-500/10 via-surface to-surface",
      border: "border-blue-500/25",
      badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
    },
    topic_learning_gap: {
      bg: "from-purple-500/10 via-surface to-surface",
      border: "border-purple-500/25",
      badge: "bg-purple-500/15 text-purple-700 dark:text-purple-300",
    },
    consistency_gap: {
      bg: "from-orange-500/10 via-surface to-surface",
      border: "border-orange-500/25",
      badge: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
    },
    career_skill_gap: {
      bg: "from-cyan-500/10 via-surface to-surface",
      border: "border-cyan-500/25",
      badge: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300",
    },
  };

  const colors = categoryColors[insight.category] || categoryColors.academic_performance_gap;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      onClick={onExpand}
      className="group w-full text-left"
    >
      <div
        className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-card transition-all duration-300 group-hover:shadow-soft-lg ${colors.bg} ${colors.border}`}
      >
        <div className="flex items-start gap-4">
          <div className="rounded-xl border border-line bg-canvas p-3">
            <Sparkles className="h-5 w-5 text-accent dark:text-teal-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${colors.badge}`}>
                {insight.category.replaceAll("_", " ")}
              </span>
              <span className="rounded-full border border-line bg-canvas px-2.5 py-1 text-[11px] font-medium text-muted">
                {insight.confidence} evidence
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase ${
                  insight.priority === "high"
                    ? "bg-red-500/15 text-red-700 dark:text-red-300"
                    : insight.priority === "medium"
                    ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "bg-slate-500/15 text-slate-700 dark:text-slate-300"
                }`}
              >
                {insight.priority}
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-ink">{insight.title}</h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{insight.explanation}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-accent dark:text-teal-400">
              <span>Inspect evidence</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
          </div>
        </div>
      </div>
    </motion.button>
  );
}

export function AchievementBadge({ title, description, icon: Icon = Award, earned = false, progress = 0, color = "accent" }) {
  const colorClasses = {
    accent: {
      bg: "from-teal-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-teal-500 to-teal-600",
      border: "border-teal-500/35",
      text: "text-teal-700 dark:text-teal-300",
      progress: "bg-teal-500",
      checkmark: "bg-teal-500",
    },
    purple: {
      bg: "from-purple-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-purple-500 to-purple-600",
      border: "border-purple-500/35",
      text: "text-purple-700 dark:text-purple-300",
      progress: "bg-purple-500",
      checkmark: "bg-purple-500",
    },
    amber: {
      bg: "from-amber-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-amber-500 to-amber-600",
      border: "border-amber-500/35",
      text: "text-amber-700 dark:text-amber-300",
      progress: "bg-amber-500",
      checkmark: "bg-amber-500",
    },
    emerald: {
      bg: "from-emerald-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      border: "border-emerald-500/35",
      text: "text-emerald-700 dark:text-emerald-300",
      progress: "bg-emerald-500",
      checkmark: "bg-emerald-500",
    },
    blue: {
      bg: "from-blue-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-blue-500 to-blue-600",
      border: "border-blue-500/35",
      text: "text-blue-700 dark:text-blue-300",
      progress: "bg-blue-500",
      checkmark: "bg-blue-500",
    },
    rose: {
      bg: "from-rose-500/15 via-surface to-surface",
      icon: "bg-gradient-to-br from-rose-500 to-rose-600",
      border: "border-rose-500/35",
      text: "text-rose-700 dark:text-rose-300",
      progress: "bg-rose-500",
      checkmark: "bg-rose-500",
    },
  };

  const classes = colorClasses[color] || colorClasses.accent;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -3 }}
      className={`group relative overflow-hidden rounded-2xl border p-6 transition-all duration-300 ${
        earned
          ? `${classes.border} bg-gradient-to-br ${classes.bg} shadow-soft-lg`
          : "border-line bg-surface shadow-card"
      }`}
    >
      <div className="relative z-10 flex items-start gap-4">
        <div
          className={`rounded-xl p-3.5 shadow-soft ${
            earned ? `${classes.icon} text-white` : "bg-canvas text-muted"
          }`}
        >
          <Icon className="h-7 w-7" strokeWidth={2.2} />
        </div>

        <div className="min-w-0 flex-1 pr-6">
          <h4 className={`font-display text-base font-bold ${earned ? classes.text : "text-ink"}`}>{title}</h4>
          <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>

          {!earned && (
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted">
                <span>Progress</span>
                <span className="tabular-nums">{Math.round(progress)}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-canvas">
                <motion.div
                  className={`h-full rounded-full ${classes.progress}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {earned && (
        <div className={`absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full ${classes.checkmark} text-white shadow-soft`}>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </motion.div>
  );
}

export function StreakCounter({ count, label = "Day Streak" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-2xl border border-orange-500/25 bg-gradient-to-br from-orange-500/10 via-surface to-surface p-6 shadow-card"
    >
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 p-3 text-white shadow-soft">
          <Flame className="h-7 w-7" />
        </div>
        <div>
          <p className="font-display text-4xl font-bold tabular-nums text-ink">{count}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

export function LoadingSkeleton({ className = "h-32" }) {
  return <div className={`animate-pulse rounded-2xl border border-line bg-surface/70 ${className}`} />;
}

export function EmptyState({ icon: Icon = Sparkles, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-3xl border border-line bg-surface p-12 text-center shadow-card"
    >
      <div className="mb-5 rounded-2xl border border-accent/20 bg-accent/10 p-5">
        <Icon className="h-10 w-10 text-accent dark:text-teal-400" />
      </div>
      <h3 className="mb-2 font-display text-xl font-bold text-ink">{title}</h3>
      <p className="mb-6 max-w-md text-sm text-muted">{description}</p>
      {action}
    </motion.div>
  );
}
