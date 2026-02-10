"use client";

import { cn } from "@/lib/utils";
import type { Mood } from "@/types/session";
import { MOOD_EMOJI } from "@/types/session";

interface MoodOptionProps {
  mood: Mood;
  selected: boolean;
  onSelect: (mood: Mood) => void;
}

export function MoodOption({ mood, selected, onSelect }: MoodOptionProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(mood)}
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border-2 p-4 transition-all hover:scale-105",
        selected
          ? "border-brand-500 bg-brand-50 shadow-glow"
          : "border-warm-200 bg-white hover:border-warm-300",
      )}
    >
      <span className="text-3xl">{MOOD_EMOJI[mood]}</span>
      <span className={cn(
        "text-sm font-medium capitalize",
        selected ? "text-brand-700" : "text-warm-700",
      )}>
        {mood}
      </span>
    </button>
  );
}
