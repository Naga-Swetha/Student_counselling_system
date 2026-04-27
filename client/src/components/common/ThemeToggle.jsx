import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ collapsed }) {
  const { dark, toggleTheme } = useTheme();
  return (
    <button onClick={toggleTheme}
      className={`sidebar-item w-full ${collapsed ? 'justify-center px-3' : ''}`}>
      {dark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
      {!collapsed && <span className="text-sm">{dark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  );
}
