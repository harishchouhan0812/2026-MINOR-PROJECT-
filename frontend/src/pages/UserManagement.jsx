import { useEffect, useState } from "react";
import { Users, Ban, CheckCircle, Search, AlertTriangle } from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [action, setAction] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/users");
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    setError("");
    setNotice("");
    try {
      const { data } = await api.delete(`/admin/users/${userId}`);
      setNotice(data.message || "User deleted successfully.");
      setSelectedUser(null);
      setAction(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete user");
    }
  };

  const handleToggleSuspend = async (userId, shouldSuspend) => {
    setError("");
    setNotice("");
    try {
      const { data } = await api.patch(`/admin/users/${userId}/suspend`, { suspend: shouldSuspend });
      setNotice(data.message || (shouldSuspend ? "User suspended." : "User activated."));
      setSelectedUser(null);
      setAction(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update user status");
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      (user.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "student":
        return "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/25";
      case "faculty":
        return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25";
      case "college_admin":
        return "bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/25";
      case "system_admin":
        return "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/25";
      default:
        return "bg-canvas text-muted border-line";
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-24" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      <div>
        <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">User Accounts</h1>
        <p className="mt-1 text-sm text-muted">Manage, suspend, or remove user access across the platform.</p>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-line bg-canvas py-2.5 pl-10 pr-4 text-sm text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-line bg-canvas/60 px-5 py-3.5">
          <h2 className="font-display text-sm font-bold text-ink">All Users ({filteredUsers.length})</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-line bg-canvas/40 text-[11px] font-semibold uppercase tracking-wider text-muted">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-canvas/50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                        {(user.full_name || "?").charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-ink">{user.full_name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-muted">{user.email}</td>
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeColor(user.role)}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {user.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle className="h-3 w-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-red-500/25 bg-red-500/15 px-2.5 py-0.5 text-xs font-semibold text-red-700 dark:text-red-300">
                        <Ban className="h-3 w-3" /> Suspended
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setAction("suspend");
                        }}
                        className={`rounded-lg border px-3 py-1 text-xs font-semibold transition-colors ${
                          user.is_active
                            ? "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                        }`}
                      >
                        {user.is_active ? "Suspend" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedUser(user);
                          setAction("delete");
                        }}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/20"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="py-10 text-center text-sm text-muted">
            <Users className="mx-auto mb-2 h-8 w-8 opacity-40" />
            No matching users found.
          </div>
        )}
      </div>

      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => {
            setSelectedUser(null);
            setAction(null);
          }}
        >
          <div className="card w-full max-w-md overflow-hidden shadow-soft-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-line px-5 py-4">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <h3 className="font-display text-base font-bold text-ink">
                Confirm {action === "delete" ? "Deletion" : "Status Change"}
              </h3>
            </div>

            <div className="space-y-3 p-5 text-sm text-muted">
              <p>
                {action === "delete"
                  ? "Permanently delete this user account?"
                  : selectedUser.is_active
                  ? "Suspend this account? The user will be unable to sign in."
                  : "Reactivate this account?"}
              </p>
              <div className="rounded-xl border border-line bg-canvas p-3">
                <p className="font-semibold text-ink">{selectedUser.full_name}</p>
                <p className="font-mono text-xs text-muted">{selectedUser.email}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-line bg-canvas/50 px-5 py-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedUser(null);
                  setAction(null);
                }}
                className="rounded-xl border border-line bg-surface px-4 py-2 text-xs font-semibold text-muted hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (action === "delete") {
                    handleDeleteUser(selectedUser.id);
                  } else {
                    handleToggleSuspend(selectedUser.id, selectedUser.is_active);
                  }
                }}
                className={`rounded-xl px-4 py-2 text-xs font-semibold text-white ${
                  action === "delete"
                    ? "bg-red-600 hover:bg-red-500"
                    : selectedUser.is_active
                    ? "bg-amber-600 hover:bg-amber-500"
                    : "bg-emerald-600 hover:bg-emerald-500"
                }`}
              >
                {action === "delete" ? "Delete Account" : selectedUser.is_active ? "Suspend User" : "Activate User"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
