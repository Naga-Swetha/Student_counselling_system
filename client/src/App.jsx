import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import LoadingSpinner from './components/common/LoadingSpinner';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import StudentDashboard from './pages/StudentDashboard';
import CounsellorDashboard from './pages/CounsellorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CounsellorBrowse from './pages/CounsellorBrowse';
import BookingPage from './pages/BookingPage';
import ChatPage from './pages/ChatPage';
import AIRecommend from './pages/AIRecommend';
import AppointmentsPage from './pages/AppointmentsPage';
import CounsellorProfile from './pages/CounsellorProfile';

// Route guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleRoutes = { student: '/student', counsellor: '/counsellor', admin: '/admin' };
    return <Navigate to={roleRoutes[user.role] || '/'} replace />;
  }
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingSpinner fullPage />;
  if (user) {
    const roleRoutes = { student: '/student', counsellor: '/counsellor', admin: '/admin' };
    return <Navigate to={roleRoutes[user.role] || '/'} replace />;
  }
  return children;
};

export default function App() {
  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'text-sm font-medium',
          style: { borderRadius: '12px', padding: '12px 16px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          duration: 4000,
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Landing />} />

        {/* Guest only */}
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />

        {/* Student routes */}
        <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentDashboard /></ProtectedRoute>} />
        <Route path="/student/counsellors" element={<ProtectedRoute allowedRoles={['student']}><CounsellorBrowse /></ProtectedRoute>} />
        <Route path="/student/book/:counsellorId" element={<ProtectedRoute allowedRoles={['student']}><BookingPage /></ProtectedRoute>} />
        <Route path="/student/appointments" element={<ProtectedRoute allowedRoles={['student']}><AppointmentsPage /></ProtectedRoute>} />
        <Route path="/student/recommend" element={<ProtectedRoute allowedRoles={['student']}><AIRecommend /></ProtectedRoute>} />

        {/* Counsellor routes */}
        <Route path="/counsellor" element={<ProtectedRoute allowedRoles={['counsellor']}><CounsellorDashboard /></ProtectedRoute>} />
        <Route path="/counsellor/appointments" element={<ProtectedRoute allowedRoles={['counsellor']}><AppointmentsPage /></ProtectedRoute>} />
        <Route path="/counsellor/profile" element={<ProtectedRoute allowedRoles={['counsellor']}><CounsellorProfile /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/approvals" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/appointments" element={<ProtectedRoute allowedRoles={['admin']}><AppointmentsPage /></ProtectedRoute>} />

        {/* Chat - any logged-in user */}
        <Route path="/chat" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="/chat/:userId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
