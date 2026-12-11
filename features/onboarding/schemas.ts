import { z } from "zod";

export const onboardingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name must be under 80 characters."),
  studioName: z
    .string()
    .trim()
    .min(2, "Give your studio a name (at least 2 characters).")
    .max(60, "Studio name must be under 60 characters."),
  discipline: z.string().trim().min(1, "Choose your primary craft."),
  clientVolume: z.enum(["1-2", "3-5", "6+"]),
  replacedTools: z.array(z.string()).default([]),
  accentColor: z.enum(["blue", "charcoal", "emerald", "indigo"]).default("blue"),
  clientName: z.string().trim().max(80).optional().default(""),
  projectName: z.string().trim().max(80).optional().default(""),
});

export type OnboardingInput = z.infer<typeof onboardingSchema>;
