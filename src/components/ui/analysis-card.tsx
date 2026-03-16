"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { cn } from "@/lib/utils";

const analysisCardVariants = cva(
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

const AnalysisCardContext = React.createContext<{
  className?: string;
}>({});

function AnalysisCardRoot({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof analysisCardVariants>) {
  return (
    <AnalysisCardContext.Provider value={{ className }}>
      <div
        className={cn(analysisCardVariants({ variant }), className)}
        {...props}
      />
    </AnalysisCardContext.Provider>
  );
}

function AnalysisCardBadge({
  className,
  variant = "critical",
}: {
  className?: string;
  variant?: "critical" | "warning" | "good" | "needs_serious_help";
}) {
  const labels: Record<typeof variant, string> = {
    critical: "critical",
    warning: "warning",
    good: "good",
    needs_serious_help: "needs_serious_help",
  };

  const dotColors: Record<typeof variant, string> = {
    critical: "bg-accent-red",
    warning: "bg-accent-amber",
    good: "bg-accent-green",
    needs_serious_help: "bg-accent-red",
  };

  const textColors: Record<typeof variant, string> = {
    critical: "text-accent-red",
    warning: "text-accent-amber",
    good: "text-accent-green",
    needs_serious_help: "text-accent-red",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2",
        textColors[variant],
        className,
      )}
    >
      <span className={cn("h-2 w-2 rounded-full", dotColors[variant])} />
      <span className="text-[12px]">{labels[variant]}</span>
    </div>
  );
}

function AnalysisCardTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-[13px] text-text-primary", className)} {...props} />
  );
}

function AnalysisCardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "text-[12px] text-text-secondary leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

function AnalysisCardContent({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 flex flex-col gap-3", className)} {...props} />
  );
}

export {
  AnalysisCardBadge,
  AnalysisCardContent,
  AnalysisCardDescription,
  AnalysisCardRoot,
  AnalysisCardTitle,
};
