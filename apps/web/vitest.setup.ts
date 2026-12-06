import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library only unmounts after each test by itself when Vitest globals are on; they are off here.
afterEach(() => {
  cleanup();
});
