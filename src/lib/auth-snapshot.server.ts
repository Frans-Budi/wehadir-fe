import { cookies } from "next/headers";
import { AUTH_SNAPSHOT_COOKIE, parseAuthSnapshot, type AuthSnapshot } from "./auth-snapshot";

export async function getAuthSnapshot(): Promise<AuthSnapshot | null> {
  const cookieStore = await cookies();
  return parseAuthSnapshot(cookieStore.get(AUTH_SNAPSHOT_COOKIE)?.value);
}
