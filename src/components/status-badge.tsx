import { formatStatus, type AssetStatus } from "@/lib/inventory";

const TONE: Record<AssetStatus, { background: string; color: string }> = {
  operativo: { background: "color-mix(in srgb, var(--ok) 16%, var(--bg-elevated))", color: "var(--ok)" },
  en_mantenimiento: { background: "var(--accent-soft)", color: "var(--accent)" },
  fuera_de_servicio: { background: "color-mix(in srgb, var(--danger) 14%, var(--bg-elevated))", color: "var(--danger)" },
  dado_de_baja: { background: "var(--bg-muted)", color: "var(--ink-muted)" },
};

export function StatusBadge({ status }: { status: AssetStatus }) {
  const tone = TONE[status];
  return (
    <span
      className="inline-flex rounded-full px-2.5 py-1 text-xs font-medium"
      style={{ background: tone.background, color: tone.color }}
    >
      {formatStatus(status)}
    </span>
  );
}
