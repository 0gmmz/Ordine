import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">Página no encontrada</h1>
      <p style={{ color: "var(--ink-muted)" }}>La ruta solicitada no existe en Ordine.</p>
      <Link
        href="/"
        className="rounded-xl px-4 py-2"
        style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
      >
        Volver al inicio
      </Link>
    </div>
  );
}
