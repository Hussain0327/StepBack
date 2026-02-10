import { create } from "zustand";
import type { Mood, SessionPhase, TranscriptTurn } from "@/types/session";

interface SessionState {
  mood: Mood | null;
  context: string;
  phase: SessionPhase;
  sessionId: string | null;
  transcript: TranscriptTurn[];
  summary: string | null;
  startedAt: number | null;
  endedAt: number | null;

  setMood: (mood: Mood) => void;
  setContext: (context: string) => void;
  startSession: (sessionId: string) => void;
  addTurn: (turn: TranscriptTurn) => void;
  endSession: (summary: string) => void;
  setPhase: (phase: SessionPhase) => void;
  reset: () => void;
}

const initialState = {
  mood: null,
  context: "",
  phase: "idle" as SessionPhase,
  sessionId: null,
  transcript: [],
  summary: null,
  startedAt: null,
  endedAt: null,
};

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,

  setMood: (mood) => set({ mood }),
  setContext: (context) => set({ context }),
  startSession: (sessionId) =>
    set({ sessionId, phase: "active", startedAt: Date.now(), transcript: [], summary: null }),
  addTurn: (turn) =>
    set((state) => ({ transcript: [...state.transcript, turn] })),
  endSession: (summary) =>
    set({ phase: "complete", summary, endedAt: Date.now() }),
  setPhase: (phase) => set({ phase }),
  reset: () => set(initialState),
}));
