import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  DEFAULT_USER_PROFILE,
  DEMO_INDIAN_TRANSACTIONS,
  DEMO_NOTIFICATIONS,
  DEMO_USER_EMAIL,
} from "../data/seedData";
import type {
  AppNotification,
  AppSettings,
  AuthView,
  Category,
  CategoryIconName,
  PageRoute,
  PaymentMethod,
  ToastMessage,
  Transaction,
  TransactionType,
  UserProfile,
} from "../types/finance";
import {
  SpendWiseContext,
  type SpendWiseContextValue,
} from "./useSpendWise";
import {
  apiGoogleAuth,
  apiLogin,
  apiRegister,
  apiMe,
  apiUpdateProfile,
  apiLogout,
  apiListTransactions,
  apiCreateTransaction,
  apiUpdateTransaction,
  apiDeleteTransaction,
  apiListCategories,
  apiCreateCategory,
  apiUpdateCategory,
  apiDeleteCategory,
  apiListBudgets,
  apiSaveBudget,
  type ApiTransaction,
  type ApiCategory,
} from "../lib/api";

const STORAGE_KEYS = {
  currentEmail: "spendwise_v3_current_email",
  auth: "spendwise_v3_auth",
  theme: "spendwise_v3_theme",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isDemoEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_USER_EMAIL;
}

function createFreshUserAccount(name: string, email: string) {
  return {
    profile: {
      name: name.trim(),
      email: email.trim(),
      role: "Personal Account",
      avatarColor: "#4F46E5",
      isDemo: false,
    },
    transactions: [],
    categories: [...DEFAULT_CATEGORIES],
    settings: { ...DEFAULT_SETTINGS },
    notifications: [],
  };
}

function apiTxToTx(t: ApiTransaction): Transaction {
  return {
    id: t.id,
    title: t.title,
    amount: Number(t.amount),
    type: t.type as TransactionType,
    category: t.category,
    date: t.date.slice(0, 10),
    paymentMethod: t.paymentMethod as PaymentMethod,
    description: t.description ?? "",
  };
}

function txToApiInput(tx: Omit<Transaction, "id">) {
  return {
    title: tx.title,
    amount: tx.amount,
    type: tx.type,
    category: tx.category,
    date: tx.date,
    paymentMethod: tx.paymentMethod,
    description: tx.description,
  };
}

function apiCatToCat(c: ApiCategory): Category {
  return {
    id: c.id,
    name: c.name,
    type: c.type as TransactionType,
    icon: (c.icon ?? "sparkles") as CategoryIconName,
    color: c.color ?? "#4F46E5",
    budgetLimit: c.budgetLimit ?? undefined,
  };
}

