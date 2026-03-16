import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const diffLineVariants = cva(
  "font-mono flex w-full items-center gap-2 px-4 py-2 text-[13px]",
  {
    variants: {
      type: {
        removed: "bg-[#EF4444] bg-opacity-10 text-text-secondary",
        added: "bg-[#10B981] bg-opacity-10 text-text-primary",
        context: "text-text-secondary",
      },
    },
  },
);

export interface DiffLineProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof diffLineVariants> {
  type: "removed" | "added" | "context";
  code: string;
}

function DiffLine({ className, type, code, ...props }: DiffLineProps) {
  const prefixColors: Record<NonNullable<DiffLineProps["type"]>, string> = {
    removed: "text-accent-red",
    added: "text-accent-green",
    context: "text-text-tertiary",
  };

  const prefixes: Record<NonNullable<DiffLineProps["type"]>, string> = {
    removed: "-",
    added: "+",
    context: " ",
  };

  return (
    <div className={diffLineVariants({ type, className })} {...props}>
      <span className={prefixColors[type]}>{prefixes[type]}</span>
      <span
        className={cn(
          type === "added" ? "text-text-primary" : "text-text-secondary",
        )}
      >
        {code}
      </span>
    </div>
  );
}

export { DiffLine };
