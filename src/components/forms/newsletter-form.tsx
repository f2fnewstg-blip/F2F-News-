"use client";

import { Loader2 } from "lucide-react";
import { newsletterSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormStatus } from "@/components/forms/form-parts";
import { useFormSubmit } from "@/components/forms/use-form-submit";
import { cn } from "@/lib/utils";

/** Compact email capture. `tone="dark"` is for navy backgrounds (footer / band). */
export function NewsletterForm({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const { onSubmit, errors, status, message, submitting } = useFormSubmit({
    endpoint: "/api/newsletter",
    schema: newsletterSchema,
    successMessage: "Thanks for subscribing!",
  });

  return (
    <form onSubmit={onSubmit} noValidate className={cn("space-y-2", className)}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`newsletter-email-${tone}`} className="sr-only">
          Email address
        </label>
        <Input
          id={`newsletter-email-${tone}`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="Your email address"
          aria-invalid={!!errors.email}
          className={tone === "dark" ? "border-white/20 bg-white" : undefined}
        />
        <Button type="submit" variant="brand" disabled={submitting} className="shrink-0">
          {submitting && <Loader2 className="animate-spin" />}
          Subscribe
        </Button>
      </div>
      {errors.email && status === "error" ? (
        <p role="alert" className={cn("text-xs font-medium", tone === "dark" ? "text-white" : "text-brand")}>
          {errors.email}
        </p>
      ) : (
        <FormStatus status={status} message={message} />
      )}
    </form>
  );
}
