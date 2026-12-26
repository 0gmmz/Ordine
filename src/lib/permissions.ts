/**
 * Permisos de la aplicación. La comprobación real ocurre en el servidor;
 * la navegación solo oculta lo que el rol no puede usar.
 */

export const ROLE_CODES = ["administrador", "tecnico_ti", "consulta", "auditoria"] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export const PERMISSIONS = [
  "dashboard.ver",
  "inventario.ver",
  "inventario.escribir",
  "mantenimiento.ver",
  "mantenimiento.escribir",
  "asignaciones.ver",
  "asignaciones.escribir",
  "reportes.ver",
  "licencias.ver",
  "licencias.escribir",
  "auditoria.ver",
  "usuarios.administrar",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<RoleCode, readonly Permission[]> = {
  administrador: PERMISSIONS,
  tecnico_ti: [
    "dashboard.ver",
    "inventario.ver",
    "inventario.escribir",
    "mantenimiento.ver",
    "mantenimiento.escribir",
    "asignaciones.ver",
    "asignaciones.escribir",
    "reportes.ver",
    "licencias.ver",
    "licencias.escribir",
  ],
  consulta: [
    "dashboard.ver",
    "inventario.ver",
    "mantenimiento.ver",
    "asignaciones.ver",
    "reportes.ver",
    "licencias.ver",
  ],
  auditoria: [
    "dashboard.ver",
    "inventario.ver",
    "mantenimiento.ver",
    "asignaciones.ver",
    "reportes.ver",
    "licencias.ver",
    "auditoria.ver",
  ],
};

export function isRoleCode(value: string): value is RoleCode {
  return (ROLE_CODES as readonly string[]).includes(value);
}

export function permissionsFor(role: RoleCode): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function hasPermission(role: RoleCode, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export const ROLE_LABELS: Record<RoleCode, string> = {
  administrador: "Administrador",
  tecnico_ti: "Técnico TI",
  consulta: "Consulta",
  auditoria: "Auditoría",
};
