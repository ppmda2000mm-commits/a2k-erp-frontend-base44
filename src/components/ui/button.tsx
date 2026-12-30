import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/components/ui/utils";

const buttonVariants = cva(
  "theme-3-focus inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[6px] border text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground shadow-control hover:border-primary-hover hover:bg-primary-hover",
        outline:
          "border-border bg-card text-card-foreground shadow-control hover:border-primary/45 hover:bg-accent hover:text-primary",
        secondary: "border-border bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        destructive:
          "border-danger bg-danger text-primary-foreground shadow-control hover:border-danger-hover hover:bg-danger-hover",
      },
      size: { default: "h-9 px-3.5", sm: "h-8 px-3 text-[13px]", icon: "size-8 p-0" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { Button, buttonVariants };
