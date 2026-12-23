import { useMemo } from "react";
import {
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  AlertTriangle,
  ChevronRight,
  Calendar,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import {
  formatCurrency,
  formatMonthLabel,
  formatShortDate,
  formatTodayIndianDate,
  getTodayISODate,
} from "../utils/format";
import { CategoryIcon } from "../utils/icons";

export function DashboardPage() {
  const {
    transactions,
    categories,
    profile,
    settings,
    navigate,
    startEditTransaction,
    loadSampleData,
  } = useSpendWise();

  const todayIndian = formatTodayIndianDate();
  const todayMonthKey = getTodayISODate().slice(0, 7);

  // Use latest active month from user's transactions, or current calendar month if empty
  const currentMonthKey = useMemo(() => {
    if (transactions.length === 0) return todayMonthKey;
    const sorted = [...transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return sorted[0].date.slice(0, 7);
  }, [transactions, todayMonthKey]);

  const metrics = useMemo(() => {
    const totalIncomeAll = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const totalExpensesAll = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);
    const totalBalance = totalIncomeAll - totalExpensesAll;

    const monthTx = transactions.filter((t) =>
      t.date.startsWith(currentMonthKey)
    );
    const monthlyIncome = monthTx
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + t.amount, 0);
    const monthlyExpenses = monthTx
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + t.amount, 0);
    const monthlySavings = monthlyIncome - monthlyExpenses;
    const savingsRate =
      monthlyIncome > 0
        ? Math.round((monthlySavings / monthlyIncome) * 100)
        : 0;

    // Previous month comparison from user's own ledger
    const distinctMonths = Array.from(
      new Set(transactions.map((t) => t.date.slice(0, 7)))
    ).sort();
    const currentIdx = distinctMonths.indexOf(currentMonthKey);
    const prevMonthKey =
      currentIdx > 0 ? distinctMonths[currentIdx - 1] : null;

    let incomeChangePct: number | null = null;
    let netChangePct: number | null = null;

    if (prevMonthKey) {
      const prevTx = transactions.filter((t) =>
        t.date.startsWith(prevMonthKey)
      );
      const prevIncome = prevTx
        .filter((t) => t.type === "income")
        .reduce((acc, t) => acc + t.amount, 0);
      const prevExpense = prevTx
        .filter((t) => t.type === "expense")
        .reduce((acc, t) => acc + t.amount, 0);
      const prevNet = prevIncome - prevExpense;

      if (prevIncome > 0) {
        incomeChangePct = Math.round(
          ((monthlyIncome - prevIncome) / prevIncome) * 100
        );
      }
      if (prevNet !== 0) {
        netChangePct = Math.round(
          ((monthlySavings - prevNet) / Math.abs(prevNet)) * 100
        );
      }
    }

    return {
      totalBalance,
      totalIncomeAll,
      totalExpensesAll,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      savingsRate,
      incomeChangePct,
      netChangePct,
      hasPrevMonth: Boolean(prevMonthKey),
    };
  }, [transactions, currentMonthKey]);

  // 6-month Income vs Expenses series
  const monthlyChartData = useMemo(() => {
    const map = new Map<
      string,
      { monthKey: string; label: string; income: number; expenses: number }
    >();

    for (const tx of transactions) {
      const key = tx.date.slice(0, 7);
      if (!map.has(key)) {
        map.set(key, {
          monthKey: key,
          label: formatMonthLabel(key),
          income: 0,
          expenses: 0,
        });
      }
      const entry = map.get(key)!;
      if (tx.type === "income") entry.income += tx.amount;
      else entry.expenses += tx.amount;
    }

    return Array.from(map.values())
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey))
      .slice(-6);
  }, [transactions]);

  // Expense Breakdown Donut (current month)
  const expenseBreakdown = useMemo(() => {
    const monthExpenses = transactions.filter(
      (t) => t.type === "expense" && t.date.startsWith(currentMonthKey)
    );
    const byCat = new Map<string, number>();
    for (const tx of monthExpenses) {
      byCat.set(tx.category, (byCat.get(tx.category) ?? 0) + tx.amount);
    }
    const total = monthExpenses.reduce((sum, t) => sum + t.amount, 0);
    return Array.from(byCat.entries())
      .map(([name, value]) => {
        const cat = categories.find((c) => c.name === name);
        return {
          name,
          value,
          color: cat?.color ?? "#4F46E5",
          percent: total > 0 ? Math.round((value / total) * 100) : 0,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [transactions, categories, currentMonthKey]);

  // Budget progress
  const budgetProgress = useMemo(() => {
    const usedPercent =
      settings.monthlyBudget > 0
        ? Math.round((metrics.monthlyExpenses / settings.monthlyBudget) * 100)
        : 0;
    const remaining = settings.monthlyBudget - metrics.monthlyExpenses;

    const categoryLimits = categories
      .filter((c) => c.type === "expense" && (c.budgetLimit ?? 0) > 0)
      .map((cat) => {
        const spent = transactions
          .filter(
            (t) =>
              t.type === "expense" &&
              t.category === cat.name &&
              t.date.startsWith(currentMonthKey)
          )
          .reduce((s, t) => s + t.amount, 0);
        const limit = cat.budgetLimit ?? 0;
        const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
        return { cat, spent, limit, pct };
      })
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4);

    return { usedPercent, remaining, categoryLimits };
  }, [
    settings.monthlyBudget,
    metrics.monthlyExpenses,
    categories,
    transactions,
    currentMonthKey,
  ]);

  const recentTransactions = useMemo(() => {
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6);
  }, [transactions]);

  const firstName = profile.name.trim().split(/\s+/)[0] ?? "";
  const greetingText = firstName
    ? `Welcome back, ${firstName}!`

    : "Welcome back!";

  return (
    <div className="space-y-6">
      {/* Personalized Welcome Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-3xl dark:text-white">
              {greetingText}
            </h1>
            <Badge variant="indigo">
              <Calendar size={12} />
              Today: {todayIndian}
            </Badge>
            {profile.isDemo && <Badge variant="violet">Demo Mode</Badge>}
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track your Indian Rupee cashflow, UPI spends, and monthly budget
            goals in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("add-transaction")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/30 active:translate-y-0"
        >
          <Plus size={18} />
          Quick Add Expense
        </button>
      </div>

      {/* Empty Account Onboarding Banner when user has 0 transactions */}
      {transactions.length === 0 && (
        <Card className="border-indigo-200/80 bg-gradient-to-r from-indigo-50 via-violet-50/70 to-white dark:border-indigo-500/30 dark:from-indigo-950/40 dark:via-violet-950/20 dark:to-slate-900">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-sm">
                <Sparkles size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  Your personal SpendWise ledger is ready
                </h2>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Add your first income or expense in ₹, or load realistic
                  Indian sample transactions to explore charts right away.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={loadSampleData}
                className="rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-50 dark:border-indigo-500/40 dark:bg-slate-900 dark:text-indigo-300"
              >
                Load Sample Indian Data
              </button>
              <button
                type="button"
                onClick={() => navigate("add-transaction")}
                className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-sm"
              >
                Add First Entry
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Balance */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#5B47E8] to-[#7C3AED] p-6 text-white shadow-lg shadow-indigo-500/25">
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10 blur-xl" />
          <div className="relative flex items-center justify-between">
            <span className="text-sm font-medium text-indigo-100">
              Total Balance
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
              <Wallet size={20} />
            </div>
          </div>
          <p className="relative mt-4 text-3xl font-extrabold tracking-tight tabular-nums">
            {formatCurrency(metrics.totalBalance, settings.currency)}
          </p>
          <div className="relative mt-3 flex items-center gap-2 text-xs text-indigo-100">
            {metrics.netChangePct !== null ? (
              <>
                <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-white/20 px-2 py-0.5 font-semibold text-white">
                  {metrics.netChangePct >= 0 ? (
                    <ArrowUpRight size={12} />
                  ) : (
                    <ArrowDownRight size={12} />
                  )}
                  {metrics.netChangePct >= 0 ? "+" : ""}
                  {metrics.netChangePct}%
                </span>
                <span>savings vs last month</span>
              </>
            ) : (
              <span>
                {transactions.length} recorded{" "}
                {transactions.length === 1 ? "entry" : "entries"}
              </span>
            )}
          </div>
        </div>

        {/* Monthly Income */}
        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Monthly Income
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400">
              <TrendingUp size={20} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F172A] tabular-nums sm:text-3xl dark:text-white">
            {formatCurrency(metrics.monthlyIncome, settings.currency)}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            {metrics.incomeChangePct !== null && (
              <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-[#16A34A] dark:bg-emerald-500/15 dark:text-emerald-400">
                <ArrowUpRight size={12} />
                {metrics.incomeChangePct >= 0 ? "+" : ""}
                {metrics.incomeChangePct}%
              </span>
            )}
            <span className="truncate">
              All-time:{" "}
              {formatCurrency(metrics.totalIncomeAll, settings.currency, {
                compact: true,
              })}
            </span>
          </div>
        </Card>

        {/* Monthly Expenses */}
        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Monthly Expenses
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#EF4444] dark:bg-red-500/15 dark:text-red-400">
              <TrendingDown size={20} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F172A] tabular-nums sm:text-3xl dark:text-white">
            {formatCurrency(metrics.monthlyExpenses, settings.currency)}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-red-50 px-2 py-0.5 font-semibold text-[#EF4444] dark:bg-red-500/15 dark:text-red-400">
              <ArrowDownRight size={12} />
              {budgetProgress.usedPercent}%
            </span>
            <span className="truncate">of monthly budget</span>
          </div>
        </Card>

        {/* Monthly Savings */}
        <Card hover>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Monthly Savings
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-[#7C3AED] dark:bg-violet-500/15 dark:text-violet-400">
              <PiggyBank size={20} />
            </div>
          </div>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F172A] tabular-nums sm:text-3xl dark:text-white">
            {formatCurrency(metrics.monthlySavings, settings.currency)}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full bg-violet-50 px-2 py-0.5 font-semibold text-[#7C3AED] dark:bg-violet-500/15 dark:text-violet-300">
              {metrics.savingsRate}% rate
            </span>
            <span className="truncate">Net cash saved this month</span>
          </div>
        </Card>
      </div>

      {/* Charts Row: Income vs Expenses + Category-wise Spending Donut */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Income vs Expenses Area Chart */}
        <Card className="lg:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Income vs Expenses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly cashflow trajectory ({settings.currency})
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                Income
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                Expenses
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            {monthlyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyChartData}
                  margin={{ top: 8, right: 12, left: 4, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16A34A" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#16A34A" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient
                      id="expenseGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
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
                    contentStyle={{
                      backgroundColor:
                        settings.theme === "dark" ? "#0F172A" : "#FFFFFF",
                      borderColor:
                        settings.theme === "dark" ? "#334155" : "#E2E8F0",
                      borderRadius: "14px",
                      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.15)",
                      fontSize: "12px",
                    }}
                    formatter={(value) =>
                      formatCurrency(Number(value ?? 0), settings.currency)
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey="income"
                    name="Income"
                    stroke="#16A34A"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#incomeGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="expenses"
                    name="Expenses"
                    stroke="#EF4444"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#expenseGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="No chart data yet"
                description="Add your first income or expense transaction to visualize cashflow."
              />
            )}
          </div>
        </Card>

        {/* Category-wise Spending Donut Chart */}
        <Card className="flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Category-wise Spending
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatMonthLabel(currentMonthKey)} breakdown
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("analytics")}
              className="text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
            >
              Details
            </button>
          </div>

          {expenseBreakdown.length > 0 ? (
            <>
              <div className="relative h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {expenseBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor:
                          settings.theme === "dark" ? "#0F172A" : "#FFFFFF",
                        borderColor:
                          settings.theme === "dark" ? "#334155" : "#E2E8F0",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                      formatter={(value) =>
                        formatCurrency(Number(value ?? 0), settings.currency)
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] font-medium text-slate-400">
                    Spent
                  </span>
                  <span className="text-base font-extrabold text-[#0F172A] tabular-nums dark:text-white">
                    {formatCurrency(metrics.monthlyExpenses, settings.currency, {
                      compact: true,
                    })}
                  </span>
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                {expenseBreakdown.slice(0, 5).map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate font-medium text-slate-600 dark:text-slate-300">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 tabular-nums">
                      <span className="text-slate-400">{item.percent}%</span>
                      <span className="font-bold text-[#0F172A] dark:text-slate-100">
                        {formatCurrency(item.value, settings.currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              title="No expenses this month"
              description="Expenses recorded this month will appear here."
            />
          )}
        </Card>
      </div>

      {/* Bottom Row: Recent Transactions Table + Monthly Budget Progress */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Transactions Table */}
        <Card className="lg:col-span-2" padding="none">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                Recent Transactions
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest account activity
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("transactions")}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-500/10"
            >
              View All
              <ChevronRight size={14} />
            </button>
          </div>

          {recentTransactions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:bg-slate-800/40">
                  <tr>
                    <th className="px-6 py-3.5">Transaction</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="hidden px-4 py-3.5 sm:table-cell">Method</th>
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-6 py-3.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentTransactions.map((tx) => {
                    const cat = categories.find((c) => c.name === tx.category);
                    return (
                      <tr
                        key={tx.id}
                        onClick={() => startEditTransaction(tx)}
                        className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: `${cat?.color ?? "#4F46E5"}18`,
                                color: cat?.color ?? "#4F46E5",
                              }}
                            >
                              <CategoryIcon
                                icon={cat?.icon ?? "sparkles"}
                                size={16}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#0F172A] dark:text-slate-100">
                                {tx.title}
                              </p>
                              <p className="truncate text-xs text-slate-400">
                                {tx.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            variant={
                              tx.type === "income" ? "success" : "indigo"
                            }
                          >
                            {tx.category}
                          </Badge>
                        </td>
                        <td className="hidden px-4 py-3.5 text-xs text-slate-500 sm:table-cell dark:text-slate-400">
                          {tx.paymentMethod}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                          {formatShortDate(tx.date)}
                        </td>
                        <td
                          className={`whitespace-nowrap px-6 py-3.5 text-right font-bold tabular-nums ${
                            tx.type === "income"
                              ? "text-[#16A34A]"
                              : "text-[#EF4444]"
                          }`}
                        >
                          {formatCurrency(
                            tx.type === "income" ? tx.amount : -tx.amount,
                            settings.currency,
                            { showSign: true }
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-6">
              <EmptyState
                title="No transactions recorded"
                description="Start tracking your cashflow by adding your first transaction."
              />
            </div>
          )}
        </Card>

        {/* Monthly Budget Progress */}
        <Card className="flex flex-col justify-between">
          <div>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  Monthly Budget
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Limit utilization
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate("budget")}
                className="text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
              >
                Manage
              </button>
            </div>

            {/* Overall Monthly Budget */}
            <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Total Used
                </span>
                <span className="text-sm font-extrabold text-[#0F172A] tabular-nums dark:text-white">
                  {budgetProgress.usedPercent}%
                </span>
              </div>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    budgetProgress.usedPercent >= 100
                      ? "bg-[#EF4444]"
                      : budgetProgress.usedPercent >= settings.alertThreshold
                      ? "bg-amber-500"
                      : "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED]"
                  }`}
                  style={{
                    width: `${Math.min(budgetProgress.usedPercent, 100)}%`,
                  }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-500 dark:text-slate-400">
                  {formatCurrency(metrics.monthlyExpenses, settings.currency)}{" "}
                  spent
                </span>
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  {budgetProgress.remaining >= 0
                    ? `${formatCurrency(
                        budgetProgress.remaining,
                        settings.currency
                      )} left`
                    : `${formatCurrency(
                        Math.abs(budgetProgress.remaining),
                        settings.currency
                      )} over`}
                </span>
              </div>
            </div>

            {/* Category Progress */}
            <div className="mt-5 space-y-4">
              {budgetProgress.categoryLimits.map(
                ({ cat, spent, limit, pct }) => {
                  const isWarning = pct >= settings.alertThreshold && pct < 100;
                  const isOver = pct >= 100;
                  return (
                    <div key={cat.id}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
                          {cat.name}
                          {(isWarning || isOver) && (
                            <AlertTriangle
                              size={13}
                              className={
                                isOver ? "text-[#EF4444]" : "text-amber-500"
                              }
                            />
                          )}
                        </span>
                        <span className="text-slate-500 tabular-nums dark:text-slate-400">
                          {formatCurrency(spent, settings.currency)} /{" "}
                          {formatCurrency(limit, settings.currency)}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(pct, 100)}%`,
                            backgroundColor: isOver
                              ? "#EF4444"
                              : isWarning
                              ? "#F59E0B"
                              : cat.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("budget")}
            className="mt-6 w-full rounded-xl border border-slate-200 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Adjust Category Budgets
          </button>
        </Card>
      </div>
    </div>
  );
}
