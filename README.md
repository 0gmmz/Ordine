# Ordine

Prototipo de gestión de activos tecnológicos para el departamento de TI de un parque de atracciones y teatro. La interfaz está en español.

Esta entrega es la **fase 1**: arquitectura, base de datos, cascarón de la aplicación y base de seguridad. El CRUD de inventario todavía no está implementado.

Los usuarios, categorías y ubicaciones incluidos son **datos de prueba**. No son datos de producción.

## Qué incluye la fase 1

- Aplicación web adaptable a escritorio, tableta y teléfono.
- Inicio de sesión propio, con contraseñas guardadas como hash scrypt.
- Roles: Administrador, Técnico TI, Consulta y Auditoría.
- Comprobación de permisos en el servidor.
- Registro de auditoría de inicios de sesión y acciones importantes.
- Modo claro y oscuro.
- Páginas de Dashboard, Inventario, Mantenimiento, Asignaciones, Reportes, Licencias y Auditoría. Leen la base cuando hay datos; el alta y la edición quedan para fases posteriores.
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

Todas son cuentas de prototipo. El nombre visible empieza por `PRUEBA`.

| Usuario | Contraseña | Rol |
| --- | --- | --- |
| `prueba.admin` | `Prueba-Admin-Ordine` | Administrador |
| `prueba.tecnico` | `Prueba-Tecnico-Ordine` | Técnico TI |
| `prueba.consulta` | `Prueba-Consulta-Ordine` | Consulta |
| `prueba.auditoria` | `Prueba-Auditoria-Ordine` | Auditoría |

## Roles

| Rol | Puede |
| --- | --- |
| Administrador | Ver todos los módulos y el registro de auditoría. En fases posteriores, administrar usuarios y escribir datos. |
| Técnico TI | Ver los módulos operativos. En fases posteriores, registrar inventario, asignaciones, mantenimiento y licencias. |
| Consulta | Solo lectura de Dashboard, Inventario, Mantenimiento, Asignaciones, Reportes y Licencias. |
| Auditoría | Solo lectura de los módulos operativos y acceso al registro de auditoría. |

Consulta y Técnico TI no ven Auditoría. Si intentan abrir `/auditoria` o `/api/auditoria`, el servidor deniega el acceso y lo anota.

## Base de datos

El esquema está en `migrations/001_schema.sql`. Los datos de prueba están en `migrations/002_seed_prototype.sql`.

Cubre roles, usuarios, sesiones, ubicaciones (parque, edificio, departamento, área), categorías, activos, historial de cambios, asignaciones, movimientos, mantenimiento, evidencias (metadatos), licencias, certificados y auditoría.

## Fases siguientes

2. Inventario TI (CRUD).
3. Asignaciones.
4. Mantenimiento.
5. Dashboard con gráficas.
6. Reportes y exportación.
7. Licencias y certificados.
8. Pruebas y mejoras.

Más detalle de carpetas en `docs/arquitectura.md`.
