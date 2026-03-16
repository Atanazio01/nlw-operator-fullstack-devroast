import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const badgeVariants = cva("font-mono inline-flex items-center gap-2", {
  variants: {
    variant: {
      critical: "text-accent-red",
      warning: "text-accent-amber",
      good: "text-accent-green",
      needs_serious_help: "text-accent-red",
    },
  },
  defaultVariants: {
    variant: "critical",
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  variant?: "critical" | "warning" | "good" | "needs_serious_help";
}

function Badge({ className, variant, ...props }: BadgeProps) {
  const labels: Record<NonNullable<BadgeProps["variant"]>, string> = {
    critical: "critical",
    warning: "warning",
    good: "good",
    needs_serious_help: "needs_serious_help",
  };

  const dotColors: Record<NonNullable<BadgeProps["variant"]>, string> = {
    critical: "bg-accent-red",
    warning: "bg-accent-amber",
    good: "bg-accent-green",
    needs_serious_help: "bg-accent-red",
  };

  return (
    <div className={badgeVariants({ variant, className })} {...props}>
      <span
        className={cn("h-2 w-2 rounded-full", dotColors[variant || "critical"])}
      />
      <span className="text-[12px]">{labels[variant || "critical"]}</span>
    </div>
  );
}

export { Badge };
