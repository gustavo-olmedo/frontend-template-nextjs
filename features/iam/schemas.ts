import { z } from "zod";

export const createRoleSchema = z.object({
  name: z.string().trim().min(1, "Role name is required"),
  permissionIds: z.array(z.string()).min(1, "Select at least one permission"),
});

export const updateRoleSchema = createRoleSchema.extend({
  id: z.string().uuid("Invalid role id"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const registerSchema = z
  .object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(8),
    passwordConfirm: z.string().min(8),
  })
  .refine((d) => d.password === d.passwordConfirm, {
    message: "Passwords do not match",
    path: ["passwordConfirm"],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Enter a valid email address"),
});
