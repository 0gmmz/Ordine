import { Boxes } from "lucide-react";
import { EmptyTable } from "@/components/empty-table";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { listAssets, listCategories } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function InventarioPage() {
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

  const [assets, categories] = await Promise.all([listAssets(), listCategories()]);

  return (
    <>
      <PageHeading
        title="Inventario"
        icon={Boxes}
        description="Consulta de activos. El alta, la edición y la baja llegan en la fase 2. Esta vista solo lee la base de datos."
      />
      <EmptyTable
        columns={["ID", "Nombre", "Categoría", "Estado", "Ubicación"]}
        hasRows={assets.length > 0}
        emptyMessage="Todavía no hay activos registrados. El inventario se carga en la fase 2."
        rows={assets.map((asset) => (
          <tr key={String(asset.id)} className="border-t" style={{ borderColor: "var(--line)" }}>
            <td className="px-4 py-3">{asset.asset_code}</td>
            <td className="px-4 py-3">{asset.name}</td>
            <td className="px-4 py-3">{asset.category_name}</td>
            <td className="px-4 py-3">{asset.status}</td>
            <td className="px-4 py-3">{asset.area_name ?? "Sin ubicación"}</td>
          </tr>
        ))}
      />
      <section className="mt-6">
        <h2 className="mb-3 font-medium">Categorías de referencia</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <li
              key={String(category.id)}
              className="rounded-xl border px-3 py-2 text-sm"
              style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
            >
              {category.name}
              {category.is_prototype ? " · prueba" : ""}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
