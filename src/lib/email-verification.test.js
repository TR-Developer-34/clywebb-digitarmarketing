import { describe, expect, test } from "bun:test";
import { verificationAction, verificationEmailSchema } from "./email-verification";

describe("email verification", () => {
  test("confirmed email never requests a redundant signup confirmation", () => expect(verificationAction("a@example.com", true, "a@example.com")).toBe("already_verified"));
  test("unconfirmed current email resends confirmation", () => expect(verificationAction("a@example.com", false, "a@example.com")).toBe("resend"));
  test("different email uses email change, even for a confirmed account", () => expect(verificationAction("a@example.com", true, "b@example.com")).toBe("change"));
  test("invalid email cannot be submitted", () => expect(verificationEmailSchema.safeParse("not-an-email").success).toBe(false));
});