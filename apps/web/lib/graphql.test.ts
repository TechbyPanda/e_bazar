import { afterEach, describe, expect, it, vi } from "vitest";
import { postGraphql } from "@/lib/graphql";
import { getAccessToken, getWalkInId } from "@/lib/session";

vi.mock("@/lib/session", () => ({ getAccessToken: vi.fn(), getWalkInId: vi.fn() }));

async function getSentHeaders() {
  const fetchMock = vi.fn(async (_url: string, _init: RequestInit) => Response.json({ data: {} }));
  vi.stubGlobal("fetch", fetchMock);
  await postGraphql("test", "{ me { name } }");
  return fetchMock.mock.calls[0]?.[1].headers;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("postGraphql", () => {
  it("sends the signed-in user's token", async () => {
    vi.mocked(getAccessToken).mockResolvedValue("abc");

    expect(await getSentHeaders()).toHaveProperty("Authorization", "Bearer abc");
  });

  it("names the customer store staff are serving, and only then", async () => {
    vi.mocked(getWalkInId).mockResolvedValueOnce("w1");

    expect(await getSentHeaders()).toHaveProperty("Walk-In-Id", "w1");
    expect(await getSentHeaders()).not.toHaveProperty("Walk-In-Id");
  });

  it("sends no Authorization header for a guest", async () => {
    vi.mocked(getAccessToken).mockResolvedValue(undefined);

    expect(await getSentHeaders()).not.toHaveProperty("Authorization");
  });
});
