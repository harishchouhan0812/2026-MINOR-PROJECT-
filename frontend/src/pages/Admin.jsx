import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorState } from "../components/ui.jsx";

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [imports, setImports] = useState([]);
  const [audit, setAudit] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function load() {
    api.get("/admin/users").then((res) => setUsers(res.data)).catch(() => {});
    api.get("/admin/import/history").then((res) => setImports(res.data)).catch(() => {});
    if (user?.role === "system_admin") {
      api.get("/admin/audit").then((res) => setAudit(res.data)).catch(() => {});
    }
  }

  useEffect(load, [user]);

  async function runImport() {
    setError("");
    setMessage("");
    try {
      const { data } = await api.post("/admin/import/csv");
      setMessage(`Dataset import status: ${data.status}`);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to run dataset import");
    }
  }

  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}

      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">Administration</h1>
        <p className="mt-1 text-sm text-muted">
          Manage dataset imports, account directory, and sensitive-action audit logs.
        </p>
      </div>

      <section className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Dataset Import</h2>
            <p className="text-xs text-muted">Ingest bundled synthetic academic records idempotently</p>
          </div>
          <button
            type="button"
            onClick={runImport}
            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark"
          >
            Import Bundled CSV Dataset
          </button>
        </div>
        {message && <p className="mt-3 text-sm font-medium text-accent dark:text-teal-300">{message}</p>}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="py-2.5">Batch</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {imports.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 font-mono text-xs text-ink">#{item.id}</td>
                  <td className="py-2.5 text-ink">{item.status}</td>
                  <td className="py-2.5 font-mono text-xs text-muted">{item.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="mb-4 font-display text-lg font-bold text-ink">Users ({users.length})</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 font-medium text-ink">{item.full_name}</td>
                  <td className="py-2.5 font-mono text-xs text-muted">{item.email}</td>
                  <td className="py-2.5 font-mono text-xs text-accent dark:text-teal-300">{item.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {user?.role === "system_admin" && (
        <section className="card p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-ink">Audit Log</h2>
          <ul className="space-y-2 text-xs text-muted">
            {audit.map((item) => (
              <li key={item.id} className="rounded-xl border border-line bg-canvas/60 px-3.5 py-2.5 font-mono">
                <span className="font-semibold text-ink">{item.action}</span> · {item.entity} · {item.created_at}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
