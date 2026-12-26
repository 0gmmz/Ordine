import { redirect } from "next/navigation";

/** El dashboard vive en /. Esta ruta evita un 404 si alguien escribe /dashboard. */
export default function DashboardAliasPage() {
  redirect("/");
}
