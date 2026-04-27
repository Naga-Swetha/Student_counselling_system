import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Search, Sparkles, Star, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { counsellorAPI } from '../services/api';

export default function AIRecommend() {
  const [concern, setConcern] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!concern.trim()) return;
    setLoading(true);
    try {
      const res = await counsellorAPI.getRecommendations(concern);
      setResults(res.data.data || []);
      setSearched(true);
    } catch { } finally { setLoading(false); }
  };

  const suggestions = ['Academic stress', 'Anxiety', 'Depression', 'Career confusion', 'Relationship issues', 'Motivation', 'Self-esteem'];

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Hero */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-primary-600 flex items-center justify-center mx-auto mb-4 shadow-glow-violet">
                <Brain size={32} className="text-white" />
              </div>
              <h1 className="font-display font-black text-3xl text-slate-800 dark:text-white">AI Counsellor Finder</h1>
              <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-lg mx-auto">
                Describe your concern and our AI will recommend the best-matched counsellors for you.
              </p>
            </motion.div>

            {/* Search Form */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="glass-card p-6">
              <form onSubmit={handleSearch} className="space-y-4">
                <textarea
                  value={concern}
                  onChange={(e) => setConcern(e.target.value)}
                  className="input-field text-base"
                  rows={3}
                  placeholder="e.g., I'm struggling with exam anxiety and can't focus on studies..."
                />
                <div>
                  <p className="text-xs text-slate-500 mb-2">Common concerns:</p>
                  <div className="flex flex-wrap gap-2">
                    {suggestions.map((s) => (
                      <button key={s} type="button" onClick={() => setConcern(s)}
                        className="text-xs px-3 py-1.5 rounded-full border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-violet-400 hover:text-violet-600 transition-colors">
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <button type="submit" disabled={loading || !concern.trim()} className="btn-primary w-full justify-center py-3">
                  {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Analyzing...</>
                    : <><Sparkles size={18} /> Find My Best Matches</>}
                </button>
              </form>
            </motion.div>

            {/* Results */}
            {loading && <LoadingSpinner />}

            {searched && !loading && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  {results.length > 0 ? `🎯 ${results.length} best matches found` : '😔 No matches found'}
                </p>
                {results.map((c, i) => (
                  <motion.div key={c.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-5 flex items-center gap-4">
                    <div className="relative flex-shrink-0">
                      <img src={c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.id}`}
                        className="w-14 h-14 rounded-2xl" alt={c.name} />
                      <div className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-primary-600 text-white text-xs font-bold flex items-center justify-center">
                        {i + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-display font-bold text-slate-800 dark:text-white">{c.name}</p>
                        <span className="text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-400 px-2 py-0.5 rounded-full font-semibold">
                          {c.score}% match
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{c.specialization}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Star size={11} className="text-amber-400 fill-amber-400" /> {c.rating}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {c.experience_years}y experience</span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">₹{c.hourly_rate}/hr</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link to={`/student/book/${c.id}`} className="btn-primary text-xs px-4 py-2">Book Session</Link>
                      <Link to={`/student/counsellors/${c.id}`} className="btn-secondary text-xs px-4 py-1.5 text-center">View Profile</Link>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
