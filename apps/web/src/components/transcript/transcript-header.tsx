import { Badge } from "@/components/ui/badge";
import type { Mood } from "@/types/session";
import { MOOD_EMOJI } from "@/types/session";

interface TranscriptHeaderProps {
  mood: Mood;
  date: string;
  duration: string;
}

export function TranscriptHeader({ mood, date, duration }: TranscriptHeaderProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="brand">
        {MOOD_EMOJI[mood]} {mood}
      </Badge>
      <span className="text-sm text-warm-500">{date}</span>
      <span className="text-sm text-warm-500">{duration}</span>
    </div>
  );
}
