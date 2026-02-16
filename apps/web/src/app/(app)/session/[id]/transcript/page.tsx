"use client";

import { useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { TranscriptHeader } from "@/components/transcript/transcript-header";
import { SessionSummary } from "@/components/transcript/session-summary";
import { TranscriptList } from "@/components/transcript/transcript-list";
import { Button } from "@/components/ui/button";
import type { Mood } from "@/types/session";

export default function TranscriptPage() {
  const router = useRouter();
  const mood = useSessionStore((state) => state.mood);
  const transcript = useSessionStore((state) => state.transcript);
  const summary = useSessionStore((state) => state.summary);
  const startedAt = useSessionStore((state) => state.startedAt);
  const endedAt = useSessionStore((state) => state.endedAt);
  const reset = useSessionStore((state) => state.reset);

  if (!mood || !startedAt) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="text-warm-600">No session data found.</p>
        <Button onClick={() => router.push("/intake")}>Start a new session</Button>
      </div>
    );
  }

  const date = new Date(startedAt).toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const durationSec = endedAt ? Math.floor((endedAt - startedAt) / 1000) : 0;
  const durationMin = Math.floor(durationSec / 60);
  const durationSecRem = durationSec % 60;
  const duration = `${durationMin}m ${durationSecRem}s`;

  function handleNewSession() {
    reset();
    router.push("/intake");
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-warm-900 mb-3">Session Complete</h1>
        <TranscriptHeader mood={mood as Mood} date={date} duration={duration} />
      </div>
      {summary && <SessionSummary summary={summary} />}
      <TranscriptList turns={transcript} />
      <div className="pt-4">
        <Button size="lg" className="w-full" onClick={handleNewSession}>
          Start another session
        </Button>
      </div>
    </div>
  );
}
