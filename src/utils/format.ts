import type { CurrencyCode } from "../types/finance";

export const CURRENCY_CONFIG: Record<
  CurrencyCode,
  { symbol: string; locale: string; label: string }
> = {
  INR: { symbol: "₹", locale: "en-IN", label: "Indian Rupee (₹)" },
  USD: { symbol: "$", locale: "en-US", label: "US Dollar ($)" },
  EUR: { symbol: "€", locale: "de-DE", label: "Euro (€)" },
  GBP: { symbol: "£", locale: "en-GB", label: "British Pound (£)" },
  JPY: { symbol: "¥", locale: "ja-JP", label: "Japanese Yen (¥)" },
};

function formatCompactINR(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2).replace(/\.00$/, "")}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2).replace(/\.00$/, "")}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "INR",
  options?: { compact?: boolean; showSign?: boolean }
): string {
  const config = CURRENCY_CONFIG[currency] ?? CURRENCY_CONFIG.INR;
  const absAmount = Math.abs(amount);
  const signPrefix =
    options?.showSign && amount !== 0 ? (amount > 0 ? "+" : "-") : "";

  if (options?.compact && absAmount >= 1000) {
    if (currency === "INR") {
      const compactVal = formatCompactINR(absAmount);
      if (signPrefix) return `${signPrefix}${compactVal}`;
      return amount < 0 ? `-${compactVal}` : compactVal;
    }
    const formattedCompact = new Intl.NumberFormat(config.locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    }).format(absAmount);
    if (signPrefix) return `${signPrefix}${formattedCompact}`;
    return amount < 0 ? `-${formattedCompact}` : formattedCompact;
  }

  const hasFraction = Math.round(absAmount * 100) % 100 !== 0;
  const formatted = new Intl.NumberFormat(config.locale, {
    style: "currency",
    currency,
    minimumFractionDigits: currency === "JPY" || !hasFraction ? 0 : 2,
    maximumFractionDigits: currency === "JPY" ? 0 : 2,
  }).format(absAmount);

  if (signPrefix) {
    return `${signPrefix}${formatted}`;
  }

  return amount < 0 ? `-${formatted}` : formatted;
}

/** Formats YYYY-MM-DD as DD/MM/YYYY */
export function formatShortDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  const dd = String(parsed.getDate()).padStart(2, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const yyyy = parsed.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function formatTodayIndianDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function getTodayISODate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${yyyy}-${mm}-${dd}`;
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-").map(Number);
  if (!year || !month) return monthKey;
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
}

export function getCurrencySymbol(currency: CurrencyCode): string {
  return CURRENCY_CONFIG[currency]?.symbol ?? "₹";
}
