import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";

export function AuthLink({
  href,
  children,
}: {
  href: Route;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-semibold text-[#0d7d57] underline-offset-4 hover:underline dark:text-[#5ee0a9]"
    >
      {children}
    </Link>
  );
}
