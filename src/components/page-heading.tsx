import type { LucideIcon } from "lucide-react";

type PageHeadingProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
};

export function PageHeading({ title, description, icon: Icon }: PageHeadingProps) {
  return (
    <header className="mb-5 flex items-start gap-3">
      {Icon ? (
        <span
          className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
        >
          <Icon size={20} strokeWidth={1.8} aria-hidden />
        </span>
      ) : null}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm md:text-base" style={{ color: "var(--ink-muted)" }}>
          {description}
        </p>
      </div>
    </header>
  );
}
