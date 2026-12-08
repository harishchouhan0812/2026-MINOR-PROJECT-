import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, CheckCircle2, Circle, TrendingUp, X, Sparkles, Trash2 } from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton, EmptyState } from "../components/enhanced-ui.jsx";

export default function PlannerNew() {
  const [goals, setGoals] = useState([]);
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [newGoal, setNewGoal] = useState({
    title: "",
    description: "",
    target_date: "",
    tasksText: "",
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    api
      .get("/goals")
      .then((res) => setGoals(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load goals"))
      .finally(() => setLoading(false));
  };

  const createGoal = () => {
    if (!newGoal.title.trim()) return;
    setError("");

    const tasks = newGoal.tasksText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    api
      .post("/goals", {
        title: newGoal.title.trim(),
        description: newGoal.description.trim() || null,
        deadline: newGoal.target_date || null,
        tasks,
      })
      .then(() => {
        loadGoals();
        setNewGoal({ title: "", description: "", target_date: "", tasksText: "" });
        setShowNewGoal(false);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to create goal"));
  };

  const toggleTask = (goalId, taskId) => {
    api
      .patch(`/goals/${goalId}/tasks/${taskId}`)
      .then(() => loadGoals())
      .catch((err) => setError(err.response?.data?.detail || "Failed to update task"));
  };

  const completeGoal = (goalId) => {
    api
      .patch(`/goals/${goalId}/complete`)
      .then(() => loadGoals())
      .catch((err) => setError(err.response?.data?.detail || "Failed to complete goal"));
  };

  const deleteGoal = (goalId) => {
    if (!confirm("Are you sure you want to delete this goal? This cannot be undone.")) {
      return;
    }
    api
      .delete(`/goals/${goalId}`)
      .then(() => loadGoals())
      .catch((err) => setError(err.response?.data?.detail || "Failed to delete goal"));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const activeGoals = goals.filter((g) => g.status !== "completed");
  const completedGoals = goals.filter((g) => g.status === "completed");

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {error && <ErrorState message={error} />}

      {/* Hero */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-3.5 py-1.5">
              <Target className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                Improvement Planner
              </span>
            </div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              Your Learning Goals
            </h1>
            <p className="mt-3 max-w-2xl text-base text-muted sm:text-lg">
              Convert detected academic gaps into structured execution sprints and measurable milestones.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewGoal(true)}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-glow transition-all hover:bg-accent-dark"
          >
            <Plus className="h-4 w-4" />
            New Goal
          </button>
        </div>
      </section>

      {/* Stats */}
      <div className="grid gap-5 md:grid-cols-3">
        <StatCard label="Active Goals" value={activeGoals.length} icon={Target} accent="border-teal-500/25 from-teal-500/10" />
        <StatCard label="Completed Goals" value={completedGoals.length} icon={CheckCircle2} accent="border-emerald-500/25 from-emerald-500/10" />
        <StatCard
          label="Completion Rate"
          value={`${goals.length > 0 ? Math.round((completedGoals.length / goals.length) * 100) : 0}%`}
          icon={TrendingUp}
          accent="border-purple-500/25 from-purple-500/10"
        />
      </div>

      {/* New Goal Modal */}
      <AnimatePresence>
        {showNewGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={() => setShowNewGoal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="card w-full max-w-lg p-7 shadow-soft-lg"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-ink">Create New Goal</h3>
                <button
                  type="button"
                  onClick={() => setShowNewGoal(false)}
                  className="rounded-lg p-1.5 text-muted hover:bg-canvas hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    placeholder="e.g., Master Graph Algorithms"
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Description
                  </label>
                  <textarea
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    placeholder="What outcome are you targeting?"
                    rows={2}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Checklist Tasks (one per line)
                  </label>
                  <textarea
                    value={newGoal.tasksText}
                    onChange={(e) => setNewGoal({ ...newGoal, tasksText: e.target.value })}
                    placeholder={"Review BFS & DFS theory\nSolve 5 shortest-path problems\nTake topic diagnostic"}
                    rows={3}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={newGoal.target_date}
                    onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={createGoal}
                    disabled={!newGoal.title.trim()}
                    className="flex-1 rounded-xl bg-accent py-2.5 text-sm font-semibold text-white shadow-soft hover:bg-accent-dark disabled:opacity-50"
                  >
                    Create Goal
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNewGoal(false)}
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

      {activeGoals.length === 0 && completedGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Create your first learning goal with actionable tasks to track your improvement."
          action={
            <button
              type="button"
              onClick={() => setShowNewGoal(true)}
              className="rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-white shadow-glow hover:bg-accent-dark"
            >
              Create Your First Goal
            </button>
          }
        />
      ) : (
        <>
          {activeGoals.length > 0 && (
            <section>
              <h2 className="mb-5 font-display text-2xl font-bold text-ink">Active Goals</h2>
              <div className="space-y-5">
                {activeGoals.map((goal) => (
                  <GoalCard key={goal.id} goal={goal} onToggleTask={toggleTask} onComplete={completeGoal} onDelete={deleteGoal} />
                ))}
              </div>
            </section>
          )}

          {completedGoals.length > 0 && (
            <section>
              <h2 className="mb-5 font-display text-2xl font-bold text-ink">Completed Goals</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {completedGoals.map((goal) => (
                  <CompletedGoalCard key={goal.id} goal={goal} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br via-surface to-surface p-6 shadow-card ${accent}`}>
      <div className="flex items-center gap-4">
        <div className="rounded-xl border border-line bg-canvas p-3">
          <Icon className="h-5 w-5 text-accent dark:text-teal-400" />
        </div>
        <div>
          <p className="font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">{label}</p>
        </div>
      </div>
    </div>
  );
}

function GoalCard({ goal, onToggleTask, onComplete, onDelete }) {
  const completedTasks = goal.tasks.filter((t) => t.is_complete).length;
  const totalTasks = goal.tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const daysLeft = goal.deadline ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <div className="card p-6 transition-all hover:shadow-soft-lg">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1">
          <h3 className="font-display text-xl font-bold text-ink">{goal.title}</h3>
          {goal.description && <p className="mt-1 text-sm text-muted">{goal.description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {daysLeft !== null && (
            <span
              className={`rounded-xl px-3 py-1 font-mono text-xs font-semibold ${
                daysLeft < 0
                  ? "bg-red-500/15 text-red-700 dark:text-red-300"
                  : daysLeft < 7
                  ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  : "bg-blue-500/15 text-blue-700 dark:text-blue-300"
              }`}
            >
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : daysLeft === 0 ? "Due today" : `${daysLeft}d left`}
            </span>
          )}
          <button
            type="button"
            onClick={() => onDelete(goal.id)}
            className="rounded-lg p-2 text-muted hover:bg-red-500/10 hover:text-red-600 transition-colors"
            title="Delete goal"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {totalTasks > 0 && (
        <>
          <div className="mb-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-muted">Checklist Progress</span>
              <span className="font-mono text-ink">
                {completedTasks}/{totalTasks} tasks
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-canvas">
              <div
                className="h-full bg-gradient-to-r from-teal-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {goal.tasks.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => onToggleTask(goal.id, task.id)}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-canvas/60 p-3 text-left transition-colors hover:border-accent/40 hover:bg-canvas"
              >
                {task.is_complete ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted" />
                )}
                <span className={`flex-1 text-sm ${task.is_complete ? "text-muted line-through" : "text-ink"}`}>
                  {task.title}
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {(totalTasks === 0 || progress === 100) && (
        <button
          type="button"
          onClick={() => onComplete(goal.id)}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-emerald-500"
        >
          <CheckCircle2 className="h-4 w-4" />
          Mark Goal as Complete
        </button>
      )}
    </div>
  );
}

function CompletedGoalCard({ goal }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-surface to-surface p-5 shadow-card">
      <div className="rounded-xl bg-emerald-500 p-3 text-white">
        <CheckCircle2 className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-display text-base font-bold text-ink">{goal.title}</h4>
        <p className="mt-0.5 text-xs text-muted">
          Completed {goal.completed_at ? new Date(goal.completed_at).toLocaleDateString() : "recently"}
        </p>
      </div>
      <Sparkles className="h-5 w-5 shrink-0 text-emerald-500" />
    </div>
  );
}
