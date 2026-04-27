import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users, Calendar, BarChart2, ShieldCheck, Check, Ban, Clock,
  TrendingUp, MessageSquare, UserCheck
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import Sidebar from '../components/common/Sidebar';
import StatCard from '../components/common/StatCard';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#8b5cf6', '#f59e0b'];
const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [pendingCounsellors, setPendingCounsellors] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const loadData = async () => {
    try {
      const [analyticsRes, pendingRes, usersRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getPendingCounsellors(),
        adminAPI.getUsers({ limit: 10 }),
      ]);
      setAnalytics(analyticsRes.data.data);
      setPendingCounsellors(pendingRes.data.data || []);
      setUsers(usersRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleApprove = async (id) => {
    try {
      await adminAPI.approveCounsellor(id);
      toast.success('Counsellor approved!');
      setPendingCounsellors((prev) => prev.filter((c) => c.id !== id));
    } catch { toast.error('Failed.'); }
  };

  const handleToggleUser = async (id) => {
    try {
      await adminAPI.toggleUserStatus(id);
      toast.success('User status updated.');
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, is_active: !u.is_active } : u));
    } catch { toast.error('Failed.'); }
  };

  if (loading) return <div className="page-container"><Sidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  const stats = analytics?.stats || {};
  const byStatus = analytics?.byStatus || [];
  const monthly = analytics?.monthly || [];
  const topCounsellors = analytics?.topCounsellors || [];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart2 },
    { id: 'approvals', label: `Approvals ${pendingCounsellors.length > 0 ? `(${pendingCounsellors.length})` : ''}`, icon: ShieldCheck },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
            {/* Header */}
            <motion.div variants={item}>
              <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">Admin Dashboard</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Platform overview and management</p>
            </motion.div>

            {/* Stats */}
            <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Users" value={stats.total_users || 0} icon={Users} color="blue" />
              <StatCard title="Students" value={stats.total_students || 0} icon={UserCheck} color="violet" />
              <StatCard title="Appointments" value={stats.total_appointments || 0} icon={Calendar} color="green" />
              <StatCard title="Messages" value={stats.total_messages || 0} icon={MessageSquare} color="amber" />
            </motion.div>

            {/* Tabs */}
            <motion.div variants={item} className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-0">
              {tabs.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id
                    ? 'border-primary-600 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}>
                  <tab.icon size={15} /> {tab.label}
                </button>
              ))}
            </motion.div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
                <motion.div variants={item} className="grid lg:grid-cols-3 gap-6">
                  {/* Monthly chart */}
                  <div className="lg:col-span-2 glass-card p-6">
                    <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-4">Monthly Appointments</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={monthly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                        <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.12)' }} />
                        <Bar dataKey="count" fill="url(#barGrad)" radius={[6, 6, 0, 0]} />
                        <defs>
                          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" />
                            <stop offset="100%" stopColor="#8b5cf6" />
                          </linearGradient>
                        </defs>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Pie chart */}
                  <div className="glass-card p-6">
                    <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-4">By Status</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} label={({ status }) => status}>
                          {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </motion.div>

                {/* Top counsellors */}
                <motion.div variants={item} className="glass-card p-6">
                  <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-4">Top Counsellors</h3>
                  <div className="space-y-3">
                    {topCounsellors.map((c, i) => (
                      <div key={c.name} className="flex items-center gap-4">
                        <span className="w-6 text-center text-sm font-bold text-slate-400">#{i + 1}</span>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-800 dark:text-white">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.experience_years} years experience</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-amber-500">★ {c.rating}</p>
                          <p className="text-xs text-slate-400">{c.total_reviews} reviews</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* Approvals Tab */}
            {activeTab === 'approvals' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                {pendingCounsellors.length === 0 ? (
                  <div className="glass-card p-12 text-center">
                    <ShieldCheck size={40} className="mx-auto text-green-400 mb-3" />
                    <p className="font-semibold text-slate-700 dark:text-slate-200">All caught up!</p>
                    <p className="text-sm text-slate-500">No pending counsellor approvals.</p>
                  </div>
                ) : pendingCounsellors.map((c) => (
                  <div key={c.id} className="glass-card p-5 flex items-start gap-4">
                    <img src={c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.id}`}
                      className="w-12 h-12 rounded-xl flex-shrink-0" alt="" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-white">{c.name}</p>
                      <p className="text-sm text-slate-500">{c.email}</p>
                      <div className="flex gap-4 mt-2 text-xs text-slate-500">
                        {c.specialization && <span>🎯 {c.specialization}</span>}
                        {c.experience_years > 0 && <span>⏱ {c.experience_years}y exp</span>}
                      </div>
                      {c.bio && <p className="text-xs text-slate-500 mt-2 line-clamp-2">{c.bio}</p>}
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleApprove(c.id)}
                        className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-medium px-4 py-2 rounded-xl hover:bg-green-200 transition-colors">
                        <Check size={14} /> Approve
                      </button>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800">
                      <tr>
                        <th className="text-left p-4 text-slate-500 dark:text-slate-400 font-medium text-xs">User</th>
                        <th className="text-left p-4 text-slate-500 dark:text-slate-400 font-medium text-xs">Role</th>
                        <th className="text-left p-4 text-slate-500 dark:text-slate-400 font-medium text-xs">Joined</th>
                        <th className="text-left p-4 text-slate-500 dark:text-slate-400 font-medium text-xs">Status</th>
                        <th className="text-left p-4 text-slate-500 dark:text-slate-400 font-medium text-xs">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-t border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="p-4">
                            <div className="flex items-center gap-2.5">
                              <img src={u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`}
                                className="w-8 h-8 rounded-lg" alt="" />
                              <div>
                                <p className="font-medium text-slate-800 dark:text-white">{u.name}</p>
                                <p className="text-xs text-slate-500">{u.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`badge text-xs ${u.role === 'admin' ? 'badge-completed' : u.role === 'counsellor' ? 'badge-accepted' : 'badge-pending'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500 text-xs">{format(new Date(u.created_at), 'MMM dd, yyyy')}</td>
                          <td className="p-4">
                            <span className={`badge text-xs ${u.is_active ? 'badge-accepted' : 'badge-rejected'}`}>
                              {u.is_active ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className="p-4">
                            <button onClick={() => handleToggleUser(u.id)}
                              className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-colors ${u.is_active
                                ? 'bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400'
                                : 'bg-green-50 text-green-600 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400'}`}>
                              {u.is_active ? 'Disable' : 'Enable'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
