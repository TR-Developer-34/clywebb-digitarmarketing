import { describe, expect, test } from "bun:test";
import { homeAudience } from "./home-audience";

describe("homepage audience", () => {
  test("visitors see the public website", () => expect(homeAudience(null)).toBe("visitor"));
  test("unresolved sessions never show the member panel", () => expect(homeAudience(undefined)).toBe("visitor"));
  test("signed-in members retain their panel", () => expect(homeAudience("member-id")).toBe("member"));
});