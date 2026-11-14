import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import Admin from "./pages/Admin.jsx";
import DashboardNew from "./pages/DashboardNew.jsx";
import DiagnosticsNew from "./pages/DiagnosticsNew.jsx";
import GrowthNew from "./pages/GrowthNew.jsx";
import InsightsNew from "./pages/InsightsNew.jsx";
import Institution from "./pages/Institution.jsx";
import Login from "./pages/Login.jsx";
import MentorNew from "./pages/MentorNew.jsx";
import PlannerNew from "./pages/PlannerNew.jsx";
import ProfileNew from "./pages/ProfileNew.jsx";
import Register from "./pages/Register.jsx";

function Guard({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-10 text-sm text-muted">Checking session…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={user.role === "student" ? "/app/dashboard" : "/app/institution"} replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? (user.role === "student" ? "/app/dashboard" : "/app/institution") : "/login"} replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/app"
        element={
          <Guard>
            <AppLayout />
          </Guard>
        }
      >
        <Route path="dashboard" element={<Guard roles={["student"]}><DashboardNew /></Guard>} />
        <Route path="insights" element={<Guard roles={["student"]}><InsightsNew /></Guard>} />
        <Route path="diagnostics" element={<Guard roles={["student"]}><DiagnosticsNew /></Guard>} />
        <Route path="planner" element={<Guard roles={["student"]}><PlannerNew /></Guard>} />
        <Route path="growth" element={<Guard roles={["student"]}><GrowthNew /></Guard>} />
        <Route path="mentor" element={<Guard roles={["student"]}><MentorNew /></Guard>} />
        <Route path="profile" element={<Guard roles={["student"]}><ProfileNew /></Guard>} />
        <Route path="institution" element={<Guard roles={["faculty", "college_admin", "system_admin"]}><Institution /></Guard>} />
        <Route path="admin" element={<Guard roles={["college_admin", "system_admin"]}><Admin /></Guard>} />
      </Route>
    </Routes>
  );
}
