import { describe, expect, it } from "vitest";
import { isSignupRole } from "@/lib/roles";

describe("sign-up roles", () => {
  it("allows a new freelancer to choose the freelancer role", () => {
    expect(isSignupRole("freelancer")).toBe(true);
  });

  it("allows a new client to choose the client role", () => {
    expect(isSignupRole("client")).toBe(true);
  });

  it("never offers self-service admin access", () => {
    expect(isSignupRole("admin")).toBe(false);
  });
});
