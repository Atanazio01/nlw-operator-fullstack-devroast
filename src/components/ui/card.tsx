import { cva, type VariantProps } from "class-variance-authority";

import { Badge } from "@/components/ui/badge";

export const cardVariants = cva(
  "font-mono w-[480px] rounded-none border border-border-primary",
  {
    variants: {
      variant: {
        default: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {
  badge?: {
    variant: "critical" | "warning" | "good" | "needs_serious_help";
  };
  title: string;
  description: string;
}

function Card({
  className,
  variant,
  badge,
  title,
  description,
  ...props
}: CardProps) {
  return (
    <div className={cardVariants({ variant, className })} {...props}>
      <div className="p-5 flex flex-col gap-3">
        {badge && <Badge variant={badge.variant} />}
        <h3 className="text-[13px] text-text-primary">{title}</h3>
        <p className="text-[12px] text-text-secondary leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

export { Card };
