import { Plus } from "lucide-react";
import Link from "next/link";
import { AssetForm } from "@/components/asset-form";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { listAreaOptions } from "@/lib/inventory";
import { listCategories } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function NuevoActivoPage() {
  const meta = await readRequestMeta();
  await requirePermission("inventario.escribir", meta);
  const [categories, areas] = await Promise.all([listCategories(), listAreaOptions()]);

  return (
    <>
      <PageHeading
        title="Nuevo activo"
        icon={Plus}
        description="El sistema genera el ID único al guardar. Los datos quedan en la base del prototipo."
      />
      <p className="mb-4 text-sm">
        <Link href="/inventario" style={{ color: "var(--accent)" }}>
          Volver al inventario
        </Link>
      </p>
      <section className="rounded-2xl border p-4 md:p-6" style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}>
        <AssetForm
          categories={categories.map((category) => ({ id: Number(category.id), name: category.name }))}
          areas={areas}
        />
      </section>
    </>
  );
}
