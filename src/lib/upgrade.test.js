import { describe, expect, test } from "bun:test";
import { nextUpgrade } from "./upgrade";

describe("next package invitation", () => {
  test("Free is offered Pro", () => expect(nextUpgrade("free", false)).toBe("pro"));
  test("Pro is offered Pro Plus", () => expect(nextUpgrade("pro", false)).toBe("pro-plus"));
  test("Pro Plus has no higher package", () => expect(nextUpgrade("proPlus", false)).toBeNull());
  test("unlimited staff are not upsold", () => expect(nextUpgrade("free", true)).toBeNull());
});