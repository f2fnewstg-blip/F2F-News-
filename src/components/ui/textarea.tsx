import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-28 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-body outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-bright focus-visible:ring-2 focus-visible:ring-bright/30 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-brand aria-invalid:ring-brand/20",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
