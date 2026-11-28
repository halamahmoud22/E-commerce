import { useState } from 'react';

function AddProductForm({ onAddProduct }) {
    const [title, setTitle] = useState('');
    const [price, setPrice] = useState('');
    const [category, setCategory] = useState('أجهزة حاسوب');
    const [inStock, setInStock] = useState(true);
    const [error, setError] = useState('');

    function handleSubmit(e) {
        e.preventDefault();

        if (title.trim() === '' || price === '') {
            setError('يرجى ملء جميع الحقول المطلوبة! ⚠️');
            return;
        }

        if (Number(price) <= 0) {
            setError('يجب أن يكون السعر أكبر من 0! ⚠️');
            return;
        }

        const newProduct = {
            id: Date.now(),
            title: title.trim(),
            price: Number(price),
            category: category,
            inStock: inStock,
            rating: 5.0,
            discount: 0
        };

        onAddProduct(newProduct);

        // تفريغ الحقول
        setTitle('');
        setPrice('');
        setInStock(true);
        setError('');
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm">
                    ➕
                </span>
                <h2 className="text-base font-bold text-slate-800">إضافة منتج جديد للمتجر</h2>
            </div>

            {error && (
                <div className="bg-red-50 border-r-4 border-red-500 text-red-700 p-3 rounded-lg text-sm mb-4">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end">
                {/* اسم المنتج */}
                <div className="lg:col-span-4">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                        اسم المنتج:
                    </label>
                    <input
                        type="text"
                        placeholder="مثال: لابتوب Lenovo Legion"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50/50"
                    />
                </div>

                {/* السعر */}
                <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                        السعر ($):
                    </label>
                    <input
                        type="number"
                        placeholder="150"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50/50"
                    />
                </div>

                {/* التصنيف */}
                <div className="lg:col-span-3">
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">
                        التصنيف:
                    </label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-slate-50/50">
                        <option value="أجهزة حاسوب">أجهزة حاسوب</option>
                        <option value="صوتيات">صوتيات</option>
                        <option value="شاشات">شاشات</option>
                        <option value="ملحقات">ملحقات</option>
                    </select>
                </div>

                {/* حالة التوفر (Checkbox) */}
                <div className="lg:col-span-3 flex items-center justify-between sm:justify-start gap-4 h-[42px] px-2">
                    <label className="flex items-center gap-2 cursor-pointer select-none text-sm text-slate-700">
                        <input
                            type="checkbox"
                            checked={inStock}
                            onChange={(e) => setInStock(e.target.checked)}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                        />
                        <span className="font-medium text-xs">متوفر في المخزن</span>
                    </label>

                    {/* زر الحفظ */}
                    <button
                        type="submit"
                        className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl shadow-sm hover:shadow transition flex items-center justify-center gap-1.5">
                        <span>حفظ</span>
                        <span>💾</span>
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddProductForm;
