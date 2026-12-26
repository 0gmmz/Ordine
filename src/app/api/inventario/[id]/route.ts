import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { writeAudit } from "@/lib/audit";
import { getAsset, InventoryError, parseAssetInput, updateAsset } from "@/lib/inventory";
import { assertSameOriginMutation } from "@/lib/request-meta";

export const runtime = "nodejs";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireApiPermission(request, "inventario.ver");
  if (auth instanceof NextResponse) return auth;
  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: "El activo no existe." }, { status: 404 });
  const asset = await getAsset(id);
  if (!asset) return NextResponse.json({ error: "El activo no existe." }, { status: 404 });
  return NextResponse.json({ asset });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!assertSameOriginMutation(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }
  const auth = await requireApiPermission(request, "inventario.escribir");
  if (auth instanceof NextResponse) return auth;

  const id = parseId((await context.params).id);
  if (!id) return NextResponse.json({ error: "El activo no existe." }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Los datos del activo no son válidos." }, { status: 400 });
  }
  const parsed = parseAssetInput(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const before = await getAsset(id);
    const asset = await updateAsset(id, parsed.value, auth.user.id);
    const statusChanged = before?.status !== asset.status;
    await writeAudit({
      actorUserId: auth.user.id,
      action: statusChanged ? "inventario.estado" : "inventario.editar",
      entityType: "activo",
      entityId: asset.assetCode,
      outcome: "exito",
      details: statusChanged
        ? { estadoAnterior: before?.status ?? null, estado: asset.status }
        : { nombre: asset.name },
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
