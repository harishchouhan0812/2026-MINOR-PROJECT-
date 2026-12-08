export default function BrandLogo({ size = "md", showTagline = true, subtitle = "Academic Intelligence" }) {
  const sizes = {
    sm: { box: "h-8 w-8", title: "text-sm", tag: "text-[9px]" },
    md: { box: "h-10 w-10", title: "text-sm", tag: "text-[10px]" },
    lg: { box: "h-12 w-12", title: "text-base", tag: "text-[11px]" },
  };
  const cfg = sizes[size] || sizes.md;

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className={`relative flex ${cfg.box} shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 via-cyan-600 to-indigo-600 p-1.5 shadow-glow`}>
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="sosPrism" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#99F6E4" stopOpacity="0.88" />
            </linearGradient>
          </defs>
          {/* Orbital intelligence ring */}
          <ellipse
            cx="20"
            cy="20"
            rx="15"
            ry="7.5"
            transform="rotate(-24 20 20)"
            stroke="white"
            strokeOpacity="0.55"
            strokeWidth="1.6"
          />
          {/* Faceted Scholar Prism */}
          <path
            d="M20 6L31 15.5L20 33L9 15.5L20 6Z"
            fill="url(#sosPrism)"
            fillOpacity="0.22"
            stroke="white"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path d="M20 6V33M9 15.5H31" stroke="white" strokeOpacity="0.7" strokeWidth="1.4" />
          {/* Core Spark Node */}
          <circle cx="20" cy="15.5" r="2.7" fill="#FFFFFF" />
          <circle cx="32.5" cy="14" r="2" fill="#5EEAD4" />
        </svg>
      </div>
      <div className="leading-tight">
        <p className={`font-display font-extrabold tracking-wider text-ink ${cfg.title}`}>
          STUDENT <span className="text-accent dark:text-teal-300">OS</span>
        </p>
        {showTagline && (
          <p className={`font-mono uppercase tracking-widest text-muted ${cfg.tag}`}>{subtitle}</p>
        )}
      </div>
    </div>
  );
}
