// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { changePasswordAction } from "@/features/auth/auth.actions";
import { ChangePasswordForm } from "./ChangePasswordForm";

vi.mock("@/features/auth/auth.actions", () => ({ changePasswordAction: vi.fn() }));

it("shows what was typed on request, and why changing failed", async () => {
  vi.mocked(changePasswordAction).mockResolvedValue("Your current password is wrong");
  const user = userEvent.setup();
  render(<ChangePasswordForm email="asha@example.com" />);
  const newPassword = screen.getByLabelText<HTMLInputElement>("New password");

  await user.type(screen.getByLabelText("Current password"), "wrong password");
  await user.type(newPassword, "a better password");
  expect(newPassword.type).toBe("password");
  await user.click(screen.getByLabelText("Show passwords"));
  expect(newPassword.type).toBe("text");
  await user.click(screen.getByRole("button", { name: "Change password" }));

  expect((await screen.findByRole("alert")).textContent).toBe("Your current password is wrong");
  const formData = vi.mocked(changePasswordAction).mock.calls[0]?.[1];
  expect(formData?.get("currentPassword")).toBe("wrong password");
  expect(formData?.get("newPassword")).toBe("a better password");
  // Everything stays, so only the wrong one has to be typed again, and the tick matches what is shown.
  expect(newPassword.value).toBe("a better password");
  expect(newPassword.type).toBe("text");
  expect(screen.getByLabelText("Show passwords")).toHaveProperty("checked", true);
});
