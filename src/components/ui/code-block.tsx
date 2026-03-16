import vesper from "@shikijs/themes/vesper";
import { codeToHtml } from "shiki";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
}

export async function CodeBlock({
  code,
  language = "javascript",
  filename,
}: CodeBlockProps) {
  const html = await codeToHtml(code, {
    lang: language,
    theme: vesper,
  });

  const lines = code.split("\n");

  return (
    <div className="font-mono w-[560px] border border-neutral-800 bg-neutral-900">
      <div className="flex h-10 items-center gap-3 border-b border-neutral-800 px-4">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
        <span className="flex-1" />
        {filename && (
          <span className="text-[12px] text-neutral-500">{filename}</span>
        )}
      </div>
      <div className="flex">
        <div className="flex w-10 flex-col border-r border-neutral-800 py-3 text-right">
          {lines.map((_, i) => (
            // biome-ignore lint: index as key is safe here
            <span key={i} className="px-2.5 text-[13px] text-neutral-500">
              {i + 1}
            </span>
          ))}
        </div>
        <div
          className="flex-1 overflow-x-auto p-3 text-[13px]"
          // biome-ignore lint: shiki returns safe HTML
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </div>
    </div>
  );
}
