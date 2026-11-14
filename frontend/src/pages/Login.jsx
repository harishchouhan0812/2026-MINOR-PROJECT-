import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorState } from "../components/ui.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("aarav.mehta@studentos.demo");
  const [password, setPassword] = useState("Student@123");
  const [error, setError] = useState("");

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      navigate(user.role === "student" ? "/app/dashboard" : "/app/institution");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to sign in");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-10 md:grid-cols-2">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Student intelligence</p>
          <h1 className="mt-4 font-display text-5xl font-bold leading-tight text-slate-900 dark:text-slate-100">
            Understand yourself.<br />Improve yourself.
          </h1>
          <p className="mt-4 max-w-md text-lg text-slate-600 dark:text-slate-300">
            STUDENT OS turns academic records into evidence-backed insights. Track your growth, achieve your goals, and unlock your potential.
          </p>
        </div>
        <form onSubmit={onSubmit} className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-700 dark:bg-slate-800">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">Sign in</h2>
          <label className="mt-6 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Email
            <input 
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
            />
          </label>
          <label className="mt-4 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Password
            <input 
              type="password" 
              className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
          </label>
          {error ? <div className="mt-4"><ErrorState message={error} /></div> : null}
          <button className="mt-6 w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-3 font-semibold text-white shadow-lg transition-all hover:shadow-xl hover:scale-[1.02]">
            Continue
          </button>
          <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
            New student? <Link className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400" to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
