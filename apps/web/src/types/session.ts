export const MOODS = [
  "happy",
  "sad",
  "anxious",
  "frustrated",
  "overwhelmed",
  "confused",
  "angry",
  "hopeful",
  "tired",
  "neutral",
] as const;

export type Mood = (typeof MOODS)[number];

export const MOOD_EMOJI: Record<Mood, string> = {
  happy: "\u{1F60A}",
  sad: "\u{1F622}",
  anxious: "\u{1F630}",
  frustrated: "\u{1F624}",
  overwhelmed: "\u{1F635}",
  confused: "\u{1F615}",
  angry: "\u{1F621}",
  hopeful: "\u{1F31F}",
  tired: "\u{1F634}",
  neutral: "\u{1F610}",
};

export type SessionPhase =
  | "idle"
  | "intake"
  | "connecting"
  | "active"
  | "ending"
  | "complete";

export interface TranscriptTurn {
  id: string;
  speaker: "user" | "ai";
  text: string;
  timestamp: number;
}

export interface SessionData {
  id: string;
  mood: Mood;
  context: string;
  transcript: TranscriptTurn[];
  summary: string | null;
  startedAt: number;
  endedAt: number | null;
}
