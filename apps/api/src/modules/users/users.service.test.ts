import { describe, expect, it } from "vitest";
import type { User } from "./users.repository.ts";
import { requireAdmin, requireUser } from "./users.service.ts";

const CUSTOMER: User = {
  id: "1",
  name: "Asha",
  email: "asha@example.com",
  role: "CUSTOMER",
  storeId: null,
  phone: null,
  address: null,
};
const ADMIN: User = { ...CUSTOMER, role: "ADMIN" };

describe("requireUser", () => {
  it("lets anyone signed in through, but not a guest", () => {
    expect(requireUser(CUSTOMER)).toBe(CUSTOMER);
    expect(() => requireUser(null)).toThrow(expect.objectContaining({ code: "UNAUTHENTICATED" }));
  });
});

describe("requireAdmin", () => {
  it("lets only an admin through", () => {
    expect(requireAdmin(ADMIN)).toBe(ADMIN);
    expect(() => requireAdmin(CUSTOMER)).toThrow(expect.objectContaining({ code: "FORBIDDEN" }));
    expect(() => requireAdmin(null)).toThrow(expect.objectContaining({ code: "UNAUTHENTICATED" }));
  });
});
