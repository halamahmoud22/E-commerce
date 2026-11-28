import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import Toast from '../../components/Toast';
import { translateApiError } from '../../utils/notify';
import {
    ShoppingBag,
    Eye,
    CheckCircle,
    Truck,
    XCircle,
    X,
    ChevronRight,
    ChevronLeft
} from 'lucide-react';

export default function OrdersPage() {
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalOrders, setTotalOrders] = useState(0);

    // Selected order for details modal
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionMsg, setActionMsg] = useState('');
    const [toast, setToast] = useState(null);

    function showToast(type, message) {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4500);
    }

    const STATUS_FILTERS = [
        { key: '', label: t('orders.status_all') },
        { key: 'pending', label: t('orders.status_pending') },
        { key: 'paid', label: t('orders.status_paid') },
        { key: 'shipped', label: t('orders.status_shipped') },
        { key: 'completed', label: t('orders.status_completed') },
        { key: 'cancelled', label: t('orders.status_cancelled') },
    ];

    const STATUS_CONFIG = {
        pending: { label: t('orders.status_pending'), color: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
        paid: { label: t('orders.status_paid'), color: 'bg-blue-500/10 text-blue-500 dark:text-[#7aa2f7] border-blue-500/20' },
        shipped: { label: t('orders.status_shipped'), color: 'bg-indigo-500/10 text-indigo-500 dark:text-[#bb9af7] border-indigo-500/20' },
        completed: { label: t('orders.status_completed'), color: 'bg-emerald-500/10 text-emerald-500 dark:text-[#73daca] border-emerald-500/20' },
        cancelled: { label: t('orders.status_cancelled'), color: 'bg-rose-500/10 text-rose-500 dark:text-[#f7768e] border-rose-500/20' },
    };

    async function fetchOrders() {
        try {
            setLoading(true);
            setError(null);
            const params = { page };
            if (statusFilter) params.status = statusFilter;

            const res = await api.get('/orders', params);
            setOrders(res.data || []);
            setTotalPages(res.last_page || 1);
            setTotalOrders(res.total || 0);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchOrders();
    }, [page, statusFilter]);

    async function openOrderDetails(orderId) {
        try {
            setActionMsg('');
            const detailed = await api.get(`/orders/${orderId}`);
            setSelectedOrder(detailed);
        } catch (err) {
            showToast('error', translateApiError(err));
        }
    }

    async function handleUpdateStatus(newStatus) {
        if (!selectedOrder) return;
        try {
            setActionLoading(true);
            setActionMsg('');
            await api.put(`/orders/${selectedOrder.id}`, { status: newStatus });
            setActionMsg(t('notifications.order_updated'));
            showToast('success', t('notifications.order_updated'));

            const updated = await api.get(`/orders/${selectedOrder.id}`);
            setSelectedOrder(updated);
            fetchOrders();
        } catch (err) {
            showToast('error', translateApiError(err));
        } finally {
            setActionLoading(false);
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
                        <ShoppingBag className="w-6 h-6 text-indigo-600 dark:text-[#7aa2f7]" />
                        <span>{t('admin.orders.title')}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-[#565f89] mt-1">
                        {t('admin.orders.subtitle')}
                    </p>
                </div>

                <span className="text-xs font-bold px-3.5 py-2 rounded-xl bg-white dark:bg-[#1f2335] border border-[#d5d6db] dark:border-[#292e42] text-slate-700 dark:text-[#c0caf5] shadow-2xs">
                    {t('admin.dashboard.total_orders')}: {totalOrders}
                </span>
            </div>

            {/* Error banner */}
            {error && (
                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-4 rounded-2xl text-xs font-bold">
                    ⚠️ {error}
                </div>
            )}

            {/* Status Filter Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                {STATUS_FILTERS.map((tab) => (
                    <button
                        key={tab.key}
                        type="button"
                        onClick={() => {
                            setStatusFilter(tab.key);
                            setPage(1);
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            statusFilter === tab.key
                                ? 'bg-indigo-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] shadow-md'
                                : 'bg-white dark:bg-[#1f2335] text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-100 dark:hover:bg-[#24283b] border border-[#d5d6db] dark:border-[#292e42]'
                        }`}>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Orders Table */}
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-16 text-center">
                        <div className="w-10 h-10 border-4 border-indigo-600 dark:border-[#7aa2f7] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400 dark:text-[#565f89] font-semibold">{t('common.loading')}</p>
                    </div>
                ) : orders.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-start border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 dark:bg-[#1a1b26]/80 border-b border-slate-200 dark:border-[#292e42] text-[11px] font-bold text-slate-500 dark:text-[#565f89] uppercase tracking-wider">
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.table_order_id')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.table_customer')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.table_total')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.order_items')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.table_status')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.orders.table_date')}</th>
                                    <th className="py-3.5 px-4 text-center">{t('admin.orders.table_actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#292e42] text-xs">
                                {orders.map((order) => {
                                    const statusInfo = STATUS_CONFIG[order.status] || {
                                        label: order.status,
                                        color: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
                                    };
                                    return (
                                        <tr key={order.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1a1b26]/50 transition">
                                            <td className="py-3.5 px-4 font-mono font-bold text-slate-700 dark:text-[#c0caf5]">
                                                #{order.id}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <p className="font-bold text-slate-900 dark:text-[#c0caf5]">
                                                    {order.user?.name || '---'}
                                                </p>
                                                <p className="text-[10px] text-slate-400 dark:text-[#565f89]">
                                                    {order.user?.email || '-'}
                                                </p>
                                            </td>

                                            <td className="py-3.5 px-4 font-bold text-emerald-600 dark:text-[#73daca] text-sm">
                                                ${parseFloat(order.total).toFixed(2)}
                                            </td>

                                            <td className="py-3.5 px-4 font-semibold text-slate-600 dark:text-[#9aa5ce]">
                                                {t('orders.items_count', { count: order.items?.length ?? 1 })}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <span
                                                    className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border ${statusInfo.color}`}>
                                                    {statusInfo.label}
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 text-slate-400 dark:text-[#565f89] text-[11px]">
                                                {new Date(order.created_at).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                <button
                                                    type="button"
                                                    onClick={() => openOrderDetails(order.id)}
                                                    className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-[#7aa2f7] font-bold text-xs flex items-center justify-center gap-1.5 mx-auto transition cursor-pointer">
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>{t('common.view')}</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 text-center">
                        <ShoppingBag className="w-12 h-12 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                        <h3 className="font-bold text-sm text-slate-700 dark:text-[#c0caf5]">{t('admin.orders.no_orders')}</h3>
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

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-white dark:bg-[#1f2335] w-full max-w-2xl rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150 text-slate-900 dark:text-[#c0caf5]">
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            className="absolute top-5 end-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-[#292e42]">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-[#7aa2f7] flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-[#c0caf5]">
                                    {t('admin.orders.modal_title', { id: selectedOrder.id })}
                                </h2>
                                <p className="text-xs text-slate-400 dark:text-[#565f89]">
                                    {new Date(selectedOrder.created_at).toLocaleString(isArabic ? 'ar-EG' : 'en-US')}
                                </p>
                            </div>
                        </div>

                        {actionMsg && (
                            <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-[#73daca] p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#73daca]" />
                                <span>{actionMsg}</span>
                            </div>
                        )}

                        {/* Customer & Status Summary */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 bg-slate-50 dark:bg-[#16161e] p-4 rounded-2xl border border-slate-100 dark:border-[#292e42] text-xs">
                            <div>
                                <span className="text-slate-400 dark:text-[#565f89] block font-semibold mb-1">
                                    {t('admin.orders.customer_info')}:
                                </span>
                                <p className="font-bold text-slate-900 dark:text-[#c0caf5]">{selectedOrder.user?.name || '---'}</p>
                                <p className="text-slate-500 dark:text-[#9aa5ce] text-[11px]">{selectedOrder.user?.email || '-'}</p>
                            </div>
                            <div>
                                <span className="text-slate-400 dark:text-[#565f89] block font-semibold mb-1">
                                    {t('admin.orders.table_status')}:
                                </span>
                                <span
                                    className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold border ${
                                        STATUS_CONFIG[selectedOrder.status]?.color || 'bg-slate-200'
                                    }`}>
                                    {STATUS_CONFIG[selectedOrder.status]?.label || selectedOrder.status}
                                </span>
                            </div>
                            <div>
                                <span className="text-slate-400 dark:text-[#565f89] block font-semibold mb-1">
                                    {t('admin.orders.table_total')}:
                                </span>
                                <p className="font-black text-emerald-600 dark:text-[#73daca] text-base">
                                    ${parseFloat(selectedOrder.total).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {/* Order Items Table */}
                        <div className="mb-6">
                            <h3 className="font-bold text-xs text-slate-700 dark:text-[#c0caf5] uppercase tracking-wider mb-3">
                                {t('admin.orders.order_items')}:
                            </h3>
                            <div className="border border-slate-200 dark:border-[#292e42] rounded-2xl overflow-hidden">
                                <table className="w-full text-start text-xs">
                                    <thead className="bg-slate-50 dark:bg-[#1a1b26] border-b border-slate-200 dark:border-[#292e42] font-bold text-slate-500 dark:text-[#565f89]">
                                        <tr>
                                            <th className="py-2.5 px-3 text-start">{t('admin.products.table_name')}</th>
                                            <th className="py-2.5 px-3 text-start">{t('admin.products.table_price')}</th>
                                            <th className="py-2.5 px-3 text-start">{t('product_modal.quantity')}</th>
                                            <th className="py-2.5 px-3 text-start">{t('orders.total')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-[#292e42]">
                                        {selectedOrder.items?.map((item) => (
                                            <tr key={item.id}>
                                                <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-[#c0caf5]">
                                                    {item.product?.name || `#${item.product_id}`}
                                                </td>
                                                <td className="py-2.5 px-3 text-slate-600 dark:text-[#9aa5ce]">
                                                    ${parseFloat(item.price).toFixed(2)}
                                                </td>
                                                <td className="py-2.5 px-3 font-bold text-slate-700 dark:text-[#c0caf5]">
                                                    {item.quantity}
                                                </td>
                                                <td className="py-2.5 px-3 font-bold text-emerald-600 dark:text-[#73daca]">
                                                    ${(item.quantity * item.price).toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Status Actions */}
                        <div className="pt-4 border-t border-slate-100 dark:border-[#292e42] flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs font-bold text-slate-600 dark:text-[#9aa5ce]">
                                {t('admin.orders.change_status_to')}
                            </span>

                            <div className="flex items-center gap-2">
                                {selectedOrder.status === 'paid' && (
                                    <button
                                        type="button"
                                        onClick={() => handleUpdateStatus('shipped')}
                                        disabled={actionLoading}
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50">
                                        <Truck className="w-3.5 h-3.5" />
                                        <span>{t('orders.status_shipped')} 🚚</span>
                                    </button>
                                )}

                                {selectedOrder.status !== 'cancelled' && selectedOrder.status !== 'completed' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (window.confirm(`${t('orders.cancel_order')} #${selectedOrder.id}?`)) {
                                                handleUpdateStatus('cancelled');
                                            }
                                        }}
                                        disabled={actionLoading}
                                        className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-[#f7768e] border border-rose-200 dark:border-rose-900/60 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50">
                                        <XCircle className="w-3.5 h-3.5" />
                                        <span>{t('orders.cancel_order')}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <Toast toast={toast} onClose={() => setToast(null)} />
        </div>
    );
}
