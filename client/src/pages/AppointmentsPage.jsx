import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { appointmentAPI } from '../services/api';
import Sidebar from '../components/common/Sidebar';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { format } from 'date-fns';
import { Calendar, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUSES = ['all', 'pending', 'accepted', 'rejected', 'completed', 'cancelled'];

export default function AppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await appointmentAPI.getAll({ status: statusFilter === 'all' ? '' : statusFilter, page, limit: 10 });
      setAppointments(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch { } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter, page]);

  const handleCancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return;
    try {
      await appointmentAPI.updateStatus(id, { status: 'cancelled' });
      toast.success('Appointment cancelled.');
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status: 'cancelled' } : a));
    } catch { toast.error('Failed.'); }
  };

  const handleStatus = async (id, status) => {
    try {
      await appointmentAPI.updateStatus(id, { status });
      toast.success(`Appointment ${status}.`);
      setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
    } catch { toast.error('Failed.'); }
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <div className="space-y-6">
            <div>
              <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">Appointments</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Manage all your scheduled sessions</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                  className={`text-xs font-medium px-3.5 py-1.5 rounded-full border capitalize transition-all ${statusFilter === s
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-primary-400'}`}>
                  {s}
                </button>
              ))}
            </div>

            {loading ? <LoadingSpinner /> : appointments.length === 0 ? (
              <div className="glass-card p-16 text-center">
                <Calendar size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-slate-500 dark:text-slate-400">No appointments found.</p>
                {user?.role === 'student' && (
                  <Link to="/student/counsellors" className="btn-primary inline-flex mt-4 text-sm">Book a Session</Link>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((apt) => {
                  const isStudent = user?.role === 'student';
                  const other = isStudent
                    ? { name: apt.counsellor_name, avatar: apt.counsellor_avatar, id: apt.counsellor_id }
                    : { name: apt.student_name, avatar: apt.student_avatar, id: apt.student_id };

                  return (
                    <motion.div key={apt.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="glass-card p-5 flex flex-wrap items-center gap-4">
                      <img src={other.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${other.id}`}
                        className="w-12 h-12 rounded-xl flex-shrink-0" alt="" />
                      <div className="flex-1 min-w-40">
                        <p className="font-semibold text-slate-800 dark:text-white">{other.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          📅 {format(new Date(apt.date), 'EEEE, MMM dd yyyy')} at {apt.time_slot}
                        </p>
                        {apt.notes && <p className="text-xs text-slate-400 mt-1 italic">"{apt.notes}"</p>}
                      </div>
                      <StatusBadge status={apt.status} />
                      <div className="flex gap-2 flex-wrap">
                        <Link to={`/chat/${other.id}`} className="btn-secondary text-xs py-1.5 px-3">Chat</Link>
                        {isStudent && apt.status === 'accepted' && (
                          <button onClick={() => handleCancel(apt.id)} className="btn-danger text-xs py-1.5 px-3">Cancel</button>
                        )}
                        {!isStudent && apt.status === 'pending' && (
                          <>
                            <button onClick={() => handleStatus(apt.id, 'accepted')} className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-xl hover:bg-green-200 transition-colors">Accept</button>
                            <button onClick={() => handleStatus(apt.id, 'rejected')} className="text-xs bg-red-100 text-red-600 px-3 py-1.5 rounded-xl hover:bg-red-200 transition-colors">Reject</button>
                          </>
                        )}
                        {!isStudent && apt.status === 'accepted' && (
                          <button onClick={() => handleStatus(apt.id, 'completed')} className="text-xs bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl hover:bg-blue-200 transition-colors">Mark Done</button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
