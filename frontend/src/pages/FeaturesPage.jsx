import { Link } from "react-router-dom";
import {
  Award,
  BookOpenCheck,
  Brain,
  Cpu,
  KeyRound,
  LineChart,
  ShieldCheck,
  Sliders,
  Target,
  Trophy,
  Users,
} from "lucide-react";

const FEATURE_BLOCKS = [
  {
    icon: Sliders,
    badge: "Unique USP",
    title: "Academic Digital Twin & What-If Simulator",
    points: [
      "Adjust individual subject target scores and attendance % with real-time recalculation",
      "Calls the trained 25-feature ML Risk Classifier to preview risk drop",
      "Computes projected Department Rank, Career Readiness Index, and 1-Click Goal commitment",
    ],
  },
  {
    icon: KeyRound,
    badge: "Personal AI API",
    title: "Multi-Provider Personal AI Mentor",
    points: [
      "Works out-of-the-box via Built-in Context Engine even with zero external API keys",
      "Students can plug in OpenAI, Google Gemini, Groq, OpenRouter, or local Ollama keys",
      "Includes live connection latency testing, persona switching, and 1-Click Save-as-Goal",
    ],
  },
  {
    icon: Trophy,
    badge: "Gamification 2.0",
    title: "Competitions, Hexagonal Badges & Rewards Store",
    points: [
      "Enroll in 7-Day Focus Sprints, Diagnostic Mastery Cups, and Grand Prix tournaments",
      "Auto-synced progress bars and 10+ tiered SVG hexagonal badges (Bronze to Platinum)",
      "Redeem earned XP for Priority 1:1 Faculty Advising Passes and Verified Credentials",
    ],
  },
  {
    icon: Cpu,
    badge: "Faculty Command",
    title: "Closed-Loop Intervention & Efficacy Engine",
    points: [
      "Replaces static tables with risk-tier charts, department benchmarks, and Student 360 drawers",
      "Explains WHY each student is flagged (Academic vs Attendance vs Engagement)",
      "Measures pre-intervention baseline % vs live recovery % across advising playbooks",
    ],
  },
  {
    icon: Users,
    badge: "Peer Intelligence",
    title: "Complementary Peer Study Squad Matcher",
    points: [
      "Matches peers in the same department who excel in your weakest subject",
      "Respects privacy-first anonymity until students opt in to public leaderboards",
      "Calculates mutual synergy score so both students benefit from study pods",
    ],
  },
  {
    icon: ShieldCheck,
    badge: "Privacy Architecture",
    title: "Strict Reflection & Telemetry Isolation",
    points: [
      "Private student bios, personal goals, and mentor chats never leak to faculty views",
      "Institutional dashboards suppress small cohorts (<3 records) automatically",
      "Role-based JWT authorization across Student, Faculty, College Admin, and System Admin",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="mb-12 max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
          Architecture &amp; Capabilities
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Every module engineered for measurable academic lift
        </h1>
        <p className="mt-4 text-base text-muted sm:text-lg">
          Explore the analytics, AI integrations, simulation mechanics, and institutional safeguards powering STUDENT OS.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {FEATURE_BLOCKS.map((block) => {
          const Icon = block.icon;
          return (
            <div key={block.title} className="card flex flex-col justify-between p-7">
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <div className="rounded-xl bg-accent/12 p-3 text-accent dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted">
                    {block.badge}
                  </span>
                </div>
                <h2 className="font-display text-lg font-bold text-ink">{block.title}</h2>
                <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-muted">
                  {block.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-14 glass-panel flex flex-wrap items-center justify-between gap-6 p-8">
        <div>
          <h3 className="font-display text-2xl font-bold text-ink">Ready to experience the live workspace?</h3>
          <p className="mt-1 text-sm text-muted">
            Sign in instantly with pre-loaded Student, Faculty, or Admin demo credentials—or register a new student profile.
          </p>
        </div>
        <div className="flex gap-3">
          <Link to="/register" className="rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:border-accent/40">
            Register Student
          </Link>
          <Link to="/login" className="rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-glow hover:bg-accent-dark">
            Sign In to Demo
          </Link>
        </div>
      </div>
    </div>
  );
}
