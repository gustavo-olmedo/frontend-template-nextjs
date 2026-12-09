import { z } from "zod";

export const deviceSchema = z.object({
  id: z.string().uuid(),
  appInstanceId: z.string().uuid(),
  platform: z.enum(["ios", "android", "web"]),
  pushProvider: z.enum(["apns", "fcm", "webpush", "none"]),
  locale: z.string().nullable().optional(),
  timezone: z.string().nullable().optional(),
  model: z.string().nullable().optional(),
  osVersion: z.string().nullable().optional(),
  appVersion: z.string().nullable().optional(),
  lastSeenAt: z.string().nullable().optional(),
  revokedAt: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type Device = z.infer<typeof deviceSchema>;
