import type { SupportCategory } from "@/lib/support-categories";

export const CLYBOT_OPEN_EVENT = "clywebb:clybot-open";

export function requestClyBot(category: SupportCategory): void {
  window.dispatchEvent(new CustomEvent<SupportCategory>(CLYBOT_OPEN_EVENT, { detail: category }));
}
