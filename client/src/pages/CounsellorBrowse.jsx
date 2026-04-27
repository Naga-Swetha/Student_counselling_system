import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, SlidersHorizontal, Star, MapPin, Clock, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StarRating from '../components/common/StarRating';
import { counsellorAPI } from '../services/api';

const SPECIALIZATIONS = ['All', 'Anxiety', 'Academic Stress', 'Depression', 'Career Guidance', 'Relationships', 'Mindfulness', 'Self-Esteem', 'Motivation'];

export default function CounsellorBrowse() {
  const [counsellors, setCounsellors] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');

  const fetch = async (params = {}) => {
    setLoading(true);
    try {
      const res = await counsellorAPI.getAll({ search, specialization: specialization === 'All' ? '' : specialization, sort, page, limit: 9, ...params });
      setCounsellors(res.data.data || []);
      setPagination(res.data.pagination || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [search, specialization, sort, page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <div className="page-container">
      <Sidebar />
      <div className="main-content lg:pt-0 pt-16">
        <div className="content-area">
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="font-display font-bold text-2xl text-slate-800 dark:text-white">Find Your Counsellor</h1>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Discover verified experts matching your needs</p>
            </div>

            {/* Search & Filters */}
            <div className="glass-card p-4">
              <form onSubmit={handleSearch} className="flex gap-3 flex-wrap">
                <div className="flex-1 min-w-52 relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by name or specialty..."
                    className="input-field pl-9 py-2.5 text-sm" />
                </div>
                <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="input-field w-auto py-2.5 text-sm">
                  <option value="rating">Top Rated</option>
                  <option value="experience">Most Experienced</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
                <button type="submit" className="btn-primary py-2.5 text-sm">
                  <Search size={15} /> Search
                </button>
              </form>

              {/* Specialization tags */}
              <div className="flex flex-wrap gap-2 mt-3">
                {SPECIALIZATIONS.map((spec) => (
                  <button key={spec} onClick={() => { setSpecialization(spec === 'All' ? '' : spec); setPage(1); }}
                    className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-all ${(spec === 'All' && !specialization) || specialization === spec
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-primary-400'}`}>
                    {spec}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            {loading ? <LoadingSpinner /> : (
              <>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                  {pagination.total || 0} counsellors found
                </p>
                <motion.div layout className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {counsellors.map((c, i) => (
                    <motion.div key={c.id}
                      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -4 }}
                      className="glass-card overflow-hidden group">
                      {/* Card Header */}
                      <div className="relative bg-gradient-to-br from-primary-50 to-violet-50 dark:from-primary-900/20 dark:to-violet-900/20 p-5 pb-8">
                        <img src={c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${c.id}`}
                          alt={c.name} className="w-16 h-16 rounded-2xl border-3 border-white dark:border-slate-800 shadow-md" />
                        <div className="absolute top-4 right-4 flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-1 rounded-lg shadow-sm">
                          <Star size={12} className="text-amber-400 fill-amber-400" />
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{c.rating || '0'}</span>
                          <span className="text-xs text-slate-400">({c.total_reviews || 0})</span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 -mt-4">
                        <h3 className="font-display font-bold text-lg text-slate-800 dark:text-white">{c.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{c.bio || 'Experienced counsellor...'}</p>

                        {/* Tags */}
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {(c.specialization || '').split(',').slice(0, 3).map((s) => (
                            <span key={s} className="text-xs bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400 px-2.5 py-0.5 rounded-full border border-primary-100 dark:border-primary-800">
                              {s.trim()}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                          <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1"><Clock size={12} /> {c.experience_years}y exp</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">₹{c.hourly_rate}/hr</span>
                          </div>
                          <div className="flex gap-2">
                            <Link to={`/student/counsellors/${c.id}`} className="btn-secondary text-xs px-3 py-1.5">View</Link>
                            <Link to={`/student/book/${c.id}`} className="btn-primary text-xs px-3 py-1.5">Book</Link>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>

                {counsellors.length === 0 && (
                  <div className="text-center py-16">
                    <Search size={40} className="mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                    <p className="text-slate-500 dark:text-slate-400">No counsellors found. Try different filters.</p>
                  </div>
                )}

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 pt-4">
                    <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
                      className="btn-secondary py-2 px-3 disabled:opacity-40">
                      <ChevronLeft size={16} />
                    </button>
                    {[...Array(pagination.totalPages)].map((_, i) => (
                      <button key={i} onClick={() => setPage(i + 1)}
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${page === i + 1 ? 'btn-primary' : 'btn-secondary'}`}>
                        {i + 1}
                      </button>
                    ))}
                    <button disabled={page === pagination.totalPages} onClick={() => setPage(p => p + 1)}
                      className="btn-secondary py-2 px-3 disabled:opacity-40">
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
