import { env } from "@/config/env";
import { getSessionToken } from "@/lib/session";

const GRAPHQL_PATH = "/graphql";

type GraphqlErrorBody = { message: string; extensions?: { code?: string } };

// GraphQL answers data, or errors (data null or partial): errors is checked first, so data is set after it.
type GraphqlResponse<TData> = {
  data: TData;
  errors?: GraphqlErrorBody[];
};

// A GraphQL error the API sent on purpose (OUT_OF_STOCK, VALIDATION_ERROR, …). `code` and `apiMessage`
// come from the first error; apiMessage is safe to show for the codes a caller expects.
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

// Server-only: the browser never calls the API. Sends one query or mutation as the signed-in user; throws on a non-OK status or
// any GraphQL error, so callers only see real data. `name` labels the error ("product query failed: ...").
export async function postGraphql<TData>(
  name: string,
  query: string,
  variables: Record<string, unknown> = {},
): Promise<TData> {
  const token = await getSessionToken();
  const response = await fetch(`${env.API_URL}${GRAPHQL_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      // GraphQL over HTTP: with this media type, a query the server can't run answers 400, not 200.
      Accept: "application/graphql-response+json",
      ...(token && { Authorization: `Bearer ${token}` }),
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
