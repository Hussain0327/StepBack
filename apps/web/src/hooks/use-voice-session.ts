"use client";

import { useRef, useCallback } from "react";
import { createVoiceClient, type VoiceClient } from "@/lib/voice";
import { useSessionStore } from "@/stores/session-store";
import { useVoiceStore } from "@/stores/voice-store";

export function useVoiceSession() {
  const clientRef = useRef<VoiceClient | null>(null);

  const mood = useSessionStore((state) => state.mood);
  const context = useSessionStore((state) => state.context);
  const addTurn = useSessionStore((state) => state.addTurn);
  const startSession = useSessionStore((state) => state.startSession);
  const endSession = useSessionStore((state) => state.endSession);
  const setPhase = useSessionStore((state) => state.setPhase);
  const setConnectionStatus = useVoiceStore((state) => state.setConnectionStatus);
  const setIsSpeaking = useVoiceStore((state) => state.setIsSpeaking);
  const setMicrophoneStatus = useVoiceStore((state) => state.setMicrophoneStatus);
  const resetVoice = useVoiceStore((state) => state.reset);

  const start = useCallback(async () => {
    if (clientRef.current) return;

    const sessionId = crypto.randomUUID();

    const client = createVoiceClient({
      onConnectionChange: (status) => {
        setConnectionStatus(status);
        if (status === "connected") {
          startSession(sessionId);
          setMicrophoneStatus("on");
        }
      },
      onTranscriptUpdate: ({ speaker, text }) => {
        addTurn({
          id: crypto.randomUUID(),
          speaker,
          text,
          timestamp: Date.now(),
        });
      },
      onSpeakingChange: setIsSpeaking,
      onError: (err) => {
        console.error("Voice session error:", err);
        setConnectionStatus("error");
      },
      onSessionEnd: (summary) => {
        endSession(summary);
        setMicrophoneStatus("off");
        clientRef.current = null;
      },
    });

    clientRef.current = client;
    setPhase("connecting");
    await client.connect({ sessionId, mood: mood ?? "neutral", context });
  }, [mood, context, addTurn, startSession, endSession, setPhase, setConnectionStatus, setIsSpeaking, setMicrophoneStatus]);

  const stop = useCallback(async () => {
    if (!clientRef.current) return;
    setPhase("ending");
    await clientRef.current.disconnect();
    clientRef.current = null;
  }, [setPhase]);

  const toggleMute = useCallback(() => {
    if (!clientRef.current) return;
    const store = useVoiceStore.getState();
    if (store.microphoneStatus === "muted") {
      clientRef.current.unmute();
      setMicrophoneStatus("on");
    } else {
      clientRef.current.mute();
      setMicrophoneStatus("muted");
    }
  }, [setMicrophoneStatus]);

  return { start, stop, toggleMute, resetVoice };
}
