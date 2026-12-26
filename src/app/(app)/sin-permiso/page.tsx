import { PageHeading } from "@/components/page-heading";
import { requireUser } from "@/lib/auth";

export default async function SinPermisoPage() {
  await requireUser();
  return (
    <PageHeading
      title="Sin permiso"
      description="Su rol no puede abrir esta sección. El intento quedó registrado en el log de auditoría."
    />
  );
}
