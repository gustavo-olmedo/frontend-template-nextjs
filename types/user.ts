import { z } from "zod";
import { roleSchema } from "@/types/role";

export const userSchema = z.object({
  id: z.string().uuid(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().nullable().optional(),
  avatarPublicId: z.string().nullable().optional(),
  role: roleSchema,
});

export type User = z.infer<typeof userSchema>;
