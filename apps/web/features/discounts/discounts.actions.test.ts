import { beforeEach, expect, it, vi } from "vitest";
import { applyCodeAction } from "./discounts.actions";
import { postGraphql } from "@/lib/graphql";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/graphql", () => ({ postGraphql: vi.fn(), GraphqlRequestError: class {} }));

beforeEach(() => vi.mocked(postGraphql).mockReset());

it.each([
  ["a coupon", "festive20", "apply coupon"],
  ["a gift card", "abcd-efgh-2345-6789", "apply gift card"],
  ["a gift card with a character missing", "ABCD EFGH 2345 678", "apply gift card"],
])("knows %s by its length", async (_name, typed, operation) => {
  const formData = new FormData();
  formData.set("code", typed);

  await applyCodeAction({ error: null, code: "", replaces: false }, formData);

  expect(vi.mocked(postGraphql).mock.calls.map(([name]) => name)).toEqual([operation]);
});
