import { useState } from 'react';
import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import LanguageSwitcher from '../components/LanguageSwitcher';
import {
    LayoutDashboard,
    Package,
    Tags,
    ShoppingBag,
    Users,
    Settings,
    LogOut,
    ExternalLink,
    Menu,
    X,
    ShieldCheck,
    Store
} from 'lucide-react';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    const navItems = [
        { name: t('admin.sidebar.dashboard'), path: '/admin', icon: LayoutDashboard, end: true },
        { name: t('admin.sidebar.products'), path: '/admin/products', icon: Package },
        { name: t('admin.sidebar.categories'), path: '/admin/categories', icon: Tags },
        { name: t('admin.sidebar.orders'), path: '/admin/orders', icon: ShoppingBag },
        { name: t('admin.sidebar.users'), path: '/admin/users', icon: Users },
        { name: t('admin.sidebar.settings'), path: '/admin/settings', icon: Settings },
    ];

    async function handleLogout() {
        await logout();
        navigate('/admin/login');
    }

    return (
        <div className="min-h-screen bg-[#f0f1f4] dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] flex transition-colors">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:sticky top-0 start-0 h-screen w-64 bg-white dark:bg-[#1a1b26] text-slate-800 dark:text-[#c0caf5] flex flex-col justify-between z-50 transition-transform duration-300 border-e border-[#d5d6db] dark:border-[#292e42] shadow-xl lg:shadow-none ${
                    sidebarOpen
                        ? 'translate-x-0'
                        : isArabic
                            ? 'translate-x-full lg:translate-x-0'
                            : '-translate-x-full lg:translate-x-0'
                }`}>
                <div>
                    {/* Header / Brand */}
                    <div className="h-14 px-5 flex items-center justify-between border-b border-[#d5d6db] dark:border-[#292e42]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-blue-600 dark:bg-[#7aa2f7] flex items-center justify-center text-white dark:text-[#16161e] shadow-sm">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="font-bold text-xs tracking-tight text-slate-900 dark:text-[#c0caf5]">
                                    {t('admin.sidebar.brand')}
                                </h1>
                                <span className="text-[10px] text-blue-600 dark:text-[#7aa2f7] font-semibold uppercase tracking-wider">
                                    {user?.role === 'super_admin' ? t('admin.sidebar.super_admin') : t('admin.sidebar.admin')}
                                </span>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Navigation Links */}
                    <nav className="p-3 space-y-1">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 ${
                                            isActive
                                                ? 'bg-blue-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] shadow-sm'
                                                : 'text-slate-600 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335]'
                                        }`
                                    }>
                                    <Icon className="w-4 h-4 shrink-0" />
                                    <span>{item.name}</span>
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>

                {/* Footer / Store link & Logout */}
                <div className="p-3 border-t border-[#d5d6db] dark:border-[#292e42] space-y-2">
                    <Link
                        to="/"
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-[#9aa5ce] hover:text-slate-900 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#1f2335] transition">
                        <span className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-emerald-500 dark:text-[#73daca]" />
                            <span>{t('admin.sidebar.view_store')}</span>
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-60" />
                    </Link>

                    {/* User info & Logout */}
                    <div className="pt-2 flex items-center justify-between">
                        <div className="flex items-center gap-2 truncate">
                            <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-[#292e42] flex items-center justify-center font-bold text-xs text-blue-600 dark:text-[#7aa2f7]">
                                {user?.name ? user.name[0].toUpperCase() : 'A'}
                            </div>
                            <div className="truncate">
                                <p className="text-xs font-bold text-slate-900 dark:text-[#c0caf5] truncate">{user?.name}</p>
                                <p className="text-[10px] text-slate-500 dark:text-[#565f89] truncate">{user?.email}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title={t('admin.sidebar.logout')}
                            className="p-1.5 text-rose-500 dark:text-[#f7768e] hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition cursor-pointer">
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top header */}
                <header className="h-14 bg-white dark:bg-[#1f2335] border-b border-[#d5d6db] dark:border-[#292e42] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-2xs transition-colors">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-1.5 text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-100 dark:hover:bg-[#16161e] rounded-lg">
                            <Menu className="w-5 h-5" />
                        </button>
                        <span className="text-xs font-bold text-slate-500 dark:text-[#565f89]">
                            {t('admin.sidebar.panel_title')}
                        </span>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <LanguageSwitcher />
                        <ThemeToggle />

                        <div className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-[#73daca] border border-emerald-200 dark:border-emerald-800/50">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{t('admin.sidebar.server_online')}</span>
                        </div>
                    </div>
                </header>

                {/* Page Outlet */}
                <main className="p-4 sm:p-5 lg:p-6 flex-1 max-w-[1440px] w-full mx-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
