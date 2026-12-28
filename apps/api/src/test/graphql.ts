import request from "supertest";
import { app } from "#app";

// Sends one GraphQL request, as the owner of `token` when there is one. walkInId: for store staff.
export function postGraphql(
  query: string,
  variables?: Record<string, unknown>,
  token?: string,
  walkInId?: string,
) {
  const post = request(app).post("/graphql");
  if (token) post.set("Authorization", `Bearer ${token}`);
  if (walkInId) post.set("Walk-In-Id", walkInId);
  return post.send({ query, variables });
}
