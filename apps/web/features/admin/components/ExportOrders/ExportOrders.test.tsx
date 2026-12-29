// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { saveFile } from "@/features/admin/utils/saveFile";
import { ExportOrders } from "./ExportOrders";

vi.mock("@/features/admin/utils/saveFile", () => ({ saveFile: vi.fn() }));

let body: ReadableStreamDefaultController<Uint8Array>;
let signal: AbortSignal | null | undefined;
const send = (text: string) => body.enqueue(new TextEncoder().encode(text));

beforeEach(() => {
  vi.mocked(saveFile).mockReset();
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    signal = init.signal;
    return new Response(new ReadableStream({ start: (controller) => void (body = controller) }));
  });
});

afterEach(() => vi.unstubAllGlobals());

async function startExport() {
  render(<ExportOrders href="/admin/orders/export" total={2} />);
  await userEvent.click(screen.getByRole("button", { name: "Export 2 orders (CSV)" }));
}

it("counts the orders that arrived, then saves the file", async () => {
  await startExport();
  send("Order id\r\none\r\n");
  await screen.findByText("1 of 2");
  send("two\r\n");
  body.close();

  await screen.findByText("Downloaded 2 orders.");
  const [file, name] = vi.mocked(saveFile).mock.calls[0] ?? [];
  expect(file?.size).toBe("Order id\r\none\r\ntwo\r\n".length);
  expect(name).toMatch(/^orders-\d{4}-\d\d-\d\d\.csv$/);
});

it("saves nothing when it is cancelled", async () => {
  await startExport();
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));

  screen.getByText("Export cancelled. Nothing was saved.");
  expect(signal?.aborted).toBe(true);
  expect(saveFile).not.toHaveBeenCalled();
});

it("saves nothing when it breaks off half-way, and offers another try", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  await startExport();
  send("Order id\r\none\r\n");
  body.error(new Error("connection lost"));

  await screen.findByRole("button", { name: "Try again" });
  screen.getByText(/didn't finish/);
  expect(saveFile).not.toHaveBeenCalled();
});

it("can't start without orders, and says why", () => {
  render(<ExportOrders href="/admin/orders/export" total={0} />);

  const button = screen.getByRole<HTMLButtonElement>("button", { name: "No orders to export" });
  expect(button.disabled).toBe(true);
});
