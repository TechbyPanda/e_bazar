import type { AccountInput, AdminStore, StaffAccount } from "@/features/staff/staff.types";
import { postGraphql } from "@/lib/graphql";

// The API refuses all of these unless the signed-in user is an admin.

const STORES_QUERY = "query Stores { stores { id name email loginId isActive } }";
const ANALYSTS_QUERY = "query AnalyticsUsers { analyticsUsers { id name email } }";
const CREATE_STORE_MUTATION =
  "mutation CreateStore($input: AccountInput!) { createStore(input: $input) { id } }";
const CREATE_ANALYST_MUTATION =
  "mutation CreateAnalyticsUser($input: AccountInput!) { createAnalyticsUser(input: $input) { id } }";
const CREATE_CUSTOMER_MUTATION =
  "mutation CreateCustomer($input: SignUpInput!) { createCustomer(input: $input) { id } }";
const SET_PASSWORD_MUTATION =
  "mutation SetUserPassword($id: ID!, $password: String!) { setUserPassword(id: $id, password: $password) { id } }";
const SET_STORE_ACTIVE_MUTATION =
  "mutation SetStoreActive($id: ID!, $isActive: Boolean!) { setStoreActive(id: $id, isActive: $isActive) { id } }";

export async function getStores(): Promise<AdminStore[]> {
  return (await postGraphql<{ stores: AdminStore[] }>("stores", STORES_QUERY)).stores;
}

export async function getAnalysts(): Promise<StaffAccount[]> {
  const data = await postGraphql<{ analyticsUsers: StaffAccount[] }>(
    "analytics users",
    ANALYSTS_QUERY,
  );
  return data.analyticsUsers;
}

export async function createStore(input: AccountInput) {
  await postGraphql("create store", CREATE_STORE_MUTATION, { input });
}

export async function createAnalyst(input: AccountInput) {
  await postGraphql("create analytics user", CREATE_ANALYST_MUTATION, { input });
}

export async function createCustomer(input: AccountInput) {
  await postGraphql("create customer", CREATE_CUSTOMER_MUTATION, { input });
}

export async function setUserPassword(id: string, password: string) {
  await postGraphql("set user password", SET_PASSWORD_MUTATION, { id, password });
}

export async function setStoreActive(id: string, isActive: boolean) {
  await postGraphql("set store active", SET_STORE_ACTIVE_MUTATION, { id, isActive });
}
