import { useState } from "react";
import {
  UserRound,
  Mail,
  Save,
  Globe,
  Sun,
  Moon,
  Bell,
  Shield,
  RotateCcw,
  LogOut,
} from "lucide-react";
import { useSpendWise } from "../context/useSpendWise";
import { Card } from "../components/ui/Card";
import { CURRENCY_CONFIG } from "../utils/format";
import type { CurrencyCode, NotificationPreferences } from "../types/finance";

const AVATAR_COLORS = ["#4F46E5", "#7C3AED", "#0EA5E9", "#16A34A", "#EC4899"];

export function SettingsPage() {
  const {
    profile,
    settings,
    updateProfile,
    updateSettings,
    loadSampleData,
    resetDemoData,
    logout,
    showToast,
  } = useSpendWise();

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    updateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim() || "Personal Account",
      avatarColor,
      isDemo: profile.isDemo,
    });
  };

  const toggleNotif = (key: keyof NotificationPreferences) => {
    updateSettings({
      notifications: {
        ...settings.notifications,
        [key]: !settings.notifications[key],
      },
    });
    showToast({
      title: "Notification preference updated",
      variant: "info",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your profile, currency, visual theme, and notification rules.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* User Profile */}
          <Card>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-2.5 text-[#4F46E5] dark:bg-indigo-500/15 dark:text-indigo-400">
                <UserRound size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  User Profile
                </h2>
                <p className="text-xs text-slate-400">
                  Update your display identity across SpendWise
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex flex-wrap items-center gap-5">
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-md"
                  style={{ backgroundColor: avatarColor }}
                >
                  {initials || "SW"}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Avatar Accent
                  </p>
                  <div className="mt-2 flex gap-2">
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Avatar color ${c}`}
                        onClick={() => setAvatarColor(c)}
                        className={`h-6 w-6 rounded-full transition ${
                          avatarColor === c
                            ? "ring-2 ring-[#4F46E5] ring-offset-2 dark:ring-offset-slate-900"
                            : "opacity-75 hover:opacity-100"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Full Name
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                    <UserRound size={16} className="text-slate-400" />
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      placeholder="Enter your name"
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-transparent py-2.5 text-sm outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="profile-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Email Address
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 focus-within:border-[#4F46E5] focus-within:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                    <Mail size={16} className="text-slate-400" />
                    <input
                      id="profile-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-transparent py-2.5 text-sm outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="profile-role"
                    className="mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400"
                  >
                    Account Label
                  </label>
                  <input
                    id="profile-role"
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#4F46E5] focus:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:focus:bg-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
                >
                  <Save size={15} />
                  Save Profile
                </button>
              </div>
            </form>
          </Card>

          {/* Currency & Theme Preferences */}
          <Card>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-violet-50 p-2.5 text-[#7C3AED] dark:bg-violet-500/15 dark:text-violet-400">
                <Globe size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  Currency & Appearance
                </h2>
                <p className="text-xs text-slate-400">
                  Customize regional currency formatting and UI theme
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              {/* Currency Selector */}
              <div>
                <label
                  htmlFor="currency-select"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
                >
                  Display Currency
                </label>
                <select
                  id="currency-select"
                  value={settings.currency}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    updateSettings({ currency: next });
                    showToast({
                      title: `Currency switched to ${next}`,
                      variant: "success",
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-3 text-sm font-semibold outline-none focus:border-[#4F46E5] dark:border-slate-700 dark:bg-slate-800/60"
                >
                  {(Object.keys(CURRENCY_CONFIG) as CurrencyCode[]).map(
                    (code) => (
                      <option key={code} value={code}>
                        {CURRENCY_CONFIG[code].label}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* Theme Selector */}
              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Theme Mode
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateSettings({ theme: "light" })}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition ${
                      settings.theme === "light"
                        ? "border-[#4F46E5] bg-indigo-50 text-[#4F46E5]"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400"
                    }`}
                  >
                    <Sun size={16} />
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => updateSettings({ theme: "dark" })}
                    className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition ${
                      settings.theme === "dark"
                        ? "border-[#4F46E5] bg-indigo-500/20 text-indigo-300"
                        : "border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400"
                    }`}
                  >
                    <Moon size={16} />
                    Dark
                  </button>
                </div>
              </div>
            </div>
          </Card>

          {/* Notification Preferences */}
          <Card>
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <Bell size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  Notification Preferences
                </h2>
                <p className="text-xs text-slate-400">
                  Control when SpendWise alerts you about spending activity
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <ToggleRow
                label="Budget Threshold Alerts"
                description={`Notify when a category reaches ${settings.alertThreshold}% of its limit.`}
                enabled={settings.notifications.budgetAlerts}
                onToggle={() => toggleNotif("budgetAlerts")}
              />
              <ToggleRow
                label="Weekly Financial Digest"
                description="Receive a concise weekly summary of income, spending, and savings."
                enabled={settings.notifications.weeklySummary}
                onToggle={() => toggleNotif("weeklySummary")}
              />
              <ToggleRow
                label="Large Transaction Warnings"
                description="Flag unexpected single expenses above normal spending patterns."
                enabled={settings.notifications.largeTransactions}
                onToggle={() => toggleNotif("largeTransactions")}
              />
              <ToggleRow
                label="Upcoming Bill Reminders"
                description="Stay ahead of recurring rent, utility, and subscription charges."
                enabled={settings.notifications.billReminders}
                onToggle={() => toggleNotif("billReminders")}
              />
            </div>

            {/* Alert Threshold Slider */}
            <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">
                  Budget Warning Threshold
                </span>
                <span className="font-bold text-[#4F46E5] dark:text-indigo-400">
                  {settings.alertThreshold}%
                </span>
              </div>
              <input
                type="range"
                min="50"
                max="95"
                step="5"
                aria-label="Budget warning threshold percentage"
                value={settings.alertThreshold}
                onChange={(e) =>
                  updateSettings({ alertThreshold: Number(e.target.value) })
                }
                className="w-full accent-[#4F46E5]"
              />
            </div>
          </Card>
        </div>

        {/* Right Column: Account Settings */}
        <div className="space-y-6">
          <Card>
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-[#16A34A] dark:bg-emerald-500/15">
                <Shield size={20} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-white">
                  Account Controls
                </h2>
                <p className="text-xs text-slate-400">
                  Session & workspace data
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={loadSampleData}
                className="flex w-full items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/40 px-4 py-3 text-left text-xs font-semibold text-[#4F46E5] transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-indigo-950/20 dark:text-indigo-300"
              >
                <span>Load Sample Indian Transactions</span>
                <RotateCcw size={15} />
              </button>

              <button
                type="button"
                onClick={resetDemoData}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>Reset Workspace Defaults</span>
                <RotateCcw size={15} className="text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => logout("login")}
                className="flex w-full items-center justify-between rounded-xl border border-red-200 bg-red-50/50 px-4 py-3 text-left text-xs font-semibold text-[#EF4444] transition hover:bg-red-50 dark:border-red-500/30 dark:bg-red-950/20 dark:hover:bg-red-950/40"
              >
                <span>Sign Out to Auth Screen</span>
                <LogOut size={15} />
              </button>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-slate-400">
              All changes are automatically persisted locally in your browser
              so your customized categories, budgets, and transactions stay
              intact across reloads.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
      <div>
        <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
          {label}
        </p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={label}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
          enabled ? "bg-[#4F46E5]" : "bg-slate-300 dark:bg-slate-700"
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform mt-0.5 ${
            enabled ? "translate-x-5.5" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}
