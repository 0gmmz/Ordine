import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/api-auth";
import { writeAudit } from "@/lib/audit";
import { createAsset, InventoryError, parseAssetInput, searchAssets } from "@/lib/inventory";
import { parsePage } from "@/lib/page";
import { assertSameOriginMutation } from "@/lib/request-meta";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const auth = await requireApiPermission(request, "inventario.ver");
  if (auth instanceof NextResponse) return auth;

  const url = new URL(request.url);
  const result = await searchAssets({
    q: url.searchParams.get("q") ?? "",
    status: url.searchParams.get("estado") ?? "",
    categoryId: url.searchParams.get("categoria") ?? "",
    areaId: url.searchParams.get("ubicacion") ?? "",
    page: parsePage(url.searchParams.get("pagina") ?? "1"),
  });
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  if (!assertSameOriginMutation(request)) {
    return NextResponse.json({ error: "Solicitud no permitida." }, { status: 403 });
  }
  const auth = await requireApiPermission(request, "inventario.escribir");
  if (auth instanceof NextResponse) return auth;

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
    const asset = await createAsset(parsed.value, auth.user.id);
    await writeAudit({
      actorUserId: auth.user.id,
      action: "inventario.crear",
      entityType: "activo",
      entityId: asset.assetCode,
      outcome: "exito",
      details: { nombre: asset.name, estado: asset.status },
      ipAddress: auth.meta.ipAddress,
      userAgent: auth.meta.userAgent,
    });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    if (error instanceof InventoryError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    throw error;
  }
}
