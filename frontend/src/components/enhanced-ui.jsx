import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Sparkles, Target, Award, Zap, Flame } from "lucide-react";

// Animated Metric Card with Visual Identity
export function EnhancedMetricCard({ label, value, hint, trend, icon: Icon, color = "accent" }) {
  const colorClasses = {
    accent: "from-accent/10 to-accent/5 border-accent/20",
    primary: "from-primary-500/10 to-primary-500/5 border-primary-500/20",
    amber: "from-amber-500/10 to-amber-500/5 border-amber-500/20",
    emerald: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20",
  };

  const iconColorClasses = {
    accent: "text-accent",
    primary: "text-primary-500",
    amber: "text-amber-500",
    emerald: "text-emerald-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden"
    >
      <div className={`relative rounded-2xl border bg-gradient-to-br p-6 shadow-soft transition-all duration-300 group-hover:shadow-soft-lg ${colorClasses[color]}`}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wider text-muted">{label}</p>
            <div className="mt-3 flex items-baseline gap-2">
              <motion.p 
                className="font-display text-4xl font-bold text-ink"
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
              >
                {value ?? "—"}
              </motion.p>
              {trend && <TrendIndicator value={trend} />}
            </div>
            {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
          </div>
          {Icon && (
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className={`rounded-xl bg-white p-3 shadow-soft ${iconColorClasses[color]}`}
            >
              <Icon className="h-6 w-6" />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Trend Indicator
function TrendIndicator({ value }) {
  if (value > 0) {
    return (
      <span className="flex items-center gap-1 text-sm font-medium text-emerald-600">
        <TrendingUp className="h-4 w-4" />
        +{value}%
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className="flex items-center gap-1 text-sm font-medium text-red-600">
        <TrendingDown className="h-4 w-4" />
        {value}%
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 text-sm font-medium text-muted">
      <Minus className="h-4 w-4" />
      {value}%
    </span>
  );
}

// Interactive Progress Ring
export function ProgressRing({ value, size = 120, strokeWidth = 8, label, sublabel }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  const getColor = (val) => {
    if (val >= 80) return "#10b981";
    if (val >= 60) return "#0f766e";
    if (val >= 40) return "#f59e0b";
    return "#ef4444";
  };

  return (
    <motion.div 
      className="relative flex flex-col items-center gap-3"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200 }}
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="rotate-[-90deg] transform" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E4E9EF"
            strokeWidth={strokeWidth}
            fill="none"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getColor(value)}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeInOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            className="font-display text-2xl font-bold text-ink"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {value}%
          </motion.span>
        </div>
      </div>
      {label && (
        <div className="text-center">
          <p className="text-sm font-medium text-ink">{label}</p>
          {sublabel && <p className="text-xs text-muted">{sublabel}</p>}
        </div>
      )}
    </motion.div>
  );
}

// Interactive Insight Card
export function InteractiveInsightCard({ insight, onExpand }) {
  const categoryColors = {
    academic_performance_gap: { bg: "from-amber-500/10 to-amber-500/5", border: "border-amber-500/20", badge: "bg-amber-100 text-amber-800" },
    performance_decline: { bg: "from-red-500/10 to-red-500/5", border: "border-red-500/20", badge: "bg-red-100 text-red-800" },
    theory_practical_gap: { bg: "from-blue-500/10 to-blue-500/5", border: "border-blue-500/20", badge: "bg-blue-100 text-blue-800" },
    topic_learning_gap: { bg: "from-purple-500/10 to-purple-500/5", border: "border-purple-500/20", badge: "bg-purple-100 text-purple-800" },
    consistency_gap: { bg: "from-orange-500/10 to-orange-500/5", border: "border-orange-500/20", badge: "bg-orange-100 text-orange-800" },
    career_skill_gap: { bg: "from-cyan-500/10 to-cyan-500/5", border: "border-cyan-500/20", badge: "bg-cyan-100 text-cyan-800" },
  };

  const colors = categoryColors[insight.category] || categoryColors.academic_performance_gap;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="group cursor-pointer"
      onClick={onExpand}
    >
      <div className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br p-6 shadow-soft transition-all duration-300 group-hover:shadow-soft-lg ${colors.bg} ${colors.border}`}>
        <div className="flex items-start gap-4">
          <motion.div
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="rounded-xl bg-white p-3 shadow-soft"
          >
            <Sparkles className="h-5 w-5 text-accent" />
          </motion.div>
          <div className="flex-1">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${colors.badge}`}>
                {insight.category.replaceAll("_", " ")}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-muted shadow-soft">
                {insight.confidence} evidence
              </span>
              <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                insight.priority === "high" ? "bg-red-100 text-red-800" :
                insight.priority === "medium" ? "bg-amber-100 text-amber-800" :
                "bg-gray-100 text-gray-800"
              }`}>
                {insight.priority} priority
              </span>
            </div>
            <h3 className="font-display text-xl font-bold text-ink">{insight.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{insight.explanation}</p>
            <div className="mt-4 flex items-center gap-2 text-sm font-medium text-accent">
              <span>Explore details</span>
              <motion.span
                animate={{ x: [0, 4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
              >
                →
              </motion.span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Enhanced 3D Achievement Badge
export function AchievementBadge({ title, description, icon: Icon = Award, earned = false, progress = 0, color = "accent" }) {
  const colorClasses = {
    accent: {
      bg: "from-teal-500/20 to-teal-600/10",
      icon: "bg-gradient-to-br from-teal-500 to-teal-600",
      border: "border-teal-500/30",
      text: "text-teal-700",
      progress: "bg-teal-500",
      glow: "shadow-teal-500/30",
      checkmark: "bg-teal-500",
    },
    purple: {
      bg: "from-purple-500/20 to-purple-600/10",
      icon: "bg-gradient-to-br from-purple-500 to-purple-600",
      border: "border-purple-500/30",
      text: "text-purple-700",
      progress: "bg-purple-500",
      glow: "shadow-purple-500/30",
      checkmark: "bg-purple-500",
    },
    amber: {
      bg: "from-amber-500/20 to-amber-600/10",
      icon: "bg-gradient-to-br from-amber-500 to-amber-600",
      border: "border-amber-500/30",
      text: "text-amber-700",
      progress: "bg-amber-500",
      glow: "shadow-amber-500/30",
      checkmark: "bg-amber-500",
    },
    emerald: {
      bg: "from-emerald-500/20 to-emerald-600/10",
      icon: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      border: "border-emerald-500/30",
      text: "text-emerald-700",
      progress: "bg-emerald-500",
      glow: "shadow-emerald-500/30",
      checkmark: "bg-emerald-500",
    },
    blue: {
      bg: "from-blue-500/20 to-blue-600/10",
      icon: "bg-gradient-to-br from-blue-500 to-blue-600",
      border: "border-blue-500/30",
      text: "text-blue-700",
      progress: "bg-blue-500",
      glow: "shadow-blue-500/30",
      checkmark: "bg-blue-500",
    },
    rose: {
      bg: "from-rose-500/20 to-rose-600/10",
      icon: "bg-gradient-to-br from-rose-500 to-rose-600",
      border: "border-rose-500/30",
      text: "text-rose-700",
      progress: "bg-rose-500",
      glow: "shadow-rose-500/30",
      checkmark: "bg-rose-500",
    },
  };

  const classes = colorClasses[color] || colorClasses.accent;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      whileHover={{ scale: earned ? 1.05 : 1.02, y: -4 }}
      transition={{ duration: 0.3 }}
      className={`group relative overflow-hidden rounded-3xl border-2 p-6 transition-all duration-300 ${
        earned 
          ? `${classes.border} bg-gradient-to-br ${classes.bg} shadow-xl ${classes.glow}` 
          : "border-slate-200 bg-white shadow-soft hover:shadow-lg dark:border-slate-700 dark:bg-slate-800"
      }`}
      style={{
        transform: earned ? "translateZ(20px)" : "none",
        transformStyle: "preserve-3d",
      }}
    >
      {/* Shiny overlay effect */}
      {earned && (
        <motion.div
          className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0"
          animate={{
            x: ["-100%", "100%"],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            repeatDelay: 5,
            ease: "linear",
          }}
        />
      )}

      <div className="relative z-10 flex items-start gap-4">
        <motion.div
          animate={earned ? { 
            rotate: [0, -5, 5, -5, 0],
            scale: [1, 1.1, 1],
          } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={`relative rounded-2xl p-4 shadow-lg ${
            earned 
              ? `${classes.icon} text-white` 
              : "bg-slate-100 text-slate-400 dark:bg-slate-700 dark:text-slate-500"
          }`}
          style={{
            boxShadow: earned ? `0 8px 16px -4px ${color === 'accent' ? 'rgba(20, 184, 166, 0.5)' : 'rgba(0,0,0,0.3)'}` : undefined,
          }}
        >
          <Icon className="h-8 w-8" strokeWidth={2.5} />
          
          {/* 3D effect layers */}
          {earned && (
            <>
              <div className="absolute inset-0 rounded-2xl bg-white/20" style={{ transform: "translateZ(-2px)" }} />
              <div className="absolute inset-0 rounded-2xl bg-white/10" style={{ transform: "translateZ(-4px)" }} />
            </>
          )}
        </motion.div>

        <div className="flex-1">
          <h4 className={`font-display text-lg font-bold ${
            earned ? classes.text : "text-slate-500 dark:text-slate-400"
          }`}>
            {title}
          </h4>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{description}</p>
          
          {!earned && progress > 0 && (
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span>Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="relative h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <motion.div
                  className={`absolute h-full ${classes.progress} rounded-full shadow-inner`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
                />
                {/* Shimmer effect on progress bar */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{
                    x: ["-100%", "200%"],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Earned checkmark badge */}
      {earned && (
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.4 }}
          className="absolute right-4 top-4"
        >
          <div className={`flex h-10 w-10 items-center justify-center rounded-full ${classes.checkmark} text-white shadow-xl`}
            style={{
              boxShadow: `0 4px 12px ${color === 'accent' ? 'rgba(20, 184, 166, 0.5)' : 'rgba(0,0,0,0.3)'}`,
            }}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

// Streak Counter
export function StreakCounter({ count, label = "Day Streak" }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-orange-500/5 p-6 shadow-soft"
    >
      <div className="flex items-center gap-4">
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 2,
            repeatDelay: 3,
          }}
          className="rounded-xl bg-orange-500 p-3 text-white shadow-glow"
        >
          <Flame className="h-8 w-8" />
        </motion.div>
        <div>
          <motion.p 
            className="font-display text-4xl font-bold text-ink"
            key={count}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
          >
            {count}
          </motion.p>
          <p className="text-sm font-medium text-muted">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

// Loading Skeleton
export function LoadingSkeleton({ className = "h-32" }) {
  return (
    <div className={`animate-pulse rounded-2xl bg-gradient-to-r from-canvas via-white to-canvas bg-[length:200%_100%] ${className}`} style={{ animation: "shimmer 2s infinite linear" }} />
  );
}

// Empty State
export function EmptyState({ icon: Icon = Sparkles, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center rounded-2xl border border-line bg-white p-12 text-center shadow-soft"
    >
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ repeat: Infinity, duration: 3 }}
        className="mb-6 rounded-full bg-accent-soft p-6"
      >
        <Icon className="h-12 w-12 text-accent" />
      </motion.div>
      <h3 className="mb-2 font-display text-xl font-bold text-ink">{title}</h3>
      <p className="mb-6 max-w-md text-muted">{description}</p>
      {action}
    </motion.div>
  );
}
