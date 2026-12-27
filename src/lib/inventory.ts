import "server-only";

import { sql, sqlOne, withTransaction, type SqlQuery } from "@/lib/db";
import { parsePage } from "@/lib/page";

export const ASSET_STATUSES = [
  "operativo",
  "en_mantenimiento",
  "fuera_de_servicio",
  "dado_de_baja",
] as const;

export type AssetStatus = (typeof ASSET_STATUSES)[number];

export const WRITABLE_STATUSES = ["operativo", "en_mantenimiento", "fuera_de_servicio"] as const;

export type WritableStatus = (typeof WRITABLE_STATUSES)[number];

export const STATUS_LABELS: Record<AssetStatus, string> = {
  operativo: "Operativo",
  en_mantenimiento: "En mantenimiento",
  fuera_de_servicio: "Fuera de servicio",
  dado_de_baja: "Dado de baja",
};

export const PAGE_SIZE = 4;

export type AssetInput = {
  name: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  ipAddress: string | null;
  macAddress: string | null;
  status: WritableStatus;
  categoryId: number;
  areaId: number;
  observations: string | null;
};

export type AssetListFilters = {
  q: string;
  status: string;
  categoryId: string;
  areaId: string;
  page: number;
};

export type AssetListItem = {
  id: number;
  assetCode: string;
  name: string;
  status: AssetStatus;
  categoryName: string;
  areaName: string | null;
  isPrototype: boolean;
};

export type AssetDetail = AssetListItem & {
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  ipAddress: string | null;
  macAddress: string | null;
  observations: string | null;
  categoryId: number;
  areaId: number | null;
  locationLabel: string;
  createdAt: string;
  updatedAt: string;
  retiredAt: string | null;
  createdByName: string | null;
  updatedByName: string | null;
};

export type AssetHistoryItem = {
  id: number;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
  changedByName: string | null;
};

export type AreaOption = {
  id: number;
  label: string;
};

type AssetRow = {
  id: string | number;
  asset_code: string;
  name: string;
  brand: string | null;
  model: string | null;
  serial_number: string | null;
  ip_address: string | null;
  mac_address: string | null;
  status: string;
  category_id: string | number;
  area_id: string | number | null;
  observations: string | null;
  is_prototype: boolean;
  created_at: string | Date;
  updated_at: string | Date;
  retired_at: string | Date | null;
  category_name: string;
  area_name: string | null;
  park_name: string | null;
  building_name: string | null;
  department_name: string | null;
  created_by_name: string | null;
  updated_by_name: string | null;
};

const FIELD_LABELS: Record<string, string> = {
  alta: "Alta",
  name: "Nombre",
  brand: "Marca",
  model: "Modelo",
  serial_number: "Serie",
  ip_address: "IP",
  mac_address: "MAC",
  status: "Estado",
  category_id: "Categoría",
  area_id: "Ubicación",
  observations: "Observaciones",
  retired_at: "Fecha de baja",
};

export function isAssetStatus(value: string): value is AssetStatus {
  return (ASSET_STATUSES as readonly string[]).includes(value);
}

export function isWritableStatus(value: string): value is WritableStatus {
  return (WRITABLE_STATUSES as readonly string[]).includes(value);
}

export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

export function formatStatus(value: string): string {
  return isAssetStatus(value) ? STATUS_LABELS[value] : value;
}

function asNumber(value: string | number): number {
  return typeof value === "number" ? value : Number(value);
}

function asText(value: string | Date | null): string | null {
  if (value == null) return null;
  return value instanceof Date ? value.toISOString() : String(value);
}

function clean(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  return trimmed.slice(0, max);
}

function normalizeMac(value: string | null): string | null {
  if (!value) return null;
  const hex = value.replace(/[^0-9a-fA-F]/g, "").toUpperCase();
  if (hex.length !== 12) return value.trim().toUpperCase();
  return hex.match(/.{2}/g)?.join(":") ?? value;
}

