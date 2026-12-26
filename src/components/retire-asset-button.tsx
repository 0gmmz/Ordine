"use client";

import { Archive } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function RetireAssetButton({ assetId }: { assetId: number }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function retire() {
    const confirmed = window.confirm("¿Dar de baja este activo? La ficha se conserva y deja de aparecer en el inventario activo.");
    if (!confirmed) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/inventario/${assetId}/baja`, { method: "POST" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "No se pudo dar de baja el activo.");
        return;
      }
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={retire}
        disabled={pending}
        className="nav-item inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm disabled:opacity-60"
        style={{ borderColor: "var(--line)", color: "var(--danger)" }}
      >
        <Archive size={16} strokeWidth={1.8} aria-hidden />
        {pending ? "Dando de baja…" : "Dar de baja"}
      </button>
      {error ? (
        <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
