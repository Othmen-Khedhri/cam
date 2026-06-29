import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Cameras from './pages/Cameras';
import CameraManagement from './pages/CameraManagement';
import Users from './pages/Users';
import Alerts from './pages/Alerts';
import NVRMonitor from './pages/NVRMonitor';
import History from './pages/History';
import Notifications from './pages/Notifications';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && !isAdmin) return <Navigate to="/" />;
  return children;
};

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="cameras" element={<Cameras />} />
        <Route path="camera-management" element={<ProtectedRoute adminOnly><CameraManagement /></ProtectedRoute>} />
        <Route path="users" element={<ProtectedRoute adminOnly><Users /></ProtectedRoute>} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="nvr" element={<NVRMonitor />} />
        <Route path="history" element={<History />} />
        <Route path="notifications" element={<Notifications />} />
      </Route>
    </Routes>
  );
}
