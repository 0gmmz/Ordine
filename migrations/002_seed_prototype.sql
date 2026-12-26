-- Datos de PRUEBA del prototipo. No son datos de producción.
-- Usuarios, categorías y ubicaciones etiquetados con is_prototype = true
-- y nombres que empiezan por "PRUEBA".

insert into roles (code, name, description) values
  ('administrador', 'Administrador', 'Control total del sistema, usuarios y configuración.'),
  ('tecnico_ti', 'Técnico TI', 'Operación de inventario, asignaciones y mantenimiento.'),
  ('consulta', 'Consulta', 'Solo lectura de los módulos operativos.'),
  ('auditoria', 'Auditoría', 'Solo lectura y acceso al registro de actividades.');

insert into parks (code, name, is_prototype) values
  ('PRUEBA-PARQUE-NORTE', 'PRUEBA Parque Norte', true),
  ('PRUEBA-TEATRO', 'PRUEBA Teatro del parque', true);

insert into buildings (park_id, code, name, is_prototype)
select p.id, v.code, v.name, true
from parks p
join (
  values
    ('PRUEBA-PARQUE-NORTE', 'PRUEBA-EDIF-ADMIN', 'PRUEBA Edificio de administración'),
    ('PRUEBA-PARQUE-NORTE', 'PRUEBA-EDIF-ATRACCIONES', 'PRUEBA Edificio de atracciones'),
    ('PRUEBA-TEATRO', 'PRUEBA-EDIF-ESCENARIO', 'PRUEBA Edificio de escenario')
) as v(park_code, code, name) on v.park_code = p.code;

insert into departments (building_id, code, name, is_prototype)
select b.id, v.code, v.name, true
from buildings b
join (
  values
    ('PRUEBA-EDIF-ADMIN', 'PRUEBA-DEP-TI', 'PRUEBA Departamento de TI'),
    ('PRUEBA-EDIF-ADMIN', 'PRUEBA-DEP-TAQUILLA', 'PRUEBA Departamento de taquilla'),
    ('PRUEBA-EDIF-ATRACCIONES', 'PRUEBA-DEP-ATRACCIONES', 'PRUEBA Departamento de atracciones'),
    ('PRUEBA-EDIF-ESCENARIO', 'PRUEBA-DEP-CABINA', 'PRUEBA Departamento de cabina técnica')
) as v(building_code, code, name) on v.building_code = b.code;

insert into areas (department_id, code, name, is_prototype)
select d.id, v.code, v.name, true
from departments d
join (
  values
    ('PRUEBA-DEP-TI', 'PRUEBA-AREA-MESA', 'PRUEBA Área mesa de ayuda'),
    ('PRUEBA-DEP-TI', 'PRUEBA-AREA-ALMACEN', 'PRUEBA Área almacén de TI'),
    ('PRUEBA-DEP-TAQUILLA', 'PRUEBA-AREA-VENTANILLA', 'PRUEBA Área ventanilla 1'),
    ('PRUEBA-DEP-ATRACCIONES', 'PRUEBA-AREA-CONTROL', 'PRUEBA Área control de atracción'),
    ('PRUEBA-DEP-CABINA', 'PRUEBA-AREA-LUCES', 'PRUEBA Área control de luces')
) as v(department_code, code, name) on v.department_code = d.code;

insert into categories (code, name, description, is_prototype) values
  ('pc', 'PC', 'Computadoras de escritorio de prueba.', true),
  ('laptop', 'Laptop', 'Equipos portátiles de prueba.', true),
  ('servidor', 'Servidor', 'Servidores de prueba.', true),
  ('impresora', 'Impresora', 'Impresoras de prueba.', true),
  ('pos', 'POS', 'Puntos de venta de prueba.', true),
  ('switch', 'Switch', 'Equipos de red de prueba.', true),
  ('ups', 'UPS', 'Sistemas de energía ininterrumpida de prueba.', true),
  ('equipo_teatro', 'Equipo de teatro', 'Equipos técnicos de teatro de prueba.', true),
  ('otra', 'Otra', 'Otras categorías de prueba.', true);

-- Cuentas de prueba del prototipo. Solo se guarda el hash scrypt, no la contraseña.
insert into users (
  username, email, display_name, password_hash, role_id, department_id, is_prototype
)
select
  v.username,
  v.email,
  v.display_name,
  v.password_hash,
  r.id,
  d.id,
  true
from (
  values
    (
      'prueba.admin',
      'prueba.admin@ordine.test',
      'PRUEBA Administrador',
      'scrypt$427f9236e109b13d98f96bbf07b59e9e$1f84dd46b9a1267179201d90df8fab11933dfcd0f7c6a9a4802ceabc93069d645f0fcd3c298d9616eb2bd94f929061184e4f7fe91248cd6fcdd60c53d2c14f0b',
      'administrador'
    ),
    (
      'prueba.tecnico',
      'prueba.tecnico@ordine.test',
      'PRUEBA Técnico TI',
      'scrypt$781499ecd7a7f68a58b08645ee351f77$e615ac3d52587211474fd7433468fc97e08fde8c6a5e71b63f1aaa68523ba65a28659631e3a60a93ce0b48994986880463167ba96f471ea4b4e53a5040beafc9',
      'tecnico_ti'
    ),
    (
      'prueba.consulta',
      'prueba.consulta@ordine.test',
      'PRUEBA Consulta',
      'scrypt$26cb538e884466b0fe50098d68c93111$05cded90f3b0498ef7d0b4b0b531ddf8782a481a763bcf7b85676b5edb981027f4ddd0152e2259c787dcd349e427f9b02aac24fd35c091f1be5955274a829468',
      'consulta'
    ),
    (
      'prueba.auditoria',
      'prueba.auditoria@ordine.test',
      'PRUEBA Auditoría',
      'scrypt$68dde1e8426be3656cd14ce4051f51db$20edc129b753ea81c7128ec87cb86d4d7345820220dc67f0a8cf4880c546bedab2bdd965dedec1f7d134402a06b30bd71d56966cb0c69fb3f988b6f76ac3492a',
      'auditoria'
    )
) as v(username, email, display_name, password_hash, role_code)
join roles r on r.code = v.role_code
join departments d on d.code = 'PRUEBA-DEP-TI';
