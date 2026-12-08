import { z } from "zod";

const ipSchema = z.string().ip();

// Only the hosting edge's request metadata establishes trust in its IP header.
// Forwarding headers supplied by a caller are never a fallback.
export function trustedAccessIp(headers: Headers, edgeMetadata: unknown): string | null {
  if (!edgeMetadata || typeof edgeMetadata !== "object") return null;
  const parsed = ipSchema.safeParse(headers.get("cf-connecting-ip")?.trim());
  return parsed.success ? parsed.data : null;
}