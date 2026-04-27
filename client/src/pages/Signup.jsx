import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import {
  Eye, EyeOff, BookOpen, ArrowRight, User, GraduationCap, UserCheck
} from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Signup() {
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: { role: params.get('role') || 'student' }
  });
  const selectedRole = watch('role');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.signup(data);
      login(res.data.user, res.data.token);
      toast.success('Welcome to CounselLink! 🎉');
      const roleRoutes = { student: '/student', counsellor: '/counsellor', admin: '/admin' };
      navigate(roleRoutes[res.data.user.role] || '/student');
    } catch (err) {
      toast.error(err.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const roles = [
    { value: 'student', label: 'Student', icon: GraduationCap, desc: 'Seek guidance' },
    { value: 'counsellor', label: 'Counsellor', icon: UserCheck, desc: 'Offer help' },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-dark-900">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary-600 to-violet-700 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative max-w-md text-white">
          <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mb-8">
            <BookOpen size={28} className="text-white" />
          </div>
          <h1 className="font-display font-black text-5xl leading-tight mb-6">
            Begin Your Journey to Wellness
          </h1>
          <p className="text-white/80 text-lg leading-relaxed mb-8">
            Join CounselLink and connect with expert counsellors who understand student life.
          </p>
          <div className="space-y-4">
            {['Expert counsellors verified by our team', 'Private & confidential sessions', 'AI-powered matching system', 'Real-time chat & scheduling'].map((point) => (
              <div key={point} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/30 flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xs">✓</span>
                </div>
                <span className="text-white/90 text-sm">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
                <BookOpen size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-xl text-slate-800 dark:text-white">CounselLink</span>
            </Link>
            <h2 className="font-display font-bold text-3xl text-slate-800 dark:text-white">Create Account</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Start your wellness journey today</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Role select */}
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">I am a...</label>
              <div className="grid grid-cols-2 gap-3">
                {roles.map((r) => {
                  const Icon = r.icon;
                  const selected = selectedRole === r.value;
                  return (
                    <label key={r.value} className={`flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all ${selected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-primary-300'}`}>
                      <input type="radio" value={r.value} {...register('role')} className="sr-only" />
                      <Icon size={24} className={selected ? 'text-primary-600' : 'text-slate-400'} />
                      <span className={`text-sm font-semibold mt-1 ${selected ? 'text-primary-700 dark:text-primary-400' : 'text-slate-600 dark:text-slate-400'}`}>{r.label}</span>
                      <span className="text-xs text-slate-400 mt-0.5">{r.desc}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Full Name</label>
              <input {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Minimum 2 characters' } })}
                className="input-field" placeholder="John Doe" />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <input {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                type="email" className="input-field" placeholder="john@university.edu" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input {...register('password', { required: 'Password required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
                  type={showPw ? 'text' : 'password'} className="input-field pr-12" placeholder="Min. 6 characters" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating account...</span>
              ) : (
                <span className="flex items-center gap-2">Create Account <ArrowRight size={18} /></span>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
