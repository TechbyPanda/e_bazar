import { describe, expect, it } from "vitest";
import { parseProductForm } from "@/features/admin/utils/parseProductForm";

const VALUES = {
  name: " Brass lamp ",
  description: "",
  price: "899",
  imageUrl: "https://images.example.com/lamp.jpg",
  stock: "5",
};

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
