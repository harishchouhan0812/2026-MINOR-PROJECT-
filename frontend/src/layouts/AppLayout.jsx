import {
  BookOpenCheck,
  Brain,
  Compass,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  LogOut,
  MessageSquare,
  Settings,
  Target,
  Upload,
  UserRound,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";

const studentLinks = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/insights", label: "Grey areas", icon: Brain },
  { to: "/app/diagnostics", label: "Diagnostics", icon: BookOpenCheck },
  { to: "/app/planner", label: "Planner", icon: Target },
  { to: "/app/growth", label: "Growth", icon: LineChart },
  { to: "/app/mentor", label: "Mentor", icon: MessageSquare },
  { to: "/app/profile", label: "Profile", icon: UserRound },
];

const facultyLinks = [
  { to: "/app/institution", label: "Class analytics", icon: Users },
];

const adminLinks = [
  { to: "/app/institution", label: "College analytics", icon: Compass },
  { to: "/app/admin", label: "Administration", icon: Upload },
];

const systemLinks = [
  { to: "/app/institution", label: "College analytics", icon: Compass },
  { to: "/app/admin", label: "System", icon: Settings },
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

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-canvas dark:bg-slate-900 transition-colors duration-300">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-line dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-6 md:block">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-accent" />
          <div>
            <p className="text-sm font-semibold tracking-wide text-ink">STUDENT OS</p>
            <p className="text-xs text-muted">Understand. Improve.</p>
          </div>
        </div>
        <nav className="mt-8 space-y-1">
          {linksFor(user?.role).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${
                    isActive ? "bg-accent-soft text-accent-dark dark:bg-accent/20 dark:text-accent" : "text-muted hover:bg-canvas dark:hover:bg-slate-700"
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
          className="absolute bottom-6 left-5 right-5 flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-canvas dark:hover:bg-slate-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </aside>
      <div className="md:pl-64">
        <header className="sticky top-0 z-20 border-b border-line dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 px-4 py-3 backdrop-blur md:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Signed in as</p>
              <p className="font-medium text-ink">{user?.full_name}</p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <span className="rounded-full bg-accent-soft dark:bg-accent/20 px-3 py-1 text-xs text-accent-dark dark:text-accent">{user?.role}</span>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
