import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

export const buttonVariants = cva(
  "font-mono inline-flex items-center justify-center gap-2 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "bg-accent-green text-bg-page enabled:hover:bg-accent-green/90",
        secondary:
          "bg-neutral-200 text-neutral-900 enabled:hover:bg-neutral-300",
        outline:
          "border border-border-primary bg-transparent enabled:hover:bg-neutral-100",
        ghost:
          "bg-transparent text-text-secondary enabled:hover:bg-neutral-800 enabled:hover:text-text-primary",
        destructive: "bg-accent-red text-white enabled:hover:bg-accent-red/90",
      },
      size: {
        default: "px-6 py-[10px]",
        large: "px-6 py-3 text-sm",
        small: "px-4 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={buttonVariants({ variant, size, className })}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button };
