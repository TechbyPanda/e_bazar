import { z } from "zod";
import { emailSchema, passwordSchema } from "#modules/auth/auth.validator";

const NODE_ENVS = ["development", "test", "production"] as const;
const PORT_MESSAGE = "must be a whole number between 1 and 65535";
const JWT_SECRET_MIN_LENGTH = 32;
// Public, so only for a computer that says it is for development. Production has to set its own.
const DEVELOPMENT_DEFAULTS = {
  JWT_SECRET: "development-only-secret-that-everyone-can-read",
  // Both from docker-compose.yml.
  REDIS_URL: "redis://localhost:6379",
  SMTP_URL: "smtp://localhost:1025",
  MAIL_FROM: "Chowkly <orders@chowkly.example>",
  DEMO_PAYMENTS: "on",
};
const MONGODB_URI_PATTERN = /^mongodb(\+srv)?:\/\//;

const envSchema = z
  .object({
    // Left out, it is "development" for the code, but without DEVELOPMENT_DEFAULTS: see loadEnv.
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
    // Signs access tokens: whoever knows it can sign in as anyone.
    JWT_SECRET: z.string({ error: "required" }).min(JWT_SECRET_MIN_LENGTH, {
      error: `must be at least ${JWT_SECRET_MIN_LENGTH} characters`,
    }),
    // The queue of background jobs.
    REDIS_URL: z
      .string({ error: "required" })
      .regex(/^rediss?:\/\//, { error: "must start with redis:// or rediss://" }),
    // The mail server, and the sender of the shop's emails.
    SMTP_URL: z
      .string({ error: "required" })
      .regex(/^smtps?:\/\//, { error: "must start with smtp:// or smtps://" }),
    MAIL_FROM: z.string({ error: "required" }).min(1, { error: "required" }),
    // A pretend gateway: anyone can "pay" with it. Off unless it is asked for.
    DEMO_PAYMENTS: z.enum(["on", "off"], { error: "must be on or off" }).default("off"),
    // Only for `npm run create-admin`.
    ADMIN_EMAIL: emailSchema.optional(),
    ADMIN_PASSWORD: passwordSchema.optional(),
  })
  .refine((env) => env.NODE_ENV !== "production" || env.DEMO_PAYMENTS === "off", {
    path: ["DEMO_PAYMENTS"],
    error: "must be off in production",
  });

export type Env = z.infer<typeof envSchema>;

// Lists names and problems only: values may hold secrets (e.g. a password inside MONGODB_URI).
function formatProblems(error: z.ZodError) {
  return error.issues.map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`).join("\n");
}

// The only place that reads process.env. Fails fast, before the server starts.
function loadEnv(): Env {
  // NODE_ENV must say "development" itself: left out by mistake on a server, it must not turn these on.
  const defaults = process.env.NODE_ENV === "development" ? DEVELOPMENT_DEFAULTS : {};
  const result = envSchema.safeParse({ ...defaults, ...process.env });
  if (!result.success) {
    console.error(`Invalid API settings:\n${formatProblems(result.error)}`);
    process.exit(1);
  }
  return result.data;
}

export const env = loadEnv();
