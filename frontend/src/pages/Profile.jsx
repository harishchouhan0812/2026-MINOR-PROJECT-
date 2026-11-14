import { useEffect, useState } from "react";
import api from "../services/api";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [paths, setPaths] = useState([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.get("/students/me").then((res) => setProfile(res.data));
    api.get("/catalog/career-paths").then((res) => setPaths(res.data));
  }, []);

  if (!profile) return null;

  async function save(event) {
    event.preventDefault();
    const { data } = await api.put("/students/me", {
      bio: profile.bio,
      personal_goals_text: profile.personal_goals_text,
      career_path_id: profile.career_path_id,
      semester: profile.semester,
      skills: profile.skills,
    });
    setProfile(data);
    setSaved(true);
  }

  function updateSkill(index, value) {
    const skills = [...profile.skills];
    skills[index] = { ...skills[index], self_level: Number(value) };
    setProfile({ ...profile, skills });
  }

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="font-serif text-4xl">Profile</h1>
        <p className="mt-2 text-muted">Skills are self-reported. They are never presented as verified credentials.</p>
      </div>
      <section className="card grid gap-4 p-5 md:grid-cols-2">
        <Field label="Student ID" value={profile.student_code} disabled />
        <Field label="Name" value={profile.full_name} disabled />
        <Field label="Email" value={profile.email} disabled />
        <Field label="Department" value={profile.department} disabled />
        <label className="text-sm">
          Semester
          <input type="number" className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={profile.semester} onChange={(e) => setProfile({ ...profile, semester: Number(e.target.value) })} />
        </label>
        <label className="text-sm">
          Career interest
          <select className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={profile.career_path_id || ""} onChange={(e) => setProfile({ ...profile, career_path_id: Number(e.target.value) })}>
            <option value="">Not selected</option>
            {paths.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="text-sm md:col-span-2">
          Bio
          <textarea className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={profile.bio || ""} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} />
        </label>
        <label className="text-sm md:col-span-2">
          Personal development goals
          <textarea className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={profile.personal_goals_text || ""} onChange={(e) => setProfile({ ...profile, personal_goals_text: e.target.value })} />
        </label>
      </section>
      <section className="card p-5">
        <h2 className="text-sm font-medium">Self-assessed skills</h2>
        <div className="mt-3 space-y-3">
          {profile.skills.map((skill, index) => (
            <label key={skill.skill_name} className="flex items-center justify-between gap-4 text-sm">
              <span>{skill.skill_name} <span className="text-xs text-muted">(self-reported)</span></span>
              <input type="range" min="1" max="5" value={skill.self_level} onChange={(e) => updateSkill(index, e.target.value)} />
            </label>
          ))}
        </div>
      </section>
      <button className="rounded-xl bg-accent px-4 py-2 text-white">Save profile</button>
      {saved ? <p className="text-sm text-accent">Saved. Career-gap insights will refresh on the next insights load.</p> : null}
    </form>
  );
}

function Field({ label, value, disabled }) {
  return (
    <label className="text-sm">
      {label}
      <input disabled={disabled} className="mt-2 w-full rounded-xl border border-line bg-canvas px-3 py-2" value={value || ""} readOnly={disabled} />
    </label>
  );
}
