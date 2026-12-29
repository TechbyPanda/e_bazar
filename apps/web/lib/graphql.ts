import { env } from "@/config/env";
import { getAccessToken, getWalkInId } from "@/lib/session";

const GRAPHQL_PATH = "/graphql";

type GraphqlErrorBody = { message: string; extensions?: { code?: string } };

// GraphQL answers data, or errors (data null or partial): errors is checked first, so data is set after it.
type GraphqlResponse<TData> = {
  data: TData;
  errors?: GraphqlErrorBody[];
};

// Any error the API answered: one it sent on purpose (OUT_OF_STOCK, VALIDATION_ERROR, …) or an unexpected one.
// `code` and `apiMessage` come from the first error; show apiMessage only for the codes a caller expects.
export class GraphqlRequestError extends Error {
  readonly code: string | undefined;
  readonly apiMessage: string;

  constructor(message: string, code: string | undefined, apiMessage: string) {
    super(message);
    this.name = "GraphqlRequestError";
    this.code = code;
    this.apiMessage = apiMessage;
  }
}

type GraphqlCall = {
  // Labels the error ("product query failed: ...").
  name: string;
  query: string;
  variables?: Record<string, unknown>;
  accessToken?: string | undefined;
  // For store staff: whose cart this is about.
  walkInId?: string | undefined;
};

// Sends one query or mutation as the signed-in user.
export async function postGraphql<TData>(
  name: string,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<TData> {
  const [accessToken, walkInId] = await Promise.all([getAccessToken(), getWalkInId()]);
  return sendGraphql<TData>({ name, query, variables, accessToken, walkInId });
}

// Server-only: the browser never calls the API. Throws on a non-OK status or any GraphQL error, so callers only see
// real data.
export async function sendGraphql<TData>({
  name,
  query,
  variables = {},
  accessToken,
  walkInId,
}: GraphqlCall): Promise<TData> {
  const response = await fetch(`${env.API_URL}${GRAPHQL_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // GraphQL over HTTP: with this media type, a query the server can't run answers 400, not 200.
      Accept: "application/graphql-response+json",
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      ...(walkInId && { "Walk-In-Id": walkInId }),
    },
    body: JSON.stringify({ query, variables }),
    // no-store: a re-seed or a cart change shows up on the next render.
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`POST ${GRAPHQL_PATH} failed with status ${response.status}`);
  }

  const body = (await response.json()) as GraphqlResponse<TData>;
  // A failed resolver still answers 200, so the errors array is the only sign something went wrong.
  const [firstError] = body.errors ?? [];
  if (firstError) {
    const messages = (body.errors ?? []).map((error) => error.message).join("; ");
    throw new GraphqlRequestError(
      `${name} query failed: ${messages}`,
      firstError.extensions?.code,
      firstError.message,
    );
  }
  return body.data;
}
