import { z } from "zod";

export const createInvitationSchema = z.object({
  projectId: z.string().uuid("Invalid project ID"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid client email address"),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
