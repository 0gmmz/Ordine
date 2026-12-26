"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function LogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="rounded-full border px-3 py-1.5 text-sm"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
    >
      <span className="sm:hidden">{pending ? "…" : "Salir"}</span>
      <span className="hidden sm:inline">{pending ? "Saliendo…" : "Cerrar sesión"}</span>
    </button>
  );
}
