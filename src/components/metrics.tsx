"use client";

import NumberFlow from "@number-flow/react";
import { trpc } from "@/trpc/react";

export function Metrics() {
  const { data } = trpc.metrics.getHomepageMetrics.useQuery();

  return (
    <div className="flex justify-center gap-4 text-[11px] text-text-tertiary font-mono">
      <span>
        <NumberFlow
          value={data?.totalCount ?? 0}
          transformTiming={{ duration: 400, easing: "ease-out" }}
        />{" "}
        codes roasted
      </span>
      <span>·</span>
      <span>
        avg score:{" "}
        <NumberFlow
          value={data?.avgScore ?? 0}
          transformTiming={{ duration: 400, easing: "ease-out" }}
        />
        /10
      </span>
    </div>
  );
}
