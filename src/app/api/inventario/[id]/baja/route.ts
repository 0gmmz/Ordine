import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { writeAudit } from "@/lib/audit";
import { InventoryError, retireAsset } from "@/lib/inventory";
import { assertSameOriginMutation } from "@/lib/request-meta";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!assertSameOriginMutation(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }
  const auth = await requireApiPermission(request, "inventario.escribir");
  if (auth instanceof NextResponse) return auth;

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "El activo no existe." }, { status: 404 });
  }

  try {
    const asset = await retireAsset(id, auth.user.id);
    await writeAudit({
      actorUserId: auth.user.id,
      action: "inventario.baja",
      entityType: "activo",
      entityId: asset.assetCode,
      outcome: "exito",
      details: { nombre: asset.name },
      ipAddress: auth.meta.ipAddress,
      userAgent: auth.meta.userAgent,
    });
    return NextResponse.json({ asset });
  } catch (error) {
    if (error instanceof InventoryError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
