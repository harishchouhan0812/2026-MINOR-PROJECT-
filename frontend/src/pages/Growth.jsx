import { useEffect, useState } from "react";
import api from "../services/api";
import { LoadingState, MetricCard } from "../components/ui.jsx";

function color(count) {
  if (!count) return "bg-slate-100";
  if (count === 1) return "bg-teal-200";
  if (count === 2) return "bg-teal-400";
  return "bg-teal-700";
}

export default function Growth() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get("/growth").then((res) => setData(res.data));
  }, []);
  if (!data) return <LoadingState />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Growth tracker</h1>
        <p className="mt-2 max-w-2xl text-muted">{data.note}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <MetricCard label="This week" value={data.weekly_activity} hint="Recorded activities" />
        <MetricCard label="This month" value={data.monthly_activity} hint="Recorded activities" />
        <MetricCard label="Active goals" value={data.active_goals} hint={`${data.completed_goals.length} completed`} />
      </div>
      <section className="card p-5">
        <h2 className="text-sm font-medium">Learning activity</h2>
        <div className="mt-4 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1">
          {data.heatmap.map((day) => (
            <div key={day.date} title={`${day.date}: ${day.count} recorded`} className={`h-3.5 rounded-sm ${color(day.count)}`} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">Light cells are quiet days. They are not scored against you.</p>
      </section>
      <section className="card p-5">
        <h2 className="text-sm font-medium">Completed goals</h2>
        {data.completed_goals.length ? (
          <ul className="mt-3 space-y-2 text-sm">
            {data.completed_goals.map((item) => <li key={item.id}>{item.title}</li>)}
          </ul>
        ) : <p className="mt-2 text-sm text-muted">No completed goals yet.</p>}
      </section>
    </div>
  );
}
