import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import {
    Package,
    Tags,
    ShoppingBag,
    Users,
    TrendingUp,
    Clock,
    ArrowUpRight,
    RefreshCw,
    PlusCircle,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

export default function DashboardPage() {
    const { user } = useAuth();
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    async function fetchStats() {
        try {
            setLoading(true);
            setError(null);
            const data = await api.get('/admin/stats');
            setStats(data);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchStats();
    }, []);

    const STATUS_MAP = {
        pending: { label: t('orders.status_pending'), color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
        paid: { label: t('orders.status_paid'), color: 'bg-blue-500/10 text-blue-500 dark:text-[#7aa2f7] border-blue-500/20' },
        shipped: { label: t('orders.status_shipped'), color: 'bg-indigo-500/10 text-indigo-500 dark:text-[#bb9af7] border-indigo-500/20' },
        completed: { label: t('orders.status_completed'), color: 'bg-emerald-500/10 text-emerald-500 dark:text-[#73daca] border-emerald-500/20' },
        cancelled: { label: t('orders.status_cancelled'), color: 'bg-rose-500/10 text-rose-500 dark:text-[#f7768e] border-rose-500/20' },
    };

    const ArrowIcon = isArabic ? ChevronLeft : ChevronRight;

    return (
        <div className="space-y-6">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 dark:from-[#1a1b26] dark:via-[#1f2335] dark:to-[#24283b] dark:border dark:border-[#292e42] rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-white/10 dark:bg-[#7aa2f7]/10 text-blue-100 dark:text-[#7aa2f7] text-xs font-semibold backdrop-blur-md mb-2">
                        {t('admin.dashboard.welcome_back')}
                    </span>
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                        {user?.name || t('admin.sidebar.admin')}
                    </h1>
                    <p className="text-xs sm:text-sm text-blue-100/80 dark:text-[#9aa5ce] mt-1 max-w-xl">
                        {t('admin.dashboard.welcome_sub')}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={fetchStats}
                    disabled={loading}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 dark:bg-[#7aa2f7]/20 dark:hover:bg-[#7aa2f7]/30 text-white text-xs font-bold transition backdrop-blur-md cursor-pointer disabled:opacity-50">
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span>{t('admin.dashboard.refresh')}</span>
                </button>
            </div>

            {/* Error banner */}
            {error && (
                <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-[#f7768e] p-4 rounded-2xl text-xs font-bold">
                    ⚠️ {error}
                </div>
            )}

            {/* Stats Grid */}
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] animate-pulse h-32" />
                    ))}
                </div>
            ) : stats ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {/* Products */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center mb-3">
                            <Package className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.total_products')}</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-[#c0caf5] mt-1">{stats.total_products}</p>
                    </div>

                    {/* Categories */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-[#bb9af7] flex items-center justify-center mb-3">
                            <Tags className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.total_categories')}</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-[#c0caf5] mt-1">{stats.total_categories}</p>
                    </div>

                    {/* Total Orders */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-[#7dcfff] flex items-center justify-center mb-3">
                            <ShoppingBag className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.total_orders')}</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-[#c0caf5] mt-1">{stats.total_orders}</p>
                    </div>

                    {/* Pending Orders */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-[#e0af68] flex items-center justify-center mb-3">
                            <Clock className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.pending_orders')}</p>
                        <p className="text-2xl font-black text-amber-600 dark:text-[#e0af68] mt-1">{stats.pending_orders}</p>
                    </div>

                    {/* Revenue */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-[#73daca] flex items-center justify-center mb-3">
                            <TrendingUp className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.revenue')}</p>
                        <p className="text-2xl font-black text-emerald-600 dark:text-[#73daca] mt-1">${stats.total_revenue}</p>
                    </div>

                    {/* Users */}
                    <div className="bg-white dark:bg-[#1f2335] rounded-2xl p-5 border border-[#d5d6db] dark:border-[#292e42] shadow-2xs hover:shadow-sm transition">
                        <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-[#2ac3de] flex items-center justify-center mb-3">
                            <Users className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-semibold text-slate-500 dark:text-[#565f89]">{t('admin.dashboard.total_users')}</p>
                        <p className="text-2xl font-black text-slate-900 dark:text-[#c0caf5] mt-1">{stats.total_users}</p>
                    </div>
                </div>
            ) : null}

            {/* Quick Actions & Recent Orders */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Orders (Takes 2 cols) */}
                <div className="lg:col-span-2 bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm p-6">
                    <div className="flex items-center justify-between mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                        <div className="flex items-center gap-2.5">
                            <ShoppingBag className="w-5 h-5 text-blue-600 dark:text-[#7aa2f7]" />
                            <h2 className="font-bold text-base text-slate-900 dark:text-[#c0caf5]">
                                {t('admin.dashboard.recent_orders')}
                            </h2>
                        </div>
                        <Link
                            to="/admin/orders"
                            className="text-xs font-bold text-blue-600 dark:text-[#7aa2f7] hover:underline flex items-center gap-1 transition">
                            <span>{t('admin.dashboard.view_all')}</span>
                            <ArrowIcon className="w-4 h-4" />
                        </Link>
                    </div>

                    {stats?.recent_orders && stats.recent_orders.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-start">
                                <thead>
                                    <tr className="text-xs text-slate-400 dark:text-[#565f89] font-bold border-b border-slate-100 dark:border-[#292e42] pb-2">
                                        <th className="pb-3 px-2 text-start">#</th>
                                        <th className="pb-3 px-2 text-start">{t('admin.dashboard.customer')}</th>
                                        <th className="pb-3 px-2 text-start">{t('admin.dashboard.amount')}</th>
                                        <th className="pb-3 px-2 text-start">{t('admin.dashboard.status')}</th>
                                        <th className="pb-3 px-2 text-start">{t('admin.dashboard.date')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-[#292e42] text-xs">
                                    {stats.recent_orders.map((order) => {
                                        const statusInfo = STATUS_MAP[order.status] || {
                                            label: order.status,
                                            color: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
                                        };
                                        return (
                                            <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1a1b26]/50 transition">
                                                <td className="py-3 px-2 font-mono font-bold text-slate-700 dark:text-[#c0caf5]">
                                                    #{order.id}
                                                </td>
                                                <td className="py-3 px-2">
                                                    <p className="font-bold text-slate-900 dark:text-[#c0caf5]">{order.customer_name}</p>
                                                    <p className="text-[10px] text-slate-400 dark:text-[#565f89]">{order.customer_email}</p>
                                                </td>
                                                <td className="py-3 px-2 font-bold text-emerald-600 dark:text-[#73daca]">
                                                    ${order.total}
                                                </td>
                                                <td className="py-3 px-2">
                                                    <span
                                                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-2 text-slate-400 dark:text-[#565f89] text-[11px]">
                                                    {new Date(order.created_at).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US')}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-10 text-slate-400 dark:text-[#565f89] text-xs">
                            {t('admin.dashboard.no_recent_orders')}
                        </div>
                    )}
                </div>

                {/* Quick Shortcuts */}
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                            <PlusCircle className="w-5 h-5 text-indigo-600 dark:text-[#7aa2f7]" />
                            <h2 className="font-bold text-base text-slate-900 dark:text-[#c0caf5]">
                                {t('admin.dashboard.quick_actions')}
                            </h2>
                        </div>

                        <div className="space-y-3">
                            <Link
                                to="/admin/products"
                                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-[#292e42] hover:border-blue-200 dark:hover:border-[#7aa2f7]/50 hover:bg-blue-50/50 dark:hover:bg-[#1a1b26] transition group">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                                        <Package className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-[#c0caf5] group-hover:text-blue-600 dark:group-hover:text-[#7aa2f7] transition">
                                            {t('admin.dashboard.add_product')}
                                        </p>
                                        <p className="text-[10px] text-slate-400 dark:text-[#565f89]">{t('admin.products.subtitle')}</p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-[#565f89] group-hover:text-blue-600 dark:group-hover:text-[#7aa2f7] transition" />
                            </Link>

                            <Link
                                to="/admin/categories"
                                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-[#292e42] hover:border-purple-200 dark:hover:border-[#bb9af7]/50 hover:bg-purple-50/50 dark:hover:bg-[#1a1b26] transition group">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-[#bb9af7] flex items-center justify-center">
                                        <Tags className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-[#c0caf5] group-hover:text-purple-600 dark:group-hover:text-[#bb9af7] transition">
                                            {t('admin.dashboard.add_category')}
                                        </p>
                                        <p className="text-[10px] text-slate-400 dark:text-[#565f89]">{t('admin.categories.subtitle')}</p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-[#565f89] group-hover:text-purple-600 dark:group-hover:text-[#bb9af7] transition" />
                            </Link>

                            <Link
                                to="/admin/users"
                                className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-[#292e42] hover:border-cyan-200 dark:hover:border-[#2ac3de]/50 hover:bg-cyan-50/50 dark:hover:bg-[#1a1b26] transition group">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-cyan-100 dark:bg-cyan-950/60 text-cyan-600 dark:text-[#2ac3de] flex items-center justify-center">
                                        <Users className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-slate-800 dark:text-[#c0caf5] group-hover:text-cyan-600 dark:group-hover:text-[#2ac3de] transition">
                                            {t('admin.dashboard.manage_users')}
                                        </p>
                                        <p className="text-[10px] text-slate-400 dark:text-[#565f89]">{t('admin.users.subtitle')}</p>
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-slate-400 dark:text-[#565f89] group-hover:text-cyan-600 dark:group-hover:text-[#2ac3de] transition" />
                            </Link>
                        </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 dark:border-[#292e42]">
                        <Link
                            to="/admin/settings"
                            className="block text-center py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#1a1b26] dark:hover:bg-[#24283b] text-slate-700 dark:text-[#c0caf5] text-xs font-bold transition">
                            ⚙️ {t('admin.settings.title')}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
