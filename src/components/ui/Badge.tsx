import type { ReactNode } from "react";

type BadgeVariant =
  | "indigo"
  | "violet"
  | "success"
  | "danger"
  | "warning"
  | "neutral";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  indigo:
    "bg-indigo-50 text-[#4F46E5] border-indigo-200/60 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
  violet:
    "bg-violet-50 text-[#7C3AED] border-violet-200/60 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
  success:
    "bg-emerald-50 text-[#16A34A] border-emerald-200/60 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30",
  danger:
    "bg-red-50 text-[#EF4444] border-red-200/60 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30",
  warning:
    "bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
  neutral:
    "bg-slate-100 text-slate-600 border-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
