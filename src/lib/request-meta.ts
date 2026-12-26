import "server-only";

import { headers } from "next/headers";

export type RequestMeta = {
  ipAddress: string | null;
  userAgent: string | null;
};

export async function readRequestMeta(): Promise<RequestMeta> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const ipAddress = forwarded?.split(",")[0]?.trim() || headerStore.get("x-real-ip");
  return {
    ipAddress: ipAddress || null,
    userAgent: headerStore.get("user-agent"),
  };
}

export function metaFromRequest(request: Request): RequestMeta {
  const forwarded = request.headers.get("x-forwarded-for");
  const ipAddress = forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip");
  return {
    ipAddress: ipAddress || null,
    userAgent: request.headers.get("user-agent"),
  };
}

/**
 * Defensa CSRF para mutaciones con cookie de sesión.
 * Permite Sec-Fetch-Site same-origin o none. Si falta, exige Origin presente y no nulo.
 * No compara Origin con Host: en el hosting publicado esos valores no coinciden.
 */
export function assertSameOriginMutation(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") {
    return true;
  }
  if (site) {
    return false;
  }
  const origin = request.headers.get("origin");
  return origin !== null && origin !== "null" && origin !== "";
}
