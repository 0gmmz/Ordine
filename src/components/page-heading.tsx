type PageHeadingProps = {
  title: string;
  description: string;
};

export function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <header className="mb-5">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
      <p className="mt-2 max-w-3xl text-sm md:text-base" style={{ color: "var(--ink-muted)" }}>
        {description}
      </p>
    </header>
  );
}
