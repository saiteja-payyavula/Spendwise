import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

const PADDING_MAP = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-7",
};

export function Card({
  children,
  className = "",
  hover = false,
  padding = "md",
}: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.06)] transition-all duration-200 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none ${
        hover
          ? "hover:-translate-y-0.5 hover:border-indigo-200/80 hover:shadow-[0_10px_30px_-12px_rgba(79,70,229,0.18)] dark:hover:border-indigo-500/40"
          : ""
      } ${PADDING_MAP[padding]} ${className}`}
    >
      {children}
    </div>
  );
}
