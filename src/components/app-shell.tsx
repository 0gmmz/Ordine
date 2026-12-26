"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Permission, RoleCode } from "@/lib/permissions";
import { ROLE_LABELS } from "@/lib/permissions";

export type NavItem = {
  href: string;
  label: string;
  permission: Permission;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", permission: "dashboard.ver" },
  { href: "/inventario", label: "Inventario", permission: "inventario.ver" },
  { href: "/mantenimiento", label: "Mantenimiento", permission: "mantenimiento.ver" },
  { href: "/asignaciones", label: "Asignaciones", permission: "asignaciones.ver" },
  { href: "/reportes", label: "Reportes", permission: "reportes.ver" },
  { href: "/licencias", label: "Licencias", permission: "licencias.ver" },
  { href: "/auditoria", label: "Auditoría", permission: "auditoria.ver" },
];

type AppShellProps = {
  displayName: string;
  role: RoleCode;
  permissions: readonly Permission[];
  children: React.ReactNode;
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ displayName, role, permissions, children }: AppShellProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const items = NAV_ITEMS.filter((item) => permissions.includes(item.permission));
  const primary = items.slice(0, 4);
  const extra = items.slice(4);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside
        className="hidden border-r lg:flex lg:flex-col"
        style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
      >
        <Brand />
        <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Principal">
          {items.map((item) => (
            <NavLink key={item.href} item={item} active={isActive(pathname, item.href)} />
          ))}
        </nav>
        <p className="px-4 pb-4 text-xs" style={{ color: "var(--ink-muted)" }}>
          Fase 1 · prototipo
        </p>
      </aside>

      <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
        <header
          className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}
        >
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              className="rounded-full border px-3 py-1.5 text-sm"
              style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
            >
              Menú
            </button>
            <span className="font-semibold tracking-tight">Ordine</span>
          </div>
          <div className="hidden lg:block">
            <p className="text-sm" style={{ color: "var(--ink-muted)" }}>
              Gestión de activos tecnológicos
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">{displayName}</p>
              <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
                {ROLE_LABELS[role]}
              </p>
            </div>
            <ThemeToggle />
            <LogoutButton />
          </div>
        </header>

        {menuOpen ? (
          <nav
            id="menu-movil"
            className="border-b px-3 py-3 lg:hidden"
            style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
            aria-label="Menú móvil"
          >
            <div className="flex flex-col gap-1">
              {items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={isActive(pathname, item.href)}
                  onClick={() => setMenuOpen(false)}
                />
              ))}
            </div>
          </nav>
        ) : null}

        <div
          className="mx-4 mt-4 rounded-2xl border px-4 py-3 text-sm"
          style={{ borderColor: "var(--line)", background: "var(--bg-muted)", color: "var(--ink)" }}
        >
          Prototipo: las cuentas, categorías y ubicaciones visibles son datos de prueba, no de
          producción.
        </div>

        <main className="flex-1 px-4 py-5 md:px-6">{children}</main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t lg:hidden"
        style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
        aria-label="Navegación inferior"
      >
        {primary.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-1 py-3 text-center text-[11px] leading-tight"
            style={{
              color: isActive(pathname, item.href) ? "var(--accent)" : "var(--ink-muted)",
              fontWeight: isActive(pathname, item.href) ? 600 : 400,
            }}
          >
            {item.label}
          </Link>
        ))}
        <button
          type="button"
          className="px-1 py-3 text-center text-[11px] leading-tight"
          style={{ color: extra.some((item) => isActive(pathname, item.href)) ? "var(--accent)" : "var(--ink-muted)" }}
          onClick={() => setMenuOpen(true)}
        >
          Más
        </button>
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <div className="border-b px-5 py-5" style={{ borderColor: "var(--line)" }}>
      <p className="text-xs uppercase tracking-[0.2em]" style={{ color: "var(--gold)" }}>
        Parque y teatro
      </p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">Ordine</p>
      <p className="mt-1 text-sm" style={{ color: "var(--ink-muted)" }}>
        Activos de TI
      </p>
    </div>
  );
}

function NavLink({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onClick}
      className="rounded-xl px-3 py-2 text-sm"
      style={{
        background: active ? "var(--bg-muted)" : "transparent",
        color: active ? "var(--accent)" : "var(--ink)",
        fontWeight: active ? 600 : 400,
      }}
    >
      {item.label}
    </Link>
  );
}
