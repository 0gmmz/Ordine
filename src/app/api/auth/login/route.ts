import { NextResponse } from "next/server";
import { loginWithPassword, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { assertSameOriginMutation, metaFromRequest } from "@/lib/request-meta";

export const runtime = "nodejs";

const SESSION_SECONDS = 12 * 60 * 60;

export async function POST(request: Request) {
  if (!assertSameOriginMutation(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }

  let body: { username?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { username?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: "Datos de acceso no válidos." }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (username.trim() === "" || password === "") {
    return NextResponse.json({ error: "Usuario y contraseña son obligatorios." }, { status: 400 });
  }

  const result = await loginWithPassword(username, password, metaFromRequest(request));
  if (!result.ok) {
    return NextResponse.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
  }

  const response = NextResponse.json({
    ok: true,
    user: {
      displayName: result.user.displayName,
      role: result.user.roleName,
    },
  });
  response.cookies.set(SESSION_COOKIE, result.token, sessionCookieOptions(SESSION_SECONDS));
  return response;
}
