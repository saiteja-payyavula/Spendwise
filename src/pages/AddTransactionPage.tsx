import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  Smartphone,
  QrCode,
  Wallet,
  Banknote,
  Landmark,
  Calendar,
  FileText,
  Check,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import type { PaymentMethod, TransactionType } from "../types/finance";
import {
  formatCurrency,
  getCurrencySymbol,
  getTodayISODate,
} from "../utils/format";
import { CategoryIcon } from "../utils/icons";

const PAYMENT_METHOD_OPTIONS: {
  method: PaymentMethod;
  icon: LucideIcon;
  hint: string;
}[] = [
  { method: "UPI", icon: QrCode, hint: "BHIM / Bank UPI" },
  { method: "Google Pay", icon: Smartphone, hint: "GPay instant" },
  { method: "PhonePe", icon: Smartphone, hint: "PhonePe UPI" },
  { method: "Paytm", icon: Wallet, hint: "Paytm UPI / Wallet" },
  { method: "Cash", icon: Banknote, hint: "Physical cash" },
  { method: "Debit Card", icon: CreditCard, hint: "RuPay / Visa / MC" },
  { method: "Credit Card", icon: CreditCard, hint: "Credit card" },
  { method: "Net Banking", icon: Landmark, hint: "NEFT / IMPS / RTGS" },
];

