import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Cpu,
  Flame,
  Layers,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import Spatial3D from "../components/Spatial3D.jsx";
import BadgeEmblem from "../components/BadgeEmblem.jsx";

const USP_PILLARS = [
  {
    icon: Sliders,
    tag: "USP #1 · DIGITAL TWIN",
    title: "What-If Grade & Rank Simulator",
    desc: "Legacy portals only look backward. Students adjust subject sliders, attendance, and sprint goals to see live ML risk drops, rank gains, and Career Readiness in real time.",
    color: "text-teal-500 bg-teal-500/10 border-teal-500/20",
  },
  {
    icon: Activity,
    tag: "USP #2 · CLOSED-LOOP FACULTY",
    title: "Intervention Playbooks & Efficacy Lift",
    desc: "Faculty don't just stare at dull spreadsheets. Launch 1-click advising playbooks, inspect ML risk drivers, and measure actual recovery % lift over baseline.",
    color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: Brain,
    tag: "USP #3 · BYO-API MENTOR",
    title: "Personal AI Mentor (Zero-Lock-In)",
    desc: "Works immediately with our Built-in Context Engine, OR plug in your personal OpenAI, Google Gemini, Groq, or OpenRouter API key—strictly grounded in verified marks.",
    color: "text-cyan-500 bg-cyan-500/10 border-cyan-500/20",
  },
  {
    icon: Trophy,
    tag: "USP #4 · ARENAS & REWARDS",
    title: "Competitions, Hex Badges & XP Store",
    desc: "Turn consistency into momentum. Compete in 7-day sprints, unlock hexagonal metallic badges, and redeem XP for priority 1:1 faculty slots and micro-credentials.",
    color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  },
];

