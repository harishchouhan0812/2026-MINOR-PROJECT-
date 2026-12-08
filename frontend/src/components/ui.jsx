export function MetricCard({ label, value, hint }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">{label}</p>
      <p className="mt-3 font-display text-3xl font-bold tabular-nums text-ink">{value ?? "—"}</p>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({ title, body }) {
  return (
    <div className="card p-8 text-center">
      <p className="font-display text-xl font-semibold text-ink">{title}</p>
      <p className="mt-2 text-sm text-muted">{body}</p>
    </div>
  );
}

export function ErrorState({ message }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
      {message}
    </div>
  );
}

export function LoadingState({ label = "Loading records…" }) {
  return <div className="card animate-pulse p-8 text-sm text-muted">{label}</div>;
}

export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-canvas text-muted border border-line",
    accent: "bg-accent/10 text-accent dark:text-teal-300 border border-accent/20",
    high: "bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20",
    low: "bg-slate-500/10 text-slate-600 dark:text-slate-300 border border-slate-500/20",
  };
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone] || tones.neutral}`}>
      {children}
    </span>
  );
}

export function Modal({ title, children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-lg p-6 shadow-soft-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-canvas hover:text-ink"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ProgressBar({ value }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-canvas">
      <div
        className="h-full rounded-full bg-accent transition-all duration-300"
        style={{ width: `${Math.max(0, Math.min(value || 0, 100))}%` }}
      />
    </div>
  );
}