export function AddTransactionPage() {
  const {
    categories,
    transactions,
    settings,
    editingTransaction,
    clearEditingTransaction,
    addTransaction,
    updateTransaction,
    navigate,
  } = useSpendWise();

  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>(
    editingTransaction?.type ?? "expense"
  );
  const [title, setTitle] = useState(editingTransaction?.title ?? "");
  const [amount, setAmount] = useState(
    editingTransaction ? String(editingTransaction.amount) : ""
  );
  const [category, setCategory] = useState(
    editingTransaction?.category ?? "Food & Dining"
  );
  const [date, setDate] = useState(
    editingTransaction?.date ?? getTodayISODate()
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    editingTransaction?.paymentMethod ?? "UPI"
  );
  const [description, setDescription] = useState(
    editingTransaction?.description ?? ""
  );
  const [error, setError] = useState("");

  const availableCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType);
    const nextCats = categories.filter((c) => c.type === nextType);
    if (
      nextCats.length > 0 &&
      !nextCats.some((c) => c.name === category)
    ) {
      setCategory(nextCats[0].name);
    }
  };

  const currentBalance = useMemo(() => {
    return transactions.reduce(
      (sum, t) => sum + (t.type === "income" ? t.amount : -t.amount),
      0
    );
  }, [transactions]);

  const numericAmount = Number(amount) || 0;
  const projectedBalance =
    type === "income"
      ? currentBalance + numericAmount
      : currentBalance - numericAmount;

  const selectedCatObj = categories.find((c) => c.name === category);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Please enter a merchant or transaction title.");
      return;
    }
    if (numericAmount <= 0) {
      setError("Please enter a valid amount greater than zero.");
      return;
    }
    if (!category) {
      setError("Please select a category.");
      return;
    }

    if (editingTransaction) {
      updateTransaction({
        id: editingTransaction.id,
        title: title.trim(),
        amount: numericAmount,
        type,
        category,
        date,
        paymentMethod,
        description: description.trim(),
      });
      clearEditingTransaction();
    } else {
      addTransaction({
        title: title.trim(),
        amount: numericAmount,
        type,
        category,
        date,
        paymentMethod,
        description: description.trim(),
      });
    }

    navigate("transactions");
  };

  const handleCancel = () => {
    clearEditingTransaction();
    navigate("transactions");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleCancel}
          aria-label="Back to transactions"
          className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {isEditing
              ? "Update transaction details and recalculate your ledger."
              : "Record a new income or expense entry in Indian Rupees (₹)."}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Card */}
        <Card className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-[#EF4444] dark:border-red-500/30 dark:bg-red-500/10"
              >
                {error}
              </div>
            )}

            {/* Transaction Type Selector */}
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
                Transaction Type
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleTypeChange("expense")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3.5 text-sm font-bold transition ${
                    type === "expense"
                      ? "border-[#EF4444] bg-red-50 text-[#EF4444] shadow-xs dark:bg-red-500/15"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <ArrowDownRight size={18} />
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange("income")}
                  className={`flex items-center justify-center gap-2 rounded-xl border py-3.5 text-sm font-bold transition ${
                    type === "income"
                      ? "border-[#16A34A] bg-emerald-50 text-[#16A34A] shadow-xs dark:bg-emerald-500/15"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <ArrowUpRight size={18} />
                  Income
                </button>
              </div>
            </div>

            {/* Title & Amount */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tx-title"
                  className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Merchant / Title
                </label>
                <input
                  id="tx-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === "income"
                      ? "e.g. Monthly Salary, Freelance Income"
                      : "e.g. Paradise Biryani, Swiggy, DMart"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm outline-none transition focus:border-[#4F46E5] focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/15 dark:border-slate-700 dark:bg-slate-800/60 dark:focus:bg-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="tx-amount"
                  className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Amount ({settings.currency})
                </label>
                <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50/70 px-4 transition focus-within:border-[#4F46E5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4F46E5]/15 dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                  <span className="mr-2 text-base font-bold text-slate-400">
                    {getCurrencySymbol(settings.currency)}
                  </span>
                  <input
                    id="tx-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full bg-transparent py-3 text-base font-bold tabular-nums outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Category Dropdown & Date Picker */}
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tx-category"
                  className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Category
                </label>
                <select
                  id="tx-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm outline-none transition focus:border-[#4F46E5] focus:bg-white focus:ring-2 focus:ring-[#4F46E5]/15 dark:border-slate-700 dark:bg-slate-800/60 dark:focus:bg-slate-900"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="tx-date"
                  className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200"
                >
                  Date
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 focus-within:border-[#4F46E5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4F46E5]/15 dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                  <Calendar size={16} className="text-slate-400" />
                  <input
                    id="tx-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Indian Payment Methods */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {PAYMENT_METHOD_OPTIONS.map(({ method, icon: Icon, hint }) => {
                  const active = paymentMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                        active
                          ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-300"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <Icon size={15} className="shrink-0" />
                      <div className="min-w-0">
                        <span className="block truncate text-xs font-bold">
                          {method}
                        </span>
                        <span className="block truncate text-[10px] opacity-70">
                          {hint}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="tx-desc"
                className="mb-2 block text-sm font-semibold text-[#0F172A] dark:text-slate-200"
              >
                Description & Notes
              </label>
              <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 focus-within:border-[#4F46E5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4F46E5]/15 dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                <FileText size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <textarea
                  id="tx-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional UPI ref, bill note, or memo..."
                  className="w-full resize-none bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
              >
                <Check size={17} />
                {isEditing ? "Update Transaction" : "Save Transaction"}
              </button>
            </div>
          </form>
        </Card>

        {/* Live Preview Card */}
        <div className="space-y-5">
          <Card className="bg-gradient-to-br from-white to-indigo-50/40 dark:from-slate-900 dark:to-indigo-950/20">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Live Receipt Preview
              </span>
              <Sparkles size={16} className="text-[#7C3AED]" />
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${selectedCatObj?.color ?? "#4F46E5"}18`,
                    color: selectedCatObj?.color ?? "#4F46E5",
                  }}
                >
                  <CategoryIcon
                    icon={selectedCatObj?.icon ?? "sparkles"}
                    size={20}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                    {title.trim() || "Transaction Title"}
                  </p>
                  <p className="text-xs text-slate-400">
                    {category} · {paymentMethod}
                  </p>
                </div>
              </div>

              <div className="my-5 border-y border-dashed border-slate-200 py-4 text-center dark:border-slate-800">
                <Badge
                  variant={type === "income" ? "success" : "danger"}
                  className="mb-2"
                >
                  {type === "income" ? "Incoming Credit" : "Outgoing Expense"}
                </Badge>
                <p
                  className={`text-3xl font-extrabold tabular-nums ${
                    type === "income" ? "text-[#16A34A]" : "text-[#EF4444]"
                  }`}
                >
                  {formatCurrency(
                    type === "income" ? numericAmount : -numericAmount,
                    settings.currency,
                    { showSign: numericAmount > 0 }
                  )}
                </p>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Current Balance</span>
                  <span className="font-semibold text-[#0F172A] tabular-nums dark:text-slate-200">
                    {formatCurrency(currentBalance, settings.currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>After Transaction</span>
                  <span className="font-bold text-[#4F46E5] tabular-nums dark:text-indigo-400">
                    {formatCurrency(projectedBalance, settings.currency)}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
