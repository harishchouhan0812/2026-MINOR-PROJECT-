import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  Calendar,
  CheckCircle2,
  Cpu,
  Flame,
  Gift,
  Medal,
  Shield,
  Sparkles,
  Trophy,
  Users,
  X,
  Zap,
} from "lucide-react";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";
import BadgeEmblem, { getTierPillClass } from "../components/BadgeEmblem.jsx";

const REWARD_ICONS = {
  shield: Shield,
  calendar: Calendar,
  award: Award,
  cpu: Cpu,
  sparkles: Sparkles,
  gift: Gift,
};

export default function CompetitionsPage() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("arenas");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [leaderboard, setLeaderboard] = useState(null);

  useEffect(() => {
    load();
  }, []);

  const load = () => {
    api
      .get("/competitions/overview")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load competitions"))
      .finally(() => setLoading(false));
  };

  const handleJoin = async (id) => {
    setError("");
    setNotice("");
    try {
      await api.post(`/competitions/${id}/join`);
      setNotice("Joined arena! Your existing and new study telemetry syncs automatically.");
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to join arena");
    }
  };

  const handleClaim = async (id) => {
    setError("");
    setNotice("");
    try {
      const res = await api.post(`/competitions/${id}/claim`);
      setNotice(`Claimed +${res.data.reward_xp} XP and unlocked a new arena badge!`);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to claim reward");
    }
  };

  const handleRedeem = async (rewardId) => {
    setError("");
    setNotice("");
    try {
      const res = await api.post(`/competitions/rewards/${rewardId}/redeem`);
      setNotice(`Unlocked "${res.data.reward_title}"! Voucher code: ${res.data.voucher_code}`);
      load();
    } catch (err) {
      setError(err.response?.data?.detail || "Insufficient XP for this reward");
    }
  };

  const openLeaderboard = async (id) => {
    try {
      const res = await api.get(`/competitions/${id}/leaderboard`);
      setLeaderboard(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to load leaderboard");
    }
  };

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-44" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const wallet = data?.wallet || {};
  const competitions = data?.competitions || [];
  const badges = data?.badges || [];
  const rewards = data?.rewards || [];
  const redemptions = data?.redemptions || [];

  return (
    <motion.div className="space-y-7" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Hero XP Wallet */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1">
              <Trophy className="h-4 w-4 text-amber-500" />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-300">
                Competitions · Badges · XP Store
              </span>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
              Arenas &amp; Rewards Vault
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted">
              Compete in structured academic sprints, unlock tiered hexagonal badges, and redeem XP for campus &amp; advising perks.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <WalletStat label="Available XP" value={wallet.available_xp ?? 0} icon={Zap} tone="text-amber-500" />
            <WalletStat label="Rank Tier" value={wallet.rank_tier || "Initiate"} icon={Medal} tone="text-teal-500" />
            <WalletStat label="Day Streak" value={`${wallet.streak ?? 0}d`} icon={Flame} tone="text-orange-500" />
            <WalletStat label="Badges" value={`${wallet.badges_earned ?? 0}/${wallet.badges_total ?? 0}`} icon={Award} tone="text-indigo-500" />
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "arenas", label: `Active Arenas (${competitions.length})`, icon: Trophy },
          { id: "badges", label: `Hex Badge Vault (${wallet.badges_earned ?? 0}/${wallet.badges_total ?? 0})`, icon: Award },
          { id: "rewards", label: `Rewards Store (${rewards.length})`, icon: Gift },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-all ${
                tab === item.id
                  ? "bg-accent text-white shadow-glow"
                  : "border border-line bg-surface text-muted hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Active Arenas */}
      {tab === "arenas" && (
        <div className="grid gap-5 md:grid-cols-2">
          {competitions.map((comp) => (
            <div key={comp.id} className="card flex flex-col justify-between p-6">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-0.5 font-mono text-[10px] font-semibold uppercase text-accent dark:text-teal-300">
                    {comp.category} · {comp.difficulty}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-500">
                    <Zap className="h-3.5 w-3.5" /> +{comp.reward_xp} XP
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-ink">{comp.title}</h3>
                <p className="mt-1 text-xs font-medium text-accent dark:text-teal-300">{comp.subtitle}</p>
                <p className="mt-2 text-xs leading-relaxed text-muted">{comp.description}</p>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-muted">
                      Progress: {comp.current_value} / {comp.target_value} {comp.metric_type}
                    </span>
                    <span className="font-mono font-bold text-ink">{comp.progress_percent}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-canvas">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all duration-500"
                      style={{ width: `${comp.progress_percent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> {comp.participants_count} joined
                  </span>
                  <button
                    type="button"
                    onClick={() => openLeaderboard(comp.id)}
                    className="font-semibold text-accent hover:underline dark:text-teal-300"
                  >
                    Leaderboard
                  </button>
                </div>

                <div className="flex gap-2">
                  {!comp.joined && (
                    <button
                      type="button"
                      onClick={() => handleJoin(comp.id)}
                      className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark"
                    >
                      Join Arena
                    </button>
                  )}
                  {comp.joined && !comp.completed && (
                    <span className="rounded-xl border border-line bg-canvas px-3.5 py-2 text-xs font-semibold text-muted">
                      In Progress
                    </span>
                  )}
                  {comp.completed && !comp.claimed && (
                    <button
                      type="button"
                      onClick={() => handleClaim(comp.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-white shadow-soft hover:bg-amber-600"
                    >
                      <Trophy className="h-3.5 w-3.5" /> Claim +{comp.reward_xp} XP
                    </button>
                  )}
                  {comp.claimed && (
                    <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Claimed
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Hex Badge Vault */}
      {tab === "badges" && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((b) => (
            <div
              key={b.code}
              className={`card flex items-start gap-4 p-5 transition-all ${
                b.earned ? "border-accent/35 shadow-soft-lg" : "opacity-80"
              }`}
            >
              <BadgeEmblem code={b.code} tier={b.tier} earned={b.earned} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${getTierPillClass(b.tier)}`}>
                    {b.tier}
                  </span>
                  <span className="font-mono text-[10px] text-muted">{b.category}</span>
                </div>
                <h3 className="mt-2 font-display text-base font-bold text-ink">{b.title}</h3>
                <p className="mt-0.5 text-xs text-muted">{b.description}</p>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between font-mono text-[10px] text-muted">
                    <span>{b.earned ? "Unlocked" : `${b.current}/${b.target}`}</span>
                    <span>{b.progress}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-canvas">
                    <div
                      className={`h-full rounded-full ${b.earned ? "bg-emerald-500" : "bg-accent/70"}`}
                      style={{ width: `${b.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Rewards Store */}
      {tab === "rewards" && (
        <div className="space-y-8">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rewards.map((r) => {
              const Icon = REWARD_ICONS[r.icon_name] || Gift;
              return (
                <div key={r.id} className="card flex flex-col justify-between p-6">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <div className="rounded-xl bg-amber-500/15 p-3 text-amber-500">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full border border-line bg-canvas px-3 py-1 font-mono text-[10px] font-semibold uppercase text-muted">
                        {r.category}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-ink">{r.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{r.description}</p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                    <span className="font-mono text-sm font-bold text-amber-500">{r.cost_xp} XP</span>
                    <button
                      type="button"
                      disabled={!r.affordable}
                      onClick={() => handleRedeem(r.id)}
                      className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {r.affordable ? "Redeem Reward" : "Need More XP"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {redemptions.length > 0 && (
            <section className="card p-6">
              <h2 className="mb-4 font-display text-lg font-bold text-ink">Your Unlocked Reward Vouchers</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {redemptions.map((red) => (
                  <div key={red.id} className="flex items-center justify-between rounded-xl border border-line bg-canvas/70 px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-ink">{red.reward_title}</p>
                      <p className="text-xs text-muted">Redeemed for {red.cost_xp} XP</p>
                    </div>
                    <span className="rounded-lg border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs font-bold text-accent dark:text-teal-300">
                      {red.voucher_code}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Arena Leaderboard Modal */}
      {leaderboard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setLeaderboard(null)}
        >
          <div className="card w-full max-w-md p-6 shadow-soft-lg" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">{leaderboard.competition}</h3>
                <p className="text-xs text-muted">Target: {leaderboard.target_value} · Privacy-respecting standings</p>
              </div>
              <button type="button" onClick={() => setLeaderboard(null)} className="text-muted hover:text-ink">
                <X className="h-5 w-5" />
              </button>
            </div>
            {leaderboard.entries.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No participants yet — join first to lead the board!</p>
            ) : (
              <div className="space-y-2">
                {leaderboard.entries.map((row) => (
                  <div
                    key={row.student_id}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs ${
                      row.is_me ? "border-accent/40 bg-accent/10 font-bold" : "border-line bg-canvas/60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-muted">#{row.rank}</span>
                      <span className="text-ink">{row.display_name}</span>
                    </div>
                    <span className="font-mono text-ink">{row.score} ({row.progress_percent}%)</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

function WalletStat({ label, value, icon: Icon, tone }) {
  return (
    <div className="rounded-2xl border border-line bg-surface/85 px-4 py-3">
      <div className="flex items-center gap-2">
        <Icon className={`h-4 w-4 ${tone}`} />
        <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{label}</span>
      </div>
      <p className="mt-1 font-display text-lg font-bold text-ink">{value}</p>
    </div>
  );
}
