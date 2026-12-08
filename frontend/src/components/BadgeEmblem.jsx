import { Award, Crown, Flame, ShieldCheck, Sparkles, Target, Trophy, Zap } from "lucide-react";

const TIER_STYLES = {
  bronze: {
    ring: "from-amber-700 via-orange-500 to-amber-800",
    glow: "shadow-amber-700/20",
    pill: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30",
  },
  silver: {
    ring: "from-slate-300 via-slate-500 to-slate-400",
    glow: "shadow-slate-400/25",
    pill: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
  },
  gold: {
    ring: "from-yellow-400 via-amber-500 to-orange-500",
    glow: "shadow-amber-500/30",
    pill: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/35",
  },
  platinum: {
    ring: "from-teal-400 via-cyan-400 to-indigo-500",
    glow: "shadow-cyan-500/35",
    pill: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35",
  },
};

const ICON_MAP = {
  first_step: Zap,
  sprint_7: Flame,
  streak_30: Flame,
  diag_rookie: ShieldCheck,
  diag_champion: Trophy,
  goal_achiever: Target,
  goal_architect: Crown,
  xp_500: Sparkles,
  grand_prix: Crown,
  honor_roll: Award,
};

export default function BadgeEmblem({ code, tier = "silver", earned = false, size = "md" }) {
  const style = TIER_STYLES[tier] || TIER_STYLES.silver;
  const Icon = ICON_MAP[code] || Award;
  const dim = size === "sm" ? "h-12 w-12" : size === "lg" ? "h-20 w-20" : "h-16 w-16";
  const iconDim = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  return (
    <div className={`relative flex ${dim} shrink-0 items-center justify-center`}>
      {/* Hexagonal SVG crest */}
      <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`grad-${code}-${tier}`} x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={tier === "platinum" ? "#2dd4bf" : tier === "gold" ? "#fbbf24" : tier === "silver" ? "#cbd5e1" : "#f97316"} />
            <stop offset="100%" stopColor={tier === "platinum" ? "#6366f1" : tier === "gold" ? "#ea580c" : tier === "silver" ? "#64748b" : "#9a3412"} />
          </linearGradient>
        </defs>
        <polygon
          points="40,4 72,22 72,58 40,76 8,58 8,22"
          fill={earned ? `url(#grad-${code}-${tier})` : "rgba(148,163,184,0.12)"}
          fillOpacity={earned ? "0.22" : "1"}
          stroke={earned ? `url(#grad-${code}-${tier})` : "rgba(148,163,184,0.35)"}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
      <div
        className={`relative z-10 flex items-center justify-center rounded-full p-2 ${
          earned ? `bg-gradient-to-br ${style.ring} text-white shadow-lg ${style.glow}` : "text-muted opacity-50"
        }`}
      >
        <Icon className={iconDim} />
      </div>
    </div>
  );
}

export function getTierPillClass(tier) {
  return (TIER_STYLES[tier] || TIER_STYLES.silver).pill;
}
