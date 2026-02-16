"use client";

import { useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { MoodPicker } from "./mood-picker";
import { ContextInput } from "./context-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function IntakeForm() {
  const router = useRouter();
  const mood = useSessionStore((state) => state.mood);
  const context = useSessionStore((state) => state.context);
  const setMood = useSessionStore((state) => state.setMood);
  const setContext = useSessionStore((state) => state.setContext);
  const setPhase = useSessionStore((state) => state.setPhase);

  function handleStart() {
    if (!mood) return;
    setPhase("connecting");
    router.push("/session");
  }

  return (
    <Card elevated className="max-w-2xl mx-auto space-y-8">
      <MoodPicker selected={mood} onSelect={setMood} />
      <ContextInput value={context} onChange={setContext} />
      <Button
        size="lg"
        className="w-full"
        disabled={!mood}
        onClick={handleStart}
      >
        Start session
      </Button>
    </Card>
  );
}
