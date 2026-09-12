import { z } from "zod";
import { permissionSchema } from "@/types/permission";

export const roleSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  permissions: z.array(permissionSchema).optional(),
});

export type Role = z.infer<typeof roleSchema>;
