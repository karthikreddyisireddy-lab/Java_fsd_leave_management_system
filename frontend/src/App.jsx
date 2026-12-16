import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Loader } from './components/ui';
import DashboardLayout from './layouts/DashboardLayout';
import AuthForm from './pages/Auth';
import { EmployeeDashboard, ManagerDashboard } from './pages/Dashboards';
import ApplyLeave from './pages/ApplyLeave';
import { MyLeaves, AllLeaves } from './pages/Leaves';
import Profile from './pages/Profile';

// Blocks pages that belong to another role
const Only = ({ role }) => useAuth().user.role === role ? <Outlet /> : <Navigate to="/" replace />;

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Loader />;
  if (!user) return (
    <Routes>
      <Route path="/login" element={<AuthForm key="login" type="login" />} />
      <Route path="/register" element={<AuthForm key="register" type="register" />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={user.role === 'MANAGER' ? <ManagerDashboard /> : <EmployeeDashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route element={<Only role="EMPLOYEE" />}>
          <Route path="/apply" element={<ApplyLeave />} />
          <Route path="/my-leaves" element={<MyLeaves />} />
        </Route>
        <Route element={<Only role="MANAGER" />}>
          <Route path="/all-leaves" element={<AllLeaves />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
