import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Target,
  Plus,
  CheckCircle2,
  Circle,
  Calendar,
  Clock,
  TrendingUp,
  X,
  ChevronRight,
  Sparkles,
} from "lucide-react";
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
  });

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = () => {
    api
      .get("/goals")
      .then((res) => {
        setGoals(res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.response?.data?.detail || "Failed to load goals");
        setLoading(false);
      });
  };

  const createGoal = () => {
    if (!newGoal.title.trim()) return;
    
    const payload = {
      title: newGoal.title,
      description: newGoal.description,
      deadline: newGoal.target_date || null,
      tasks: [],
    };
    
    api
      .post("/goals", payload)
      .then(() => {
        loadGoals();
        setNewGoal({ title: "", description: "", target_date: "" });
        setShowNewGoal(false);
      })
      .catch((err) => alert(err.response?.data?.detail || "Failed to create goal"));
  };

  const toggleTask = (goalId, taskId) => {
    api
      .patch(`/goals/${goalId}/tasks/${taskId}`)
      .then(() => loadGoals())
      .catch((err) => alert(err.response?.data?.detail || "Failed to update task"));
  };

  const completeGoal = (goalId) => {
    api
      .patch(`/goals/${goalId}/complete`)
      .then(() => loadGoals())
      .catch((err) => alert(err.response?.data?.detail || "Failed to complete goal"));
  };

  if (error) return <ErrorState message={error} />;
  if (loading) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <LoadingSkeleton className="h-96" />
    </div>
  );

  const activeGoals = goals.filter(g => g.status !== "completed");
  const completedGoals = goals.filter(g => g.status === "completed");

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
        <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-white to-blue-500/5 p-8 shadow-soft-lg">
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-white px-4 py-2 shadow-soft"
              >
                <Target className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-semibold text-blue-600">IMPROVEMENT PLANNER</span>
              </motion.div>
              <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
                Your Learning Goals
              </h1>
              <p className="max-w-2xl text-lg text-muted">
                Transform detected gaps into actionable plans. Set goals, track tasks, 
                and celebrate your progress.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewGoal(true)}
              className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-glow transition-all hover:bg-accent-dark"
            >
              <Plus className="h-5 w-5" />
              New Goal
            </motion.button>
          </div>
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        </div>
      </motion.section>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <StatCard
          label="Active Goals"
          value={activeGoals.length}
          icon={Target}
          color="from-accent/10 to-accent/5"
          border="border-accent/20"
          delay={0.1}
        />
        <StatCard
          label="Completed Goals"
          value={completedGoals.length}
          icon={CheckCircle2}
          color="from-emerald-500/10 to-emerald-500/5"
          border="border-emerald-500/20"
          delay={0.15}
        />
        <StatCard
          label="Total Progress"
          value={`${goals.length > 0 ? Math.round((completedGoals.length / goals.length) * 100) : 0}%`}
          icon={TrendingUp}
          color="from-purple-500/10 to-purple-500/5"
          border="border-purple-500/20"
          delay={0.2}
        />
      </div>

      {/* New Goal Modal */}
      <AnimatePresence>
        {showNewGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowNewGoal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-line bg-white p-8 shadow-soft-lg"
            >
              <div className="mb-6 flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold text-ink">Create New Goal</h3>
                <button
                  onClick={() => setShowNewGoal(false)}
                  className="rounded-xl p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">Goal Title</label>
                  <input
                    type="text"
                    value={newGoal.title}
                    onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                    placeholder="e.g., Master Linked Lists"
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">Description</label>
                  <textarea
                    value={newGoal.description}
                    onChange={(e) => setNewGoal({ ...newGoal, description: e.target.value })}
                    placeholder="What do you want to achieve?"
                    rows={3}
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">Target Date</label>
                  <input
                    type="date"
                    value={newGoal.target_date}
                    onChange={(e) => setNewGoal({ ...newGoal, target_date: e.target.value })}
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={createGoal}
                    className="flex-1 rounded-xl bg-accent py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow"
                  >
                    Create Goal
                  </button>
                  <button
                    onClick={() => setShowNewGoal(false)}
                    className="flex-1 rounded-xl border border-line bg-white py-3 font-medium text-muted transition-all hover:bg-canvas"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Goals */}
      {activeGoals.length === 0 && completedGoals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Create your first learning goal to start tracking your improvement journey."
          action={
            <button
              onClick={() => setShowNewGoal(true)}
              className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow"
            >
              Create Your First Goal
            </button>
          }
        />
      ) : (
        <>
          {activeGoals.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="mb-6 font-display text-2xl font-bold text-ink">Active Goals</h2>
              <div className="space-y-6">
                {activeGoals.map((goal, index) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    onToggleTask={toggleTask}
                    onComplete={completeGoal}
                    delay={0.4 + index * 0.1}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {completedGoals.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <h2 className="mb-6 font-display text-2xl font-bold text-ink">Completed Goals</h2>
              <div className="space-y-4">
                {completedGoals.map((goal, index) => (
                  <CompletedGoalCard key={goal.id} goal={goal} delay={0.6 + index * 0.05} />
                ))}
              </div>
            </motion.section>
          )}
        </>
      )}
    </motion.div>
  );
}

