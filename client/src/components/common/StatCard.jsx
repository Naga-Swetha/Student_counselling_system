import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, color, trend, trendValue }) {
  const colorMap = {
    blue: 'from-primary-500 to-primary-600',
    violet: 'from-violet-500 to-violet-600',
    green: 'from-green-500 to-green-600',
    amber: 'from-amber-500 to-amber-600',
    pink: 'from-pink-500 to-pink-600',
    cyan: 'from-cyan-500 to-cyan-600',
  };

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}
      className="glass-card p-5 cursor-default">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
          <p className="text-3xl font-display font-bold text-slate-800 dark:text-white mt-1">{value}</p>
          {trendValue && (
            <p className={`text-xs font-medium mt-2 flex items-center gap-1 ${trend === 'up' ? 'text-green-600' : 'text-red-500'}`}>
              {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {trendValue}
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorMap[color] || colorMap.blue} flex items-center justify-center flex-shrink-0 shadow-lg`}>
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </motion.div>
  );
}
