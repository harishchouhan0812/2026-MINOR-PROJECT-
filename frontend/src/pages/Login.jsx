import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Cpu, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorState } from "../components/ui.jsx";
import Spatial3D from "../components/Spatial3D.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const quickLogins = [
    { role: "Student", email: "tanvi.jain1@studentos.demo", password: "Student@123" },
    { role: "Faculty", email: "faculty.ananya@studentos.demo", password: "Faculty@123" },
    { role: "Admin", email: "admin.college@studentos.demo", password: "College@123" },
  ];

  const handleQuickLogin = (preset) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setError("");
  };

  async function onSubmit(event) {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      navigate(user.role === "student" ? "/app/dashboard" : "/app/faculty");
    } catch (err) {
      const errorDetail = err.response?.data?.detail || "Unable to sign in";
      setError(errorDetail);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 -top-32 h-[520px] w-[520px] rounded-full bg-teal-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-[520px] w-[520px] rounded-full bg-indigo-500/15 blur-[120px]" />

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-140px)] max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-12">
        {/* Left Spatial 3D Hero */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1.5">
            <Sparkles className="h-3.5 w-3.5 text-accent dark:text-teal-300" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
              2026 Academic Intelligence
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-ink sm:text-5xl">
            Understand yourself.
            <br />
            <span className="bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500 bg-clip-text text-transparent">
              Engineer your growth.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            STUDENT OS transforms academic assessments, topic diagnostics, and study telemetry into evidence-backed insights, Digital Twin simulations, and closed-loop faculty interventions.
          </p>

          <div className="glass-panel relative overflow-hidden p-4 sm:p-6">
            <div className="flex flex-col items-center gap-6 sm:flex-row">
              <div className="relative h-60 w-full shrink-0 sm:h-64 sm:w-64">
                <Spatial3D variant="neural" className="h-full w-full" />
                <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-line bg-surface/80 px-3 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted backdrop-blur">
                  Interactive 3D Core · Drag
                </span>
              </div>
              <div className="flex-1 space-y-3">
                <div className="rounded-2xl border border-line bg-canvas/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <Cpu className="h-4 w-4 text-teal-500" />
                    ML Risk + Digital Twin Engine
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Predicts at-risk probabilities across 25 features and lets students simulate their own grade comeback.
                  </p>
                </div>
                <div className="rounded-2xl border border-line bg-canvas/70 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <ShieldCheck className="h-4 w-4 text-indigo-500" />
                    Privacy-First Role Isolation
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Strict separation between student personal reflections, faculty cohort analytics, and admin controls.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-5">
          <form onSubmit={onSubmit} className="glass-panel p-7 sm:p-9">
            <h2 className="font-display text-2xl font-bold text-ink">Sign in to workspace</h2>
            <p className="mt-1 text-sm text-muted">Access your student, faculty, or administrative portal.</p>

            {/* Quick Demo Login */}
            <div className="mt-6 rounded-2xl border border-line bg-canvas/70 p-4">
              <p className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                Quick Demo Access (1-Click Fill)
              </p>
              <div className="grid grid-cols-3 gap-2">
                {quickLogins.map((preset) => {
                  const active = email === preset.email;
                  return (
                    <button
                      key={preset.role}
                      type="button"
                      onClick={() => handleQuickLogin(preset)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
                        active
                          ? "border-accent bg-accent/15 text-accent dark:text-teal-300 shadow-soft"
                          : "border-line bg-surface text-muted hover:border-accent/40 hover:text-ink"
                      }`}
                    >
                      {preset.role}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-line" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted">Credentials</span>
              <div className="h-px flex-1 bg-line" />
            </div>

            <div className="space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Email Address
                <input
                  type="email"
                  required
                  placeholder="name@studentos.demo"
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Password
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-sm text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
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
              {submitting ? "Authenticating…" : "Continue to Platform"}
            </button>

            <p className="mt-5 text-center text-xs text-muted">
              New student?{" "}
              <Link to="/register" className="font-semibold text-accent hover:underline dark:text-teal-300">
                Create a free student profile
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
