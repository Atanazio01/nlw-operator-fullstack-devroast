"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";

export interface CodeInputProps {
  value?: string;
  onChange?: (value: string) => void;
}

export function CodeInput({ value = "", onChange }: CodeInputProps) {
  const [code, setCode] = React.useState(value);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setCode(e.target.value);
    onChange?.(e.target.value);
  };

  const lineNumbers = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="w-[560px] h-[320px] border border-border-primary bg-bg-input">
      <div className="h-7 px-3 flex items-center border-b border-border-primary">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-accent-red" />
          <span className="h-2 w-2 rounded-full bg-accent-amber" />
          <span className="h-2 w-2 rounded-full bg-accent-green" />
        </div>
      </div>
      <div className="flex h-[calc(100%-56px)]">
        <div className="flex flex-col w-8 py-1.5 pr-2 border-r border-border-primary text-right bg-bg-surface">
          {lineNumbers.map((num) => (
            <span
              key={num}
              className="text-[10px] text-text-tertiary font-mono leading-[22px]"
            >
              {num}
            </span>
          ))}
        </div>
        <textarea
          value={code}
          onChange={handleChange}
          placeholder="// paste your code here..."
          className="flex-1 p-1.5 bg-transparent text-[10px] text-text-primary font-mono leading-[22px] resize-none outline-none placeholder:text-text-tertiary"
        />
      </div>
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-border-primary h-7">
        <Toggle label="roast mode" />
        <Button size="small">roast_my_code</Button>
      </div>
    </div>
  );
}
