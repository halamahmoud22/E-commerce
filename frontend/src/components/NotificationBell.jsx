import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { translateNotification } from '../utils/notify';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';

export default function NotificationBell() {
    const { token } = useAuth();
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');

    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const panelRef = useRef(null);

    const fetchUnreadCount = useCallback(async () => {
        if (!token) return;
        try {
            const res = await api.get('/notifications/unread-count');
            setUnreadCount(res.unread_count ?? 0);
        } catch {
            // Silently ignore polling errors
        }
    }, [token]);

    const fetchNotifications = useCallback(async () => {
        if (!token) return;
        try {
            setLoading(true);
            const res = await api.get('/notifications');
            setNotifications(res.data || []);
        } catch {
            // Silently ignore fetch errors
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (!token) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 60000);
        return () => clearInterval(interval);
    }, [token, fetchUnreadCount]);

    useEffect(() => {
        function handleClickOutside(e) {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function handleToggle() {
        const next = !open;
        setOpen(next);
        if (next) {
            fetchNotifications();
            fetchUnreadCount();
        }
    }

    async function handleMarkAsRead(notification) {
        if (notification.read_at) return;
        try {
            await api.patch(`/notifications/${notification.id}/read`);
            setNotifications((prev) =>
                prev.map((n) => (n.id === notification.id ? { ...n, read_at: new Date().toISOString() } : n))
            );
            setUnreadCount((c) => Math.max(0, c - 1));
        } catch {
            // ignore
        }
    }

    async function handleMarkAllRead() {
        try {
            await api.post('/notifications/mark-all-read');
            const now = new Date().toISOString();
            setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || now })));
            setUnreadCount(0);
        } catch {
            // ignore
        }
    }

    if (!token) return null;

    return (
        <div className="relative" ref={panelRef}>
            <button
                type="button"
                onClick={handleToggle}
                title={t('notifications.bell_title')}
                className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-[#9aa5ce] hover:text-blue-600 dark:hover:text-[#7aa2f7] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer">
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-500 dark:bg-[#f7768e] text-white dark:text-[#16161e] text-[9px] font-black flex items-center justify-center shadow-xs">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute end-0 mt-2 w-80 max-w-[90vw] bg-white dark:bg-[#1f2335] rounded-2xl border border-slate-200 dark:border-[#292e42] shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                    {/* Header */}
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-[#292e42] flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800 dark:text-[#c0caf5]">
                            {t('notifications.bell_title')}
                        </span>
                        {unreadCount > 0 && (
                            <button
                                type="button"
                                onClick={handleMarkAllRead}
                                className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-[#7aa2f7] hover:underline cursor-pointer">
                                <CheckCheck className="w-3.5 h-3.5" />
                                <span>{t('notifications.mark_all_read')}</span>
                            </button>
                        )}
                    </div>

                    {/* List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-[#292e42]">
                        {loading ? (
                            <div className="py-10 flex justify-center">
                                <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-[#7aa2f7]" />
                            </div>
                        ) : notifications.length > 0 ? (
                            notifications.map((n) => {
                                const isUnread = !n.read_at;
                                const msg = translateNotification(n.data?.message || '', {
                                    id: n.data?.order_id,
                                    amount: n.data?.amount,
                                });
                                return (
                                    <button
                                        key={n.id}
                                        type="button"
                                        onClick={() => handleMarkAsRead(n)}
                                        className={`w-full text-start px-4 py-3 transition-colors cursor-pointer flex items-start gap-2.5 ${
                                            isUnread
                                                ? 'bg-blue-50/60 dark:bg-[#7aa2f7]/10 hover:bg-blue-50 dark:hover:bg-[#7aa2f7]/15'
                                                : 'hover:bg-slate-50 dark:hover:bg-[#24283b]/60'
                                        }`}>
                                        <span
                                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                                                isUnread ? 'bg-blue-600 dark:bg-[#7aa2f7]' : 'bg-transparent'
                                            }`}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-semibold text-slate-800 dark:text-[#c0caf5] leading-relaxed">
                                                {msg}
                                            </p>
                                            <p className="text-[10px] text-slate-400 dark:text-[#565f89] mt-1">
                                                {new Date(n.created_at).toLocaleString(isArabic ? 'ar-EG' : 'en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            <div className="py-10 text-center text-xs text-slate-400 dark:text-[#565f89]">
                                {t('notifications.empty')}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
