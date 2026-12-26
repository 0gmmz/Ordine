import { Pencil } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AssetForm } from "@/components/asset-form";
import { PageHeading } from "@/components/page-heading";
import { requirePermission } from "@/lib/auth";
import { getAsset, listAreaOptions } from "@/lib/inventory";
import { listCategories } from "@/lib/queries";
import { readRequestMeta } from "@/lib/request-meta";

export default async function EditarActivoPage({ params }: { params: Promise<{ id: string }> }) {
  const meta = await readRequestMeta();
  await requirePermission("inventario.escribir", meta);
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const asset = await getAsset(id);
  if (!asset) notFound();
  if (asset.status === "dado_de_baja") redirect(`/inventario/${asset.id}`);

  const [categories, areas] = await Promise.all([listCategories(), listAreaOptions()]);

  return (
    <>
      <PageHeading
        title="Editar activo"
        icon={Pencil}
        description={`Ficha ${asset.assetCode}. El ID único no cambia.`}
      />
      <p className="mb-4 text-sm">
        <Link href={`/inventario/${asset.id}`} style={{ color: "var(--accent)" }}>
          Volver a la ficha
        </Link>
      </p>
      <section className="rounded-2xl border p-4 md:p-6" style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}>
        <AssetForm
          asset={asset}
          categories={categories.map((category) => ({ id: Number(category.id), name: category.name }))}
          areas={areas}
        />
      </section>
    </>
  );
}