function StatCard({ label, value, icon: Icon, color, border, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      className={`rounded-2xl border bg-gradient-to-br p-6 shadow-soft ${color} ${border}`}
    >
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-white p-3 shadow-soft">
          <Icon className="h-6 w-6 text-accent" />
        </div>
        <div>
          <p className="font-display text-3xl font-bold text-ink">{value}</p>
          <p className="text-sm font-medium text-muted">{label}</p>
        </div>
      </div>
    </motion.div>
  );
}

function GoalCard({ goal, onToggleTask, onComplete, delay }) {
  const completedTasks = goal.tasks.filter(t => t.is_complete).length;
  const totalTasks = goal.tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const daysLeft = goal.deadline 
    ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ y: -4 }}
      className="group overflow-hidden rounded-2xl border border-line bg-white shadow-soft transition-all hover:shadow-soft-lg"
    >
      <div className="p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex-1">
            <h3 className="mb-2 font-display text-xl font-bold text-ink">{goal.title}</h3>
            {goal.description && (
              <p className="text-sm text-muted">{goal.description}</p>
            )}
          </div>
          {daysLeft !== null && (
            <div className={`rounded-xl px-3 py-1.5 text-sm font-medium ${
              daysLeft < 0 ? "bg-red-100 text-red-800" :
              daysLeft < 7 ? "bg-amber-100 text-amber-800" :
              "bg-blue-100 text-blue-800"
            }`}>
              {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` :
               daysLeft === 0 ? "Due today" :
               `${daysLeft}d left`}
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium text-ink">Progress</span>
            <span className="text-muted">{completedTasks} / {totalTasks} tasks</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-canvas">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-emerald-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Tasks */}
        {totalTasks > 0 && (
          <div className="space-y-2">
            {goal.tasks.map((task) => (
              <motion.button
                key={task.id}
                onClick={() => onToggleTask(goal.id, task.id)}
                whileHover={{ x: 4 }}
                className="flex w-full items-center gap-3 rounded-xl border border-line bg-canvas p-3 text-left transition-all hover:border-accent/30 hover:bg-white"
              >
                {task.is_complete ? (
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-emerald-500" />
                ) : (
                  <Circle className="h-5 w-5 flex-shrink-0 text-muted" />
                )}
                <span className={`flex-1 text-sm ${task.is_complete ? "text-muted line-through" : "text-ink"}`}>
                  {task.title}
                </span>
              </motion.button>
            ))}
          </div>
        )}

        {/* Complete Goal Button */}
        {progress === 100 && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => onComplete(goal.id)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 font-medium text-white shadow-soft transition-all hover:bg-emerald-600 hover:shadow-glow"
          >
            <CheckCircle2 className="h-5 w-5" />
            Mark Goal as Complete
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}

function CompletedGoalCard({ goal, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center gap-4 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 p-6 shadow-soft"
    >
      <div className="rounded-xl bg-emerald-500 p-3 text-white shadow-soft">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium text-ink">{goal.title}</h4>
        <p className="mt-1 text-sm text-muted">
          Completed {goal.completed_at ? new Date(goal.completed_at).toLocaleDateString() : "recently"}
        </p>
      </div>
      <Sparkles className="h-5 w-5 text-emerald-500" />
    </motion.div>
  );
}
