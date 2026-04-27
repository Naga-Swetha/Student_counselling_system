import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Save, Plus, Trash2, User, Clock, DollarSign } from 'lucide-react';
import Sidebar from '../components/common/Sidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { counsellorAPI, authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TIMES = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];

export default function CounsellorProfile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availability, setAvailability] = useState({});

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    counsellorAPI.getProfile().then((res) => {
      const p = res.data.data;
      reset({
        name: p.name, phone: p.phone || '',
        bio: p.bio || '', specialization: p.specialization || '',
        experience_years: p.experience_years || 0, hourly_rate: p.hourly_rate || 0,
      });
      let avail = p.availability;
      if (typeof avail === 'string') { try { avail = JSON.parse(avail); } catch { avail = {}; } }
      setAvailability(avail || {});
    }).finally(() => setLoading(false));
  }, []);

  const toggleSlot = (day, time) => {
    setAvailability((prev) => {
      const daySlots = prev[day] || [];
      return {
        ...prev,
        [day]: daySlots.includes(time)
          ? daySlots.filter((t) => t !== time)
          : [...daySlots, time].sort(),
      };
    });
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      await Promise.all([
        counsellorAPI.updateProfile({ ...data, availability }),
        authAPI.updateProfile({ name: data.name, phone: data.phone }),
      ]);
      updateUser({ name: data.name });
      toast.success('Profile updated successfully!');
    } catch { toast.error('Failed to save.'); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="page-container"><Sidebar /><div className="flex-1 flex items-center justify-center"><LoadingSpinner /></div></div>;

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <div className="max-w-3xl mx-auto space-y-6">
            <div>
              <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">My Profile</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Keep your profile complete to attract more students</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Basic Info */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 space-y-4">
                <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                  <User size={18} className="text-primary-500" /> Basic Information
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Full Name</label>
                    <input {...register('name', { required: true })} className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Phone Number</label>
                    <input {...register('phone')} className="input-field" placeholder="+91 ..." />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Bio</label>
                  <textarea {...register('bio')} className="input-field" rows={3} placeholder="Tell students about yourself..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Specializations (comma-separated)</label>
                  <input {...register('specialization')} className="input-field" placeholder="Anxiety, Depression, Career Guidance" />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1"><Clock size={13} /> Experience (years)</label>
                    <input {...register('experience_years')} type="number" min="0" className="input-field" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1"><DollarSign size={13} /> Hourly Rate (₹)</label>
                    <input {...register('hourly_rate')} type="number" min="0" className="input-field" />
                  </div>
                </div>
              </motion.div>

              {/* Availability */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
                <h2 className="font-display font-semibold text-lg text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <Clock size={18} className="text-primary-500" /> Weekly Availability
                </h2>
                <p className="text-xs text-slate-500 mb-4">Click time slots to toggle availability. Green = available.</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr>
                        <td className="py-2 pr-2 text-slate-400 font-medium w-12">Day</td>
                        {TIMES.map((t) => <th key={t} className="py-2 px-1 text-slate-400 font-medium text-center min-w-[52px]">{t}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {DAYS.map((day) => (
                        <tr key={day}>
                          <td className="py-1.5 pr-2 font-medium text-slate-600 dark:text-slate-300">{day}</td>
                          {TIMES.map((time) => {
                            const active = (availability[day] || []).includes(time);
                            return (
                              <td key={time} className="py-1.5 px-1 text-center">
                                <button type="button" onClick={() => toggleSlot(day, time)}
                                  className={`w-10 h-7 rounded-lg text-xs font-medium transition-all ${active
                                    ? 'bg-green-500 text-white shadow-sm'
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-400 hover:bg-green-100 hover:text-green-600'}`}>
                                  {active ? '✓' : '·'}
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>

              <button type="submit" disabled={saving} className="btn-primary py-3 px-8 disabled:opacity-50">
                {saving ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                  : <><Save size={18} /> Save Profile</>}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
