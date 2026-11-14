import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../services/api";
import { MetricCard } from "../components/ui.jsx";

export default function Institution() {
  const [data, setData] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ department_id: "", semester: "", academic_session: "2025-26-odd" });

  function load(next = filters) {
    const params = {};
    if (next.department_id) params.department_id = next.department_id;
    if (next.semester) params.semester = next.semester;
    if (next.academic_session) params.academic_session = next.academic_session;
    api.get("/dashboard/institution", { params }).then((res) => setData(res.data));
  }

  useEffect(() => {
    api.get("/catalog/departments").then((res) => setDepartments(res.data));
    load();
  }, []);

  if (!data) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Institutional analytics</h1>
        <p className="mt-2 text-muted">{data.note} Groups smaller than {data.minimum_group_size} records are suppressed.</p>
      </div>
      <div className="card grid gap-3 p-5 md:grid-cols-4">
        <select className="rounded-xl border border-line px-3 py-2" value={filters.department_id} onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}>
          <option value="">All departments</option>
          {departments.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <input className="rounded-xl border border-line px-3 py-2" placeholder="Semester" value={filters.semester} onChange={(e) => setFilters({ ...filters, semester: e.target.value })} />
        <input className="rounded-xl border border-line px-3 py-2" value={filters.academic_session} onChange={(e) => setFilters({ ...filters, academic_session: e.target.value })} />
        <button onClick={() => load()} className="rounded-xl bg-accent px-4 py-2 text-white">Apply filters</button>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Students" value={data.total_students} />
        <MetricCard label="Filtered cohort" value={data.filtered_students} />
        <MetricCard label="Diagnostic attempts" value={data.diagnostic_participation} />
      </div>
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-medium">Department counts</h2>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.departments}>
            <CartesianGrid stroke="#E4E9EF" vertical={false} />
            <XAxis dataKey="department" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" fill="#0F766E" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-medium">Subject performance (aggregate)</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.subject_performance}>
            <CartesianGrid stroke="#E4E9EF" vertical={false} />
            <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="average" fill="#0B5C56" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
