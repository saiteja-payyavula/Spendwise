import { useMemo, useState } from "react";
import { Plus, Pencil, Trash2, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Modal } from "../components/ui/Modal";
import { EmptyState } from "../components/ui/EmptyState";
import type {
  Category,
  CategoryIconName,
  TransactionType,
} from "../types/finance";
import { formatCurrency } from "../utils/format";
import { CategoryIcon } from "../utils/icons";
import {
  CATEGORY_COLOR_OPTIONS,
  ICON_OPTIONS,
} from "../utils/iconConstants";

export function CategoriesPage() {
  const {
    categories,
    transactions,
    settings,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useSpendWise();

  const [tab, setTab] = useState<"all" | TransactionType>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [icon, setIcon] = useState<CategoryIconName>("utensils");
  const [color, setColor] = useState<string>(CATEGORY_COLOR_OPTIONS[0]);
  const [budgetLimit, setBudgetLimit] = useState<string>("2000");

  const statsMap = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const tx of transactions) {
      const prev = map.get(tx.category) ?? { count: 0, total: 0 };
      map.set(tx.category, {
        count: prev.count + 1,
        total: prev.total + tx.amount,
      });
    }
    return map;
  }, [transactions]);

  const visibleCategories = useMemo(() => {
    if (tab === "all") return categories;
    return categories.filter((c) => c.type === tab);
  }, [categories, tab]);

  const openAddModal = () => {
    setEditing(null);
    setName("");
    setType(tab === "income" ? "income" : "expense");
    setIcon("sparkles");
    setColor(CATEGORY_COLOR_OPTIONS[0]);
    setBudgetLimit("2000");
    setModalOpen(true);
  };

  const openEditModal = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setType(cat.type);
    setIcon(cat.icon);
    setColor(cat.color);
    setBudgetLimit(String(cat.budgetLimit ?? 0));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const payload = {
      name: name.trim(),
      type,
      icon,
      color,
      budgetLimit: type === "expense" ? Number(budgetLimit) || 0 : undefined,
    };

    if (editing) {
      updateCategory({ ...payload, id: editing.id });
    } else {
      addCategory(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Categories
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Organize income sources and expense buckets with custom icons and
            colors.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
        >
          <Plus size={18} />
          New Category
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          {(["all", "expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize transition ${
                tab === t
                  ? "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-sm"
                  : "text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {t === "all" ? "All Categories" : `${t} Categories`}
            </button>
          ))}
        </div>

        <p className="text-xs font-semibold text-slate-400">
          {visibleCategories.length} categories configured
        </p>
      </div>

      {/* Categories Grid */}
      {visibleCategories.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((cat) => {
            const stat = statsMap.get(cat.name) ?? { count: 0, total: 0 };
            return (
              <Card key={cat.id} hover>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${cat.color}18`,
                        color: cat.color,
                      }}
                    >
                      <CategoryIcon icon={cat.icon} size={22} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#0F172A] dark:text-white">
                        {cat.name}
                      </h3>
                      <div className="mt-1">
                        {cat.type === "income" ? (
                          <Badge variant="success">
                            <ArrowUpRight size={11} />
                            Income
                          </Badge>
                        ) : (
                          <Badge variant="indigo">
                            <ArrowDownRight size={11} />
                            Expense
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(cat)}
                      aria-label={`Edit ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-indigo-50 hover:text-[#4F46E5] dark:hover:bg-indigo-500/15"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-[#EF4444] dark:hover:bg-red-500/15"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">
                    {stat.count} {stat.count === 1 ? "entry" : "entries"}
                  </span>
                  <span className="font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                    {formatCurrency(stat.total, settings.currency)}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No categories in this view"
          description="Create a new category to start organizing your transactions."
          action={
            <button
              type="button"
              onClick={openAddModal}
              className="rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white"
            >
              Add Category
            </button>
          }
        />
      )}

      {/* Add / Edit Category Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Category" : "Create Category"}
        subtitle="Customize name, type, icon, and accent color."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType("expense")}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                type === "expense"
                  ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300"
                  : "border-slate-200 text-slate-500 dark:border-slate-700"
              }`}
            >
              Expense Category
            </button>
            <button
              type="button"
              onClick={() => setType("income")}
              className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                type === "income"
                  ? "border-[#16A34A] bg-emerald-50 text-[#16A34A] dark:bg-emerald-500/15"
                  : "border-slate-200 text-slate-500 dark:border-slate-700"
              }`}
            >
              Income Category
            </button>
          </div>

          <div>
            <label
              htmlFor="cat-name"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Category Name
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Subscriptions, Consulting"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          {type === "expense" && (
            <div>
              <label
                htmlFor="cat-budget"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400"
              >
                Monthly Budget Limit ({settings.currency})
              </label>
              <input
                id="cat-budget"
                type="number"
                min="0"
                step="10"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}

          {/* Icon Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Icon
            </label>
            <div className="grid grid-cols-8 gap-2">
              {ICON_OPTIONS.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  title={opt.label}
                  onClick={() => setIcon(opt.name)}
                  className={`flex h-9 items-center justify-center rounded-xl border transition ${
                    icon === opt.name
                      ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  }`}
                >
                  <CategoryIcon icon={opt.name} size={16} />
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Accent Color
            </label>
            <div className="flex flex-wrap gap-2.5">
              {CATEGORY_COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Select color ${c}`}
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition ${
                    color === c
                      ? "ring-2 ring-[#4F46E5] ring-offset-2 dark:ring-offset-slate-900"
                      : "opacity-80 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2 text-xs font-semibold text-white"
            >
              {editing ? "Save Changes" : "Create Category"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Category Confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category"
        subtitle="Existing transactions will keep their history."
        maxWidth="max-w-md"
      >
        {deleteTarget && (
          <div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to remove{" "}
              <span className="font-bold text-[#0F172A] dark:text-white">
                {deleteTarget.name}
              </span>
              ?
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteCategory(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="rounded-xl bg-[#EF4444] px-4 py-2 text-xs font-semibold text-white hover:bg-red-600"
              >
                Delete Category
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
