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
  Camera,
  Trash2,
} from "lucide-react";
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from "recharts";
import api from "../services/api";
import { ErrorState } from "../components/ui.jsx";
import { LoadingSkeleton } from "../components/enhanced-ui.jsx";

export default function ProfileNew() {
  const [profile, setProfile] = useState(null);
  const [careerPaths, setCareerPaths] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(3);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [picturePreview, setPicturePreview] = useState(null);

  useEffect(() => {
    loadProfile();
    loadCareerPaths();
  }, []);

  const loadProfile = () => {
    api
      .get("/students/me")
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.response?.data?.detail || "Failed to load profile"));
  };

  const loadCareerPaths = () => {
    api
      .get("/catalog/career-paths")
      .then((res) => setCareerPaths(res.data))
      .catch(() => setCareerPaths([]));
  };

  const saveSkillsPayload = (skillsList, successMsg) => {
    setError("");
    setNotice("");
    const payload = {
      bio: profile.bio,
      personal_goals_text: profile.personal_goals_text,
      career_path_id: profile.career_path_id,
      semester: profile.semester,
      skills: skillsList.map((s) => ({
        skill_name: s.skill_name,
        self_level: s.self_level,
      })),
    };

    return api
      .put("/students/me", payload)
      .then((res) => {
        setProfile(res.data);
        if (successMsg) setNotice(successMsg);
      })
      .catch((err) => setError(err.response?.data?.detail || "Failed to update profile"));
  };

  const updateProfile = () => {
    saveSkillsPayload(profile.skills || [], "Profile updated successfully.").then(() => setEditMode(false));
  };

  const addSkill = () => {
    if (!newSkill.trim()) return;
    const updatedSkills = [
      ...(profile.skills || []).filter((s) => s.skill_name.toLowerCase() !== newSkill.trim().toLowerCase()),
      { skill_name: newSkill.trim(), self_level: newSkillLevel },
    ];
    saveSkillsPayload(updatedSkills, "Skill added.").then(() => {
      setNewSkill("");
      setNewSkillLevel(3);
      setShowAddSkill(false);
    });
  };

  const removeSkill = (skillName) => {
    const updatedSkills = (profile.skills || []).filter((s) => s.skill_name !== skillName);
    saveSkillsPayload(updatedSkills, "Skill removed.");
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image exceeds 5MB limit.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => setPicturePreview(reader.result);
    reader.readAsDataURL(file);

    setUploadingPicture(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/upload/profile-picture", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile({ ...profile, profile_picture_url: res.data.profile_picture_url });
      setPicturePreview(null);
      setNotice("Profile photo updated.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to upload profile picture");
      setPicturePreview(null);
    } finally {
      setUploadingPicture(false);
    }
  };

  const deletePicture = async () => {
    setError("");
    try {
      await api.delete("/upload/profile-picture");
      setProfile({ ...profile, profile_picture_url: null });
      setNotice("Profile photo removed.");
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to delete profile picture");
    }
  };

  if (error && !profile) return <ErrorState message={error} />;
  if (!profile) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton className="h-48" />
        <LoadingSkeleton className="h-96" />
      </div>
    );
  }

  const skills = profile.skills || [];
  const radarData = skills.slice(0, 6).map((skill) => ({
    skill: skill.skill_name,
    level: skill.self_level,
  }));

  return (
    <motion.div className="space-y-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {error && <ErrorState message={error} />}
      {notice && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          {notice}
        </div>
      )}

      {/* Hero */}
      <section className="glass-panel relative overflow-hidden p-7 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-6">
          <div className="flex flex-wrap items-start gap-6">
            <div>
              <div className="relative h-28 w-28 overflow-hidden rounded-2xl border-2 border-line bg-canvas shadow-soft-lg">
                {picturePreview || profile.profile_picture_url ? (
                  <img
                    src={picturePreview || profile.profile_picture_url}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-accent/10">
                    <User className="h-12 w-12 text-accent/50" />
                  </div>
                )}
                {uploadingPicture && (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-950/50">
                    <div className="h-7 w-7 animate-spin rounded-full border-4 border-white border-t-transparent" />
                  </div>
                )}
              </div>

              <div className="mt-3 flex gap-2">
                <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-accent dark:text-teal-300 hover:border-accent">
                  <Camera className="h-3.5 w-3.5" />
                  <span>{profile.profile_picture_url ? "Change" : "Upload"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePictureUpload}
                    className="hidden"
                    disabled={uploadingPicture}
                  />
                </label>
                {profile.profile_picture_url && (
                  <button
                    type="button"
                    onClick={deletePicture}
                    className="rounded-xl border border-red-500/25 bg-red-500/10 p-1.5 text-red-600 dark:text-red-400 hover:bg-red-500 hover:text-white"
                    title="Remove photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3.5 py-1">
                <User className="h-3.5 w-3.5 text-accent dark:text-teal-300" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-accent dark:text-teal-300">
                  Student Profile
                </span>
              </div>
              <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
                {profile.full_name || "Student"}
              </h1>
              <p className="mt-1 font-mono text-xs text-muted">
                {profile.student_code} · {profile.department || "Department"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (editMode ? updateProfile() : setEditMode(true))}
            className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-glow hover:bg-accent-dark"
          >
            {editMode ? (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            ) : (
              <>
                <Edit3 className="h-4 w-4" />
                Edit Profile
              </>
            )}
          </button>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Basic Info */}
          <section className="card p-6 sm:p-7">
            <h2 className="mb-5 font-display text-xl font-bold text-ink">Academic Identity</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <InfoField icon={User} label="Full Name" value={profile.full_name} editable={false} />
              <InfoField icon={Mail} label="Email" value={profile.email} editable={false} />
              <InfoField icon={GraduationCap} label="Department" value={profile.department} editable={false} />
              <InfoField
                icon={Award}
                label="Semester"
                value={profile.semester || ""}
                editable={editMode}
                onChange={(v) => setProfile({ ...profile, semester: parseInt(v, 10) || profile.semester })}
              />
            </div>
            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">Bio</label>
              {editMode ? (
                <textarea
                  rows={2}
                  value={profile.bio || ""}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  placeholder="Brief academic summary..."
                  className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              ) : (
                <p className="rounded-xl border border-line bg-canvas/60 px-4 py-3 text-sm text-ink">
                  {profile.bio || "No bio added yet."}
                </p>
              )}
            </div>
          </section>

          {/* Career Path */}
          <section className="card p-6 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-blue-500/15 p-2.5 text-blue-600 dark:text-blue-400">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-ink">Career Path</h2>
                <p className="text-xs text-muted">Used to tailor skill-gap insights and mentor guidance</p>
              </div>
            </div>

            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Select Career Path
                  </label>
                  <select
                    value={profile.career_path_id || ""}
                    onChange={(e) =>
                      setProfile({ ...profile, career_path_id: e.target.value ? parseInt(e.target.value, 10) : null })
                    }
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="">Select a career path...</option>
                    {careerPaths.map((path) => (
                      <option key={path.id} value={path.id}>
                        {path.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">
                    Career Objectives
                  </label>
                  <textarea
                    value={profile.personal_goals_text || ""}
                    onChange={(e) => setProfile({ ...profile, personal_goals_text: e.target.value })}
                    placeholder="Target roles, certifications, or companies"
                    rows={3}
                    className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-accent/25 bg-accent/10 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Current Target</p>
                  <p className="mt-1 font-display text-lg font-bold text-ink">{profile.career_path || "Not set"}</p>
                </div>
                {profile.personal_goals_text && (
                  <div className="rounded-xl border border-line bg-canvas/60 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">Objectives</p>
                    <p className="mt-1 text-sm text-ink">{profile.personal_goals_text}</p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Skills */}
          <section className="card p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-500/15 p-2.5 text-purple-600 dark:text-purple-400">
                  <Code className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-ink">Self-Reported Skills</h2>
                  <p className="text-xs text-muted">Track technical proficiency (1–5)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddSkill(!showAddSkill)}
                className="flex items-center gap-1.5 rounded-xl border border-accent/30 bg-accent/10 px-3.5 py-2 text-xs font-semibold text-accent dark:text-teal-300 hover:bg-accent hover:text-white"
              >
                <Plus className="h-4 w-4" />
                Add Skill
              </button>
            </div>

            {showAddSkill && (
              <div className="mb-5 flex flex-wrap gap-3 rounded-xl border border-line bg-canvas/70 p-3.5">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g., Python, React, SQL"
                  className="flex-1 min-w-[180px] rounded-xl border border-line bg-surface px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none"
                  onKeyDown={(e) => e.key === "Enter" && addSkill()}
                />
                <select
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(parseInt(e.target.value, 10))}
                  className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink"
                >
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Level {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={addSkill}
                  className="rounded-xl bg-accent px-5 py-2 text-xs font-semibold text-white hover:bg-accent-dark"
                >
                  Add
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5">
              {skills.map((skill) => (
                <div
                  key={skill.skill_name}
                  className="flex items-center gap-2 rounded-xl border border-accent/25 bg-accent/10 px-3.5 py-2 text-xs font-semibold text-ink"
                >
                  <span>{skill.skill_name}</span>
                  <span className="font-mono text-[11px] text-accent dark:text-teal-300">L{skill.self_level}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(skill.skill_name)}
                    className="ml-1 rounded p-0.5 text-muted hover:text-red-500"
                    title="Remove skill"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
              {skills.length === 0 && (
                <p className="text-sm text-muted">No skills added yet. Add your first skill to populate your radar.</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {radarData.length > 0 && (
            <section className="card p-6">
              <h3 className="mb-4 font-display text-lg font-bold text-ink">Skill Radar</h3>
              <ResponsiveContainer width="100%" height={280}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(148,163,184,0.25)" />
                  <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "rgb(var(--color-muted-rgb))" }} />
                  <Radar name="Skills" dataKey="level" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.35} />
                </RadarChart>
              </ResponsiveContainer>
              <div className="mt-2 flex justify-center gap-4 font-mono text-[11px] text-muted">
                <span>1: Basic</span>
                <span>3: Mid</span>
                <span>5: Expert</span>
              </div>
            </section>
          )}

          <div className="space-y-4">
            <StatCard icon={Code} label="Tracked Skills" value={skills.length} />
            <StatCard icon={Target} label="Career Focus" value={profile.career_path ? "Configured" : "Pending"} />
            <StatCard icon={TrendingUp} label="Account Status" value="Active" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InfoField({ icon: Icon, label, value, editable, onChange }) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </label>
      {editable ? (
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-line bg-canvas px-4 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        />
      ) : (
        <p className="rounded-xl border border-line bg-canvas/60 px-4 py-2.5 text-sm text-ink">{value || "—"}</p>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-accent/10 p-2.5 text-accent dark:text-teal-300">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-medium text-muted">{label}</p>
          <p className="font-display text-lg font-bold text-ink">{value}</p>
        </div>
      </div>
    </div>
  );
}
