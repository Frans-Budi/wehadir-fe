import { redirect } from "next/navigation";
import { paths } from "@/lib/routes";

export default function AdminIndexPage() {
  redirect(paths.adminEmployees);
}
