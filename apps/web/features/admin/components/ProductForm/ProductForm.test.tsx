// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { saveProductAction } from "@/features/admin/admin.actions";
import { ProductForm } from "@/features/admin/components/ProductForm/ProductForm";

vi.mock("@/features/admin/admin.actions", () => ({ saveProductAction: vi.fn() }));

const PRODUCT = {
  id: "665f1c2e8b3a4d0012345678",
  name: "Brass lamp",
  description: "Polished.",
  pricePaise: 89_950,
  imageUrl: "https://images.example.com/lamp.jpg",
  stock: 5,
  isHidden: false,
};

describe("ProductForm", () => {
  it("shows the message next to the field, focuses it and keeps what was typed", async () => {
    vi.mocked(saveProductAction).mockImplementation(async (_previous, formData) => ({
      error: null,
      fieldErrors: { price: "Enter a price." },
      values: {
        name: String(formData.get("name")),
        description: "",
        price: String(formData.get("price")),
        imageUrl: "",
        stock: "",
      },
    }));
    const user = userEvent.setup();
    render(<ProductForm />);

    await user.type(screen.getByLabelText("Name"), "Lamp");
    await user.type(screen.getByLabelText("Price in ₹"), "free");
    await user.click(screen.getByRole("button", { name: "Save product" }));

    await screen.findByText("Enter a price.");
    const price = screen.getByLabelText<HTMLInputElement>("Price in ₹");
    expect(price.getAttribute("aria-invalid")).toBe("true");
    // Focus moves in an effect, just after the message appears.
    await waitFor(() => expect(document.activeElement).toBe(price));
    expect(price.value).toBe("free");
    expect(screen.getByLabelText<HTMLInputElement>("Name").value).toBe("Lamp");
  });

  it("fills in a product to edit, without its stock", () => {
    render(<ProductForm product={PRODUCT} />);

    expect(screen.getByLabelText<HTMLInputElement>("Price in ₹").value).toBe("899.50");
    expect(screen.queryByLabelText("Units in stock")).toBeNull();
  });
});
