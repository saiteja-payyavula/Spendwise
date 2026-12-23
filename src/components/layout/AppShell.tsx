import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PlusCircle,
  BarChart3,
  PiggyBank,
  Tags,
  Settings,
  Search,
  Bell,
  Plus,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LogOut,
  Sun,
  Moon,
  Sparkles,
  CheckCheck,
  UserCheck,
} from "lucide-react";
import { useSpendWise } from "../../context/useSpendWise";
import type { PageRoute } from "../../types/finance";
import { formatCurrency, formatShortDate } from "../../utils/format";

interface NavItem {
  id: PageRoute;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Transactions", icon: ArrowLeftRight },
  { id: "add-transaction", label: "Add Transaction", icon: PlusCircle },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "budget", label: "Budget", icon: PiggyBank },
  { id: "categories", label: "Categories", icon: Tags },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AppShell({ children }: { children: ReactNode }) {
  const {
    activeRoute,
    navigate,
    globalSearch,
    setGlobalSearch,
    transactions,
    profile,
    settings,
    updateSettings,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    logout,
    startEditTransaction,
  } = useSpendWise();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults =
    globalSearch.trim().length > 0
      ? transactions
          .filter((tx) => {
            const q = globalSearch.toLowerCase();
            return (
              tx.title.toLowerCase().includes(q) ||
              tx.category.toLowerCase().includes(q) ||
              tx.paymentMethod.toLowerCase().includes(q)
            );
          })
          .slice(0, 5)
      : [];

  const initials = profile.name.trim()
    ? profile.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : (profile.email.trim().charAt(0) || "U").toUpperCase();

  const handleNavClick = (route: PageRoute) => {
    navigate(route);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar (Desktop) & Slide-out Drawer (Mobile) */}
      <aside
        aria-label="Primary navigation"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-300 dark:border-slate-800 dark:bg-slate-900 ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-64"
        } ${
          mobileMenuOpen
            ? "w-68 translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-18 items-center justify-between border-b border-slate-100 px-4 dark:border-slate-800 ${
            sidebarCollapsed ? "lg:justify-center lg:px-2" : "px-5"
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick("dashboard")}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-indigo-500/25">
              <Sparkles size={20} />
            </div>
            {(!sidebarCollapsed || mobileMenuOpen) && (
              <div className="min-w-0">
                <span className="block text-lg font-extrabold tracking-tight text-[#0F172A] dark:text-white">
                  Spend<span className="text-[#4F46E5] dark:text-indigo-400">Wise</span>
                </span>
                <span className="block text-[11px] font-medium text-slate-400">
                  Smart Finance SaaS
                </span>
              </div>
            )}
          </button>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 lg:hidden dark:hover:bg-slate-800"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav Links */}
        <div className="flex-1 overflow-y-auto px-3 py-5">
          {(!sidebarCollapsed || mobileMenuOpen) && (
            <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </p>
          )}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  aria-current={isActive ? "page" : undefined}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                    sidebarCollapsed && !mobileMenuOpen
                      ? "lg:justify-center lg:px-2"
                      : ""
                  } ${
                    isActive
                      ? "bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] text-white shadow-md shadow-indigo-500/20"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-100"
                  }`}
                >
                  <Icon
                    size={19}
                    className={`shrink-0 transition-transform duration-150 ${
                      isActive ? "text-white" : "group-hover:scale-105"
                    }`}
                  />
                  {(!sidebarCollapsed || mobileMenuOpen) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Promo / Collapse */}
        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          {(!sidebarCollapsed || mobileMenuOpen) && (
            <div className="mb-3 rounded-2xl bg-gradient-to-br from-indigo-50 via-violet-50 to-white p-4 ring-1 ring-indigo-100 dark:from-indigo-950/60 dark:via-violet-950/40 dark:to-slate-900 dark:ring-indigo-500/20">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#4F46E5]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#4F46E5] dark:bg-indigo-500/20 dark:text-indigo-300">
                  {profile.role}
                </span>
                <Sparkles size={14} className="text-[#7C3AED]" />
              </div>
              <p className="mt-2 text-xs font-bold text-[#0F172A] dark:text-slate-100">
                Smart Savings Active
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                Track category limits and get alerted before overspending.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            className="hidden w-full items-center justify-center gap-2 rounded-xl border border-slate-200/80 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 lg:flex dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            {sidebarCollapsed ? (
              <ChevronRight size={16} />
            ) : (
              <>
                <ChevronLeft size={16} />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-all duration-300 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-900/85">
          <div className="flex flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu size={20} />
            </button>

            {/* Global Search */}
            <div ref={searchRef} className="relative w-full max-w-md">
              <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-2 transition focus-within:border-[#4F46E5] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4F46E5]/15 dark:border-slate-700/80 dark:bg-slate-800/60 dark:focus-within:bg-slate-900">
                <Search size={16} className="shrink-0 text-slate-400" />
                <input
                  type="search"
                  value={globalSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setGlobalSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && globalSearch.trim()) {
                      setSearchFocused(false);
                      navigate("transactions");
                    }
                  }}
                  placeholder="Search transactions, categories..."
                  aria-label="Search transactions"
                  className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
                />
                {globalSearch && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearch("")}
                    aria-label="Clear search"
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Instant Search Results Popover */}
              {searchFocused && globalSearch.trim().length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-40 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-400 dark:border-slate-800">
                    Quick Matches ({searchResults.length})
                  </div>
                  {searchResults.length > 0 ? (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {searchResults.map((tx) => (
                        <button
                          key={tx.id}
                          type="button"
                          onClick={() => {
                            setSearchFocused(false);
                            startEditTransaction(tx);
                          }}
                          className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <div className="min-w-0 pr-3">
                            <p className="truncate text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                              {tx.title}
                            </p>
                            <p className="text-xs text-slate-400">
                              {tx.category} · {formatShortDate(tx.date)}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 text-sm font-bold tabular-nums ${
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
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center text-xs text-slate-400">
                      No matching transactions for "{globalSearch}"
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      navigate("transactions");
                    }}
                    className="w-full border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-center text-xs font-semibold text-[#4F46E5] hover:bg-indigo-50/70 dark:border-slate-800 dark:bg-slate-800/50 dark:text-indigo-400"
                  >
                    View all results in Transactions →
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => navigate("add-transaction")}
              className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#4F46E5] to-[#7C3AED] px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:opacity-95 sm:inline-flex"
            >
              <Plus size={15} />
              <span>Quick Add</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updateSettings({
                  theme: settings.theme === "light" ? "dark" : "light",
                })
              }
              aria-label={`Switch to ${
                settings.theme === "light" ? "dark" : "light"
              } theme`}
              className="rounded-xl border border-slate-200/80 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {settings.theme === "light" ? (
                <Moon size={18} />
              ) : (
                <Sun size={18} />
              )}
            </button>

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative rounded-xl border border-slate-200/80 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span className="absolute right-1.5 top-1.5 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EF4444]" />
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-12 z-40 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:w-96 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                    <div>
                      <h3 className="text-sm font-bold">Notifications</h3>
                      <p className="text-[11px] text-slate-400">
                        {unreadCount} unread alerts
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline dark:text-indigo-400"
                      >
                        <CheckCheck size={14} />
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            !n.read
                              ? "bg-indigo-50/40 dark:bg-indigo-950/20"
                              : ""
                          }`}
                        >
                          <span
                            className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                              n.type === "warning"
                                ? "bg-amber-500"
                                : n.type === "success"
                                ? "bg-[#16A34A]"
                                : n.type === "danger"
                                ? "bg-[#EF4444]"
                                : "bg-[#4F46E5]"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-xs font-bold text-[#0F172A] dark:text-slate-100">
                                {n.title}
                              </p>
                              <span className="shrink-0 text-[10px] text-slate-400">
                                {n.time}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              {n.message}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-8 text-center text-xs text-slate-400">
                        You&apos;re all caught up! No new alerts.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-label="Account menu"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 py-1.5 pl-1.5 pr-2.5 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold text-white"
                  style={{ backgroundColor: profile.avatarColor }}
                >
                  {initials}
                </div>
                <div className="hidden text-left md:block">
                  <p className="text-xs font-bold leading-tight text-[#0F172A] dark:text-slate-100">
                    {profile.name.trim() || "SpendWise User"}
                  </p>
                  <p className="text-[11px] leading-tight text-slate-400">
                    {profile.role}
                  </p>
                </div>
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-12 z-40 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-bold">
                      {profile.name.trim() || "SpendWise User"}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {profile.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate("settings");
                    }}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Settings size={15} />
                    Account & Preferences
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout("signup");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <UserCheck size={15} />
                    Switch / Create Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout("login");
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <LogOut size={15} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Responsive Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-200/80 bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden dark:border-slate-800 dark:bg-slate-900/95"
      >
        <MobileNavBtn
          label="Home"
          icon={LayoutDashboard}
          active={activeRoute === "dashboard"}
          onClick={() => navigate("dashboard")}
        />
        <MobileNavBtn
          label="History"
          icon={ArrowLeftRight}
          active={activeRoute === "transactions"}
          onClick={() => navigate("transactions")}
        />
        <button
          type="button"
          onClick={() => navigate("add-transaction")}
          aria-label="Add Transaction"
          className="-mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow-lg shadow-indigo-500/35 transition active:scale-95"
        >
          <Plus size={22} />
        </button>
        <MobileNavBtn
          label="Analytics"
          icon={BarChart3}
          active={activeRoute === "analytics"}
          onClick={() => navigate("analytics")}
        />
        <MobileNavBtn
          label="Budget"
          icon={PiggyBank}
          active={activeRoute === "budget"}
          onClick={() => navigate("budget")}
        />
      </nav>
    </div>
  );
}

function MobileNavBtn({
  label,
  icon: Icon,
  active,
  onClick,
}: {
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-semibold transition ${
        active
          ? "text-[#4F46E5] dark:text-indigo-400"
          : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
      }`}
    >
      <Icon size={19} />
      <span>{label}</span>
    </button>
  );
}
