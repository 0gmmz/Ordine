-- Ordine Phase 1: esquema completo para los módulos posteriores.
-- Migración aditiva. No editar después de publicarla; agregar una migración nueva.
-- Identificadores en minúsculas. Claves primarias bigint identity.

-- Roles de la aplicación: Administrador, Técnico TI, Consulta, Auditoría.
create table roles (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  description text not null,
  created_at timestamptz not null default now(),
  constraint roles_code_check check (code in ('administrador', 'tecnico_ti', 'consulta', 'auditoria'))
);

-- Ubicaciones jerárquicas: parque → edificio → departamento → área.
create table parks (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now()
);

create table buildings (
  id bigint generated always as identity primary key,
  park_id bigint not null references parks (id),
  code text not null,
  name text not null,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now(),
  constraint buildings_park_code_unique unique (park_id, code)
);

create table departments (
  id bigint generated always as identity primary key,
  building_id bigint not null references buildings (id),
  code text not null,
  name text not null,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now(),
  constraint departments_building_code_unique unique (building_id, code)
);

create table areas (
  id bigint generated always as identity primary key,
  department_id bigint not null references departments (id),
  code text not null,
  name text not null,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now(),
  constraint areas_department_code_unique unique (department_id, code)
);

create table users (
  id bigint generated always as identity primary key,
  username text not null unique,
  email text not null unique,
  display_name text not null,
  password_hash text not null,
  role_id bigint not null references roles (id),
  department_id bigint references departments (id),
  is_active boolean not null default true,
  is_prototype boolean not null default false,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table sessions (
  id bigint generated always as identity primary key,
  user_id bigint not null references users (id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  ip_address text,
  user_agent text
);

create table categories (
  id bigint generated always as identity primary key,
  code text not null unique,
  name text not null,
  description text,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now()
);

-- Activos tecnológicos. asset_code es el ID único visible en la ficha.
create table assets (
  id bigint generated always as identity primary key,
  asset_code text not null unique,
  name text not null,
  brand text,
  model text,
  serial_number text,
  ip_address text,
  mac_address text,
  status text not null default 'operativo',
  category_id bigint not null references categories (id),
  area_id bigint references areas (id),
  observations text,
  is_prototype boolean not null default false,
  created_by bigint references users (id),
  updated_by bigint references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  retired_at timestamptz,
  constraint assets_status_check check (
    status in ('operativo', 'en_mantenimiento', 'fuera_de_servicio', 'dado_de_baja')
  )
);

-- Historial de cambios de ficha (campo anterior / nuevo).
create table asset_change_history (
  id bigint generated always as identity primary key,
  asset_id bigint not null references assets (id),
  changed_by bigint references users (id),
  field_name text not null,
  old_value text,
  new_value text,
  changed_at timestamptz not null default now()
);

-- Asignación vigente o cerrada a una persona o a un departamento.
create table assignments (
  id bigint generated always as identity primary key,
  asset_id bigint not null references assets (id),
  assignee_user_id bigint references users (id),
  assignee_department_id bigint references departments (id),
  assigned_by bigint not null references users (id),
  assigned_at timestamptz not null default now(),
  returned_at timestamptz,
  status text not null default 'activa',
  notes text,
  constraint assignments_status_check check (status in ('activa', 'devuelta', 'transferida')),
  constraint assignments_target_check check (
    assignee_user_id is not null or assignee_department_id is not null
  )
);

-- Historial de movimientos: asignación, transferencia, devolución, reubicación.
create table asset_movements (
  id bigint generated always as identity primary key,
  asset_id bigint not null references assets (id),
  assignment_id bigint references assignments (id),
  movement_type text not null,
  from_area_id bigint references areas (id),
  to_area_id bigint references areas (id),
  from_user_id bigint references users (id),
  to_user_id bigint references users (id),
  from_department_id bigint references departments (id),
  to_department_id bigint references departments (id),
  performed_by bigint not null references users (id),
  performed_at timestamptz not null default now(),
  notes text,
  constraint asset_movements_type_check check (
    movement_type in ('asignacion', 'transferencia', 'devolucion', 'reubicacion')
  )
);

create table maintenance_orders (
  id bigint generated always as identity primary key,
  asset_id bigint not null references assets (id),
  maintenance_type text not null,
  status text not null default 'programado',
  technician_id bigint references users (id),
  diagnosis text,
  solution text,
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  notes text,
  created_by bigint references users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint maintenance_orders_type_check check (maintenance_type in ('preventivo', 'correctivo')),
  constraint maintenance_orders_status_check check (
    status in ('programado', 'en_curso', 'completado', 'cancelado')
  )
);

-- Programación de mantenimientos preventivos.
create table maintenance_schedules (
  id bigint generated always as identity primary key,
  asset_id bigint not null references assets (id),
  title text not null,
  frequency_days integer,
  next_due_at timestamptz not null,
  is_active boolean not null default true,
  created_by bigint references users (id),
  created_at timestamptz not null default now(),
  constraint maintenance_schedules_frequency_check check (
    frequency_days is null or frequency_days > 0
  )
);

-- Metadatos de evidencias. El archivo en sí se guardará en una fase posterior.
create table maintenance_evidence (
  id bigint generated always as identity primary key,
  maintenance_order_id bigint not null references maintenance_orders (id),
  file_name text not null,
  mime_type text not null,
  byte_size bigint,
  storage_key text not null,
  checksum_sha256 text,
  uploaded_by bigint references users (id),
  uploaded_at timestamptz not null default now(),
  notes text,
  constraint maintenance_evidence_size_check check (byte_size is null or byte_size >= 0)
);

create table licenses (
  id bigint generated always as identity primary key,
  name text not null,
  license_kind text not null,
  vendor text,
  quantity_total integer not null default 1,
  quantity_available integer not null default 1,
  acquired_on date,
  expires_on date,
  notes text,
  is_prototype boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint licenses_kind_check check (license_kind in ('software', 'certificado')),
  constraint licenses_quantity_total_check check (quantity_total >= 0),
  constraint licenses_quantity_available_check check (quantity_available >= 0),
  constraint licenses_quantity_balance_check check (quantity_available <= quantity_total)
);

create table license_assets (
  license_id bigint not null references licenses (id),
  asset_id bigint not null references assets (id),
  assigned_at timestamptz not null default now(),
  primary key (license_id, asset_id)
);

-- Registro de actividades importantes (inicio de sesión, denegaciones, consultas sensibles).
create table audit_log (
  id bigint generated always as identity primary key,
  actor_user_id bigint references users (id),
  action text not null,
  entity_type text,
  entity_id text,
  outcome text not null,
  details jsonb not null default '{}'::jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now(),
  constraint audit_log_outcome_check check (outcome in ('exito', 'fallo', 'denegado'))
);

-- Índices de claves foráneas y de consulta frecuente.
create index buildings_park_id_idx on buildings (park_id);
create index departments_building_id_idx on departments (building_id);
create index areas_department_id_idx on areas (department_id);
create index users_role_id_idx on users (role_id);
create index users_department_id_idx on users (department_id);
create index sessions_user_id_idx on sessions (user_id);
create index sessions_expires_at_idx on sessions (expires_at);
create index assets_category_id_idx on assets (category_id);
create index assets_area_id_idx on assets (area_id);
create index assets_status_idx on assets (status);
create index assets_created_by_idx on assets (created_by);
create index assets_updated_by_idx on assets (updated_by);
create index asset_change_history_asset_id_idx on asset_change_history (asset_id);
create index asset_change_history_changed_by_idx on asset_change_history (changed_by);
create index assignments_asset_id_idx on assignments (asset_id);
create index assignments_assignee_user_id_idx on assignments (assignee_user_id);
create index assignments_assignee_department_id_idx on assignments (assignee_department_id);
create index assignments_assigned_by_idx on assignments (assigned_by);
create index assignments_status_idx on assignments (status);
create index asset_movements_asset_id_idx on asset_movements (asset_id);
create index asset_movements_assignment_id_idx on asset_movements (assignment_id);
create index asset_movements_from_area_id_idx on asset_movements (from_area_id);
create index asset_movements_to_area_id_idx on asset_movements (to_area_id);
create index asset_movements_from_user_id_idx on asset_movements (from_user_id);
create index asset_movements_to_user_id_idx on asset_movements (to_user_id);
create index asset_movements_from_department_id_idx on asset_movements (from_department_id);
create index asset_movements_to_department_id_idx on asset_movements (to_department_id);
create index asset_movements_performed_by_idx on asset_movements (performed_by);
create index maintenance_orders_asset_id_idx on maintenance_orders (asset_id);
create index maintenance_orders_technician_id_idx on maintenance_orders (technician_id);
create index maintenance_orders_created_by_idx on maintenance_orders (created_by);
create index maintenance_orders_status_idx on maintenance_orders (status);
create index maintenance_schedules_asset_id_idx on maintenance_schedules (asset_id);
create index maintenance_schedules_created_by_idx on maintenance_schedules (created_by);
create index maintenance_schedules_next_due_at_idx on maintenance_schedules (next_due_at);
create index maintenance_evidence_order_id_idx on maintenance_evidence (maintenance_order_id);
create index maintenance_evidence_uploaded_by_idx on maintenance_evidence (uploaded_by);
create index license_assets_asset_id_idx on license_assets (asset_id);
create index licenses_expires_on_idx on licenses (expires_on);
create index audit_log_actor_user_id_idx on audit_log (actor_user_id);
create index audit_log_created_at_idx on audit_log (created_at);
create index audit_log_action_idx on audit_log (action);
