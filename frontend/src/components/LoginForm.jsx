import { useState } from 'react';
import api from '../api/client';

// يستقبل بروبين اثنين فقط وبشكل مباشر:
// 1. onLogin: دالة تستقبل كائن واحد { token, user }
// 2. onClose: دالة لإغلاق النافذة المنبثقة (Pop-up)
function LoginForm({ onLogin, onClose }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await api.post('/login', { email, password });

            // براميتر واحد فقط نمرره للأب يحمل التوكن والمستخدم
            onLogin({
                token: data.token,
                user: data.user,
            });

        } catch (err) {
            setError(err.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة');
        } finally {
            setLoading(false);
        }
    }

    return (
        // 🌟 خلفية معتمة تملأ الشاشة بالكامل (Pop-up Backdrop)
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">

            {/* الصندوق الأبيض المنبثق */}
            <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-150">

                {/* زر الإغلاق ✖️ */}
                <button
                    onClick={onClose}
                    type="button"
                    title="إغلاق النافذة"
                    className="absolute top-5 left-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center font-bold text-sm transition cursor-pointer">
                    ✕
                </button>

                {/* رأس النافذة */}
                <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-100">
                    <span className="text-2xl">🔐</span>
                    <div>
                        <h2 className="text-base font-bold text-slate-800">تسجيل الدخول كمسؤول</h2>
                        <p className="text-xs text-slate-400">لإدارة وإضافة منتجات المتجر</p>
                    </div>
                </div>

                {/* رسالة الخطأ */}
                {error && (
                    <div className="bg-rose-50 border-r-4 border-rose-500 text-rose-700 p-3 rounded-xl text-xs font-bold mb-4">
                        ⚠️ {error}
                    </div>
                )}

                {/* نموذج الإدخال */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                            البريد الإلكتروني:
                        </label>
                        <input
                            type="email"
                            required
                            placeholder="admin@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                            كلمة المرور:
                        </label>
                        <input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50/50"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl transition shadow-sm hover:shadow disabled:opacity-50 flex items-center justify-center gap-2 mt-2 cursor-pointer">
                        {loading ? (
                            <span>جاري التحقق...</span>
                        ) : (
                            <>
                                <span>تسجيل الدخول</span>
                                <span>⬅️</span>
                            </>
                        )}
                    </button>
                </form>

            </div>
        </div>
    );
}

export default LoginForm;
