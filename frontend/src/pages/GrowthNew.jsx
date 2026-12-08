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
  Sparkles,
} from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { AchievementBadge, StreakCounter, LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";
import Spatial3D from "../components/Spatial3D.jsx";

const ACTIVITY_TYPES = [
  {
    id: "study",
    label: "Study Session",
    icon: BookOpen,
    points: 10,
    selectedClass: "border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-400",
  },
  {
    id: "practice",
    label: "Practice Problems",
    icon: Code,
    points: 15,
    selectedClass: "border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-400",
  },
  {
    id: "revision",
    label: "Revision",
    icon: Target,
    points: 10,
    selectedClass: "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "project",
    label: "Project Work",
    icon: Zap,
    points: 20,
    selectedClass: "border-amber-500 bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  {
    id: "reading",
    label: "Reading",
    icon: BookOpen,
    points: 10,
    selectedClass: "border-cyan-500 bg-cyan-500/15 text-cyan-600 dark:text-cyan-400",
  },
  {
    id: "break",
    label: "Productive Break",
    icon: Coffee,
    points: 5,
    selectedClass: "border-orange-500 bg-orange-500/15 text-orange-600 dark:text-orange-400",
  },
];

export default function GrowthNew() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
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
    return api
      .get("/growth")
      .then((res) => {
        setData(res.data);
        const streak = calculateStreak(res.data.heatmap || []);
        if ([7, 14, 30, 60, 100].includes(streak)) {
          setCelebrateStreak(true);
          setTimeout(() => setCelebrateStreak(false), 4500);
        }
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load growth data"));
  };

  const handleAddActivity = async () => {
    if (!newActivity.description.trim()) return;
    setError("");
    setNotice("");

    try {
      await api.post("/growth/activity", {
        activity_type: newActivity.type,
        title: newActivity.description.trim(),
        duration: Math.max(5, Number(newActivity.duration) || 30),
        occurred_on: new Date().toISOString().split("T")[0],
      });

      setShowAddActivity(false);
      setNewActivity({ type: "study", duration: 30, description: "" });
      setNotice("Activity logged to your growth timeline.");
      await loadData();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to log activity. Please try again.");
    }
  };

  if (error && !data) return <ErrorState message={error} />;
  if (!data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-48" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const heatmap = data.heatmap || [];
  const weeklyActivity = heatmap.slice(-7);
  const currentStreak = calculateStreak(heatmap);
  const totalActiveDays = heatmap.filter((d) => d.count > 0).length;
  const completedGoals = data.completed_goals || [];
  const recentActivities = data.recent_activities || [];
  const weeklyCount = data.weekly_activity || 0;
  const monthlyCount = data.monthly_activity || 0;
  const todayCount = heatmap.length > 0 ? heatmap[heatmap.length - 1].count : 0;

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Streak Milestone Celebration */}
      <AnimatePresence>
        {celebrateStreak && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCelebrateStreak(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="card max-w-md border-amber-500/30 p-10 text-center shadow-glow-lg"
            >
              <Trophy className="mx-auto mb-4 h-16 w-16 text-amber-500" />
              <h2 className="font-display text-3xl font-extrabold text-ink">{currentStreak} Day Streak</h2>
              <p className="mt-2 text-sm text-muted">Consistent momentum is compounding in your favor.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Prompt Banner */}
      {showMotivation && todayCount === 0 && (
        <div className="relative flex items-center justify-between gap-4 rounded-2xl border border-accent/25 bg-accent/10 p-5">
          <div className="flex items-center gap-3.5">
            <Sparkles className="h-6 w-6 shrink-0 text-accent dark:text-teal-300" />
            <div>
              <p className="text-sm font-semibold text-ink">Consistency compounds daily.</p>
              <p className="text-xs text-muted">Log a study, practice, or revision session today to extend your streak.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowMotivation(false)}
            className="rounded-lg p-1.5 text-muted hover:bg-canvas hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Hero Section with 3D Milestone Emblem */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                Growth Telemetry
              </span>
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Your Progress Timeline
            </h1>
            <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
              Track daily study consistency, milestone badges, and longitudinal learning velocity.
            </p>
            <div className="mt-6">
              <button
                type="button"
                onClick={() => setShowAddActivity(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:from-emerald-500 hover:to-teal-500"
              >
                <Plus className="h-4 w-4" />
                Log Activity
              </button>
            </div>
          </div>
          <div className="relative flex flex-col items-center lg:col-span-4">
            <div className="h-52 w-full max-w-[240px]">
              <Spatial3D variant="trophy" className="h-full w-full" />
            </div>
            <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted">
              3D Milestone Emblem · Interactive
            </span>
          </div>
        </div>
      </section>

      {/* Log Activity Modal */}
      <AnimatePresence>
        {showAddActivity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={() => setShowAddActivity(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card w-full max-w-lg p-7 shadow-soft-lg"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-ink">Log Today&apos;s Activity</h3>
                <button
                  type="button"
                  onClick={() => setShowAddActivity(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-canvas hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Activity Type
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {ACTIVITY_TYPES.map((type) => {
                      const Icon = type.icon;
                      const isSelected = newActivity.type === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setNewActivity({ ...newActivity, type: type.id })}
                          className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                            isSelected ? type.selectedClass : "border-line bg-canvas/60 text-muted hover:text-ink"
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-ink">{type.label}</p>
                            <p className="font-mono text-[10px] text-muted">+{type.points} pts</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    value={newActivity.duration}
                    onChange={(e) => setNewActivity({ ...newActivity, duration: parseInt(e.target.value, 10) || 5 })}
                    min="5"
                    step="5"
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Session Summary
                  </label>
                  <textarea
                    value={newActivity.description}
                    onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                    placeholder="e.g., Implemented Dijkstra's algorithm and solved 4 graph problems"
                    rows={3}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleAddActivity}
                    disabled={!newActivity.description.trim()}
                    className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white hover:bg-accent-dark disabled:opacity-50"
                  >
                    Save Activity
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddActivity(false)}
                    className="flex-1 rounded-xl border border-line bg-canvas py-2.5 text-sm font-semibold text-muted hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className={`rounded-xl p-3 text-white ${todayCount > 0 ? "bg-emerald-500" : "bg-slate-500"}`}>
              <Clock className="h-7 w-7" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold tabular-nums text-ink">{todayCount}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Today&apos;s Logs</p>
            </div>
          </div>
        </div>

        <StreakCounter count={currentStreak} label="Day Streak" />

        <div className="rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/10 via-surface to-surface p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-accent p-3 text-white">
              <Calendar className="h-7 w-7" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold tabular-nums text-ink">{totalActiveDays}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Active Days</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-500/10 via-surface to-surface p-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-purple-500 p-3 text-white">
              <CheckCircle className="h-7 w-7" />
            </div>
            <div>
              <p className="font-display text-4xl font-bold tabular-nums text-ink">{completedGoals.length}</p>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">Goals Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Calendar */}
      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">Activity Calendar</h2>
            <p className="mt-1 text-xs text-muted">{data.note}</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-2">
              <p className="text-[11px] font-medium text-muted">This Week</p>
              <p className="font-display text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {weeklyCount}
              </p>
            </div>
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 px-4 py-2">
              <p className="text-[11px] font-medium text-muted">This Month</p>
              <p className="font-display text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400">
                {monthlyCount}
              </p>
            </div>
          </div>
        </div>

        {heatmap.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No activity yet"
            description="Complete goals, take diagnostics, or log study sessions to build your history."
          />
        ) : (
          <div className="space-y-5">
            {/* Last 7 Days */}
            <div className="rounded-2xl border border-line bg-canvas/70 p-4">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Past 7 Days</h3>
              <div className="grid grid-cols-7 gap-2">
                {weeklyActivity.map((day) => {
                  const intensity = Math.min(day.count / 5, 1);
                  return (
                    <div key={day.date} className="flex flex-col items-center gap-1.5">
                      <div
                        className={`aspect-square w-full max-w-[48px] rounded-xl transition-transform hover:scale-105 ${
                          day.count === 0 ? "bg-slate-200 dark:bg-slate-800" : ""
                        }`}
                        style={{
                          backgroundColor: day.count > 0 ? `rgba(16, 185, 129, ${0.35 + intensity * 0.65})` : undefined,
                        }}
                        title={`${day.date}: ${day.count} activities`}
                      />
                      <span className="font-mono text-[10px] text-muted">
                        {new Date(`${day.date}T00:00:00`).toLocaleDateString("en-US", { weekday: "short" })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 120-Day Contribution Grid */}
            <div className="rounded-2xl border border-line bg-canvas/70 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">120-Day Contribution Matrix</h3>
                <span className="font-mono text-xs text-muted">{totalActiveDays} active days</span>
              </div>
              <div className="overflow-x-auto pb-2">
                <div className="inline-flex gap-1.5">
                  {Array.from({ length: Math.ceil(heatmap.length / 7) }).map((_, weekIdx) => {
                    const week = heatmap.slice(weekIdx * 7, weekIdx * 7 + 7);
                    return (
                      <div key={weekIdx} className="flex flex-col gap-1.5">
                        {week.map((day) => {
                          const intensity = Math.min(day.count / 5, 1);
                          return (
                            <div
                              key={day.date}
                              className={`h-3 w-3 rounded-[3px] transition-all hover:ring-2 hover:ring-emerald-400 ${
                                day.count === 0 ? "bg-slate-200 dark:bg-slate-800" : ""
                              }`}
                              style={{
                                backgroundColor:
                                  day.count > 0 ? `rgba(16, 185, 129, ${0.35 + intensity * 0.65})` : undefined,
                              }}
                              title={`${day.date}: ${day.count} ${day.count === 1 ? "activity" : "activities"}`}
                            />
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Achievements */}
      <section>
        <div className="mb-5">
          <h2 className="font-display text-2xl font-bold text-ink">Milestones &amp; Achievements</h2>
          <p className="mt-1 text-sm text-muted">Unlocked through sustained academic effort</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          <AchievementBadge
            icon={Flame}
            title="Week Warrior"
            description="Maintain 7 consecutive days of learning"
            earned={currentStreak >= 7}
            progress={Math.min((currentStreak / 7) * 100, 100)}
            color="rose"
          />
          <AchievementBadge
            icon={Target}
            title="Goal Achiever"
            description="Complete your first learning goal"
            earned={completedGoals.length >= 1}
            progress={completedGoals.length >= 1 ? 100 : 0}
            color="emerald"
          />
          <AchievementBadge
            icon={Activity}
            title="Active Learner"
            description="Record 30 active learning days"
            earned={totalActiveDays >= 30}
            progress={Math.min((totalActiveDays / 30) * 100, 100)}
            color="blue"
          />
          <AchievementBadge
            icon={CheckCircle}
            title="Goal Master"
            description="Complete 5 learning goals"
            earned={completedGoals.length >= 5}
            progress={Math.min((completedGoals.length / 5) * 100, 100)}
            color="purple"
          />
          <AchievementBadge
            icon={Zap}
            title="Consistency Champion"
            description="Maintain a 30-day learning streak"
            earned={currentStreak >= 30}
            progress={Math.min((currentStreak / 30) * 100, 100)}
            color="amber"
          />
          <AchievementBadge
            icon={Award}
            title="Elite Performer"
            description="Reach 50+ active days"
            earned={totalActiveDays >= 50}
            progress={Math.min((totalActiveDays / 50) * 100, 100)}
            color="accent"
          />
        </div>
      </section>

      {/* Recent Activities */}
      {recentActivities.length > 0 && (
        <section className="card p-6 sm:p-8">
          <h2 className="mb-5 font-display text-xl font-bold text-ink">Recent Activities</h2>
          <div className="space-y-3">
            {recentActivities.map((act) => (
              <div
                key={act.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas/70 px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="rounded-lg bg-accent/15 p-2 text-accent dark:text-teal-300">
                    <Activity className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{act.title}</p>
                    <p className="text-xs text-muted">
                      {act.activity_type.replaceAll("_", " ")}
                      {act.description ? ` · ${act.description}` : ""}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-xs text-muted">{act.occurred_on}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </motion.div>
  );
}

function calculateStreak(heatmap) {
  if (!heatmap || heatmap.length === 0) return 0;
  const sorted = [...heatmap].sort((a, b) => (a.date < b.date ? 1 : -1));
  let idx = 0;
  // If today has no logged entry yet, continue counting streak from yesterday
  if (sorted[0].count === 0) {
    idx = 1;
  }
  let streak = 0;
  for (; idx < sorted.length; idx++) {
    if (sorted[idx].count > 0) streak++;
    else break;
  }
  return streak;
}
