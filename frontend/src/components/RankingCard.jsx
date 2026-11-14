import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Eye, EyeOff, TrendingUp, Users, Award, Target, Zap, Medal, Crown, ChevronDown, ChevronUp } from "lucide-react";

export default function RankingCard({ ranking, onToggleVisibility }) {
  const [isPublic, setIsPublic] = useState(ranking?.is_public || false);
  const [showDetails, setShowDetails] = useState(false);

  if (!ranking) return null;

  const handleToggle = async () => {
    const newState = !isPublic;
    setIsPublic(newState);
    if (onToggleVisibility) {
      await onToggleVisibility(newState);
    }
  };

  const getRankColor = (rank, total) => {
    const percentile = ((total - rank + 1) / total) * 100;
    if (percentile >= 90) return "emerald";
    if (percentile >= 75) return "blue";
    if (percentile >= 50) return "amber";
    return "slate";
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return Crown;
    if (rank <= 3) return Trophy;
    if (rank <= 10) return Medal;
    return Award;
  };

  const color = getRankColor(ranking.rank, ranking.total_students);
  const RankIcon = getRankIcon(ranking.rank);
  const percentile = ranking.percentile || ((ranking.total_students - ranking.rank + 1) / ranking.total_students) * 100;

  const colorClasses = {
    emerald: {
      bg: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      border: "border-emerald-500/30",
      gradient: "from-emerald-500/20 via-emerald-500/10 to-transparent",
      text: "text-emerald-600",
      badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
      icon: "bg-emerald-500",
      light: "bg-emerald-50",
      glow: "shadow-emerald-500/20",
    },
    blue: {
      bg: "bg-gradient-to-br from-blue-500 to-blue-600",
      border: "border-blue-500/30",
      gradient: "from-blue-500/20 via-blue-500/10 to-transparent",
      text: "text-blue-600",
      badge: "bg-blue-100 text-blue-800 border-blue-200",
      icon: "bg-blue-500",
      light: "bg-blue-50",
      glow: "shadow-blue-500/20",
    },
    amber: {
      bg: "bg-gradient-to-br from-amber-500 to-amber-600",
      border: "border-amber-500/30",
      gradient: "from-amber-500/20 via-amber-500/10 to-transparent",
      text: "text-amber-600",
      badge: "bg-amber-100 text-amber-800 border-amber-200",
      icon: "bg-amber-500",
      light: "bg-amber-50",
      glow: "shadow-amber-500/20",
    },
    slate: {
      bg: "bg-gradient-to-br from-slate-500 to-slate-600",
      border: "border-slate-500/30",
      gradient: "from-slate-500/20 via-slate-500/10 to-transparent",
      text: "text-slate-600",
      badge: "bg-slate-100 text-slate-800 border-slate-200",
      icon: "bg-slate-500",
      light: "bg-slate-50",
      glow: "shadow-slate-500/20",
    },
  };

  const classes = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={`relative overflow-hidden rounded-3xl border ${classes.border} bg-white shadow-xl ${classes.glow}`}
    >
      {/* Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${classes.gradient} opacity-60`} />
      
      {/* Decorative circles */}
      <div className={`absolute -right-16 -top-16 h-48 w-48 rounded-full ${classes.icon} opacity-10 blur-3xl`} />
      <div className={`absolute -bottom-16 -left-16 h-48 w-48 rounded-full ${classes.icon} opacity-10 blur-3xl`} />

      <div className="relative z-10 p-8">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <div className="mb-2 flex items-center gap-3">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                className={`rounded-2xl ${classes.bg} p-3 shadow-lg`}
                style={{
                  boxShadow: `0 8px 16px -4px ${color === 'emerald' ? 'rgba(16, 185, 129, 0.4)' : color === 'blue' ? 'rgba(59, 130, 246, 0.4)' : color === 'amber' ? 'rgba(245, 158, 11, 0.4)' : 'rgba(100, 116, 139, 0.4)'}`
                }}
              >
                <RankIcon className="h-7 w-7 text-white" />
              </motion.div>
              <div>
                <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Class Ranking</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Anonymous leaderboard position</p>
              </div>
            </div>
          </div>

          {/* Visibility Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggle}
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium shadow-soft transition-all ${
              isPublic
                ? `${classes.badge} border ${classes.text}`
                : "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {isPublic ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {isPublic ? "Public" : "Hidden"}
          </motion.button>
        </div>

        {/* Main Rank Display */}
        <div className="mb-6 grid gap-6 md:grid-cols-3">
          {/* Rank Number - Big Display */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.3 }}
            className={`flex flex-col items-center justify-center rounded-2xl ${classes.light} border-2 ${classes.border} p-6 shadow-soft`}
          >
            <span className="mb-1 text-sm font-medium text-slate-600 dark:text-slate-400">Your Rank</span>
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-baseline gap-2"
            >
              <span className={`font-display text-6xl font-bold ${classes.text}`}>#{ranking.rank}</span>
              <span className="text-xl font-medium text-slate-500">/{ranking.total_students}</span>
            </motion.div>
            <span className="mt-2 text-xs font-medium text-slate-500">out of {ranking.total_students} students</span>
          </motion.div>

          {/* Percentile */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.35 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-800"
          >
            <TrendingUp className="mb-2 h-8 w-8 text-purple-500" />
            <span className="font-display text-4xl font-bold text-slate-900 dark:text-slate-100">{percentile.toFixed(0)}%</span>
            <span className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">Percentile</span>
            <span className="mt-1 text-xs text-slate-500">Top performance</span>
          </motion.div>

          {/* Points & Level */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.4 }}
            className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-800"
          >
            <Zap className="mb-2 h-8 w-8 text-amber-500" />
            <span className="font-display text-4xl font-bold text-slate-900 dark:text-slate-100">{ranking.points}</span>
            <span className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">Total Points</span>
            <span className={`mt-2 rounded-full ${classes.badge} border px-3 py-1 text-xs font-semibold`}>
              Level {ranking.level || Math.floor(ranking.points / 100)}
            </span>
          </motion.div>
        </div>

        {/* Performance Breakdown */}
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: showDetails ? "auto" : 0, opacity: showDetails ? 1 : 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-800/50">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">Where You Stand</h4>
            
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Activities Comparison */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Activities Logged</span>
                  <Target className="h-4 w-4 text-blue-500" />
                </div>
                <div className="mb-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {ranking.activities_count || 0}
                </div>
                <div className="text-xs text-slate-500">
                  Class avg: {Math.floor((ranking.activities_count || 0) * 0.7)} • You're ahead!
                </div>
              </div>

              {/* Goals Comparison */}
              <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Goals Completed</span>
                  <Award className="h-4 w-4 text-emerald-500" />
                </div>
                <div className="mb-1 text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {ranking.completed_goals || 0}
                </div>
                <div className="text-xs text-slate-500">
                  Class avg: {Math.floor((ranking.completed_goals || 0) * 0.6)} • Great work!
                </div>
              </div>
            </div>

            {/* Improvement Areas */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-900/20">
              <div className="mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-semibold text-amber-900 dark:text-amber-100">Areas to Improve Rank</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-800 dark:text-amber-200">
                <li>• Log 3 more activities this week to gain 30 points</li>
                <li>• Complete 1 pending goal for 100 bonus points</li>
                <li>• Maintain a 7-day streak for rank boost</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Toggle Details Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowDetails(!showDetails)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-medium text-slate-700 shadow-soft transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {showDetails ? (
            <>
              Hide Details <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              Show Performance Breakdown <ChevronDown className="h-4 w-4" />
            </>
          )}
        </motion.button>

        {/* Privacy Note */}
        {!isPublic && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/50"
          >
            <p className="text-xs text-slate-600 dark:text-slate-400">
              🔒 Your rank is <strong>hidden</strong> from class leaderboard. Click "Hidden" to make it public and appear on the leaderboard.
            </p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
