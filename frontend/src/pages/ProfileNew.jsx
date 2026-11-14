import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  GraduationCap,
  Briefcase,
  Code,
  Plus,
  X,
  Save,
  Edit3,
  Award,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

export default function ProfileNew() {
  const [profile, setProfile] = useState(null);
  const [careerPaths, setCareerPaths] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
    loadCareerPaths();
  }, []);

  const loadProfile = () => {
    api
      .get("/students/me")
      .then((res) => {
        setProfile(res.data);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to load profile"));
  };

  const loadCareerPaths = () => {
    api
      .get("/catalog/career-paths")
      .then((res) => setCareerPaths(res.data))
      .catch(() => {
        // Default career paths if API not available
        setCareerPaths([
          { id: 1, name: "Backend Developer" },
          { id: 2, name: "Frontend Developer" },
          { id: 3, name: "Data Analyst" },
          { id: 4, name: "Cybersecurity Analyst" },
          { id: 5, name: "Government Jobs" },
          { id: 6, name: "Core Engineering" },
        ]);
      });
  };

  const updateProfile = () => {
    const payload = {
      bio: profile.bio,
      personal_goals_text: profile.personal_goals_text,
      career_path_id: profile.career_path_id,
      semester: profile.semester,
      skills: profile.skills.map(s => ({
        skill_name: s.skill_name,
        self_level: s.self_level,
      })),
    };

    api
      .put("/students/me", payload)
      .then(() => {
        setEditMode(false);
        loadProfile();
      })
      .catch((err) => alert(err.response?.data?.detail || "Failed to update profile"));
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    
    const updatedSkills = [
      ...profile.skills,
      { skill_name: newSkill, self_level: 1 }
    ];

    const payload = {
      bio: profile.bio,
      personal_goals_text: profile.personal_goals_text,
      career_path_id: profile.career_path_id,
      semester: profile.semester,
      skills: updatedSkills.map(s => ({
        skill_name: s.skill_name,
        self_level: s.self_level,
      })),
    };

    api
      .put("/students/me", payload)
      .then(() => {
        setNewSkill("");
        setShowAddSkill(false);
        loadProfile();
      })
      .catch((err) => alert(err.response?.data?.detail || "Failed to add skill"));
  };

  const removeSkill = (skillName) => {
    const updatedSkills = profile.skills.filter(s => s.skill_name !== skillName);

    const payload = {
      bio: profile.bio,
      personal_goals_text: profile.personal_goals_text,
      career_path_id: profile.career_path_id,
      semester: profile.semester,
      skills: updatedSkills.map(s => ({
        skill_name: s.skill_name,
        self_level: s.self_level,
      })),
    };

    api
      .put("/students/me", payload)
      .then(() => loadProfile())
      .catch((err) => alert(err.response?.data?.detail || "Failed to remove skill"));
  };

  if (error) return <ErrorState message={error} />;
  if (!profile) return (
    <div className="space-y-6">
      <LoadingSkeleton className="h-48" />
      <LoadingSkeleton className="h-96" />
    </div>
  );

  const skills = profile.skills || [];

  // Prepare radar chart data
  const radarData = skills.slice(0, 6).map(skill => ({
    skill: skill.skill_name,
    level: skill.self_level,
  }));

  return (
    <motion.div
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="relative overflow-hidden rounded-3xl border border-accent/20 bg-gradient-to-br from-accent/10 via-white to-accent/5 p-8 shadow-soft-lg">
          <div className="relative z-10 flex items-start justify-between">
            <div>
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/20 bg-white px-4 py-2 shadow-soft"
              >
                <User className="h-5 w-5 text-accent" />
                <span className="text-sm font-semibold text-accent">YOUR PROFILE</span>
              </motion.div>
              <h1 className="mb-3 font-display text-5xl font-bold leading-tight text-ink">
                {profile.full_name || "Student"}
              </h1>
              <p className="max-w-2xl text-lg text-muted">
                Manage your academic profile, track your skills, and set your career direction.
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => editMode ? updateProfile() : setEditMode(true)}
              className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-glow transition-all hover:bg-accent-dark"
            >
              {editMode ? (
                <>
                  <Save className="h-5 w-5" />
                  Save Changes
                </>
              ) : (
                <>
                  <Edit3 className="h-5 w-5" />
                  Edit Profile
                </>
              )}
            </motion.button>
          </div>
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="absolute -bottom-12 -left-12 h-64 w-64 rounded-full bg-primary-300/10 blur-3xl" />
        </div>
      </motion.section>

      <div className="grid gap-8 xl:grid-cols-3">
        {/* Left Column - Profile Info */}
        <div className="space-y-6 xl:col-span-2">
          {/* Basic Info */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
          >
            <h2 className="mb-6 font-display text-2xl font-bold text-ink">Basic Information</h2>
            <div className="grid gap-6 md:grid-cols-2">
              <InfoField
                icon={User}
                label="Full Name"
                value={profile.full_name}
                editable={false}
              />
              <InfoField
                icon={Mail}
                label="Email"
                value={profile.email}
                editable={false}
              />
              <InfoField
                icon={GraduationCap}
                label="Department"
                value={profile.department}
                editable={false}
              />
              <InfoField
                icon={Award}
                label="Semester"
                value={profile.semester || "Not set"}
                editable={editMode}
                onChange={(v) => setProfile({ ...profile, semester: parseInt(v) || null })}
              />
            </div>
          </motion.section>

          {/* Career Interests */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
          >
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-100 p-2">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">Career Path</h2>
                <p className="text-sm text-muted">Your professional direction and goals</p>
              </div>
            </div>
            
            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">Select Career Path</label>
                  <select
                    value={profile.career_path_id || ""}
                    onChange={(e) => setProfile({ ...profile, career_path_id: parseInt(e.target.value) || null })}
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  >
                    <option value="">Select a career path...</option>
                    {careerPaths.map((path) => (
                      <option key={path.id} value={path.id}>
                        {path.name}
                      </option>
                    ))}
                  </select>
                  {profile.career_path_id && (
                    <p className="mt-2 text-xs text-muted">
                      💡 Your diagnostics and AI mentor will focus on topics relevant to this career
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink">Additional Goals</label>
                  <textarea
                    value={profile.personal_goals_text || ""}
                    onChange={(e) => setProfile({ ...profile, personal_goals_text: e.target.value })}
                    placeholder="e.g., Target companies, specific certifications, exam goals"
                    rows={3}
                    className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-accent/20 bg-accent/5 p-4">
                  <p className="text-sm font-medium text-muted">Current Path</p>
                  <p className="mt-1 text-lg font-semibold text-ink">
                    {profile.career_path || "Not set"}
                  </p>
                </div>
                {profile.personal_goals_text && (
                  <div className="rounded-xl border border-line bg-canvas p-4">
                    <p className="text-sm font-medium text-muted">Additional Goals</p>
                    <p className="mt-1 text-sm text-ink">{profile.personal_goals_text}</p>
                  </div>
                )}
                {!profile.career_path && (
                  <p className="text-sm text-muted">
                    Set your career path to get personalized recommendations!
                  </p>
                )}
              </div>
            )}
          </motion.section>

          {/* Skills Management */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
          >
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-100 p-2">
                  <Code className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-ink">Your Skills</h2>
                  <p className="text-sm text-muted">Track your technical abilities</p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddSkill(!showAddSkill)}
                className="flex items-center gap-2 rounded-xl border border-accent/20 bg-white px-4 py-2 text-sm font-medium text-accent shadow-soft transition-all hover:bg-accent hover:text-white"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </motion.button>
            </div>

            {showAddSkill && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-6 flex gap-3"
              >
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g., Python, React, SQL"
                  className="flex-1 rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
                  onKeyPress={(e) => e.key === "Enter" && addSkill()}
                />
                <button
                  onClick={addSkill}
                  className="rounded-xl bg-accent px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-accent-dark"
                >
                  Add
                </button>
              </motion.div>
            )}

            <div className="flex flex-wrap gap-3">
              {skills.map((skill, i) => (
                <motion.div
                  key={`${skill.skill_name}-${i}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.05 }}
                  className="group flex items-center gap-2 rounded-xl border border-accent/20 bg-accent/5 px-4 py-2 transition-all hover:bg-accent hover:text-white"
                >
                  <span className="text-sm font-medium">{skill.skill_name}</span>
                  <span className="text-xs opacity-70">Level {skill.self_level}</span>
                  <button
                    onClick={() => removeSkill(skill.skill_name)}
                    className="ml-2 opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              ))}
              {skills.length === 0 && (
                <p className="text-sm text-muted">No skills added yet. Add your first skill to get started!</p>
              )}
            </div>
          </motion.section>
        </div>

        {/* Right Column - Visualizations */}
        <div className="space-y-6">
          {/* Skill Radar Chart */}
          {radarData.length > 0 && (
            <motion.section
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 }}
              className="overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-soft"
            >
              <h3 className="mb-6 font-display text-xl font-bold text-ink">Skill Radar</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#E4E9EF" />
                  <PolarAngleAxis
                    dataKey="skill"
                    tick={{ fontSize: 11, fill: "#5B6B7C" }}
                  />
                  <Radar
                    name="Skills"
                    dataKey="level"
                    stroke="#0f766e"
                    fill="#0f766e"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
              <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted">
                <span>1: Basic</span>
                <span>3: Intermediate</span>
                <span>5: Expert</span>
              </div>
            </motion.section>
          )}

          {/* Quick Stats */}
          <motion.section
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="space-y-4"
          >
            <StatCard
              icon={Code}
              label="Total Skills"
              value={skills.length}
              color="from-purple-500/10 to-purple-500/5"
              border="border-purple-500/20"
            />
            <StatCard
              icon={Target}
              label="Career Focus"
              value={profile.personal_goals_text ? "Set" : "Not Set"}
              color="from-blue-500/10 to-blue-500/5"
              border="border-blue-500/20"
            />
            <StatCard
              icon={TrendingUp}
              label="Profile Status"
              value="Active"
              color="from-emerald-500/10 to-emerald-500/5"
              border="border-emerald-500/20"
            />
          </motion.section>
        </div>
      </div>
    </motion.div>
  );
}

function InfoField({ icon: Icon, label, value, editable, onChange }) {
  return (
    <div>
      <label className="mb-2 flex items-center gap-2 text-sm font-medium text-muted">
        <Icon className="h-4 w-4" />
        {label}
      </label>
      {editable ? (
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-line bg-white px-4 py-3 text-ink transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
        />
      ) : (
        <p className="rounded-xl border border-line bg-canvas px-4 py-3 text-ink">{value || "—"}</p>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color, border }) {
  return (
    <div className={`rounded-2xl border bg-gradient-to-br p-6 shadow-soft ${color} ${border}`}>
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-white p-3 shadow-soft">
          <Icon className="h-5 w-5 text-accent" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted">{label}</p>
          <p className="font-display text-2xl font-bold text-ink">{value}</p>
        </div>
      </div>
    </div>
  );
}
