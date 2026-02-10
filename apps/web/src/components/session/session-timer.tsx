"use client";

import { useSessionTimer } from "@/hooks/use-session-timer";

interface SessionTimerProps {
  running: boolean;
}

export function SessionTimer({ running }: SessionTimerProps) {
  const { formatted } = useSessionTimer(running);
  return (
    <span className="font-mono text-lg text-warm-600 tabular-nums">{formatted}</span>
  );
}
