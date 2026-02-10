"use client";

import { useRouter } from "next/navigation";
import { useSessionStore } from "@/stores/session-store";
import { MoodPicker } from "./mood-picker";
import { ContextInput } from "./context-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function IntakeForm() {
  const router = useRouter();
  const { mood, context, setMood, setContext, setPhase } = useSessionStore();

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
