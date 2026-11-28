import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { loadStripe } from '@stripe/stripe-js';
import {
    Elements,
    PaymentElement,
    useStripe,
    useElements
} from '@stripe/react-stripe-js';
import { useTheme } from '../context/ThemeContext';
import api from '../api/client';
import {
    X,
    Lock,
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    CreditCard,
    ArrowRight,
    Sparkles,
    Check
} from 'lucide-react';

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_51UH65GRpE7KpJGfyxZNYEQ0guwTUAPmTUCsxNzJFGR6246PW5t2HoPRxh5XYfOG8RffPP7QAgpaxXCezeZxY1Qbg00MdZoMi9c';
const stripePromise = loadStripe(stripeKey);

// -------------------------------------------------------------
// Interactive Sandbox Form (When Stripe external API is blocked or offline)
// -------------------------------------------------------------
function SandboxCardForm({ order, paymentIntentId, onSuccess }) {
    const { t } = useTranslation();
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');

    async function handleSandboxPay(e) {
        e.preventDefault();
        setIsProcessing(true);
        setError('');

        try {
            await api.post('/payments/charge', {
                payment_intent_id: paymentIntentId,
                payment_method: 'pm_card_visa',
            });
            onSuccess(order);
        } catch (err) {
            setError(err.message || t('payment.error_title'));
        } finally {
            setIsProcessing(false);
        }
    }

    return (
        <form onSubmit={handleSandboxPay} className="space-y-4">
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                    <span className="font-bold block">Sandbox Mode</span>
                    <span className="text-[11px] opacity-90">
                        {t('payment.secure_note')}
                    </span>
                </div>
            </div>

            {/* Simulated Card Graphic */}
            <div className="bg-gradient-to-tr from-slate-900 via-indigo-950 to-blue-900 text-white p-5 rounded-2xl shadow-xl border border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold tracking-widest text-slate-300">TEST VISA CARD</span>
                    <div className="w-8 h-6 rounded bg-amber-400/80 flex items-center justify-center font-bold text-[9px] text-slate-900">
                        CHIP
                    </div>
                </div>
                <div className="font-mono text-base tracking-widest text-slate-100 py-1">
                    4242 •••• •••• 4242
                </div>
                <div className="flex items-center justify-between text-xs text-slate-300 font-mono">
                    <div>
                        <span className="text-[9px] text-slate-400 block">CARD HOLDER</span>
                        <span className="font-bold">TEST CUSTOMER</span>
                    </div>
                    <div>
                        <span className="text-[9px] text-slate-400 block">EXPIRES</span>
                        <span className="font-bold">12 / 28</span>
                    </div>
                </div>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            <button
                type="submit"
                disabled={isProcessing}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer">
                <Lock className="w-4 h-4" />
                <span>
                    {isProcessing
                        ? t('payment.processing')
                        : t('payment.pay_button', { amount: parseFloat(order.total || 0).toFixed(2) })}
                </span>
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>{t('payment.secure_note')}</span>
            </div>
        </form>
    );
}

