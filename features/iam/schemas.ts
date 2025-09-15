import { z } from "zod";

export const createUserSchema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(5),
    passwordConfirm: z.string().min(5),
    roleUUID: z.string().min(1),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "Passwords do not match",
  });

export const updateUserSchema = z.object({
  uuid: z.string().min(1),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  roleUUID: z.string().min(1),
});

export const createRoleSchema = z.object({
  name: z.string().trim().min(1, "Role name is required"),
  permissionUUIDs: z.array(z.string()).min(1, "Select at least one permission"),
});

export const updateRoleSchema = createRoleSchema.extend({
  uuid: z.string().uuid("Invalid role id"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(5),
});

export const registerSchema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(5),
    passwordConfirm: z.string().min(5),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  });
