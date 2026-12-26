import { ArrowLeftRight, BadgeCheck, Boxes, FileBarChart, Wrench } from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { StatCard } from "@/components/stat-card";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { reportSummary } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function ReportesPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("reportes.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "reportes",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const summary = await reportSummary();

  return (
    <>
      <PageHeading
        title="Reportes"
        icon={FileBarChart}
        description="Estructura de reportes. Los filtros y la exportación a Excel, PDF y CSV llegan en la fase 6."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Activos en base" value={summary.assets} icon={Boxes} />
        <StatCard label="Asignaciones activas" value={summary.assignments} icon={ArrowLeftRight} />
        <StatCard label="Órdenes de mantenimiento" value={summary.maintenance} icon={Wrench} />
        <StatCard label="Licencias y certificados" value={summary.licenses} icon={BadgeCheck} />
      </section>
      <ul className="mt-6 grid gap-3 md:grid-cols-2">
        {[
          "Inventario general",
          "Inventario por departamento y ubicación",
          "Equipos asignados",
          "Historial de mantenimientos",
          "Licencias y certificados",
        ].map((report) => (
          <li
            key={report}
            className="rounded-2xl border px-4 py-3 text-sm"
            style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
          >
            {report}
            <span className="mt-1 block" style={{ color: "var(--ink-muted)" }}>
              Disponible en la fase 6
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
