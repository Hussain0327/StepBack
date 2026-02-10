import { z } from "zod";
import { MOODS } from "@/types/session";

export const intakeSchema = z.object({
  mood: z.enum(MOODS),
  context: z.string().max(500).optional().default(""),
});

export type IntakeFormData = z.infer<typeof intakeSchema>;
