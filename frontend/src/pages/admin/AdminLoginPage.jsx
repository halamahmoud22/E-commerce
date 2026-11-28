import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import ThemeToggle from '../../components/ThemeToggle';
import LanguageSwitcher from '../../components/LanguageSwitcher';
import { ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft, Store } from 'lucide-react';

export default function AdminLoginPage() {
    const { token, isAdmin, login } = useAuth();
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');
    const navigate = useNavigate();

    const [email, setEmail] = useState('admin@example.com');
    const [password, setPassword] = useState('password123');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (token && isAdmin) {
        return <Navigate to="/admin" replace />;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await api.post('/login', { email, password });
            const user = data.user;
            login(data);

            const freshUser = await api.get('/user').catch(() => user);
            login({ token: data.token, user: freshUser });

            if (freshUser.role === 'admin' || freshUser.role === 'super_admin') {
                navigate('/admin');
            } else {
                setError(t('notifications.unauthorized'));
            }
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    const ArrowIcon = isArabic ? ArrowLeft : ArrowRight;

    return (
        <div className="min-h-screen bg-[#f0f1f4] dark:bg-[#16161e] flex flex-col items-center justify-center p-4 transition-colors">
            {/* Top controls */}
            <div className="fixed top-4 end-4 flex items-center gap-2">
                <LanguageSwitcher />
                <ThemeToggle />
            </div>

            <div className="w-full max-w-md">
                {/* Logo and title */}
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-blue-600 dark:bg-[#7aa2f7] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg text-white dark:text-[#16161e]">
                        <ShieldCheck className="w-9 h-9" />
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-[#c0caf5] tracking-tight">
                        {t('admin.login.title')}
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-[#565f89] mt-1.5">
                        {t('admin.login.subtitle')}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-[#1f2335] border border-[#d5d6db] dark:border-[#292e42] rounded-3xl p-6 sm:p-8 shadow-xl">
                    {error && (
                        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-3.5 rounded-xl text-xs font-semibold mb-6 flex items-center gap-2">
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('admin.login.email')}:
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 start-3.5 flex items-center text-slate-400 dark:text-[#565f89]">
                                    <Mail className="w-4 h-4" />
                                </span>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@example.com"
                                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5] text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('admin.login.password')}:
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 start-3.5 flex items-center text-slate-400 dark:text-[#565f89]">
                                    <Lock className="w-4 h-4" />
                                </span>
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5] text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-sm rounded-xl transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2">
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>{t('admin.login.sign_in')}</span>
                                    <ArrowIcon className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-slate-100 dark:border-[#292e42] flex items-center justify-between text-xs text-slate-500 dark:text-[#565f89]">
                        <Link to="/" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] flex items-center gap-1.5 transition">
                            <Store className="w-4 h-4" />
                            <span>{t('admin.login.back_to_store')}</span>
                        </Link>
                        <span className="text-[11px] font-mono">Sanctum Auth</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
