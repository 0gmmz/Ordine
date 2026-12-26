import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { ThemeToggle } from "@/components/theme-toggle";
import { readSessionUser } from "@/lib/auth";

export default async function LoginPage() {
  const user = await readSessionUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <section
        className="w-full max-w-md rounded-3xl border p-6 md:p-8"
        style={{ borderColor: "var(--line)", background: "var(--bg-elevated)", boxShadow: "var(--shadow)" }}
      >
        <div className="flex items-center gap-3">
          <span
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ background: "var(--sidebar)", color: "var(--sidebar-ink)" }}
          >
            <ShieldCheck size={22} strokeWidth={1.8} aria-hidden />
          </span>
          <div>
            <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
              Parque y teatro
            </p>
            <h1 className="brand-mark text-3xl font-semibold tracking-tight">Ordine</h1>
          </div>
        </div>
        <p className="mt-4 text-sm" style={{ color: "var(--ink-muted)" }}>
          Inicio de sesión de la aplicación. Use una cuenta de prueba del prototipo.
        </p>
        <div className="mt-4 rounded-2xl px-3 py-2 text-sm" style={{ background: "var(--bg-muted)" }}>
          Hay cuentas de prueba del prototipo. El acceso lo comparte el coordinador por separado. No son cuentas de producción.
        </div>
        <div className="mt-6">
          <Suspense fallback={<p className="text-sm">Cargando formulario…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
