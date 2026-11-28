import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ className = '' }) {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-label="تبديل الوضع الليلي / النهاري"
            title={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                isDark
                    ? 'bg-slate-800 text-amber-400 hover:bg-slate-700 border border-slate-700 shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/80 shadow-xs'
            } ${className}`}>
            {isDark ? (
                <Sun className="w-4 h-4 transition-transform duration-300 rotate-0 hover:rotate-90" />
            ) : (
                <Moon className="w-4 h-4 transition-transform duration-300 rotate-0 hover:-rotate-12" />
            )}
        </button>
    );
}
