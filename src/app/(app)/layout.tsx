import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/auth";
import { permissionsFor } from "@/lib/permissions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <AppShell
      displayName={user.displayName}
      role={user.role}
      permissions={permissionsFor(user.role)}
    >
      {children}
    </AppShell>
  );
}
