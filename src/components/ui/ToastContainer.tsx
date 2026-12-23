import { CheckCircle2, AlertTriangle, Info, XCircle, X } from "lucide-react";
import { useSpendWise } from "../../context/useSpendWise";

const VARIANT_STYLES = {
  success:
    "border-emerald-200 bg-white text-slate-900 dark:border-emerald-500/30 dark:bg-slate-900 dark:text-slate-100",
  error:
    "border-red-200 bg-white text-slate-900 dark:border-red-500/30 dark:bg-slate-900 dark:text-slate-100",
  warning:
    "border-amber-200 bg-white text-slate-900 dark:border-amber-500/30 dark:bg-slate-900 dark:text-slate-100",
  info:
    "border-indigo-200 bg-white text-slate-900 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-slate-100",
};

const ICON_STYLES = {
  success: <CheckCircle2 size={18} className="text-[#16A34A] shrink-0" />,
  error: <XCircle size={18} className="text-[#EF4444] shrink-0" />,
  warning: <AlertTriangle size={18} className="text-amber-500 shrink-0" />,
  info: <Info size={18} className="text-[#4F46E5] shrink-0" />,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useSpendWise();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 md:bottom-6 md:right-6"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start gap-3 rounded-2xl border p-4 shadow-lg shadow-slate-900/10 transition-all ${VARIANT_STYLES[toast.variant]}`}
        >
          <div className="mt-0.5">{ICON_STYLES[toast.variant]}</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
