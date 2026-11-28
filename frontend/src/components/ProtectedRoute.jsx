import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { ShieldAlert, LogIn, Home } from 'lucide-react';

export default function ProtectedRoute({ children }) {
    const { token, isLoading, isAdmin } = useAuth();
    const { t } = useTranslation();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f0f1f4] dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-blue-600 dark:border-[#7aa2f7] border-t-transparent rounded-full animate-spin" />
                    <p className="text-slate-500 dark:text-[#9aa5ce] text-sm font-medium">{t('common.loading')}</p>
                </div>
            </div>
        );
    }

    if (!token) {
        return <Navigate to="/admin/login" replace />;
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#f0f1f4] dark:bg-[#16161e] p-4 transition-colors">
                <div className="bg-white dark:bg-[#1f2335] max-w-md w-full rounded-3xl shadow-xl border border-[#d5d6db] dark:border-[#292e42] p-8 text-center text-slate-800 dark:text-[#c0caf5]">
                    <div className="w-16 h-16 bg-rose-100 dark:bg-rose-950/40 text-rose-600 dark:text-[#f7768e] rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <ShieldAlert className="w-8 h-8" />
                    </div>
                    <h2 className="text-xl font-bold mb-2">{t('notifications.unauthorized')}</h2>
                    <p className="text-sm text-slate-500 dark:text-[#9aa5ce] mb-6">
                        {t('admin.login.subtitle')}
                    </p>
                    <div className="flex items-center justify-center gap-3">
                        <Link
                            to="/"
                            className="px-4 py-2 bg-slate-100 dark:bg-[#1a1b26] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-700 dark:text-[#c0caf5] border border-slate-200 dark:border-[#292e42] text-xs font-bold rounded-xl flex items-center gap-1.5 transition">
                            <Home className="w-4 h-4" />
                            <span>{t('admin.login.back_to_store')}</span>
                        </Link>
                        <Link
                            to="/admin/login"
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold rounded-xl flex items-center gap-1.5 transition">
                            <LogIn className="w-4 h-4" />
                            <span>{t('admin.login.sign_in')}</span>
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return children;
}
