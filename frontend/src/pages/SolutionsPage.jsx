import { Link } from "react-router-dom";
import { AlertTriangle, BarChart3, CheckCircle2, ClipboardCheck, GraduationCap, Shield, Users } from "lucide-react";

const WORKFLOWS = [
  {
    role: "Students",
    icon: GraduationCap,
    accent: "text-teal-500 bg-teal-500/10 border-teal-500/20",
    headline: "Turn blind spots into ranked mastery",
    steps: [
      "Detect theory-vs-practical imbalances and weak topics automatically in Grey Areas",
      "Run What-If grade & attendance simulations in your Digital Twin before exams",
      "Use your own OpenAI / Gemini / Groq API key (or built-in engine) in AI Mentor",
      "Compete in weekly sprints, earn Hex Badges, and unlock campus & advising rewards",
    ],
  },
  {
    role: "Faculty & Advisors",
    icon: AlertTriangle,
    accent: "text-indigo-500 bg-indigo-500/10 border-indigo-500/20",
    headline: "Intervene early with explainable ML signals",
    steps: [
      "Filter 500+ students by Critical/High ML risk tier, department, and semester",
      "Inspect privacy-safe Student 360 telemetry (subjects, attendance, weak topics)",
      "Launch 1-click advising, attendance recovery, or peer-squad playbooks",
      "Verify whether interventions improved performance with baseline vs. current delta",
    ],
  },
  {
    role: "College & System Admins",
    icon: Shield,
    accent: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    headline: "Govern cohorts with audit trails and privacy guardrails",
    steps: [
      "Import multi-department institutional datasets idempotently with batch history",
      "Manage account lifecycle (suspend, reactivate, remove) with audit logging",
      "Analyze aggregate department & subject health with small-group suppression (<3)",
      "Maintain strict separation between student private notes and institutional BI",
    ],
  },
];

export default function SolutionsPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
      <div className="mb-12 max-w-3xl">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo-500">
          Multi-Role Ecosystem
        </p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-ink sm:text-5xl">
          Purpose-built workflows for every campus stakeholder
        </h1>
        <p className="mt-4 text-base text-muted sm:text-lg">
          Instead of forcing students, faculty, and administrators into the same generic view, STUDENT OS tailors every dashboard and safeguard to the role.
        </p>
      </div>

      <div className="grid gap-7 lg:grid-cols-3">
        {WORKFLOWS.map((wf) => {
          const Icon = wf.icon;
          return (
            <div key={wf.role} className="card flex flex-col justify-between p-7">
              <div>
                <div className={`mb-5 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold ${wf.accent}`}>
                  <Icon className="h-4 w-4" />
                  {wf.role}
                </div>
                <h2 className="font-display text-xl font-bold text-ink">{wf.headline}</h2>
                <ul className="mt-5 space-y-3 text-sm text-muted">
                  {wf.steps.map((step) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7 border-t border-line pt-5">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent hover:underline dark:text-teal-300"
                >
                  Try {wf.role} Portal →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        <div className="card p-6">
          <BarChart3 className="mb-3 h-6 w-6 text-teal-500" />
          <h3 className="font-display text-base font-bold text-ink">ML Risk Pipeline</h3>
          <p className="mt-1 text-xs text-muted">
            Trained SVM Classifier across 25 academic, attendance, variance, and engagement features with automatic heuristic fallback.
          </p>
        </div>
        <div className="card p-6">
          <ClipboardCheck className="mb-3 h-6 w-6 text-indigo-500" />
          <h3 className="font-display text-base font-bold text-ink">Closed-Loop Efficacy</h3>
          <p className="mt-1 text-xs text-muted">
            Every faculty intervention records baseline score at creation so recovery lift is quantified automatically.
          </p>
        </div>
        <div className="card p-6">
          <Users className="mb-3 h-6 w-6 text-amber-500" />
          <h3 className="font-display text-base font-bold text-ink">500-Student Synthetic Cohort</h3>
          <p className="mt-1 text-xs text-muted">
            Pre-populated with realistic multi-department grades, attendance summaries, diagnostic questions, and career tracks.
          </p>
        </div>
      </div>
    </div>
  );
}
