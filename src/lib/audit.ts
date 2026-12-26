import "server-only";

import { sql } from "@/lib/db";

export type AuditOutcome = "exito" | "fallo" | "denegado";

export type AuditEntry = {
  actorUserId?: number | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  outcome: AuditOutcome;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
};

/** Escribe una fila en audit_log. No incluir contraseñas ni tokens en details. */
export async function writeAudit(entry: AuditEntry): Promise<void> {
  await sql(
    `insert into audit_log (
      actor_user_id, action, entity_type, entity_id, outcome, details, ip_address, user_agent
    ) values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)`,
    [
      entry.actorUserId ?? null,
      entry.action,
      entry.entityType ?? null,
      entry.entityId ?? null,
      entry.outcome,
      JSON.stringify(entry.details ?? {}),
      entry.ipAddress ?? null,
      entry.userAgent ?? null,
    ],
  );
}
