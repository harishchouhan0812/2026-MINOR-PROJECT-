import { motion } from "framer-motion";
import { Award, TrendingUp, Zap } from "lucide-react";

export default function PointsDisplay({ points = 0, level = 1 }) {
  const step = 150;
  const currentLevelPoints = (level - 1) * step;
  const nextLevelPoints = level * step;
  const pointsInLevel = Math.max(0, points - currentLevelPoints);
  const pointsToNext = Math.max(0, nextLevelPoints - points);
  const progress = Math.min(100, (pointsInLevel / step) * 100);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-4 py-2 shadow-soft dark:border-amber-500/30"
    >
      {/* Level Badge */}
      <div className="flex items-center gap-2">
        <div className="rounded-lg bg-amber-500 p-1.5 text-white shadow-soft">
          <Award className="h-4 w-4" />
        </div>
        <div className="text-left">
          <p className="text-xs font-medium text-muted dark:text-slate-400">Level</p>
          <p className="text-sm font-bold text-amber-600 dark:text-amber-400">{level}</p>
        </div>
      </div>

      {/* Divider */}
      <div className="h-8 w-px bg-amber-500/20" />

      {/* Points Display */}
      <div className="flex items-center gap-2">
        <Zap className="h-4 w-4 text-amber-500" />
        <div className="text-left">
          <p className="text-xs font-medium text-muted dark:text-slate-400">Points</p>
          <p className="text-sm font-bold text-ink dark:text-slate-100">{points.toLocaleString()}</p>
        </div>
      </div>

      {/* Progress to Next Level */}
      <div className="hidden md:block">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-xs text-muted dark:text-slate-400">Next Level</p>
          <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
            {pointsToNext} pts
          </p>
        </div>
        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-amber-100 dark:bg-slate-700">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-500 to-orange-500"
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>
    </motion.div>
  );
}
