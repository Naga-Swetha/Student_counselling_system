import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, MessageSquare, Star, Settings,
  LogOut, Menu, X, Bell, ChevronRight, Brain, Shield, BookOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import ThemeToggle from './ThemeToggle';
import toast from 'react-hot-toast';

const studentNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/student' },
  { label: 'Find Counsellors', icon: Users, path: '/student/counsellors' },
  { label: 'My Appointments', icon: Calendar, path: '/student/appointments' },
  { label: 'Messages', icon: MessageSquare, path: '/chat' },
  { label: 'AI Recommend', icon: Brain, path: '/student/recommend' },
];

const counsellorNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/counsellor' },
  { label: 'Appointments', icon: Calendar, path: '/counsellor/appointments' },
  { label: 'My Profile', icon: Settings, path: '/counsellor/profile' },
  { label: 'Messages', icon: MessageSquare, path: '/chat' },
  { label: 'Reviews', icon: Star, path: '/counsellor/reviews' },
];

const adminNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Users', icon: Users, path: '/admin/users' },
  { label: 'Approvals', icon: Shield, path: '/admin/approvals' },
  { label: 'Appointments', icon: Calendar, path: '/admin/appointments' },
];

const navByRole = { student: studentNav, counsellor: counsellorNav, admin: adminNav };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navItems = navByRole[user?.role] || [];

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-700">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center flex-shrink-0">
          <BookOpen size={18} className="text-white" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="font-display font-bold text-slate-800 dark:text-white text-sm leading-tight">CounselLink</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role} Panel</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* User Card */}
      <div className={`mx-3 mt-4 p-3 rounded-xl bg-gradient-to-r from-primary-50 to-violet-50 dark:from-primary-900/20 dark:to-violet-900/20 border border-primary-100 dark:border-primary-800 ${collapsed ? 'flex justify-center' : ''}`}>
        <img src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
          alt={user?.name} className="w-8 h-8 rounded-full border-2 border-primary-300 flex-shrink-0" />
        {!collapsed && (
          <div className="ml-2 min-w-0">
            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1 mt-2">
        {navItems.map((item) => {
          const active = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          const Icon = item.icon;
          return (
            <Link key={item.path} to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`sidebar-item ${active ? 'active' : ''} ${collapsed ? 'justify-center px-3' : ''}`}>
              <Icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="text-sm">{item.label}</span>}
              {!collapsed && active && <ChevronRight size={14} className="ml-auto" />}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-700 space-y-1">
        <ThemeToggle collapsed={collapsed} />
        <button onClick={handleLogout}
          className={`sidebar-item w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 ${collapsed ? 'justify-center px-3' : ''}`}>
          <LogOut size={18} />
          {!collapsed && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 68 : 240 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0 overflow-hidden flex-shrink-0"
      >
        <button onClick={() => setCollapsed(!collapsed)}
          className="absolute top-4 -right-3 z-10 w-6 h-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow">
          {collapsed ? <ChevronRight size={12} /> : <X size={12} />}
        </button>
        <SidebarContent />
      </motion.aside>

      {/* Mobile Topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
            <BookOpen size={15} className="text-white" />
          </div>
          <span className="font-display font-bold text-slate-800 dark:text-white">CounselLink</span>
        </div>
        <button onClick={() => setMobileOpen(true)} className="btn-ghost">
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ duration: 0.3 }}
              className="fixed left-0 top-0 bottom-0 z-50 w-72 bg-white dark:bg-slate-900 overflow-y-auto"
            >
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
