/** Presentation routing only; server handlers retain their own authorisation. */
export function homeAudience(userId: string | null | undefined) {
  return userId ? "member" : "visitor";
}