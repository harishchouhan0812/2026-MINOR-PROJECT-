import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorState } from "../components/ui.jsx";
import BrandLogo from "../components/BrandLogo.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [careerPaths, setCareerPaths] = useState([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    student_code: "",
    department_id: "",
    semester: 3,
    career_path_id: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/catalog/departments").then((res) => {
      const list = res.data || [];
      setDepartments(list);
      if (list.length > 0) {
        setForm((prev) => ({ ...prev, department_id: String(list[0].id) }));
      }
    }).catch(() => {});
    api.get("/catalog/career-paths").then((res) => setCareerPaths(res.data || [])).catch(() => {});
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        student_code: form.student_code.trim(),
        department_id: Number(form.department_id) || 1,
        semester: Number(form.semester) || 1,
        career_path_id: form.career_path_id ? Number(form.career_path_id) : null,
      });
      navigate("/app/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to complete registration.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-140px)] max-w-xl items-center px-5 py-12">
      <form onSubmit={onSubmit} className="glass-panel w-full p-7 sm:p-9">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo size="sm" subtitle="Student Onboarding" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-accent dark:text-teal-300">
            <UserPlus className="h-3.5 w-3.5" /> New Account
          </span>
        </div>

        <h1 className="font-display text-2xl font-extrabold text-ink">Create your STUDENT OS profile</h1>
        <p className="mt-1 text-sm text-muted">
          Set your department, semester, and career path to unlock diagnostics, Digital Twin simulations, and AI mentorship.
        </p>

        <div className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Full Name
              <input
                type="text"
                required
                placeholder="Aarav Sharma"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Student ID / Code
              <input
                type="text"
                required
                placeholder="CS2026-101"
                value={form.student_code}
                onChange={(e) => setForm({ ...form, student_code: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </label>
          </div>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            University Email
            <input
              type="email"
              required
              placeholder="name@studentos.demo"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </label>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Password (min 8 chars)
            <input
              type="password"
              required
              minLength={8}
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Department
              <select
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Semester
              <select
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}
                className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
            Career Goal (Personalizes AI Mentor)
            <select
              value={form.career_path_id}
              onChange={(e) => setForm({ ...form, career_path_id: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">Select career path (optional)</option>
              {careerPaths.map((cp) => (
                <option key={cp.id} value={cp.id}>{cp.name}</option>
              ))}
            </select>
          </label>
        </div>

        {error && (
          <div className="mt-4">
            <ErrorState message={error} />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:from-teal-500 hover:to-cyan-500 disabled:opacity-60"
        >
          {submitting ? "Creating Profile…" : "Create Account & Enter Workspace"}
        </button>

        <p className="mt-5 text-center text-xs text-muted">
          Already registered?{" "}
          <Link to="/login" className="font-semibold text-accent hover:underline dark:text-teal-300">
            Sign in here
          </Link>
        </p>
      </form>
    </div>
  );
}
