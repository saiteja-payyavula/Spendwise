import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Pencil,
  PiggyBank,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";
import {
  formatCurrency,
  formatMonthLabel,
  getTodayISODate,
} from "../utils/format";
import { CategoryIcon } from "../utils/icons";
import type { Category } from "../types/finance";

export function BudgetPage() {
  const {
    transactions,
    categories,
    settings,
    updateSettings,
    updateCategory,
    showToast,
    navigate,
  } = useSpendWise();

  const [editingMonthly, setEditingMonthly] = useState(false);
  const [monthlyInput, setMonthlyInput] = useState(
    String(settings.monthlyBudget)
  );
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catLimitInput, setCatLimitInput] = useState("");

  const currentMonthKey = useMemo(() => {
    if (transactions.length === 0) return getTodayISODate().slice(0, 7);
    const sorted = [...transactions].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
    return sorted[0].date.slice(0, 7);
  }, [transactions]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense"),
    [categories]
  );

  const budgetData = useMemo(() => {
    const monthExpenses = transactions.filter(
      (t) => t.type === "expense" && t.date.startsWith(currentMonthKey)
    );
    const totalSpent = monthExpenses.reduce((s, t) => s + t.amount, 0);
    const remaining = settings.monthlyBudget - totalSpent;
    const utilization =
      settings.monthlyBudget > 0
        ? Math.round((totalSpent / settings.monthlyBudget) * 100)
        : 0;

    const rows = expenseCategories.map((cat) => {
      const spent = monthExpenses
        .filter((t) => t.category === cat.name)
        .reduce((s, t) => s + t.amount, 0);
      const limit = cat.budgetLimit ?? 0;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const catRemaining = limit - spent;
      const status: "healthy" | "warning" | "over" | "unset" =
        limit <= 0
          ? "unset"
          : pct >= 100
          ? "over"
          : pct >= settings.alertThreshold
          ? "warning"
          : "healthy";

      return { cat, spent, limit, pct, catRemaining, status };
    });

    const warningsCount = rows.filter(
      (r) => r.status === "warning" || r.status === "over"
    ).length;

    return { totalSpent, remaining, utilization, rows, warningsCount };
  }, [
    transactions,
    currentMonthKey,
    settings.monthlyBudget,
    settings.alertThreshold,
    expenseCategories,
  ]);

  const handleSaveMonthly = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(monthlyInput);
    if (val <= 0) return;
    updateSettings({ monthlyBudget: val });
    showToast({
      title: "Monthly budget updated",
      description: `New limit set to ${formatCurrency(val, settings.currency)}.`,
      variant: "success",
    });
    setEditingMonthly(false);
  };

  const handleSaveCatLimit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;
    const val = Math.max(0, Number(catLimitInput) || 0);
    updateCategory({ ...editingCat, budgetLimit: val });
    setEditingCat(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
              Monthly Budget
            </h1>
            <Badge variant="indigo">{formatMonthLabel(currentMonthKey)}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor category spending limits and receive early warnings at{" "}
            {settings.alertThreshold}% utilization.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setMonthlyInput(String(settings.monthlyBudget));
            setEditingMonthly(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
        >
          <Pencil size={15} />
          Edit Monthly Limit
        </button>
      </div>

      {/* Monthly Budget Overview Hero Card */}
      <Card className="bg-gradient-to-br from-white via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-sm">
                  <PiggyBank size={22} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                    Overall Budget Overview
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Alert threshold active at {settings.alertThreshold}%
                  </p>
                </div>
              </div>

              {budgetData.utilization >= 100 ? (
                <Badge variant="danger">
                  <ShieldAlert size={13} />
                  Over Monthly Limit
                </Badge>
              ) : budgetData.utilization >= settings.alertThreshold ? (
                <Badge variant="warning">
                  <AlertTriangle size={13} />
                  Approaching Limit
                </Badge>
              ) : (
                <Badge variant="success">
                  <CheckCircle2 size={13} />
                  On Track
                </Badge>
              )}
            </div>

            <div className="mt-6">
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                  {formatCurrency(budgetData.totalSpent, settings.currency)}{" "}
                  <span className="font-normal text-slate-400">
                    of{" "}
                    {formatCurrency(settings.monthlyBudget, settings.currency)}
                  </span>
                </span>
                <span className="text-lg font-extrabold text-[#4F46E5] tabular-nums dark:text-indigo-400">
                  {budgetData.utilization}%
                </span>
              </div>

              <div className="h-3.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    budgetData.utilization >= 100
                      ? "bg-[#EF4444]"
                      : budgetData.utilization >= settings.alertThreshold
                      ? "bg-amber-500"
                      : "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED]"
                  }`}
                  style={{ width: `${Math.min(budgetData.utilization, 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 lg:grid-cols-1 dark:border-slate-800 dark:bg-slate-900/80">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Remaining Budget
              </p>
              <p
                className={`mt-1 text-xl font-extrabold tabular-nums ${
                  budgetData.remaining >= 0
                    ? "text-[#16A34A]"
                    : "text-[#EF4444]"
                }`}
              >
                {budgetData.remaining >= 0
                  ? formatCurrency(budgetData.remaining, settings.currency)
                  : `-${formatCurrency(
                      Math.abs(budgetData.remaining),
                      settings.currency
                    )}`}
              </p>
            </div>
            <div className="border-slate-100 lg:border-t lg:pt-3 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-400">
                Active Category Alerts
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-[#0F172A] dark:text-white">
                {budgetData.warningsCount}
                <span className="text-xs font-medium text-slate-400">
                  categories near/over limit
                </span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Category-Wise Budgets Grid */}
      {budgetData.rows.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {budgetData.rows.map(
            ({ cat, spent, limit, pct, catRemaining, status }) => (
              <Card key={cat.id} hover>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor: `${cat.color}18`,
                        color: cat.color,
                      }}
                    >
                      <CategoryIcon icon={cat.icon} size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Limit:{" "}
                        {limit > 0
                          ? formatCurrency(limit, settings.currency)
                          : "Not set"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingCat(cat);
                      setCatLimitInput(String(cat.budgetLimit ?? 0));
                    }}
                    aria-label={`Edit budget for ${cat.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-[#4F46E5] dark:hover:bg-slate-800"
                  >
                    <Pencil size={15} />
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                      {formatCurrency(spent, settings.currency)} spent
                    </span>
                    <span className="font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                      {limit > 0 ? `${pct}%` : "—"}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${limit > 0 ? Math.min(pct, 100) : 0}%`,
                        backgroundColor:
                          status === "over"
                            ? "#EF4444"
                            : status === "warning"
                            ? "#F59E0B"
                            : cat.color,
                      }}
                    />
                  </div>
                </div>

                {/* Footer Status */}
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                  {status === "over" ? (
                    <Badge variant="danger">
                      <AlertTriangle size={12} />
                      Over by{" "}
                      {formatCurrency(
                        Math.abs(catRemaining),
                        settings.currency
                      )}
                    </Badge>
                  ) : status === "warning" ? (
                    <Badge variant="warning">
                      <AlertTriangle size={12} />
                      Approaching limit
                    </Badge>
                  ) : status === "unset" ? (
                    <Badge variant="neutral">No limit configured</Badge>
                  ) : (
                    <Badge variant="success">
                      <TrendingUp size={12} />
                      Healthy
                    </Badge>
                  )}

                  {limit > 0 && (
                    <span className="font-semibold text-slate-500 tabular-nums dark:text-slate-400">
                      {catRemaining >= 0
                        ? `${formatCurrency(
                            catRemaining,
                            settings.currency
                          )} left`
                        : "Exceeded"}
                    </span>
                  )}
                </div>
              </Card>
            )
          )}
        </div>
      ) : (
        <EmptyState
          title="No expense categories"
          description="Create expense categories first to assign monthly spending limits."
          action={
            <button
              type="button"
              onClick={() => navigate("categories")}
              className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white"
            >
              Go to Categories
            </button>
          }
        />
      )}

      {/* Edit Overall Monthly Budget Modal */}
      <Modal
        open={editingMonthly}
        onClose={() => setEditingMonthly(false)}
        title="Edit Monthly Budget"
        subtitle="Set your total spending target for the month."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveMonthly} className="space-y-4">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="mb-1.5 block text-sm font-semibold"
            >
              Monthly Limit ({settings.currency})
            </label>
            <input
              id="monthly-budget-input"
              type="number"
              min="1"
              step="10"
              required
              value={monthlyInput}
              onChange={(e) => setMonthlyInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingMonthly(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2 text-xs font-semibold text-white"
            >
              Save Budget
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Category Limit Modal */}
      <Modal
        open={Boolean(editingCat)}
        onClose={() => setEditingCat(null)}
        title={`Edit ${editingCat?.name ?? ""} Limit`}
        subtitle="Set a monthly spending cap for this category (0 for no limit)."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveCatLimit} className="space-y-4">
          <div>
            <label
              htmlFor="cat-limit-input"
              className="mb-1.5 block text-sm font-semibold"
            >
              Category Limit ({settings.currency})
            </label>
            <input
              id="cat-limit-input"
              type="number"
              min="0"
              step="10"
              required
              value={catLimitInput}
              onChange={(e) => setCatLimitInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditingCat(null)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2 text-xs font-semibold text-white"
            >
              Update Limit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
