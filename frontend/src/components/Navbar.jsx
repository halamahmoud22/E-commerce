function Navbar({ cartCount = 0, user, onLogout, onOpenLogin }) {
  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* شعار المتجر */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-xl shadow-lg shadow-blue-500/30">
            🛒
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">متجر التقنية</h1>
            <p className="text-xs text-slate-400">لوحة إدارة المنتجات</p>
          </div>
        </div>

        {/* قسم المستخدم والسلة */}
        <div className="flex items-center gap-3">
          {/* عداد السلة */}
          <div className="flex items-center gap-2 bg-slate-800/80 px-3.5 py-1.5 rounded-full border border-slate-700/60">
            <span className="text-xs font-medium text-slate-300">السلة</span>
            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              {cartCount}
            </span>
          </div>

          {/* إذا كان مسجل دخول: اسم المستخدم وزر الخروج */}
          {user ? (
            <div className="flex items-center gap-2 bg-slate-800 px-3.5 py-1.5 rounded-xl border border-slate-700">
              <span className="text-xs font-bold text-emerald-400">👤 {user.name}</span>
              <button
                onClick={onLogout}
                title="تسجيل الخروج"
                className="text-xs text-rose-400 hover:text-rose-300 font-bold pr-2.5 border-r border-slate-700 cursor-pointer transition">
                خروج 🚪
              </button>
            </div>
          ) : (
            /* إذا كان زائراً: زر واحد فقط لفتح نافذة الدخول */
            <button
              onClick={onOpenLogin}
              className="text-xs font-bold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition flex items-center gap-1.5 cursor-pointer">
              <span>دخول الأدمن</span>
              <span>🔐</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}

export default Navbar;
