"use client";

import { Crown, Feather, Flame, Gem, Moon, Sparkles, Star, Sun } from "lucide-react";
import { AVATARS } from "@/lib/constants";

function LotusIcon({ size = 24, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Centre petal */}
      <path d="M12 19C8.5 14.5 9.5 8 12 3C14.5 8 15.5 14.5 12 19Z" />

      {/* Left inner petal */}
      <path d="M10.5 17.5C6.5 16 4.5 12.5 5.5 8.5C9 10 11 13 12 17" />

      {/* Right inner petal */}
      <path d="M13.5 17.5C17.5 16 19.5 12.5 18.5 8.5C15 10 13 13 12 17" />

      {/* Outer left petal */}
      <path d="M9 19C5 19 2.5 16 2.5 12C6.5 12.5 9 15 10 18" />

      {/* Outer right petal */}
      <path d="M15 19C19 19 21.5 16 21.5 12C17.5 12.5 15 15 14 18" />

      {/* Lotus base */}
      <path d="M4 20C8 22 16 22 20 20" />
    </svg>
  );
}

const ICON_MAP = {
  lotus: LotusIcon,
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
