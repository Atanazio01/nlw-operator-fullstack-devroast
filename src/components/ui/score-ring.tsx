import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const scoreRingVariants = cva(
  "font-mono relative inline-flex items-center justify-center overflow-visible",
  {
    variants: {
      size: {
        sm: "h-[150px] w-[150px]",
        md: "h-[165px] w-[165px]",
        lg: "h-[180px] w-[180px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

export interface ScoreRingProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof scoreRingVariants> {
  score: number;
  maxScore?: number;
}

function ScoreRing({
  className,
  size,
  score,
  maxScore = 10,
  ...props
}: ScoreRingProps) {
  const percentage = (score / maxScore) * 100;
  const sizes = {
    sm: { radius: 65, stroke: 4, fontSize: "text-3xl", subFontSize: "text-sm" },
    md: {
      radius: 72,
      stroke: 4,
      fontSize: "text-[40px]",
      subFontSize: "text-sm",
    },
    lg: {
      radius: 80,
      stroke: 4,
      fontSize: "text-[48px]",
      subFontSize: "text-base",
    },
  };
  const { radius, stroke, fontSize, subFontSize } = sizes[size || "md"];
  const center = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={scoreRingVariants({ size, className })} {...props}>
      <svg
        className="absolute inset-0 h-full w-full -rotate-90"
        viewBox="0 0 180 180"
      >
        <title>Score Ring</title>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-border-primary"
        />
        <defs>
          <linearGradient
            id={`scoreGradient-${size}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="var(--color-accent-green)" />
            <stop offset="50%" stopColor="var(--color-accent-amber)" />
            <stop offset="100%" stopColor="var(--color-accent-red)" />
          </linearGradient>
        </defs>
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#scoreGradient-${size})`}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all"
        />
      </svg>
      <div className="flex flex-row items-baseline gap-0.5">
        <span
          className={cn(fontSize, "font-bold leading-none text-text-primary")}
        >
          {score.toFixed(1)}
        </span>
        <span className={cn(subFontSize, "leading-none text-text-tertiary")}>
          /{maxScore}
        </span>
      </div>
    </div>
  );
}

export { ScoreRing };
