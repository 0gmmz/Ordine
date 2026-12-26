import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { sql, sqlOne } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  hasPermission,
  isRoleCode,
  type Permission,
  type RoleCode,
} from "@/lib/permissions";
import type { RequestMeta } from "@/lib/request-meta";

export const SESSION_COOKIE = "ordine_session";
const SESSION_HOURS = 12;

export type SessionUser = {
  id: number;
  username: string;
  displayName: string;
  email: string;
  role: RoleCode;
  roleName: string;
  isPrototype: boolean;
};

type UserRow = {
  id: string | number;
  username: string;
  display_name: string;
  email: string;
  password_hash: string;
  is_active: boolean;
  is_prototype: boolean;
  role_code: string;
  role_name: string;
};

function asNumber(value: string | number): number {
  return typeof value === "number" ? value : Number(value);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function cookieSecure(): boolean {
  return process.env.NODE_ENV === "production";
}

export async function createSession(
  userId: number,
  meta: RequestMeta,
): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await sql(
    `insert into sessions (user_id, token_hash, expires_at, ip_address, user_agent)
     values ($1, $2, now() + make_interval(hours => $3), $4, $5)`,
    [userId, hashToken(token), SESSION_HOURS, meta.ipAddress, meta.userAgent],
  );
  return token;
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: cookieSecure(),
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export async function readSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const row = await sqlOne<UserRow & { session_id: string | number }>(
    `select
       u.id, u.username, u.display_name, u.email, u.password_hash,
       u.is_active, u.is_prototype, r.code as role_code, r.name as role_name,
       s.id as session_id
     from sessions s
     join users u on u.id = s.user_id
     join roles r on r.id = u.role_id
     where s.token_hash = $1
       and s.revoked_at is null
       and s.expires_at > now()`,
    [hashToken(token)],
  );

  if (!row || !row.is_active || !isRoleCode(row.role_code)) {
    return null;
  }

  return {
    id: asNumber(row.id),
    username: row.username,
    displayName: row.display_name,
    email: row.email,
    role: row.role_code,
    roleName: row.role_name,
    isPrototype: row.is_prototype,
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await readSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requirePermission(
  permission: Permission,
  meta?: RequestMeta,
): Promise<SessionUser> {
  const user = await requireUser();
  if (!hasPermission(user.role, permission)) {
    await writeAudit({
      actorUserId: user.id,
      action: "permiso.denegado",
      entityType: "permiso",
      entityId: permission,
      outcome: "denegado",
      details: { permiso: permission, rol: user.role },
      ipAddress: meta?.ipAddress,
      userAgent: meta?.userAgent,
    });
    redirect("/sin-permiso");
  }
  return user;
}

export async function loginWithPassword(
  username: string,
  password: string,
  meta: RequestMeta,
): Promise<{ ok: true; token: string; user: SessionUser } | { ok: false }> {
  const normalized = username.trim().toLowerCase();
  const row = await sqlOne<UserRow>(
    `select
       u.id, u.username, u.display_name, u.email, u.password_hash,
       u.is_active, u.is_prototype, r.code as role_code, r.name as role_name
     from users u
     join roles r on r.id = u.role_id
     where lower(u.username) = $1`,
    [normalized],
  );

  const dummyHash = await hashPassword("ordine-timing-placeholder");
  const valid =
    row !== null &&
    row.is_active &&
    isRoleCode(row.role_code) &&
    (await verifyPassword(password, row.password_hash));

  if (!row) {
    await verifyPassword(password, dummyHash);
  }

  if (!valid || !row || !isRoleCode(row.role_code)) {
    await writeAudit({
      actorUserId: row ? asNumber(row.id) : null,
      action: "auth.login",
      entityType: "sesion",
      outcome: "fallo",
      details: { username: normalized },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    return { ok: false };
  }

  const userId = asNumber(row.id);
  const token = await createSession(userId, meta);
  await sql(`update users set last_login_at = now(), updated_at = now() where id = $1`, [userId]);
  await writeAudit({
    actorUserId: userId,
    action: "auth.login",
    entityType: "sesion",
    entityId: String(userId),
    outcome: "exito",
    details: { username: row.username, rol: row.role_code },
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  return {
    ok: true,
    token,
    user: {
      id: userId,
      username: row.username,
      displayName: row.display_name,
      email: row.email,
      role: row.role_code,
      roleName: row.role_name,
      isPrototype: row.is_prototype,
    },
  };
}

export async function logoutCurrentSession(meta: RequestMeta): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const user = await readSessionUser();
  if (token) {
    await sql(
      `update sessions set revoked_at = now()
       where token_hash = $1 and revoked_at is null`,
      [hashToken(token)],
    );
  }
  if (user) {
    await writeAudit({
      actorUserId: user.id,
      action: "auth.logout",
      entityType: "sesion",
      entityId: String(user.id),
      outcome: "exito",
      details: { username: user.username },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  }
}
