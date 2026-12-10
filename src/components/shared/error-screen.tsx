import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type ErrorScreenAction =
  | { label: string; href: Route }
  | { label: string; onClick: () => void };

const actionClassName =
  "mt-8 bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:border-destructive/40 focus-visible:ring-destructive/30";

export function ErrorScreen({
  code,
  title,
  description,
  action,
}: {
  code: string;
  title: string;
  description: ReactNode;
  action: ErrorScreenAction;
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <p className="text-7xl leading-none font-bold tracking-tight text-destructive sm:text-8xl">
        {code}
      </p>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
        {description}
      </p>
      {"href" in action ? (
        <Button asChild size="lg" className={actionClassName}>
          <Link href={action.href}>{action.label}</Link>
        </Button>
      ) : (
        <Button size="lg" className={actionClassName} onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
