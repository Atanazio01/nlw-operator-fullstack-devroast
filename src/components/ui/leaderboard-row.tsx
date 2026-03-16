import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const leaderboardRowVariants = cva(
  "font-mono flex w-full items-center border-b border-border-primary px-5 py-4 gap-4",
  {
    variants: {
      variant: {
        default: "",
        compact: "justify-between",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function LeaderboardRow({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof leaderboardRowVariants>) {
  return (
    <div
      className={cn(leaderboardRowVariants({ variant }), className)}
      {...props}
    />
  );
}

function LeaderboardRowRank({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("text-[13px] text-text-tertiary", className)}
      {...props}
    />
  );
}

function LeaderboardRowScore({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "w-[60px] text-[13px] font-bold text-accent-red",
        className,
      )}
      {...props}
    />
  );
}

function LeaderboardRowCode({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "flex-1 truncate text-[12px] text-text-secondary",
        className,
      )}
      {...props}
    />
  );
}

function LeaderboardRowLanguage({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("w-[100px] text-[12px] text-text-tertiary", className)}
      {...props}
    />
  );
}

export {
  LeaderboardRow,
  LeaderboardRowCode,
  LeaderboardRowLanguage,
  LeaderboardRowRank,
  LeaderboardRowScore,
};
