import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password.ts";

describe("password hashing", () => {
  it("accepts the right password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse");

    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("Correct horse", hash)).toBe(false);
  });

  it("gives the same password a different hash each time, without the password in it", async () => {
    const [first, second] = await Promise.all([
      hashPassword("password1"),
      hashPassword("password1"),
    ]);

    expect(first).not.toBe(second);
    expect(first).not.toContain("password1");
  });
});
