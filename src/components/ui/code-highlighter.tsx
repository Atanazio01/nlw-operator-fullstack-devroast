"use client";

import { useEffect, useState } from "react";
import { codeToHtml } from "shiki";
import { cn } from "@/lib/utils";

interface CodeHighlighterProps {
  code: string;
  language?: string;
  className?: string;
}

export function CodeHighlighter({
  code,
  language = "javascript",
  className,
}: CodeHighlighterProps) {
  const [html, setHtml] = useState<string>("");

  useEffect(() => {
    codeToHtml(code, {
      lang: language,
      theme: "vesper",
    }).then(setHtml);
  }, [code, language]);

  const lines = code.split("\n");

  if (!html) {
    return (
      <div className={cn("flex", className)}>
        <div className="flex w-10 flex-col border-r border-border-primary py-3 text-right shrink-0">
          {lines.map((_, i) => (
            <span key={i} className="px-2.5 text-[13px] text-text-tertiary">
              {i + 1}
            </span>
          ))}
        </div>
        <div className="flex-1 overflow-x-auto p-3 text-[13px] text-text-secondary font-mono whitespace-pre">
          {code}
        </div>
      </div>
    );
  }

  const codeContent = html.match(/<code[^>]*>([\s\S]*)<\/code>/)?.[1] || html;

  return (
    <div className={cn("flex", className)}>
      <div className="flex w-10 flex-col border-r border-border-primary py-3 text-right shrink-0">
        {lines.map((_, i) => (
          <span key={i} className="px-2.5 text-[13px] text-text-tertiary">
            {i + 1}
          </span>
        ))}
      </div>
      <div
        className="flex-1 overflow-x-auto p-3 text-[13px] font-mono"
        // biome-ignore lint: shiki returns safe HTML
        dangerouslySetInnerHTML={{ __html: codeContent }}
      />
    </div>
  );
}
