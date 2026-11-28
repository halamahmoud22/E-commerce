import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const CartWishlistContext = createContext(null);

export function CartWishlistProvider({ children }) {
    const { token } = useAuth();

    // Cart state
    const [cartItems, setCartItems] = useState([]);
    const [cartTotal, setCartTotal] = useState(0);
    const [cartCount, setCartCount] = useState(0);
    const [isCartLoading, setIsCartLoading] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);

    // Wishlist state
    const [wishlistIds, setWishlistIds] = useState(new Set());
    const [wishlistItems, setWishlistItems] = useState([]);
    const [isWishlistLoading, setIsWishlistLoading] = useState(false);

    // Fetch Cart & Wishlist from Laravel when user logs in
    useEffect(() => {
        if (!token) {
            setCartItems([]);
            setCartTotal(0);
            setCartCount(0);
            setWishlistIds(new Set());
            setWishlistItems([]);
            return;
        }

        fetchCart();
        fetchWishlist();
    }, [token]);

    // -------------------------------------------------------------
    // Cart Methods
    // -------------------------------------------------------------
    async function fetchCart() {
        if (!token) return;
        try {
            setIsCartLoading(true);
            const res = await api.get('/cart');
            setCartItems(res.data || []);
            setCartTotal(res.total || 0);
            setCartCount(res.count || 0);
        } catch (err) {
            console.error('Failed to fetch cart:', err);
        } finally {
            setIsCartLoading(false);
        }
    }

    async function addToCart(productId, quantity = 1) {
        if (!token) {
            throw new Error('AUTH_REQUIRED');
        }

        try {
            await api.post('/cart', { product_id: productId, quantity });
            await fetchCart();
            setIsCartOpen(true);
        } catch (err) {
            throw err;
        }
    }

    async function updateCartQuantity(cartId, newQuantity) {
        if (newQuantity <= 0) {
            await removeFromCart(cartId);
            return;
        }

        try {
            await api.put(`/cart/${cartId}`, { quantity: newQuantity });
            await fetchCart();
        } catch (err) {
            throw err;
        }
    }

    async function removeFromCart(cartId) {
        try {
            await api.delete(`/cart/${cartId}`);
            await fetchCart();
        } catch (err) {
            throw err;
        }
    }

    async function clearCart() {
        try {
            await api.delete('/cart');
            await fetchCart();
        } catch (err) {
            throw err;
        }
    }

    async function checkout() {
        try {
            const res = await api.post('/orders');
            await fetchCart();
            setIsCartOpen(false);
            return res.data;
        } catch (err) {
            throw err;
        }
    }

    // -------------------------------------------------------------
    // Wishlist Methods
    // -------------------------------------------------------------
    async function fetchWishlist() {
        if (!token) return;
        try {
            setIsWishlistLoading(true);
            const [itemsRes, idsRes] = await Promise.all([
                api.get('/wishlist').catch(() => ({ data: [] })),
                api.get('/wishlist/ids').catch(() => ({ data: [] })),
            ]);

            setWishlistItems(itemsRes.data || []);
            setWishlistIds(new Set(idsRes.data || []));
        } catch (err) {
            console.error('Failed to fetch wishlist:', err);
        } finally {
            setIsWishlistLoading(false);
        }
    }

    async function toggleWishlist(product) {
        if (!token) {
            throw new Error('AUTH_REQUIRED');
        }

        const isFavorited = wishlistIds.has(product.id);

        try {
            if (isFavorited) {
                await api.delete(`/wishlist/${product.id}`);
                setWishlistIds((prev) => {
                    const next = new Set(prev);
                    next.delete(product.id);
                    return next;
                });
                setWishlistItems((prev) => prev.filter((p) => p.id !== product.id));
            } else {
                await api.post('/wishlist', { product_id: product.id });
                setWishlistIds((prev) => new Set([...prev, product.id]));
                setWishlistItems((prev) => [product, ...prev]);
            }
        } catch (err) {
            throw err;
        }
    }

    const value = {
        cartItems,
        cartTotal,
        cartCount,
        isCartLoading,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        checkout,
        fetchCart,

        wishlistIds,
        wishlistItems,
        isWishlistLoading,
        toggleWishlist,
        fetchWishlist,
    };

    return (
        <CartWishlistContext.Provider value={value}>
            {children}
        </CartWishlistContext.Provider>
    );
}

export function useCartWishlist() {
    const context = useContext(CartWishlistContext);
    if (!context) {
        throw new Error('useCartWishlist must be used within a CartWishlistProvider');
    }
    return context;
}
