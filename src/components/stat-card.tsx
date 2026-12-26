type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
};

export function StatCard({ label, value, hint }: StatCardProps) {
  return (
    <article
      className="rounded-2xl border p-4"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)", boxShadow: "var(--shadow)" }}
    >
      <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? (
        <p className="mt-2 text-xs" style={{ color: "var(--ink-muted)" }}>
          {hint}
        </p>
      ) : null}
    </article>
  );
}
