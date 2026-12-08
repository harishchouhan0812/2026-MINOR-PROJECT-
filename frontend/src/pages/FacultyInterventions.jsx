import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowLeft, CheckCircle2, Clock, TrendingDown, TrendingUp } from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { EmptyState, LoadingSkeleton } from "../components/enhanced-ui.jsx";

export default function FacultyInterventions() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    setLoading(true);
    api
      .get("/faculty/interventions")
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load interventions"))
      .finally(() => setLoading(false));
  };

  const updateStatus = async (id, status) => {
    setError("");
    setNotice("");
    try {
      await api.patch(`/faculty/interventions/${id}`, { status });
      setNotice(`Intervention #${id} updated to ${status.replace("_", " ")}.`);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update intervention");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-72" />
      </div>
    );
  }

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);
  const openCount = items.filter((i) => i.status === "open").length;
  const progressCount = items.filter((i) => i.status === "in_progress").length;
  const resolvedCount = items.filter((i) => i.status === "resolved").length;
  const avgDelta = items.length
    ? (items.reduce((sum, i) => sum + (i.recovery_delta || 0), 0) / items.length).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/app/faculty"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline dark:text-teal-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Cohort Risk Hub
          </Link>
          <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">Closed-Loop Interventions</h1>
          <p className="mt-1 text-sm text-muted">
            Track advisor playbooks from initial risk signal through measurable score recovery.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Open</p>
          <p className="mt-2 font-display text-3xl font-bold text-amber-500">{openCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">In Progress</p>
          <p className="mt-2 font-display text-3xl font-bold text-indigo-500">{progressCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Resolved</p>
          <p className="mt-2 font-display text-3xl font-bold text-emerald-500">{resolvedCount}</p>
        </div>
        <div className="card p-5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Avg Recovery Lift</p>
          <p className="mt-2 font-display text-3xl font-bold text-teal-500">
            {Number(avgDelta) >= 0 ? `+${avgDelta}%` : `${avgDelta}%`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "open", "in_progress", "resolved"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold capitalize transition-all ${
              filter === st
                ? "bg-accent text-white shadow-soft"
                : "border border-line bg-surface text-muted hover:text-ink"
            }`}
          >
            {st.replace("_", " ")}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No interventions recorded yet"
          description="Open any student's 360° profile from Student Analytics to launch an intervention playbook."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((iv) => {
            const delta = iv.recovery_delta || 0;
            return (
              <div key={iv.id} className="card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-lg font-bold text-ink">{iv.student_name}</span>
                      <span className="font-mono text-xs text-muted">({iv.student_code})</span>
                      <span className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-[11px] font-semibold uppercase text-muted">
                        {iv.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-indigo-600 dark:text-indigo-400">{iv.title}</p>
                    {iv.notes && <p className="mt-1 text-xs text-muted">{iv.notes}</p>}
                    {iv.action_plan && (
                      <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-line bg-canvas/70 p-3 font-sans text-xs text-ink">
                        {iv.action_plan}
                      </pre>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-3">
                    <div className="rounded-xl border border-line bg-canvas px-4 py-2.5 text-right">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Baseline → Current</p>
                      <div className="mt-1 flex items-center justify-end gap-2 font-mono text-sm font-bold text-ink">
                        <span>{iv.baseline_percentage}%</span>
                        <span>→</span>
                        <span>{iv.current_percentage}%</span>
                        <span
                          className={`inline-flex items-center gap-0.5 text-xs ${
                            delta >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"
                          }`}
                        >
                          {delta >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                          {delta >= 0 ? `+${delta}%` : `${delta}%`}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {iv.status !== "in_progress" && iv.status !== "resolved" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(iv.id, "in_progress")}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20"
                        >
                          <Clock className="h-3.5 w-3.5" /> Mark In Progress
                        </button>
                      )}
                      {iv.status !== "resolved" && (
                        <button
                          type="button"
                          onClick={() => updateStatus(iv.id, "resolved")}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
