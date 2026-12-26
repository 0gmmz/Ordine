import { ScrollText } from "lucide-react";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { formatDateTime, formatOutcome } from "@/lib/format";
import { listAudit } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function AuditoriaPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("auditoria.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "auditoria.consultar",
    entityType: "audit_log",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const rows = await listAudit();

  return (
    <>
      <PageHeading
        title="Auditoría"
        icon={ScrollText}
        description="Registro de inicios de sesión y acciones importantes. Visible para Administrador y Auditoría."
      />
      <EmptyTable
        columns={["Fecha", "Actor", "Acción", "Resultado"]}
        hasRows={rows.length > 0}
        emptyMessage="Todavía no hay eventos registrados."
        rows={rows.map((row) => (
          <tr key={String(row.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">{formatDateTime(row.created_at)}</td>
            <td className="px-4 py-3">{row.actor_name ?? "Sin sesión"}</td>
            <td className="px-4 py-3">{row.action}</td>
            <td className="px-4 py-3">{formatOutcome(row.outcome)}</td>
          </tr>
        ))}
      />
    </>
  );
}
