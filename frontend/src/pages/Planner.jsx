import { useEffect, useState } from "react";
import api from "../services/api";
import { ErrorState, LoadingState, ProgressBar } from "../components/ui.jsx";

const DEFAULT_TASKS = [
  "Understand the fundamentals",
  "Study the core operations",
  "Solve basic problems",
  "Practice intermediate problems",
  "Complete a short diagnostic",
  "Review mistakes",
  "Evaluate progress",
];

export default function Planner() {
  const [goals, setGoals] = useState(null);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");

  function load() {
    api.get("/goals").then((res) => setGoals(res.data)).catch((err) => setError(err.response?.data?.detail || "Unable to load goals"));
  }
  useEffect(load, []);

  async function createGoal(event) {
    event.preventDefault();
    await api.post("/goals", { title, description, deadline: deadline || null, tasks: DEFAULT_TASKS });
    setTitle("");
    setDescription("");
    setDeadline("");
    load();
  }

  async function toggle(goalId, taskId) {
    await api.patch(`/goals/${goalId}/tasks/${taskId}`);
    load();
  }

  async function complete(goalId) {
    await api.patch(`/goals/${goalId}/complete`);
    load();
  }

  if (error) return <ErrorState message={error} />;
  if (!goals) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Improvement planner</h1>
        <p className="mt-2 text-muted">You stay in control of goals. Suggested seven-day tasks are a starting template, not a locked schedule.</p>
      </div>
      <form onSubmit={createGoal} className="card grid gap-3 p-5 md:grid-cols-4">
        <input className="rounded-xl border border-line px-3 py-2 md:col-span-2" placeholder="Goal title" value={title} onChange={(e) => setTitle(e.target.value)} required />
        <input type="date" className="rounded-xl border border-line px-3 py-2" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        <button className="rounded-xl bg-accent px-4 py-2 text-white">Create goal</button>
        <textarea className="rounded-xl border border-line px-3 py-2 md:col-span-4" placeholder="Why this goal matters" value={description} onChange={(e) => setDescription(e.target.value)} />
      </form>
      <div className="grid gap-4 xl:grid-cols-2">
        {goals.map((goal) => (
          <article key={goal.id} className="card p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl">{goal.title}</h2>
                <p className="mt-1 text-sm text-muted">{goal.description}</p>
              </div>
              <span className="text-xs text-muted">{goal.status}</span>
            </div>
            <div className="mt-4"><ProgressBar value={goal.progress} /></div>
            <p className="mt-2 text-xs text-muted">{goal.progress}% complete {goal.deadline ? `· due ${goal.deadline}` : ""}</p>
            <ul className="mt-4 space-y-2">
              {goal.tasks.map((task) => (
                <li key={task.id}>
                  <label className="flex items-start gap-2 text-sm">
                    <input type="checkbox" checked={task.is_complete} onChange={() => toggle(goal.id, task.id)} />
                    <span className={task.is_complete ? "text-muted line-through" : ""}>Day {task.day_index}: {task.title}</span>
                  </label>
                </li>
              ))}
            </ul>
            {goal.status !== "completed" ? (
              <button onClick={() => complete(goal.id)} className="mt-4 rounded-lg border border-line px-3 py-1.5 text-xs">Mark goal complete</button>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
