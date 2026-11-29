export type SignupRole = "freelancer" | "client";

export function isSignupRole(role: string): role is SignupRole {
  return role === "freelancer" || role === "client";
}
