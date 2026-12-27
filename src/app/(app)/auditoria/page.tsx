import { ScrollText } from "lucide-react";
import Link from "next/link";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { formatDateTime, formatOutcome } from "@/lib/format";
import { parsePage } from "@/lib/page";
import { listAudit } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AuditoriaPage({ searchParams }: { searchParams: SearchParams }) {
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

  const params = await searchParams;
  const result = await listAudit(parsePage(first(params.pagina) || "1"));

  return (
    <>
      <PageHeading
        title="Auditoría"
        icon={ScrollText}
        description="Registro de inicios de sesión y acciones importantes. Visible para Administrador y Auditoría."
      />
      <p className="mb-3 text-sm" style={{ color: "var(--ink-muted)" }}>
        {result.total} {result.total === 1 ? "evento" : "eventos"}
      </p>
      <EmptyTable
        columns={["Fecha", "Actor", "Acción", "Entidad", "Resultado"]}
        hasRows={result.rows.length > 0}
        emptyMessage="Todavía no hay eventos registrados."
        rows={result.rows.map((row) => (
          <tr key={String(row.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">{formatDateTime(row.created_at)}</td>
            <td className="px-4 py-3">{row.actor_name ?? "Sin sesión"}</td>
            <td className="px-4 py-3">{row.action}</td>
            <td className="px-4 py-3">{row.entity_id ?? "—"}</td>
            <td className="px-4 py-3">{formatOutcome(row.outcome)}</td>
          </tr>
        ))}
      />
      <nav className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label="Paginación de auditoría">
        {result.page > 1 ? (
          <Link href={`/auditoria?pagina=${result.page - 1}`} className="rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)" }}>
            Anterior
          </Link>
        ) : (
          <span />
        )}
        <span style={{ color: "var(--ink-muted)" }}>
          Página {result.page} de {result.pageCount}
        </span>
        {result.page < result.pageCount ? (
          <Link href={`/auditoria?pagina=${result.page + 1}`} className="rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)" }}>
            Siguiente
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
