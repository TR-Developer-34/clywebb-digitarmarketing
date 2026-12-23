import { z } from "zod";

/** Only a committed state change may emit an additional moderator notification. */
export const supportTransitionSchema = z.object({ ok: z.literal(true), changed: z.boolean() });