const COMPARISON_ROWS = [
  { feature: "Predictive ML Risk + Explainable Drivers", studentos: true, legacyLms: false, eab: true },
  { feature: "Interactive Student What-If Digital Twin", studentos: true, legacyLms: false, eab: false },
  { feature: "BYO-API Personal AI Mentor (Gemini / OpenAI / Groq)", studentos: true, legacyLms: false, eab: false },
  { feature: "Closed-Loop Faculty Intervention Efficacy Tracking", studentos: true, legacyLms: false, eab: true },
  { feature: "Competitive Arenas, Hex Badges & XP Reward Store", studentos: true, legacyLms: false, eab: false },
  { feature: "Complementary Peer Study Squad Matching", studentos: true, legacyLms: false, eab: false },
  { feature: "Privacy-First Role Isolation (Reflections Stay Private)", studentos: true, legacyLms: true, eab: false },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-teal-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 top-60 h-[520px] w-[520px] rounded-full bg-indigo-500/15 blur-[130px]" />

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-accent dark:text-teal-300" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
                Beyond Legacy LMS · 2026 Intelligence OS
              </span>
            </div>

            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-6xl">
              Predict academic risk.
              <br />
              <span className="bg-gradient-to-r from-teal-500 via-cyan-500 to-indigo-500 bg-clip-text text-transparent">
                Simulate every comeback.
              </span>
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              STUDENT OS unifies a <strong className="text-ink">Student Digital Twin Simulator</strong>, <strong className="text-ink">BYO-API AI Mentor</strong>, <strong className="text-ink">Competitive XP Arenas</strong>, and a <strong className="text-ink">Closed-Loop Faculty Command Center</strong>—replacing disconnected portals with one precision intelligence platform.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:from-teal-500 hover:to-cyan-500"
              >
                Launch Live Demo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface px-6 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-accent/40"
              >
                Create Student Account
              </Link>
              <Link
                to="/features"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
              >
                Explore USPs →
              </Link>
            </div>

            {/* Trust metrics strip */}
            <div className="grid grid-cols-3 gap-4 pt-4 sm:max-w-lg">
              <div className="rounded-2xl border border-line bg-surface/80 p-3.5">
                <p className="font-display text-2xl font-extrabold text-ink">25</p>
                <p className="text-[11px] font-medium text-muted">ML Risk Features</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface/80 p-3.5">
                <p className="font-display text-2xl font-extrabold text-accent dark:text-teal-300">500+</p>
                <p className="text-[11px] font-medium text-muted">Student Profiles Ready</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface/80 p-3.5">
                <p className="font-display text-2xl font-extrabold text-indigo-500">5+</p>
                <p className="text-[11px] font-medium text-muted">AI API Providers</p>
              </div>
            </div>
          </motion.div>

          {/* Right 3D Neural Core + Floating Badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="glass-panel relative overflow-hidden p-6">
              <div className="h-72 w-full sm:h-80">
                <Spatial3D variant="neural" className="h-full w-full" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/80 p-3">
                  <BadgeEmblem code="grand_prix" tier="platinum" earned size="sm" />
                  <div>
                    <p className="text-xs font-bold text-ink">Hex Crest Badges</p>
                    <p className="text-[11px] text-muted">10+ Tiered Milestones</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border border-line bg-canvas/80 p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-500">
                    <Cpu className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink">SVM Risk Core</p>
                    <p className="text-[11px] text-muted">Explainable Drivers</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* USP Pillars Grid */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="mb-10 max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
            Built to Outperform Competitors
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Four breakthroughs legacy EdTech platforms miss
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {USP_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card p-7 transition-all hover:border-accent/35 hover:shadow-soft-lg">
                <div className="mb-4 flex items-center justify-between">
                  <div className={`inline-flex rounded-xl border p-3 ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted">
                    {item.tag}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Competitive Comparison Table */}
      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="glass-panel overflow-hidden p-6 sm:p-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
                Market Differentiation
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-ink sm:text-3xl">
                How STUDENT OS beats legacy LMS &amp; enterprise advising suites
              </h2>
            </div>
            <Link to="/features" className="text-sm font-semibold text-accent hover:underline dark:text-teal-300">
              View full technical breakdown →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-line text-xs uppercase tracking-wider text-muted">
                  <th className="py-3.5 pr-4">Capability</th>
                  <th className="px-4 py-3.5 text-center font-bold text-accent dark:text-teal-300">STUDENT OS</th>
                  <th className="px-4 py-3.5 text-center">Legacy LMS</th>
                  <th className="px-4 py-3.5 text-center">Enterprise CRM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-canvas/40">
                    <td className="py-3.5 pr-4 font-medium text-ink">{row.feature}</td>
                    <td className="px-4 py-3.5 text-center">
                      <CheckCircle2 className="mx-auto h-5 w-5 text-emerald-500" />
                    </td>
                    <td className="px-4 py-3.5 text-center text-muted">
                      {row.legacyLms ? <CheckCircle2 className="mx-auto h-4 w-4 text-slate-400" /> : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-center text-muted">
                      {row.eab ? <CheckCircle2 className="mx-auto h-4 w-4 text-slate-400" /> : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Role CTA Cards */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-8 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="card relative overflow-hidden p-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-500/25 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 dark:text-teal-300">
              <Flame className="h-3.5 w-3.5" /> Student OS Workspace
            </div>
            <h3 className="font-display text-2xl font-bold text-ink">For Students: Own Your Trajectory</h3>
            <p className="mt-2 text-sm text-muted">
              Simulate grade comebacks, connect your own AI Mentor API key, match with complementary Peer Study Squads, and win XP rewards &amp; hexagonal badges.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/register" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-dark">
                Register as Student
              </Link>
              <Link to="/login" className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-accent/40">
                Demo Student Login
              </Link>
            </div>
          </div>

          <div className="card relative overflow-hidden p-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              <Users className="h-3.5 w-3.5" /> Faculty &amp; Institutional Command
            </div>
            <h3 className="font-display text-2xl font-bold text-ink">For Faculty: Closed-Loop Interventions</h3>
            <p className="mt-2 text-sm text-muted">
              Monitor 500+ students with ML risk probabilities, inspect explainable drivers in a Student 360 drawer, and track intervention recovery lift—while keeping private reflections strictly confidential.
            </p>
            <div className="mt-6 flex gap-3">
              <Link to="/solutions" className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500">
                Explore Faculty Suite
              </Link>
              <Link to="/login" className="rounded-xl border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:border-indigo-400">
                Demo Faculty Login
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
