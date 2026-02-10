"use client";

import { cn } from "@/lib/utils";

type AvatarState = "idle" | "listening" | "speaking";

interface AvatarPlaceholderProps {
  state: AvatarState;
  className?: string;
}

const stateStyles: Record<AvatarState, string> = {
  idle: "bg-gradient-to-br from-brand-200 to-brand-300 animate-breathe",
  listening: "bg-gradient-to-br from-green-200 to-green-400 animate-pulse",
  speaking: "bg-gradient-to-br from-brand-400 to-brand-600 animate-pulse-slow",
};

const ringStyles: Record<AvatarState, string> = {
  idle: "ring-brand-200/50",
  listening: "ring-green-300/60",
  speaking: "ring-brand-400/50",
};

export function AvatarPlaceholder({ state, className }: AvatarPlaceholderProps) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-full ring-4 transition-all duration-500",
        stateStyles[state],
        ringStyles[state],
        className,
      )}
    >
      <div className="absolute inset-0 rounded-full bg-white/10" />
      <span className="text-5xl select-none" role="img" aria-label="AI coach avatar">
        {state === "idle" && "\u{1F9D8}"}
        {state === "listening" && "\u{1F442}"}
        {state === "speaking" && "\u{1F4AC}"}
      </span>
    </div>
  );
}
