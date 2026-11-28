import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tag, Sparkles, Check, X } from 'lucide-react';

export default function CouponBox() {
  const { t } = useTranslation();
  const [isApplied, setIsApplied] = useState(false);

  function handleCouponToggle() {
    setIsApplied(!isApplied);
  }

  return (
    <div className="my-4">
      <div
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row items-center justify-between gap-3 ${
          isApplied
            ? 'bg-emerald-500/10 dark:bg-[#9ece6a]/10 border-emerald-500/30 dark:border-[#9ece6a]/30 text-emerald-900 dark:text-[#9ece6a]'
            : 'bg-white/80 dark:bg-[#1f2335] border-slate-200/90 dark:border-[#292e42] text-slate-800 dark:text-[#c0caf5] shadow-2xs'
        }`}>
        <div className="flex items-center gap-3">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 ${
              isApplied
                ? 'bg-emerald-500/20 text-emerald-600 dark:text-[#9ece6a]'
                : 'bg-blue-50 dark:bg-[#24283b] text-blue-600 dark:text-[#7aa2f7]'
            }`}>
            {isApplied ? <Check className="w-4 h-4" /> : <Tag className="w-4 h-4" />}
          </div>
          <div>
            <p className="font-bold text-xs sm:text-sm">
              {isApplied ? t('coupon.applied_title') : t('coupon.title')}
            </p>
            <p className="text-[11px] opacity-75 mt-0.5 text-slate-500 dark:text-[#9aa5ce]">
              {isApplied ? t('coupon.applied_subtitle') : t('coupon.subtitle')}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCouponToggle}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 shrink-0 ${
            isApplied
              ? 'bg-emerald-600 hover:bg-emerald-700 dark:bg-[#9ece6a] dark:hover:bg-[#85b654] text-white dark:text-[#16161e]'
              : 'bg-slate-900 hover:bg-slate-800 dark:bg-[#7aa2f7] dark:hover:bg-[#89b4fa] text-white dark:text-[#16161e]'
          }`}>
          {isApplied ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>{t('coupon.remove_btn')}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('coupon.apply_btn')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
