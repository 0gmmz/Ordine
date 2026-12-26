import { BadgeCheck } from "lucide-react";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { listLicenses } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function LicenciasPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("licencias.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "licencias",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const licenses = await listLicenses();

  return (
    <>
      <PageHeading
        title="Licencias"
        icon={BadgeCheck}
        description="Licencias de software y certificados digitales. El alta, la asociación a equipos y las alertas llegan en la fase 7."
      />
      <EmptyTable
        columns={["Nombre", "Tipo", "Proveedor", "Disponibles", "Vence"]}
        hasRows={licenses.length > 0}
        emptyMessage="No hay licencias ni certificados registrados. El módulo se completa en la fase 7."
        rows={licenses.map((license) => (
          <tr key={String(license.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">{license.name}</td>
            <td className="px-4 py-3">{license.license_kind}</td>
            <td className="px-4 py-3">{license.vendor ?? "—"}</td>
            <td className="px-4 py-3">
              {license.quantity_available} / {license.quantity_total}
            </td>
            <td className="px-4 py-3">{license.expires_on ?? "Sin fecha"}</td>
          </tr>
        ))}
      />
    </>
  );
}
