import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { 
  Brain, 
  Target, 
  TrendingUp, 
  BookOpen, 
  Award, 
  Sparkles,
  ChevronRight,
  Calendar,
  Activity,
  Trophy,
  Medal,
  Crown,
  Star
} from "lucide-react";
import api from "../services/api";
import { ErrorState, LoadingState } from "../components/ui.jsx";
import {
  EnhancedMetricCard,
  ProgressRing,
  InteractiveInsightCard,
  StreakCounter,
  LoadingSkeleton,
  EmptyState,
} from "../components/enhanced-ui.jsx";
import RankingCard from "../components/RankingCard.jsx";

export default function DashboardNew() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [selectedInsight, setSelectedInsight] = useState(null);
  const [ranking, setRanking] = useState(null);
  const [loadingRanking, setLoadingRanking] = useState(true);

  const loadRanking = () => {
    api
      .get("/ranking/me")
      .then((res) => setRanking(res.data))
      .catch((err) => console.error("Ranking not available:", err))
      .finally(() => setLoadingRanking(false));
  };

  useEffect(() => {
    api
      .get("/dashboard/student")
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Unable to load dashboard"));
    
    // Load ranking data
    loadRanking();
    
    // Reload ranking when window regains focus (user returns from other page)
    const handleFocus = () => {
      loadRanking();
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const handleToggleVisibility = async (isPublic) => {
    try {
      await api.patch("/ranking/visibility", { is_public: isPublic });
      setRanking({ ...ranking, is_public: isPublic });
    } catch (err) {
      console.error("Failed to toggle visibility:", err);
    }
  };

  if (error) return <ErrorState message={error} />;
  if (!data) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-32" />
        <LoadingSkeleton className="h-32" />
      </div>
    </div>
  );

  const academic = data.academic;
  const empty = !academic.overall && academic.subjects.length === 0;

  return (
    <motion.div 
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Hero Section - Your Intelligence */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/10 via-white to-accent/5 p-8 shadow-soft-lg">
          <div className="relative z-10">
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-white px-4 py-2 shadow-soft"
            >
              <Brain className="h-5 w-5 text-accent" />
              <span className="text-sm font-semibold text-accent">YOUR INTELLIGENCE</span>
            </motion.div>
            <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
              Welcome back, {data.student.full_name?.split(' ')[0] || 'Student'}
            </h1>
            <p className="max-w-2xl text-lg text-muted">
              Your personalized academic intelligence dashboard reveals patterns, detects opportunities, 
              and guides your growth journey.
            </p>
          </div>
          
          {/* Decorative gradient orbs */}
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-primary-300/10 blur-3xl" />
        </div>
      </motion.section>

      {/* Key Metrics */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        <EnhancedMetricCard
          label="Overall Performance"
          value={academic.overall != null ? `${academic.overall}%` : "—"}
          hint={academic.subjects.length ? `Across ${academic.subjects.length} subjects` : "No data yet"}
          icon={TrendingUp}
          color="accent"
        />
        <EnhancedMetricCard
          label="Grey Areas Detected"
          value={data.intelligence.insight_count}
          hint={`${data.intelligence.areas_attention} need attention`}
          icon={Brain}
          color="amber"
        />
        <EnhancedMetricCard
          label="Active Goals"
          value={data.intelligence.active_goals}
          hint={`${data.intelligence.diagnostic_attempts} diagnostics taken`}
          icon={Target}
          color="primary"
        />
        <EnhancedMetricCard
          label="Improvement Areas"
          value={data.intelligence.areas_attention}
          hint="Priority insights"
          icon={Sparkles}
          color="emerald"
        />
      </div>

      {/* Class Ranking System */}
      {!loadingRanking && ranking && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <RankingCard ranking={ranking} onToggleVisibility={handleToggleVisibility} />
        </motion.section>
      )}

      {empty ? (
        <EmptyState
          title="No assessment records yet"
          description="When authorized results are imported or you complete a diagnostic, your intelligence dashboard will come alive with insights and analytics."
          icon={BookOpen}
          action={
            <button className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark hover:shadow-glow">
              Take a Diagnostic Quiz
            </button>
          }
        />
      ) : (
        <>
          {/* Academic Overview with Progress Ring */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
          >
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-ink">Academic Overview</h2>
              <p className="mt-1 text-sm text-muted">Real-time analysis of your performance</p>
            </div>
            
            <div className="grid gap-8 lg:grid-cols-3">
              <div className="flex items-center justify-center lg:col-span-1">
                {academic.overall != null && (
                  <ProgressRing
                    value={academic.overall}
                    size={180}
                    strokeWidth={12}
                    label="Overall Score"
                    sublabel={`${academic.subjects.length} subjects`}
                  />
                )}
              </div>
              
              <div className="lg:col-span-2">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-medium text-ink">Subject Performance</h3>
                  <span className="text-xs text-muted">{academic.subjects.length} total</span>
                </div>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={academic.subjects}>
                    <defs>
                      <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0f766e" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity={0.4} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#E4E9EF" strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="subject" 
                      tick={{ fontSize: 11, fill: "#5B6B7C" }} 
                      interval={0} 
                      angle={-18} 
                      textAnchor="end" 
                      height={80} 
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#5B6B7C" }} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "white", 
                        border: "1px solid #E4E9EF", 
                        borderRadius: "12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                      }} 
                    />
                    <Bar dataKey="average" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.section>

          {/* Performance Insights */}
          <div className="grid gap-6 xl:grid-cols-2">
            {/* Trends */}
            <motion.section
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-accent-soft p-2">
                  <Activity className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">Performance Trend</h3>
                  <p className="text-sm text-muted">Your academic journey over time</p>
                </div>
              </div>
              {academic.trend.length ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={academic.trend}>
                    <defs>
                      <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0f766e" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#0f766e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#E4E9EF" strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#5B6B7C" }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#5B6B7C" }} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "white", 
                        border: "1px solid #E4E9EF", 
                        borderRadius: "12px",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                      }} 
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="percent" 
                      stroke="#0f766e" 
                      strokeWidth={3}
                      dot={{ fill: "#0f766e", r: 5 }}
                      activeDot={{ r: 8 }}
                      fill="url(#lineGradient)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-[280px] items-center justify-center text-sm text-muted">
                  No dated assessments to plot
                </div>
              )}
            </motion.section>

            {/* Theory vs Practical */}
            <motion.section
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
            >
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-purple-100 p-2">
                  <BookOpen className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-ink">Theory vs Practical</h3>
                  <p className="text-sm text-muted">Balance across learning modes</p>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={academic.theory_practical}>
                  <CartesianGrid stroke="#E4E9EF" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "#5B6B7C" }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#5B6B7C" }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "white", 
                      border: "1px solid #E4E9EF", 
                      borderRadius: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)"
                    }} 
                  />
                  <Legend />
                  <Bar dataKey="theory" fill="#0f766e" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="practical" fill="#94A3B8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.section>
          </div>

          {/* Grey Areas - Latest Insights */}
          {data.insights.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">Latest Grey Areas</h2>
                  <p className="mt-1 text-sm text-muted">
                    {data.insights.length} insights detected from your academic data
                  </p>
                </div>
                <button className="group flex items-center gap-2 rounded-xl border border-accent/20 bg-white px-4 py-2 text-sm font-medium text-accent shadow-soft transition-all hover:bg-accent hover:text-white">
                  View All
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
              
              <div className="grid gap-6 xl:grid-cols-2">
                {data.insights.slice(0, 4).map((insight, index) => (
                  <motion.div
                    key={insight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <InteractiveInsightCard
                      insight={insight}
                      onExpand={() => setSelectedInsight(insight)}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}
        </>
      )}
    </motion.div>
  );
}