export function parseAssetInput(body: unknown): { ok: true; value: AssetInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Los datos del activo no son válidos." };
  }
  const data = body as Record<string, unknown>;
  const name = clean(data.name, 120);
  if (!name) return { ok: false, error: "El nombre es obligatorio." };

  const status = typeof data.status === "string" ? data.status : "";
  if (!isWritableStatus(status)) {
    return { ok: false, error: "El estado debe ser operativo, en mantenimiento o fuera de servicio." };
  }

  const categoryId = Number(data.categoryId);
  const areaId = Number(data.areaId);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { ok: false, error: "Seleccione una categoría." };
  }
  if (!Number.isInteger(areaId) || areaId <= 0) {
    return { ok: false, error: "Seleccione una ubicación." };
  }

  const ipAddress = clean(data.ipAddress, 45);
  if (ipAddress && !isIpAddress(ipAddress)) {
    return { ok: false, error: "La IP no tiene un formato válido." };
  }

  const macRaw = clean(data.macAddress, 32);
  const macAddress = normalizeMac(macRaw);
  if (macAddress && !/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(macAddress)) {
    return { ok: false, error: "La MAC debe tener 12 caracteres hexadecimales." };
  }

  return {
    ok: true,
    value: {
      name,
      brand: clean(data.brand, 80),
      model: clean(data.model, 80),
      serialNumber: clean(data.serialNumber, 80),
      ipAddress,
      macAddress,
      status,
      categoryId,
      areaId,
      observations: clean(data.observations, 2000),
    },
  };
}

function isIpAddress(value: string): boolean {
  const ipv4 = /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
  const ipv6 = /^[0-9a-fA-F:]+$/;
  return ipv4.test(value) || (value.includes(":") && ipv6.test(value) && value.length <= 45);
}

function locationLabel(row: Pick<AssetRow, "park_name" | "building_name" | "department_name" | "area_name">): string {
  const parts = [row.park_name, row.building_name, row.department_name, row.area_name].filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : "Sin ubicación";
}

function mapDetail(row: AssetRow): AssetDetail {
  return {
    id: asNumber(row.id),
    assetCode: row.asset_code,
    name: row.name,
    status: isAssetStatus(row.status) ? row.status : "operativo",
    categoryName: row.category_name,
    areaName: row.area_name,
    isPrototype: row.is_prototype,
    brand: row.brand,
    model: row.model,
    serialNumber: row.serial_number,
    ipAddress: row.ip_address,
    macAddress: row.mac_address,
    observations: row.observations,
    categoryId: asNumber(row.category_id),
    areaId: row.area_id == null ? null : asNumber(row.area_id),
    locationLabel: locationLabel(row),
    createdAt: asText(row.created_at) ?? "",
    updatedAt: asText(row.updated_at) ?? "",
    retiredAt: asText(row.retired_at),
    createdByName: row.created_by_name,
    updatedByName: row.updated_by_name,
  };
}

const DETAIL_SELECT = `
  select
    a.id, a.asset_code, a.name, a.brand, a.model, a.serial_number, a.ip_address, a.mac_address,
    a.status, a.category_id, a.area_id, a.observations, a.is_prototype,
    a.created_at, a.updated_at, a.retired_at,
    c.name as category_name,
    ar.name as area_name,
    p.name as park_name,
    b.name as building_name,
    d.name as department_name,
    creator.display_name as created_by_name,
    editor.display_name as updated_by_name
  from assets a
  join categories c on c.id = a.category_id
  left join areas ar on ar.id = a.area_id
  left join departments d on d.id = ar.department_id
  left join buildings b on b.id = d.building_id
  left join parks p on p.id = b.park_id
  left join users creator on creator.id = a.created_by
  left join users editor on editor.id = a.updated_by
`;

