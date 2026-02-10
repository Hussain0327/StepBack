"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { useVoiceSession } from "@/hooks/use-voice-session";
import { SessionShell } from "@/components/session/session-shell";
import { Spinner } from "@/components/ui/spinner";

export default function SessionPage() {
  const router = useRouter();
  const { phase, mood, sessionId } = useSessionStore();
  const { start, stop, toggleMute } = useVoiceSession();

  useEffect(() => {
    if (!mood) {
      router.replace("/intake");
      return;
    }
    if (phase === "connecting") {
      start();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (phase === "complete" && sessionId) {
      router.push(`/session/${sessionId}/transcript`);
    }
  }, [phase, sessionId, router]);

  if (!mood) return null;

  if (phase === "connecting") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center space-y-4">
          <Spinner size="lg" />
          <p className="text-warm-600">Connecting to your coach...</p>
        </div>
      </div>
    );
  }

  return <SessionShell onStop={stop} onToggleMute={toggleMute} />;
}
