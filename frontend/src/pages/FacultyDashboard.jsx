import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Cpu,
  Download,
  Eye,
  Filter,
  Search,
  ShieldAlert,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

const PAGE_SIZE = 25;

const chartTooltipStyle = {
  backgroundColor: "rgb(var(--color-surface-rgb))",
  border: "1px solid rgb(var(--color-line-rgb))",
  borderRadius: "12px",
  color: "rgb(var(--color-ink-rgb))",
};

const RISK_BADGE = {
  critical: "border-red-500/30 bg-red-500/15 text-red-700 dark:text-red-300",
  high: "border-orange-500/30 bg-orange-500/15 text-orange-700 dark:text-orange-300",
  moderate: "border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300",
  low: "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};

export default function FacultyDashboard() {
  const [students, setStudents] = useState([]);
  const [overview, setOverview] = useState(null);
  const [playbooks, setPlaybooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [filterSemester, setFilterSemester] = useState("all");
  const [filterDept, setFilterDept] = useState("all");
  const [filterRisk, setFilterRisk] = useState("all");
  const [sortBy, setSortBy] = useState("rank");
  const [page, setPage] = useState(1);

  // Student 360 Drawer/Modal
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState(false);

  // Intervention Form inside 360 Modal
  const [playbookType, setPlaybookType] = useState("1on1_advising");
  const [ivTitle, setIvTitle] = useState("1:1 Academic Advising Sprint");
  const [ivPriority, setIvPriority] = useState("high");
  const [ivNotes, setIvNotes] = useState("");
  const [ivPlan, setIvPlan] = useState("");
  const [submittingIv, setSubmittingIv] = useState(false);

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [rankRes, ovRes, pbRes] = await Promise.all([
        api.get("/faculty/student-rankings"),
        api.get("/faculty/overview"),
        api.get("/faculty/playbooks"),
      ]);
      setStudents(Array.isArray(rankRes.data) ? rankRes.data : []);
      setOverview(ovRes.data || null);
      const pbs = Array.isArray(pbRes.data) ? pbRes.data : [];
      setPlaybooks(pbs);
      if (pbs.length > 0) {
        setPlaybookType(pbs[0].type);
        setIvTitle(pbs[0].title);
        setIvPriority(pbs[0].priority);
        setIvPlan(pbs[0].default_action_plan);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load faculty analytics");
    } finally {
      setLoading(false);
    }
  };

  const openStudent360 = async (student) => {
    setSelectedStudent(student);
    setTelemetry(null);
    setLoadingTelemetry(true);
    setNotice("");
    try {
      const { data } = await api.get(`/faculty/students/${student.student_id}/telemetry`);
      setTelemetry(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load student telemetry");
    } finally {
      setLoadingTelemetry(false);
    }
  };

  const handlePlaybookSelect = (type) => {
    setPlaybookType(type);
    const pb = playbooks.find((p) => p.type === type);
    if (pb) {
      setIvTitle(pb.title);
      setIvPriority(pb.priority);
      setIvPlan(pb.default_action_plan);
    }
  };

  const launchIntervention = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !ivTitle.trim()) return;
    setSubmittingIv(true);
    setError("");
    try {
      await api.post("/faculty/interventions", {
        student_id: selectedStudent.student_id,
        playbook_type: playbookType,
        title: ivTitle.trim(),
        priority: ivPriority,
        notes: ivNotes.trim() || null,
        action_plan: ivPlan.trim() || null,
      });
      setNotice(`Intervention launched for ${selectedStudent.student_name}.`);
      setIvNotes("");
      await Promise.all([openStudent360(selectedStudent), fetchAll()]);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create intervention");
    } finally {
      setSubmittingIv(false);
    }
  };

  const departments = useMemo(() => {
    const set = new Set(students.map((s) => s.department_name).filter(Boolean));
    return Array.from(set).sort();
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.toLowerCase();
    const list = students.filter((s) => {
      const matchesSearch =
        (s.student_name || "").toLowerCase().includes(q) ||
        (s.student_code || "").toLowerCase().includes(q);
      const matchesSem = filterSemester === "all" || s.semester === parseInt(filterSemester, 10);
      const matchesDept = filterDept === "all" || s.department_name === filterDept;
      const matchesRisk =
        filterRisk === "all" ||
        (filterRisk === "at_risk" ? s.at_risk : s.risk_tier === filterRisk);
      return matchesSearch && matchesSem && matchesDept && matchesRisk;
    });

    list.sort((a, b) => {
      if (sortBy === "risk_desc") return (b.risk_probability || 0) - (a.risk_probability || 0);
      if (sortBy === "attendance_asc") return (a.attendance_percentage || 0) - (b.attendance_percentage || 0);
      if (sortBy === "points_desc") return (b.total_points || 0) - (a.total_points || 0);
      return (a.rank || 0) - (b.rank || 0);
    });
    return list;
  }, [students, searchTerm, filterSemester, filterDept, filterRisk, sortBy]);

  useEffect(() => {
    setPage(1);
  }, [searchTerm, filterSemester, filterDept, filterRisk, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const pagedStudents = filteredStudents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCsv = () => {
    const header = ["Rank", "Name", "Code", "Department", "Semester", "Overall %", "Attendance %", "Risk Tier", "Risk Prob %", "Points"];
    const rows = filteredStudents.map((s) => [
      s.rank,
      `"${(s.student_name || "").replaceAll('"', '""')}"`,
      s.student_code || "",
      `"${(s.department_name || "").replaceAll('"', '""')}"`,
      s.semester || "",
      s.overall_percentage ?? 0,
      s.attendance_percentage ?? 0,
      s.risk_tier || "",
      Math.round((s.risk_probability || 0) * 100),
      s.total_points ?? 0,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "faculty_student_analytics.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !overview) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <div className="grid gap-4 md:grid-cols-5">
          <LoadingSkeleton className="h-24" />
          <LoadingSkeleton className="h-24" />
          <LoadingSkeleton className="h-24" />
          <LoadingSkeleton className="h-24" />
          <LoadingSkeleton className="h-24" />
        </div>
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const kpis = overview?.kpis || {};
  const ml = overview?.ml_engine || {};
  const efficacy = overview?.intervention_efficacy || {};

  return (
    <div className="space-y-7">
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Executive Command Header */}
      <section className="glass-panel relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1">
              <Cpu className="h-3.5 w-3.5 text-indigo-500" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                Faculty Command Center · {ml.model_name || "ML Engine"} ({ml.features_count || 25} Features)
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
              Cohort Risk &amp; Intervention Hub
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-muted">
              Real-time ML early warning, explainable risk drivers, and closed-loop intervention efficacy across {kpis.total_students || 0} students.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/app/faculty/interventions"
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20"
            >
              <Activity className="h-4 w-4" />
              Interventions ({efficacy.active_count || 0} Active)
            </Link>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-accent-dark"
            >
              <Download className="h-4 w-4" />
              Export Filtered CSV
            </button>
          </div>
        </div>
      </section>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <KpiCard label="Total Cohort" value={kpis.total_students ?? 0} icon={Users} tone="text-blue-500" />
        <KpiCard label="Avg Score" value={`${kpis.avg_performance ?? 0}%`} icon={TrendingUp} tone="text-teal-500" />
        <KpiCard label="Avg Attendance" value={`${kpis.avg_attendance ?? 0}%`} icon={CheckCircle2} tone="text-emerald-500" />
        <KpiCard label="At-Risk Flagged" value={kpis.at_risk_count ?? 0} icon={AlertTriangle} tone="text-red-500" />
        <KpiCard label="Top Scholars (85%+)" value={kpis.top_performers ?? 0} icon={Award} tone="text-amber-500" />
        <KpiCard
          label="Recovery Lift"
          value={`${efficacy.avg_recovery_delta >= 0 ? "+" : ""}${efficacy.avg_recovery_delta ?? 0}%`}
          icon={Activity}
          tone="text-indigo-500"
        />
      </div>

      {/* Visual Analytics Row */}
      {overview && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="card p-6 lg:col-span-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-bold text-ink">ML Risk Tier Distribution</h2>
                <p className="text-xs text-muted">Click any tier below in filters to isolate students</p>
              </div>
              <span className="rounded-full border border-line bg-canvas px-2.5 py-1 font-mono text-[10px] font-semibold uppercase text-muted">
                {ml.method === "ml" ? `F1 ${ml.f1_score}` : "Rule Engine"}
              </span>
            </div>
            <div className="grid items-center gap-4 sm:grid-cols-2">
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie
                    data={overview.risk_distribution}
                    dataKey="count"
                    nameKey="tier"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {overview.risk_distribution.map((entry) => (
                      <Cell key={entry.tier} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={chartTooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5">
                {overview.risk_distribution.map((item) => (
                  <div key={item.tier} className="flex items-center justify-between rounded-xl border border-line bg-canvas/60 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="font-medium text-ink">{item.tier}</span>
                    </div>
                    <span className="font-mono font-bold text-ink">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="card p-6 lg:col-span-7">
            <div className="mb-4">
              <h2 className="font-display text-base font-bold text-ink">Department Performance vs. Attendance</h2>
              <p className="text-xs text-muted">Cross-department comparison to locate systemic cohort dips</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={overview.department_breakdown}>
                <CartesianGrid stroke="rgba(148,163,184,0.2)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="department" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                <Tooltip contentStyle={chartTooltipStyle} />
                <Legend />
                <Bar dataKey="avg_performance" name="Avg Score %" fill="#14b8a6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="avg_attendance" name="Attendance %" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>
        </div>
      )}

      {/* Search, Filter & Sort Toolbar */}
      <div className="card grid gap-3 p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search student name or code..."
            className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>

        <select
          value={filterDept}
          onChange={(e) => setFilterDept(e.target.value)}
          className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-accent focus:outline-none md:col-span-2"
        >
          <option value="all">All Departments</option>
          {departments.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>

        <select
          value={filterSemester}
          onChange={(e) => setFilterSemester(e.target.value)}
          className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-accent focus:outline-none md:col-span-2"
        >
          <option value="all">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <option key={sem} value={sem}>Sem {sem}</option>
          ))}
        </select>

        <select
          value={filterRisk}
          onChange={(e) => setFilterRisk(e.target.value)}
          className="rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink focus:border-accent focus:outline-none md:col-span-2"
        >
          <option value="all">All Risk Tiers</option>
          <option value="at_risk">All At-Risk Flagged</option>
          <option value="critical">Critical Only</option>
          <option value="high">High Risk Only</option>
          <option value="moderate">Moderate Only</option>
          <option value="low">Healthy Only</option>
        </select>

        <div className="relative md:col-span-2">
          <Filter className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-8 pr-3 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="rank">Sort: Rank #1</option>
            <option value="risk_desc">Sort: Highest Risk</option>
            <option value="attendance_asc">Sort: Lowest Attendance</option>
            <option value="points_desc">Sort: Highest XP</option>
          </select>
        </div>
      </div>

      {/* Student Roster Table */}
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas/60 px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-ink">
            Student Intelligence Directory ({filteredStudents.length} matching)
          </h2>
          <span className="font-mono text-xs text-muted">
            Page {page} of {totalPages}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-line bg-canvas/40 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Dept / Sem</th>
                <th className="px-4 py-3">Performance</th>
                <th className="px-4 py-3">Attendance</th>
                <th className="px-4 py-3">ML Risk</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pagedStudents.map((student) => {
                const tier = student.risk_tier || "low";
                const probPct = Math.round((student.risk_probability || 0) * 100);
                const initial = (student.student_name || "?").charAt(0).toUpperCase();

                return (
                  <tr
                    key={student.student_id}
                    className={`transition-colors hover:bg-canvas/50 ${student.at_risk ? "bg-red-500/[0.03]" : ""}`}
                  >
                    <td className="px-4 py-3.5 font-mono text-sm font-bold text-ink">#{student.rank}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                            tier === "critical" || tier === "high" ? "bg-red-500" : "bg-accent"
                          }`}
                        >
                          {initial}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-ink">{student.student_name}</p>
                          <p className="font-mono text-[11px] text-muted">{student.student_code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted">
                      <p className="font-medium text-ink">{student.department_name}</p>
                      <p>Semester {student.semester}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-sm font-bold text-ink">{(student.overall_percentage || 0).toFixed(1)}%</p>
                      <p className="text-[11px] text-muted">{student.total_points || 0} XP</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          (student.attendance_percentage || 0) < 75 ? "text-red-600 dark:text-red-400" : "text-ink"
                        }`}
                      >
                        {(student.attendance_percentage || 0).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-col items-start gap-1">
                        <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${RISK_BADGE[tier] || RISK_BADGE.low}`}>
                          {tier} · {probPct}%
                        </span>
                        {student.open_interventions > 0 && (
                          <span className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                            {student.open_interventions} active playbook
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => openStudent360(student)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Inspect 360°
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredStudents.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted">No matching students found.</div>
        ) : (
          <div className="flex items-center justify-between border-t border-line bg-canvas/40 px-5 py-3">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <span className="text-xs text-muted">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredStudents.length)} of {filteredStudents.length}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Student 360 Telemetry & Intervention Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="card max-h-[90vh] w-full max-w-4xl overflow-y-auto shadow-soft-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-6 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="font-display text-xl font-bold text-ink">{selectedStudent.student_name}</h3>
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${RISK_BADGE[selectedStudent.risk_tier] || RISK_BADGE.low}`}>
                    {selectedStudent.risk_tier} ({Math.round((selectedStudent.risk_probability || 0) * 100)}% Risk)
                  </span>
                </div>
                <p className="font-mono text-xs text-muted">
                  {selectedStudent.student_code} · {selectedStudent.department_name} · Sem {selectedStudent.semester} · Cohort Rank #{selectedStudent.rank}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg p-1.5 text-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingTelemetry || !telemetry ? (
              <div className="p-8 text-center text-sm text-muted">Loading privacy-safe Student 360° telemetry…</div>
            ) : (
              <div className="space-y-6 p-6">
                {/* Privacy Banner */}
                <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas/70 px-4 py-2.5 text-xs text-muted">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-teal-500" />
                  <span>{telemetry.privacy_note}</span>
                </div>

                {/* Risk Drivers */}
                <div>
                  <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
                    Explainable ML Risk Drivers
                  </h4>
                  {(selectedStudent.risk_drivers || []).length > 0 ? (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {selectedStudent.risk_drivers.map((d, idx) => (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3 text-xs ${
                            d.severity === "critical"
                              ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                              : d.severity === "high"
                              ? "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300"
                              : "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                          }`}
                        >
                          <p className="font-bold uppercase">{d.factor}</p>
                          <p className="mt-0.5">{d.detail}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                      No risk drivers triggered — student is on a healthy academic trajectory.
                    </div>
                  )}
                </div>

                {/* Subjects & Weakest Topics */}
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-canvas/60 p-4">
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Subject Breakdown</h4>
                    {telemetry.subjects.length === 0 ? (
                      <p className="text-xs text-muted">No subject assessments recorded.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {telemetry.subjects.map((sub) => (
                          <div key={sub.subject} className="rounded-xl border border-line bg-surface p-3 text-xs">
                            <div className="flex items-center justify-between font-semibold text-ink">
                              <span>{sub.subject}</span>
                              <span className="font-mono">{sub.average}%</span>
                            </div>
                            <div className="mt-1 flex gap-3 text-[11px] text-muted">
                              <span>Theory: {sub.theory ?? "—"}%</span>
                              <span>Practical: {sub.practical ?? "—"}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-line bg-canvas/60 p-4">
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">Lowest-Scoring Topics</h4>
                    {telemetry.weakest_topics.length === 0 ? (
                      <p className="text-xs text-muted">No topic scores available yet.</p>
                    ) : (
                      <div className="space-y-2">
                        {telemetry.weakest_topics.map((t, i) => (
                          <div key={i} className="flex items-center justify-between rounded-xl border border-line bg-surface px-3 py-2 text-xs">
                            <div>
                              <p className="font-semibold text-ink">{t.topic}</p>
                              <p className="text-[11px] text-muted">{t.subject}</p>
                            </div>
                            <span className={`font-mono font-bold ${t.score_percent < 60 ? "text-red-500" : "text-ink"}`}>
                              {t.score_percent}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Launch Closed-Loop Intervention Playbook */}
                <form onSubmit={launchIntervention} className="rounded-2xl border border-indigo-500/25 bg-indigo-500/[0.04] p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ClipboardPlus className="h-5 w-5 text-indigo-500" />
                    <h4 className="font-display text-base font-bold text-ink">Launch Closed-Loop Intervention Playbook</h4>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-muted">
                      Playbook Template
                      <select
                        value={playbookType}
                        onChange={(e) => handlePlaybookSelect(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      >
                        {playbooks.map((pb) => (
                          <option key={pb.type} value={pb.type}>{pb.title}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-muted">
                      Priority
                      <select
                        value={ivPriority}
                        onChange={(e) => setIvPriority(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                      >
                        <option value="critical">Critical</option>
                        <option value="high">High</option>
                        <option value="moderate">Moderate</option>
                      </select>
                    </label>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block text-xs font-semibold text-muted">
                      Action Plan Steps
                      <textarea
                        rows={3}
                        value={ivPlan}
                        onChange={(e) => setIvPlan(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink focus:border-accent focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs font-semibold text-muted">
                      Faculty Advisor Notes
                      <textarea
                        rows={3}
                        placeholder="Add context for follow-up review..."
                        value={ivNotes}
                        onChange={(e) => setIvNotes(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-line bg-surface p-2.5 text-xs text-ink focus:border-accent focus:outline-none"
                      />
                    </label>
                  </div>
                  <div className="mt-4 flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingIv}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-indigo-500 disabled:opacity-50"
                    >
                      {submittingIv ? "Recording…" : "Launch Intervention & Track Recovery"}
                    </button>
                  </div>
                </form>

                {/* Existing Interventions for Student */}
                {telemetry.interventions.length > 0 && (
                  <div>
                    <h4 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
                      Recorded Interventions ({telemetry.interventions.length})
                    </h4>
                    <div className="space-y-2">
                      {telemetry.interventions.map((iv) => (
                        <div key={iv.id} className="flex items-center justify-between rounded-xl border border-line bg-canvas/60 px-4 py-3 text-xs">
                          <div>
                            <p className="font-semibold text-ink">{iv.title}</p>
                            <p className="text-muted">Baseline: {iv.baseline_percentage}% · {iv.notes || "No notes"}</p>
                          </div>
                          <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-ink">
                            {iv.status.replace("_", " ")}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink">{value}</p>
        </div>
        <Icon className={`h-5 w-5 shrink-0 ${tone}`} />
      </div>
    </div>
  );
}
