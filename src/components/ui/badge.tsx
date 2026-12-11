import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold leading-5 transition-colors [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-navy text-white",
        brand: "bg-brand text-white",
        bright: "bg-bright text-white",
        secondary: "bg-light text-navy",
        outline: "border border-input text-navy",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span";
  return <Comp className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
