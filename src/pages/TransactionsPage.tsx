import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Filter,
  Pencil,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import type { Transaction, TransactionType } from "../types/finance";
import { formatCurrency, formatShortDate } from "../utils/format";
import { CategoryIcon } from "../utils/icons";

const PAGE_SIZE = 8;

export function TransactionsPage() {
  const {
    transactions,
    categories,
    settings,
    globalSearch,
    setGlobalSearch,
    navigate,
    startEditTransaction,
    deleteTransaction,
    loadSampleData,
  } = useSpendWise();

  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .filter((tx) => {
        if (typeFilter !== "all" && tx.type !== typeFilter) return false;
        if (categoryFilter !== "all" && tx.category !== categoryFilter)
          return false;
        if (dateFrom && tx.date < dateFrom) return false;
        if (dateTo && tx.date > dateTo) return false;
        if (q) {
          const matches =
            tx.title.toLowerCase().includes(q) ||
            tx.category.toLowerCase().includes(q) ||
            tx.description.toLowerCase().includes(q) ||
            tx.paymentMethod.toLowerCase().includes(q);
          if (!matches) return false;
        }
        return true;
      });
  }, [transactions, typeFilter, categoryFilter, dateFrom, dateTo, globalSearch]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const summary = useMemo(() => {
    const inc = filtered
      .filter((t) => t.type === "income")
      .reduce((s, t) => s + t.amount, 0);
    const exp = filtered
      .filter((t) => t.type === "expense")
      .reduce((s, t) => s + t.amount, 0);
    return { inc, exp, net: inc - exp };
  }, [filtered]);

  const hasActiveFilters =
    typeFilter !== "all" ||
    categoryFilter !== "all" ||
    dateFrom !== "" ||
    dateTo !== "" ||
    globalSearch.trim() !== "";

  const resetFilters = () => {
    setTypeFilter("all");
    setCategoryFilter("all");
    setDateFrom("");
    setDateTo("");
    setGlobalSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Search, filter, edit, and review your complete financial ledger.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("add-transaction")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {/* Quick Filtered Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Filtered Income
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#16A34A] tabular-nums">
              {formatCurrency(summary.inc, settings.currency, {
                showSign: true,
              })}
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-2.5 text-[#16A34A] dark:bg-emerald-500/15">
            <ArrowUpRight size={18} />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Filtered Expenses
            </p>
            <p className="mt-1 text-lg font-extrabold text-[#EF4444] tabular-nums">
              {formatCurrency(-summary.exp, settings.currency, {
                showSign: summary.exp > 0,
              })}
            </p>
          </div>
          <div className="rounded-xl bg-red-50 p-2.5 text-[#EF4444] dark:bg-red-500/15">
            <ArrowDownRight size={18} />
          </div>
        </Card>

        <Card padding="sm" className="flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400">Net Cashflow</p>
            <p className="mt-1 text-lg font-extrabold text-[#0F172A] tabular-nums dark:text-white">
              {formatCurrency(summary.net, settings.currency, {
                showSign: summary.net !== 0,
              })}
            </p>
          </div>
          <Badge variant="indigo">{filtered.length} entries</Badge>
        </Card>
      </div>

      {/* Filters Toolbar */}
      <Card padding="sm">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-12">
          {/* Search */}
          <div className="xl:col-span-4">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Search
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
              <Search size={15} className="text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Merchant, note, or payment method..."
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="xl:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Type
            </label>
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value as "all" | TransactionType);
                setPage(1);
              }}
              aria-label="Filter by transaction type"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800/60"
            >
              <option value="all">All Types</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="xl:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Category
            </label>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800/60"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Date From */}
          <div className="xl:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              From Date
            </label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setPage(1);
              }}
              aria-label="Filter from date"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800/60"
            />
          </div>

          {/* Date To */}
          <div className="xl:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              To Date
            </label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setPage(1);
              }}
              aria-label="Filter to date"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800/60"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <Filter size={13} />
              Showing {filtered.length} of {transactions.length} transactions
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
            >
              <RotateCcw size={13} />
              Reset Filters
            </button>
          </div>
        )}
      </Card>

      {/* Transactions Table */}
      <Card padding="none">
        {paginated.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:border-slate-800 dark:bg-slate-800/40">
                  <tr>
                    <th className="px-6 py-4">Transaction</th>
                    <th className="px-4 py-4">Type</th>
                    <th className="px-4 py-4">Category</th>
                    <th className="hidden px-4 py-4 md:table-cell">
                      Payment Method
                    </th>
                    <th className="px-4 py-4">Date</th>
                    <th className="px-4 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginated.map((tx) => {
                    const cat = categories.find((c) => c.name === tx.category);
                    return (
                      <tr
                        key={tx.id}
                        className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                              style={{
                                backgroundColor: `${cat?.color ?? "#4F46E5"}18`,
                                color: cat?.color ?? "#4F46E5",
                              }}
                            >
                              <CategoryIcon
                                icon={cat?.icon ?? "sparkles"}
                                size={17}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#0F172A] dark:text-slate-100">
                                {tx.title}
                              </p>
                              <p className="max-w-xs truncate text-xs text-slate-400">
                                {tx.description || "No description"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          {tx.type === "income" ? (
                            <Badge variant="success">
                              <ArrowUpRight size={12} />
                              Income
                            </Badge>
                          ) : (
                            <Badge variant="danger">
                              <ArrowDownRight size={12} />
                              Expense
                            </Badge>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{
                                backgroundColor: cat?.color ?? "#4F46E5",
                              }}
                            />
                            {tx.category}
                          </span>
                        </td>

                        <td className="hidden px-4 py-4 text-xs text-slate-500 md:table-cell dark:text-slate-400">
                          {tx.paymentMethod}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                          {formatShortDate(tx.date)}
                        </td>

                        <td
                          className={`whitespace-nowrap px-4 py-4 text-right font-bold tabular-nums ${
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

                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEditTransaction(tx)}
                              aria-label={`Edit ${tx.title}`}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-[#4F46E5] dark:hover:bg-indigo-500/15 dark:hover:text-indigo-400"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(tx)}
                              aria-label={`Delete ${tx.title}`}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-[#EF4444] dark:hover:bg-red-500/15"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing{" "}
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  {(currentPage - 1) * PAGE_SIZE + 1}
                </span>
                –
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  {Math.min(currentPage * PAGE_SIZE, filtered.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                  {filtered.length}
                </span>{" "}
                transactions
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                  aria-label="Previous page"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`h-8 w-8 rounded-lg text-xs font-bold transition outline-none focus-visible:ring-2 focus-visible:ring-[#4F46E5] ${
                        num === currentPage
                          ? "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-sm"
                          : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                      }`}
                    >
                      {num}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))
                  }
                  aria-label="Next page"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="p-6">
            <EmptyState
              title="No matching transactions"
              description={
                hasActiveFilters
                  ? "No transactions match your current search or filter criteria."
                  : "You haven't recorded any transactions yet."
              }
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Clear All Filters
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={loadSampleData}
                      className="rounded-xl border border-indigo-200 px-4 py-2 text-xs font-semibold text-[#4F46E5] hover:bg-indigo-50 dark:border-indigo-500/40 dark:text-indigo-300"
                    >
                      Load Sample Indian Data
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("add-transaction")}
                      className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Add First Transaction
                    </button>
                  </div>
                )
              }
            />
          </div>
        )}
      </Card>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Transaction"
        subtitle="This action cannot be undone."
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                {deleteTarget.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {deleteTarget.category} · {formatShortDate(deleteTarget.date)} ·{" "}
                {formatCurrency(deleteTarget.amount, settings.currency)}
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTransaction(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
              >
                Delete Transaction
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
