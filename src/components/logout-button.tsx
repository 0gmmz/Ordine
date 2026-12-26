"use client";

import { LogOut } from "lucide-react";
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
      className="nav-item inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm disabled:opacity-60"
      style={{ borderColor: "var(--line)", background: "var(--bg-elevated)", color: "var(--ink)" }}
    >
      <LogOut size={16} strokeWidth={1.8} aria-hidden />
      <span className="hidden sm:inline">{pending ? "Saliendo…" : "Cerrar sesión"}</span>
      <span className="sm:hidden">{pending ? "…" : "Salir"}</span>
    </button>
  );
}
