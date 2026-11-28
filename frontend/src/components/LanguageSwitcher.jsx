import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

export default function LanguageSwitcher({ className = '' }) {
    const { i18n } = useTranslation();
    const currentLang = i18n.language || 'ar';
    const isArabic = currentLang.startsWith('ar');

    function toggleLanguage() {
        const nextLang = isArabic ? 'en' : 'ar';
        i18n.changeLanguage(nextLang);
    }

    return (
        <button
            type="button"
            onClick={toggleLanguage}
            title={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
            className={`h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-xs font-bold transition-all duration-150 cursor-pointer ${
                isArabic
                    ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-[#1a1b26] dark:hover:bg-[#24283b] dark:text-[#c0caf5] border border-slate-200 dark:border-[#292e42]'
                    : 'bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:hover:bg-blue-900/60 dark:text-[#7aa2f7] border border-blue-200 dark:border-blue-800/60'
            } ${className}`}>
            <Languages className="w-3.5 h-3.5 opacity-70" />
            <span className="text-[11px] font-bold">{isArabic ? 'English' : 'عربي'}</span>
        </button>
    );
}
