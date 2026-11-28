import { CheckCircle, AlertCircle, X } from 'lucide-react';

/**
 * Floating Tokyo Night toast notification.
 * @param {{ toast: { type: 'success' | 'error', message: string } | null, onClose: () => void }} props
 */
export default function Toast({ toast, onClose }) {
    if (!toast || !toast.message) return null;

    const isError = toast.type === 'error';

    return (
        <div className="fixed bottom-5 end-5 z-[60] max-w-sm w-full sm:w-auto animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div
                className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl border shadow-2xl backdrop-blur-md text-xs font-bold ${
                    isError
                        ? 'bg-rose-50/95 dark:bg-[#1f2335]/95 border-rose-200 dark:border-[#f7768e]/40 text-rose-800 dark:text-[#f7768e]'
                        : 'bg-emerald-50/95 dark:bg-[#1f2335]/95 border-emerald-200 dark:border-[#73daca]/40 text-emerald-800 dark:text-[#73daca]'
                }`}>
                {isError ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                    <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span className="flex-1 leading-relaxed">{toast.message}</span>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-0.5 rounded-lg opacity-60 hover:opacity-100 transition cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>
    );
}
