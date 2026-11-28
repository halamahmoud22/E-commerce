import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import { useCartWishlist } from '../../context/CartWishlistContext';
import { localizeCategory, localizeProduct } from '../../utils/catalogI18n';
import {
    Heart,
    ShoppingCart,
    Trash2,
    ArrowRight,
    ShoppingBag,
    Package,
    CheckCircle2
} from 'lucide-react';

export default function WishlistPage() {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const { openAuthModal } = useOutletContext() || {};
    const {
        wishlistItems,
        isWishlistLoading,
        toggleWishlist,
        addToCart,
    } = useCartWishlist();

    const [search, setSearch] = useState('');
    const [actionLoading, setActionLoading] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    const filteredItems = wishlistItems.filter((item) => {
        const name = item.name || item.title || '';
        return name.toLowerCase().includes(search.toLowerCase());
    });

    async function handleAddToCart(product) {
        try {
            setActionLoading(product.id);
            await addToCart(product.id, 1);
            setSuccessMessage(t('notifications.item_added'));
            setTimeout(() => setSuccessMessage(''), 3000);
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    }

    async function handleRemove(product) {
        try {
            setActionLoading(product.id);
            await toggleWishlist(product);
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(null);
        }
    }

    if (!token) {
        return (
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200 dark:border-[#292e42] p-12 text-center max-w-md mx-auto my-12 shadow-sm transition-colors">
                <div className="w-16 h-16 bg-rose-50 dark:bg-[#f7768e]/10 text-rose-500 dark:text-[#f7768e] rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Heart className="w-8 h-8 fill-rose-500 dark:fill-[#f7768e]" />
                </div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-[#c0caf5] mb-2">
                    {t('wishlist.title')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#9aa5ce] mb-6">
                    {t('auth.login_prompt_wishlist')}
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
                        <Heart className="w-5 h-5 text-rose-500 fill-rose-500 dark:text-[#f7768e] dark:fill-[#f7768e]" />
                        <span>{t('wishlist.title')}</span>
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-[#9aa5ce] mt-0.5">
                        {t('wishlist.subtitle', { count: wishlistItems.length })}
                    </p>
                </div>
                <Link
                    to="/"
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold transition flex items-center gap-1.5 shadow-xs">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{t('wishlist.browse_more')}</span>
                </Link>
            </div>

            {/* Notification */}
            {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-[#9ece6a] text-xs font-bold flex items-center gap-2 shadow-2xs">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#9ece6a] shrink-0" />
                    <span>{successMessage}</span>
                </div>
            )}

            {/* Search toolbar */}
            {wishlistItems.length > 0 && (
                <div className="bg-white dark:bg-[#1f2335] p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs flex items-center justify-between gap-4 transition-colors">
                    <div className="relative w-full max-w-sm">
                        <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">🔍</span>
                        <input
                            type="text"
                            placeholder={t('wishlist.search_placeholder')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] transition-colors"
                        />
                    </div>
                    <span className="text-xs text-slate-400 dark:text-[#565f89] font-bold hidden sm:inline">
                        {t('store.showing_count')} {filteredItems.length} / {wishlistItems.length}
                    </span>
                </div>
            )}

            {/* Content Grid */}
            {isWishlistLoading ? (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <div className="w-8 h-8 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">{t('common.loading')}</h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89]">{t('store.please_wait')}</p>
                </div>
            ) : filteredItems.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                    {filteredItems.map((product) => {
                        const inStock = (product.stock ?? 1) > 0;
                        const price = parseFloat(product.price || 0).toFixed(2);
                        const categoryName = localizeCategory(product.category?.name, i18n.language) || '---';
                        const productName = localizeProduct(product, i18n.language).name;

                        return (
                            <div
                                key={product.id}
                                className="bg-white dark:bg-[#1f2335] rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between p-3.5 sm:p-4 group overflow-hidden relative">
                                <div>
                                    {/* Category badge & Remove button */}
                                    <div className="flex items-center justify-between mb-2.5">
                                        <span className="text-[10px] font-semibold bg-slate-100 dark:bg-[#24283b] text-slate-600 dark:text-[#9aa5ce] px-2.5 py-0.5 rounded-md">
                                            {categoryName}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemove(product)}
                                            disabled={actionLoading === product.id}
                                            title={t('wishlist.remove')}
                                            className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-500/10 dark:hover:bg-[#f7768e]/10 flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    {/* Image */}
                                    <div className="w-full h-36 bg-slate-50 dark:bg-[#16161e] rounded-xl mb-3 overflow-hidden flex items-center justify-center border border-slate-100 dark:border-[#292e42]/60">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                                            />
                                        ) : (
                                            <span className="text-2xl text-slate-300 dark:text-[#565f89]">📦</span>
                                        )}
                                    </div>

                                    {/* Title */}
                                    <h3 className="font-bold text-slate-800 dark:text-[#c0caf5] text-xs sm:text-sm mb-1.5 line-clamp-2">
                                        {productName}
                                    </h3>

                                    {/* Price & Stock */}
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-base font-black text-emerald-600 dark:text-[#9ece6a]">
                                            ${price}
                                        </span>
                                        <span
                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                inStock
                                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-[#9ece6a]'
                                                    : 'bg-rose-500/10 text-rose-700 dark:text-[#f7768e]'
                                            }`}>
                                            {inStock ? t('store.in_stock') : t('store.out_of_stock')}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-[#292e42]">
                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(product)}
                                        disabled={!inStock || actionLoading === product.id}
                                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] disabled:bg-slate-100 dark:disabled:bg-[#16161e] disabled:text-slate-400 text-white dark:text-[#16161e] text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed">
                                        <ShoppingCart className="w-3.5 h-3.5" />
                                        <span>{inStock ? t('wishlist.move_to_cart') : t('store.out_of_stock')}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleRemove(product)}
                                        disabled={actionLoading === product.id}
                                        className="w-full py-1 text-slate-400 dark:text-[#565f89] hover:text-rose-600 dark:hover:text-[#f7768e] text-[11px] font-medium transition-colors cursor-pointer">
                                        {t('wishlist.remove')}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/80 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <Heart className="w-10 h-10 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">
                        {search ? t('store.empty_title') : t('wishlist.empty_title')}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89] mb-5">
                        {search
                            ? t('store.empty_desc')
                            : t('wishlist.empty_desc')}
                    </p>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-xs transition">
                        <span>{t('wishlist.explore_btn')}</span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                </div>
            )}
        </div>
    );
}
