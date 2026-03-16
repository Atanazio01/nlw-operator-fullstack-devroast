import { cva, type VariantProps } from "class-variance-authority";

export const tableRowVariants = cva(
  "font-mono flex w-full items-center border-b border-border-primary px-5 py-4",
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

export interface TableRowProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof tableRowVariants> {
  rank: number;
  score: number;
  code: string;
  language: string;
}

function TableRow({
  className,
  variant,
  rank,
  score,
  code,
  language,
  ...props
}: TableRowProps) {
  return (
    <div className={tableRowVariants({ variant, className })} {...props}>
      <span className="w-10 text-[13px] text-text-tertiary">#{rank}</span>
      <span className="w-[60px] text-[13px] font-bold text-accent-red">
        {score.toFixed(1)}
      </span>
      <span className="flex-1 truncate text-[12px] text-text-secondary">
        {code}
      </span>
      <span className="w-[100px] text-[12px] text-text-tertiary">
        {language}
      </span>
    </div>
  );
}

export { TableRow };
