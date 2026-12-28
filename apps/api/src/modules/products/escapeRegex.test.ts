import { describe, expect, it } from "vitest";
import { escapeRegex } from "./escapeRegex.ts";

describe("escapeRegex", () => {
  it.each(["a.*", "(", "[a-z]+", "50% off?", "^$", "a|b", "{2}", "back\\slash"])(
    "makes %s match only itself",
    (text) => {
      const pattern = new RegExp(`^${escapeRegex(text)}$`);

      expect(pattern.test(text)).toBe(true);
      expect(pattern.test("anything else")).toBe(false);
    },
  );

  it("leaves plain text as it is", () => {
    expect(escapeRegex("red shoe 42")).toBe("red shoe 42");
  });
});
