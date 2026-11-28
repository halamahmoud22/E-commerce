import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Truck,
    ShieldCheck,
    Award,
    Headphones,
    Mail,
    MapPin,
    CheckCircle,
    Send
} from 'lucide-react';

export default function Footer() {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);

    function handleSubscribe(e) {
        e.preventDefault();
        if (!email.trim()) return;
        setSubscribed(true);
        setEmail('');
        setTimeout(() => setSubscribed(false), 4000);
    }

    const trustItems = [
        {
            icon: Truck,
            title: t('footer.trust_shipping_title'),
            desc: t('footer.trust_shipping_desc'),
            color: 'text-blue-600 dark:text-[#7aa2f7] bg-blue-50 dark:bg-[#7aa2f7]/10',
        },
        {
            icon: ShieldCheck,
            title: t('footer.trust_payment_title'),
            desc: t('footer.trust_payment_desc'),
            color: 'text-emerald-600 dark:text-[#9ece6a] bg-emerald-50 dark:bg-[#9ece6a]/10',
        },
        {
            icon: Award,
            title: t('footer.trust_warranty_title'),
            desc: t('footer.trust_warranty_desc'),
            color: 'text-purple-600 dark:text-[#bb9af7] bg-purple-50 dark:bg-[#bb9af7]/10',
        },
        {
            icon: Headphones,
            title: t('footer.trust_support_title'),
            desc: t('footer.trust_support_desc'),
            color: 'text-amber-600 dark:text-[#e0af68] bg-amber-50 dark:bg-[#e0af68]/10',
        },
    ];

    return (
        <footer className="mt-16 border-t border-slate-200/80 dark:border-[#292e42] bg-white dark:bg-[#1a1b26] text-slate-600 dark:text-[#9aa5ce] transition-colors">
            {/* Trust Badges Strip */}
            <div className="border-b border-slate-100 dark:border-[#292e42]">
                <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {trustItems.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div key={idx} className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#c0caf5]">
                                        {item.title}
                                    </h4>
                                    <p className="text-[11px] text-slate-500 dark:text-[#565f89]">
                                        {item.desc}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Main Footer Columns */}
            <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
                {/* Brand Column */}
                <div className="lg:col-span-4 space-y-4">
                    <Link to="/" className="inline-flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#2e7de9] to-[#9854f1] dark:from-[#7aa2f7] dark:to-[#bb9af7] flex items-center justify-center text-white dark:text-[#16161e] font-serif font-bold text-xl leading-none shadow-sm">
                            B
                        </div>
                        <span className="font-extrabold text-lg text-slate-900 dark:text-[#c0caf5]">
                            {t('nav.brand')}
                        </span>
                    </Link>

                    <p className="text-xs sm:text-sm leading-relaxed text-slate-500 dark:text-[#9aa5ce] max-w-sm">
                        {t('footer.about_desc')}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-500 dark:text-[#565f89] pt-1">
                        <div className="flex items-center gap-2">
                            <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-[#7aa2f7]" />
                            <span>support@bazaar.store</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-[#7aa2f7]" />
                            <span>Amman • Dubai • Riyadh</span>
                        </div>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="lg:col-span-2 space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#c0caf5] uppercase tracking-wider">
                        {t('footer.quick_links')}
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm">
                        <li>
                            <Link to="/" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('nav.home')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/wishlist" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('nav.wishlist')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/my-orders" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('nav.my_orders')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/profile" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('nav.profile')}
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Customer Service */}
                <div className="lg:col-span-2 space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#c0caf5] uppercase tracking-wider">
                        {t('footer.customer_service')}
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm">
                        <li>
                            <Link to="/my-orders" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('footer.shipping_policy')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/my-orders" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('footer.return_policy')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/profile" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('footer.privacy_policy')}
                            </Link>
                        </li>
                        <li>
                            <Link to="/" className="hover:text-blue-600 dark:hover:text-[#7aa2f7] transition-colors">
                                {t('footer.terms')}
                            </Link>
                        </li>
                    </ul>
                </div>

                {/* Newsletter */}
                <div className="lg:col-span-4 space-y-3">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#c0caf5] uppercase tracking-wider">
                        {t('footer.newsletter_title')}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#9aa5ce] leading-relaxed">
                        {t('footer.newsletter_desc')}
                    </p>

                    <form onSubmit={handleSubscribe} className="flex items-center gap-2 pt-1">
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('footer.newsletter_placeholder')}
                            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-slate-50 dark:bg-[#16161e] text-xs text-slate-900 dark:text-[#c0caf5] placeholder:text-slate-400 dark:placeholder:text-[#565f89] focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7]"
                        />
                        <button
                            type="submit"
                            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer">
                            <Send className="w-3.5 h-3.5" />
                            <span>{t('footer.newsletter_btn')}</span>
                        </button>
                    </form>

                    {subscribed && (
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-[#9ece6a] pt-1">
                            <CheckCircle className="w-4 h-4 shrink-0" />
                            <span>{t('footer.newsletter_success')}</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Copyright & Payment Methods */}
            <div className="border-t border-slate-100 dark:border-[#292e42] bg-slate-50/70 dark:bg-[#16161e]/80">
                <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-[#565f89]">
                    <p className="font-semibold">{t('footer.rights')}</p>

                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#1f2335] border border-slate-200 dark:border-[#292e42] font-mono text-[10px] font-bold text-slate-700 dark:text-[#c0caf5]">
                            VISA
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#1f2335] border border-slate-200 dark:border-[#292e42] font-mono text-[10px] font-bold text-slate-700 dark:text-[#c0caf5]">
                            MASTERCARD
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-white dark:bg-[#1f2335] border border-slate-200 dark:border-[#292e42] font-mono text-[10px] font-bold text-blue-600 dark:text-[#7aa2f7]">
                            Stripe
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
