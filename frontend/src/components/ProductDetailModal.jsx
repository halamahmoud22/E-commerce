import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { localizeCategory, localizeProduct } from '../utils/catalogI18n';
import {
    X,
    Heart,
    ShoppingCart,
    Plus,
    Minus,
    Check,
    Package,
    ShieldCheck,
    Truck,
    Star
} from 'lucide-react';

export default function ProductDetailModal({ product, isOpen, onClose, onOpenAuth }) {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const { addToCart, wishlistIds, toggleWishlist } = useCartWishlist();

    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [addedSuccess, setAddedSuccess] = useState(false);
    const [isWishlisting, setIsWishlisting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setQuantity(1);
            setAddedSuccess(false);
        }
    }, [isOpen, product?.id]);

    useEffect(() => {
        function handleKeyDown(e) {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        }
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen || !product) return null;

    const prodId = product.id;
    const localized = localizeProduct(product, i18n.language);
    const prodTitle = localized.name || '---';
    const prodDescription = localized.description;
    const prodPrice = parseFloat(product.price || 0);
    const prodStock = (product.stock ?? 1) > 0;
    const prodCategory = localizeCategory(product.category?.name, i18n.language) || '---';
    const prodImage = product.image_url;
    const isFavorite = prodId ? wishlistIds.has(prodId) : false;

    function handleIncrease() {
        setQuantity((prev) => prev + 1);
    }

    function handleDecrease() {
        if (quantity > 1) {
            setQuantity((prev) => prev - 1);
        }
    }

    async function handleToggleFavorite() {
        if (!token) {
            if (onOpenAuth) onOpenAuth();
            return;
        }

        try {
            setIsWishlisting(true);
            await toggleWishlist(product);
        } catch (err) {
            console.error('Wishlist error in modal:', err);
        } finally {
            setIsWishlisting(false);
        }
    }

    async function handleAddToCartClick() {
        if (!token) {
            if (onOpenAuth) onOpenAuth();
            return;
        }

        try {
            setIsAdding(true);
            await addToCart(prodId, quantity);
            setAddedSuccess(true);
            setTimeout(() => setAddedSuccess(false), 1800);
        } catch (err) {
            console.error('Add to cart error in modal:', err);
        } finally {
            setIsAdding(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
            {/* Backdrop click to close */}
            <div className="fixed inset-0" onClick={onClose} />

            {/* Modal Box */}
            <div className="relative w-full max-w-2xl bg-white dark:bg-[#1f2335] border border-slate-200 dark:border-[#292e42] rounded-3xl shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150 transition-colors">
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#292e42] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center text-sm font-bold">
                            👁️
                        </span>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5]">
                                {t('product_modal.title')}
                            </h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                {t('product_modal.quick_view')}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 text-slate-400 dark:text-[#565f89] hover:text-slate-700 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] rounded-xl transition-colors cursor-pointer">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-5 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    {/* Image Column */}
                    <div className="space-y-3">
                        <div className="w-full h-64 bg-slate-50 dark:bg-[#16161e] rounded-2xl border border-slate-100 dark:border-[#292e42] overflow-hidden flex items-center justify-center relative p-4 group">
                            {prodImage ? (
                                <img
                                    src={prodImage}
                                    alt={prodTitle}
                                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                                />
                            ) : (
                                <Package className="w-16 h-16 text-slate-300 dark:text-[#565f89]" />
                            )}

                            {/* Stock Badge */}
                            <span
                                className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-xs ${
                                    prodStock
                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-[#9ece6a] border border-emerald-500/20'
                                        : 'bg-rose-500/10 text-rose-600 dark:text-[#f7768e] border border-rose-500/20'
                                }`}>
                                {prodStock ? t('store.in_stock') : t('store.out_of_stock')}
                            </span>
                        </div>

                        {/* Feature Badges */}
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-500 dark:text-[#9aa5ce]">
                            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-[#16161e] border border-slate-100 dark:border-[#292e42]">
                                <Truck className="w-3.5 h-3.5 text-blue-500 dark:text-[#7aa2f7] shrink-0" />
                                <span>{t('product_modal.fast_shipping')}</span>
                            </div>
                            <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 dark:bg-[#16161e] border border-slate-100 dark:border-[#292e42]">
                                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-[#9ece6a] shrink-0" />
                                <span>{t('product_modal.original_warranty')}</span>
                            </div>
                        </div>
                    </div>

                    {/* Details Column */}
                    <div className="space-y-4">
                        {/* Category & Rating */}
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold bg-slate-100 dark:bg-[#24283b] text-slate-600 dark:text-[#9aa5ce] px-3 py-1 rounded-lg">
                                {prodCategory}
                            </span>
                            <div className="flex items-center gap-1 text-amber-500 dark:text-[#e0af68] text-xs font-bold">
                                <Star className="w-3.5 h-3.5 fill-amber-400 dark:fill-[#e0af68] text-amber-400 dark:text-[#e0af68]" />
                                <span>4.9</span>
                            </div>
                        </div>

                        {/* Title */}
                        <h1 className="text-lg sm:text-xl font-extrabold text-slate-800 dark:text-[#c0caf5] leading-snug">
                            {prodTitle}
                        </h1>

                        {/* Price */}
                        <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-black text-emerald-600 dark:text-[#9ece6a]">
                                ${prodPrice.toFixed(2)}
                            </span>
                            <span className="text-xs text-slate-400 dark:text-[#565f89]">
                                {t('product_modal.tax_inclusive')}
                            </span>
                        </div>

                        {/* Description */}
                        <div>
                            <h3 className="text-xs font-bold text-slate-700 dark:text-[#9aa5ce] mb-1.5">
                                {t('product_modal.description')}
                            </h3>
                            <p className="text-xs text-slate-600 dark:text-[#c0caf5] leading-relaxed bg-slate-50 dark:bg-[#16161e] p-3.5 rounded-xl border border-slate-100 dark:border-[#292e42]">
                                {prodDescription || t('product_modal.description')}
                            </p>
                        </div>

                        {/* Quantity controls */}
                        {prodStock && (
                            <div className="flex items-center justify-between pt-1">
                                <span className="text-xs font-bold text-slate-700 dark:text-[#9aa5ce]">
                                    {t('product_modal.quantity')}
                                </span>
                                <div className="flex items-center gap-3 bg-slate-50 dark:bg-[#16161e] border border-slate-200/80 dark:border-[#292e42] rounded-xl py-1 px-3">
                                    <button
                                        type="button"
                                        onClick={handleDecrease}
                                        className="w-6 h-6 rounded-lg bg-white dark:bg-[#24283b] border border-slate-200 dark:border-[#292e42] text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#2f354f] flex items-center justify-center font-bold text-xs transition-colors cursor-pointer">
                                        <Minus className="w-2.5 h-2.5" />
                                    </button>
                                    <span className="text-xs font-bold text-slate-800 dark:text-[#c0caf5] w-5 text-center">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleIncrease}
                                        className="w-6 h-6 rounded-lg bg-white dark:bg-[#24283b] border border-slate-200 dark:border-[#292e42] text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#2f354f] flex items-center justify-center font-bold text-xs transition-colors cursor-pointer">
                                        <Plus className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-[#292e42]">
                            {prodStock ? (
                                <button
                                    type="button"
                                    onClick={handleAddToCartClick}
                                    disabled={isAdding}
                                    className={`w-full py-3 text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
                                        addedSuccess
                                            ? 'bg-emerald-600 dark:bg-[#9ece6a] text-white dark:text-[#16161e]'
                                            : 'bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e]'
                                    }`}>
                                    {addedSuccess ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            <span>{t('store.added_success')}</span>
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingCart className="w-4 h-4" />
                                            <span>
                                                {isAdding ? t('store.adding') : t('product_modal.add_to_cart')}
                                            </span>
                                            <span className="opacity-80">
                                                (${(prodPrice * quantity).toFixed(2)})
                                            </span>
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled
                                    className="w-full py-3 bg-slate-100 dark:bg-[#16161e] text-slate-400 dark:text-[#565f89] text-xs font-bold rounded-xl cursor-not-allowed">
                                    {t('store.out_of_stock')}
                                </button>
                            )}

                            {/* Wishlist toggle */}
                            <button
                                type="button"
                                onClick={handleToggleFavorite}
                                disabled={isWishlisting}
                                className={`w-full py-2.5 rounded-xl text-xs font-semibold border transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                                    isFavorite
                                        ? 'bg-rose-500/10 dark:bg-[#f7768e]/10 border-rose-500/20 text-rose-600 dark:text-[#f7768e]'
                                        : 'bg-white dark:bg-[#1f2335] border-slate-200 dark:border-[#292e42] text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-50 dark:hover:bg-[#24283b]'
                                }`}>
                                <Heart
                                    className={`w-4 h-4 ${
                                        isFavorite ? 'fill-rose-500 dark:fill-[#f7768e] text-rose-500 dark:text-[#f7768e]' : ''
                                    }`}
                                />
                                <span>
                                    {isFavorite
                                        ? t('product_modal.in_wishlist')
                                        : t('product_modal.add_to_wishlist')}
                                </span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
