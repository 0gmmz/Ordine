-- Fase 2: inventario TI.
-- Migración aditiva. No modifica migraciones anteriores.

create sequence if not exists asset_code_seq;

create index if not exists assets_name_idx on assets (name);
create index if not exists assets_serial_number_idx on assets (serial_number);

-- Serie y MAC únicas cuando están informadas. Los vacíos no cuentan.
create unique index if not exists assets_serial_number_unique
  on assets (lower(serial_number))
  where serial_number is not null and btrim(serial_number) <> '';

create unique index if not exists assets_mac_address_unique
  on assets (lower(mac_address))
  where mac_address is not null and btrim(mac_address) <> '';

-- Activos de PRUEBA para la demostración del prototipo. No son inventario real.
insert into assets (
  asset_code, name, brand, model, serial_number, ip_address, mac_address,
  status, category_id, area_id, observations, is_prototype, retired_at
)
select
  v.asset_code,
  v.name,
  v.brand,
  v.model,
  v.serial_number,
  v.ip_address,
  v.mac_address,
  v.status,
  c.id,
  ar.id,
  v.observations,
  true,
  case when v.status = 'dado_de_baja' then now() else null end
from (
  values
    ('PRUEBA-ORD-0001', 'PRUEBA PC mesa de ayuda', 'Dell', 'OptiPlex 7090', 'PRUEBA-SN-PC-001', '10.20.1.11', '02:00:00:00:00:11', 'operativo', 'pc', 'PRUEBA-AREA-MESA', 'Dato de prueba del prototipo.'),
    ('PRUEBA-ORD-0002', 'PRUEBA Laptop almacén', 'Lenovo', 'ThinkPad T14', 'PRUEBA-SN-LT-002', '10.20.1.21', '02:00:00:00:00:21', 'operativo', 'laptop', 'PRUEBA-AREA-ALMACEN', 'Dato de prueba del prototipo.'),
    ('PRUEBA-ORD-0003', 'PRUEBA Switch TI', 'Cisco', 'C9200-24P', 'PRUEBA-SN-SW-003', '10.20.1.2', '02:00:00:00:00:02', 'operativo', 'switch', 'PRUEBA-AREA-MESA', 'Dato de prueba del prototipo.'),
    ('PRUEBA-ORD-0004', 'PRUEBA Impresora taquilla', 'HP', 'LaserJet M404', 'PRUEBA-SN-PR-004', '10.20.2.15', '02:00:00:00:00:15', 'en_mantenimiento', 'impresora', 'PRUEBA-AREA-VENTANILLA', 'Dato de prueba del prototipo. En revisión.'),
    ('PRUEBA-ORD-0005', 'PRUEBA Consola de luces', 'ETC', 'Ion Xe', 'PRUEBA-SN-TH-005', null, null, 'fuera_de_servicio', 'equipo_teatro', 'PRUEBA-AREA-LUCES', 'Dato de prueba del prototipo. Fuera de servicio.'),
    ('PRUEBA-ORD-0006', 'PRUEBA UPS retirada', 'APC', 'SMT1500', 'PRUEBA-SN-UP-006', null, null, 'dado_de_baja', 'ups', 'PRUEBA-AREA-ALMACEN', 'Dato de prueba del prototipo. Baja de demostración.')
) as v(asset_code, name, brand, model, serial_number, ip_address, mac_address, status, category_code, area_code, observations)
join categories c on c.code = v.category_code
join areas ar on ar.code = v.area_code
where not exists (
  select 1 from assets existing where existing.asset_code = v.asset_code
);
