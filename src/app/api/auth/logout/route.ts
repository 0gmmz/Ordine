import { NextResponse } from "next/server";
import { logoutCurrentSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { assertSameOriginMutation, metaFromRequest } from "@/lib/request-meta";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!assertSameOriginMutation(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }

  await logoutCurrentSession(metaFromRequest(request));
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return response;
}
