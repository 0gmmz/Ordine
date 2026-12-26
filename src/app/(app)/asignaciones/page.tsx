import { ArrowLeftRight } from "lucide-react";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { listAssignments, listLocations } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function AsignacionesPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("asignaciones.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "asignaciones",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const [assignments, locations] = await Promise.all([listAssignments(), listLocations()]);

  return (
    <>
      <PageHeading
        title="Asignaciones"
        icon={ArrowLeftRight}
        description="Asignaciones a personas o departamentos. Transferencias, devoluciones e historial llegan en la fase 3."
      />
      <EmptyTable
        columns={["Activo", "Asignado a", "Estado", "Fecha"]}
        hasRows={assignments.length > 0}
        emptyMessage="No hay asignaciones registradas. El flujo operativo se completa en la fase 3."
        rows={assignments.map((assignment) => (
          <tr key={String(assignment.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">
              {assignment.asset_code} · {assignment.asset_name}
            </td>
            <td className="px-4 py-3">
              {assignment.assignee_user ?? assignment.assignee_department ?? "Sin destino"}
            </td>
            <td className="px-4 py-3">{assignment.status}</td>
            <td className="px-4 py-3">{assignment.assigned_at}</td>
          </tr>
        ))}
      />
      <section className="mt-6">
        <h2 className="mb-3 font-medium">Ubicaciones de referencia</h2>
        <ul className="space-y-2 text-sm">
          {locations.map((location) => (
            <li
              key={`${location.department_name}-${location.area_name}`}
              className="rounded-xl border px-3 py-2"
              style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
            >
              {location.park_name} · {location.building_name} · {location.department_name} ·{" "}
              {location.area_name}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
