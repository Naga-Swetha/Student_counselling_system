import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Calendar, MessageSquare, Users, Clock, ArrowRight,
  BookOpen, TrendingUp, Bell, ChevronRight
} from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { appointmentAPI, counsellorAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';

const container = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

export default function StudentDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [aptRes, recRes] = await Promise.all([
          appointmentAPI.getAll({ limit: 5 }),
          counsellorAPI.getRecommendations(''),
        ]);
        setAppointments(aptRes.data.data || []);
        setRecommended(recRes.data.data?.slice(0, 3) || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const stats = {
    total: appointments.length,
    upcoming: appointments.filter((a) => a.status === 'accepted').length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    completed: appointments.filter((a) => a.status === 'completed').length,
  };

  if (loading) return <><Sidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></>;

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
                  Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]}! 👋
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
                </p>
              </div>
              <Link to="/student/counsellors" className="btn-primary">
                <Users size={16} /> Find Counsellor
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Total Sessions" value={stats.total} icon={BookOpen} color="blue" />
              <StatCard title="Upcoming" value={stats.upcoming} icon={Calendar} color="violet" />
              <StatCard title="Pending" value={stats.pending} icon={Clock} color="amber" />
              <StatCard title="Completed" value={stats.completed} icon={TrendingUp} color="green" />
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent Appointments */}
              <motion.div variants={item} className="lg:col-span-2 glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white">Recent Appointments</h2>
                  <Link to="/student/appointments" className="text-primary-600 dark:text-primary-400 text-sm flex items-center gap-1 hover:gap-2 transition-all">
                    View all <ChevronRight size={16} />
                  </Link>
                </div>

                {appointments.length === 0 ? (
                  <div className="text-center py-12">
                    <Calendar size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                    <p className="text-slate-500 dark:text-slate-400 text-sm">No appointments yet.</p>
                    <Link to="/student/counsellors" className="btn-primary mt-4 inline-flex text-sm">
                      Book Your First Session
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {appointments.map((apt) => (
                      <div key={apt.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                        <img src={apt.counsellor_avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${apt.counsellor_id}`}
                          alt={apt.counsellor_name} className="w-11 h-11 rounded-xl flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-white text-sm truncate">{apt.counsellor_name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {format(new Date(apt.date), 'MMM dd, yyyy')} at {apt.time_slot}
                          </p>
                        </div>
                        <StatusBadge status={apt.status} />
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>

              {/* Recommended Counsellors */}
              <motion.div variants={item} className="glass-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-bold text-lg text-slate-800 dark:text-white">Recommended</h2>
                  <Link to="/student/recommend" className="text-primary-600 dark:text-primary-400 text-xs">AI picks</Link>
                </div>

                <div className="space-y-4">
                  {recommended.map((c) => (
                    <div key={c.id} className="group">
                      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                        <img src={c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.id}`}
                          alt={c.name} className="w-11 h-11 rounded-xl" />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 dark:text-white text-sm truncate">{c.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{c.specialization?.split(',')[0]}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-amber-400 text-xs">★</span>
                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{c.rating}</span>
                          </div>
                        </div>
                        <Link to={`/student/book/${c.id}`}
                          className="opacity-0 group-hover:opacity-100 transition-opacity btn-primary text-xs px-3 py-1.5">
                          Book
                        </Link>
                      </div>
                    </div>
                  ))}
                  <Link to="/student/counsellors" className="flex items-center justify-center gap-2 py-2 text-primary-600 dark:text-primary-400 text-sm font-medium hover:gap-3 transition-all">
                    Browse All Counsellors <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.div>
            </div>

            {/* Quick Actions */}
            <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Browse Counsellors', icon: Users, path: '/student/counsellors', color: 'from-blue-500 to-blue-600' },
                { label: 'My Appointments', icon: Calendar, path: '/student/appointments', color: 'from-violet-500 to-violet-600' },
                { label: 'Send a Message', icon: MessageSquare, path: '/chat', color: 'from-green-500 to-green-600' },
                { label: 'AI Recommendations', icon: Bell, path: '/student/recommend', color: 'from-amber-500 to-amber-600' },
              ].map((action) => (
                <Link key={action.label} to={action.path}>
                  <motion.div whileHover={{ y: -4 }} className="glass-card p-4 text-center cursor-pointer group">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:scale-110 transition-transform`}>
                      <action.icon size={20} className="text-white" />
                    </div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{action.label}</p>
                  </motion.div>
                </Link>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
