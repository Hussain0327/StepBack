import { cn } from "@/lib/utils";
import type { TranscriptTurn as TranscriptTurnType } from "@/types/session";

interface TranscriptTurnProps {
  turn: TranscriptTurnType;
}

export function TranscriptTurn({ turn }: TranscriptTurnProps) {
  const isAi = turn.speaker === "ai";
  const time = new Date(turn.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  return (
    <div className={cn("flex gap-3", isAi ? "flex-row" : "flex-row-reverse")}>
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-3",
          isAi
            ? "bg-white border border-warm-200 text-warm-900"
            : "bg-brand-600 text-white",
        )}
      >
        <p className="text-sm leading-relaxed">{turn.text}</p>
        <p
          className={cn(
            "mt-1 text-xs",
            isAi ? "text-warm-400" : "text-brand-200",
          )}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
