"use client";

import * as React from "react";
import { createHighlighter } from "shiki/bundle/web";
import { createOnigurumaEngine } from "shiki/engine/oniguruma";
import { detectLanguage, SUPPORTED_LANGUAGES } from "@/lib/language-detector";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

const LANGUAGES = [
  "javascript",
  "typescript",
  "html",
  "css",
  "json",
  "markdown",
] as const;

interface HighlighterState {
  highlighter: Awaited<ReturnType<typeof createHighlighter>> | null;
}

export interface CodeEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  language?: string;
  onLanguageChange?: (language: string) => void;
  maxLength?: number;
}

export function CodeEditor({
  value = "",
  onChange,
  language: initialLanguage,
  onLanguageChange,
  maxLength = 2000,
}: CodeEditorProps) {
  const [code, setCode] = React.useState(value);
  const [highlightedLines, setHighlightedLines] = React.useState<string[]>([]);
  const isOverLimit = code.length > maxLength;
  const [language, setLanguage] = React.useState(initialLanguage || "text");
  const [highlighterState, setHighlighterState] =
    React.useState<HighlighterState>({ highlighter: null });
  const [showDropdown, setShowDropdown] = React.useState(false);
  const [isHighlighterReady, setIsHighlighterReady] = React.useState(false);
  const [isHighlighting, setIsHighlighting] = React.useState(false);
  const [isPaste, setIsPaste] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const highlightRef = React.useRef<HTMLDivElement>(null);
  const debounceRef = React.useRef<NodeJS.Timeout | null>(null);
  const detectDebounceRef = React.useRef<NodeJS.Timeout | null>(null);

  React.useEffect(() => {
    setCode(value);
  }, [value]);

  React.useEffect(() => {
    if (initialLanguage) {
      setLanguage(initialLanguage);
    }
  }, [initialLanguage]);

  React.useEffect(() => {
    if (isPaste && textareaRef.current) {
      textareaRef.current.selectionStart = code.length;
      textareaRef.current.selectionEnd = code.length;
      textareaRef.current.focus();
      setIsPaste(false);
    }
  }, [code, isPaste]);

  React.useEffect(() => {
    async function initHighlighter() {
      try {
        const engine = await createOnigurumaEngine(() => import("shiki/wasm"));
        const highlighter = await createHighlighter({
          langs: [...LANGUAGES],
          themes: ["vesper"],
          engine,
        });
        setHighlighterState({ highlighter });
        setIsHighlighterReady(true);
      } catch (err) {
        console.error("Failed to init highlighter:", err);
      }
    }
    initHighlighter();
  }, []);

  const highlightCode = React.useCallback(
    async (codeToHighlight: string, lang: string) => {
      const { highlighter } = highlighterState;

      if (!codeToHighlight) {
        setHighlightedLines([]);
        return;
      }

      if (lang === "text" || lang === "plaintext") {
        const plainLines = codeToHighlight.split("\n");
        setHighlightedLines(plainLines.map((line) => escapeHtml(line)));
        return;
      }

      if (!highlighter) {
        return;
      }

      try {
        const html = highlighter.codeToHtml(codeToHighlight, {
          lang: lang === "text" ? "plaintext" : lang,
          theme: "vesper",
        });

        const tempDiv = document.createElement("div");
        tempDiv.innerHTML = html;

        const codeElement = tempDiv.querySelector("code");
        if (!codeElement) {
          setHighlightedLines([]);
          return;
        }

        const lines: string[] = [];
        const lineElements = codeElement.querySelectorAll(".line");

        if (lineElements.length > 0) {
          lineElements.forEach((line) => {
            lines.push(line.innerHTML);
          });
        } else {
          const preContent = codeElement.innerHTML;
          const preLines = preContent.split("\n");
          preLines.forEach((line) => {
            lines.push(line);
          });
        }

        setHighlightedLines(lines);
      } catch (err) {
        console.error("Highlight error:", err);
        setHighlightedLines([]);
      }
    },
    [highlighterState, code, language],
  );

  React.useEffect(() => {
    if (!isHighlighterReady) return;

    highlightCode(code, language);
  }, [code, language, highlightCode, isHighlighterReady]);

  const handleCodeChange = (newCode: string) => {
    if (newCode.length > maxLength) {
      newCode = newCode.slice(0, maxLength);
    }

    setCode(newCode);

    if (detectDebounceRef.current) {
      clearTimeout(detectDebounceRef.current);
    }

    detectDebounceRef.current = setTimeout(() => {
      if (language === "text" || language === "plaintext") {
        const detected = detectLanguage(newCode);
        if (detected && detected !== "plaintext") {
          setLanguage(detected);
          onLanguageChange?.(detected);
        }
      }
    }, 300);

    onChange?.(newCode);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pastedText = e.clipboardData.getData("text");
    let finalCode = code + pastedText;

    if (!finalCode.endsWith("\n")) {
      finalCode = finalCode + "\n";
    }

    setCode(finalCode);
    setIsPaste(true);
    onChange?.(finalCode);

    if (language === "text" || language === "plaintext") {
      const detected = detectLanguage(finalCode);
      if (detected && detected !== "plaintext") {
        setLanguage(detected);
        onLanguageChange?.(detected);
      }
    }

    e.preventDefault();
  };

  const handleLanguageSelect = (lang: string) => {
    setLanguage(lang);
    onLanguageChange?.(lang);
    setShowDropdown(false);
  };

  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const currentLangLabel =
    SUPPORTED_LANGUAGES.find((l) => l.value === language)?.label ||
    "Plain Text";

  const lines = code.split("\n");
  const lineCount = Math.max(lines.length, 10);

  return (
    <div className="w-full max-w-[640px] border border-border-primary bg-bg-input flex flex-col">
      <div className="h-7 px-3 flex items-center justify-between border-b border-border-primary shrink-0">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent-red" />
          <span className="h-2 w-2 rounded-full bg-accent-amber" />
          <span className="h-2 w-2 rounded-full bg-accent-green" />
        </div>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-1 px-2 py-0.5 text-[10px] text-text-secondary hover:text-text-primary transition-colors"
          >
            {currentLangLabel}
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          {showDropdown && (
            <div className="absolute right-0 top-full mt-1 w-40 max-h-48 overflow-y-auto bg-bg-surface border border-border-primary z-50">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.value}
                  type="button"
                  onClick={() => handleLanguageSelect(lang.value)}
                  className={`w-full px-3 py-1.5 text-left text-[10px] hover:bg-bg-input transition-colors ${
                    language === lang.value
                      ? "text-accent-green bg-bg-input"
                      : "text-text-secondary"
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex max-h-[320px] min-h-[320px] relative">
        <div className="flex flex-col w-8 py-1.5 pr-2 border-r border-border-primary text-right bg-bg-surface shrink-0 select-none overflow-hidden">
          {Array.from({ length: lineCount }, (_, i) => i + 1).map((num) => (
            <span
              key={num}
              className="text-[10px] text-text-tertiary font-mono leading-[22px]"
            >
              {num}
            </span>
          ))}
        </div>
        <div className="flex-1 relative overflow-hidden">
          <div
            ref={highlightRef}
            className="absolute inset-0 overflow-y-auto font-mono text-[13px] leading-[22px] pointer-events-none"
            style={{ color: "#FAFAFA" }}
          >
            {highlightedLines.length > 0 ? (
              highlightedLines.map((lineHtml, index) => (
                <div
                  key={index}
                  className="px-1.5 whitespace-pre-wrap break-all"
                  style={{ color: "inherit" }}
                  dangerouslySetInnerHTML={{ __html: lineHtml || "&nbsp;" }}
                />
              ))
            ) : (
              <div className="px-1.5 whitespace-pre-wrap break-all">
                {code || " "}
              </div>
            )}
          </div>
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            onPaste={handlePaste}
            onScroll={handleScroll}
            placeholder="// paste your code here..."
            className="absolute inset-0 w-full h-full p-0 pr-1.5 pl-1.5 bg-transparent text-[13px] font-mono leading-[22px] resize-none outline-none placeholder:text-text-tertiary whitespace-pre-wrap break-all"
            spellCheck={false}
            style={{ color: "transparent", caretColor: "#FAFAFA" }}
          />
        </div>
      </div>
      <div className="flex items-center justify-end px-3 py-1 border-t border-border-primary bg-bg-surface">
        <span
          className={`text-[10px] font-mono ${isOverLimit ? "text-accent-red" : "text-text-tertiary"}`}
        >
          {code.length} / {maxLength}
        </span>
      </div>
    </div>
  );
}
