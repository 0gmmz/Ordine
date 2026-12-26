import { Boxes, Pencil } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/page-heading";
import { RetireAssetButton } from "@/components/retire-asset-button";
import { StatusBadge } from "@/components/status-badge";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { formatDateTime } from "@/lib/format";
import { fieldLabel, formatStatus, getAsset, isAssetStatus, listAssetHistory } from "@/lib/inventory";
import { hasPermission } from "@/lib/permissions";
import { readRequestMeta } from "@/lib/request-meta";

export default async function FichaActivoPage({ params }: { params: Promise<{ id: string }> }) {
  const meta = await readRequestMeta();
  const user = await requirePermission("inventario.ver", meta);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const asset = await getAsset(id);
  if (!asset) notFound();

  await writeAudit({
    actorUserId: user.id,
    action: "inventario.consultar",
    entityType: "activo",
    entityId: asset.assetCode,
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const history = await listAssetHistory(asset.id);

  function historyValue(field: string, value: string | null): string {
    if (!value) return "—";
    if (field === "status" && isAssetStatus(value)) return formatStatus(value);
    if (field === "retired_at") return formatDateTime(value);
    return value;
  }
  const canWrite = hasPermission(user.role, "inventario.escribir") && asset.status !== "dado_de_baja";

  const fields = [
    ["ID único", asset.assetCode],
    ["Nombre", asset.name],
    ["Marca", asset.brand ?? "—"],
    ["Modelo", asset.model ?? "—"],
    ["Serie", asset.serialNumber ?? "—"],
    ["IP", asset.ipAddress ?? "—"],
    ["MAC", asset.macAddress ?? "—"],
    ["Categoría", asset.categoryName],
    ["Ubicación", asset.locationLabel],
    ["Observaciones", asset.observations ?? "—"],
    ["Alta", formatDateTime(asset.createdAt)],
    ["Última edición", formatDateTime(asset.updatedAt)],
    ["Registró", asset.createdByName ?? "Semilla de prueba"],
    ["Actualizó", asset.updatedByName ?? "—"],
  ];

  return (
    <>
      <PageHeading
        title={asset.name}
        icon={Boxes}
        description={`Ficha única ${asset.assetCode}. ${asset.isPrototype ? "Dato de prueba del prototipo." : "Activo registrado en el inventario."}`}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <StatusBadge status={asset.status} />
        <Link href="/inventario" className="text-sm" style={{ color: "var(--accent)" }}>
          Volver al inventario
        </Link>
        {canWrite ? (
          <Link
            href={`/inventario/${asset.id}/editar`}
            className="nav-item inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium"
            style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
          >
            <Pencil size={16} strokeWidth={1.8} aria-hidden />
            Editar
          </Link>
        ) : null}
        {canWrite ? <RetireAssetButton assetId={asset.id} /> : null}
      </div>

      <section className="rounded-2xl border p-4 md:p-6" style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}>
        <dl className="grid gap-4 sm:grid-cols-2">
          {fields.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs uppercase tracking-wide" style={{ color: "var(--ink-muted)" }}>
                {label}
              </dt>
              <dd className="mt-1 text-sm">{value}</dd>
            </div>
          ))}
        </dl>
        {asset.retiredAt ? (
          <p className="mt-4 text-sm" style={{ color: "var(--ink-muted)" }}>
            Dado de baja el {formatDateTime(asset.retiredAt)}.
          </p>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-medium">Historial de cambios</h2>
        <div className="overflow-x-auto rounded-2xl border" style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}>
          <table className="min-w-full text-left text-sm">
            <thead style={{ background: "var(--bg-muted)" }}>
              <tr>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Campo</th>
                <th className="px-4 py-3 font-medium">Anterior</th>
                <th className="px-4 py-3 font-medium">Nuevo</th>
                <th className="px-4 py-3 font-medium">Usuario</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td className="px-4 py-4" colSpan={5} style={{ color: "var(--ink-muted)" }}>
                    Sin cambios registrados en la ficha.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} className="border-t" style={{ borderColor: "var(--line)" }}>
                    <td className="px-4 py-3">{formatDateTime(item.changedAt)}</td>
                    <td className="px-4 py-3">{fieldLabel(item.fieldName)}</td>
                    <td className="px-4 py-3">{historyValue(item.fieldName, item.oldValue)}</td>
                    <td className="px-4 py-3">{historyValue(item.fieldName, item.newValue)}</td>
                    <td className="px-4 py-3">{item.changedByName ?? "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
