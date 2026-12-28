import { expect, it } from "vitest";
import { isImageLink } from "./isImageLink";

it.each([
  ["https://images.example.com/lamp.jpg", true],
  ["/images/products/brass-diya.jpg", true],
  ["http://images.example.com/lamp.jpg", false],
  ["//evil.example/images/products/lamp.jpg", false],
  ["/images/products/../../secret.jpg", false],
  ["javascript:alert(1)", false],
  ["", false],
])("%s → %s", (text, expected) => {
  expect(isImageLink(text)).toBe(expected);
});