export async function listAreaOptions(): Promise<AreaOption[]> {
  const rows = await sql<{
    id: string | number;
    park_name: string;
    building_name: string;
    department_name: string;
    area_name: string;
  }>(
    `select ar.id, p.name as park_name, b.name as building_name, d.name as department_name, ar.name as area_name
     from areas ar
     join departments d on d.id = ar.department_id
     join buildings b on b.id = d.building_id
     join parks p on p.id = b.park_id
     order by p.name, b.name, d.name, ar.name`,
  );
  return rows.map((row) => ({
    id: asNumber(row.id),
    label: `${row.park_name} / ${row.building_name} / ${row.department_name} / ${row.area_name}`,
  }));
}

export async function searchAssets(filters: AssetListFilters): Promise<{
  rows: AssetListItem[];
  total: number;
  page: number;
  pageCount: number;
}> {
  const where: string[] = [];
  const params: unknown[] = [];

  const q = filters.q.trim();
  if (q !== "") {
    params.push(`%${q}%`);
    const index = params.length;
    where.push(`(
      a.asset_code ilike $${index}
      or a.name ilike $${index}
      or coalesce(a.brand, '') ilike $${index}
      or coalesce(a.model, '') ilike $${index}
      or coalesce(a.serial_number, '') ilike $${index}
      or coalesce(a.ip_address, '') ilike $${index}
      or coalesce(a.mac_address, '') ilike $${index}
    )`);
  }

  if (filters.status === "todos") {
    // Sin filtro de estado.
  } else if (isAssetStatus(filters.status)) {
    params.push(filters.status);
    where.push(`a.status = $${params.length}`);
  } else {
    where.push(`a.status <> 'dado_de_baja'`);
  }

  const categoryId = Number(filters.categoryId);
  if (Number.isInteger(categoryId) && categoryId > 0) {
    params.push(categoryId);
    where.push(`a.category_id = $${params.length}`);
  }

  const areaId = Number(filters.areaId);
  if (Number.isInteger(areaId) && areaId > 0) {
    params.push(areaId);
    where.push(`a.area_id = $${params.length}`);
  }

  const whereSql = where.length > 0 ? `where ${where.join(" and ")}` : "";
  const countRow = await sqlOne<{ total: string | number }>(
    `select count(*)::int as total from assets a ${whereSql}`,
    params,
  );
  const total = countRow ? Number(countRow.total) : 0;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(parsePage(filters.page), pageCount);
  const offset = (page - 1) * PAGE_SIZE;

  const rows = await sql<{
    id: string | number;
    asset_code: string;
    name: string;
    status: string;
    category_name: string;
    area_name: string | null;
    is_prototype: boolean;
  }>(
    `select a.id, a.asset_code, a.name, a.status, a.is_prototype, c.name as category_name, ar.name as area_name
     from assets a
     join categories c on c.id = a.category_id
     left join areas ar on ar.id = a.area_id
     ${whereSql}
     order by a.asset_code
     limit $${params.length + 1} offset $${params.length + 2}`,
    [...params, PAGE_SIZE, offset],
  );

  return {
    rows: rows.map((row) => ({
      id: asNumber(row.id),
      assetCode: row.asset_code,
      name: row.name,
      status: isAssetStatus(row.status) ? row.status : "operativo",
      categoryName: row.category_name,
      areaName: row.area_name,
      isPrototype: row.is_prototype,
    })),
    total,
    page,
    pageCount,
  };
}

export async function getAsset(id: number): Promise<AssetDetail | null> {
  const row = await sqlOne<AssetRow>(`${DETAIL_SELECT} where a.id = $1`, [id]);
  return row ? mapDetail(row) : null;
}

export async function listAssetHistory(assetId: number): Promise<AssetHistoryItem[]> {
  const rows = await sql<{
    id: string | number;
    field_name: string;
    old_value: string | null;
    new_value: string | null;
    changed_at: string | Date;
    changed_by_name: string | null;
  }>(
    `select h.id, h.field_name, h.old_value, h.new_value, h.changed_at, u.display_name as changed_by_name
     from asset_change_history h
     left join users u on u.id = h.changed_by
     where h.asset_id = $1
     order by h.changed_at desc, h.id desc`,
    [assetId],
  );
  return rows.map((row) => ({
    id: asNumber(row.id),
    fieldName: row.field_name,
    oldValue: row.old_value,
    newValue: row.new_value,
    changedAt: asText(row.changed_at) ?? "",
    changedByName: row.changed_by_name,
  }));
}

