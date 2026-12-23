import {
  Utensils,
  Car,
  ShoppingBag,
  ShoppingCart,
  Film,
  HeartPulse,
  GraduationCap,
  Home,
  Zap,
  Plane,
  Briefcase,
  Laptop,
  TrendingUp,
  Gift,
  Coffee,
  Shield,
  Smile,
  Coins,
  Receipt,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { CategoryIconName } from "../types/finance";

export const ICON_MAP: Record<CategoryIconName, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  "shopping-bag": ShoppingBag,
  "shopping-cart": ShoppingCart,
  film: Film,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  home: Home,
  zap: Zap,
  plane: Plane,
  briefcase: Briefcase,
  laptop: Laptop,
  "trending-up": TrendingUp,
  gift: Gift,
  coffee: Coffee,
  shield: Shield,
  smile: Smile,
  coins: Coins,
  receipt: Receipt,
  sparkles: Sparkles,
};

export const ICON_OPTIONS: { name: CategoryIconName; label: string }[] = [
  { name: "utensils", label: "Food & Dining" },
  { name: "shopping-bag", label: "Shopping" },
  { name: "shopping-cart", label: "Groceries" },
  { name: "car", label: "Transport" },
  { name: "zap", label: "Bills & Utilities" },
  { name: "film", label: "Entertainment" },
  { name: "heart-pulse", label: "Healthcare" },
  { name: "graduation-cap", label: "Education" },
  { name: "home", label: "Rent" },
  { name: "plane", label: "Travel" },
  { name: "smile", label: "Personal Care" },
  { name: "briefcase", label: "Salary" },
  { name: "laptop", label: "Freelance" },
  { name: "trending-up", label: "Business" },
  { name: "coins", label: "Other Income" },
  { name: "coffee", label: "Tea & Coffee" },
  { name: "receipt", label: "Receipts" },
  { name: "gift", label: "Gifts" },
  { name: "shield", label: "Insurance" },
  { name: "sparkles", label: "Other" },
];

export const CATEGORY_COLOR_OPTIONS = [
  "#4F46E5", // Deep Indigo
  "#7C3AED", // Violet
  "#0EA5E9", // Sky
  "#16A34A", // Green
  "#F59E0B", // Amber
  "#EF4444", // Red
  "#EC4899", // Pink
  "#14B8A6", // Teal
];
