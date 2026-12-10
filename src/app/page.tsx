import { redirect } from "next/navigation";
import { getAuthSnapshot } from "@/lib/auth-snapshot.server";
import { getRoleHome } from "@/features/auth/lib/redirects";
import { HomeRedirect } from "./_components/home-redirect";

export default async function HomePage() {
  const snapshot = await getAuthSnapshot();

  if (snapshot) {
    redirect(snapshot.auth ? getRoleHome(snapshot.auth.user.role) : "/login");
  }

  return <HomeRedirect />;
}
