import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
    Settings,
    User,
    KeyRound,
    CheckCircle,
    AlertCircle,
    ShieldCheck
} from 'lucide-react';

export default function SettingsPage() {
    const { user, updateUser } = useAuth();
    const { t } = useTranslation();

    // Profile state
    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileSuccess, setProfileSuccess] = useState('');
    const [profileError, setProfileError] = useState('');

    // Password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [passwordError, setPasswordError] = useState('');

    async function handleProfileSubmit(e) {
        e.preventDefault();
        setProfileError('');
        setProfileSuccess('');
        setProfileLoading(true);

        try {
            const res = await api.put('/user/profile', { name, email });
            updateUser(res.user);
            setProfileSuccess(t('profile.profile_updated'));
            setTimeout(() => setProfileSuccess(''), 4000);
        } catch (err) {
            setProfileError(err.message || t('common.error'));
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
            await api.put('/user/password', {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            });

            setPasswordSuccess(t('profile.password_updated'));
            setCurrentPassword('');
            setPassword('');
            setPasswordConfirmation('');
            setTimeout(() => setPasswordSuccess(''), 4000);
        } catch (err) {
            setPasswordError(err.message || t('common.error'));
        } finally {
            setPasswordLoading(false);
        }
    }

    return (
        <div className="space-y-6 max-w-4xl">
            {/* Header */}
            <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#c0caf5] tracking-tight flex items-center gap-2.5">
                    <Settings className="w-6 h-6 text-slate-700 dark:text-[#7aa2f7]" />
                    <span>{t('admin.settings.title')}</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-[#565f89] mt-1">
                    {t('admin.settings.subtitle')}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Profile Form */}
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm p-6 sm:p-7">
                    <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                        <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                            <User className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-900 dark:text-[#c0caf5]">{t('profile.basic_info')}</h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">{t('profile.basic_info_desc')}</p>
                        </div>
                    </div>

                    {profileSuccess && (
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-[#73daca] p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#73daca] shrink-0" />
                            <span>{profileSuccess}</span>
                        </div>
                    )}

                    {profileError && (
                        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e] shrink-0" />
                            <span>{profileError}</span>
                        </div>
                    )}

                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('profile.full_name')}:
                            </label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('profile.email')}:
                            </label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                            />
                        </div>

                        <div className="pt-1">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#1a1b26] border border-slate-200 dark:border-[#292e42] text-slate-700 dark:text-[#9aa5ce] text-[11px] font-bold">
                                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-[#7aa2f7]" />
                                <span>{user?.role || 'admin'}</span>
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={profileLoading}
                            className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2">
                            {profileLoading ? (
                                <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <span>{t('admin.settings.save_btn')}</span>
                            )}
                        </button>
                    </form>
                </div>

                {/* Change Password Form */}
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm p-6 sm:p-7">
                    <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                        <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-[#e0af68] flex items-center justify-center">
                            <KeyRound className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-900 dark:text-[#c0caf5]">{t('profile.security')}</h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">{t('profile.security_desc')}</p>
                        </div>
                    </div>

                    {passwordSuccess && (
                        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-[#73daca] p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#73daca] shrink-0" />
                            <span>{passwordSuccess}</span>
                        </div>
                    )}

                    {passwordError && (
                        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e] shrink-0" />
                            <span>{passwordError}</span>
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('profile.current_password')}:
                            </label>
                            <input
                                type="password"
                                required
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('profile.new_password')}:
                            </label>
                            <input
                                type="password"
                                required
                                minLength="8"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                {t('profile.confirm_password')}:
                            </label>
                            <input
                                type="password"
                                required
                                minLength="8"
                                value={passwordConfirmation}
                                onChange={(e) => setPasswordConfirmation(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={passwordLoading}
                            className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 dark:bg-[#e0af68] dark:hover:bg-[#ebd0a0] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2">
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
