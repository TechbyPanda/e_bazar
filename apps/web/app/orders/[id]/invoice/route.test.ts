import { beforeEach, expect, it, vi } from "vitest";
import { fetchApiFile } from "@/lib/apiFile";
import { GET } from "./route";

vi.mock("@/lib/apiFile", async (load) => ({
  ...(await load<typeof import("@/lib/apiFile")>()),
  fetchApiFile: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  redirect: (href: string) => {
    throw new Error(`redirect ${href}`);
  },
}));

const open = () => GET(new Request("http://shop.test"), { params: Promise.resolve({ id: "abc" }) });

beforeEach(() => vi.mocked(fetchApiFile).mockReset());

it("passes the PDF on with its name, and nothing else from the API", async () => {
  vi.mocked(fetchApiFile).mockResolvedValue(
    new Response("%PDF-", {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": "attachment; filename=invoice-abc.pdf",
        "X-Powered-By": "Express",
      },
    }),
  );

  const response = await open();

  expect(await response.text()).toBe("%PDF-");
  expect(Object.fromEntries(response.headers)).toEqual({
    "cache-control": "private, no-store",
    "content-disposition": "attachment; filename=invoice-abc.pdf",
    "content-type": "application/pdf",
  });
});

it("asks a guest to sign in, and comes back to the order", async () => {
  vi.mocked(fetchApiFile).mockResolvedValue(new Response(null, { status: 401 }));

  await expect(open()).rejects.toThrow(/^redirect \/sign-in\?next=%2Forders%2Fabc$/);
});

it("goes back to the order when there is no file", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(fetchApiFile)
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockRejectedValueOnce(new Error("API is down"));

  await expect(open()).rejects.toThrow("redirect /orders/abc?invoice=failed");
  await expect(open()).rejects.toThrow("redirect /orders/abc?invoice=failed");
});
