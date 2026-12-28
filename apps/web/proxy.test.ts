import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { refreshSession } from "@/features/auth/refreshSession";
import { proxy } from "./proxy";

vi.mock("@/features/auth/refreshSession", () => ({ refreshSession: vi.fn() }));

const inMinutes = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString();
const NEW_TOKENS = {
  accessToken: "new-access",
  accessExpiresAt: inMinutes(15),
  refreshToken: "new-refresh",
  refreshExpiresAt: inMinutes(7 * 24 * 60),
};

function visit(cookie: string) {
  return proxy(new NextRequest("http://localhost/cart", { headers: { cookie } }));
}

beforeEach(() => {
  vi.mocked(refreshSession).mockReset();
});

describe("proxy", () => {
  it.each(["", "access=a; refresh=r"])(
    "leaves the request alone with cookies '%s'",
    async (cookie) => {
      await visit(cookie);

      expect(refreshSession).not.toHaveBeenCalled();
    },
  );

  it("renews the tokens for the browser and for the page that renders now", async () => {
    vi.mocked(refreshSession).mockResolvedValue({ status: "renewed", tokens: NEW_TOKENS });

    const response = await visit("refresh=old");

    expect(response.cookies.get("access")).toMatchObject({ value: "new-access", httpOnly: true });
    expect(response.cookies.get("refresh")).toMatchObject({ value: "new-refresh", httpOnly: true });
    // How Next.js hands changed request headers on to the page.
    expect(response.headers.get("x-middleware-request-cookie")).toContain("access=new-access");
  });

  it("removes a refresh token that the API refused", async () => {
    vi.mocked(refreshSession).mockResolvedValue({ status: "ended" });

    expect((await visit("refresh=old")).cookies.get("refresh")?.value).toBe("");
  });

  it("keeps the cookies when the API doesn't answer", async () => {
    vi.mocked(refreshSession).mockResolvedValue({ status: "failed" });

    expect((await visit("refresh=old")).headers.get("set-cookie")).toBeNull();
  });
});
