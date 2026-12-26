import "server-only";

import { NextResponse } from "next/server";
import { readSessionUser, type SessionUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { hasPermission, type Permission } from "@/lib/permissions";
import { metaFromRequest, type RequestMeta } from "@/lib/request-meta";

export async function requireApiPermission(
  request: Request,
  permission: Permission,
): Promise<{ user: SessionUser; meta: RequestMeta } | NextResponse> {
  const meta = metaFromRequest(request);
  const user = await readSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Debe iniciar sesión." }, { status: 401 });
  }
  if (!hasPermission(user.role, permission)) {
    await writeAudit({
      actorUserId: user.id,
      action: "permiso.denegado",
      entityType: "permiso",
      entityId: permission,
      outcome: "denegado",
      details: { permiso: permission, rol: user.role },
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    return NextResponse.json({ error: "No tiene permiso." }, { status: 403 });
  }
  return { user, meta };
}