// -------------------------------------------------------------
// Official Stripe Elements Form
// -------------------------------------------------------------
function StripeElementsForm({ order, onSuccess, onFallbackToSandbox }) {
    const { t } = useTranslation();
    const stripe = useStripe();
    const elements = useElements();

    const [isProcessing, setIsProcessing] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    async function handleSubmit(e) {
        e.preventDefault();
        if (!stripe || !elements) return;

        setIsProcessing(true);
        setErrorMessage('');

        try {
            const { error, paymentIntent } = await stripe.confirmPayment({
                elements,
                confirmParams: {
                    return_url: window.location.origin + '/my-orders',
                },
                redirect: 'if_required',
            });

            if (error) {
                setErrorMessage(error.message || t('payment.error_title'));
                setIsProcessing(false);
                return;
            }

            if (paymentIntent && (paymentIntent.status === 'succeeded' || paymentIntent.status === 'processing')) {
                try {
                    await api.post('/payments/charge', {
                        payment_intent_id: paymentIntent.id,
                        payment_method: typeof paymentIntent.payment_method === 'string'
                            ? paymentIntent.payment_method
                            : 'pm_card_visa',
                    });
                } catch (backendErr) {
                    console.log('Backend charge sync notice:', backendErr);
                }

                onSuccess(order);
            } else {
                setErrorMessage('Payment did not complete. Status: ' + (paymentIntent?.status || 'unknown'));
            }
        } catch (err) {
            setErrorMessage(err.message || t('common.error'));
        } finally {
            setIsProcessing(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80">
                <PaymentElement id="payment-element" />
            </div>

            {errorMessage && (
                <div className="space-y-2">
                    <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                    </div>

                    <button
                        type="button"
                        onClick={onFallbackToSandbox}
                        className="w-full py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl transition cursor-pointer">
                        Sandbox Mode 🚀
                    </button>
                </div>
            )}

            <button
                type="submit"
                disabled={!stripe || !elements || isProcessing}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed">
                <Lock className="w-4 h-4" />
                <span>
                    {isProcessing
                        ? t('payment.processing')
                        : t('payment.pay_button', { amount: parseFloat(order.total || 0).toFixed(2) })}
                </span>
            </button>

            <div className="flex items-center justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{t('payment.secure_note')}</span>
                </div>
                <button
                    type="button"
                    onClick={onFallbackToSandbox}
                    className="text-blue-500 hover:underline cursor-pointer text-[10px]">
                    Sandbox
                </button>
            </div>
        </form>
    );
}

// -------------------------------------------------------------
// Main Payment Modal
// -------------------------------------------------------------
export default function PaymentModal({ order, isOpen, onClose, onPaymentSuccess }) {
    const { t } = useTranslation();
    const { isDark } = useTheme();

    const [clientSecret, setClientSecret] = useState('');
    const [paymentIntentId, setPaymentIntentId] = useState('');
    const [isSandbox, setIsSandbox] = useState(false);
    const [isLoadingSecret, setIsLoadingSecret] = useState(false);
    const [fetchError, setFetchError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (isOpen && order?.id) {
            setIsSuccess(false);
            setFetchError('');
            fetchPaymentIntent();
        }
    }, [isOpen, order?.id]);

    async function fetchPaymentIntent() {
        try {
            setIsLoadingSecret(true);
            setFetchError('');
            const res = await api.post('/payments/intent', {
                order_id: order.id,
                currency: 'usd',
            });

            if (res.client_secret) {
                setClientSecret(res.client_secret);
                setPaymentIntentId(res.id || `pi_${order.id}`);
                setIsSandbox(Boolean(res.is_sandbox || res.client_secret.startsWith('sandbox_secret_')));
            } else {
                setFetchError(res.message || 'فشل في استلام مفتاح جلسة الدفع');
            }
        } catch (err) {
            // If network fails completely, gracefully switch to Sandbox mode
            console.warn('Stripe network failed, switching to sandbox:', err);
            setClientSecret('sandbox_secret_local');
            setPaymentIntentId(`pi_sandbox_${order.id}`);
            setIsSandbox(true);
        } finally {
            setIsLoadingSecret(false);
        }
    }

    function handleSuccess() {
        setIsSuccess(true);
        if (onPaymentSuccess) {
            onPaymentSuccess(order);
        }
    }

    if (!isOpen || !order) return null;

    const appearance = {
        theme: isDark ? 'night' : 'stripe',
        variables: {
            colorPrimary: '#2563eb',
            borderRadius: '12px',
            fontFamily: 'system-ui, sans-serif',
        },
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="fixed inset-0" onClick={isSuccess ? undefined : onClose} />

            <div className="relative w-full max-w-lg bg-white dark:bg-[#1f2335] border border-slate-200 dark:border-[#292e42] rounded-3xl shadow-2xl overflow-hidden z-10 flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#292e42] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                            <CreditCard className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5]">
                                {isSandbox ? `${t('payment.modal_title')} (Sandbox)` : t('payment.modal_title')}
                            </h2>
                            <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                {t('payment.modal_subtitle')}
                            </p>
                        </div>
                    </div>

                    {!isSuccess && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="p-1.5 text-slate-400 dark:text-[#565f89] hover:text-slate-700 dark:hover:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] rounded-xl transition cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>

                {/* Content */}
                <div className="p-5 sm:p-6 overflow-y-auto">
                    {/* Order summary card */}
                    <div className="mb-5 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#16161e] border border-slate-100 dark:border-[#292e42] flex items-center justify-between text-xs">
                        <div>
                            <span className="text-slate-400 dark:text-[#565f89] block text-[10px]">
                                {t('payment.order_number')}
                            </span>
                            <span className="font-extrabold text-slate-800 dark:text-[#c0caf5]">
                                #{order.id}
                            </span>
                        </div>
                        <div className="text-end">
                            <span className="text-slate-400 dark:text-[#565f89] block text-[10px]">
                                {t('payment.amount_to_pay')}
                            </span>
                            <span className="text-base font-black text-emerald-600 dark:text-[#9ece6a]">
                                ${parseFloat(order.total || 0).toFixed(2)}
                            </span>
                        </div>
                    </div>

                    {isSuccess ? (
                        <div className="text-center py-6 space-y-4">
                            <div className="w-16 h-16 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
                                <CheckCircle2 className="w-10 h-10" />
                            </div>
                            <div>
                                <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                                    {t('payment.success_title')}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                                    {t('payment.success_desc')}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-2 mx-auto cursor-pointer">
                                <span>{t('payment.view_orders')}</span>
                                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                            </button>
                        </div>
                    ) : isLoadingSecret ? (
                        <div className="py-12 text-center">
                            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                {t('cart.checkout_loading')}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">Stripe Payment Gateway</p>
                        </div>
                    ) : fetchError ? (
                        <div className="py-6 space-y-3">
                            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs">
                                <p className="font-bold mb-1">⚠️ {t('payment.error_title')}</p>
                                <p>{fetchError}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setFetchError('');
                                    setIsSandbox(true);
                                    setPaymentIntentId(`pi_sandbox_${order.id}`);
                                }}
                                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer">
                                Sandbox Mode
                            </button>
                        </div>
                    ) : isSandbox ? (
                        <SandboxCardForm
                            order={order}
                            paymentIntentId={paymentIntentId}
                            onSuccess={handleSuccess}
                        />
                    ) : clientSecret ? (
                        <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
                            <StripeElementsForm
                                order={order}
                                onSuccess={handleSuccess}
                                onFallbackToSandbox={() => setIsSandbox(true)}
                            />
                        </Elements>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
