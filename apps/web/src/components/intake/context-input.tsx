"use client";

import { Textarea } from "@/components/ui/textarea";

interface ContextInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function ContextInput({ value, onChange }: ContextInputProps) {
  return (
    <div>
      <label htmlFor="context" className="block text-lg font-semibold text-warm-900 mb-2">
        What&apos;s on your mind?
      </label>
      <p className="text-sm text-warm-500 mb-3">Optional — give your coach some context.</p>
      <Textarea
        id="context"
        placeholder="I've been thinking about..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        maxLength={500}
      />
      <p className="mt-1.5 text-xs text-warm-400 text-right">{value.length}/500</p>
    </div>
  );
}
