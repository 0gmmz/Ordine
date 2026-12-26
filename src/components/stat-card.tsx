import type { LucideIcon } from "lucide-react";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
};

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <article
      className="surface-card rounded-2xl border p-4"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)", boxShadow: "var(--shadow)" }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
          {label}
        </p>
        {Icon ? (
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
          >
            <Icon size={16} strokeWidth={1.8} aria-hidden />
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? (
        <p className="mt-2 text-xs" style={{ color: "var(--ink-muted)" }}>
          {hint}
        </p>
      ) : null}
    </article>
  );
}
