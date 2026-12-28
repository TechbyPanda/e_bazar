import { GraphqlRequestError, sendGraphql } from "@/lib/graphql";
import { SESSION_TOKEN_FIELDS, type SessionTokens } from "@/lib/session";

const REFRESH_MUTATION = `mutation RefreshSession($refreshToken: String!) { refreshSession(refreshToken: $refreshToken) { ${SESSION_TOKEN_FIELDS} } }`;

export type RefreshResult =
  | { status: "renewed"; tokens: SessionTokens }
  // The API refused the token: the visitor has to sign in again.
  | { status: "ended" }
  // No answer, or an unexpected one: says nothing about the token.
  | { status: "failed" };

export async function refreshSession(refreshToken: string): Promise<RefreshResult> {
  try {
    const data = await sendGraphql<{ refreshSession: SessionTokens }>({
      name: "refresh session",
      query: REFRESH_MUTATION,
      variables: { refreshToken },
    });
    return { status: "renewed", tokens: data.refreshSession };
  } catch (error) {
    if (error instanceof GraphqlRequestError && error.code === "UNAUTHENTICATED") {
      return { status: "ended" };
    }
    console.error(error);
    return { status: "failed" };
  }
}
