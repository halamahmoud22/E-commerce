import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartWishlist } from '../context/CartWishlistContext';
import PaymentModal from './PaymentModal';
import { localizeProduct } from '../utils/catalogI18n';
import {
    ShoppingCart,
    X,
    Trash2,
    Plus,
    Minus,
    ArrowRight,
    AlertTriangle,
    Package
} from 'lucide-react';

export default function CartDrawer() {
    const { t, i18n } = useTranslation();
    const {
        cartItems,
        cartTotal,
        cartCount,
        isCartOpen,
        setIsCartOpen,
        updateCartQuantity,
        removeFromCart,
        checkout,
    } = useCartWishlist();

    const navigate = useNavigate();
    const [checkingOut, setCheckingOut] = useState(false);
    const [checkoutError, setCheckoutError] = useState('');

    // Payment modal state
    const [createdOrder, setCreatedOrder] = useState(null);
    const [isPaymentOpen, setIsPaymentOpen] = useState(false);

    if (!isCartOpen) return null;

    async function handleCheckout() {
        setCheckoutError('');
        setCheckingOut(true);

        try {
            const order = await checkout();
            if (order && order.id) {
                setCreatedOrder(order);
                setIsPaymentOpen(true);
            } else {
                setIsCartOpen(false);
                navigate('/my-orders');
            }
        } catch (err) {
            setCheckoutError(err.message || 'فشل إتمام الطلب، تأكد من توفر الكميات في المخزن.');
        } finally {
            setCheckingOut(false);
        }
    }

    function handlePaymentSuccess() {
        setIsPaymentOpen(false);
        setIsCartOpen(false);
        navigate('/my-orders');
    }

    return (
        <>
            <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs animate-in fade-in duration-150">
                <div
                    className="fixed inset-0"
                    onClick={() => setIsCartOpen(false)}
                />

                <div className="relative w-full max-w-md bg-white dark:bg-[#1f2335] h-full shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-right duration-200 border-s border-slate-200/80 dark:border-[#292e42] transition-colors">
                    {/* Header */}
                    <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#292e42] flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                                <ShoppingCart className="w-4 h-4" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5]">
                                    {t('cart.title')}
                                </h2>
                                <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                    {t('cart.items_count', { count: cartCount })}
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsCartOpen(false)}
                            className="p-1.5 text-slate-400 dark:text-[#565f89] hover:text-slate-700 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] rounded-xl transition-colors cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Notifications */}
                    {checkoutError && (
                        <div className="mx-4 mt-3 bg-rose-50 dark:bg-[#f7768e]/10 border border-rose-200 dark:border-[#f7768e]/30 text-rose-700 dark:text-[#f7768e] p-3 rounded-xl text-xs font-semibold flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                            <span>{checkoutError}</span>
                        </div>
                    )}

                    {/* Items List */}
                    <div className="p-4 sm:p-5 overflow-y-auto flex-1 divide-y divide-slate-100 dark:divide-[#292e42]">
                        {cartItems.length > 0 ? (
                            cartItems.map((item) => {
                                const product = item.product;
                                const isOut = item.is_out_of_stock;
                                const isLowStock = !item.has_sufficient_stock && !isOut;

                                return (
                                    <div key={item.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3">
                                        {/* Product image */}
                                        <div className="w-14 h-14 rounded-xl bg-slate-50 dark:bg-[#16161e] border border-slate-200 dark:border-[#292e42] flex items-center justify-center overflow-hidden shrink-0">
                                            {product?.image_url ? (
                                                <img
                                                    src={product.image_url}
                                                    alt={product.name}
                                                    className="w-full h-full object-contain p-1"
                                                    onError={(e) => {
                                                        e.target.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <Package className="w-5 h-5 text-slate-300 dark:text-[#565f89]" />
                                            )}
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <h3 className="font-bold text-xs text-slate-800 dark:text-[#c0caf5] truncate">
                                                    {localizeProduct(product, i18n.language).name || `#${item.product_id}`}
                                                </h3>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFromCart(item.id)}
                                                    className="text-slate-400 dark:text-[#565f89] hover:text-rose-500 dark:hover:text-[#f7768e] transition-colors cursor-pointer p-0.5">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>

                                            <p className="text-xs font-black text-emerald-600 dark:text-[#9ece6a] mt-0.5">
                                                ${product ? parseFloat(product.price).toFixed(2) : '0.00'}
                                            </p>

                                            {/* Stock Warnings */}
                                            {isOut && (
                                                <p className="text-[10px] text-rose-600 dark:text-[#f7768e] font-bold mt-1">
                                                    {t('cart.out_of_stock_alert')}
                                                </p>
                                            )}
                                            {isLowStock && (
                                                <p className="text-[10px] text-amber-600 dark:text-[#e0af68] font-bold mt-1">
                                                    {t('cart.low_stock_alert', { count: item.stock_remaining })}
                                                </p>
                                            )}

                                            {/* Quantity control */}
                                            <div className="flex items-center gap-2 mt-2">
                                                <button
                                                    type="button"
                                                    onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                                    className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-700 dark:text-[#c0caf5] flex items-center justify-center text-xs font-bold transition-colors cursor-pointer">
                                                    <Minus className="w-2.5 h-2.5" />
                                                </button>
                                                <span className="text-xs font-bold w-5 text-center text-slate-800 dark:text-[#c0caf5]">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                                    className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-700 dark:text-[#c0caf5] flex items-center justify-center text-xs font-bold transition-colors cursor-pointer">
                                                    <Plus className="w-2.5 h-2.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center p-8 text-slate-400 dark:text-[#565f89]">
                                <ShoppingCart className="w-12 h-12 text-slate-200 dark:text-[#24283b] mb-3" />
                                <h3 className="text-sm font-bold text-slate-700 dark:text-[#c0caf5] mb-1">
                                    {t('cart.empty_title')}
                                </h3>
                                <p className="text-xs text-slate-400 dark:text-[#565f89] max-w-xs">
                                    {t('cart.empty_desc')}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer / Checkout */}
                    {cartItems.length > 0 && (
                        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-[#292e42] bg-slate-50 dark:bg-[#16161e] space-y-3 transition-colors">
                            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-[#9aa5ce]">
                                <span>{t('cart.subtotal')}</span>
                                <span className="font-bold text-slate-800 dark:text-[#c0caf5]">
                                    ${cartTotal.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm font-black text-slate-900 dark:text-[#c0caf5] border-t border-slate-200/60 dark:border-[#292e42] pt-2">
                                <span>{t('cart.total')}</span>
                                <span className="text-emerald-600 dark:text-[#9ece6a] text-base font-extrabold">
                                    ${cartTotal.toFixed(2)}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleCheckout}
                                disabled={checkingOut}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50">
                                {checkingOut ? (
                                    <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <span>{t('cart.checkout_btn')}</span>
                                        <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Payment Modal */}
            <PaymentModal
                order={createdOrder}
                isOpen={isPaymentOpen}
                onClose={() => {
                    setIsPaymentOpen(false);
                    setIsCartOpen(false);
                    navigate('/my-orders');
                }}
                onPaymentSuccess={handlePaymentSuccess}
            />
        </>
    );
}
