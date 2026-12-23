export type TransactionType = "income" | "expense";

export type PaymentMethod =
  | "UPI"
  | "Google Pay"
  | "PhonePe"
  | "Paytm"
  | "Cash"
  | "Debit Card"
  | "Credit Card"
  | "Net Banking";

export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP" | "JPY";

export type ThemeMode = "light" | "dark";

export type PageRoute =
  | "dashboard"
  | "transactions"
  | "add-transaction"
  | "analytics"
  | "budget"
  | "categories"
  | "settings";

export type AuthView = "login" | "signup" | "forgot-password";

export type CategoryIconName =
  | "utensils"
  | "car"
  | "shopping-bag"
  | "shopping-cart"
  | "film"
  | "heart-pulse"
  | "graduation-cap"
  | "home"
  | "zap"
  | "plane"
  | "briefcase"
  | "laptop"
  | "trending-up"
  | "gift"
  | "coffee"
  | "shield"
  | "smile"
  | "coins"
  | "receipt"
  | "sparkles";

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: CategoryIconName;
  color: string;
  budgetLimit?: number;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  description: string;
}

export interface NotificationPreferences {
  budgetAlerts: boolean;
  weeklySummary: boolean;
  largeTransactions: boolean;
  billReminders: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarColor: string;
  isDemo?: boolean;
}

export interface AppSettings {
  currency: CurrencyCode;
  theme: ThemeMode;
  monthlyBudget: number;
  alertThreshold: number; // percentage e.g. 80
  notifications: NotificationPreferences;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "warning" | "info" | "success" | "danger";
  read: boolean;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info" | "warning";
}

export interface UserAccountData {
  profile: UserProfile;
  transactions: Transaction[];
  categories: Category[];
  settings: AppSettings;
  notifications: AppNotification[];
}
