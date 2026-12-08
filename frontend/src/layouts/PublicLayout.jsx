import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, X, ArrowRight } from "lucide-react";
import BrandLogo from "../components/BrandLogo.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const navLinks = [
  { to: "/", label: "Home", end: true },
  { to: "/features", label: "Features & USP" },
  { to: "/solutions", label: "For Faculty & Teams" },
];

export default function PublicLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const portalPath = user?.role === "student" ? "/app/dashboard" : "/app/faculty";

  return (
    <div className="min-h-screen bg-canvas spatial-grid flex flex-col">
      {/* Sticky Marketing Navbar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Link to="/" className="shrink-0">
            <BrandLogo size="md" subtitle="Academic OS 2026" />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent/12 text-accent dark:text-teal-300"
                      : "text-muted hover:bg-canvas hover:text-ink"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <ThemeToggle />
            {user ? (
              <Link
                to={portalPath}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:from-teal-500 hover:to-cyan-500"
              >
                Open Workspace <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl border border-line bg-canvas px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-accent/40"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-glow transition-all hover:from-teal-500 hover:to-cyan-500"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-xl border border-line bg-canvas p-2 text-ink"
              aria-label="Toggle navigation"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-line bg-surface px-5 py-4 md:hidden">
            <nav className="space-y-2">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-xl px-4 py-2.5 text-sm font-medium ${
                      isActive ? "bg-accent/15 text-accent dark:text-teal-300" : "text-muted hover:bg-canvas"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl border border-line bg-canvas py-2.5 text-center text-sm font-semibold text-ink"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl bg-accent py-2.5 text-center text-sm font-semibold text-white"
                >
                  Register
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Multi-column Professional Footer */}
      <footer className="border-t border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-4 sm:px-8">
          <div className="space-y-3 md:col-span-2">
            <BrandLogo size="sm" subtitle="Next-Gen Student Success OS" />
            <p className="max-w-md text-xs leading-relaxed text-muted">
              Unifying predictive machine learning early warnings, explainable grey-area diagnostics, BYO-API personal AI mentorship, Digital Twin simulations, and closed-loop faculty interventions.
            </p>
          </div>
          <div>
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink">Platform</p>
            <ul className="space-y-2 text-xs text-muted">
              <li><Link to="/" className="hover:text-accent">Home Overview</Link></li>
              <li><Link to="/features" className="hover:text-accent">USP &amp; Capabilities</Link></li>
              <li><Link to="/solutions" className="hover:text-accent">Faculty &amp; Institution</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink">Access</p>
            <ul className="space-y-2 text-xs text-muted">
              <li><Link to="/login" className="hover:text-accent">Sign In (Demo Accounts)</Link></li>
              <li><Link to="/register" className="hover:text-accent">Student Registration</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-line px-6 py-4 text-center text-xs text-muted">
          © {new Date().getFullYear()} STUDENT OS · Industry-Grade Academic Intelligence Platform
        </div>
      </footer>
    </div>
  );
}
