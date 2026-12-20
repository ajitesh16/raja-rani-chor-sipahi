"use client";

import { Crown, Feather, Flame, Gem, Moon, Sparkles, Star, Sun } from "lucide-react";
import { AVATARS } from "@/lib/constants";

const ICON_MAP = {
  lotus: Sparkles,
  peacock: Feather,
  diya: Flame,
  crown: Crown,
  sun: Sun,
  moon: Moon,
  gem: Gem,
  star: Star,
};

const BG_MAP = Object.fromEntries(AVATARS.map((a) => [a.id, a]));

export function PlayerAvatar({ avatarId = "lotus", name = "", size = "md", className = "" }) {
  const meta = BG_MAP[avatarId] || AVATARS[0];
  const Icon = ICON_MAP[meta.id] || Sparkles;

  const sizeClasses = {
    xs: "w-7 h-7 text-xs",
    sm: "w-9 h-9 text-sm",
    md: "w-12 h-12 text-base",
    lg: "w-16 h-16 text-xl",
    xl: "w-20 h-20 text-2xl",
  };

  const iconSizes = {
    xs: 14,
    sm: 18,
    md: 24,
    lg: 30,
    xl: 36,
  };

  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-br ${meta.bg} flex items-center justify-center shadow-lg ring-2 ring-amber-300/60 shrink-0 ${sizeClasses[size] || sizeClasses.md} ${className}`}
      aria-label={name ? `${name} avatar` : meta.label}
    >
      <Icon size={iconSizes[size] || 24} className="text-white drop-shadow-sm" strokeWidth={2.3} />
      <span className="absolute inset-0 rounded-2xl bg-white/10 pointer-events-none" />
    </div>
  );
}
