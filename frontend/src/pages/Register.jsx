import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { ErrorState } from "../components/ui.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    student_code: "",
    department_id: 1,
    semester: 5,
  });

  useEffect(() => {
    api.get("/catalog/departments").then((res) => setDepartments(res.data)).catch(() => setDepartments([]));
  }, []);

  async function onSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/app/dashboard");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to register");
    }
  }

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-12">
      <form onSubmit={onSubmit} className="card p-8">
        <h1 className="font-serif text-3xl">Create a student account</h1>
        <p className="mt-2 text-sm text-muted">Registration creates a student role only. Faculty and admin accounts are provisioned separately.</p>
        {[
          ["full_name", "Full name", "text"],
          ["email", "Email", "email"],
          ["password", "Password", "password"],
          ["student_code", "Student ID", "text"],
        ].map(([key, label, type]) => (
          <label key={key} className="mt-4 block text-sm">
            {label}
            <input type={type} className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={form[key]} onChange={(e) => setField(key, e.target.value)} />
          </label>
        ))}
        <label className="mt-4 block text-sm">
          Department
          <select className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={form.department_id} onChange={(e) => setField("department_id", Number(e.target.value))}>
            {departments.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </label>
        <label className="mt-4 block text-sm">
          Semester
          <input type="number" min="1" max="8" className="mt-2 w-full rounded-xl border border-line px-3 py-2" value={form.semester} onChange={(e) => setField("semester", Number(e.target.value))} />
        </label>
        {error ? <div className="mt-4"><ErrorState message={String(error)} /></div> : null}
        <button className="mt-6 w-full rounded-xl bg-accent px-4 py-2.5 text-white">Create account</button>
        <p className="mt-4 text-sm text-muted">
          Already registered? <Link className="text-accent" to="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
