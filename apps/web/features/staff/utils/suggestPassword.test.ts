import { expect, it } from "vitest";
import { suggestPassword } from "./suggestPassword";

it("makes a different password each time, without look-alike characters", () => {
  const passwords = Array.from({ length: 200 }, suggestPassword);

  expect(new Set(passwords).size).toBe(200);
  for (const password of passwords) {
    expect(password).toMatch(/^[a-km-np-z2-9]{4}(-[a-km-np-z2-9]{4}){2}$/);
  }
});
