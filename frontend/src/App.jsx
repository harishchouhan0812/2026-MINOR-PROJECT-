import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import AppLayout from "./layouts/AppLayout.jsx";
import PublicLayout from "./layouts/PublicLayout.jsx";
import Admin from "./pages/Admin.jsx";
import CompetitionsPage from "./pages/CompetitionsPage.jsx";
import DashboardNew from "./pages/DashboardNew.jsx";
import DiagnosticsNew from "./pages/DiagnosticsNew.jsx";
import FacultyDashboard from "./pages/FacultyDashboard.jsx";
import FacultyInterventions from "./pages/FacultyInterventions.jsx";
import FeaturesPage from "./pages/FeaturesPage.jsx";
import GrowthNew from "./pages/GrowthNew.jsx";
import HomePage from "./pages/HomePage.jsx";
import InsightsNew from "./pages/InsightsNew.jsx";
import Institution from "./pages/Institution.jsx";
import Login from "./pages/Login.jsx";
import MentorNew from "./pages/MentorNew.jsx";
import PlannerNew from "./pages/PlannerNew.jsx";
import ProfileNew from "./pages/ProfileNew.jsx";
import Register from "./pages/Register.jsx";
import SimulatorPage from "./pages/SimulatorPage.jsx";
import SolutionsPage from "./pages/SolutionsPage.jsx";
import UserManagement from "./pages/UserManagement.jsx";

function defaultHomeFor(role) {
  return role === "student" ? "/app/dashboard" : "/app/faculty";
}

function Guard({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-sm text-muted">
        Verifying session…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={defaultHomeFor(user.role)} replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  return (
    <Routes>
      {/* Multi-Page Public Website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      {/* Authenticated Workspace */}
      <Route
        path="/app"
        element={
          <Guard>
            <AppLayout />
          </Guard>
        }
      >
        <Route index element={<Navigate to={user ? defaultHomeFor(user.role) : "/login"} replace />} />
        <Route path="dashboard" element={<Guard roles={["student"]}><DashboardNew /></Guard>} />
        <Route path="insights" element={<Guard roles={["student"]}><InsightsNew /></Guard>} />
        <Route path="diagnostics" element={<Guard roles={["student"]}><DiagnosticsNew /></Guard>} />
        <Route path="planner" element={<Guard roles={["student"]}><PlannerNew /></Guard>} />
        <Route path="growth" element={<Guard roles={["student"]}><GrowthNew /></Guard>} />
        <Route path="competitions" element={<Guard roles={["student"]}><CompetitionsPage /></Guard>} />
        <Route path="simulator" element={<Guard roles={["student"]}><SimulatorPage /></Guard>} />
        <Route path="mentor" element={<Guard roles={["student"]}><MentorNew /></Guard>} />
        <Route path="profile" element={<Guard roles={["student"]}><ProfileNew /></Guard>} />
        <Route path="institution" element={<Guard roles={["faculty", "college_admin", "system_admin"]}><Institution /></Guard>} />
        <Route path="faculty" element={<Guard roles={["faculty", "college_admin", "system_admin"]}><FacultyDashboard /></Guard>} />
        <Route path="faculty/interventions" element={<Guard roles={["faculty", "college_admin", "system_admin"]}><FacultyInterventions /></Guard>} />
        <Route path="users" element={<Guard roles={["college_admin", "system_admin"]}><UserManagement /></Guard>} />
        <Route path="admin" element={<Guard roles={["college_admin", "system_admin"]}><Admin /></Guard>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
