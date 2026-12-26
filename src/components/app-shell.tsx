"use client";

import {
  ArrowLeftRight,
  BadgeCheck,
  Boxes,
  FileBarChart,
  LayoutDashboard,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Permission, RoleCode } from "@/lib/permissions";
import { ROLE_LABELS } from "@/lib/permissions";

export type NavItem = {
  href: string;
  label: string;
  permission: Permission;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", permission: "dashboard.ver", icon: LayoutDashboard },
  { href: "/inventario", label: "Inventario", permission: "inventario.ver", icon: Boxes },
  { href: "/mantenimiento", label: "Mantenimiento", permission: "mantenimiento.ver", icon: Wrench },
  { href: "/asignaciones", label: "Asignaciones", permission: "asignaciones.ver", icon: ArrowLeftRight },
  { href: "/reportes", label: "Reportes", permission: "reportes.ver", icon: FileBarChart },
  { href: "/licencias", label: "Licencias", permission: "licencias.ver", icon: BadgeCheck },
  { href: "/auditoria", label: "Auditoría", permission: "auditoria.ver", icon: ScrollText },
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
  const [collapsed, setCollapsed] = useState(false);
  const items = NAV_ITEMS.filter((item) => permissions.includes(item.permission));
  const primary = items.slice(0, 4);
  const extra = items.slice(4);

  useEffect(() => {
    setCollapsed(localStorage.getItem("ordine-sidebar") === "collapsed");
  }, []);

  function toggleSidebar() {
    setCollapsed((current) => {
      const next = !current;
      localStorage.setItem("ordine-sidebar", next ? "collapsed" : "expanded");
      return next;
    });
  }

  return (
    <div
      className="sidebar-panel min-h-screen lg:grid"
      style={{ gridTemplateColumns: collapsed ? "4.75rem 1fr" : "16.5rem 1fr" }}
    >
      <aside
        className="sidebar-panel sticky top-0 hidden h-screen border-r lg:flex lg:flex-col"
        style={{ borderColor: "var(--sidebar-line)", background: "var(--sidebar)", color: "var(--sidebar-ink)" }}
      >
        <Brand collapsed={collapsed} />
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-4" aria-label="Principal">
          {items.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              active={isActive(pathname, item.href)}
              collapsed={collapsed}
            />
          ))}
        </nav>
        <div className="border-t px-2 py-3" style={{ borderColor: "var(--sidebar-line)" }}>
          <button
            type="button"
            onClick={toggleSidebar}
            className="sidebar-link flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm"
            style={{ color: "var(--sidebar-muted)" }}
            aria-pressed={collapsed}
            aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          >
            {collapsed ? <PanelLeftOpen size={18} strokeWidth={1.8} /> : <PanelLeftClose size={18} strokeWidth={1.8} />}
            {collapsed ? null : <span>Contraer menú</span>}
          </button>
          {collapsed ? null : (
            <p className="px-3 pt-2 text-xs" style={{ color: "var(--sidebar-muted)" }}>
              Fase 1 · prototipo
            </p>
          )}
        </div>
      </aside>

      <div className="flex min-h-screen flex-col pb-20 lg:pb-0">
        <header
          className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b px-4 py-3"
          style={{ borderColor: "var(--line)", background: "color-mix(in srgb, var(--bg) 92%, transparent)" }}
        >
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              className="nav-item inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm"
              style={{ borderColor: "var(--line)", background: "var(--bg-elevated)" }}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="menu-movil"
            >
              {menuOpen ? <X size={16} strokeWidth={1.8} /> : <Menu size={16} strokeWidth={1.8} />}
              Menú
            </button>
            <span className="brand-mark text-lg font-semibold tracking-tight">Ordine</span>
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
            style={{ borderColor: "var(--sidebar-line)", background: "var(--sidebar)", color: "var(--sidebar-ink)" }}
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
        {primary.map((item) => {
          const Icon = item.icon;
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="nav-item flex flex-col items-center gap-1 px-1 py-2 text-center text-[11px] leading-tight"
              style={{
                color: active ? "var(--accent)" : "var(--ink-muted)",
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon size={18} strokeWidth={1.8} aria-hidden />
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          className="nav-item flex flex-col items-center gap-1 px-1 py-2 text-center text-[11px] leading-tight"
          style={{ color: extra.some((item) => isActive(pathname, item.href)) ? "var(--accent)" : "var(--ink-muted)" }}
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={18} strokeWidth={1.8} aria-hidden />
          Más
        </button>
      </nav>
    </div>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="border-b px-4 py-5" style={{ borderColor: "var(--sidebar-line)" }}>
      {collapsed ? (
        <p className="brand-mark text-center text-xl font-semibold">O</p>
      ) : (
        <>
          <p className="text-xs uppercase tracking-[0.18em]" style={{ color: "var(--accent)" }}>
            Parque y teatro
          </p>
          <p className="brand-mark mt-1 text-2xl font-semibold tracking-tight">Ordine</p>
          <p className="mt-1 text-sm" style={{ color: "var(--sidebar-muted)" }}>
            Activos de TI
          </p>
        </>
      )}
    </div>
  );
}

function NavLink({
  item,
  active,
  collapsed = false,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  collapsed?: boolean;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className="sidebar-link flex items-center gap-3 rounded-xl px-3 py-2 text-sm"
      style={{
        background: active ? "var(--sidebar-active)" : "transparent",
        color: active ? "var(--sidebar-ink)" : "var(--sidebar-muted)",
        fontWeight: active ? 600 : 400,
        boxShadow: active ? "inset 3px 0 0 var(--accent)" : "none",
      }}
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden />
      {collapsed ? <span className="sr-only">{item.label}</span> : <span>{item.label}</span>}
    </Link>
  );
}
