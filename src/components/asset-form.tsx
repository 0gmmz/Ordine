"use client";

import { Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { AreaOption, AssetDetail, WritableStatus } from "@/lib/inventory";

type CategoryOption = { id: number; name: string };

type AssetFormProps = {
  categories: CategoryOption[];
  areas: AreaOption[];
  asset?: AssetDetail;
};

const fieldClass = "w-full min-w-0 max-w-full rounded-xl border px-3 py-2";
const fieldStyle = { borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" };

export function AssetForm({ categories, areas, asset }: AssetFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      brand: String(form.get("brand") ?? ""),
      model: String(form.get("model") ?? ""),
      serialNumber: String(form.get("serialNumber") ?? ""),
      ipAddress: String(form.get("ipAddress") ?? ""),
      macAddress: String(form.get("macAddress") ?? ""),
      status: String(form.get("status") ?? "") as WritableStatus,
      categoryId: Number(form.get("categoryId")),
      areaId: Number(form.get("areaId")),
      observations: String(form.get("observations") ?? ""),
    };

    try {
      const response = await fetch(asset ? `/api/inventario/${asset.id}` : "/api/inventario", {
        method: asset ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string; asset?: { id: number } };
      if (!response.ok || !data.asset) {
        setError(data.error ?? "No se pudo guardar el activo.");
        return;
      }
      router.push(`/inventario/${data.asset.id}`);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm md:col-span-2">
        <span>Nombre</span>
        <input name="name" required maxLength={120} defaultValue={asset?.name ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Marca</span>
        <input name="brand" maxLength={80} defaultValue={asset?.brand ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Modelo</span>
        <input name="model" maxLength={80} defaultValue={asset?.model ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Serie</span>
        <input name="serialNumber" maxLength={80} defaultValue={asset?.serialNumber ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>IP</span>
        <input name="ipAddress" maxLength={45} defaultValue={asset?.ipAddress ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>MAC</span>
        <input name="macAddress" maxLength={32} defaultValue={asset?.macAddress ?? ""} className={fieldClass} style={fieldStyle} placeholder="00:11:22:33:44:55" />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Estado</span>
        <select name="status" defaultValue={asset?.status === "dado_de_baja" ? "operativo" : (asset?.status ?? "operativo")} className={fieldClass} style={fieldStyle}>
          <option value="operativo">Operativo</option>
          <option value="en_mantenimiento">En mantenimiento</option>
          <option value="fuera_de_servicio">Fuera de servicio</option>
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Categoría</span>
        <select name="categoryId" required defaultValue={asset?.categoryId ?? ""} className={fieldClass} style={fieldStyle}>
          <option value="">Seleccione</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm md:col-span-2">
        <span>Ubicación</span>
        <select name="areaId" required defaultValue={asset?.areaId ?? ""} className={fieldClass} style={fieldStyle}>
          <option value="">Seleccione</option>
          {areas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.label}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm md:col-span-2">
        <span>Observaciones</span>
        <textarea name="observations" rows={4} maxLength={2000} defaultValue={asset?.observations ?? ""} className={fieldClass} style={fieldStyle} />
      </label>
      {asset ? (
        <p className="text-sm md:col-span-2" style={{ color: "var(--ink-muted)" }}>
          ID único: {asset.assetCode}. Este identificador no se edita.
        </p>
      ) : (
        <p className="text-sm md:col-span-2" style={{ color: "var(--ink-muted)" }}>
          El ID único se genera al guardar.
        </p>
      )}
      {error ? (
        <p role="alert" className="text-sm md:col-span-2" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      ) : null}
      <div className="md:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="nav-item inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-medium disabled:opacity-60"
          style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
        >
          <Save size={16} strokeWidth={1.8} aria-hidden />
          {pending ? "Guardando…" : asset ? "Guardar cambios" : "Registrar activo"}
        </button>
      </div>
    </form>
  );
}
