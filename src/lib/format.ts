const dateTime = new Intl.DateTimeFormat("es-MX", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Mexico_City",
});

const OUTCOME_LABELS: Record<string, string> = {
  exito: "éxito",
  fallo: "fallo",
  denegado: "denegado",
};

export function formatDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    return String(value);
  }
  return dateTime.format(date);
}

export function formatOutcome(value: string): string {
  return OUTCOME_LABELS[value] ?? value;
}
