import { z } from "zod";
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MESSAGE,
  PASSWORD_MIN_LENGTH,
} from "./auth.constants.ts";

const EMAIL_MESSAGE = "must be a valid email address";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(EMAIL_MAX_LENGTH, { error: EMAIL_MESSAGE })
  .pipe(z.email({ error: EMAIL_MESSAGE }));

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, { error: PASSWORD_MESSAGE })
  .max(PASSWORD_MAX_LENGTH, { error: PASSWORD_MESSAGE });

export const signUpArgsSchema = z.strictObject({
  input: z.strictObject({
    name: z
      .string()
      .trim()
      .min(1, { error: "is required" })
      .max(NAME_MAX_LENGTH, { error: `must be at most ${NAME_MAX_LENGTH} characters` }),
    email: emailSchema,
    password: passwordSchema,
  }),
});

export type SignUpInput = z.infer<typeof signUpArgsSchema>["input"];

// Only what protects the server: a badly formed email or a short password is just a wrong one here.
export const signInArgsSchema = z.strictObject({
  input: z.strictObject({
    email: z.string().trim().toLowerCase().max(EMAIL_MAX_LENGTH, { error: EMAIL_MESSAGE }),
    password: z.string().max(PASSWORD_MAX_LENGTH, { error: PASSWORD_MESSAGE }),
  }),
});

export type SignInInput = z.infer<typeof signInArgsSchema>["input"];

export const changePasswordArgsSchema = z.strictObject({
  input: z.strictObject({
    currentPassword: z.string().max(PASSWORD_MAX_LENGTH, { error: PASSWORD_MESSAGE }),
    newPassword: passwordSchema,
  }),
});

export type ChangePasswordInput = z.infer<typeof changePasswordArgsSchema>["input"];

export const refreshTokenArgsSchema = z.strictObject({ refreshToken: z.string() });
