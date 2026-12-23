import { Sparkles } from "lucide-react";
import type { CategoryIconName } from "../types/finance";
import { ICON_MAP } from "./iconConstants";

export function CategoryIcon({
  icon,
  size = 18,
  className = "",
}: {
  icon: CategoryIconName;
  size?: number;
  className?: string;
}) {
  const IconComponent = ICON_MAP[icon] ?? Sparkles;
  return <IconComponent size={size} className={className} />;
}
