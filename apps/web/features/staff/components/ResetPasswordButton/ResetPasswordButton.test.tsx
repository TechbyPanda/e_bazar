// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { setPasswordAction } from "@/features/staff/staff.actions";
import { ResetPasswordButton } from "./ResetPasswordButton";

vi.mock("@/features/staff/staff.actions", () => ({ setPasswordAction: vi.fn() }));

const ASHA = { id: "u1", name: "Asha Verma", email: "asha@example.com" };

beforeEach(() => {
  vi.mocked(setPasswordAction).mockReset();
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

async function openAndSave(password: string) {
  // setup() also gives jsdom a clipboard.
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Reset password for Asha Verma" }));
  await user.type(screen.getByLabelText("New password"), password);
  await user.click(screen.getByRole("button", { name: "Save new password" }));
  return user;
}

it("saves the new password and shows it once", async () => {
  vi.mocked(setPasswordAction).mockResolvedValue({ error: null, isDone: true });
  render(<ResetPasswordButton account={ASHA} />);

  const user = await openAndSave("a good password");

  await screen.findByText("a good password");
  screen.getByText("asha@example.com");
  const [id, , formData] = vi.mocked(setPasswordAction).mock.calls[0]!;
  expect([id, formData.get("password")]).toEqual(["u1", "a good password"]);

  await user.click(screen.getByRole("button", { name: "Copy sign-in details" }));
  expect(await navigator.clipboard.readText()).toBe(
    "Email: asha@example.com\nPassword: a good password",
  );

  await user.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByText("a good password")).toBeNull();
});

it("keeps the typed password when saving fails", async () => {
  vi.mocked(setPasswordAction).mockResolvedValue({ error: "Account not found", isDone: false });
  render(<ResetPasswordButton account={ASHA} />);

  await openAndSave("a good password");

  expect((await screen.findByRole("alert")).textContent).toBe("Account not found");
  expect(screen.getByLabelText<HTMLInputElement>("New password").value).toBe("a good password");
});
