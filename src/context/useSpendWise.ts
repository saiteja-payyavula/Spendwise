import { createContext, useContext } from "react";
import type {
  AppNotification,
  AppSettings,
  AuthView,
  Category,
  PageRoute,
  ToastMessage,
  Transaction,
  UserProfile,
} from "../types/finance";

export interface SpendWiseContextValue {
  // Navigation & UI
  activeRoute: PageRoute;
  navigate: (route: PageRoute) => void;
  editingTransaction: Transaction | null;
  startEditTransaction: (tx: Transaction) => void;
  clearEditingTransaction: () => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  isPageTransitioning: boolean;

  // Auth
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  authView: AuthView;
  setAuthView: (view: AuthView) => void;
  login: (email: string, password: string) => void;
  googleLogin: (credential: string) => void;
  signup: (name: string, email: string, password: string) => void;
  loginAsDemo: () => void;
  logout: (targetView?: AuthView) => void;

  // Domain Data
  transactions: Transaction[];
  categories: Category[];
  profile: UserProfile;
  settings: AppSettings;
  notifications: AppNotification[];

  // Actions
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  addCategory: (cat: Omit<Category, "id">) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;
  updateProfile: (profile: UserProfile) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  loadSampleData: () => void;
  resetDemoData: () => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const SpendWiseContext = createContext<SpendWiseContextValue | null>(
  null
);

export function useSpendWise() {
  const ctx = useContext(SpendWiseContext);
  if (!ctx) {
    throw new Error("useSpendWise must be used inside SpendWiseProvider");
  }
  return ctx;
}
