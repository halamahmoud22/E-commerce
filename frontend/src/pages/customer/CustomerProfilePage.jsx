import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useOutletContext, Link } from 'react-router-dom';
import api from '../../api/client';
import {
    User,
    Lock,
    KeyRound,
    CheckCircle,
    AlertCircle,
    Package,
    Heart,
    LogIn
} from 'lucide-react';
import { useCartWishlist } from '../../context/CartWishlistContext';

export default function CustomerProfilePage() {
    const { t } = useTranslation();
    const { user, token, updateUser } = useAuth();
    const { wishlistIds } = useCartWishlist();
    const { openAuthModal } = useOutletContext() || {};

    // Profile form state
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileError, setProfileError] = useState('');

    // Password form state
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');

    if (!token) {
        return (
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200 dark:border-[#292e42] p-12 text-center max-w-md mx-auto my-8 shadow-sm transition-colors">
                <div className="w-16 h-16 bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <User className="w-8 h-8" />
                </div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-[#c0caf5] mb-2">
                    {t('auth.login_prompt_title')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9aa5ce] mb-6">
                    {t('auth.login_prompt_orders')}
                </p>
                <button
                    type="button"
                    onClick={openAuthModal}
                    className="px-6 py-2.5 bg-blue-600 dark:bg-[#7aa2f7] hover:bg-blue-700 dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mx-auto cursor-pointer">
                    <LogIn className="w-4 h-4" />
                    <span>{t('auth.login_now')}</span>
                </button>
            </div>
        );
    }

    async function handleProfileSubmit(e) {
        e.preventDefault();
        setProfileError('');
        setProfileSuccess('');
        setProfileLoading(true);

        try {
            const res = await api.put('/user/profile', { name, email });
            updateUser(res.user);
            setProfileSuccess(res.message || t('profile.profile_updated'));
            setTimeout(() => setProfileSuccess(''), 4000);
        } catch (err) {
            setProfileError(err.message || 'حدث خطأ أثناء تحديث الملف الشخصي');
        } finally {
            setProfileLoading(false);
        }
    }

    async function handlePasswordSubmit(e) {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (password !== passwordConfirmation) {
            setPasswordError(t('profile.password_mismatch'));
            return;
        }

        setPasswordLoading(true);

        try {
            const res = await api.put('/user/password', {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            });

            setPasswordSuccess(res.message || t('profile.password_updated'));
            setCurrentPassword('');
            setPassword('');
            setPasswordConfirmation('');
            setTimeout(() => setPasswordSuccess(''), 4000);
        } catch (err) {
            setPasswordError(err.message || 'فشل تغيير كلمة المرور');
        } finally {
            setPasswordLoading(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900 dark:from-[#16161e] dark:via-[#1f2335] dark:to-[#24283b] rounded-3xl p-6 sm:p-7 text-white shadow-lg border border-slate-200/20 dark:border-[#292e42] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white/10 dark:bg-[#7aa2f7]/10 backdrop-blur-md border border-white/20 dark:border-[#7aa2f7]/30 flex items-center justify-center text-xl font-black text-white dark:text-[#7aa2f7]">
                        {user?.name ? user.name[0].toUpperCase() : 'U'}
                    </div>
                    <div>
                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                            {user?.name}
                        </h1>
                        <p className="text-xs text-blue-200 dark:text-[#9aa5ce] mt-0.5">{user?.email}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Link
                        to="/my-orders"
                        className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 backdrop-blur-md">
                        <Package className="w-3.5 h-3.5" />
                        <span>{t('nav.my_orders')}</span>
                    </Link>
                    <Link
                        to="/wishlist"
                        className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition flex items-center gap-1.5 backdrop-blur-md">
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span>{t('nav.wishlist')}</span>
                        {wishlistIds.size > 0 && (
                            <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 rounded-full">
                                {wishlistIds.size}
                            </span>
                        )}
                    </Link>
                </div>
            </div>

            {/* Forms Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                {/* Profile Details Form */}
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs p-5 sm:p-6 transition-colors">
                    <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                            <User className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5]">
                                {t('profile.basic_info')}
                            </h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                {t('profile.basic_info_desc')}
                            </p>
                        </div>
                    </div>

                    {profileSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-[#9ece6a] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#9ece6a]" />
                            <span>{profileSuccess}</span>
                        </div>
                    )}

                    {profileError && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-[#f7768e] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e]" />
                            <span>{profileError}</span>
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-1.5">
                                {t('profile.full_name')}
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-1.5">
                                {t('profile.email')}
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors ltr:text-left rtl:text-right"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={profileLoading}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-3">
                            {profileLoading ? (
                                <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <span>{t('profile.save_profile')}</span>
                            )}
                        </button>
                    </form>
                </div>

                {/* Password Form */}
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs p-5 sm:p-6 transition-colors">
                    <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                        <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-[#24283b] text-amber-600 dark:text-[#e0af68] flex items-center justify-center">
                            <KeyRound className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5]">
                                {t('profile.security')}
                            </h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                {t('profile.security_desc')}
                            </p>
                        </div>
                    </div>

                    {passwordSuccess && (
                        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-[#9ece6a] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#9ece6a]" />
                            <span>{passwordSuccess}</span>
                        </div>
                    )}

                    {passwordError && (
                        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-[#f7768e] p-3 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e]" />
                            <span>{passwordError}</span>
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-1">
                                {t('profile.current_password')}
                            </label>
                            <input
                                type="password"
                                required
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-1">
                                {t('profile.new_password')}
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-1">
                                {t('profile.confirm_password')}
                            </label>
                            <input
                                type="password"
                                required
                                minLength={6}
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={passwordLoading}
                            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-3">
                            {passwordLoading ? (
                                <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <span>{t('profile.update_password')}</span>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
