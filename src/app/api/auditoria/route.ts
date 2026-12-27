import { NextResponse } from "next/server";
import { readSessionUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { hasPermission } from "@/lib/permissions";
import { listAudit } from "@/lib/queries";
import { parsePage } from "@/lib/page";
import { metaFromRequest } from "@/lib/request-meta";

export const runtime = "nodejs";

/** Registro de actividades. Solo Administrador y Auditoría. */
export async function GET(request: Request) {
  const user = await readSessionUser();
  const meta = metaFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Debe iniciar sesión." }, { status: 401 });
  }
  if (!hasPermission(user.role, "auditoria.ver")) {
    await writeAudit({
      actorUserId: user.id,
      action: "permiso.denegado",
      entityType: "permiso",
      entityId: "auditoria.ver",
      outcome: "denegado",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    return NextResponse.json({ error: "No tiene permiso." }, { status: 403 });
  }
  await writeAudit({
    actorUserId: user.id,
    action: "auditoria.consultar",
    entityType: "audit_log",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });
  const url = new URL(request.url);
  const result = await listAudit(parsePage(url.searchParams.get("pagina") ?? "1"));
  return NextResponse.json(result);
}
