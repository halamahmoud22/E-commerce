import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';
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
    Menu,
    X,
    ChevronDown
} from 'lucide-react';

export default function CustomerNavbar({ onOpenAuth }) {
    const { t, i18n } = useTranslation();
    const { user, isAdmin, logout } = useAuth();
    const { cartCount, wishlistIds, setIsCartOpen } = useCartWishlist();
    const { isDark, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const dropdownRef = useRef(null);

    const isArabic = (i18n.language || 'ar').startsWith('ar');
    const wishlistCount = wishlistIds.size;

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setUserDropdownOpen(false);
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
        await logout();
        navigate('/');
    }

    return (
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#16161e]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-[#292e42] transition-colors">
            <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-15 flex items-center justify-between">
                {/* Brand Logo & Name */}
                <div className="flex items-center">
                    <Link to="/" className="flex items-center gap-2.5 group">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2e7de9] to-[#9854f1] dark:from-[#7aa2f7] dark:to-[#bb9af7] flex items-center justify-center text-white dark:text-[#16161e] font-serif font-bold text-lg leading-none shadow-sm transition-transform duration-200 group-hover:scale-105 select-none">
                            B
                        </div>
                        <div className="leading-tight">
                            <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-[#c0caf5] transition-colors">
                                {t('nav.brand')}
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Right Actions: Minimalist & Clean */}
                <div className="flex items-center gap-1.5">
                    {/* Language Toggle (Compact) */}
                    <button
                        type="button"
                        onClick={toggleLanguage}
                        title={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
                        className="h-8 px-2.5 rounded-lg text-xs font-bold text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer flex items-center gap-1">
                        <Languages className="w-3.5 h-3.5 opacity-70" />
                        <span className="text-[11px] uppercase tracking-wider">{isArabic ? 'EN' : 'عربي'}</span>
                    </button>

                    {/* Dark Mode Toggle (Compact) */}
                    <button
                        type="button"
                        onClick={toggleTheme}
                        title={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-[#e0af68] hover:text-slate-900 dark:hover:text-amber-300 hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer">
                        {isDark ? (
                            <Sun className="w-4 h-4 transition-transform duration-200 hover:rotate-45" />
                        ) : (
                            <Moon className="w-4 h-4 transition-transform duration-200 hover:-rotate-12" />
                        )}
                    </button>

                    {/* Wishlist Icon Button */}
                    <Link
                        to="/wishlist"
                        title={t('nav.wishlist')}
                        className="relative w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-[#9aa5ce] hover:text-rose-500 dark:hover:text-[#f7768e] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors">
                        <Heart className="w-4 h-4" />
                        {wishlistCount > 0 && (
                            <span className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                                {wishlistCount}
                            </span>
                        )}
                    </Link>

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

                    {/* Notifications Bell */}
                    <NotificationBell />

                    {/* Minimalist Divider */}
                    <div className="w-[1px] h-4 bg-slate-200 dark:bg-[#292e42] mx-1" />

                    {/* User Auth Profile / Dropdown */}
                    {user ? (
                        <div className="relative" ref={dropdownRef}>
                            <button
                                type="button"
                                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                                className="flex items-center gap-1.5 h-8 ps-1 pe-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1f2335] transition-colors cursor-pointer text-xs font-semibold text-slate-700 dark:text-[#c0caf5]">
                                <span className="w-6 h-6 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 dark:from-[#7aa2f7] dark:to-[#bb9af7] flex items-center justify-center text-white text-[10px] font-bold shadow-2xs">
                                    {user.name ? user.name[0].toUpperCase() : 'U'}
                                </span>
                                <span className="max-w-[80px] truncate hidden md:inline text-xs">
                                    {user.name}
                                </span>
                                <ChevronDown className="w-3 h-3 text-slate-400 opacity-70" />
                            </button>

                            {/* Dropdown Menu */}
                            {userDropdownOpen && (
                                <div
                                    className="absolute end-0 mt-2 w-52 bg-white dark:bg-[#1f2335] rounded-2xl shadow-xl border border-slate-200/80 dark:border-[#292e42] py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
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

                    {/* Mobile Hamburger (Only on very small screens) */}
                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="sm:hidden p-1.5 text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-[#c0caf5] rounded-lg">
                        {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Mobile Nav Collapse */}
            {mobileMenuOpen && (
                <div className="sm:hidden px-4 py-3 bg-white dark:bg-[#16161e] border-t border-slate-200/80 dark:border-[#292e42] space-y-1 text-xs font-semibold animate-in slide-in-from-top-2 duration-150">
                    <NavLink
                        to="/"
                        end
                        onClick={() => setMobileMenuOpen(false)}
                        className="block px-3 py-2 rounded-lg text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335]">
                        {t('nav.home')}
                    </NavLink>
                    <Link
                        to="/wishlist"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335]">
                        <span>{t('nav.wishlist')}</span>
                        {wishlistCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px]">
                                {wishlistCount}
                            </span>
                        )}
                    </Link>
                </div>
            )}
        </header>
    );
}
