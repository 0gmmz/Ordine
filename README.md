# Ordine

Prototipo de gestión de activos tecnológicos para el departamento de TI de un parque de atracciones y teatro. La interfaz está en español.

Esta entrega incluye la **fase 1** y la **fase 2**: arquitectura, seguridad e inventario TI. Las fases posteriores siguen como consulta de la base.

Los usuarios, categorías y ubicaciones incluidos son **datos de prueba**. No son datos de producción.

## Qué incluye la fase 1

- Aplicación web adaptable a escritorio, tableta y teléfono.
- Inicio de sesión propio, con contraseñas guardadas como hash scrypt.
- Roles: Administrador, Técnico TI, Consulta y Auditoría.
- Comprobación de permisos en el servidor.
- Registro de auditoría de inicios de sesión y acciones importantes.
- Modo claro y oscuro.
- Inventario TI: alta, edición, ficha única, búsqueda, filtros, paginación y baja lógica.
- Páginas de Dashboard, Mantenimiento, Asignaciones, Reportes y Licencias. Siguen en consulta hasta sus fases.
- Esquema SQL para todos los módulos posteriores.

## Requisitos

- Node.js 22 o compatible.
- npm.

No hace falta instalar Postgres para desarrollo local: si `DATABASE_URL` no está definida, la aplicación usa PGlite y guarda los datos en `.pglite/`.

## Cómo ejecutarla

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Si el entorno ya define `DATABASE_URL` para otra base, arranque así para no escribir en ella:

```bash
env -u DATABASE_URL npm run dev
```

La primera consulta aplica las migraciones de `migrations/` y carga los datos de prueba.

Para producción o un host con Postgres, declare la base y ejecute:

```bash
npm run build
npm start
```

`npm run build` aplica `scripts/migrate.mjs` cuando `DATABASE_URL` está definida. No imprima ni confirme esa variable.

## Cuentas de prueba

El prototipo incluye cuentas de prueba para los cuatro roles. El nombre visible empieza por `PRUEBA`. No son cuentas de producción.

El acceso lo comparte el coordinador por separado. Este repositorio no incluye contraseñas.

## Roles

| Rol | Puede |
| --- | --- |
| Administrador | Inventario completo y el registro de auditoría. |
| Técnico TI | Registrar, editar y dar de baja activos. Ver los demás módulos operativos. |
| Consulta | Solo lectura de Dashboard, Inventario, Mantenimiento, Asignaciones, Reportes y Licencias. |
| Auditoría | Solo lectura de los módulos operativos y acceso al registro de auditoría. |

Consulta y Técnico TI no ven Auditoría. Si intentan abrir `/auditoria` o `/api/auditoria`, el servidor deniega el acceso y lo anota.

## Base de datos

El esquema está en `migrations/001_schema.sql`. Los datos de prueba están en `migrations/002_seed_prototype.sql` y los activos de demostración en `migrations/003_inventario_fase2.sql`.

Cubre roles, usuarios, sesiones, ubicaciones (parque, edificio, departamento, área), categorías, activos, historial de cambios, asignaciones, movimientos, mantenimiento, evidencias (metadatos), licencias, certificados y auditoría.

## Fases siguientes

2. Inventario TI (CRUD), incluido en esta entrega.
3. Asignaciones.
4. Mantenimiento.
5. Dashboard con gráficas.
6. Reportes y exportación.
7. Licencias y certificados.
8. Pruebas y mejoras.

Más detalle de carpetas en `docs/arquitectura.md`.
