import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Brain, Calendar, MessageSquare, Shield, Star, Users,
  ChevronRight, Heart, Zap, Award, ArrowRight
} from 'lucide-react';
import { useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

const features = [
  { icon: Users, title: 'Expert Counsellors', desc: 'Connect with verified, experienced counsellors across multiple specializations.', color: 'from-blue-500 to-blue-600' },
  { icon: Calendar, title: 'Easy Booking', desc: 'Book appointments with an intuitive calendar UI and flexible time slots.', color: 'from-violet-500 to-violet-600' },
  { icon: MessageSquare, title: 'Real-time Chat', desc: 'Chat instantly with your counsellor using our secure messaging system.', color: 'from-green-500 to-green-600' },
  { icon: Brain, title: 'AI Recommendations', desc: 'Get AI-powered counsellor recommendations based on your specific concerns.', color: 'from-pink-500 to-pink-600' },
  { icon: Star, title: 'Ratings & Reviews', desc: 'Browse honest reviews and ratings to find the perfect counsellor.', color: 'from-amber-500 to-amber-600' },
  { icon: Shield, title: 'Secure & Private', desc: 'Your privacy is our priority. All sessions are confidential and encrypted.', color: 'from-cyan-500 to-cyan-600' },
];

const stats = [
  { value: '500+', label: 'Expert Counsellors', icon: Users },
  { value: '10K+', label: 'Students Helped', icon: Heart },
  { value: '4.9★', label: 'Average Rating', icon: Star },
  { value: '24/7', label: 'Always Available', icon: Zap },
];

const testimonials = [
  { name: 'Aisha Sharma', role: 'B.Tech Student', text: 'CounselLink helped me manage my academic stress tremendously. The counsellor I found through the AI recommendation was perfect for my needs.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aisha' },
  { name: 'Rahul Verma', role: 'MBA Student', text: 'The booking process is so smooth and the real-time chat feature is excellent. Highly recommend this platform to every student.', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul' },
  { name: 'Priti Patel', role: 'Medical Student', text: 'I was hesitant to seek help but the platform made it so easy. Found an amazing counsellor within minutes. Life-changing experience!', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priti' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Landing() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const { dark, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-white dark:bg-dark-900 overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-700/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-base">C</span>
            </div>
            <span className="font-display font-bold text-xl text-slate-800 dark:text-white">CounselLink</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            {['Features', 'How It Works', 'Testimonials'].map((item) => (
              <a key={item} href={`#${item.toLowerCase().replace(' ', '-')}`}
                className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                {item}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={toggleTheme} className="btn-ghost p-2 rounded-lg">
              {dark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
            </button>
            <Link to="/login" className="btn-ghost text-sm">Login</Link>
            <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-grid opacity-50" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-300/20 dark:bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-300/20 dark:bg-violet-500/10 rounded-full blur-3xl" />

        <motion.div style={{ y: heroY }} className="max-w-7xl mx-auto px-6 w-full py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div variants={containerVariants} initial="hidden" animate="visible">
              <motion.div variants={itemVariants}
                className="inline-flex items-center gap-2 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 px-4 py-2 rounded-full text-sm font-medium border border-primary-200 dark:border-primary-700 mb-6">
                <Zap size={14} className="text-primary-500" />
                AI-Powered Student Support Platform
              </motion.div>

              <motion.h1 variants={itemVariants}
                className="font-display font-black text-5xl lg:text-6xl leading-tight text-slate-900 dark:text-white mb-6">
                Your Mental Wellbeing{' '}
                <span className="text-gradient">Matters More</span>{' '}
                Than Your Marks
              </motion.h1>

              <motion.p variants={itemVariants}
                className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed max-w-lg">
                Connect with expert counsellors, book sessions instantly, and get the support you need — all from one intelligent platform built for students.
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
                <Link to="/signup?role=student"
                  className="btn-primary text-base px-8 py-3">
                  Start Free Today <ArrowRight size={18} />
                </Link>
                <Link to="/signup?role=counsellor"
                  className="btn-secondary text-base px-8 py-3">
                  Join as Counsellor
                </Link>
              </motion.div>

              <motion.div variants={itemVariants} className="mt-10 flex items-center gap-6">
                <div className="flex -space-x-2">
                  {['a', 'b', 'c', 'd'].map((s) => (
                    <img key={s} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${s}`}
                      alt="" className="w-9 h-9 rounded-full border-2 border-white dark:border-slate-800" />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-white">10,000+ students</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">already transformed their lives</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero visual */}
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="relative hidden lg:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-100 to-violet-100 dark:from-primary-900/30 dark:to-violet-900/30 rounded-3xl" />
                <motion.div animate={{ y: [-8, 8, -8] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-8 left-8 right-8 bottom-8 flex items-center justify-center">
                  <div className="w-full max-w-sm glass-card p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
                        <Brain size={24} className="text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-white">AI Match Found!</p>
                        <p className="text-xs text-slate-500">Based on your concerns</p>
                      </div>
                    </div>
                    {[
                      { name: 'Dr. Priya Sharma', spec: 'Anxiety & Stress', rating: 4.8, match: 98 },
                      { name: 'Dr. Kavya Nair', spec: 'Academic Pressure', rating: 4.9, match: 94 },
                    ].map((c, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl">
                        <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.name}`} className="w-10 h-10 rounded-xl" alt="" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-white truncate">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.spec}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-primary-600">{c.match}%</p>
                          <p className="text-xs text-amber-500">★ {c.rating}</p>
                        </div>
                      </div>
                    ))}
                    <button className="w-full btn-primary justify-center py-2.5 text-sm">
                      Book Session <ChevronRight size={14} />
                    </button>
                  </div>
                </motion.div>

                {/* Floating badges */}
                <motion.div animate={{ y: [-5, 5, -5] }} transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className="absolute -top-4 -right-4 glass-card px-4 py-2 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">24 counsellors online</span>
                </motion.div>
                <motion.div animate={{ y: [5, -5, 5] }} transition={{ duration: 4, repeat: Infinity, delay: 1 }}
                  className="absolute -bottom-4 -left-4 glass-card px-4 py-2 flex items-center gap-2">
                  <Calendar size={14} className="text-primary-500" />
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">Next slot: Today 3PM</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gradient-to-r from-primary-600 to-violet-600">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <motion.div key={s.label} variants={itemVariants} className="text-center text-white">
                <s.icon size={28} className="mx-auto mb-2 opacity-80" />
                <p className="text-3xl font-display font-black">{s.value}</p>
                <p className="text-sm opacity-80 mt-1">{s.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="text-center mb-16">
            <motion.p variants={itemVariants} className="text-primary-600 dark:text-primary-400 font-semibold text-sm uppercase tracking-wider mb-3">Features</motion.p>
            <motion.h2 variants={itemVariants} className="font-display font-black text-4xl text-slate-900 dark:text-white mb-4">
              Everything You Need to Thrive
            </motion.h2>
            <motion.p variants={itemVariants} className="text-slate-500 dark:text-slate-400 text-lg max-w-2xl mx-auto">
              A complete ecosystem designed to make student mental health support accessible, effective, and stigma-free.
            </motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <motion.div key={f.title} variants={itemVariants} whileHover={{ y: -6 }}
                className="glass-card p-6 group cursor-default">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon size={22} className="text-white" />
                </div>
                <h3 className="font-display font-bold text-xl text-slate-800 dark:text-white mb-2">{f.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-white dark:bg-dark-900">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="text-center mb-16">
            <motion.h2 variants={itemVariants} className="font-display font-black text-4xl text-slate-900 dark:text-white mb-4">
              How It Works
            </motion.h2>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="absolute top-12 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary-300 to-violet-300 hidden md:block" />
            {[
              { step: '01', title: 'Create Account', desc: 'Sign up as a student or counsellor in under 60 seconds.', icon: Users, color: 'from-blue-500 to-blue-600' },
              { step: '02', title: 'Find & Book', desc: 'Browse counsellors, get AI recommendations, and book a slot.', icon: Calendar, color: 'from-violet-500 to-violet-600' },
              { step: '03', title: 'Connect & Heal', desc: 'Attend sessions via chat or video and track your progress.', icon: Heart, color: 'from-pink-500 to-pink-600' },
            ].map((s) => (
              <motion.div key={s.step} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.6 }}
                className="text-center">
                <div className={`w-20 h-20 rounded-3xl bg-gradient-to-br ${s.color} flex items-center justify-center mx-auto mb-4 shadow-xl`}>
                  <s.icon size={32} className="text-white" />
                </div>
                <div className="text-sm font-bold text-primary-500 mb-2">STEP {s.step}</div>
                <h3 className="font-display font-bold text-xl text-slate-800 dark:text-white mb-3">{s.title}</h3>
                <p className="text-slate-500 dark:text-slate-400">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 bg-slate-50 dark:bg-dark-800">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="text-center mb-16">
            <motion.h2 variants={itemVariants} className="font-display font-black text-4xl text-slate-900 dark:text-white mb-4">
              Students Love CounselLink
            </motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={containerVariants}
            className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={itemVariants} whileHover={{ y: -4 }}
                className="glass-card p-6">
                <div className="flex text-amber-400 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full" />
                  <div>
                    <p className="font-semibold text-slate-800 dark:text-white text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-violet-700" />
        <div className="absolute inset-0 bg-grid opacity-20" />
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="font-display font-black text-5xl text-white mb-6">
            Ready to Transform Your Student Life?
          </h2>
          <p className="text-white/80 text-lg mb-10">
            Join thousands of students who have found their path to better mental health.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/signup"
              className="bg-white text-primary-700 font-bold px-10 py-4 rounded-xl hover:bg-slate-50 transition-colors shadow-xl text-base flex items-center gap-2">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/login"
              className="border-2 border-white/50 text-white font-semibold px-10 py-4 rounded-xl hover:bg-white/10 transition-colors text-base">
              Sign In
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 py-12 text-slate-400">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-violet-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">C</span>
            </div>
            <span className="font-display font-bold text-white text-lg">CounselLink</span>
          </div>
          <p className="text-sm">© 2024 CounselLink. Supporting student mental health, one session at a time.</p>
          <p className="text-xs mt-2 text-slate-500">Built with ❤️ for students in need</p>
        </div>
      </footer>
    </div>
  );
}
