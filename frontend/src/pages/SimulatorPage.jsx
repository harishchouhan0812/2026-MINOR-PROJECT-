import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Brain,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

const chartTooltipStyle = {
  backgroundColor: "rgb(var(--color-surface-rgb))",
  border: "1px solid rgb(var(--color-line-rgb))",
  borderRadius: "12px",
  color: "rgb(var(--color-ink-rgb))",
};

export default function SimulatorPage() {
  const [baseline, setBaseline] = useState(null);
  const [simResult, setSimResult] = useState(null);
  const [subjectAdj, setSubjectAdj] = useState({});
  const [targetAttendance, setTargetAttendance] = useState(85);
  const [extraSessions, setExtraSessions] = useState(2);
  const [goalsToComplete, setGoalsToComplete] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [committing, setCommitting] = useState(false);

  useEffect(() => {
    loadBaseline();
  }, []);

  const loadBaseline = () => {
    setLoading(true);
    api
      .get("/simulator/baseline")
      .then((res) => {
        const b = res.data;
        setBaseline(b);
        const initAdj = {};
        (b.subjects || []).forEach((s) => {
          initAdj[s.subject] = Math.min(100, Math.round(s.average + 8));
        });
        setSubjectAdj(initAdj);
        setTargetAttendance(Math.min(100, Math.max(75, Math.round(b.attendance_percentage || 85))));
        runPrediction(initAdj, Math.min(100, Math.max(75, Math.round(b.attendance_percentage || 85))), 2, 1);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load Digital Twin baseline"))
      .finally(() => setLoading(false));
  };

  const runPrediction = (adj = subjectAdj, att = targetAttendance, sessions = extraSessions, goals = goalsToComplete) => {
    api
      .post("/simulator/predict", {
        subject_adjustments: adj,
        target_attendance: att,
        extra_weekly_sessions: sessions,
        goals_to_complete: goals,
      })
      .then((res) => setSimResult(res.data))
      .catch(() => {});
  };

  const handleSliderChange = (subj, val) => {
    const next = { ...subjectAdj, [subj]: Number(val) };
    setSubjectAdj(next);
    runPrediction(next, targetAttendance, extraSessions, goalsToComplete);
  };

  const resetToBaseline = () => {
    if (!baseline) return;
    const initAdj = {};
    (baseline.subjects || []).forEach((s) => {
      initAdj[s.subject] = s.average;
    });
    const att = Math.round(baseline.attendance_percentage || 80);
    setSubjectAdj(initAdj);
    setTargetAttendance(att);
    setExtraSessions(0);
    setGoalsToComplete(0);
    runPrediction(initAdj, att, 0, 0);
  };

  const commitAsGoal = async () => {
    if (!simResult) return;
    setCommitting(true);
    setNotice("");
    try {
      const improvedSubjects = (simResult.subjects || [])
        .filter((s) => s.simulated > s.baseline)
        .sort((a, b) => (b.simulated - b.baseline) - (a.simulated - a.baseline))
        .map((s) => s.subject);

      const res = await api.post("/simulator/commit-goal", {
        title: `Digital Twin Comeback Target (${simResult.projected.overall_percentage}%)`,
        projected_overall: simResult.projected.overall_percentage,
        focus_subjects: improvedSubjects,
      });
      setNotice(`Committed "${res.data.title}" into your Academic Planner!`);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to commit goal");
    } finally {
      setCommitting(false);
    }
  };

  if (loading && !baseline) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const proj = simResult?.projected || {};
  const base = simResult?.baseline || baseline || {};

  return (
    <motion.div className="space-y-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <span>{notice}</span>
          <Link to="/app/planner" className="font-bold underline">
            Open Planner →
          </Link>
        </div>
      )}

      {/* Hero */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1">
              <Sliders className="h-4 w-4 text-teal-500" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-teal-600 dark:text-teal-300">
                USP · Academic Digital Twin
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
              What-If Grade &amp; Rank Simulator
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Simulate subject improvements and study consistency to preview your ML risk drop, department rank jump, and Career Readiness ({baseline?.career_path}).
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={resetToBaseline}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface px-4 py-2.5 text-xs font-semibold text-ink hover:border-accent"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Baseline
            </button>
            <button
              type="button"
              disabled={committing || !simResult}
              onClick={commitAsGoal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-5 py-2.5 text-xs font-semibold text-white shadow-glow hover:from-teal-500 hover:to-cyan-500 disabled:opacity-50"
            >
              <Target className="h-4 w-4" />
              {committing ? "Saving…" : "Commit as 14-Day Goal"}
            </button>
          </div>
        </div>
      </section>

      {/* Projected KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SimKpi
          label="Projected Overall"
          value={`${proj.overall_percentage ?? base.overall_percentage ?? 0}%`}
          delta={proj.overall_delta != null ? `${proj.overall_delta >= 0 ? "+" : ""}${proj.overall_delta}% vs now` : ""}
          positive={(proj.overall_delta || 0) >= 0}
          icon={TrendingUp}
        />
        <SimKpi
          label="Projected Dept Rank"
          value={`#${proj.department_rank ?? base.department_rank ?? 1}`}
          delta={proj.rank_delta > 0 ? `Up ${proj.rank_delta} spots` : `Out of ${baseline?.department_size || 1}`}
          positive={proj.rank_delta > 0}
          icon={ArrowUpRight}
        />
        <SimKpi
          label="ML Risk Probability"
          value={`${Math.round((proj.risk_probability ?? base.risk_probability ?? 0) * 100)}%`}
          delta={proj.risk_drop > 0 ? `-${proj.risk_drop}% risk drop` : `Tier: ${proj.risk_tier || "low"}`}
          positive={(proj.risk_drop || 0) >= 0}
          icon={ShieldCheck}
        />
        <SimKpi
          label="Career Readiness"
          value={`${proj.career_readiness ?? base.career_readiness ?? 0}/100`}
          delta={baseline?.career_path || "Target Track"}
          positive
          icon={Sparkles}
        />
      </div>

      {/* Interactive Sliders + Live Chart */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="card space-y-5 p-6 lg:col-span-5">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Adjust Target Variables</h2>
            <p className="text-xs text-muted">Drag any slider to simulate your updated ML risk &amp; rank</p>
          </div>

          <div className="space-y-4">
            {(baseline?.subjects || []).map((s) => {
              const val = subjectAdj[s.subject] ?? s.average;
              return (
                <div key={s.subject} className="rounded-xl border border-line bg-canvas/60 p-3.5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{s.subject}</span>
                    <span className="font-mono font-bold text-accent dark:text-teal-300">
                      {s.average}% → {val}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={val}
                    onChange={(e) => handleSliderChange(s.subject, e.target.value)}
                    className="w-full accent-teal-600"
                  />
                </div>
              );
            })}

            <div className="rounded-xl border border-line bg-canvas/60 p-3.5">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Target Attendance %</span>
                <span className="font-mono font-bold text-indigo-500">{targetAttendance}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={targetAttendance}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setTargetAttendance(v);
                  runPrediction(subjectAdj, v, extraSessions, goalsToComplete);
                }}
                className="w-full accent-indigo-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-line bg-canvas/60 p-3">
                <div className="mb-1 flex justify-between text-[11px] font-semibold text-ink">
                  <span>Extra Weekly Sessions</span>
                  <span className="font-mono text-teal-500">+{extraSessions}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={extraSessions}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setExtraSessions(v);
                    runPrediction(subjectAdj, targetAttendance, v, goalsToComplete);
                  }}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="rounded-xl border border-line bg-canvas/60 p-3">
                <div className="mb-1 flex justify-between text-[11px] font-semibold text-ink">
                  <span>Goals Completed</span>
                  <span className="font-mono text-amber-500">+{goalsToComplete}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={goalsToComplete}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setGoalsToComplete(v);
                    runPrediction(subjectAdj, targetAttendance, extraSessions, v);
                  }}
                  className="w-full accent-amber-500"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card p-6 lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-ink">Baseline vs. Simulated Trajectory</h2>
            <p className="text-xs text-muted">Subject-by-subject lift needed to reach rank #{proj.department_rank ?? 1}</p>
          </div>
          {simResult?.subjects?.length ? (
            <ResponsiveContainer width="100%" height={330}>
              <BarChart data={simResult.subjects}>
                <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend />
                <Bar dataKey="baseline" name="Current %" fill="#64748b" radius={[6, 6, 0, 0]} />
                <Bar dataKey="simulated" name="Simulated %" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-72 items-center justify-center text-sm text-muted">
              Complete an assessment or diagnostic quiz to unlock subject-level simulations.
            </div>
          )}
        </section>
      </div>

      {/* Complementary Peer Study Squad Matcher */}
      <section className="card p-6 sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-500/15 p-2.5 text-indigo-500">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-ink">Complementary Peer Study Squad Matches</h2>
              <p className="text-xs text-muted">
                Privacy-safe departmental peers who score 78%+ in your lowest subject and can mutually swap strengths.
              </p>
            </div>
          </div>
        </div>

        {(baseline?.peer_squad || []).length === 0 ? (
          <p className="rounded-xl border border-line bg-canvas/60 p-4 text-xs text-muted">
            Complete more subject assessments to compute complementary peer matches in your department.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {baseline.peer_squad.map((peer) => (
              <div key={peer.peer_code} className="rounded-2xl border border-line bg-canvas/70 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold text-ink">{peer.display_name}</span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {peer.synergy_score}% Match
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-muted">Semester {peer.semester}</p>
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-ink">
                    <CheckCircle2 className="h-3.5 w-3.5 text-teal-500" />
                    <span>Strong in <strong>{peer.can_help_you_with}</strong> ({peer.their_score}%)</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-muted">
                    <Brain className="h-3.5 w-3.5 text-indigo-500" />
                    <span>Looking for help in <strong>{peer.needs_help_in}</strong></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}

function SimKpi({ label, value, delta, positive, icon: Icon }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
        <Icon className="h-4 w-4 text-accent dark:text-teal-300" />
      </div>
      <p className="mt-2 font-display text-3xl font-bold tabular-nums text-ink">{value}</p>
      {delta && (
        <p className={`mt-1 text-xs font-semibold ${positive ? "text-emerald-600 dark:text-emerald-400" : "text-amber-500"}`}>
          {delta}
        </p>
      )}
    </div>
  );
}
