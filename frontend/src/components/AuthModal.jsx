import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LogIn, UserPlus, X, Mail, Lock, User, AlertCircle } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, initialMode = 'login' }) {
    const { t } = useTranslation();
    const { login } = useAuth();
    const [mode, setMode] = useState(initialMode);

    // Form inputs
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    if (!isOpen) return null;

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (mode === 'login') {
                const res = await api.post('/login', { email, password });
                login(res);
                onClose();
            } else {
                if (password !== passwordConfirmation) {
                    setError(t('auth.password_mismatch'));
                    setLoading(false);
                    return;
                }
                const res = await api.post('/register', {
                    name,
                    email,
                    password,
                    password_confirmation: passwordConfirmation,
                });
                login(res);
                onClose();
            }
        } catch (err) {
            setError(err.message || 'حدث خطأ أثناء المحاولة، يرجى إعادة المحاولة.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="fixed inset-0" onClick={onClose} />

            <div className="bg-white dark:bg-[#1f2335] w-full max-w-md rounded-3xl border border-slate-200 dark:border-[#292e42] shadow-2xl p-6 sm:p-7 relative z-10 animate-in fade-in zoom-in-95 duration-150 transition-colors">
                {/* Close Button */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-5 end-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#24283b] hover:bg-slate-200 dark:hover:bg-[#2f354f] text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-[#c0caf5] flex items-center justify-center font-bold text-sm transition-colors cursor-pointer">
                    <X className="w-4 h-4" />
                </button>

                {/* Tabs */}
                <div className="flex items-center gap-2 mb-6 border-b border-slate-100 dark:border-[#292e42] pb-3">
                    <button
                        type="button"
                        onClick={() => {
                            setMode('login');
                            setError('');
                        }}
                        className={`flex items-center gap-2 pb-1 px-1 font-bold text-sm transition-colors relative cursor-pointer ${
                            mode === 'login'
                                ? 'text-blue-600 dark:text-[#7aa2f7]'
                                : 'text-slate-400 dark:text-[#565f89] hover:text-slate-600 dark:hover:text-[#9aa5ce]'
                        }`}>
                        <LogIn className="w-4 h-4" />
                        <span>{t('auth.login_tab')}</span>
                        {mode === 'login' && (
                            <div className="absolute -bottom-3 inset-x-0 h-0.5 bg-blue-600 dark:bg-[#7aa2f7]" />
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setMode('register');
                            setError('');
                        }}
                        className={`flex items-center gap-2 pb-1 px-1 font-bold text-sm transition-colors relative cursor-pointer ${
                            mode === 'register'
                                ? 'text-blue-600 dark:text-[#7aa2f7]'
                                : 'text-slate-400 dark:text-[#565f89] hover:text-slate-600 dark:hover:text-[#9aa5ce]'
                        }`}>
                        <UserPlus className="w-4 h-4" />
                        <span>{t('auth.register_tab')}</span>
                        {mode === 'register' && (
                            <div className="absolute -bottom-3 inset-x-0 h-0.5 bg-blue-600 dark:bg-[#7aa2f7]" />
                        )}
                    </button>
                </div>

                {/* Error Banner */}
                {error && (
                    <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-[#f7768e]/10 border border-rose-200 dark:border-[#f7768e]/30 text-rose-700 dark:text-[#f7768e] text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'register' && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#9aa5ce] mb-1.5">
                                {t('auth.name_label')}
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                                    <User className="w-4 h-4" />
                                </span>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="John Doe"
                                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                                />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#9aa5ce] mb-1.5">
                            {t('auth.email_label')}
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                                <Mail className="w-4 h-4" />
                            </span>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors ltr:text-left rtl:text-right"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-[#9aa5ce] mb-1.5">
                            {t('auth.password_label')}
                        </label>
                        <div className="relative">
                            <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                                <Lock className="w-4 h-4" />
                            </span>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                            />
                        </div>
                    </div>

                    {mode === 'register' && (
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#9aa5ce] mb-1.5">
                                {t('auth.confirm_password_label')}
                            </label>
                            <div className="relative">
                                <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                                    <Lock className="w-4 h-4" />
                                </span>
                                <input
                                    type="password"
                                    required
                                    value={passwordConfirmation}
                                    onChange={(e) => setPasswordConfirmation(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2">
                        {loading ? (
                            <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <span>{mode === 'login' ? t('auth.login_btn') : t('auth.register_btn')}</span>
                        )}
                    </button>
                </form>

                {/* Switch mode */}
                <div className="mt-5 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setMode(mode === 'login' ? 'register' : 'login');
                            setError('');
                        }}
                        className="text-xs text-blue-600 dark:text-[#7aa2f7] hover:underline font-semibold cursor-pointer">
                        {mode === 'login' ? t('auth.no_account') : t('auth.have_account')}
                    </button>
                </div>
            </div>
        </div>
    );
}
