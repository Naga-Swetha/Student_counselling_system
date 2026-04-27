import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Calendar, Star, Clock, ChevronRight, Check, X } from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { appointmentAPI, counsellorAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function CounsellorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [aptRes, profRes] = await Promise.all([
        appointmentAPI.getAll({ limit: 20 }),
        counsellorAPI.getProfile(),
      ]);
      setAppointments(aptRes.data.data || []);
      setProfile(profRes.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleStatus = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status });
      toast.success(`Appointment ${status}`);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    } catch { toast.error('Failed to update.'); }
  };

  const stats = {
    total: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    upcoming: appointments.filter((a) => a.status === 'accepted').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  if (loading) return <div className="page-container"><Sidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
            {/* Header */}
            <motion.div variants={item} className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">
                  Welcome, {user?.name?.split(' ')[0]}! 👨‍⚕️
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  {profile?.is_approved ? '✅ Your profile is approved and visible to students' : '⚠️ Profile pending admin approval'}
                </p>
              </div>
              <Link to="/counsellor/profile" className="btn-primary">Manage Profile</Link>
            </motion.div>

            {/* Stats */}
            <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Requests" value={stats.total} icon={Users} color="blue" />
              <StatCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
              <StatCard title="Upcoming" value={stats.upcoming} icon={Calendar} color="violet" />
              <StatCard title="Completed" value={stats.completed} icon={Star} color="green" />
            </motion.div>

            {/* Pending Requests */}
            {stats.pending > 0 && (
              <motion.div variants={item} className="glass-card p-6">
                <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  Pending Requests ({stats.pending})
                </h2>
                <div className="space-y-3">
                  {appointments.filter((a) => a.status === 'pending').map((apt) => (
                    <div key={apt.id} className="flex items-center gap-4 p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-xl">
                      <img src={apt.student_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.student_id}`}
                        className="w-11 h-11 rounded-xl flex-shrink-0" alt="" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-800 dark:text-white text-sm">{apt.student_name}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <Calendar size={11} /> {format(new Date(apt.date), 'MMM dd, yyyy')}
                          <Clock size={11} className="ml-1" /> {apt.time_slot}
                        </p>
                        {apt.notes && <p className="text-xs text-slate-500 mt-1 italic truncate">"{apt.notes}"</p>}
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => handleStatus(apt.id, 'accepted')}
                          className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-medium px-3 py-2 rounded-xl hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors">
                          <Check size={14} /> Accept
                        </button>
                        <button onClick={() => handleStatus(apt.id, 'rejected')}
                          className="flex items-center gap-1 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-medium px-3 py-2 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors">
                          <X size={14} /> Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* All Appointments */}
            <motion.div variants={item} className="glass-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white">All Appointments</h2>
                <Link to="/counsellor/appointments" className="text-primary-600 text-sm flex items-center gap-1 hover:gap-2 transition-all">
                  View all <ChevronRight size={16} />
                </Link>
              </div>
              {appointments.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <Calendar size={36} className="mx-auto mb-3 opacity-40" />
                  <p className="text-sm">No appointments yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700">
                        <th className="text-left py-3 text-slate-500 dark:text-slate-400 font-medium text-xs">Student</th>
                        <th className="text-left py-3 text-slate-500 dark:text-slate-400 font-medium text-xs">Date</th>
                        <th className="text-left py-3 text-slate-500 dark:text-slate-400 font-medium text-xs">Time</th>
                        <th className="text-left py-3 text-slate-500 dark:text-slate-400 font-medium text-xs">Status</th>
                        <th className="text-left py-3 text-slate-500 dark:text-slate-400 font-medium text-xs">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.slice(0, 8).map((apt) => (
                        <tr key={apt.id} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <img src={apt.student_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.student_id}`}
                                className="w-7 h-7 rounded-lg" alt="" />
                              <span className="font-medium text-slate-700 dark:text-slate-200">{apt.student_name}</span>
                            </div>
                          </td>
                          <td className="py-3 text-slate-600 dark:text-slate-300">{format(new Date(apt.date), 'MMM dd')}</td>
                          <td className="py-3 text-slate-600 dark:text-slate-300">{apt.time_slot}</td>
                          <td className="py-3"><StatusBadge status={apt.status} /></td>
                          <td className="py-3">
                            <Link to={`/chat/${apt.student_id}`} className="btn-ghost text-xs py-1">Chat</Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
