# Arquitectura de Ordine (fase 1)

Ordine es una aplicación web Next.js (App Router) con interfaz en español.

## Capas

- `src/app`: páginas, layout autenticado y rutas HTTP.
- `src/components`: cascarón, tema, formularios de sesión.
- `src/lib`: base de datos, sesión, permisos y auditoría. Solo servidor.
- `migrations/`: SQL aditivo. El esquema cubre los módulos de fases posteriores.
- `scripts/migrate.mjs`: aplica migraciones cuando existe `DATABASE_URL`.

## Datos

`src/lib/db.ts` usa Postgres si `DATABASE_URL` está definido. En desarrollo local, sin esa variable, usa PGlite en `.pglite/`. Las consultas pasan valores como parámetros.

## Seguridad

- Inicio de sesión propio: usuario y contraseña.
- Contraseñas con scrypt.
- Cookie de sesión `httpOnly`.
- Roles: Administrador, Técnico TI, Consulta, Auditoría.
- Cada página y ruta de datos comprueba el permiso en el servidor.
- `audit_log` registra login, logout, fallos, denegaciones y consultas de módulo.

## Fuera de la fase 1

CRUD de inventario, asignaciones, mantenimiento, gráficas, exportaciones y gestión completa de licencias.
