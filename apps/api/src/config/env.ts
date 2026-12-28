import { z } from "zod";
import { emailSchema, passwordSchema } from "../modules/auth/auth.validator.ts";

const NODE_ENVS = ["development", "test", "production"] as const;
const PORT_MESSAGE = "must be a whole number between 1 and 65535";
const MONGODB_URI_PATTERN = /^mongodb(\+srv)?:\/\//;

const envSchema = z.object({
  NODE_ENV: z
    .enum(NODE_ENVS, { error: `must be one of ${NODE_ENVS.join(", ")}` })
    .default("development"),
  PORT: z.coerce
    .number({ error: PORT_MESSAGE })
    .int({ error: PORT_MESSAGE })
    .min(1, { error: PORT_MESSAGE })
    .max(65535, { error: PORT_MESSAGE })
    .default(4000),
  MONGODB_URI: z
    .string({ error: "required" })
    .regex(MONGODB_URI_PATTERN, { error: "must start with mongodb:// or mongodb+srv://" }),
  // Only for `npm run create-admin`.
  ADMIN_EMAIL: emailSchema.optional(),
  ADMIN_PASSWORD: passwordSchema.optional(),
});

export type Env = z.infer<typeof envSchema>;

// Lists names and problems only: values may hold secrets (e.g. a password inside MONGODB_URI).
function formatProblems(error: z.ZodError) {
  return error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
}

// The only place that reads process.env. Fails fast, before the server starts.
function loadEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error(`Invalid API settings:\n${formatProblems(result.error)}`);
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
