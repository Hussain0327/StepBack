import { z } from "zod";

export const transcriptTurnSchema = z.object({
  id: z.string(),
  speaker: z.enum(["user", "ai"]),
  text: z.string(),
  timestamp: z.number(),
});

export const sessionDataSchema = z.object({
  id: z.string(),
  mood: z.string(),
  context: z.string(),
  transcript: z.array(transcriptTurnSchema),
  summary: z.string().nullable(),
  startedAt: z.number(),
  endedAt: z.number().nullable(),
});
