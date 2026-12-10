"use client";

import { forwardRef, useState, type ComponentProps, type ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const authButtonVariants = cva(
  "w-full rounded-full border font-semibold whitespace-nowrap transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-brand-emerald/25 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "border-0 bg-[linear-gradient(100deg,#19335a_0%,#2b5a7e_100%)] text-white shadow-[0_10px_24px_-14px_rgba(25,51,90,0.65)] hover:brightness-[1.05]",
        outline: "border-border bg-card text-foreground shadow-none hover:bg-muted",
        ghost:
          "border-transparent bg-transparent text-muted-foreground shadow-none hover:bg-muted hover:text-foreground",
      },
      size: {
        md: "h-9 gap-1.5 px-4 text-sm",
        lg: "h-11 gap-2 px-5 text-[15px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "lg",
    },
  },
);

type AuthButtonProps = Omit<ComponentProps<typeof Button>, "variant" | "size"> &
  VariantProps<typeof authButtonVariants>;

export function AuthButton({ className, variant, size, ...props }: AuthButtonProps) {
  return <Button className={cn(authButtonVariants({ variant, size }), className)} {...props} />;
}

export const AuthInput = forwardRef<HTMLInputElement, ComponentProps<"input">>(function AuthInput(
  { className, ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-full border-border bg-card px-4 text-base text-foreground shadow-none placeholder:text-muted-foreground/70 focus-visible:border-brand-emerald focus-visible:ring-brand-emerald/20 aria-invalid:border-destructive aria-invalid:ring-destructive/15 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
});

export const PasswordInput = forwardRef<HTMLInputElement, Omit<ComponentProps<"input">, "type">>(
  function PasswordInput({ className, disabled, ...props }, ref) {
    const [visible, setVisible] = useState(false);

    return (
      <div className="relative">
        <AuthInput
          ref={ref}
          type={visible ? "text" : "password"}
          className={cn("pr-11", className)}
          disabled={disabled}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          disabled={disabled}
          aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
          aria-pressed={visible}
          className="absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-brand-emerald/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
        >
          <HugeiconsIcon icon={visible ? ViewOffSlashIcon : ViewIcon} size={17} strokeWidth={1.8} />
        </button>
      </div>
    );
  },
);

export function AuthField({
  id,
  label,
  required = false,
  invalid,
  error,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  invalid: boolean;
  error?: { message?: string };
  className?: string;
  children: ReactNode;
}) {
  return (
    <Field data-invalid={invalid} className={cn("gap-1", className)}>
      <FieldLabel htmlFor={id} className="text-sm font-semibold gap-0.5">
        {label}
        {required && (
          <span aria-hidden="true" className="text-destructive">
            *
          </span>
        )}
      </FieldLabel>
      {children}
      {invalid && <FieldError errors={[error]} />}
    </Field>
  );
}

export function AuthFormError({ title, message }: { title: string; message: string }) {
  return (
    <Alert
      variant="destructive"
      className="mt-5 rounded-2xl border-destructive/20 bg-destructive/5"
    >
      <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
