import { codeToHtml } from "shiki";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  language?: string;
  className?: string;
}

export interface CodeBlockHeaderProps {
  filename?: string;
  className?: string;
}

function CodeBlockHeader({ filename, className }: CodeBlockHeaderProps) {
  return (
    <div
      className={cn(
        "flex h-10 items-center gap-3 border-b border-border-primary px-4",
        className,
      )}
    >
      <span className="h-2.5 w-2.5 rounded-full bg-accent-red" />
      <span className="h-2.5 w-2.5 rounded-full bg-accent-amber" />
      <span className="h-2.5 w-2.5 rounded-full bg-accent-green" />
      <span className="flex-1" />
      {filename && (
        <span className="text-[12px] text-text-tertiary">{filename}</span>
      )}
    </div>
  );
}

function CodeBlockContentPlain({
  code,
  className,
}: {
  code: string;
  className?: string;
}) {
  const lines = code.split("\n");

  return (
    <div className={cn("flex", className)}>
      <div className="flex w-10 flex-col border-r border-border-primary py-3 text-right">
        {lines.map((_, i) => (
          // biome-ignore lint: index as key is safe here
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

async function CodeBlockContentHighlighted({
  code,
  language = "javascript",
  className,
}: CodeBlockProps) {
  const html = await codeToHtml(code, {
    lang: language,
    theme: "vesper",
  });

  const lines = code.split("\n");

  const codeContent = html.match(/<code[^>]*>([\s\S]*)<\/code>/)?.[1] || html;

  return (
    <div className={cn("flex", className)}>
      <div className="flex w-10 flex-col border-r border-border-primary py-3 text-right shrink-0">
        {lines.map((_, i) => (
          // biome-ignore lint: index as key is safe here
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

function CodeBlockRoot({
  className,
  children,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "font-mono border border-border-primary bg-bg-page",
        className,
      )}
    >
      {children}
    </div>
  );
}

export async function CodeBlock({
  code,
  language = "javascript",
  filename,
  className,
}: CodeBlockProps & { filename?: string }) {
  return (
    <CodeBlockRoot className={className}>
      {filename && <CodeBlockHeader filename={filename} />}
      <CodeBlockContentHighlighted code={code} language={language} />
    </CodeBlockRoot>
  );
}

export {
  CodeBlockContentHighlighted,
  CodeBlockContentPlain,
  CodeBlockHeader,
  CodeBlockRoot,
};
