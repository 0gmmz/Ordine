"use client";

import { LogIn } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "No se pudo iniciar sesión.");
        return;
      }
      const next = searchParams.get("siguiente");
      const destination = next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
      router.replace(destination);
      router.refresh();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" autoComplete="on">
      <label className="flex flex-col gap-1 text-sm">
        <span>Usuario</span>
        <input
          name="username"
          autoComplete="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="rounded-xl border px-3 py-2"
          style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          required
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        <span>Contraseña</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="rounded-xl border px-3 py-2"
          style={{ borderColor: "var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          required
        />
      </label>
      {error ? (
        <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="nav-item inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-medium disabled:opacity-60"
        style={{ background: "var(--accent)", color: "var(--accent-ink)" }}
      >
        <LogIn size={16} strokeWidth={1.8} aria-hidden />
        {pending ? "Entrando…" : "Iniciar sesión"}
      </button>
    </form>
  );
}
