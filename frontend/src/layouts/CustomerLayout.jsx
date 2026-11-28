import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import CustomerNavbar from '../components/CustomerNavbar';
import CartDrawer from '../components/CartDrawer';
import AuthModal from '../components/AuthModal';
import Footer from '../components/Footer';

export default function CustomerLayout() {
    const [authModalOpen, setAuthModalOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#f0f1f4] dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] flex flex-col justify-between transition-colors">
            <div>
                {/* Minimalist Topbar */}
                <CustomerNavbar onOpenAuth={() => setAuthModalOpen(true)} />

                {/* Main Content Area */}
                <main className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-6 w-full">
                    <Outlet context={{ openAuthModal: () => setAuthModalOpen(true) }} />
                </main>
            </div>

            {/* Slide-over Cart Drawer */}
            <CartDrawer />

            {/* Login / Register Pop-up Modal */}
            <AuthModal
                isOpen={authModalOpen}
                onClose={() => setAuthModalOpen(false)}
            />

            {/* Storefront Footer */}
            <Footer />
        </div>
    );
}
