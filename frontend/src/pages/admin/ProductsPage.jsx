import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import Toast from '../../components/Toast';
import { translateApiError } from '../../utils/notify';
import { localizeCategory, localizeProduct } from '../../utils/catalogI18n';
import {
    Package,
    Plus,
    Search,
    Edit2,
    Trash2,
    CheckCircle,
    AlertCircle,
    X,
    Filter,
    ChevronRight,
    ChevronLeft
} from 'lucide-react';

export default function ProductsPage() {
    const { t, i18n } = useTranslation();
    const isArabic = (i18n.language || 'ar').startsWith('ar');
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);

    function showToast(type, message) {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4500);
    }

    // Filters & Pagination
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        stock: 10,
        category_id: '',
        description: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');

    // Fetch categories on mount
    useEffect(() => {
        async function fetchCategories() {
            try {
                const res = await api.get('/categories', { all: 1 });
                const list = Array.isArray(res) ? res : res.data || [];
                setCategories(list);
            } catch (err) {
                console.error('Failed to load categories:', err);
            }
        }
        fetchCategories();
    }, []);

    // Fetch products whenever page, search, or selectedCategory changes
    async function fetchProducts() {
        try {
            setLoading(true);
            setError(null);
            const params = {
                page,
                per_page: 10,
            };
            if (search) params.search = search;
            if (selectedCategory) params.category_id = selectedCategory;

            const res = await api.get('/products', params);
            setProducts(res.data || []);
            setTotalPages(res.last_page || 1);
            setTotalItems(res.total || 0);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    // Instant client-side filtering on every keystroke
    const filteredProducts = products.filter((prod) => {
        const name = (prod.name || '').toLowerCase();
        const desc = (prod.description || '').toLowerCase();
        const q = search.toLowerCase();
        const matchesSearch = !q || name.includes(q) || desc.includes(q);
        const matchesCategory = !selectedCategory || String(prod.category_id) === String(selectedCategory);
        return matchesSearch && matchesCategory;
    });

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchProducts();
        }, 300);

        return () => clearTimeout(timer);
    }, [search, page, selectedCategory]);

    function openAddModal() {
        setEditingProduct(null);
        setFormData({
            name: '',
            price: '',
            stock: 10,
            category_id: categories.length > 0 ? categories[0].id : '',
            description: '',
        });
        setModalError('');
        setIsModalOpen(true);
    }

    function openEditModal(prod) {
        setEditingProduct(prod);
        setFormData({
            name: prod.name,
            price: prod.price,
            stock: prod.stock ?? 0,
            category_id: prod.category_id || (categories.length > 0 ? categories[0].id : ''),
            description: prod.description || '',
        });
        setModalError('');
        setIsModalOpen(true);
    }

    async function handleFormSubmit(e) {
        e.preventDefault();
        setModalError('');
        setSubmitting(true);

        try {
            const payload = {
                name: formData.name,
                price: parseFloat(formData.price),
                stock: parseInt(formData.stock, 10),
                category_id: parseInt(formData.category_id, 10),
                description: formData.description,
            };

            if (editingProduct) {
                await api.put(`/products/${editingProduct.id}`, payload);
                showToast('success', t('notifications.product_saved'));
            } else {
                await api.post('/products', payload);
                showToast('success', t('notifications.product_saved'));
            }

            setIsModalOpen(false);
            fetchProducts();
        } catch (err) {
            setModalError(translateApiError(err));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id, name) {
        if (!window.confirm(`${t('admin.products.delete_confirm')} (${name})`)) {
            return;
        }

        try {
            await api.delete(`/products/${id}`);
            showToast('success', t('notifications.product_deleted'));
            fetchProducts();
        } catch (err) {
            showToast('error', translateApiError(err));
        }
    }

    async function handleToggleStock(prod) {
        try {
            const newStock = prod.stock > 0 ? 0 : 25;
            await api.put(`/products/${prod.id}`, { stock: newStock });
            setProducts((prev) =>
                prev.map((p) => (p.id === prod.id ? { ...p, stock: newStock } : p))
            );
            showToast('success', t('notifications.product_saved'));
        } catch (err) {
            showToast('error', translateApiError(err));
        }
    }

    const PrevArrow = isArabic ? ChevronRight : ChevronLeft;
    const NextArrow = isArabic ? ChevronLeft : ChevronRight;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#c0caf5] tracking-tight flex items-center gap-2.5">
                        <Package className="w-6 h-6 text-blue-600 dark:text-[#7aa2f7]" />
                        <span>{t('admin.products.title')}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-[#565f89] mt-1">
                        {t('admin.products.subtitle')}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition cursor-pointer">
                    <Plus className="w-4 h-4" />
                    <span>{t('admin.products.add_btn')}</span>
                </button>
            </div>

            <Toast toast={toast} onClose={() => setToast(null)} />

            {/* Error banner */}
            {error && (
                <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-4 rounded-2xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f7768e]" />
                    <span>{error}</span>
                </div>
            )}

            {/* Filter bar */}
            <div className="bg-white dark:bg-[#1f2335] p-4 rounded-2xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="relative w-full md:max-w-md">
                    <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder={t('admin.products.search_placeholder')}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#1a1b26] text-slate-900 dark:text-[#c0caf5]"
                    />
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 w-full md:w-auto">
                        <Filter className="w-4 h-4 text-slate-400 dark:text-[#565f89] shrink-0" />
                        <select
                            value={selectedCategory}
                            onChange={(e) => {
                                setSelectedCategory(e.target.value);
                                setPage(1);
                            }}
                            className="w-full md:w-48 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#1a1b26] text-slate-900 dark:text-[#c0caf5]">
                            <option value="">{t('admin.products.all_categories')}</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {localizeCategory(cat.name, i18n.language)}
                                </option>
                            ))}
                        </select>
                    </div>

                    <span className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1b26] text-slate-600 dark:text-[#9aa5ce] border border-slate-200 dark:border-[#292e42] whitespace-nowrap">
                        {t('store.showing_count')} {filteredProducts.length}
                    </span>
                </div>
            </div>

            {/* Products Table */}
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-16 text-center">
                        <div className="w-10 h-10 border-4 border-blue-600 dark:border-[#7aa2f7] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400 dark:text-[#565f89] font-semibold">{t('common.loading')}</p>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-start border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 dark:bg-[#1a1b26]/80 border-b border-slate-200 dark:border-[#292e42] text-[11px] font-bold text-slate-500 dark:text-[#565f89] uppercase tracking-wider">
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.table_image')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.table_name')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.table_category')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.table_price')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.table_stock')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.products.stock_status')}</th>
                                    <th className="py-3.5 px-4 text-center">{t('admin.products.table_actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#292e42] text-xs">
                                {filteredProducts.map((prod) => (
                                    <tr key={prod.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1a1b26]/50 transition">
                                        <td className="py-3 px-4">
                                            <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-[#16161e] border border-slate-200 dark:border-[#292e42] flex items-center justify-center overflow-hidden">
                                                {prod.image_url ? (
                                                    <img
                                                        src={prod.image_url}
                                                        alt={prod.name}
                                                        className="w-full h-full object-contain p-1"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <Package className="w-5 h-5 text-slate-300 dark:text-[#565f89]" />
                                                )}
                                            </div>
                                        </td>

                                        <td className="py-3 px-4">
                                            <p className="font-bold text-slate-900 dark:text-[#c0caf5]">{localizeProduct(prod, i18n.language).name}</p>
                                            <p className="text-[10px] text-slate-400 dark:text-[#565f89] font-mono">#{prod.id}</p>
                                        </td>

                                        <td className="py-3 px-4">
                                            <span className="inline-block px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-[#1a1b26] text-slate-700 dark:text-[#9aa5ce] border border-slate-200 dark:border-[#292e42] text-[11px] font-semibold">
                                                {localizeCategory(prod.category?.name, i18n.language) || '---'}
                                            </span>
                                        </td>

                                        <td className="py-3 px-4 font-bold text-emerald-600 dark:text-[#73daca] text-sm">
                                            ${parseFloat(prod.price).toFixed(2)}
                                        </td>

                                        <td className="py-3 px-4 font-semibold text-slate-700 dark:text-[#c0caf5]">
                                            {prod.stock ?? 0}
                                        </td>

                                        <td className="py-3 px-4">
                                            <button
                                                type="button"
                                                onClick={() => handleToggleStock(prod)}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                                                    prod.stock > 0
                                                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-[#73daca] border-emerald-500/20 hover:bg-emerald-500/20'
                                                        : 'bg-rose-500/10 text-rose-600 dark:text-[#f7768e] border-rose-500/20 hover:bg-rose-500/20'
                                                }`}>
                                                <span
                                                    className={`w-1.5 h-1.5 rounded-full ${
                                                        prod.stock > 0 ? 'bg-emerald-500 dark:bg-[#73daca]' : 'bg-rose-500 dark:bg-[#f7768e]'
                                                    }`}
                                                />
                                                <span>{prod.stock > 0 ? t('admin.products.in_stock') : t('admin.products.out_of_stock')}</span>
                                            </button>
                                        </td>

                                        <td className="py-3 px-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(prod)}
                                                    title={t('admin.products.edit')}
                                                    className="p-2 text-blue-600 dark:text-[#7aa2f7] hover:bg-blue-50 dark:hover:bg-[#1a1b26] rounded-xl transition cursor-pointer">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(prod.id, prod.name)}
                                                    title={t('admin.products.delete')}
                                                    className="p-2 text-rose-500 dark:text-[#f7768e] hover:bg-rose-50 dark:hover:bg-[#1a1b26] rounded-xl transition cursor-pointer">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="p-16 text-center">
                        <Package className="w-12 h-12 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                        <h3 className="font-bold text-sm text-slate-700 dark:text-[#c0caf5]">{t('admin.products.no_products')}</h3>
                    </div>
                )}

                {/* Pagination footer */}
                {totalPages > 1 && (
                    <div className="p-4 bg-slate-50 dark:bg-[#1a1b26] border-t border-slate-200 dark:border-[#292e42] flex items-center justify-between">
                        <span className="text-xs text-slate-500 dark:text-[#565f89]">
                            {page} / {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                                disabled={page === 1}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-white dark:bg-[#1f2335] text-xs font-bold text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] disabled:opacity-40 transition flex items-center gap-1 cursor-pointer">
                                <PrevArrow className="w-3.5 h-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                                disabled={page === totalPages}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[#292e42] bg-white dark:bg-[#1f2335] text-xs font-bold text-slate-700 dark:text-[#c0caf5] hover:bg-slate-100 dark:hover:bg-[#24283b] disabled:opacity-40 transition flex items-center gap-1 cursor-pointer">
                                <NextArrow className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal for Add / Edit Product */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-white dark:bg-[#1f2335] w-full max-w-lg rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xl p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-150 text-slate-900 dark:text-[#c0caf5]">
                        {/* Close button */}
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-5 end-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-[#7aa2f7] flex items-center justify-center">
                                <Package className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-[#c0caf5]">
                                    {editingProduct ? t('admin.products.modal_edit_title') : t('admin.products.modal_add_title')}
                                </h2>
                                <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                    {t('admin.products.subtitle')}
                                </p>
                            </div>
                        </div>

                        {modalError && (
                            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-[#f7768e] p-3 rounded-xl text-xs font-bold mb-4">
                                ⚠️ {modalError}
                            </div>
                        )}

                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('admin.products.name_label')}:
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                        {t('admin.products.price_label')}:
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        min="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                        {t('admin.products.stock_label')}:
                                    </label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('admin.products.category_label')}:
                                </label>
                                <select
                                    required
                                    value={formData.category_id}
                                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]">
                                    {categories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('admin.products.desc_label')}:
                                </label>
                                <textarea
                                    rows="3"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5] resize-none"
                                />
                            </div>

                            <div className="pt-2 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs font-bold text-slate-600 dark:text-[#9aa5ce] hover:bg-slate-50 dark:hover:bg-[#16161e] transition cursor-pointer">
                                    {t('common.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2 cursor-pointer">
                                    {submitting ? (
                                        <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <span>{editingProduct ? t('admin.products.save') : t('admin.products.create')}</span>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
