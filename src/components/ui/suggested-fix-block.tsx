interface DiffLine {
  type: "removed" | "added" | "context";
  content: string;
}

interface SuggestedFixBlockProps {
  originalCode: string;
  fixedCode: string;
}

function DiffLineComponent({ line }: { line: DiffLine }) {
  const styles = {
    removed: {
      bg: "bg-[#EF4444]/10",
      text: "text-accent-red",
      border: "border-b border-[#EF4444]/20",
      prefix: "-",
    },
    added: {
      bg: "bg-[#10B981]/10",
      text: "text-accent-green",
      border: "",
      prefix: "+",
    },
    context: {
      bg: "",
      text: "text-text-tertiary",
      border: "border-b border-border-primary/50",
      prefix: " ",
    },
  };

  const style = styles[line.type];

  return (
    <div className={`flex items-center h-7 px-4 ${style.bg} ${style.border}`}>
      <span
        className={`font-mono text-[12px] ${style.text} w-5 text-right shrink-0`}
      >
        {style.prefix}
      </span>
      <span className={`font-mono text-[12px] ${style.text}`}>
        {line.content}
      </span>
    </div>
  );
}

function SuggestedFixBlock({
  originalCode,
  fixedCode,
}: SuggestedFixBlockProps) {
  const originalLines = originalCode.split("\n");
  const fixedLines = fixedCode.split("\n");
  const lines: DiffLine[] = [];

  const maxLines = Math.max(originalLines.length, fixedLines.length);

  for (let i = 0; i < maxLines; i++) {
    const orig = originalLines[i];
    const fixed = fixedLines[i];
    const origTrimmed = orig?.trimEnd();
    const fixedTrimmed = fixed?.trimEnd();

    if (orig === undefined) {
      lines.push({ type: "added", content: fixed });
    } else if (fixed === undefined) {
      lines.push({ type: "removed", content: orig });
    } else if (origTrimmed === fixedTrimmed) {
      lines.push({ type: "context", content: orig });
    } else {
      lines.push({ type: "removed", content: orig });
      lines.push({ type: "added", content: fixed });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="border border-border-primary bg-bg-input">
        <div className="h-10 px-4 flex items-center border-b border-border-primary">
          <span className="text-[12px] font-mono text-text-secondary">
            your_code.ts → improved_code.ts
          </span>
        </div>
        <div className="flex flex-col">
          {lines.map((line, index) => (
            <DiffLineComponent key={index} line={line} />
          ))}
        </div>
      </div>
    </div>
  );
}

export type { DiffLine, SuggestedFixBlockProps };
export { SuggestedFixBlock };
