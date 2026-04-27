import { motion } from 'framer-motion';

export default function LoadingSpinner({ fullPage = false, size = 'md' }) {
  const sizes = { sm: 'w-5 h-5', md: 'w-9 h-9', lg: 'w-14 h-14' };

  const spinner = (
    <div className={`${sizes[size]} rounded-full border-3 border-primary-200 border-t-primary-600 animate-spin`}
      style={{ borderWidth: 3 }} />
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-slate-50 dark:bg-dark-900 z-50">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center gap-4">
          {spinner}
          <p className="text-slate-500 dark:text-slate-400 text-sm">Loading...</p>
        </motion.div>
      </div>
    );
  }
  return <div className="flex justify-center py-8">{spinner}</div>;
}