async function assertReferences(query: SqlQuery, input: AssetInput): Promise<string | null> {
  const category = await query<{ id: string | number }>(`select id from categories where id = $1`, [input.categoryId]);
  if (category.length === 0) return "La categoría no existe.";
  const area = await query<{ id: string | number }>(`select id from areas where id = $1`, [input.areaId]);
  if (area.length === 0) return "La ubicación no existe.";
  return null;
}

async function assertUnique(query: SqlQuery, input: AssetInput, exceptId?: number): Promise<string | null> {
  if (input.serialNumber) {
    const rows = await query<{ id: string | number }>(
      `select id from assets
       where serial_number is not null and lower(serial_number) = lower($1)
         and ($2::bigint is null or id <> $2)`,
      [input.serialNumber, exceptId ?? null],
    );
    if (rows.length > 0) return "Ya existe un activo con esa serie.";
  }
  if (input.macAddress) {
    const rows = await query<{ id: string | number }>(
      `select id from assets
       where mac_address is not null and lower(mac_address) = lower($1)
         and ($2::bigint is null or id <> $2)`,
      [input.macAddress, exceptId ?? null],
    );
    if (rows.length > 0) return "Ya existe un activo con esa MAC.";
  }
  return null;
}

async function nextAssetCode(query: SqlQuery): Promise<string> {
  const rows = await query<{ code: string }>(
    `select 'ORD-' || lpad(nextval('asset_code_seq')::text, 6, '0') as code`,
  );
  const code = rows[0]?.code;
  if (!code) throw new Error("No se pudo generar el ID del activo.");
  return code;
}

async function writeHistory(
  query: SqlQuery,
  assetId: number,
  userId: number,
  field: string,
  oldValue: string | null,
  newValue: string | null,
) {
  await query(
    `insert into asset_change_history (asset_id, changed_by, field_name, old_value, new_value)
     values ($1, $2, $3, $4, $5)`,
    [assetId, userId, field, oldValue, newValue],
  );
}

export async function createAsset(input: AssetInput, userId: number): Promise<AssetDetail> {
  const id = await withTransaction(async (query) => {
    const referenceError = await assertReferences(query, input);
    if (referenceError) throw new InventoryError(referenceError);
    const uniqueError = await assertUnique(query, input);
    if (uniqueError) throw new InventoryError(uniqueError);

    const assetCode = await nextAssetCode(query);
    const inserted = await query<{ id: string | number }>(
      `insert into assets (
         asset_code, name, brand, model, serial_number, ip_address, mac_address, status,
         category_id, area_id, observations, is_prototype, created_by, updated_by
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,true,$12,$12)
       returning id`,
      [
        assetCode,
        input.name,
        input.brand,
        input.model,
        input.serialNumber,
        input.ipAddress,
        input.macAddress,
        input.status,
        input.categoryId,
        input.areaId,
        input.observations,
        userId,
      ],
    );
    const assetId = asNumber(inserted[0]?.id ?? 0);
    if (!assetId) throw new Error("No se pudo registrar el activo.");
    await writeHistory(query, assetId, userId, "alta", null, assetCode);
    return assetId;
  });

  const created = await getAsset(id);
  if (!created) throw new Error("El activo se registró, pero no se pudo leer.");
  return created;
}

function displayValue(value: string | number | null): string | null {
  if (value == null || value === "") return null;
  return String(value);
}

