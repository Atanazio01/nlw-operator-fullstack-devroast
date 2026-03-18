import { ImageResponse } from "@takumi-rs/image-response";
import type { NextRequest } from "next/server";
import { getRoastById } from "@/app/roast/[id]/utils";
import { OgImage } from "./OgImage";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await getRoastById(id);

  if (!result) {
    return new Response("Not found", { status: 404 });
  }

  const score = result.score ?? 0;
  const verdict =
    result.analysis.status === "completed"
      ? result.findings.some((f) => f.type === "critical")
        ? "needs_serious_help"
        : result.findings.some((f) => f.type === "warning")
          ? "warning"
          : "good"
      : "needs_serious_help";

  const lineCount =
    result.submission.lineCount ?? result.submission.code.split("\n").length;

  return new ImageResponse(
    <OgImage
      score={score}
      verdict={verdict}
      language={result.submission.language}
      lineCount={lineCount}
      summary={result.analysis.summary ?? "Analyzing your code..."}
    />,
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      },
    },
  );
}
