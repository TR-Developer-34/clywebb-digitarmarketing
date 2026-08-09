import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/**
 * Diagnostic middleware for "Unauthorized" errors on server functions.
 *
 * It never logs the token itself — only presence, shape and claim metadata:
 * - client side: is there a Supabase session, does it have an access token,
 *   when does it expire (and is it already expired / about to expire)
 * - server side: which request path came in, whether an Authorization header
 *   arrived, its scheme, token length, and the decoded (unverified) `sub`/`exp`
 * - on failure: the error message plus the same request context, so we can tell
 *   "no header at all" apart from "header arrived but the session was rejected"
 */

const TAG = "[auth-debug]";

function safeDecodeJwt(token: string): {
  sub?: string;
  exp?: number;
  iss?: string;
  role?: string;
  parts: number;
} {
  const parts = token.split(".");
  if (parts.length !== 3) return { parts: parts.length };
  try {
    const payloadPart = parts[1] ?? "";
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "="));
    const payload = JSON.parse(json) as Record<string, unknown>;
    return {
      sub: typeof payload["sub"] === "string" ? payload["sub"] : undefined,
      exp: typeof payload["exp"] === "number" ? payload["exp"] : undefined,
      iss: typeof payload["iss"] === "string" ? payload["iss"] : undefined,
      role: typeof payload["role"] === "string" ? payload["role"] : undefined,
      parts: 3,
    };
  } catch {
    return { parts: 3 };
  }
}

function maskId(id?: string) {
  if (!id) return null;
  return `${id.slice(0, 8)}…`;
}

export const authDebugMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    if (typeof window === "undefined") return next();
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data, error } = await supabase.auth.getSession();
      const session = data.session;
      const nowSec = Math.floor(Date.now() / 1000);
      console.debug(`${TAG} client →`, {
        hasSession: !!session,
        hasAccessToken: !!session?.access_token,
        userId: maskId(session?.user?.id),
        expiresAt: session?.expires_at ?? null,
        secondsUntilExpiry: session?.expires_at ? session.expires_at - nowSec : null,
        expired: session?.expires_at ? session.expires_at <= nowSec : null,
        sessionError: error?.message ?? null,
      });
    } catch (e) {
      console.debug(`${TAG} client session lookup failed`, (e as Error)?.message);
    }
    return next();
  })
  .server(async ({ next }) => {
    let context: Record<string, unknown> = {};
    try {
      const request = getRequest();
      const authHeader = request?.headers?.get("authorization") ?? null;
      const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
      const decoded = token ? safeDecodeJwt(token) : null;
      const nowSec = Math.floor(Date.now() / 1000);
      context = {
        method: request?.method ?? null,
        path: request?.url ? new URL(request.url).pathname + new URL(request.url).search : null,
        hasAuthHeader: !!authHeader,
        scheme: authHeader ? authHeader.split(" ")[0] : null,
        tokenLength: token?.length ?? 0,
        jwtParts: decoded?.parts ?? null,
        tokenSub: maskId(decoded?.sub),
        tokenIss: decoded?.iss ?? null,
        tokenRole: decoded?.role ?? null,
        tokenExp: decoded?.exp ?? null,
        tokenExpired: decoded?.exp ? decoded.exp <= nowSec : null,
        cookieHeaderPresent: !!request?.headers?.get("cookie"),
        referer: request?.headers?.get("referer") ?? null,
      };
      console.debug(`${TAG} server ←`, context);
    } catch (e) {
      console.debug(`${TAG} server request inspection failed`, (e as Error)?.message);
    }

    try {
      return await next();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (message.toLowerCase().includes("unauthorized")) {
        console.warn(`${TAG} UNAUTHORIZED`, {
          reason: message,
          diagnosis: !context["hasAuthHeader"]
            ? "No Authorization header reached the server — the call ran before the session was hydrated, from SSR/prerender, or from a signed-out user."
            : context["tokenExpired"]
              ? "Bearer token arrived but is expired — the client session was not refreshed before the call."
              : context["jwtParts"] !== 3
                ? "Authorization header is not a JWT (wrong key/format sent as bearer)."
                : "Token looked well-formed but Supabase rejected it (revoked session, wrong project, or signing key rotation).",
          ...context,
        });
      } else {
        console.error(`${TAG} server function failed`, { reason: message, ...context });
      }
      throw error;
    }
  });
