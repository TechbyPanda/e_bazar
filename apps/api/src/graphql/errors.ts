import { GraphQLError } from "graphql";
import type { z } from "zod";
import { ERROR_CODES } from "../errors/errorCodes.ts";

// "limit must be a whole number between 1 and 50": the field name plus the same Zod message REST sends.
export function toValidationError(error: z.ZodError) {
  const message = error.issues
    .map((issue) => `${issue.path.join(".")} ${issue.message}`)
    .join("; ");
  return new GraphQLError(message, { extensions: { code: ERROR_CODES.VALIDATION_ERROR } });
}

// Checks resolver arguments with a Zod schema; throws the VALIDATION_ERROR shape on bad input.
export function parseArgs<TSchema extends z.ZodType>(
  schema: TSchema,
  args: unknown,
): z.infer<TSchema> {
  const result = schema.safeParse(args);
  if (!result.success) throw toValidationError(result.error);
  return result.data;
}
