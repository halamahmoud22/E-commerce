import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../../api/client';
import Toast from '../../components/Toast';
import { translateApiError } from '../../utils/notify';
import { localizeCategory } from '../../utils/catalogI18n';
import {
    Tags,
    Plus,
    Search,
    Edit2,
    Trash2,
    CheckCircle,
    AlertCircle,
    X,
    Package
} from 'lucide-react';

export default function CategoriesPage() {
    const { t, i18n } = useTranslation();
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);

    function showToast(type, message) {
        setToast({ type, message });
        setTimeout(() => setToast(null), 4500);
    }

    const [search, setSearch] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');

    async function fetchCategories() {
        try {
            setLoading(true);
            setError(null);
            const params = { all: 1 };
            if (search) params.search = search;
            const res = await api.get('/categories', params);
            const list = Array.isArray(res) ? res : res.data || [];
            setCategories(list);
        } catch (err) {
            setError(err.message || t('common.error'));
        } finally {
            setLoading(false);
        }
    }

    const filteredCategories = categories.filter((cat) => {
        const catName = (cat.name || '').toLowerCase();
        const catSlug = (cat.slug || '').toLowerCase();
        const q = search.toLowerCase();
        return !q || catName.includes(q) || catSlug.includes(q);
    });

    useEffect(() => {
        fetchCategories();
    }, []);

    function openAddModal() {
        setEditingCategory(null);
        setName('');
        setSlug('');
        setModalError('');
        setIsModalOpen(true);
    }

    function openEditModal(cat) {
        setEditingCategory(cat);
        setName(cat.name);
        setSlug(cat.slug || '');
        setModalError('');
        setIsModalOpen(true);
    }

    async function handleFormSubmit(e) {
        e.preventDefault();
        setModalError('');
        setSubmitting(true);

        try {
            const payload = { name, slug };
            if (editingCategory) {
                await api.put(`/categories/${editingCategory.id}`, payload);
                showToast('success', t('notifications.category_saved'));
            } else {
                await api.post('/categories', payload);
                showToast('success', t('notifications.category_saved'));
            }

            setIsModalOpen(false);
            fetchCategories();
        } catch (err) {
            setModalError(translateApiError(err));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleDelete(id, catName) {
        if (!window.confirm(`${t('admin.categories.delete_confirm')} (${catName})`)) {
            return;
        }

        try {
            await api.delete(`/categories/${id}`);
            showToast('success', t('notifications.category_deleted'));
            fetchCategories();
        } catch (err) {
            showToast('error', translateApiError(err));
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-[#c0caf5] tracking-tight flex items-center gap-2.5">
                        <Tags className="w-6 h-6 text-purple-600 dark:text-[#bb9af7]" />
                        <span>{t('admin.categories.title')}</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-[#565f89] mt-1">
                        {t('admin.categories.subtitle')}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={openAddModal}
                    className="flex items-center gap-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 dark:bg-[#bb9af7] dark:hover:bg-[#c9b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition cursor-pointer">
                    <Plus className="w-4 h-4" />
                    <span>{t('admin.categories.add_btn')}</span>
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

            {/* Search bar */}
            <div className="bg-white dark:bg-[#1f2335] p-4 rounded-2xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xs flex items-center justify-between gap-4">
                <div className="relative w-full sm:max-w-md flex items-center">
                    <span className="absolute inset-y-0 start-3.5 flex items-center pointer-events-none text-slate-400 dark:text-[#565f89]">
                        <Search className="w-4 h-4" />
                    </span>
                    <input
                        type="text"
                        placeholder={t('common.search')}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50/50 dark:bg-[#1a1b26] text-slate-900 dark:text-[#c0caf5]"
                    />
                </div>

                <span className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#1a1b26] text-slate-600 dark:text-[#9aa5ce] border border-slate-200 dark:border-[#292e42] whitespace-nowrap">
                    {t('store.showing_count')} {filteredCategories.length}
                </span>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-[#1f2335] rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-sm overflow-hidden">
                {loading ? (
                    <div className="p-16 text-center">
                        <div className="w-10 h-10 border-4 border-purple-600 dark:border-[#bb9af7] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-xs text-slate-400 dark:text-[#565f89] font-semibold">{t('common.loading')}</p>
                    </div>
                ) : filteredCategories.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-start border-collapse">
                            <thead>
                                <tr className="bg-slate-50/80 dark:bg-[#1a1b26]/80 border-b border-slate-200 dark:border-[#292e42] text-[11px] font-bold text-slate-500 dark:text-[#565f89] uppercase tracking-wider">
                                    <th className="py-3.5 px-4 text-start">#</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.categories.name_label')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.categories.slug_label')}</th>
                                    <th className="py-3.5 px-4 text-start">{t('admin.categories.products_count')}</th>
                                    <th className="py-3.5 px-4 text-center">{t('admin.products.table_actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-[#292e42] text-xs">
                                {filteredCategories.map((cat) => (
                                    <tr key={cat.id} className="hover:bg-slate-50/70 dark:hover:bg-[#1a1b26]/50 transition">
                                        <td className="py-3.5 px-4 font-mono font-bold text-slate-400 dark:text-[#565f89]">
                                            #{cat.id}
                                        </td>
                                        <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-[#c0caf5]">
                                            {localizeCategory(cat.name, i18n.language)}
                                        </td>
                                        <td className="py-3.5 px-4 font-mono text-slate-500 dark:text-[#9aa5ce] text-[11px]">
                                            {cat.slug || '-'}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-[#bb9af7] font-bold text-xs border border-purple-100 dark:border-purple-800/40">
                                                <Package className="w-3.5 h-3.5" />
                                                <span>{cat.products_count ?? 0}</span>
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(cat)}
                                                    title={t('common.edit')}
                                                    className="p-2 text-purple-600 dark:text-[#bb9af7] hover:bg-purple-50 dark:hover:bg-[#1a1b26] rounded-xl transition cursor-pointer">
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(cat.id, cat.name)}
                                                    title={t('common.delete')}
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
                        <Tags className="w-12 h-12 text-slate-300 dark:text-[#565f89] mx-auto mb-2" />
                        <h3 className="font-bold text-sm text-slate-700 dark:text-[#c0caf5]">{t('admin.categories.no_categories')}</h3>
                    </div>
                )}
            </div>

            {/* Modal for Add / Edit Category */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
                    <div className="bg-white dark:bg-[#1f2335] w-full max-w-md rounded-3xl border border-[#d5d6db] dark:border-[#292e42] shadow-2xl p-6 sm:p-7 relative animate-in fade-in zoom-in-95 duration-150 text-slate-900 dark:text-[#c0caf5]">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-5 end-5 w-8 h-8 rounded-full bg-slate-100 dark:bg-[#16161e] hover:bg-slate-200 dark:hover:bg-[#24283b] text-slate-500 dark:text-[#9aa5ce] hover:text-slate-800 dark:hover:text-white flex items-center justify-center font-bold text-sm transition cursor-pointer">
                            <X className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-2.5 mb-5 pb-3 border-b border-slate-100 dark:border-[#292e42]">
                            <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-[#bb9af7] flex items-center justify-center">
                                <Tags className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-base font-bold text-slate-900 dark:text-[#c0caf5]">
                                    {editingCategory ? t('admin.categories.modal_edit_title') : t('admin.categories.modal_add_title')}
                                </h2>
                                <p className="text-[11px] text-slate-400 dark:text-[#565f89]">
                                    {t('admin.categories.subtitle')}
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
                                    {t('admin.categories.name_label')}:
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        if (!editingCategory && !slug) {
                                            setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                                        }
                                    }}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5]"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-[#c0caf5] mb-1.5">
                                    {t('admin.categories.slug_label')}:
                                </label>
                                <input
                                    type="text"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#292e42] text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 bg-slate-50/50 dark:bg-[#16161e] text-slate-900 dark:text-[#c0caf5] font-mono"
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
                                    className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 dark:bg-[#bb9af7] dark:hover:bg-[#c9b4fa] text-white dark:text-[#16161e] font-bold text-xs rounded-xl shadow-md transition disabled:opacity-50 flex items-center gap-2 cursor-pointer">
                                    {submitting ? (
                                        <div className="w-4 h-4 border-2 border-white dark:border-[#16161e] border-t-transparent rounded-full animate-spin" />
                                    ) : (
                                        <span>{editingCategory ? t('common.save') : t('common.confirm')}</span>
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
