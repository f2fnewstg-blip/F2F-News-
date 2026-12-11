import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full min-w-0 rounded-md border border-input bg-white px-3 py-2 text-sm text-body outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-bright focus-visible:ring-2 focus-visible:ring-bright/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-brand aria-invalid:ring-brand/20",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
