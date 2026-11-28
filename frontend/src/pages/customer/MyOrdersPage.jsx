import { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/client';
import PaymentModal from '../../components/PaymentModal';
import { localizeProduct } from '../../utils/catalogI18n';
import {
    Package,
    Clock,
    CheckCircle2,
    Truck,
    XCircle,
    ChevronDown,
    ChevronUp,
    RefreshCw,
    AlertCircle,
    ArrowRight,
    ShoppingBag,
    CreditCard
} from 'lucide-react';

const STATUS_CONFIG = {
    pending: {
        bg: 'bg-amber-500/10 text-amber-600 dark:text-[#e0af68] border-amber-500/20',
        icon: Clock,
    },
    paid: {
        bg: 'bg-blue-500/10 text-blue-600 dark:text-[#7aa2f7] border-blue-500/20',
        icon: CheckCircle2,
    },
    shipped: {
        bg: 'bg-purple-500/10 text-purple-600 dark:text-[#bb9af7] border-purple-500/20',
        icon: Truck,
    },
    completed: {
        bg: 'bg-emerald-500/10 text-emerald-600 dark:text-[#9ece6a] border-emerald-500/20',
        icon: CheckCircle2,
    },
    cancelled: {
        bg: 'bg-rose-500/10 text-rose-600 dark:text-[#f7768e] border-rose-500/20',
        icon: XCircle,
    },
};

export default function MyOrdersPage() {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const { openAuthModal } = useOutletContext() || {};

    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [actionMessage, setActionMessage] = useState(null);

    // Payment modal state
    const [selectedOrderForPayment, setSelectedOrderForPayment] = useState(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    useEffect(() => {
        if (token) {
            fetchOrders();
        } else {
            setIsLoading(false);
        }
    }, [token]);

    async function fetchOrders() {
        try {
            setIsLoading(true);
            setError(null);
            const res = await api.get('/orders');
            const data = Array.isArray(res) ? res : res.data || [];
            setOrders(data);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCancelOrder(orderId) {
        if (!window.confirm(`${t('orders.cancel_order')} #${orderId}?`)) return;

        try {
            setActionLoading(orderId);
            setActionMessage(null);
            await api.put(`/orders/${orderId}`, { status: 'cancelled' });
            setActionMessage({ type: 'success', text: t('notifications.order_updated') });
            await fetchOrders();
        } catch (err) {
            setActionMessage({
                type: 'error',
                text: err.message || t('common.error')
            });
        } finally {
            setActionLoading(null);
        }
    }

    async function handleConfirmReceipt(orderId) {
        if (!window.confirm(`${t('orders.confirm_receipt')} #${orderId}?`)) return;

        try {
            setActionLoading(orderId);
            setActionMessage(null);
            await api.put(`/orders/${orderId}`, { status: 'completed' });
            setActionMessage({ type: 'success', text: t('notifications.order_updated') });
            await fetchOrders();
        } catch (err) {
            setActionMessage({
                type: 'error',
                text: err.message || t('common.error')
            });
        } finally {
            setActionLoading(null);
        }
    }

    function handleOpenPayment(order) {
        setSelectedOrderForPayment(order);
        setIsPaymentOpen(true);
    }

    function handlePaymentSuccess() {
        fetchOrders();
    }

    const filteredOrders = orders.filter((order) => {
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        const matchesSearch =
            searchQuery === '' ||
            String(order.id).includes(searchQuery) ||
            order.items?.some((item) =>
                item.product?.name?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        return matchesStatus && matchesSearch;
    });

    if (!token) {
        return (
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200 dark:border-[#292e42] p-12 text-center max-w-md mx-auto my-12 shadow-sm transition-colors">
                <div className="w-16 h-16 bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8" />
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
                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 mx-auto cursor-pointer">
                    <span>{t('auth.login_now')}</span>
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white dark:bg-[#1f2335] rounded-2xl border border-slate-200/90 dark:border-[#292e42] p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-colors">
                <div>
                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-[#c0caf5] flex items-center gap-2">
                        <Package className="w-5 h-5 text-blue-600 dark:text-[#7aa2f7]" />
                        <span>{t('orders.title')}</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-[#9aa5ce] mt-0.5">
                        {t('orders.subtitle')}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={fetchOrders}
                        disabled={isLoading}
                        className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-slate-50 dark:bg-[#16161e] hover:bg-slate-100 dark:hover:bg-[#24283b] text-slate-600 dark:text-[#9aa5ce] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                        <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                        <span>{t('orders.refresh')}</span>
                    </button>
                    <Link
                        to="/"
                        className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold transition flex items-center gap-1.5 shadow-xs">
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{t('orders.continue_shopping')}</span>
                    </Link>
                </div>
            </div>

            {/* Notification message */}
            {actionMessage && (
                <div
                    className={`p-3.5 rounded-xl text-xs font-bold flex items-center gap-2.5 border ${
                        actionMessage.type === 'success'
                            ? 'bg-emerald-500/10 text-emerald-800 dark:text-[#9ece6a] border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-800 dark:text-[#f7768e] border-rose-500/20'
                    }`}>
                    {actionMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#9ece6a] shrink-0" />
                    ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e] shrink-0" />
                    )}
                    <span>{actionMessage.text}</span>
                </div>
            )}

            {/* Search & Filter Toolbar */}
            <div className="bg-white dark:bg-[#1f2335] p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3 transition-colors">
                <div className="relative w-full md:max-w-xs">
                    <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">🔍</span>
                    <input
                        type="text"
                        placeholder={t('orders.search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                    />
                </div>

                {/* Status Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none">
                    {[
                        { id: 'all', label: t('orders.status_all') },
                        { id: 'pending', label: t('orders.status_pending') },
                        { id: 'paid', label: t('orders.status_paid') },
                        { id: 'shipped', label: t('orders.status_shipped') },
                        { id: 'completed', label: t('orders.status_completed') },
                        { id: 'cancelled', label: t('orders.status_cancelled') },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setStatusFilter(tab.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                                statusFilter === tab.id
                                    ? 'bg-blue-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] shadow-xs'
                                    : 'bg-slate-50 dark:bg-[#16161e] text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-100 dark:hover:bg-[#24283b] border border-slate-200/60 dark:border-[#292e42]'
                            }`}>
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders List */}
            {isLoading ? (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <div className="w-8 h-8 border-4 border-blue-600 dark:border-[#7aa2f7] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">
                        {t('common.loading')}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89]">{t('store.please_wait')}</p>
                </div>
            ) : error ? (
                <div className="bg-rose-50 dark:bg-[#f7768e]/10 border border-rose-200 dark:border-[#f7768e]/30 rounded-3xl p-8 text-center text-rose-700 dark:text-[#f7768e]">
                    <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                    <h3 className="font-bold text-sm mb-1">{t('common.error')}</h3>
                    <p className="text-xs opacity-90">{error}</p>
                </div>
            ) : filteredOrders.length > 0 ? (
                <div className="space-y-3.5">
                    {filteredOrders.map((order) => {
                        const statusInfo = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                        const StatusIcon = statusInfo.icon;
                        const isExpanded = expandedOrderId === order.id;
                        const itemCount = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
                        const locale = i18n.language === 'en' ? 'en-US' : 'ar-EG';
                        const dateFormatted = order.created_at
                            ? new Date(order.created_at).toLocaleDateString(locale, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                              })
                            : '-';

                        const statusLabel = t(`orders.status_${order.status}`) || order.status;

                        return (
                            <div
                                key={order.id}
                                className="bg-white dark:bg-[#1f2335] rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs overflow-hidden transition-all hover:border-slate-300 dark:hover:border-[#3b4261]">
                                {/* Order Summary Card Header */}
                                <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#16161e] border border-slate-200 dark:border-[#292e42] flex items-center justify-center text-slate-700 dark:text-[#c0caf5] font-black text-xs shrink-0">
                                            #{order.id}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-extrabold text-sm text-slate-800 dark:text-[#c0caf5]">
                                                    {t('orders.order_num', { id: order.id })}
                                                </h3>
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${statusInfo.bg}`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    <span>{statusLabel}</span>
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-slate-400 dark:text-[#565f89] mt-0.5">
                                                {dateFormatted} • {t('orders.items_count', { count: itemCount })}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-100 dark:border-[#292e42]">
                                        <div className="text-start sm:text-end">
                                            <span className="text-[10px] text-slate-400 dark:text-[#565f89] block font-medium">
                                                {t('orders.total')}
                                            </span>
                                            <span className="text-base font-extrabold text-emerald-600 dark:text-[#9ece6a]">
                                                ${parseFloat(order.total || 0).toFixed(2)}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                                            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-slate-50 dark:bg-[#16161e] hover:bg-slate-100 dark:hover:bg-[#24283b] text-slate-700 dark:text-[#c0caf5] text-xs font-bold transition flex items-center gap-1 cursor-pointer">
                                            <span>
                                                {isExpanded ? t('orders.hide_details') : t('orders.show_details')}
                                            </span>
                                            {isExpanded ? (
                                                <ChevronUp className="w-3.5 h-3.5" />
                                            ) : (
                                                <ChevronDown className="w-3.5 h-3.5" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Order Action Bar */}
                                {(order.status === 'pending' || order.status === 'shipped') && (
                                    <div className="bg-slate-50/70 dark:bg-[#16161e]/70 border-t border-slate-100 dark:border-[#292e42] px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-[11px] text-slate-500 dark:text-[#9aa5ce]">
                                            {order.status === 'pending'
                                                ? t('orders.status_pending')
                                                : t('orders.status_shipped')}
                                        </span>

                                        <div className="flex items-center gap-2">
                                            {order.status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleOpenPayment(order)}
                                                        className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs">
                                                        <CreditCard className="w-3.5 h-3.5" />
                                                        <span>{t('orders.pay_now')}</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleCancelOrder(order.id)}
                                                        disabled={actionLoading === order.id}
                                                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-[#f7768e] border border-rose-500/20 text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50">
                                                        <XCircle className="w-3.5 h-3.5" />
                                                        <span>
                                                            {actionLoading === order.id
                                                                ? t('orders.cancelling')
                                                                : t('orders.cancel_order')}
                                                        </span>
                                                    </button>
                                                </>
                                            )}

                                            {order.status === 'shipped' && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleConfirmReceipt(order.id)}
                                                    disabled={actionLoading === order.id}
                                                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 dark:bg-[#9ece6a] dark:hover:bg-[#85b654] text-white dark:text-[#16161e] text-xs font-bold transition flex items-center gap-1 cursor-pointer disabled:opacity-50">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span>
                                                        {actionLoading === order.id
                                                            ? t('orders.confirming')
                                                            : t('orders.confirm_receipt')}
                                                    </span>
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Collapsible Items List */}
                                {isExpanded && (
                                    <div className="border-t border-slate-100 dark:border-[#292e42] bg-slate-50/50 dark:bg-[#16161e]/50 p-4 sm:p-5">
                                        <h4 className="text-xs font-bold text-slate-600 dark:text-[#9aa5ce] mb-2.5">
                                            {t('orders.items_in_order')}
                                        </h4>
                                        <div className="space-y-2">
                                            {order.items?.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="bg-white dark:bg-[#1f2335] p-3 rounded-xl border border-slate-200/70 dark:border-[#292e42] flex items-center justify-between gap-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-[#16161e] border border-slate-100 dark:border-[#292e42] overflow-hidden flex items-center justify-center shrink-0">
                                                            {item.product?.image_url ? (
                                                                <img
                                                                    src={item.product.image_url}
                                                                    alt={item.product?.name}
                                                                    className="w-full h-full object-contain p-1"
                                                                />
                                                            ) : (
                                                                <span className="text-base">📦</span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <h5 className="text-xs font-bold text-slate-800 dark:text-[#c0caf5]">
                                                                {localizeProduct(item.product, i18n.language).name || `#${item.product_id}`}
                                                            </h5>
                                                            <p className="text-[11px] text-slate-400 dark:text-[#565f89] mt-0.5">
                                                                ${parseFloat(item.price || 0).toFixed(2)} × {item.quantity}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="text-start sm:text-end font-extrabold text-xs text-slate-800 dark:text-[#c0caf5]">
                                                        ${(parseFloat(item.price || 0) * item.quantity).toFixed(2)}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/80 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <Package className="w-10 h-10 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">
                        {t('orders.empty_title')}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89] mb-5">
                        {t('orders.empty_desc')}
                    </p>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-xs transition">
                        <span>{t('orders.start_shopping')}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                </div>
            )}

            {/* Stripe Payment Modal */}
            <PaymentModal
                order={selectedOrderForPayment}
                isOpen={isPaymentOpen}
                onClose={() => setIsPaymentOpen(false)}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </div>
    );
}
