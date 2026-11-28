import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';
import { translateNotification } from '../utils/notify';
import {
    ShoppingCart,
    Heart,
    Package,
    User,
    Shield,
    LogIn,
    LogOut,
    Sun,
    Moon,
    Languages,
    ChevronDown,
    Bell,
    CheckCheck,
    Loader2
} from 'lucide-react';

export default function CustomerNavbar({ onOpenAuth }) {
    const { t, i18n } = useTranslation();
    const { token, user, isAdmin, logout } = useAuth();
    const { cartCount, wishlistCount, setIsCartOpen } = useCartWishlist();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifLoading, setNotifLoading] = useState(false);

    const dropdownRef = useRef(null);
    const currentLang = i18n.language || 'ar';
    const isArabic = currentLang.startsWith('ar');

    const fetchUnreadCount = useCallback(async () => {
        if (!token) return;
        try {
            const res = await api.get('/notifications/unread-count');
            setUnreadCount(res.unread_count ?? 0);
        } catch {
            // ignore
        }
    }, [token]);

    const fetchNotifications = useCallback(async () => {
        if (!token) return;
        try {
            setNotifLoading(true);
            const res = await api.get('/notifications');
            setNotifications(res.data || []);
        } catch {
            // ignore
        } finally {
            setNotifLoading(false);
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

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setUserDropdownOpen(false);
                setNotifOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function toggleLanguage() {
        const nextLang = isArabic ? 'en' : 'ar';
        i18n.changeLanguage(nextLang);
    }

    async function handleLogout() {
        setUserDropdownOpen(false);
        setNotifOpen(false);
        await logout();
        navigate('/');
    }

    function handleToggleNotifications() {
        const next = !notifOpen;
        setNotifOpen(next);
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

    return (
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#16161e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-[#292e42] transition-colors">
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 h-16 flex items-center justify-between">
                {/* Brand Logo & Name */}
                <div className="flex items-center">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2e7de9] to-[#9854f1] dark:from-[#7aa2f7] dark:to-[#bb9af7] flex items-center justify-center text-white dark:text-[#16161e] font-serif font-bold text-xl leading-none shadow-sm transition-transform duration-200 group-hover:scale-105 select-none">
                            B
                        </div>
                        <div className="leading-tight">
                            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-[#c0caf5] transition-colors">
                                {t('nav.brand')}
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Right Actions: Minimalist & Clean */}
                <div className="flex items-center gap-1.5">
                    {/* Language Toggle */}
                    <button
                        type="button"
                        onClick={toggleLanguage}
                        title={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
                        className="h-8 px-2.5 rounded-lg text-xs font-bold text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer flex items-center gap-1">
                        <Languages className="w-3.5 h-3.5 opacity-70" />
                        <span className="text-[11px] uppercase tracking-wider">{isArabic ? 'EN' : 'عربي'}</span>
                    </button>

                    {/* Dark Mode Toggle */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        title={isDark ? 'Light Mode' : 'Dark Mode'}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-[#e0af68] hover:text-slate-900 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer">
                        {isDark ? (
                            <Sun className="w-4 h-4 transition-transform duration-200 hover:rotate-45" />
                        ) : (
                            <Moon className="w-4 h-4 transition-transform duration-200 hover:-rotate-12" />
                        )}
                    </button>

                    {/* Cart Drawer Trigger Button */}
                    <button
                        type="button"
                        onClick={() => setIsCartOpen(true)}
                        title={t('nav.cart')}
                        className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer">
                        <ShoppingCart className="w-4 h-4" />
                        {cartCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-blue-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] text-[10px] font-black leading-none">
                                {cartCount}
                            </span>
                        )}
                    </button>

                    {/* Minimalist Divider */}
                    <div className="w-[1px] h-4 bg-slate-200 dark:bg-[#292e42] mx-1" />

                    {/* User Auth Profile / Dropdown */}
                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => {
                                    setUserDropdownOpen(!userDropdownOpen);
                                    if (userDropdownOpen) setNotifOpen(false);
                                }}
                                className="relative flex items-center gap-1.5 h-8 ps-1 pe-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-[#c0caf5]">
                                <span className="relative w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 dark:from-[#7aa2f7] dark:to-[#bb9af7] flex items-center justify-center text-white text-[10px] font-bold shadow-2xs">
                                    {user.name ? user.name[0].toUpperCase() : 'U'}
                                    {unreadCount > 0 && (
                                        <span className="absolute -top-0.5 -end-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#16161e]" />
                                    )}
                                </span>
                                <span className="max-w-[90px] truncate hidden sm:inline text-xs">
                                    {user.name}
                                </span>
                                <ChevronDown className="w-3 h-3 text-slate-400 opacity-70" />
                            </button>

                            {/* Dropdown Menu */}
                            {userDropdownOpen && (
                                <div className="absolute end-0 mt-2 w-72 max-w-[90vw] bg-white dark:bg-[#1f2335] rounded-2xl shadow-xl border border-slate-200/80 dark:border-[#292e42] py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
                                    {/* User Info Header */}
                                    <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-[#292e42]">
                                        <p className="font-bold text-slate-800 dark:text-[#c0caf5] truncate">
                                            {user.name}
                                        </p>
                                        <p className="text-[10px] text-slate-400 dark:text-[#565f89] truncate">
                                            {user.email}
                                        </p>
                                    </div>

                                    {/* Nav Links */}
                                    <div className="py-1">
                                        {/* Wishlist inside Dropdown */}
                                        <Link
                                            to="/wishlist"
                                            onClick={() => setUserDropdownOpen(false)}
                                            className="flex items-center justify-between px-3.5 py-2 text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-50 dark:hover:bg-[#24283b] transition-colors">
                                            <span className="flex items-center gap-2.5">
                                                <Heart className="w-4 h-4 text-rose-500 dark:text-[#f7768e]" />
                                                <span>{t('nav.wishlist')}</span>
                                            </span>
                                            {wishlistCount > 0 && (
                                                <span className="px-1.5 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-[#f7768e] text-[10px] font-bold">
                                                    {wishlistCount}
                                                </span>
                                            )}
                                        </Link>

                                        {/* Notifications Toggle inside Dropdown */}
                                        <button
                                            type="button"
                                            onClick={handleToggleNotifications}
                                            className="w-full flex items-center justify-between px-3.5 py-2 text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-50 dark:hover:bg-[#24283b] transition-colors cursor-pointer">
                                            <span className="flex items-center gap-2.5">
                                                <Bell className="w-4 h-4 text-amber-500 dark:text-[#e0af68]" />
                                                <span>{t('notifications.bell_title')}</span>
                                            </span>
                                            <span className="flex items-center gap-1.5">
                                                {unreadCount > 0 && (
                                                    <span className="px-1.5 py-0.5 rounded-full bg-rose-500 dark:bg-[#f7768e] text-white dark:text-[#16161e] text-[10px] font-bold">
                                                        {unreadCount > 9 ? '9+' : unreadCount}
                                                    </span>
                                                )}
                                                <ChevronDown
                                                    className={`w-3.5 h-3.5 transition-transform ${notifOpen ? 'rotate-180' : ''}`}
                                                />
                                            </span>
                                        </button>

                                        {/* Expandable Notifications Panel */}
                                        {notifOpen && (
                                            <div className="mx-2 my-1 rounded-xl bg-slate-50 dark:bg-[#16161e] border border-slate-200/80 dark:border-[#292e42] overflow-hidden">
                                                {unreadCount > 0 && (
                                                    <div className="px-3 py-1.5 border-b border-slate-200/70 dark:border-[#292e42] flex justify-end">
                                                        <button
                                                            type="button"
                                                            onClick={handleMarkAllRead}
                                                            className="flex items-center gap-1 text-[10px] font-bold text-blue-600 dark:text-[#7aa2f7] hover:underline cursor-pointer">
                                                            <CheckCheck className="w-3 h-3" />
                                                            <span>{t('notifications.mark_all_read')}</span>
                                                        </button>
                                                    </div>
                                                )}
                                                <div className="max-h-56 overflow-y-auto divide-y divide-slate-200/60 dark:divide-[#292e42]">
                                                    {notifLoading ? (
                                                        <div className="py-6 flex justify-center">
                                                            <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-[#7aa2f7]" />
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
                                                                    className={`w-full text-start px-3 py-2.5 transition-colors cursor-pointer flex items-start gap-2 ${
                                                                        isUnread
                                                                            ? 'bg-blue-50/70 dark:bg-[#7aa2f7]/10'
                                                                            : 'hover:bg-slate-100/70 dark:hover:bg-[#1f2335]'
                                                                    }`}>
                                                                    <span
                                                                        className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                                                                            isUnread ? 'bg-blue-600 dark:bg-[#7aa2f7]' : 'bg-transparent'
                                                                        }`}
                                                                    />
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="text-[11px] font-semibold text-slate-800 dark:text-[#c0caf5] leading-snug">
                                                                            {msg}
                                                                        </p>
                                                                        <p className="text-[9px] text-slate-400 dark:text-[#565f89] mt-0.5">
                                                                            {new Date(n.created_at).toLocaleString(
                                                                                isArabic ? 'ar-EG' : 'en-US',
                                                                                {
                                                                                    month: 'short',
                                                                                    day: 'numeric',
                                                                                    hour: '2-digit',
                                                                                    minute: '2-digit',
                                                                                }
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                </button>
                                                            );
                                                        })
                                                    ) : (
                                                        <div className="py-5 text-center text-[11px] text-slate-400 dark:text-[#565f89]">
                                                            {t('notifications.empty')}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        <Link
                                            to="/my-orders"
                                            onClick={() => setUserDropdownOpen(false)}
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-50 dark:hover:bg-[#24283b] transition-colors">
                                            <Package className="w-4 h-4 text-slate-400 dark:text-[#7aa2f7]" />
                                            <span>{t('nav.my_orders')}</span>
                                        </Link>

                                        <Link
                                            to="/profile"
                                            onClick={() => setUserDropdownOpen(false)}
                                            className="flex items-center gap-2.5 px-3.5 py-2 text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-50 dark:hover:bg-[#24283b] transition-colors">
                                            <User className="w-4 h-4 text-slate-400 dark:text-[#7dcfff]" />
                                            <span>{t('nav.profile')}</span>
                                        </Link>

                                        {isAdmin && (
                                            <Link
                                                to="/admin"
                                                onClick={() => setUserDropdownOpen(false)}
                                                className="flex items-center gap-2.5 px-3.5 py-2 text-indigo-600 dark:text-[#bb9af7] hover:bg-indigo-50 dark:hover:bg-[#24283b] transition-colors font-bold border-t border-slate-100 dark:border-[#292e42]">
                                                <Shield className="w-4 h-4 text-indigo-500 dark:text-[#bb9af7]" />
                                                <span>{t('nav.admin_dashboard')}</span>
                                            </Link>
                                        )}
                                    </div>

                                    {/* Logout */}
                                    <div className="pt-1 border-t border-slate-100 dark:border-[#292e42]">
                                        <button
                                            type="button"
                                            onClick={handleLogout}
                                            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-rose-600 dark:text-[#f7768e] hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors font-semibold text-start cursor-pointer">
                                            <LogOut className="w-4 h-4" />
                                            <span>{t('nav.logout')}</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={onOpenAuth}
                            className="h-8 px-3 rounded-lg bg-blue-600 dark:bg-[#7aa2f7] hover:bg-blue-700 dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer">
                            <LogIn className="w-3.5 h-3.5" />
                            <span>{t('nav.login')}</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
