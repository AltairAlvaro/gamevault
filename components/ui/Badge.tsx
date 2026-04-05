import { type ReactNode } from "react";

const categoryColors: Record<string, string> = {
  MOBA: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "Battle Royale": "bg-orange-500/15 text-orange-400 border-orange-500/30",
  RPG: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  Strategy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  Sports: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  Casual: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  default: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
};

interface BadgeProps {
  children: ReactNode;
  category?: string;
  className?: string;
}

export function Badge({ children, category, className = "" }: BadgeProps) {
  const colorClass = category
    ? (categoryColors[category] ?? categoryColors.default)
    : categoryColors.default;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colorClass} ${className}`}
    >
      {children}
    </span>
  );
}
