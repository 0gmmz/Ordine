import { Wrench } from "lucide-react";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { listMaintenance } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function MantenimientoPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("mantenimiento.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "mantenimiento",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const orders = await listMaintenance();

  return (
    <>
      <PageHeading
        title="Mantenimiento"
        icon={Wrench}
        description="Órdenes preventivas y correctivas. El registro de servicios y evidencias llega en la fase 4."
      />
      <EmptyTable
        columns={["Activo", "Tipo", "Estado", "Técnico", "Programado"]}
        hasRows={orders.length > 0}
        emptyMessage="No hay órdenes de mantenimiento. El módulo operativo se completa en la fase 4."
        rows={orders.map((order) => (
          <tr key={String(order.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">
              {order.asset_code} · {order.asset_name}
            </td>
            <td className="px-4 py-3">{order.maintenance_type}</td>
            <td className="px-4 py-3">{order.status}</td>
            <td className="px-4 py-3">{order.technician_name ?? "Sin técnico"}</td>
            <td className="px-4 py-3">{order.scheduled_at ?? "Sin fecha"}</td>
          </tr>
        ))}
      />
    </>
  );
}
