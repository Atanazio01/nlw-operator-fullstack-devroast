"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createRoast } from "@/app/actions/roast";
import { Metrics } from "@/components/metrics";
import { ShameLeaderboard } from "@/components/shame-leaderboard";
import { Button } from "@/components/ui/button";
import { CodeEditor } from "@/components/ui/code-editor";
import { Toggle } from "@/components/ui/toggle";

interface HomepageClientProps {
  shameLeaderboardData: {
    rank: number;
    score: number;
    code: string;
    language: string;
  }[];
}

export function HomepageClient({ shameLeaderboardData }: HomepageClientProps) {
  const [code, setCode] = useState("");
  const [roastMode, setRoastMode] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const MAX_CODE_LENGTH = 2000;
  const isOverLimit = code.length > MAX_CODE_LENGTH;

  const handleSubmit = () => {
    if (!code.trim() || isOverLimit) return;

    startTransition(async () => {
      try {
        const result = await createRoast(code, roastMode);
        router.push(`/roast/${result.id}`);
      } catch (error) {
        console.error("Failed to create roast:", error);
        alert("Failed to analyze code. Please try again.");
      }
    });
  };

  return (
    <main className="max-w-360 mx-auto px-8 py-4 flex flex-col items-center gap-3">
      <div className="flex flex-col gap-1 items-start">
        <h1 className="flex items-center gap-2 text-[24px] font-bold font-mono">
          <span className="text-accent-green">&gt;</span>
          <span className="text-text-primary">
            paste your code. get roasted
          </span>
        </h1>
        <p className="text-[12px] text-text-secondary font-mono pl-6">
          {
            "// drop your code below and we'll rate it — brutally honest or full roast mode"
          }
        </p>
      </div>

      <CodeEditor value={code} onChange={setCode} maxLength={MAX_CODE_LENGTH} />

      <div className="w-full max-w-140 flex items-center justify-between">
        <Toggle
          label="roast mode"
          pressed={roastMode}
          onPressedChange={setRoastMode}
        />
        <Button
          size="small"
          disabled={!code.trim() || isOverLimit || isPending}
          onClick={handleSubmit}
        >
          {isPending ? "roasting..." : "roast_my_code"}
        </Button>
      </div>

      <Metrics />

      <ShameLeaderboard data={shameLeaderboardData} />
    </main>
  );
}
