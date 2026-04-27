import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, BookOpen, ArrowRight, Lock, Mail } from 'lucide-react';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authAPI.login(data);
      login(res.data.user, res.data.token);
      toast.success(`Welcome back, ${res.data.user.name}! 👋`);
      const roleRoutes = { student: '/student', counsellor: '/counsellor', admin: '/admin' };
      navigate(roleRoutes[res.data.user.role] || '/student');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    const demos = {
      student: { email: 'ravi@student.com', password: 'password' },
      counsellor: { email: 'priya@counselling.com', password: 'password' },
      admin: { email: 'admin@counselling.com', password: 'password' },
    };
    const d = demos[role];
    setValue('email', d.email);
    setValue('password', d.password);
    toast.success(`Demo ${role} credentials filled!`);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-dark-900">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-violet-700 to-primary-600 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="relative max-w-md text-white text-center">
          <motion.div animate={{ y: [-10, 10, -10] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="w-32 h-32 rounded-3xl bg-white/20 backdrop-blur mx-auto flex items-center justify-center mb-8">
            <BookOpen size={56} className="text-white" />
          </motion.div>
          <h2 className="font-display font-black text-4xl mb-4">Welcome Back!</h2>
          <p className="text-white/80 text-lg">Your wellness journey continues here.</p>

          {/* Demo credentials */}
          <div className="mt-10 p-4 bg-white/10 rounded-2xl text-left space-y-2">
            <p className="text-white/60 text-xs font-semibold uppercase tracking-wider mb-3">Quick Demo Login</p>
            {['student', 'counsellor', 'admin'].map((role) => (
              <button key={role} onClick={() => fillDemo(role)}
                className="w-full text-left px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-sm text-white capitalize">
                👤 Login as {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
                <BookOpen size={18} className="text-white" />
              </div>
              <span className="font-display font-bold text-xl text-slate-800 dark:text-white">CounselLink</span>
            </Link>
            <h2 className="font-display font-bold text-3xl text-slate-800 dark:text-white">Sign In</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm">Access your counselling dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                <span className="flex items-center gap-1.5"><Mail size={14} /> Email Address</span>
              </label>
              <input {...register('email', { required: 'Email required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                type="email" className="input-field" placeholder="you@university.edu" autoComplete="email" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Lock size={14} /> Password
                </label>
                <a href="#" className="text-xs text-primary-600 dark:text-primary-400 hover:underline">Forgot password?</a>
              </div>
              <div className="relative">
                <input {...register('password', { required: 'Password required' })}
                  type={showPw ? 'text' : 'password'} className="input-field pr-12"
                  placeholder="Your password" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading ? (
                <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</span>
              ) : (
                <span className="flex items-center gap-2">Sign In <ArrowRight size={18} /></span>
              )}
            </button>
          </form>

          {/* Mobile demo buttons */}
          <div className="lg:hidden mt-4 p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl space-y-2">
            <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">Quick Demo</p>
            {['student', 'counsellor', 'admin'].map((role) => (
              <button key={role} onClick={() => fillDemo(role)}
                className="w-full text-left px-3 py-2 rounded-lg bg-white dark:bg-slate-700 text-sm text-slate-700 dark:text-slate-300 capitalize hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors">
                👤 Login as {role}
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary-600 dark:text-primary-400 font-semibold hover:underline">Sign up free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
