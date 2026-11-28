import { useState, useEffect, useRef, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import { localizeCategory, localizeProduct } from '../../utils/catalogI18n';
import CouponBox from '../../components/CouponBox';
import ProductCard from '../../components/ProductCard';
import ProductDetailModal from '../../components/ProductDetailModal';
import {
    Search,
    Package,
    SlidersHorizontal,
    Loader2,
    CheckCircle2
} from 'lucide-react';

export default function StorePage() {
    const { t, i18n } = useTranslation();
    const { openAuthModal } = useOutletContext() || {};

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [search, setSearch] = useState('');

    // Lazy load state
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    // Product Quick View modal state
    const [detailProduct, setDetailProduct] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    // Sentinel ref for infinite scroll
    const observerRef = useRef(null);

    // Fetch categories dynamically from Laravel
    useEffect(() => {
        async function fetchCats() {
            try {
                const res = await api.get('/categories', { all: 1 });
                const list = Array.isArray(res) ? res : res.data || [];
                setCategories(list);
            } catch (err) {
                console.error('Failed to load categories:', err);
            }
        }
        fetchCats();
    }, []);

    // Initial fetch or filter reset
    const fetchInitialProducts = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const params = {
                page: 1,
                per_page: 8,
            };
            if (search) params.search = search;
            if (selectedCategory) params.category_id = selectedCategory;

            const res = await api.get('/products', params);
            const items = res.data || [];
            setProducts(items);
            setPage(1);
            setTotalItems(res.total || items.length);
            setHasMore((res.current_page || 1) < (res.last_page || 1));
        } catch (err) {
            setError(err.message || 'فشل في تحميل المنتجات من السيرفر');
        } finally {
            setIsLoading(false);
        }
    }, [search, selectedCategory]);

    // Debounced search / category fetch
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchInitialProducts();
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchInitialProducts]);

    // Load next page of products (Lazy load / stream)
    const loadMoreProducts = useCallback(async () => {
        if (!hasMore || isLoadingMore || isLoading) return;

        try {
            setIsLoadingMore(true);
            const nextPage = page + 1;
            const params = {
                page: nextPage,
                per_page: 8,
            };
            if (search) params.search = search;
            if (selectedCategory) params.category_id = selectedCategory;

            const res = await api.get('/products', params);
            const newItems = res.data || [];

            setProducts((prev) => {
                // Deduplicate items by ID
                const existingIds = new Set(prev.map((p) => p.id));
                const filteredNew = newItems.filter((p) => !existingIds.has(p.id));
                return [...prev, ...filteredNew];
            });

            setPage(nextPage);
            setHasMore((res.current_page || nextPage) < (res.last_page || nextPage));
        } catch (err) {
            console.error('Failed to load more products:', err);
        } finally {
            setIsLoadingMore(false);
        }
    }, [hasMore, isLoadingMore, isLoading, page, search, selectedCategory]);

    // Intersection Observer for auto-triggering lazy load when scrolling near bottom
    useEffect(() => {
        const target = observerRef.current;
        if (!target) return;

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasMore && !isLoading && !isLoadingMore) {
                    loadMoreProducts();
                }
            },
            { threshold: 0.2, rootMargin: '100px' }
        );

        observer.observe(target);
        return () => observer.disconnect();
    }, [hasMore, isLoading, isLoadingMore, loadMoreProducts]);

    // Live client-side filtering on keystroke for 0ms delay
    const filteredProducts = products.filter((product) => {
        const rawTitle = (product.name || product.title || '').toLowerCase();
        const localizedTitle = localizeProduct(product, i18n.language).name.toLowerCase();
        const q = search.toLowerCase();
        const matchesSearch = !q || rawTitle.includes(q) || localizedTitle.includes(q);
        const matchesCategory =
            !selectedCategory ||
            selectedCategory === 'الكل' ||
            selectedCategory === 'All' ||
            String(product.category_id) === String(selectedCategory) ||
            product.category?.name === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    function handleOpenDetail(prod) {
        setDetailProduct(prod);
        setIsDetailOpen(true);
    }

    return (
        <div className="space-y-7">
            {/* Minimalist Coupon Banner */}
            <CouponBox />

            {/* Search Toolbar & Result Count */}
            <div className="bg-white dark:bg-[#1f2335] p-3.5 sm:p-4 rounded-2xl border border-slate-200/90 dark:border-[#292e42] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 transition-colors">
                <div className="relative w-full sm:max-w-md">
                    <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder={t('store.search_placeholder')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full ps-10 pe-4 py-2 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-[#7aa2f7] bg-slate-50/70 dark:bg-[#16161e] text-slate-800 dark:text-[#c0caf5] placeholder:text-slate-400 dark:placeholder:text-[#565f89] transition-colors"
                    />
                </div>

                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-[#9aa5ce]">
                    <SlidersHorizontal className="w-3.5 h-3.5 opacity-70" />
                    <span>{t('store.showing_count')}</span>
                    <span className="px-2 py-0.5 bg-slate-100 dark:bg-[#24283b] rounded-md text-slate-800 dark:text-[#c0caf5] font-bold">
                        {filteredProducts.length} {t('store.products_suffix')}
                    </span>
                </div>
            </div>

            {/* Categories Scrollable Bar */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
                <button
                    type="button"
                    onClick={() => setSelectedCategory('')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === ''
                            ? 'bg-blue-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] shadow-xs'
                            : 'bg-white dark:bg-[#1f2335] text-slate-600 dark:text-[#9aa5ce] border border-slate-200/80 dark:border-[#292e42] hover:bg-slate-50 dark:hover:bg-[#24283b]'
                    }`}>
                    {t('store.all_categories')}
                </button>
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                            String(selectedCategory) === String(cat.id)
                                ? 'bg-blue-600 dark:bg-[#7aa2f7] text-white dark:text-[#16161e] shadow-xs'
                                : 'bg-white dark:bg-[#1f2335] text-slate-600 dark:text-[#9aa5ce] border border-slate-200/80 dark:border-[#292e42] hover:bg-slate-50 dark:hover:bg-[#24283b]'
                        }`}>
                        {localizeCategory(cat.name, i18n.language)}
                    </button>
                ))}
            </div>

            {/* Products Grid (Lazy Stream) */}
            {isLoading ? (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/80 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <Loader2 className="w-8 h-8 text-blue-600 dark:text-[#7aa2f7] animate-spin mx-auto mb-3" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">
                        {t('store.loading')}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89]">{t('store.please_wait')}</p>
                </div>
            ) : error ? (
                <div className="bg-rose-50 dark:bg-[#f7768e]/10 border border-rose-200 dark:border-[#f7768e]/30 rounded-3xl p-8 text-center text-rose-700 dark:text-[#f7768e]">
                    <span className="text-3xl block mb-2">⚠️</span>
                    <h3 className="font-bold text-sm mb-1">حدث خطأ في تحميل البيانات</h3>
                    <p className="text-xs opacity-90">{error}</p>
                </div>
            ) : filteredProducts.length > 0 ? (
                <div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-7">
                        {filteredProducts.map((item) => (
                            <ProductCard
                                key={item.id}
                                product={item}
                                onOpenAuth={openAuthModal}
                                onViewDetails={handleOpenDetail}
                            />
                        ))}
                    </div>

                    {/* Lazy Display Bottom Sentinel / Load More Controls */}
                    <div ref={observerRef} className="mt-8 flex flex-col items-center justify-center space-y-3 py-4">
                        {/* Status bar */}
                        <div className="text-xs font-medium text-slate-400 dark:text-[#565f89]">
                            {t('store.showing_of', {
                                loaded: filteredProducts.length,
                                total: totalItems || filteredProducts.length,
                            })}
                        </div>

                        {hasMore ? (
                            <button
                                type="button"
                                onClick={loadMoreProducts}
                                disabled={isLoadingMore}
                                className="px-6 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-white dark:bg-[#1f2335] text-slate-700 dark:text-[#c0caf5] hover:bg-slate-50 dark:hover:bg-[#24283b] text-xs font-bold shadow-2xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50">
                                {isLoadingMore ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-[#7aa2f7]" />
                                        <span>{t('store.loading_more')}</span>
                                    </>
                                ) : (
                                    <span>{t('store.load_more')}</span>
                                )}
                            </button>
                        ) : (
                            <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-[#565f89] pt-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-[#9ece6a]" />
                                <span>{t('store.all_loaded')}</span>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-slate-200/80 dark:border-[#292e42] p-16 text-center shadow-xs">
                    <Package className="w-10 h-10 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                    <h3 className="text-sm font-bold text-slate-800 dark:text-[#c0caf5] mb-1">
                        {t('store.empty_title')}
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-[#565f89]">{t('store.empty_desc')}</p>
                </div>
            )}

            {/* Product Detail Pop-up Modal */}
            <ProductDetailModal
                product={detailProduct}
                isOpen={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                onOpenAuth={openAuthModal}
            />
        </div>
    );
}
