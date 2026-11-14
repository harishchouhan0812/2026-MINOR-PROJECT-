import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [imports, setImports] = useState([]);
  const [audit, setAudit] = useState([]);
  const [message, setMessage] = useState("");

  function load() {
    api.get("/admin/users").then((res) => setUsers(res.data));
    api.get("/admin/import/history").then((res) => setImports(res.data));
    if (user?.role === "system_admin") {
      api.get("/admin/audit").then((res) => setAudit(res.data));
    }
  }

  useEffect(load, [user]);

  async function runImport() {
    const { data } = await api.post("/admin/import/csv");
    setMessage(`Import ${data.status}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl">Administration</h1>
        <p className="mt-2 text-muted">Manage demo users, synthetic imports, and sensitive-action audit records.</p>
      </div>
      <section className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium">Dataset import</h2>
          <button onClick={runImport} className="rounded-xl bg-accent px-4 py-2 text-sm text-white">Import bundled CSV dataset</button>
        </div>
        {message ? <p className="mt-2 text-sm text-accent">{message}</p> : null}
        <table className="mt-4 w-full text-left text-sm">
          <thead><tr className="text-muted"><th className="py-2">Batch</th><th>Status</th><th>When</th></tr></thead>
          <tbody>
            {imports.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="py-2">#{item.id}</td>
                <td>{item.status}</td>
                <td>{item.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card p-5">
        <h2 className="text-sm font-medium">Users</h2>
        <table className="mt-4 w-full text-left text-sm">
          <thead><tr className="text-muted"><th className="py-2">Name</th><th>Email</th><th>Role</th></tr></thead>
          <tbody>
            {users.map((item) => (
              <tr key={item.id} className="border-t border-line">
                <td className="py-2">{item.full_name}</td>
                <td>{item.email}</td>
                <td>{item.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {user?.role === "system_admin" ? (
        <section className="card p-5">
          <h2 className="text-sm font-medium">Audit log</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {audit.map((item) => (
              <li key={item.id}>{item.action} · {item.entity} · {item.created_at}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
