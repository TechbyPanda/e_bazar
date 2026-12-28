import { describe, expect, it } from "vitest";
import { parseSourceParam, toOrderSource } from "./parseSourceParam";

const STORE_ID = "665f1c2e8b3a4d0012345678";

describe("parseSourceParam", () => {
  it.each([
    ["online", "online"],
    [STORE_ID, STORE_ID],
    ["mumbai", undefined],
    ["", undefined],
    [undefined, undefined],
    [["online", STORE_ID], undefined],
  ])("%j → %j", (value, expected) => {
    expect(parseSourceParam(value)).toBe(expected);
  });
});

describe("toOrderSource", () => {
  it("asks for online orders, one store's, or everything", () => {
    expect(toOrderSource("online")).toEqual({ channel: "ONLINE" });
    expect(toOrderSource(STORE_ID)).toEqual({ storeId: STORE_ID });
    expect(toOrderSource(undefined)).toEqual({});
  });
});
