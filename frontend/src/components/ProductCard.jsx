import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { useCartWishlist } from '../context/CartWishlistContext';
import { localizeCategory, localizeProduct } from '../utils/catalogI18n';
import { Heart, ShoppingCart, Plus, Minus, Check, Eye } from 'lucide-react';

export default function ProductCard({
    product,
    title,
    price,
    category,
    inStock,
    rating = 4.8,
    discount = 0,
    imageUrl,
    onAddToCart,
    onOpenAuth,
    onViewDetails,
}) {
    const { t, i18n } = useTranslation();
    const { token } = useAuth();
    const { addToCart, wishlistIds, toggleWishlist } = useCartWishlist();

    const prodId = product?.id;
    const localized = localizeProduct(product, i18n.language);
    const prodTitle = localized.name || title || '---';
    const prodPrice = parseFloat(product?.price ?? price ?? 0);
    const prodStock = product ? (product.stock > 0) : Boolean(inStock);
    const prodCategory = localizeCategory(product?.category?.name || category, i18n.language) || '---';
    const prodImage = product?.image_url || imageUrl;

    const [quantity, setQuantity] = useState(1);
    const [isAdding, setIsAdding] = useState(false);
    const [addedSuccess, setAddedSuccess] = useState(false);
    const [isWishlisting, setIsWishlisting] = useState(false);

    const isFavorite = prodId ? wishlistIds.has(prodId) : false;
    const finalPrice = discount > 0 ? prodPrice - (prodPrice * (discount / 100)) : prodPrice;

    function handleIncrease() {
        setQuantity((prev) => prev + 1);
    }

    function handleDecrease() {
        if (quantity > 1) {
            setQuantity((prev) => prev - 1);
        }
    }

    function handleOpenModal(e) {
        if (onViewDetails) {
            e?.preventDefault?.();
            onViewDetails(
                product || {
                    id: prodId,
                    name: prodTitle,
                    price: prodPrice,
                    image_url: prodImage,
                    category: { name: prodCategory },
                    stock: prodStock ? 10 : 0,
                }
            );
        }
    }

    async function handleToggleFavorite(e) {
        e.preventDefault();
        e.stopPropagation();

        if (!token) {
            if (onOpenAuth) onOpenAuth();
            return;
        }

        if (!product && !prodId) return;

        try {
            setIsWishlisting(true);
            await toggleWishlist(
                product || { id: prodId, name: prodTitle, price: prodPrice, image_url: prodImage }
            );
        } catch (err) {
            console.error('Wishlist toggle error:', err);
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
            if (onAddToCart) {
                await onAddToCart(quantity);
            } else if (prodId) {
                await addToCart(prodId, quantity);
            }
            setAddedSuccess(true);
            setTimeout(() => setAddedSuccess(false), 1500);
        } catch (err) {
            console.error('Add to cart error:', err);
        } finally {
            setIsAdding(false);
        }
    }

    return (
        <div className="bg-white dark:bg-[#1f2335] rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between p-4 sm:p-5 relative group overflow-hidden">
            <div>
                {/* Category & Top Badges */}
                <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold tracking-wide bg-slate-100 dark:bg-[#24283b] text-slate-600 dark:text-[#9aa5ce] px-2.5 py-0.5 rounded-md">
                        {prodCategory}
                    </span>

                    <div className="flex items-center gap-1">
                        {discount > 0 && (
                            <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full shadow-2xs">
                                -{discount}%
                            </span>
                        )}
                        {/* Wishlist Heart Icon Button */}
                        <button
                            type="button"
                            onClick={handleToggleFavorite}
                            disabled={isWishlisting}
                            title={isFavorite ? t('product_modal.in_wishlist') : t('product_modal.add_to_wishlist')}
                            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                                isFavorite
                                    ? 'bg-rose-500/10 text-rose-500 dark:text-[#f7768e]'
                                    : 'bg-slate-100 dark:bg-[#24283b] text-slate-400 dark:text-[#565f89] hover:text-rose-500 dark:hover:text-[#f7768e]'
                            }`}>
                            <Heart
                                className={`w-3.5 h-3.5 transition-transform ${
                                    isFavorite ? 'fill-rose-500 dark:fill-[#f7768e] scale-110' : ''
                                }`}
                            />
                        </button>
                    </div>
                </div>

                {/* Product Image Box */}
                <div
                    onClick={handleOpenModal}
                    className="w-full h-44 sm:h-48 bg-slate-50 dark:bg-[#16161e] rounded-xl mb-4 overflow-hidden flex items-center justify-center border border-slate-100 dark:border-[#292e42]/60 relative cursor-pointer group/img transition-colors">
                    {prodImage ? (
                        <img
                            src={prodImage}
                            alt={prodTitle}
                            className="w-full h-full object-contain p-2 group-hover/img:scale-105 transition-transform duration-300"
                            onError={(e) => {
                                e.target.style.display = 'none';
                            }}
                        />
                    ) : (
                        <span className="text-3xl text-slate-300 dark:text-[#565f89]">📦</span>
                    )}

                    {/* Quick View Hover Badge */}
                    <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                        <span className="px-2.5 py-1 rounded-lg bg-white/95 dark:bg-[#1f2335]/95 text-slate-800 dark:text-[#c0caf5] text-[11px] font-bold shadow-md flex items-center gap-1 backdrop-blur-xs">
                            <Eye className="w-3 h-3 text-blue-600 dark:text-[#7aa2f7]" />
                            <span>{t('store.quick_view')}</span>
                        </span>
                    </div>
                </div>

                {/* Title */}
                <h3
                    onClick={handleOpenModal}
                    title={prodTitle}
                    className="font-bold text-slate-800 dark:text-[#c0caf5] text-sm sm:text-base mb-2 line-clamp-2 hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors cursor-pointer">
                    {prodTitle}
                </h3>

                {/* Price and Rating */}
                <div className="flex items-baseline justify-between mb-3.5">
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-lg font-black text-emerald-600 dark:text-[#9ece6a]">
                            ${finalPrice.toFixed(2)}
                        </span>
                        {discount > 0 && (
                            <del className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                ${prodPrice.toFixed(2)}
                            </del>
                        )}
                    </div>
                    <span className="text-[11px] font-semibold text-amber-500 dark:text-[#e0af68] flex items-center gap-0.5">
                        ⭐ {rating}
                    </span>
                </div>

                {/* Quantity Controls */}
                {prodStock && (
                    <div className="flex items-center justify-center gap-3 bg-slate-50 dark:bg-[#16161e] border border-slate-200/80 dark:border-[#292e42] rounded-xl py-1.5 px-3 mb-3.5 transition-colors">
                        <button
                            type="button"
                            onClick={handleDecrease}
                            className="w-6 h-6 rounded-lg bg-white dark:bg-[#24283b] border border-slate-200 dark:border-[#292e42] text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#2f354f] flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer">
                            <Minus className="w-2.5 h-2.5" />
                        </button>
                        <span className="text-xs font-bold text-slate-800 dark:text-[#c0caf5] w-5 text-center">
                            {quantity}
                        </span>
                        <button
                            type="button"
                            onClick={handleIncrease}
                            className="w-6 h-6 rounded-lg bg-white dark:bg-[#24283b] border border-slate-200 dark:border-[#292e42] text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#2f354f] flex items-center justify-center font-bold text-xs shadow-2xs transition-colors cursor-pointer">
                            <Plus className="w-2.5 h-2.5" />
                        </button>
                    </div>
                )}
            </div>

            {/* Bottom Add to Cart Button */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#292e42]">
                {prodStock ? (
                    <button
                        type="button"
                        onClick={handleAddToCartClick}
                        disabled={isAdding}
                        className={`w-full py-2.5 text-xs sm:text-sm font-bold rounded-xl shadow-2xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 ${
                            addedSuccess
                                ? 'bg-emerald-600 dark:bg-[#9ece6a] text-white dark:text-[#16161e]'
                                : 'bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e]'
                        }`}>
                        {addedSuccess ? (
                            <>
                                <Check className="w-3.5 h-3.5" />
                                <span>{t('store.added_success')}</span>
                            </>
                        ) : (
                            <>
                                <ShoppingCart className="w-3.5 h-3.5" />
                                <span>{isAdding ? t('store.adding') : t('store.add_to_cart')}</span>
                                <span className="opacity-80 text-[11px]">(${(finalPrice * quantity).toFixed(2)})</span>
                            </>
                        )}
                    </button>
                ) : (
                    <button
                        type="button"
                        disabled
                        className="w-full py-2.5 bg-slate-100 dark:bg-[#16161e] text-slate-400 dark:text-[#565f89] text-xs font-bold rounded-xl cursor-not-allowed">
                        {t('store.out_of_stock')}
                    </button>
                )}
            </div>
        </div>
    );
}
