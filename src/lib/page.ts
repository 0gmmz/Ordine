/** Normaliza un número de página. Decimales se truncan; valores inválidos pasan a 1. */
export function parsePage(value: unknown): number {
  const raw = typeof value === "number" ? value : typeof value === "string" ? Number(value.trim()) : Number.NaN;
  if (!Number.isFinite(raw)) return 1;
  const page = Math.trunc(raw);
  return page >= 1 ? page : 1;
}