export function SpendWiseProvider({ children }: { children: ReactNode }) {
  const [activeRoute, setActiveRoute] = useState<PageRoute>("dashboard");
  const [editingTransaction, setEditingTransaction] =
    useState<Transaction | null>(null);
  const [globalSearch, setGlobalSearch] = useState("");
  const [isPageTransitioning, setIsPageTransitioning] = useState(false);

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readStorage(STORAGE_KEYS.auth, true)
  );
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [authView, setAuthView] = useState<AuthView>("login");

  const [currentEmail, setCurrentEmail] = useState<string>(() => {
    const savedEmail = readStorage<string>(
      STORAGE_KEYS.currentEmail,
      DEMO_USER_EMAIL
    );
    return savedEmail || DEMO_USER_EMAIL;
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [profile, setProfile] = useState<UserProfile>(() => ({
    name: "",
    email: "",
    role: "",
    avatarColor: "#4F46E5",
    isDemo: false,
  }));
  const [settings, setSettings] = useState<AppSettings>(() => ({
    ...DEFAULT_SETTINGS,
    theme: (readStorage(STORAGE_KEYS.theme, "light") as "light" | "dark"),
  }));
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem(STORAGE_KEYS.theme, settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.currentEmail, JSON.stringify(currentEmail));
  }, [currentEmail]);

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const loadRealUserData = useCallback(async (email: string, name?: string) => {
    try {
      const [txRes, catRes, budRes] = await Promise.all([
        apiListTransactions(),
        apiListCategories(),
        apiListBudgets(),
      ]);
      setTransactions(txRes.transactions.map(apiTxToTx));
      setCategories(catRes.categories.map(apiCatToCat));
      const currentMonth = new Date().toISOString().slice(0, 7);
      const currentBudget = budRes.budgets.find((b) => b.month === currentMonth);
      setSettings((prev) => ({
        ...prev,
        monthlyBudget: currentBudget ? currentBudget.amount : prev.monthlyBudget,
      }));
      setProfile((prev) => ({
        ...prev,
        name: name || prev.name,
        email,
        role: "Personal Account",
        isDemo: false,
      }));
      if (catRes.categories.length === 0 && !isDemoEmail(email)) {
        console.warn("[loadRealUserData] No categories found for user, seeding defaults");
        const defaults = [
          { name: "Food & Dining", type: "expense" as const, icon: "utensils", color: "#7C3AED", budgetLimit: 4000 },
          { name: "Shopping", type: "expense" as const, icon: "shopping-bag", color: "#EC4899", budgetLimit: 8500 },
          { name: "Groceries", type: "expense" as const, icon: "shopping-cart", color: "#14B8A6", budgetLimit: 4500 },
          { name: "Transportation", type: "expense" as const, icon: "car", color: "#0EA5E9", budgetLimit: 3000 },
          { name: "Bills & Utilities", type: "expense" as const, icon: "zap", color: "#F59E0B", budgetLimit: 3500 },
          { name: "Entertainment", type: "expense" as const, icon: "film", color: "#8B5CF6", budgetLimit: 2000 },
          { name: "Healthcare", type: "expense" as const, icon: "heart-pulse", color: "#EF4444", budgetLimit: 2500 },
          { name: "Education", type: "expense" as const, icon: "graduation-cap", color: "#6366F1", budgetLimit: 3000 },
          { name: "Rent", type: "expense" as const, icon: "home", color: "#4F46E5", budgetLimit: 15000 },
          { name: "Travel", type: "expense" as const, icon: "plane", color: "#0284C7", budgetLimit: 4000 },
          { name: "Personal Care", type: "expense" as const, icon: "smile", color: "#D946EF", budgetLimit: 2000 },
          { name: "Salary", type: "income" as const, icon: "briefcase", color: "#16A34A" },
          { name: "Freelance Income", type: "income" as const, icon: "laptop", color: "#4F46E5" },
          { name: "Business Income", type: "income" as const, icon: "trending-up", color: "#0EA5E9" },
          { name: "Other Income", type: "income" as const, icon: "coins", color: "#7C3AED" },
        ];
        for (const cat of defaults) {
          try {
            const created = await apiCreateCategory({
              name: cat.name,
              type: cat.type,
              icon: cat.icon,
              color: cat.color,
              budgetLimit: cat.budgetLimit ?? null,
            });
            const newCat = apiCatToCat(created.category);
            setCategories((prev) => [...prev, newCat]);
          // eslint-disable-next-line no-empty
          } catch {
          }
        }
      }
    } catch (err) {
      showToast({
        title: "Failed to load your data",
        description: (err as Error)?.message ?? "Unable to load transactions and categories.",
        variant: "error",
      });
      throw err;
    }
  }, [showToast]);

  // Restore session from http-only cookie on mount
  useEffect(() => {
    let mounted = true;
    const initAuth = async () => {
      try {
        const { user: u } = await apiMe();
        if (!mounted) return;
        setCurrentEmail(u.email);
        setIsAuthenticated(true);
        await loadRealUserData(u.email, u.name);
      } catch {
        if (!mounted) return;
        setIsAuthenticated(false);
        setCurrentEmail((prev) => (isDemoEmail(prev) ? prev : DEMO_USER_EMAIL));
      } finally {
        if (mounted) setIsAuthLoading(false);
      }
    };
    initAuth();
    return () => {
      mounted = false;
    };
  }, [loadRealUserData]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((route: PageRoute) => {
    if (route !== "add-transaction") {
      setEditingTransaction(null);
    }
    setIsPageTransitioning(true);
    setActiveRoute(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.setTimeout(() => setIsPageTransitioning(false), 180);
  }, []);

  const startEditTransaction = useCallback((tx: Transaction) => {
    setEditingTransaction(tx);
    setActiveRoute("add-transaction");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const clearEditingTransaction = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const normalized = (email || DEMO_USER_EMAIL).trim().toLowerCase();
      try {
        if (isDemoEmail(normalized)) {
          setCurrentEmail(DEMO_USER_EMAIL);
          setIsAuthenticated(true);
          setActiveRoute("dashboard");
          setEditingTransaction(null);
          setGlobalSearch("");
          showToast({
            title: "Signed in to Demo Workspace",
            description: "Exploring sample Indian transactions in ₹ INR.",
            variant: "info",
          });
          return;
        }
        const { user: u } = await apiLogin({ email: normalized, password });
        setCurrentEmail(u.email);
        setIsAuthenticated(true);
        setActiveRoute("dashboard");
        setEditingTransaction(null);
        setGlobalSearch("");
        await loadRealUserData(u.email, u.name);
        const firstName = u.name.trim().split(/\s+/)[0] ?? "";
        showToast({
          title: firstName ? `Welcome back, ${firstName}!` : "Welcome back!",
          description: `Signed in as ${u.email}`,
          variant: "success",
        });
      } catch (err: unknown) {
        showToast({
          title: "Login failed",
          description: (err as Error)?.message ?? "Invalid credentials",
          variant: "error",
        });
        throw err;
      }
    },
    [loadRealUserData, showToast]
  );

  const googleLogin = useCallback(
    async (credential: string) => {
      console.log("[googleLogin] Google credential received");
      try {
        const { user: u } = await apiGoogleAuth({ credential });
        console.log("[googleLogin] Backend authentication successful");
        setCurrentEmail(u.email);
        setIsAuthenticated(true);
        setActiveRoute("dashboard");
        setEditingTransaction(null);
        setGlobalSearch("");
        await loadRealUserData(u.email, u.name);
        const firstName = u.name.trim().split(/\s+/)[0] ?? "";
        showToast({
          title: firstName ? `Welcome back, ${firstName}!` : "Welcome back!",
          description: `Signed in with Google as ${u.email}`,
          variant: "success",
        });
      } catch (err: unknown) {
        console.log("[googleLogin] Google authentication failed");
        showToast({
          title: "Google sign-in failed",
          description: (err as Error)?.message ?? "Please try again.",
          variant: "error",
        });
        throw err;
      }
    },
    [loadRealUserData, showToast]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const normalized = email.trim().toLowerCase();
      try {
        if (isDemoEmail(normalized)) {
          const fresh = createFreshUserAccount(name, email);
          setProfile(fresh.profile);
          setTransactions(fresh.transactions);
          setCategories(fresh.categories);
          setSettings(fresh.settings);
          setNotifications(fresh.notifications);
          setCurrentEmail(DEMO_USER_EMAIL);
          setIsAuthenticated(true);
          setActiveRoute("dashboard");
          setEditingTransaction(null);
          setGlobalSearch("");
          showToast({
            title: `Welcome to SpendWise, ${name.trim().split(" ")[0]}!`,
            description: "Your personal INR expense ledger is ready.",
            variant: "success",
          });
          return;
        }
        const { user: u } = await apiRegister({ name, email: normalized, password });
        setCurrentEmail(u.email);
        setIsAuthenticated(true);
        setActiveRoute("dashboard");
        setEditingTransaction(null);
        setGlobalSearch("");
        await loadRealUserData(u.email, u.name);
        showToast({
          title: `Welcome to SpendWise, ${name.trim().split(" ")[0]}!`,
          description: "Your personal INR expense ledger is ready.",
          variant: "success",
        });
      } catch (err: unknown) {
        showToast({
          title: "Signup failed",
          description: (err as Error)?.message ?? "Unable to create account",
          variant: "error",
        });
        throw err;
      }
    },
    [loadRealUserData, showToast]
  );

  const loginAsDemo = useCallback(() => {
    setProfile({ ...DEFAULT_USER_PROFILE });
    setTransactions([]);
    setCategories([...DEFAULT_CATEGORIES]);
    setSettings({ ...DEFAULT_SETTINGS });
    setNotifications([...DEMO_NOTIFICATIONS]);
    setCurrentEmail(DEMO_USER_EMAIL);
    setIsAuthenticated(true);
    setActiveRoute("dashboard");
    setEditingTransaction(null);
    setGlobalSearch("");
    showToast({
      title: "Signed in to Demo Workspace",
      description: "Exploring sample Indian transactions in ₹ INR.",
      variant: "info",
    });
  }, [showToast]);

  const logout = useCallback(async (targetView: AuthView = "login") => {
    try {
      await apiLogout();
    // eslint-disable-next-line no-empty
    } catch {}
    setTransactions([]);
    setCategories([]);
    setProfile({ ...DEFAULT_USER_PROFILE });
    setSettings({ ...DEFAULT_SETTINGS });
    setNotifications([]);
    setAuthView(targetView);
    setIsAuthenticated(false);
    setEditingTransaction(null);
    if (!isDemoEmail(currentEmail)) {
      setCurrentEmail(DEMO_USER_EMAIL);
    }
  }, [currentEmail]);

  const addTransaction = useCallback(
    async (tx: Omit<Transaction, "id">) => {
      if (isDemoEmail(currentEmail)) {
        const newTx: Transaction = { ...tx, id: `tx-${Date.now()}` };
        setTransactions((prev) => [newTx, ...prev]);
        showToast({
          title: "Transaction added",
          description: `${newTx.title} (${newTx.category}) saved.`,
          variant: "success",
        });
        return;
      }
      const created = await apiCreateTransaction(txToApiInput(tx));
      const newTx = apiTxToTx(created.transaction);
      setTransactions((prev) => [newTx, ...prev]);
      showToast({
        title: "Transaction added",
        description: `${newTx.title} (${newTx.category}) saved.`,
        variant: "success",
      });
    },
    [currentEmail, showToast]
  );

  const updateTransaction = useCallback(
    async (updated: Transaction) => {
      if (isDemoEmail(currentEmail)) {
        setTransactions((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        showToast({
          title: "Transaction updated",
          description: `${updated.title} has been updated.`,
          variant: "success",
        });
        return;
      }
      await apiUpdateTransaction(updated.id, txToApiInput(updated));
      setTransactions((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast({
        title: "Transaction updated",
        description: `${updated.title} has been updated.`,
        variant: "success",
      });
    },
    [currentEmail, showToast]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      if (isDemoEmail(currentEmail)) {
        setTransactions((prev) => prev.filter((item) => item.id !== id));
        showToast({
          title: "Transaction deleted",
          description: "Entry removed from your ledger.",
          variant: "info",
        });
        return;
      }
      await apiDeleteTransaction(id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      showToast({
        title: "Transaction deleted",
        description: "Entry removed from your ledger.",
        variant: "info",
      });
    },
    [currentEmail, showToast]
  );

  const addCategory = useCallback(
    async (cat: Omit<Category, "id">) => {
      if (isDemoEmail(currentEmail)) {
        const newCat: Category = { ...cat, id: `cat-${Date.now()}` };
        setCategories((prev) => [...prev, newCat]);
        showToast({
          title: "Category created",
          description: `${newCat.name} added to ${newCat.type} categories.`,
          variant: "success",
        });
        return;
      }
      const created = await apiCreateCategory({
        name: cat.name,
        type: cat.type,
        icon: cat.icon ?? null,
        color: cat.color ?? null,
        budgetLimit: cat.budgetLimit ?? null,
      });
      const newCat = apiCatToCat(created.category);
      setCategories((prev) => [...prev, newCat]);
      showToast({
        title: "Category created",
        description: `${newCat.name} added to ${newCat.type} categories.`,
        variant: "success",
      });
    },
    [currentEmail, showToast]
  );

  const updateCategory = useCallback(
    async (updated: Category) => {
      if (isDemoEmail(currentEmail)) {
        const previous = categories.find((c) => c.id === updated.id);
        const nextTransactions =
          previous && previous.name !== updated.name
            ? transactions.map((tx) =>
                tx.category === previous.name
                  ? { ...tx, category: updated.name }
                  : tx
              )
            : transactions;
        setCategories((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item))
        );
        setTransactions(nextTransactions);
        showToast({
          title: "Category updated",
          description: `${updated.name} changes saved.`,
          variant: "success",
        });
        return;
      }
      await apiUpdateCategory(updated.id, {
        name: updated.name,
        type: updated.type,
        icon: updated.icon ?? null,
        color: updated.color ?? null,
        budgetLimit: updated.budgetLimit ?? null,
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showToast({
        title: "Category updated",
        description: `${updated.name} changes saved.`,
        variant: "success",
      });
    },
    [categories, transactions, currentEmail, showToast]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      if (isDemoEmail(currentEmail)) {
        setCategories((prev) => prev.filter((item) => item.id !== id));
        showToast({
          title: "Category deleted",
          description: "Category removed from your workspace.",
          variant: "info",
        });
        return;
      }
      await apiDeleteCategory(id);
      setCategories((prev) => prev.filter((item) => item.id !== id));
      showToast({
        title: "Category deleted",
        description: "Category removed from your workspace.",
        variant: "info",
      });
    },
    [currentEmail, showToast]
  );

  const updateProfile = useCallback(
    async (next: UserProfile) => {
      if (isDemoEmail(currentEmail)) {
        setProfile(next);
        showToast({
          title: "Profile saved",
          description: "Your profile details have been updated.",
          variant: "success",
        });
        return;
      }
      try {
        const { user: u } = await apiUpdateProfile({
          name: next.name,
          email: next.email,
        });
        setProfile({
          name: u.name,
          email: u.email,
          role: profile.role,
          avatarColor: profile.avatarColor,
          isDemo: profile.isDemo,
        });
        setCurrentEmail(u.email);
        showToast({
          title: "Profile saved",
          description: "Your profile details have been updated.",
          variant: "success",
        });
      } catch (err: unknown) {
        showToast({
          title: "Profile update failed",
          description: (err as Error)?.message ?? "Unable to save profile",
          variant: "error",
        });
      }
    },
    [currentEmail, profile, showToast]
  );

  const updateSettings = useCallback(
    async (partial: Partial<AppSettings>) => {
      const next = {
        ...settings,
        ...partial,
        notifications: partial.notifications
          ? { ...settings.notifications, ...partial.notifications }
          : settings.notifications,
      };
      setSettings(next);
      if (isDemoEmail(currentEmail)) {
        return;
      }
      if (partial.monthlyBudget !== undefined) {
        const currentMonth = new Date().toISOString().slice(0, 7);
          try {
            await apiSaveBudget({ month: currentMonth, amount: partial.monthlyBudget });
          // eslint-disable-next-line no-empty
          } catch {}
      }
    },
    [settings, currentEmail]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const loadSampleData = useCallback(() => {
    if (isDemoEmail(currentEmail)) {
      setTransactions([...DEMO_INDIAN_TRANSACTIONS]);
      setNotifications([...DEMO_NOTIFICATIONS]);
      showToast({
        title: "Sample Indian data loaded",
        description: "Populated realistic Indian merchants & INR transactions.",
        variant: "success",
      });
      return;
    }
    showToast({
      title: "Sample data is for the demo workspace",
      description: "Switch to the demo workspace to load sample transactions.",
      variant: "info",
    });
  }, [currentEmail, showToast]);

  const resetDemoData = useCallback(() => {
    if (isDemoEmail(currentEmail)) {
      setTransactions([...DEMO_INDIAN_TRANSACTIONS]);
      setCategories([...DEFAULT_CATEGORIES]);
      setSettings({ ...DEFAULT_SETTINGS });
      setNotifications([...DEMO_NOTIFICATIONS]);
      showToast({
        title: "Workspace reset",
        description: "Settings and categories restored to INR defaults.",
        variant: "info",
      });
      return;
    }
    showToast({
      title: "Reset is for the demo workspace",
      description: "Switch to the demo workspace to reset data.",
      variant: "info",
    });
  }, [currentEmail, showToast]);

  const value = useMemo<SpendWiseContextValue>(
    () => ({
      activeRoute,
      navigate,
      editingTransaction,
      startEditTransaction,
      clearEditingTransaction,
      globalSearch,
      setGlobalSearch,
      isPageTransitioning,
      isAuthenticated,
      isAuthLoading,
      authView,
      setAuthView,
      login,
      googleLogin,
      signup,
      loginAsDemo,
      logout,
      transactions,
      categories,
      profile,
      settings,
      notifications,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      updateProfile,
      updateSettings,
      markNotificationRead,
      markAllNotificationsRead,
      loadSampleData,
      resetDemoData,
      toasts,
      showToast,
      dismissToast,
    }),
    [
      activeRoute,
      navigate,
      editingTransaction,
      startEditTransaction,
      clearEditingTransaction,
      globalSearch,
      setGlobalSearch,
      isPageTransitioning,
      isAuthenticated,
      isAuthLoading,
      authView,
      setAuthView,
      login,
      googleLogin,
      signup,
      loginAsDemo,
      logout,
      transactions,
      categories,
      profile,
      settings,
      notifications,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addCategory,
      updateCategory,
      deleteCategory,
      updateProfile,
      updateSettings,
      markNotificationRead,
      markAllNotificationsRead,
      loadSampleData,
      resetDemoData,
      toasts,
      showToast,
      dismissToast,
    ]
  );

  return (
    <SpendWiseContext.Provider value={value}>
      {children}
    </SpendWiseContext.Provider>
  );
}

