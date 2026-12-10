import type { ReactNode } from "react";
import { GuestOnly } from "@/components/shared/auth-guards";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <GuestOnly>{children}</GuestOnly>;
}
