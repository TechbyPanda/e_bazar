import request from "supertest";
import { app } from "../app.ts";

// Sends one GraphQL request, as the owner of `token` when there is one.
export function postGraphql(query: string, variables?: Record<string, unknown>, token?: string) {
  const post = request(app).post("/graphql");
  if (token) post.set("Authorization", `Bearer ${token}`);
  return post.send({ query, variables });
}
