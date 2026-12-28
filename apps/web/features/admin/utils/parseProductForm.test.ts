import { describe, expect, it } from "vitest";
import { parsePrice, parseProductForm, toPriceText } from "@/features/admin/utils/parseProductForm";

const VALUES = {
  name: " Brass lamp ",
  description: "",
  price: "899",
  imageUrl: "https://images.example.com/lamp.jpg",
  stock: "5",
};

describe("parsePrice", () => {
  it.each([
    ["499", 49_900],
    ["19.99", 1_999],
    ["19.9", 1_990],
    ["₹1,299.50", 129_950],
    ["0.01", 1],
    ["100000", 1_00_000_00],
  ])("reads %s as %i paise", (text, paise) => {
    expect(parsePrice(text)).toBe(paise);
  });

  it.each(["", "0", "-5", "abc", "1.999", "1e3", "100000.01"])("refuses %j", (text) => {
    expect(parsePrice(text)).toBeNull();
  });

  it("reads back the text it fills the box with", () => {
    expect(parsePrice(toPriceText(1_999))).toBe(1_999);
  });
});

describe("parseProductForm", () => {
  it("turns what was typed into the API's input", () => {
    expect(parseProductForm(VALUES).input).toEqual({
      name: "Brass lamp",
      description: "",
      pricePaise: 89_900,
      imageUrl: "https://images.example.com/lamp.jpg",
      stock: 5,
    });
  });

  it("gives every wrong field its own message", () => {
    const { input, fieldErrors } = parseProductForm({
      name: " ",
      description: "x".repeat(2001),
      price: "free",
      imageUrl: "http://images.example.com/lamp.jpg",
      stock: "1.5",
    });

    expect(input).toBeNull();
    expect(Object.keys(fieldErrors ?? {}).sort()).toEqual([
      "description",
      "imageUrl",
      "name",
      "price",
      "stock",
    ]);
  });
});
