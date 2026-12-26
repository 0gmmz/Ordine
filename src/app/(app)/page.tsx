import {
  Boxes,
  CheckCircle2,
  FileWarning,
  FolderTree,
  LayoutDashboard,
  MapPinned,
  Wrench,
} from "lucide-react";
import { PageHeading } from "@/components/page-heading";
import { StatCard } from "@/components/stat-card";
import { requirePermission } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { dashboardCounts, listCategories, listLocations } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function DashboardPage() {
  const meta = await readRequestMeta();
  const user = await requirePermission("dashboard.ver", meta);
  await writeAudit({
    actorUserId: user.id,
    action: "modulo.consultar",
    entityType: "dashboard",
    outcome: "exito",
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
  });

  const [counts, categories, locations] = await Promise.all([
    dashboardCounts(),
    listCategories(),
    listLocations(),
  ]);

  return (
    <>
      <PageHeading
        title="Dashboard"
        icon={LayoutDashboard}
        description="Resumen leído de la base de datos. Las gráficas interactivas llegan en la fase 5. Los conteos de activos pueden estar en cero hasta la fase de inventario."
      />
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Activos" value={counts.assets} hint="Sin contar dados de baja" icon={Boxes} />
        <StatCard label="Operativos" value={counts.operativo} icon={CheckCircle2} />
        <StatCard label="En mantenimiento" value={counts.mantenimiento} icon={Wrench} />
        <StatCard label="Fuera de servicio" value={counts.fuera} icon={FileWarning} />
        <StatCard label="Mantenimientos pendientes" value={counts.pendientes} icon={Wrench} />
        <StatCard label="Licencias por vencer (30 días)" value={counts.licencias} icon={FileWarning} />
        <StatCard label="Categorías de prueba" value={counts.categorias} icon={FolderTree} />
        <StatCard label="Áreas de prueba" value={counts.ubicaciones} icon={MapPinned} />
      </section>
      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <article
          className="rounded-2xl border p-4"
          style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
        >
          <h2 className="font-medium">Categorías</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((category) => (
              <li key={String(category.id)}>
                {category.name}
                {category.is_prototype ? " · dato de prueba" : ""}
              </li>
            ))}
          </ul>
        </article>
        <article
          className="rounded-2xl border p-4"
          style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
        >
          <h2 className="font-medium">Ubicaciones</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {locations.map((location) => (
              <li key={`${location.park_name}-${location.area_name}`}>
                {location.park_name} / {location.building_name} / {location.department_name} /{" "}
                {location.area_name}
              </li>
            ))}
          </ul>
        </article>
      </section>
    </>
  );
}
