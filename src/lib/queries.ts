import "server-only";

import { sql, sqlOne } from "@/lib/db";
import { parsePage } from "@/lib/page";

export type CountRow = { total: string | number };

function toCount(row: CountRow | null): number {
  if (!row) return 0;
  return typeof row.total === "number" ? row.total : Number(row.total);
}

export async function dashboardCounts() {
  const [
    assets,
    operativo,
    mantenimiento,
    fuera,
    pendientes,
    licencias,
    categorias,
    ubicaciones,
  ] = await Promise.all([
    sqlOne<CountRow>(`select count(*)::int as total from assets where status <> 'dado_de_baja'`),
    sqlOne<CountRow>(`select count(*)::int as total from assets where status = 'operativo'`),
    sqlOne<CountRow>(`select count(*)::int as total from assets where status = 'en_mantenimiento'`),
    sqlOne<CountRow>(`select count(*)::int as total from assets where status = 'fuera_de_servicio'`),
    sqlOne<CountRow>(
      `select count(*)::int as total from maintenance_orders where status in ('programado', 'en_curso')`,
    ),
    sqlOne<CountRow>(
      `select count(*)::int as total from licenses where expires_on is not null and expires_on <= (current_date + 30)`,
    ),
    sqlOne<CountRow>(`select count(*)::int as total from categories`),
    sqlOne<CountRow>(`select count(*)::int as total from areas`),
  ]);

  return {
    assets: toCount(assets),
    operativo: toCount(operativo),
    mantenimiento: toCount(mantenimiento),
    fuera: toCount(fuera),
    pendientes: toCount(pendientes),
    licencias: toCount(licencias),
    categorias: toCount(categorias),
    ubicaciones: toCount(ubicaciones),
  };
}

export async function listCategories() {
  return sql<{
    id: string | number;
    code: string;
    name: string;
    description: string | null;
    is_prototype: boolean;
  }>(
    `select id, code, name, description, is_prototype
     from categories
     order by name`,
  );
}

export async function listAssets() {
  return sql<{
    id: string | number;
    asset_code: string;
    name: string;
    status: string;
    category_name: string;
    area_name: string | null;
    is_prototype: boolean;
  }>(
    `select
       a.id, a.asset_code, a.name, a.status, a.is_prototype,
       c.name as category_name,
       ar.name as area_name
     from assets a
     join categories c on c.id = a.category_id
     left join areas ar on ar.id = a.area_id
     order by a.asset_code`,
  );
}

export async function listLocations() {
  return sql<{
    park_name: string;
    building_name: string;
    department_name: string;
    area_name: string;
    is_prototype: boolean;
  }>(
    `select
       p.name as park_name,
       b.name as building_name,
       d.name as department_name,
       ar.name as area_name,
       ar.is_prototype
     from areas ar
     join departments d on d.id = ar.department_id
     join buildings b on b.id = d.building_id
     join parks p on p.id = b.park_id
     order by p.name, b.name, d.name, ar.name`,
  );
}

export async function listMaintenance() {
  return sql<{
    id: string | number;
    maintenance_type: string;
    status: string;
    asset_code: string;
    asset_name: string;
    technician_name: string | null;
    scheduled_at: string | null;
  }>(
    `select
       m.id, m.maintenance_type, m.status, m.scheduled_at,
       a.asset_code, a.name as asset_name,
       u.display_name as technician_name
     from maintenance_orders m
     join assets a on a.id = m.asset_id
     left join users u on u.id = m.technician_id
     order by m.created_at desc`,
  );
}

export async function listAssignments() {
  return sql<{
    id: string | number;
    status: string;
    asset_code: string;
    asset_name: string;
    assignee_user: string | null;
    assignee_department: string | null;
    assigned_at: string;
  }>(
    `select
       s.id, s.status, s.assigned_at,
       a.asset_code, a.name as asset_name,
       u.display_name as assignee_user,
       d.name as assignee_department
     from assignments s
     join assets a on a.id = s.asset_id
     left join users u on u.id = s.assignee_user_id
     left join departments d on d.id = s.assignee_department_id
     order by s.assigned_at desc`,
  );
}

export async function listLicenses() {
  return sql<{
    id: string | number;
    name: string;
    license_kind: string;
    vendor: string | null;
    quantity_total: number;
    quantity_available: number;
    expires_on: string | null;
    is_prototype: boolean;
  }>(
    `select id, name, license_kind, vendor, quantity_total, quantity_available, expires_on, is_prototype
     from licenses
     order by expires_on nulls last, name`,
  );
}

export const AUDIT_PAGE_SIZE = 20;

export type AuditListRow = {
  id: string | number;
  action: string;
  outcome: string;
  entity_type: string | null;
  entity_id: string | null;
  actor_name: string | null;
  created_at: string | Date;
  details: unknown;
};

export async function listAudit(pageValue: unknown = 1): Promise<{
  rows: AuditListRow[];
  total: number;
  page: number;
  pageCount: number;
}> {
  const countRow = await sqlOne<CountRow>(`select count(*)::int as total from audit_log`);
  const total = toCount(countRow);
  const pageCount = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
  const page = Math.min(parsePage(pageValue), pageCount);
  const offset = (page - 1) * AUDIT_PAGE_SIZE;
  const rows = await sql<AuditListRow>(
    `select
       l.id, l.action, l.outcome, l.entity_type, l.entity_id, l.created_at, l.details,
       u.display_name as actor_name
     from audit_log l
     left join users u on u.id = l.actor_user_id
     order by l.created_at desc, l.id desc
     limit $1 offset $2`,
    [AUDIT_PAGE_SIZE, offset],
  );
  return { rows, total, page, pageCount };
}

export async function reportSummary() {
  const [assets, assignments, maintenance, licenses] = await Promise.all([
    sqlOne<CountRow>(`select count(*)::int as total from assets`),
    sqlOne<CountRow>(`select count(*)::int as total from assignments where status = 'activa'`),
    sqlOne<CountRow>(`select count(*)::int as total from maintenance_orders`),
    sqlOne<CountRow>(`select count(*)::int as total from licenses`),
  ]);
  return {
    assets: toCount(assets),
    assignments: toCount(assignments),
    maintenance: toCount(maintenance),
    licenses: toCount(licenses),
  };
}