export async function updateAsset(id: number, input: AssetInput, userId: number): Promise<AssetDetail> {
  await withTransaction(async (query) => {
    const currentRows = await query<AssetRow>(`${DETAIL_SELECT} where a.id = $1`, [id]);
    const current = currentRows[0];
    if (!current) throw new InventoryError("El activo no existe.", 404);
    if (current.status === "dado_de_baja") {
      throw new InventoryError("Un activo dado de baja no se puede editar.");
    }

    const referenceError = await assertReferences(query, input);
    if (referenceError) throw new InventoryError(referenceError);
    const uniqueError = await assertUnique(query, input, id);
    if (uniqueError) throw new InventoryError(uniqueError);

    const changes: Array<[string, string | null, string | null]> = [
      ["name", current.name, input.name],
      ["brand", current.brand, input.brand],
      ["model", current.model, input.model],
      ["serial_number", current.serial_number, input.serialNumber],
      ["ip_address", current.ip_address, input.ipAddress],
      ["mac_address", current.mac_address, input.macAddress],
      ["status", current.status, input.status],
      ["category_id", current.category_name, null],
      ["area_id", locationLabel(current), null],
      ["observations", current.observations, input.observations],
    ];

    const category = await query<{ name: string }>(`select name from categories where id = $1`, [input.categoryId]);
    const area = await query<{
      park_name: string;
      building_name: string;
      department_name: string;
      area_name: string;
    }>(
      `select p.name as park_name, b.name as building_name, d.name as department_name, ar.name as area_name
       from areas ar
       join departments d on d.id = ar.department_id
       join buildings b on b.id = d.building_id
       join parks p on p.id = b.park_id
       where ar.id = $1`,
      [input.areaId],
    );
    changes[7][2] = category[0]?.name ?? String(input.categoryId);
    const nextArea = area[0];
    changes[8][2] = nextArea
      ? `${nextArea.park_name} / ${nextArea.building_name} / ${nextArea.department_name} / ${nextArea.area_name}`
      : String(input.areaId);

    const categoryChanged = asNumber(current.category_id) !== input.categoryId;
    const areaChanged = (current.area_id == null ? null : asNumber(current.area_id)) !== input.areaId;

    await query(
      `update assets set
         name = $2, brand = $3, model = $4, serial_number = $5, ip_address = $6, mac_address = $7,
         status = $8, category_id = $9, area_id = $10, observations = $11,
         updated_by = $12, updated_at = now()
       where id = $1`,
      [
        id,
        input.name,
        input.brand,
        input.model,
        input.serialNumber,
        input.ipAddress,
        input.macAddress,
        input.status,
        input.categoryId,
        input.areaId,
        input.observations,
        userId,
      ],
    );

    for (const [field, oldValue, newValue] of changes) {
      if (field === "category_id" && !categoryChanged) continue;
      if (field === "area_id" && !areaChanged) continue;
      if (field !== "category_id" && field !== "area_id" && displayValue(oldValue) === displayValue(newValue)) {
        continue;
      }
      await writeHistory(query, id, userId, field, displayValue(oldValue), displayValue(newValue));
    }
  });

  const updated = await getAsset(id);
  if (!updated) throw new InventoryError("El activo no existe.", 404);
  return updated;
}

export async function retireAsset(id: number, userId: number): Promise<AssetDetail> {
  await withTransaction(async (query) => {
    const rows = await query<{ status: string }>(`select status from assets where id = $1`, [id]);
    const current = rows[0];
    if (!current) throw new InventoryError("El activo no existe.", 404);
    if (current.status === "dado_de_baja") {
      throw new InventoryError("El activo ya está dado de baja.");
    }
    await query(
      `update assets
       set status = 'dado_de_baja', retired_at = now(), updated_by = $2, updated_at = now()
       where id = $1`,
      [id, userId],
    );
    await writeHistory(query, id, userId, "status", current.status, "dado_de_baja");
    await writeHistory(query, id, userId, "retired_at", null, new Date().toISOString());
  });

  const retired = await getAsset(id);
  if (!retired) throw new InventoryError("El activo no existe.", 404);
  return retired;
}

export class InventoryError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}
