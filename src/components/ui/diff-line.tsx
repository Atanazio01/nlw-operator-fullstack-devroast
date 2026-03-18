import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const diffLineVariants = cva(
  "font-mono flex w-full items-center gap-2 px-4 py-2 text-[13px]",
  {
    variants: {
      type: {
        removed: "bg-[#EF4444]/8",
        added: "bg-[#10B981]/8",
        context: "",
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

  const codeColors: Record<NonNullable<DiffLineProps["type"]>, string> = {
    removed: "text-accent-red",
    added: "text-accent-green",
    context: "text-text-secondary",
  };

  return (
    <div className={diffLineVariants({ type, className })} {...props}>
      <span
        className={cn(prefixColors[type], "w-5 text-right shrink-0")}
        style={{ fontFamily: "JetBrains Mono, monospace" }}
      >
        {prefixes[type]}
      </span>
      <span
        className={cn(codeColors[type])}
        style={{ fontFamily: "JetBrains Mono, monospace" }}
      >
        {code}
      </span>
    </div>
  );
}

export { DiffLine };
