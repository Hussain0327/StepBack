import type { TranscriptTurn as TranscriptTurnType } from "@/types/session";
import { TranscriptTurn } from "./transcript-turn";

interface TranscriptListProps {
  turns: TranscriptTurnType[];
}

export function TranscriptList({ turns }: TranscriptListProps) {
  if (turns.length === 0) {
    return <p className="text-center text-warm-500 py-8">No conversation recorded.</p>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-warm-900">Transcript</h2>
      <div className="space-y-3">
        {turns.map((turn) => (
          <TranscriptTurn key={turn.id} turn={turn} />
        ))}
      </div>
    </div>
  );
}
