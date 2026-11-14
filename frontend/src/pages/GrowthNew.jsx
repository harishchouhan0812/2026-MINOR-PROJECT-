import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Award,
  Calendar,
  CheckCircle,
  Flame,
  Target,
  TrendingUp,
  Zap,
  Plus,
  Clock,
  BookOpen,
  Code,
  Coffee,
  X,
  Trophy,
  Star,
  Sparkles,
} from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { AchievementBadge, StreakCounter, LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";

const ACTIVITY_TYPES = [
  { id: "study", label: "Study Session", icon: BookOpen, color: "blue", points: 10 },
  { id: "practice", label: "Practice Problems", icon: Code, color: "purple", points: 15 },
  { id: "revision", label: "Revision", icon: Target, color: "emerald", points: 10 },
  { id: "project", label: "Project Work", icon: Zap, color: "amber", points: 20 },
  { id: "reading", label: "Reading", icon: BookOpen, color: "cyan", points: 10 },
  { id: "break", label: "Productive Break", icon: Coffee, color: "orange", points: 5 },
];

export default function GrowthNew() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [newActivity, setNewActivity] = useState({
    type: "study",
    duration: 30,
    description: "",
  });
  const [celebrateStreak, setCelebrateStreak] = useState(false);
  const [showMotivation, setShowMotivation] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    api
      .get("/growth")
      .then((res) => {
        setData(res.data);
        // Check for streak milestones
        const streak = calculateStreak(res.data.heatmap || []);
        if ([7, 14, 30, 60, 100].includes(streak)) {
          setCelebrateStreak(true);
          setTimeout(() => setCelebrateStreak(false), 5000);
        }
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load growth data"));
  };

  const handleAddActivity = async () => {
    if (!newActivity.description.trim()) {
      alert("Please enter a description for your activity");
      return;
    }

    try {
      // Post activity to backend
      const response = await api.post("/growth/activity", {
        activity_type: newActivity.type,
        title: newActivity.description,
        duration: newActivity.duration,
        occurred_on: new Date().toISOString().split('T')[0],
      });
      
      console.log("Activity logged:", response.data);
      
      // Reset form
      setShowAddActivity(false);
      setNewActivity({ type: "study", duration: 30, description: "" });
      
      // Reload data to show new activity
      await loadData();
      
      // Show celebration for milestones
      const newTotalDays = heatmap.filter(d => d.count > 0).length + 1;
      if (newTotalDays % 7 === 0 || newTotalDays === 1 || newTotalDays === 10 || newTotalDays === 30) {
        setCelebrateStreak(true);
        setTimeout(() => setCelebrateStreak(false), 3000);
      }
      
    } catch (err) {
      console.error("Failed to log activity:", err);
      alert(err.response?.data?.detail || "Failed to log activity. Please try again.");
    }
  };

  const getMotivationalQuote = () => {
    const quotes = [
      "Every expert was once a beginner. Keep going! 🚀",
      "Small progress is still progress. You're doing great! ⭐",
      "Your future self will thank you for today's effort! 💪",
      "Consistency beats perfection. Keep showing up! 🔥",
      "You're building something amazing, one day at a time! ✨",
    ];
    return quotes[Math.floor(Math.random() * quotes.length)];
  };

  if (error) return <ErrorState message={error} />;
  if (!data) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <LoadingSkeleton className="h-96" />
    </div>
  );

  const heatmap = data.heatmap || [];
  const weeklyActivity = heatmap.slice(-7);
  const currentStreak = calculateStreak(heatmap);
  const totalActiveDays = heatmap.filter(d => d.count > 0).length;
  const completedGoals = data.completed_goals || [];
  const weeklyCount = data.weekly_activity || 0;
  const monthlyCount = data.monthly_activity || 0;
  const todayCount = heatmap.length > 0 ? heatmap[heatmap.length - 1].count : 0;

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Celebration Overlay */}
      <AnimatePresence>
        {celebrateStreak && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="relative rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/20 via-white to-orange-500/20 p-12 text-center shadow-glow-lg dark:from-amber-500/10 dark:via-slate-800 dark:to-orange-500/10"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 10, 0] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Trophy className="mx-auto mb-4 h-20 w-20 text-amber-500" />
              </motion.div>
              <h2 className="mb-2 font-display text-4xl font-bold text-ink dark:text-slate-100">
                {currentStreak} Day Streak! 🔥
              </h2>
              <p className="text-lg text-muted dark:text-slate-300">You're on fire! Keep it up!</p>
              {currentStreak >= 30 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mt-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2 text-white shadow-glow"
                >
                  <p className="font-semibold">🏆 Legend Status Unlocked!</p>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Motivational Banner */}
      <AnimatePresence>
        {showMotivation && todayCount === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-purple-500/10 p-6 dark:border-purple-500/20"
          >
            <button
              onClick={() => setShowMotivation(false)}
              className="absolute right-4 top-4 rounded-lg p-1 text-muted hover:bg-white/50 dark:hover:bg-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-4">
              <Sparkles className="h-8 w-8 text-purple-500" />
              <div>
                <p className="font-semibold text-ink dark:text-slate-100">
                  {getMotivationalQuote()}
                </p>
                <p className="text-sm text-muted dark:text-slate-400">
                  Log your first activity today to keep your streak alive!
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Hero Section with Quick Add Button */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-white to-emerald-500/5 p-8 shadow-soft-lg dark:border-emerald-500/30 dark:from-emerald-500/5 dark:via-slate-800 dark:to-emerald-500/5">
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-white px-4 py-2 shadow-soft dark:border-emerald-500/30 dark:bg-slate-800"
              >
                <TrendingUp className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">GROWTH JOURNEY</span>
              </motion.div>
              <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink dark:text-slate-100">
                Your Progress Timeline
              </h1>
              <p className="max-w-2xl text-lg text-muted dark:text-slate-300">
                Track your learning consistency, celebrate achievements, and visualize your 
                academic development over time.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowAddActivity(true)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-6 py-3 font-semibold text-white shadow-glow transition-all hover:shadow-glow-lg"
            >
              <Plus className="h-5 w-5" />
              <span className="hidden sm:inline">Log Activity</span>
            </motion.button>
          </div>
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl" />
        </div>
      </motion.section>

      {/* Add Activity Modal */}
      <AnimatePresence>
        {showAddActivity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => setShowAddActivity(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 shadow-soft-lg dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-ink dark:text-slate-100">Log Today's Activity</h3>
                <button
                  onClick={() => setShowAddActivity(false)}
                  className="rounded-xl p-2 text-muted transition-colors hover:bg-canvas dark:hover:bg-slate-700"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Activity Type */}
                <div>
                  <label className="mb-3 block text-sm font-medium text-ink dark:text-slate-100">Activity Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {ACTIVITY_TYPES.map((type) => {
                      const Icon = type.icon;
                      const isSelected = newActivity.type === type.id;
                      return (
                        <motion.button
                          key={type.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setNewActivity({ ...newActivity, type: type.id })}
                          className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                            isSelected
                              ? `border-${type.color}-500 bg-${type.color}-50 dark:bg-${type.color}-500/10`
                              : "border-line bg-white hover:bg-canvas dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-700"
                          }`}
                        >
                          <Icon className={`h-5 w-5 ${isSelected ? `text-${type.color}-600` : "text-muted"}`} />
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${isSelected ? "text-ink dark:text-slate-100" : "text-muted"}`}>
                              {type.label}
                            </p>
                            <p className="text-xs text-muted dark:text-slate-400">+{type.points} points</p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Duration */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink dark:text-slate-100">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={newActivity.duration}
                    onChange={(e) => setNewActivity({ ...newActivity, duration: parseInt(e.target.value) || 0 })}
                    min="5"
                    step="5"
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink dark:text-slate-100">
                    What did you work on?
                  </label>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                    placeholder="e.g., Studied data structures chapter 5"
                    rows={3}
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={handleAddActivity}
                    disabled={!newActivity.description.trim()}
                    className="flex-1 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3 font-semibold text-white shadow-soft transition-all hover:shadow-glow disabled:opacity-50 disabled:hover:shadow-soft"
                  >
                    Log Activity
                  </button>
                  <button
                    onClick={() => setShowAddActivity(false)}
                    className="flex-1 rounded-xl border border-line bg-white py-3 font-medium text-muted transition-all hover:bg-canvas dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Overview - Enhanced with Today's Progress */}
      <div className="grid gap-6 md:grid-cols-4">
        {/* Today's Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border border-line bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-800"
        >
          <div className="flex items-center gap-4">
            <div className={`rounded-xl p-3 text-white shadow-soft ${todayCount > 0 ? "bg-gradient-to-br from-emerald-500 to-teal-500" : "bg-slate-400"}`}>
              <Clock className="h-8 w-8" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold text-ink dark:text-slate-100">{todayCount}</p>
              <p className="text-sm font-medium text-muted dark:text-slate-400">Today's Activity</p>
            </div>
          </div>
          {todayCount === 0 && (
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">👋 Log your first activity!</p>
          )}
        </motion.div>

        {/* Streak */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <StreakCounter count={currentStreak} label="Day Streak" />
        </motion.div>

        {/* Active Days */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-accent/20 bg-gradient-to-br from-accent/10 to-accent/5 p-6 shadow-soft dark:border-accent/30"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-accent p-3 text-white shadow-soft dark:bg-accent/80">
              <Calendar className="h-8 w-8" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold text-ink dark:text-slate-100">{totalActiveDays}</p>
              <p className="text-sm font-medium text-muted dark:text-slate-400">Active Days</p>
            </div>
          </div>
        </motion.div>

        {/* Completed Goals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="rounded-2xl border border-purple-500/20 bg-gradient-to-br from-purple-500/10 to-purple-500/5 p-6 shadow-soft dark:border-purple-500/30"
        >
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-purple-500 p-3 text-white shadow-soft">
              <CheckCircle className="h-8 w-8" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold text-ink dark:text-slate-100">{completedGoals.length}</p>
              <p className="text-sm font-medium text-muted dark:text-slate-400">Goals Completed</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Activity Calendar - Enhanced */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft dark:border-slate-700 dark:bg-slate-800"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink dark:text-slate-100">Activity Calendar</h2>
            <p className="mt-1 text-sm text-muted dark:text-slate-400">Your learning activity over the past months</p>
          </div>
          <div className="flex gap-2">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-50 px-4 py-2 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <p className="text-xs font-medium text-muted dark:text-slate-400">This Week</p>
              <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{weeklyCount}</p>
            </div>
            <div className="rounded-xl border border-blue-500/20 bg-blue-50 px-4 py-2 dark:border-blue-500/30 dark:bg-blue-500/10">
              <p className="text-xs font-medium text-muted dark:text-slate-400">This Month</p>
              <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{monthlyCount}</p>
            </div>
          </div>
        </div>

        {heatmap.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No activity yet"
            description="Complete goals, take diagnostics, or interact with the mentor to build your activity history."
            action={
              <button
                onClick={() => setShowAddActivity(true)}
                className="rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-white shadow-soft hover:bg-emerald-600"
              >
                Log Your First Activity
              </button>
            }
          />
        ) : (
          <div className="space-y-4">
            {/* Weekly Summary - Enhanced */}
            <div className="rounded-xl border border-line bg-canvas p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-semibold text-ink dark:text-slate-100">This Week</h3>
              <div className="flex gap-2">
                {weeklyActivity.map((day, i) => {
                  const intensity = Math.min(day.count / 5, 1);
                  const bgColor = day.count === 0 
                    ? "bg-slate-200 dark:bg-slate-700" 
                    : `rgba(16, 185, 129, ${0.3 + intensity * 0.7})`;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      whileHover={{ scale: 1.15, zIndex: 10 }}
                      className="group relative flex-1"
                    >
                      <div
                        className={`aspect-square w-full rounded-lg transition-all group-hover:shadow-glow ${day.count === 0 ? "bg-slate-200 dark:bg-slate-700" : ""}`}
                        style={{
                          backgroundColor: day.count === 0 ? undefined : bgColor,
                        }}
                      />
                      <div className="absolute -bottom-10 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs text-white shadow-soft group-hover:block dark:bg-slate-700">
                        <p className="font-medium">{new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                        <p className="text-emerald-300">{day.count} {day.count === 1 ? 'activity' : 'activities'}</p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-6 flex justify-between text-xs text-muted dark:text-slate-400">
                {weeklyActivity.map((day, i) => (
                  <span key={i} className="flex-1 text-center font-medium">
                    {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                ))}
              </div>
            </div>

            {/* Full Calendar Heatmap - Enhanced for Dark Mode */}
            <div className="rounded-xl border border-line bg-canvas p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-semibold text-ink dark:text-slate-100">Last 90 Days</h3>
              <div className="flex flex-wrap gap-1.5">
                {heatmap.slice(-90).map((day, i) => {
                  const intensity = Math.min(day.count / 5, 1);
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.5 + i * 0.001 }}
                      whileHover={{ scale: 1.3 }}
                      className="group relative cursor-pointer"
                      title={`${day.date}: ${day.count} activities`}
                    >
                      <div
                        className="h-3 w-3 rounded transition-all group-hover:shadow-glow"
                        style={{
                          backgroundColor: day.count === 0 
                            ? "rgb(148, 163, 184)" // slate-400 for dark mode visibility
                            : `rgba(16, 185, 129, ${0.3 + intensity * 0.7})`,
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted dark:text-slate-400">
                  <span>Less</span>
                  {[0, 0.25, 0.5, 0.75, 1].map((intensity, i) => (
                    <div
                      key={i}
                      className="h-3 w-3 rounded"
                      style={{
                        backgroundColor: intensity === 0 
                          ? "rgb(148, 163, 184)" 
                          : `rgba(16, 185, 129, ${0.3 + intensity * 0.7})`,
                      }}
                    />
                  ))}
                  <span>More</span>
                </div>
                <button
                  onClick={() => setShowAddActivity(true)}
                  className="rounded-lg bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white transition-all hover:bg-emerald-600 hover:shadow-glow"
                >
                  + Add Today
                </button>
              </div>
            </div>
          </div>
        )}
      </motion.section>

      {/* Achievements */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        <div className="mb-6">
          <h2 className="font-display text-2xl font-bold text-ink">Achievements</h2>
          <p className="mt-1 text-sm text-muted">Milestones earned through consistent learning</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AchievementBadge
            icon={Flame}
            title="Week Warrior"
            description="Maintained 7 consecutive days of learning"
            earned={currentStreak >= 7}
            progress={Math.min((currentStreak / 7) * 100, 100)}
            color="rose"
          />
          <AchievementBadge
            icon={Target}
            title="Goal Achiever"
            description="Completed your first learning goal"
            earned={completedGoals.length >= 1}
            progress={completedGoals.length >= 1 ? 100 : 0}
            color="emerald"
          />
          <AchievementBadge
            icon={Activity}
            title="Active Learner"
            description="Recorded 30 days of activity"
            earned={totalActiveDays >= 30}
            progress={Math.min((totalActiveDays / 30) * 100, 100)}
            color="blue"
          />
          <AchievementBadge
            icon={CheckCircle}
            title="Goal Master"
            description="Completed 5 learning goals"
            earned={completedGoals.length >= 5}
            progress={Math.min((completedGoals.length / 5) * 100, 100)}
            color="purple"
          />
          <AchievementBadge
            icon={Zap}
            title="Consistency Champion"
            description="Maintained a 30-day streak"
            earned={currentStreak >= 30}
            progress={Math.min((currentStreak / 30) * 100, 100)}
            color="amber"
          />
          <AchievementBadge
            icon={Award}
            title="Elite Performer"
            description="Reached 50+ active days"
            earned={totalActiveDays >= 50}
            progress={Math.min((totalActiveDays / 50) * 100, 100)}
            color="accent"
          />
        </div>
      </motion.section>

      {/* Recent Activities - Hide section for now since API doesn't return this */}
      {false && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
        >
          <h2 className="mb-6 font-display text-2xl font-bold text-ink">Recent Activity</h2>
          <div className="space-y-4">
            {data.recent_activities.map((activity, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.05 }}
                className="flex items-start gap-4 rounded-xl border border-line bg-canvas p-4 transition-all hover:border-accent/30 hover:bg-white"
              >
                <div className="rounded-lg bg-accent/10 p-2">
                  <Activity className="h-5 w-5 text-accent" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-ink">{activity.activity_type.replaceAll("_", " ")}</p>
                  <p className="mt-1 text-sm text-muted">{activity.description || "No description"}</p>
                </div>
                <span className="text-xs text-muted">
                  {new Date(activity.created_at).toLocaleDateString()}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}

function calculateStreak(heatmap) {
  if (!heatmap || heatmap.length === 0) return 0;
  
  let streak = 0;
  const sorted = [...heatmap].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  for (const day of sorted) {
    if (day.count > 0) streak++;
    else break;
  }
  
  return streak;
}
