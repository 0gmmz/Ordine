import { NextResponse } from "next/server";
import { readSessionUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { hasPermission } from "@/lib/permissions";
import { dashboardCounts } from "@/lib/queries";
import { metaFromRequest } from "@/lib/request-meta";

export const runtime = "nodejs";

/** Resumen del dashboard. Exige sesión y permiso de lectura en el servidor. */
export async function GET(request: Request) {
  const user = await readSessionUser();
  const meta = metaFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Debe iniciar sesión." }, { status: 401 });
  }
  if (!hasPermission(user.role, "dashboard.ver")) {
    await writeAudit({
      actorUserId: user.id,
      action: "permiso.denegado",
      entityType: "permiso",
      entityId: "dashboard.ver",
      outcome: "denegado",
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
    return NextResponse.json({ error: "No tiene permiso." }, { status: 403 });
  }
  return NextResponse.json(await dashboardCounts());
}
