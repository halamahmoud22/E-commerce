function ProductTable({ products, onDelete, onToggleStock }) {
    return (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse">
                    {/* رأس الجدول */}
                    <thead>
                        <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3.5 px-4"># المعرف</th>
                            <th className="py-3.5 px-4">اسم المنتج</th>
                            <th className="py-3.5 px-4">التصنيف</th>
                            <th className="py-3.5 px-4">السعر</th>
                            <th className="py-3.5 px-4">حالة المخزن</th>
                            <th className="py-3.5 px-4 text-center">إجراءات</th>
                        </tr>
                    </thead>

                    {/* محتوى الجدول */}
                    <tbody className="divide-y divide-slate-100 text-sm">
                        {products.map((product) => (
                            <tr key={product.id} className="hover:bg-slate-50/60 transition">
                                <td className="py-3.5 px-4 font-mono text-xs text-slate-400">
                                    #{product.id}
                                </td>

                                <td className="py-3.5 px-4 font-semibold text-slate-800">
                                    {product.title}
                                </td>

                                <td className="py-3.5 px-4">
                                    <span className="inline-block bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium">
                                        {product.category}
                                    </span>
                                </td>

                                <td className="py-3.5 px-4 font-bold text-emerald-600">
                                    ${product.price}
                                </td>

                                {/* زر تبديل الحالة */}
                                <td className="py-3.5 px-4">
                                    <button
                                        onClick={() => onToggleStock(product.id)}
                                        title="اضغط لتبديل حالة التوفر"
                                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${product.inStock
                                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                                                : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                            }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                        <span>{product.inStock ? 'متوفر' : 'نفذت الكمية'}</span>
                                    </button>
                                </td>

                                {/* زر الحذف */}
                                <td className="py-3.5 px-4 text-center">
                                    <button
                                        onClick={() => onDelete(product.id)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                                        title="حذف المنتج">
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ProductTable;
