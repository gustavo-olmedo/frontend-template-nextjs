import { z } from "zod";

export const permissionSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
});

export type Permission = z.infer<typeof permissionSchema>;
