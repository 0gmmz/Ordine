import { Boxes, Plus, Search } from "lucide-react";
import Link from "next/link";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { StatusBadge } from "@/components/status-badge";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { hasPermission } from "@/lib/permissions";
import { ASSET_STATUSES, STATUS_LABELS, listAreaOptions, searchAssets } from "@/lib/inventory";
import { listCategories } from "@/lib/queries";
import { parsePage } from "@/lib/page";
import { readRequestMeta } from "@/lib/request-meta";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function pageHref(params: Record<string, string>, page: number): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) query.set(key, value);
  }
  query.set("pagina", String(page));
  return `/inventario?${query.toString()}`;
}

export default async function InventarioPage({ searchParams }: { searchParams: SearchParams }) {
  const meta = await readRequestMeta();
  const user = await requirePermission("inventario.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "inventario",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const params = await searchParams;
  const filters = {
    q: first(params.q),
    status: first(params.estado),
    categoryId: first(params.categoria),
    areaId: first(params.ubicacion),
    page: parsePage(first(params.pagina) || "1"),
  };
  const canWrite = hasPermission(user.role, "inventario.escribir");
  const [result, categories, areas] = await Promise.all([
    searchAssets(filters),
    listCategories(),
    listAreaOptions(),
  ]);

  const kept = {
    q: filters.q,
    estado: filters.status,
    categoria: filters.categoryId,
    ubicacion: filters.areaId,
  };

  return (
    <>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <PageHeading
          title="Inventario"
          icon={Boxes}
          description="Alta, consulta, edición y baja de activos. Cada equipo tiene una ficha única con ID generado por el sistema."
        />
        {canWrite ? (
          <Link
            href="/inventario/nuevo"
            className="nav-item inline-flex items-center gap-2 self-start rounded-xl px-4 py-2.5 text-sm font-medium"
            style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
          >
            <Plus size={16} strokeWidth={1.8} aria-hidden />
            Nuevo activo
          </Link>
        ) : null}
      </div>

      <form method="get" className="mb-4 grid min-w-0 gap-3 rounded-2xl border p-4 md:grid-cols-2 xl:grid-cols-5" style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}>
        <label className="flex min-w-0 flex-col gap-1 text-sm xl:col-span-2">
          <span>Buscar</span>
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="ID, nombre, serie, IP o MAC"
            className="w-full min-w-0 max-w-full rounded-xl border px-3 py-2"
            style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm">
          <span>Estado</span>
          <select name="estado" defaultValue={filters.status} className="w-full min-w-0 max-w-full rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}>
            <option value="">Activos sin baja</option>
            <option value="todos">Todos</option>
            {ASSET_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm">
          <span>Categoría</span>
          <select name="categoria" defaultValue={filters.categoryId} className="w-full min-w-0 max-w-full rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}>
            <option value="">Todas</option>
            {categories.map((category) => (
              <option key={String(category.id)} value={String(category.id)}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 text-sm">
          <span>Ubicación</span>
          <select name="ubicacion" defaultValue={filters.areaId} className="w-full min-w-0 max-w-full rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}>
            <option value="">Todas</option>
            {areas.map((area) => (
              <option key={area.id} value={String(area.id)}>
                {area.label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end xl:col-span-5">
          <button
            type="submit"
            className="nav-item inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm"
            style={{ borderColor: "var(--line)", background: "var(--bg-muted)" }}
          >
            <Search size={16} strokeWidth={1.8} aria-hidden />
            Filtrar
          </button>
        </div>
      </form>

      <p className="mb-3 text-sm" style={{ color: "var(--ink-muted)" }}>
        {result.total} {result.total === 1 ? "activo" : "activos"}
      </p>

      <EmptyTable
        columns={["ID", "Nombre", "Categoría", "Estado", "Ubicación", "Ficha"]}
        hasRows={result.rows.length > 0}
        emptyMessage="No hay activos con esos criterios."
        rows={result.rows.map((asset) => (
          <tr key={asset.id} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3 font-medium">{asset.assetCode}</td>
            <td className="px-4 py-3">
              {asset.name}
              {asset.isPrototype ? " · prueba" : ""}
            </td>
            <td className="px-4 py-3">{asset.categoryName}</td>
            <td className="px-4 py-3">
              <StatusBadge status={asset.status} />
            </td>
            <td className="px-4 py-3">{asset.areaName ?? "Sin ubicación"}</td>
            <td className="px-4 py-3">
              <Link href={`/inventario/${asset.id}`} className="text-sm font-medium" style={{ color: "var(--accent)" }}>
                Ver ficha
              </Link>
            </td>
          </tr>
        ))}
      />

      <nav className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label="Paginación">
        {result.page > 1 ? (
          <Link href={pageHref(kept, result.page - 1)} className="rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)" }}>
            Anterior
          </Link>
        ) : (
          <span />
        )}
        <span style={{ color: "var(--ink-muted)" }}>
          Página {result.page} de {result.pageCount}
        </span>
        {result.page < result.pageCount ? (
          <Link href={pageHref(kept, result.page + 1)} className="rounded-xl border px-3 py-2" style={{ borderColor: "var(--line)" }}>
            Siguiente
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </>
  );
}
