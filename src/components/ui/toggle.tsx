"use client";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as React from "react";

import { cn } from "@/lib/utils";

export interface ToggleProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
    "pressed" | "onPressedChange"
  > {
  label: string;
  pressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

const Toggle = React.forwardRef<
  React.ElementRef<typeof TogglePrimitive.Root>,
  ToggleProps
>(
  (
    {
      className,
      label,
      pressed: controlledPressed,
      onPressedChange,
      defaultPressed = false,
      ...props
    },
    ref,
  ) => {
    const [internalPressed, setInternalPressed] =
      React.useState(defaultPressed);
    const pressed = controlledPressed ?? internalPressed;

    const handlePressedChange = (newPressed: boolean) => {
      if (controlledPressed === undefined) {
        setInternalPressed(newPressed);
      }
      onPressedChange?.(newPressed);
    };

    return (
      <div className="font-mono inline-flex items-center gap-3 text-sm">
        <TogglePrimitive.Root
          ref={ref}
          pressed={pressed}
          onPressedChange={handlePressedChange}
          className="track relative h-[22px] w-[40px] cursor-pointer rounded-full bg-neutral-800 p-[3px] transition-colors hover:bg-neutral-700 data-[state=on]:bg-accent-green data-[state=on]:hover:bg-accent-green/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          {...props}
        >
          <span
            className={cn(
              "block h-4 w-4 rounded-full bg-neutral-400 transition-transform will-change-transform",
              pressed ? "translate-x-[18px] bg-bg-page" : "translate-x-0",
            )}
          />
        </TogglePrimitive.Root>
        <span
          className={cn(
            "text-[12px] transition-colors",
            pressed ? "text-accent-green" : "text-text-secondary",
          )}
        >
          {label}
        </span>
      </div>
    );
  },
);
Toggle.displayName = "Toggle";

export { Toggle };
