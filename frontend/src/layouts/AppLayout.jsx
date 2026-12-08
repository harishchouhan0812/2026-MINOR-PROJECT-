import { useEffect, useState } from "react";
import {
  Activity,
  BookOpenCheck,
  Brain,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Sliders,
  Target,
  Trophy,
  Upload,
  UserCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import api from "../services/api";
import BrandLogo from "../components/BrandLogo.jsx";
import PointsDisplay from "../components/PointsDisplay.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const studentLinks = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/insights", label: "Grey Areas", icon: Brain },
  { to: "/app/diagnostics", label: "Diagnostics", icon: BookOpenCheck },
  { to: "/app/planner", label: "Planner", icon: Target },
  { to: "/app/growth", label: "Growth", icon: LineChart },
  { to: "/app/competitions", label: "Arenas & Rewards", icon: Trophy },
  { to: "/app/simulator", label: "Digital Twin", icon: Sliders },
  { to: "/app/mentor", label: "AI Mentor", icon: MessageSquare },
  { to: "/app/profile", label: "Profile", icon: UserRound },
];

const facultyLinks = [
  { to: "/app/faculty", label: "Cohort Risk Hub", icon: Users, end: true },
  { to: "/app/faculty/interventions", label: "Interventions", icon: Activity },
  { to: "/app/institution", label: "Cohort Analytics", icon: LayoutDashboard },
];

const adminLinks = [
  { to: "/app/faculty", label: "Cohort Risk Hub", icon: Users, end: true },
  { to: "/app/faculty/interventions", label: "Interventions", icon: Activity },
  { to: "/app/institution", label: "Cohort Analytics", icon: LayoutDashboard },
  { to: "/app/users", label: "User Accounts", icon: UserCheck },
  { to: "/app/admin", label: "Import Dataset", icon: Upload },
];

const systemLinks = [
  { to: "/app/faculty", label: "Cohort Risk Hub", icon: Users, end: true },
  { to: "/app/faculty/interventions", label: "Interventions", icon: Activity },
  { to: "/app/institution", label: "Cohort Analytics", icon: LayoutDashboard },
  { to: "/app/users", label: "User Accounts", icon: UserCheck },
  { to: "/app/admin", label: "System Admin", icon: Settings },
];

function linksFor(role) {
  if (role === "student") return studentLinks;
  if (role === "faculty") return facultyLinks;
  if (role === "college_admin") return adminLinks;
  return systemLinks;
}

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [xpStats, setXpStats] = useState(null);

  useEffect(() => {
    if (user?.role === "student") {
      api
        .get("/competitions/overview")
        .then((res) => setXpStats(res.data?.wallet || null))
        .catch(() => {});
    }
  }, [user?.role]);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const navItems = linksFor(user?.role);

  return (
    <div className="min-h-screen bg-canvas spatial-grid transition-colors duration-300">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface/90 px-4 py-6 backdrop-blur-xl md:flex">
        <Link to="/" className="px-2">
          <BrandLogo size="sm" subtitle="Intelligence 2026" />
        </Link>

        <nav className="mt-7 flex-1 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-accent/12 text-accent dark:bg-teal-500/15 dark:text-teal-300 shadow-soft"
                      : "text-muted hover:bg-canvas hover:text-ink"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2.5 rounded-xl border border-line bg-canvas/60 px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col border-r border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <Link to="/" onClick={() => setMobileOpen(false)}>
                <BrandLogo size="sm" showTagline={false} />
              </Link>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1.5 text-muted hover:bg-canvas">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-6 flex-1 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        isActive ? "bg-accent/15 text-accent dark:text-teal-300" : "text-muted hover:bg-canvas"
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-muted hover:text-red-500"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-surface/80 px-4 py-3 backdrop-blur-xl md:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-xl border border-line bg-canvas p-2 text-ink md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-muted">Active Workspace</p>
                <p className="font-display text-sm font-semibold text-ink">{user?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user?.role === "student" && xpStats && (
                <Link to="/app/competitions" className="hidden sm:block">
                  <PointsDisplay points={xpStats.available_xp ?? 0} level={xpStats.level ?? 1} />
                </Link>
              )}
              <ThemeToggle />
              <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent dark:text-teal-300">
                {user?.role?.replaceAll("_", " ")}
              </span>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
