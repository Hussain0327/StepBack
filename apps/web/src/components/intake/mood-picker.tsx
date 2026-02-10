"use client";

import { MOODS, type Mood } from "@/types/session";
import { MoodOption } from "./mood-option";

interface MoodPickerProps {
  selected: Mood | null;
  onSelect: (mood: Mood) => void;
}

export function MoodPicker({ selected, onSelect }: MoodPickerProps) {
  return (
    <div>
      <h2 className="text-lg font-semibold text-warm-900 mb-4">How are you feeling?</h2>
      <div className="grid grid-cols-5 gap-3">
        {MOODS.map((mood) => (
          <MoodOption
            key={mood}
            mood={mood}
            selected={selected === mood}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
