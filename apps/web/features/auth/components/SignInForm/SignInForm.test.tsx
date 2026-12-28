// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { signInAction } from "@/features/auth/auth.actions";
import { SignInForm } from "@/features/auth/components/SignInForm/SignInForm";

vi.mock("@/features/auth/auth.actions", () => ({ signInAction: vi.fn() }));

describe("SignInForm", () => {
  it("shows why signing in failed and keeps the email, not the password", async () => {
    vi.mocked(signInAction).mockImplementation(async (_previous, formData) => ({
      error: "Wrong email or password",
      name: "",
      email: String(formData.get("email")),
    }));
    const user = userEvent.setup();
    render(<SignInForm next="/cart" />);

    await user.type(screen.getByLabelText("Email"), "asha@example.com");
    await user.type(screen.getByLabelText("Password"), "wrong password");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect((await screen.findByRole("alert")).textContent).toBe("Wrong email or password");
    expect(screen.getByLabelText<HTMLInputElement>("Email").value).toBe("asha@example.com");
    expect(screen.getByLabelText<HTMLInputElement>("Password").value).toBe("");
    expect(vi.mocked(signInAction).mock.calls[0]?.[1].get("next")).toBe("/cart");
  });

  it("carries the return path over to the sign-up page", () => {
    render(<SignInForm next="/products?q=shoe" />);

    const link = screen.getByRole("link", { name: "Create account" });
    expect(link.getAttribute("href")).toBe("/sign-up?next=%2Fproducts%3Fq%3Dshoe");
  });
});
