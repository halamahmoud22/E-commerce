import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Toast from '../../components/Toast';
import { translateApiError } from '../../utils/notify';
import {
    Users,
    UserPlus,
    Search,
    Trash2,
    ShieldCheck,
    UserCheck,
    CheckCircle,
    AlertCircle,
    X,
    ChevronRight,
    ChevronLeft
} from 'lucide-react';

export default function UsersPage() {
    const { user: currentUser, isSuperAdmin } = useAuth();
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);

    function showToast(type, message) {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4500);
    }

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Modal state for adding an admin
    const [isAddAdminOpen, setIsAddAdminOpen] = useState(false);
    const [adminForm, setAdminForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');

    const ROLE_FILTERS = [
        { key: '', label: t('admin.users.all_roles') },
        { key: 'admin', label: t('admin.users.role_admin') },
        { key: 'customer', label: t('admin.users.role_customer') },
    ];

    async function fetchUsers() {
        try {
            setLoading(true);
            setError(null);
            const params = { page, per_page: 10 };
            if (search) params.search = search;
            if (roleFilter) params.role = roleFilter;

            const res = await api.get('/users', params);
            setUsers(res.data || []);
            setTotalPages(res.last_page || 1);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    const filteredUsers = users.filter((u) => {
        const name = (u.name || '').toLowerCase();
        const email = (u.email || '').toLowerCase();
        const q = search.toLowerCase();
        const matchesSearch = !q || name.includes(q) || email.includes(q);
        const matchesRole = !roleFilter || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchUsers();
        }, 300);

        return () => clearTimeout(timer);
    }, [search, page, roleFilter]);

    async function handleAddAdminSubmit(e) {
        e.preventDefault();
        setModalError('');
        setSubmitting(true);

        try {
            await api.post('/admins', adminForm);
            showToast('success', t('notifications.user_saved'));
            setIsAddAdminOpen(false);
            setAdminForm({
                name: '',
                email: '',
                password: '',
                password_confirmation: '',
            });
            fetchUsers();
        } catch (err) {
            setModalError(translateApiError(err));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDeleteUser(userToDelete) {
        if (userToDelete.id === currentUser?.id) {
            showToast('error', t('notifications.cannot_delete_self'));
            return;
        }

        if (userToDelete.role === 'super_admin') {
            showToast('error', t('notifications.cannot_delete_super_admin'));
            return;
        }

        if (!window.confirm(`${t('admin.users.delete_confirm')} (${userToDelete.name})`)) {
            return;
        }

        try {
            await api.delete(`/users/${userToDelete.id}`);
            showToast('success', t('notifications.user_deleted'));
            fetchUsers();
        } catch (err) {
            showToast('error', translateApiError(err));
        }
    }

    const PrevArrow = isArabic ? ChevronRight : ChevronLeft;
    const NextArrow = isArabic ? ChevronLeft : ChevronRight;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#c0caf5] tracking-tight flex items-center gap-2.5">
                        <Users className="w-6 h-6 text-cyan-600 dark:text-[#2ac3de]" />
                        <span>{t('admin.users.title')}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-[#565f89] mt-1">
                        {t('admin.users.subtitle')}
                    </p>
                </div>

                {isSuperAdmin && (
                    <button
                        type="button"
                        onClick={() => {
                            setModalError('');
                            setIsAddAdminOpen(true);
                        }}
                        className="flex items-center gap-2 px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 dark:bg-[#2ac3de] dark:hover:bg-[#5ce1e6] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition cursor-pointer">
                        <UserPlus className="w-4 h-4" />
                        <span>{t('admin.users.add_admin')}</span>
                    </button>
                )}
            </div>

            <Toast toast={toast} onClose={() => setToast(null)} />

            {/* Error banner */}
            {error && (
                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e]" />
                    <span>{error}</span>
                </div>
            )}

            {/* Filter bar */}
            <div className="bg-white dark:bg-[#1f2335] p-4 rounded-2xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:max-w-md">
                    <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder={t('admin.users.search_placeholder')}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 dark:bg-[#1a1b26] text-slate-900 dark:text-[#c0caf5]"
                    />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto scrollbar-none">
                    {ROLE_FILTERS.map((rf) => (
                        <button
                            key={rf.key}
                            type="button"
                            onClick={() => {
                                setRoleFilter(rf.key);
                                setPage(1);
                            }}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                                roleFilter === rf.key
                                    ? 'bg-cyan-600 dark:bg-[#2ac3de] text-white dark:text-[#16161e] shadow-sm'
                                    : 'bg-slate-100 dark:bg-[#1a1b26] text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-200 dark:hover:bg-[#24283b]'
                            }`}>
                            {rf.label}
                        </button>
                    ))}
                    <span className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#1a1b26] text-slate-500 dark:text-[#9aa5ce] border border-slate-200 dark:border-[#292e42] whitespace-nowrap">
                        {t('store.showing_count')} {filteredUsers.length}
                    </span>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-16 text-center">
                        <div className="w-10 h-10 border-4 border-cyan-600 dark:border-[#2ac3de] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400 dark:text-[#565f89] font-semibold">{t('common.loading')}</p>
                    </div>
                ) : filteredUsers.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-start border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 dark:bg-[#1a1b26]/80 border-b border-slate-200 dark:border-[#292e42] text-[11px] font-bold text-slate-500 dark:text-[#565f89] uppercase tracking-wider">
                                    <th className="py-3.5 px-4 text-start">{t('admin.users.table_name')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.users.table_email')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.users.table_role')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.users.table_joined')}</th>
                                    <th className="py-3.5 px-4 text-center">{t('admin.users.table_actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#292e42] text-xs">
                                {filteredUsers.map((u) => {
                                    const isSelf = u.id === currentUser?.id;
                                    const isSuper = u.role === 'super_admin';
                                    const isAdminRole = u.role === 'admin';

                                    return (
                                        <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1a1b26]/50 transition">
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-[#1a1b26] text-slate-600 dark:text-[#7aa2f7] border border-slate-200 dark:border-[#292e42] flex items-center justify-center font-bold text-xs">
                                                        {u.name ? u.name[0].toUpperCase() : 'U'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-900 dark:text-[#c0caf5]">
                                                            {u.name}
                                                            {isSelf && (
                                                                <span className="ms-1.5 text-[10px] px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-[#7aa2f7] font-bold">
                                                                    ✓
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400 dark:text-[#565f89] font-mono">#{u.id}</p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4 text-slate-600 dark:text-[#9aa5ce] font-mono text-[11px]">
                                                {u.email}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                {isSuper ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-[#e0af68] border border-amber-500/20">
                                                        <ShieldCheck className="w-3.5 h-3.5" />
                                                        <span>{t('admin.users.role_super_admin')}</span>
                                                    </span>
                                                ) : isAdminRole ? (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-600 dark:text-[#7aa2f7] border border-blue-500/20">
                                                        <UserCheck className="w-3.5 h-3.5" />
                                                        <span>{t('admin.users.role_admin')}</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-[#1a1b26] text-slate-600 dark:text-[#9aa5ce] border border-slate-200 dark:border-[#292e42]">
                                                        <span>{t('admin.users.role_customer')}</span>
                                                    </span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4 text-slate-400 dark:text-[#565f89] text-[11px]">
                                                {u.created_at
                                                    ? new Date(u.created_at).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US')
                                                    : '-'}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                {!isSelf && !isSuper && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteUser(u)}
                                                        title={t('common.delete')}
                                                        className="p-2 text-rose-500 dark:text-[#f7768e] hover:bg-rose-50 dark:hover:bg-[#1a1b26] rounded-xl transition cursor-pointer">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 text-center">
                        <Users className="w-12 h-12 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                        <h3 className="font-bold text-sm text-slate-700 dark:text-[#c0caf5]">{t('common.error')}</h3>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-4 bg-slate-50 dark:bg-[#1a1b26] border-t border-slate-200 dark:border-[#292e42] flex items-center justify-between">
                        <span className="text-xs text-slate-500 dark:text-[#565f89]">
                            {page} / {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                                disabled={page === 1}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-white dark:bg-[#1f2335] text-xs font-bold text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] disabled:opacity-40 transition flex items-center gap-1 cursor-pointer">
                                <PrevArrow className="w-3.5 h-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                                disabled={page === totalPages}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-white dark:bg-[#1f2335] text-xs font-bold text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] disabled:opacity-40 transition flex items-center gap-1 cursor-pointer">
                                <NextArrow className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for adding Admin */}
            {isAddAdminOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-white dark:bg-[#1f2335] w-full max-w-md rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xl p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-150 text-slate-900 dark:text-[#c0caf5]">
                        <button
                            type="button"
                            onClick={() => setIsAddAdminOpen(false)}
                            className="absolute top-5 end-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                            <div className="w-9 h-9 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-[#2ac3de] flex items-center justify-center">
                                <UserPlus className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-[#c0caf5]">
                                    {t('admin.users.modal_add_title')}
                                </h2>
                                <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                    {t('admin.users.subtitle')}
                                </p>
                            </div>
                        </div>

                        {modalError && (
                            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-3 rounded-xl text-xs font-bold mb-4">
                                ⚠️ {modalError}
                            </div>
                        )}

                        <form onSubmit={handleAddAdminSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('auth.name_label')}:
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={adminForm.name}
                                    onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('auth.email_label')}:
                                </label>
                                <input
                                    type="email"
                                    required
                                    value={adminForm.email}
                                    onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('auth.password_label')}:
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength="8"
                                    value={adminForm.password}
                                    onChange={(e) => setAdminForm({ ...adminForm, password: e.target.value })}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('auth.confirm_password_label')}:
                                </label>
                                <input
                                    type="password"
                                    required
                                    minLength="8"
                                    value={adminForm.password_confirmation}
                                    onChange={(e) =>
                                        setAdminForm({ ...adminForm, password_confirmation: e.target.value })
                                    }
                                    placeholder="••••••••"
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsAddAdminOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs font-bold text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-50 dark:hover:bg-[#16161e] transition cursor-pointer">
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 dark:bg-[#2ac3de] dark:hover:bg-[#5ce1e6] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2 cursor-pointer">
                                    {submitting ? (
                                        <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <span>{t('common.confirm')}</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
