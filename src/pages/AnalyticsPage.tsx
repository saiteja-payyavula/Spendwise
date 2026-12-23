import { useMemo, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Award,
  BarChart3,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { formatCurrency, formatMonthLabel } from "../utils/format";

type ReportPeriod = "weekly" | "monthly" | "yearly";

export function AnalyticsPage() {
  const { transactions, categories, settings } = useSpendWise();
  const [period, setPeriod] = useState<ReportPeriod>("monthly");

  // Compute time series based on selected period
  const periodSeries = useMemo(() => {
    if (transactions.length === 0) return [];

    if (period === "weekly") {
      // Last 6 weeks grouped by week start
      const sorted = [...transactions].sort((a, b) =>
        b.date.localeCompare(a.date)
      );
      const anchor = new Date(`${sorted[0].date}T00:00:00`);
      const weeks: {
        key: string;
        label: string;
        income: number;
        expenses: number;
        savings: number;
      }[] = [];

      for (let i = 5; i >= 0; i--) {
        const end = new Date(anchor);
        end.setDate(anchor.getDate() - i * 7);
        const start = new Date(end);
        start.setDate(end.getDate() - 6);

        const startStr = start.toISOString().slice(0, 10);
        const endStr = end.toISOString().slice(0, 10);

        const weekTx = transactions.filter(
          (t) => t.date >= startStr && t.date <= endStr
        );
        const income = weekTx
          .filter((t) => t.type === "income")
          .reduce((s, t) => s + t.amount, 0);
        const expenses = weekTx
          .filter((t) => t.type === "expense")
          .reduce((s, t) => s + t.amount, 0);

        weeks.push({
          key: startStr,
          label: `${String(start.getDate()).padStart(2, "0")}/${String(
            start.getMonth() + 1
          ).padStart(2, "0")}`,
          income,
          expenses,
          savings: income - expenses,
        });
      }
      return weeks;
    }

    if (period === "yearly") {
      // Group by year + projected Q1-Q4 breakdown or by year
      const byQuarter = new Map<
        string,
        {
          key: string;
          label: string;
          income: number;
          expenses: number;
          savings: number;
        }
      >();
      for (const tx of transactions) {
        const year = tx.date.slice(0, 4);
        const month = Number(tx.date.slice(5, 7));
        const q = Math.ceil(month / 3);
        const key = `${year}-Q${q}`;
        if (!byQuarter.has(key)) {
          byQuarter.set(key, {
            key,
            label: `Q${q} ${year}`,
            income: 0,
            expenses: 0,
            savings: 0,
          });
        }
        const entry = byQuarter.get(key)!;
        if (tx.type === "income") entry.income += tx.amount;
        else entry.expenses += tx.amount;
        entry.savings = entry.income - entry.expenses;
      }
      return Array.from(byQuarter.values()).sort((a, b) =>
        a.key.localeCompare(b.key)
      );
    }

    // Monthly
    const byMonth = new Map<
      string,
      {
        key: string;
        label: string;
        income: number;
        expenses: number;
        savings: number;
      }
    >();
    for (const tx of transactions) {
      const key = tx.date.slice(0, 7);
      if (!byMonth.has(key)) {
        byMonth.set(key, {
          key,
          label: formatMonthLabel(key),
          income: 0,
          expenses: 0,
          savings: 0,
        });
      }
      const entry = byMonth.get(key)!;
      if (tx.type === "income") entry.income += tx.amount;
      else entry.expenses += tx.amount;
      entry.savings = entry.income - entry.expenses;
    }
    return Array.from(byMonth.values()).sort((a, b) =>
      a.key.localeCompare(b.key)
    );
  }, [transactions, period]);

  // Category spending totals
  const categorySpending = useMemo(() => {
    const map = new Map<string, number>();
    let total = 0;
    for (const tx of transactions) {
      if (tx.type === "expense") {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
        total += tx.amount;
      }
    }
    return Array.from(map.entries())
      .map(([name, amount]) => {
        const cat = categories.find((c) => c.name === name);
        return {
          name,
          amount,
          color: cat?.color ?? "#4F46E5",
          share: total > 0 ? Math.round((amount / total) * 100) : 0,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [transactions, categories]);

  const savingsSummary = useMemo(() => {
    const totalIncome = transactions
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const totalExpenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    const netSavings = totalIncome - totalExpenses;
    const savingsRate =
      totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

    const months = new Set(transactions.map((t) => t.date.slice(0, 7))).size || 1;
    const avgMonthlySavings = netSavings / months;
    const projectedAnnual = avgMonthlySavings * 12;
    const topCategory = categorySpending[0];

    return {
      totalIncome,
      totalExpenses,
      netSavings,
      savingsRate,
      avgMonthlySavings,
      projectedAnnual,
      topCategory,
    };
  }, [transactions, categorySpending]);

  const tooltipStyle = {
    backgroundColor: settings.theme === "dark" ? "#0F172A" : "#FFFFFF",
    borderColor: settings.theme === "dark" ? "#334155" : "#E2E8F0",
    borderRadius: "14px",
    boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.15)",
    fontSize: "12px",
  };

  return (
    <div className="space-y-6">
      {/* Header & Period Switcher */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Financial Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Deep-dive into spending patterns, cashflow comparisons, and savings
            projections.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Report period"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          {(["weekly", "monthly", "yearly"] as ReportPeriod[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={period === tab}
              onClick={() => setPeriod(tab)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                period === tab
                  ? "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-sm"
                  : "text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {tab} Report
            </button>
          ))}
        </div>
      </div>

      {/* Savings Analysis KPIs */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Savings Rate
            </span>
            <div className="rounded-xl bg-indigo-50 p-2.5 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-400">
              <PiggyBank size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#0F172A] dark:text-white">
            {savingsSummary.savingsRate}%
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Net saved:{" "}
            {formatCurrency(savingsSummary.netSavings, settings.currency)}
          </p>
        </Card>

        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg Monthly Savings
            </span>
            <div className="rounded-xl bg-emerald-50 p-2.5 text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400">
              <TrendingUp size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#0F172A] dark:text-white">
            {formatCurrency(
              savingsSummary.avgMonthlySavings,
              settings.currency
            )}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Projected annual:{" "}
            {formatCurrency(savingsSummary.projectedAnnual, settings.currency, {
              compact: true,
            })}
          </p>
        </Card>

        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Outflow
            </span>
            <div className="rounded-xl bg-red-50 p-2.5 text-[#EF4444] dark:bg-red-500/15 dark:text-red-400">
              <TrendingDown size={18} />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold tabular-nums text-[#0F172A] dark:text-white">
            {formatCurrency(savingsSummary.totalExpenses, settings.currency)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Across {transactions.filter((t) => t.type === "expense").length}{" "}
            expense entries
          </p>
        </Card>

        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Top Expense Category
            </span>
            <div className="rounded-xl bg-violet-50 p-2.5 text-[#7C3AED] dark:bg-violet-500/15 dark:text-violet-400">
              <Award size={18} />
            </div>
          </div>
          <p className="mt-3 truncate text-xl font-extrabold text-[#0F172A] dark:text-white">
            {savingsSummary.topCategory?.name ?? "None"}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {savingsSummary.topCategory
              ? `${savingsSummary.topCategory.share}% of total spend (${formatCurrency(
                  savingsSummary.topCategory.amount,
                  settings.currency
                )})`
              : "No expense data yet"}
          </p>
        </Card>
      </div>

      {/* Spending Trends & Income vs Expense Comparison */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Monthly / Period Spending Trend */}
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Spending & Savings Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {period === "weekly"
                  ? "Last 6 weeks"
                  : period === "yearly"
                  ? "Quarterly breakdown"
                  : "Monthly trajectory"}{" "}
                of expenses vs net savings
              </p>
            </div>
            <Badge variant="violet" className="capitalize">
              {period}
            </Badge>
          </div>

          <div className="h-72 w-full">
            {periodSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={periodSeries}
                  margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="spendViolet" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="saveIndigo" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                    opacity={0.6}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    padding={{ left: 14, right: 14 }}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={(v) =>
                      formatCurrency(Number(v), settings.currency, {
                        compact: true,
                      })
                    }
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) =>
                      formatCurrency(Number(value ?? 0), settings.currency)
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#7C3AED"
                    strokeWidth={2.5}
                    fill="url(#spendViolet)"
                  />
                  <Area
                    type="monotone"
                    dataKey="savings"
                    name="Net Savings"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    fill="url(#saveIndigo)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon={<BarChart3 size={24} />}
                title="No trend data"
                description="Add transactions to view spending trends."
              />
            )}
          </div>
        </Card>

        {/* Income vs Expense Comparison Bar Chart */}
        <Card>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Income vs Expense Comparison
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Side-by-side cashflow comparison
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#16A34A]" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#EF4444]" />
                Expense
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {periodSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={periodSeries}
                  margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                  barGap={6}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                    opacity={0.6}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    padding={{ left: 14, right: 14 }}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={(v) =>
                      formatCurrency(Number(v), settings.currency, {
                        compact: true,
                      })
                    }
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) =>
                      formatCurrency(Number(value ?? 0), settings.currency)
                    }
                  />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#16A34A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#EF4444"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                icon={<BarChart3 size={24} />}
                title="No comparison data"
                description="Income and expense bars will display once transactions are added."
              />
            )}
          </div>
        </Card>
      </div>

      {/* Category-Wise Spending Chart & Savings Analysis */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Category-Wise Spending
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cumulative expenses across categories
              </p>
            </div>
            <Badge variant="indigo">{categorySpending.length} Categories</Badge>
          </div>

          <div className="h-72 w-full">
            {categorySpending.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categorySpending}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 20, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    horizontal={false}
                    stroke="#E2E8F0"
                    opacity={0.6}
                  />
                  <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    tickFormatter={(v) =>
                      formatCurrency(Number(v), settings.currency, {
                        compact: true,
                      })
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) =>
                      formatCurrency(Number(value ?? 0), settings.currency)
                    }
                  />
                  <Bar dataKey="amount" name="Spent" radius={[0, 8, 8, 0]} barSize={20}>
                    {categorySpending.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="No category spending"
                description="Add expense entries to analyze category-wise spend."
              />
            )}
          </div>
        </Card>

        {/* Savings Analysis Panel */}
        <Card className="flex flex-col justify-between bg-gradient-to-br from-white to-indigo-50/40 dark:from-slate-900 dark:to-indigo-950/20">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
              Savings Analysis
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Health & efficiency benchmarks
            </p>

            <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] p-5 text-white shadow-md shadow-indigo-500/20">
              <p className="text-xs font-medium text-indigo-100">
                Projected 12-Month Savings
              </p>
              <p className="mt-2 text-3xl font-extrabold tabular-nums">
                {formatCurrency(
                  Math.max(savingsSummary.projectedAnnual, 0),
                  settings.currency
                )}
              </p>
              <p className="mt-2 text-xs text-indigo-100/90">
                Based on your average monthly surplus of{" "}
                {formatCurrency(
                  savingsSummary.avgMonthlySavings,
                  settings.currency
                )}
                .
              </p>
            </div>

            <div className="mt-5 space-y-3">
              {categorySpending.slice(0, 4).map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-white px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                    {item.share}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
